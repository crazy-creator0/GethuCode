/* global process */
/**
 * Checks the Kotlin track with the Kotlin of the page and with the installed one. Both must give the same.
 *   node scripts/build_kotlin_runtime.mjs     once, makes the files for the page
 *   node scripts/check_kotlin.mjs             everything
 *   node scripts/check_kotlin.mjs c5          only chapter 5
 *   node scripts/check_kotlin.mjs c5-pair 947  only these exercises and lesson blocks (number of the line)
 *   node scripts/check_kotlin.mjs --page      without the installed Kotlin, --show prints the results of the lesson blocks
 * Needs Node 24. KOTLIN_HOME is the folder of the installed Kotlin 2.5 (kotlinc), with bin/ and lib/ in it.
 */
import { existsSync, readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { KOTLIN_EXERCISES } from '../js/data/kotlinExercises.js';
import { nativeKotlin, kotlinThread } from './kotlin_engine.mjs';

const args = process.argv.slice(2);
const only = args.find(a => /^c\d+$/.test(a)), some = args.filter(a => /^c\d+-\w+$|^\d+$/.test(a)), pageOnly = args.includes('--page'), show = args.includes('--show');
const mistakes = fileURLToPath(new URL('../tests/kotlin-track.mistakes.js', import.meta.url));
const WRONG = existsSync(mistakes) ? (await import('../tests/kotlin-track.mistakes.js')).WRONG : [];
const jobs = [], problems = [];
let count = 0;

const chosen = KOTLIN_EXERCISES.filter(c => c.type === 'kotlin-code' && (!only || c.id.includes('-' + only + '-')) && (!some.length || some.includes(c.id.slice(7))));
const text = errors => errors?.map(e => e.text).join('\n');
const bad = r => JSON.stringify(text(r.errors) || r.fail || r.results.filter(x => !x.pass), null, 1).slice(0, 1500);
for (const c of chosen) {
  jobs.push(async (page, native) => {
    const r = await page.grade(c.solutionCode, c.testCases);
    if (!r.ok) problems.push(c.id + ' solution: ' + bad(r));
    if (native) {
      const n = await native.grade(c.solutionCode, c.testCases);
      if (!n.ok) problems.push(c.id + ' solution with the installed Kotlin: ' + bad(n));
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
  const c = byId['kotlin-' + id];
  if (!c) { if (!only && !some.length) problems.push('no exercise ' + id); continue; }
  if (!c.solutionCode.includes(from)) { problems.push(id + ': not in the solution: ' + from); continue; }
  jobs.push(async page => {
    const r = await page.grade(c.solutionCode.replace(from, () => to), c.testCases);
    if (r.ok) problems.push(id + ' not caught: ' + JSON.stringify(from) + ' -> ' + JSON.stringify(to));
    if (r.errors) problems.push(id + ' does not compile: ' + JSON.stringify(to) + ' ' + text(r.errors).slice(0, 300));
  });
}

/** Java writes the package of a class in front of its name, and says some things in other words. */
const plain = s => s.replace(/IndexOutOfBoundsException(: .*)?$/gm, 'IndexOutOfBoundsException').replace(/Array(?=IndexOutOfBounds)/g, '').replace(/only safe \(\?\.\) or non-null asserted.*|unsafe call on receiver of nullable type.*/gi, 'unsafe call').replace(/java\.(?:lang|util|io)\.|kotlin\.(?=[A-Z])/g, '').replace(/Invalid number format: '(.*?)'/g, 'For input string: "$1"').replace(/Division by zero/g, '/ by zero')
  .replace(/ArrayIndexOutOfBounds/g, 'IndexOutOfBounds').replace(/index: (\d+), size: (\d+)/g, 'Index $1 out of bounds for length $2');

/** The runnable blocks of the lesson: ```kotlin without `local`. */
const md = readFileSync(fileURLToPath(new URL('../languages/kotlin/lesson/tutorial.md', import.meta.url)), 'utf8').replace(/\r/g, '');
let chapter = 0;
for (const m of md.matchAll(/^## Chapter (\d+)|^```kotlin\n([\s\S]*?)^```/gm)) {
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
    // Errors of the compiler have the same words in both, but another frame. Java has other words for a few crashes.
    const same = r.errors && n.errors ? r.errors.every(e => plain(shown(n)).toLowerCase().includes(plain(e.message.split('\n')[0]).toLowerCase())) : plain(shown(n)) === plain(shown(r));
    if (!same) problems.push(where + ' differs\n  page:   ' + JSON.stringify(shown(r)) + '\n  native: ' + JSON.stringify(shown(n)));
  });
}

const native = pageOnly ? null : nativeKotlin();
// One compiler of the page needs up to 4 GB of memory in Node.
await Promise.all(Array.from({ length: availableParallelism() > 4 ? 3 : 2 }, async () => {
  const page = kotlinThread();
  while (jobs.length) { await jobs.shift()(page, native); if (++count % 50 === 0) console.log(count + ' done, ' + problems.length + ' problems'); }
  page.end();
}));
native?.end();
console.log(problems.length ? problems.join('\n\n') + '\n\n' + problems.length + ' problems' : count + ' checks passed');
process.exit(problems.length ? 1 : 0);
