/* global process */
/**
 * Checks the C# track with the .NET of the lesson page (WebAssembly) and with the .NET that is installed here.
 *   node scripts/build_csharp_runtime.mjs     once, makes the files for the page
 *   node scripts/check_csharp.mjs             everything
 *   node scripts/check_csharp.mjs c5          only chapter 5
 *   node scripts/check_csharp.mjs --page      without the installed .NET, --show prints the results of the lesson blocks
 * Every solution must pass in both, every starter and every typical mistake must fail, every example must print the same.
 */
import { readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { buildNative, csharpNative, csharpThread } from './csharp_engine.mjs';
import { CSHARP_EXERCISES } from '../js/data/csharpExercises.js';
import { WRONG } from '../tests/csharp-track.mistakes.js';

const args = process.argv.slice(2), only = args.find(a => /^c\d+$/.test(a)), pageOnly = args.includes('--page');
const dll = pageOnly ? '' : buildNative();
const problems = [], jobs = [];
const chosen = CSHARP_EXERCISES.filter(c => c.type === 'csharp-code' && (!only || c.id.includes('-' + only + '-')));
const failed = r => JSON.stringify(r.errors || r.fail || r.crash || r.results.filter(x => !x.pass)).slice(0, 900);

for (const c of chosen) {
  jobs.push(async page => { const r = await page.grade(c.solutionCode, c.testCases); if (!r.ok) problems.push(c.id + ': the solution fails ' + failed(r)); });
  jobs.push(async page => {
    const r = await page.grade(c.starterCode, c.testCases);
    if (r.ok) problems.push(c.id + ': the starter already passes');
    if (r.errors?.some(e => e.file === 'Program.cs')) problems.push(c.id + ': the starter does not compile ' + failed(r));
    const shown = await page.run(c.solutionCode + (c.demo ? '\n' + c.demo : ''), c.demoInput, c.demoFiles);
    if (shown.errors || shown.warnings?.length || shown.err || !(shown.out || shown.answers?.length || shown.tests?.length)) problems.push(c.id + ': ▶ Run shows ' + JSON.stringify(shown).slice(0, 500));
  });
  if (!pageOnly) jobs.push(async (page, native) => { const r = await native.grade(c.solutionCode, c.testCases); if (!r.ok) problems.push(c.id + ' with the installed .NET: the solution fails ' + failed(r)); });
}
const byId = Object.fromEntries(CSHARP_EXERCISES.map(c => [c.id, c]));
for (const [id, find, instead] of WRONG.filter(w => !only || w[0].startsWith(only + '-'))) {
  jobs.push(async page => {
    const c = byId['csharp-' + id];
    if (!c?.solutionCode.includes(find)) { problems.push(id + ': text not found: ' + find); return; }
    const r = await page.grade(c.solutionCode.replace(find, () => instead), c.testCases);
    if (r.ok) problems.push(id + ': this mistake is not caught: ' + find + ' -> ' + instead);
    if (r.errors) problems.push(id + ': this mistake does not even compile: ' + instead + ' ' + failed(r));
  });
}

/** The runnable blocks of the lesson: ```csharp without `local`. */
const md = readFileSync(fileURLToPath(new URL('../languages/csharp/lesson/tutorial.md', import.meta.url)), 'utf8').replace(/\r/g, '');
const textOf = r => (r.errors ? r.errors.map(e => e.line + ': ' + e.id + ' ' + e.text).join('\n') : r.crash || r.fail || [r.out, ...(r.answers || []).map(a => a.request.method + ' ' + a.request.url + ' ' + a.status + ' ' + a.out), ...(r.tests || []).map(t => (t.ok ? '✓ ' : '✗ ') + t.name + (t.error ? '\n' + t.error : '')), r.err].filter(Boolean).join('\n')).trim();
let chapter = 0;
for (const m of md.matchAll(/^## Chapter (\d+)|^```csharp\n([\s\S]*?)^```/gm)) {
  if (m[1]) { chapter = +m[1]; continue; }
  if (only && only !== 'c' + chapter) continue;
  const where = 'lesson line ' + md.slice(0, m.index).split('\n').length, code = m[2].replace(/^\/\/ input: .*\n/gm, '');
  const stdin = [...m[2].matchAll(/^\/\/ input: ?(.*)$/gm)].map(x => x[1] + '\n').join('');
  jobs.push(async (page, native) => {
    const r = await page.run(code, stdin), text = textOf(r);
    if (!!(r.errors || r.code || r.fail || r.crash) !== /fails on purpose/.test(code)) problems.push(where + (/fails on purpose/.test(code) ? ' should fail' : ' has an error: ' + text));
    if (!!r.warnings?.length !== /warns on purpose/.test(code)) problems.push(where + ' warnings: ' + JSON.stringify(r.warnings));
    if (!text) problems.push(where + ' prints nothing');
    if (args.includes('--show')) console.log('--- ' + where + '\n' + text + (r.warnings || []).map(w => '\n[warning ' + w.line + ': ' + w.text + ']').join(''));
    if (pageOnly || r.fail || r.dead || /changes every time/.test(code)) return;
    const other = textOf(await native.run(code, stdin));
    if (other !== text) problems.push(where + ' differs\n  page:   ' + JSON.stringify(text).slice(0, 500) + '\n  native: ' + JSON.stringify(other).slice(0, 500));
  });
}

const total = jobs.length;
await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
  const page = csharpThread(60000), native = pageOnly ? null : csharpNative(dll, 60000);
  while (jobs.length) { const job = jobs.shift(); try { await job(page, native); } catch (e) { problems.push(String(e && e.stack || e).slice(0, 600)); } }
  page.end();
  native?.end();
}));
console.log(problems.length ? problems.join('\n\n') + '\n\n' + problems.length + ' problems' : total + ' checks passed');
process.exit(problems.length ? 1 : 0);
