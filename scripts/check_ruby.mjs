/* global process */
/**
 * Checks the Ruby track with the Ruby of the page and with the installed one. Both must give the same.
 *   node scripts/build_ruby_runtime.mjs     once, makes the files for the page
 *   node scripts/check_ruby.mjs             everything
 *   node scripts/check_ruby.mjs c5          only chapter 5
 *   node scripts/check_ruby.mjs --page      without the installed Ruby, --show prints the results of the lesson blocks
 * The installed Ruby (3.4) needs the gems sinatra, rack, minitest and sqlite3.
 */
import { existsSync, readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { RUBY_EXERCISES } from '../js/data/rubyExercises.js';
import { nativeRuby, rubyThread } from './ruby_engine.mjs';

const args = process.argv.slice(2);
const only = args.find(a => /^c\d+$/.test(a)), pageOnly = args.includes('--page'), show = args.includes('--show');
const mistakes = fileURLToPath(new URL('../tests/ruby-track.mistakes.js', import.meta.url));
const WRONG = existsSync(mistakes) ? (await import('../tests/ruby-track.mistakes.js')).WRONG : [];
const jobs = [], problems = [];
let count = 0;

const chosen = RUBY_EXERCISES.filter(c => c.type === 'ruby-code' && (!only || c.id.includes('-' + only + '-')));
const bad = r => JSON.stringify(r.syntax || r.fail || r.results.filter(x => !x.pass), null, 1).slice(0, 1500);
for (const c of chosen) {
  jobs.push(async (page, native) => {
    const r = await page.grade(c.solutionCode, c.testCases);
    if (!r.ok) problems.push(c.id + ' solution: ' + bad(r));
    if (native) {
      const n = await native.grade(c.solutionCode, c.testCases);
      if (!n.ok) problems.push(c.id + ' solution with the installed Ruby: ' + bad(n));
    }
  });
  jobs.push(async page => {
    const s = await page.grade(c.starterCode, c.testCases);
    if (s.ok) problems.push(c.id + ' starter passes');
    if (s.syntax) problems.push(c.id + ' starter: ' + s.syntax);
    const r = await page.run(c.solutionCode + (c.demo ? '\n' + c.demo : ''), c.demoInput || '', c.demoFiles || {});
    if (r.fail || (r.code && !r.tests) || !(r.out || r.answers || r.tests)) problems.push(c.id + ' ▶ Run of the solution shows: ' + JSON.stringify(r).slice(0, 400));
    if (show) console.log('--- ' + c.id + '\n' + (r.out || JSON.stringify(r.answers || r.tests)).slice(0, 300));
  });
}
const byId = Object.fromEntries(chosen.map(c => [c.id, c]));
for (const [id, from, to] of WRONG) {
  const c = byId['ruby-' + id];
  if (!c) { if (!only) problems.push('no exercise ' + id); continue; }
  if (!c.solutionCode.includes(from)) { problems.push(id + ': not in the solution: ' + from); continue; }
  jobs.push(async page => {
    const r = await page.grade(c.solutionCode.replace(from, () => to), c.testCases);
    if (r.ok) problems.push(id + ' not caught: ' + JSON.stringify(from) + ' -> ' + JSON.stringify(to));
    if (r.syntax) problems.push(id + ' can\'t be read: ' + JSON.stringify(to) + ' ' + r.syntax.slice(0, 300));
  });
}

/** The runnable blocks of the lesson: ```ruby without `local`. */
const md = readFileSync(fileURLToPath(new URL('../languages/ruby/lesson/tutorial.md', import.meta.url)), 'utf8').replace(/\r/g, '');
let chapter = 0;
for (const m of md.matchAll(/^## Chapter (\d+)|^```ruby\n([\s\S]*?)^```/gm)) {
  if (m[1]) { chapter = Number(m[1]); continue; }
  if (only && 'c' + chapter !== only) continue;
  const code = m[2], line = md.slice(0, m.index).split('\n').length + 1, where = 'lesson line ' + line;
  const input = [...code.matchAll(/^# input: ?(.*)$/gm)].map(x => x[1] + '\n').join('');
  const text = r => (r.fail || (r.answers || []).map(a => a.request.method + ' ' + a.request.url + ' ' + a.status + ' ' + a.out).join('\n') + (r.tests || []).map(t => (t.ok ? '✓ ' : '✗ ') + t.name + (t.error ? '\n' + t.error : '')).join('\n') + '\n' + r.out + r.err).trim();
  jobs.push(async (page, native) => {
    const r = await page.run(code, input);
    if (!!(r.fail || r.code) !== /fails on purpose/.test(code)) problems.push(where + (/fails on purpose/.test(code) ? ' should fail' : ' has an error: ' + text(r)));
    if (!text(r)) problems.push(where + ' prints nothing');
    if (show) console.log('--- ' + where + '\n' + text(r));
    if (!native || /changes every time/.test(code)) return;
    const n = await native.run(code, input);
    if (text(n).replace(/\d{4}-\d\d-\d\d \d\d:\d\d:\d\d/g, '') !== text(r).replace(/\d{4}-\d\d-\d\d \d\d:\d\d:\d\d/g, '')) problems.push(where + ' differs\n  page:   ' + JSON.stringify(text(r)) + '\n  native: ' + JSON.stringify(text(n)));
  });
}

await Promise.all(Array.from({ length: Math.max(2, Math.min(4, availableParallelism() - 1)) }, async () => {
  const page = rubyThread(30000), native = pageOnly ? null : await nativeRuby(30000);
  while (jobs.length) { await jobs.shift()(page, native); count++; }
  page.end();
}));
console.log(problems.length ? problems.join('\n\n') + '\n\n' + problems.length + ' problems' : count + ' checks passed');
process.exit(problems.length ? 1 : 0);
