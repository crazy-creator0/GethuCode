/* global process */
/**
 * Checks the Swift track with the Swift of the page and with the installed one. Both must give the same.
 *   node --stack-size=60000 scripts/build_swift_runtime.mjs     once, makes the files for the page
 *   node --stack-size=60000 scripts/check_swift.mjs             everything
 *   node --stack-size=60000 scripts/check_swift.mjs c5          only chapter 5
 *   node --stack-size=60000 scripts/check_swift.mjs c5-pair 947  only these exercises and lesson blocks (number of the line)
 *   node --stack-size=60000 scripts/check_swift.mjs --page      without the installed Swift, --show prints the results of the lesson blocks
 * Needs Node 24. SWIFT_HOME is the folder of the installed Swift 6.4 (usr), with bin/swiftc in it.
 */
import { existsSync, readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { SWIFT_EXERCISES } from '../js/data/swiftExercises.js';
import { nativeSwift, swiftThread } from './swift_engine.mjs';

const args = process.argv.slice(2);
const only = args.find(a => /^c\d+$/.test(a)), some = args.filter(a => /^c\d+-\w+$|^\d+$/.test(a)), pageOnly = args.includes('--page'), show = args.includes('--show');
const mistakes = fileURLToPath(new URL('../tests/swift-track.mistakes.js', import.meta.url));
const WRONG = existsSync(mistakes) ? (await import('../tests/swift-track.mistakes.js')).WRONG : [];
const jobs = [], problems = [];
let count = 0;

const chosen = SWIFT_EXERCISES.filter(c => c.type === 'swift-code' && (!only || c.id.includes('-' + only + '-')) && (!some.length || some.includes(c.id.slice(6))));
const text = errors => errors?.map(e => e.text).join('\n');
const bad = r => JSON.stringify(text(r.errors) || r.fail || r.results.filter(x => !x.pass), null, 1).slice(0, 1500);
for (const c of chosen) {
  jobs.push(async (page, native) => {
    const r = await page.grade(c.solutionCode, c.testCases);
    if (!r.ok) problems.push(c.id + ' solution: ' + bad(r));
    if (native) {
      const n = await native.grade(c.solutionCode, c.testCases);
      if (!n.ok) problems.push(c.id + ' solution with the installed Swift: ' + bad(n));
    }
  });
  jobs.push(async page => {
    const s = await page.grade(c.starterCode, c.testCases);
    if (s.ok) problems.push(c.id + ' starter passes');
    if (s.errors?.some(e => e.own)) problems.push(c.id + ' starter: ' + text(s.errors));
    const r = await page.run(c.solutionCode + (c.demo ? '\n' + c.demo : ''), c.demoInput || '', c.demoFiles || {});
    if (r.fail || r.errors || (r.code && !r.tests) || !(r.out || r.tests)) problems.push(c.id + ' ▶ Run of the solution shows: ' + JSON.stringify(r).slice(0, 400));
    if (show) console.log('--- ' + c.id + '\n' + (r.out || JSON.stringify(r.tests)).slice(0, 300));
  });
}
const byId = Object.fromEntries(chosen.map(c => [c.id, c]));
for (const [id, from, to] of WRONG) {
  const c = byId['swift-' + id];
  if (!c) { if (!only && !some.length) problems.push('no exercise ' + id); continue; }
  if (!c.solutionCode.includes(from)) { problems.push(id + ': not in the solution: ' + from); continue; }
  jobs.push(async page => {
    const r = await page.grade(c.solutionCode.replace(from, () => to), c.testCases);
    if (r.ok) problems.push(id + ' not caught: ' + JSON.stringify(from) + ' -> ' + JSON.stringify(to));
    if (r.errors) problems.push(id + ' does not compile: ' + JSON.stringify(to) + ' ' + text(r.errors).slice(0, 300));
  });
}

/** The runnable blocks of the lesson: ```swift without `local`. */
const md = readFileSync(fileURLToPath(new URL('../languages/swift/lesson/tutorial.md', import.meta.url)), 'utf8').replace(/\r/g, '');
let chapter = 0;
for (const m of md.matchAll(/^## Chapter (\d+)|^```swift\n([\s\S]*?)^```/gm)) {
  if (m[1]) { chapter = Number(m[1]); continue; }
  const code = m[2], line = md.slice(0, m.index).split('\n').length + 1;
  if ((only && 'c' + chapter !== only) || (some.length && !some.includes(String(line)))) continue;
  const where = 'lesson line ' + line, fails = /fails on purpose/.test(code);
  const input = [...code.matchAll(/^\/\/ input: ?(.*)$/gm)].map(x => x[1] + '\n').join('');
  const shown = r => (r.fail || text(r.errors) || (r.tests || []).map(t => (t.ok ? '✓ ' : '✗ ') + t.name + (t.error ? '\n' + t.error : '')).join('\n') + '\n' + r.out + r.err).trim();
  jobs.push(async (page, native) => {
    const r = await page.run(code, input);
    if (!!(r.fail || r.errors || r.code || r.tests?.some(t => !t.ok)) !== fails) problems.push(where + (fails ? ' should fail' : ' has an error: ' + shown(r)));
    if (!shown(r)) problems.push(where + ' prints nothing');
    if (r.warnings?.length && !/warns on purpose/.test(code)) problems.push(where + ' has a warning: ' + r.warnings.map(w => w.line + ': ' + w.text).join('\n'));
    if (show) console.log('--- ' + where + '\n' + shown(r));
    if (!native || /changes every time/.test(code)) return;
    const n = await native.run(code, input);
    // The compiler of the page has another folder, and a few notes about C functions have other places.
    const same = r.errors && n.errors ? r.errors.every(e => n.errors.some(x => x.line === e.line && x.message === e.message)) : shown(n) === shown(r);
    if (!same) problems.push(where + ' differs\n  page:   ' + JSON.stringify(shown(r)) + '\n  native: ' + JSON.stringify(shown(n)));
  });
}

const native = pageOnly ? null : nativeSwift();
await Promise.all(Array.from({ length: Math.min(4, Math.max(2, availableParallelism() - 1)) }, async () => {
  const page = swiftThread();
  while (jobs.length) { await jobs.shift()(page, native); if (++count % 50 === 0) console.log(count + ' done, ' + problems.length + ' problems'); }
  page.end();
}));
console.log(problems.length ? problems.join('\n\n') + '\n\n' + problems.length + ' problems' : count + ' checks passed');
process.exit(problems.length ? 1 : 0);
