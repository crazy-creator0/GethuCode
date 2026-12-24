/* global process */
/**
 * Checks the Go track with the Go of the lesson page (WebAssembly) and with the Go that is installed here.
 *   node scripts/build_go_runtime.mjs     once, makes the files for the page
 *   node scripts/check_go.mjs             everything
 *   node scripts/check_go.mjs c5          only chapter 5
 *   node scripts/check_go.mjs --page      without the installed Go
 * Every solution must pass in both, every starter and every typical mistake must fail, every example must print the same.
 */
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { goThread } from './go_engine.mjs';
import { GO_EXERCISES } from '../js/data/goExercises.js';
import { cleanTrace } from '../js/engine/go/core.js';
import { testMainFile, tryLines, wholeFile } from '../js/engine/go/harness.js';
import { WRONG } from '../tests/go-track.mistakes.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2), only = args.find(a => /^c\d+$/.test(a)), pageOnly = args.includes('--page');
const work = mkdtempSync(path.join(tmpdir(), 'gc-go-'));
const problems = [], jobs = [];

/** Runs a program with the installed Go: the race detector watches the exercises, vet reads the code. */
let count = 0;
function native(files, { stdin = '', argv = [], race = false, vet = false } = {}) {
  const dir = path.join(work, 'r' + ++count);
  mkdirSync(dir);
  writeFileSync(path.join(dir, 'go.mod'), 'module harbour\n\ngo 1.27\n');
  for (const [name, text] of Object.entries(files)) writeFileSync(path.join(dir, name), text.replaceAll('/work/', dir + '/'));
  const go = (...a) => new Promise(done => {
    const child = execFile('go', a, { cwd: dir, timeout: 90000, maxBuffer: 1 << 26, env: { ...process.env, GOTOOLCHAIN: 'local', CGO_ENABLED: race ? '1' : '0' } }, (e, out, err) => done({ code: e ? e.code ?? 1 : 0, out, err }));
    child.stdin.on('error', () => {});
    child.stdin.end(stdin);
  });
  return (async () => {
    if (vet) { const v = await go('vet', '.'); if (v.code) return { code: 1, out: '', err: 'vet: ' + v.err }; }
    const b = await go('build', ...(race ? ['-race'] : []), '-o', 'prog', '.');
    if (b.code) return { code: 1, out: '', err: b.err };
    return new Promise(done => {
      const child = execFile(path.join(dir, 'prog'), argv, { cwd: dir, timeout: 60000, maxBuffer: 1 << 26 }, (e, out, err) => done({ code: e ? e.code ?? 1 : 0, out, err: err.replaceAll(dir + '/', '/work/') }));
      child.stdin.on('error', () => {});
      child.stdin.end(stdin);
    });
  })();
}

const chosen = GO_EXERCISES.filter(c => c.type === 'go-code' && (!only || c.id.includes('-' + only + '-')));
const failed = r => JSON.stringify(r.errors || r.fail || r.crash || r.results.filter(x => !x.pass)).slice(0, 700);
for (const c of chosen) {
  jobs.push(async page => { const r = await page.grade(c.solutionCode, c.testCases); if (!r.ok) problems.push(c.id + ': the solution fails ' + failed(r)); });
  jobs.push(async page => {
    const r = await page.grade(c.starterCode, c.testCases);
    if (r.ok) problems.push(c.id + ': the starter already passes');
    if (r.errors?.some(e => e.file === 'main.go')) problems.push(c.id + ': the starter does not compile ' + failed(r));
  });
  // The race detector sees what one thread in WebAssembly can't show. vet reads the code of the solution.
  if (!pageOnly) jobs.push(async () => {
    const test = testMainFile(c.solutionCode);
    const files = { 'main.go': c.solutionCode + (c.demo ? '\n' + c.demo : ''), ...(test && { 'zz.go': test }) };
    if (/ListenAndServe/.test(c.solutionCode)) return;
    const r = await native(files, { stdin: c.demoInput, race: true, vet: true });
    if (r.code || /DATA RACE/.test(r.err)) problems.push(c.id + ' with the installed Go: ' + (r.err || r.out).slice(0, 600));
  });
}
const byId = Object.fromEntries(GO_EXERCISES.map(c => [c.id, c]));
for (const [id, find, instead] of WRONG.filter(w => !only || w[0].startsWith(only + '-'))) {
  jobs.push(async page => {
    const c = byId['go-' + id];
    if (!c?.solutionCode.includes(find)) { problems.push(id + ': text not found: ' + find); return; }
    const r = await page.grade(c.solutionCode.replace(find, () => instead), c.testCases);
    if (r.ok) problems.push(id + ': this mistake is not caught: ' + find + ' -> ' + instead);
    if (r.errors) problems.push(id + ': this mistake does not even compile: ' + instead + ' ' + failed(r));
  });
}

/** The runnable blocks of the lesson: ```go without `local`. */
const md = readFileSync(path.join(root, 'languages/go/lesson/tutorial.md'), 'utf8').replace(/\r/g, '');
let chapter = 0;
for (const m of md.matchAll(/^## Chapter (\d+)|^```go\n([\s\S]*?)^```/gm)) {
  if (m[1]) { chapter = +m[1]; continue; }
  if (only && only !== 'c' + chapter) continue;
  const where = 'lesson line ' + md.slice(0, m.index).split('\n').length, code = m[2].replace(/^\/\/ input: .*\n/gm, '');
  const stdin = [...m[2].matchAll(/^\/\/ input: (.*)$/gm)].map(x => x[1] + '\n').join('');
  jobs.push(async page => {
    const r = await page.run(code, stdin);
    const text = r.errors ? r.errors.map(e => e.line + ': ' + e.text).join('\n') : r.crash || r.fail || r.out + (r.answers || []).map(a => a.status + ' ' + a.out).join('\n');
    const fails = !!(r.errors || r.code || r.fail || r.crash);
    if (fails !== /fails on purpose/.test(code)) problems.push(where + (fails ? ' has an error: ' + text + '\n' + r.err : ' should fail'));
    if (!text && !r.err) problems.push(where + ' prints nothing');
    if (args.includes('--show')) console.log('--- ' + where + '\n' + text + (r.err ? '\n[' + r.err + ']' : ''));
    if (pageOnly || r.errors || tryLines(code).length || /changes every time/.test(code)) return;
    const whole = wholeFile(code), test = !/^func main\(/m.test(whole) && testMainFile(whole);
    const n = await native({ 'main.go': whole, ...(test && { 'zz.go': test }) }, { stdin, argv: test ? ['-test.v'] : [] });
    // The computer has several threads, so goroutines may print in another order there.
    const flat = s => s.replace(/ \(\d+\.\d+s\)$/gm, '').trim().split('\n').sort().join('\n');
    if (flat(n.out) !== flat(r.out)) problems.push(where + ' differs\n  page:   ' + JSON.stringify(r.out).slice(0, 400) + '\n  native: ' + JSON.stringify(n.out + n.err).slice(0, 400));
    const first = s => cleanTrace(s).split('\n')[0];
    if (first(n.err) !== r.err.split('\n')[0]) problems.push(where + ' has another message\n  page:   ' + r.err.split('\n')[0] + '\n  native: ' + first(n.err));
  });
}

const total = jobs.length;
await Promise.all(Array.from({ length: Math.min(6, availableParallelism()) }, async () => {
  const page = goThread(40000);
  while (jobs.length) { const job = jobs.shift(); try { await job(page); } catch (e) { problems.push(String(e && e.stack || e).slice(0, 600)); } }
  page.end();
}));
rmSync(work, { recursive: true, force: true });
console.log(problems.length ? problems.join('\n\n') + '\n\n' + problems.length + ' problems' : total + ' checks passed');
process.exit(problems.length ? 1 : 0);
