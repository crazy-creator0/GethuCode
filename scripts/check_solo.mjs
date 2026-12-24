/* global process */
/**
 * Runs the tasks of the Solo Gym (js/data/soloTasks.js) with the languages of the page:
 * every solution must pass, every starter must fail, and so must every program with one bug left.
 *   node --stack-size=60000 scripts/check_solo.mjs go ruby      these languages (go, csharp, ruby, kotlin, swift, rust)
 *   node --stack-size=60000 scripts/check_solo.mjs rust c7-room  only this task
 *   … --native                                                  with the installed language instead (kotlin, swift, rust)
 * The files of the languages come from scripts/build_<language>_runtime.mjs.
 */
import { availableParallelism } from 'node:os';
import { SOLO } from '../js/data/solo.js';
import { leftBugs } from '../js/data/soloTasks.js';

const args = process.argv.slice(2), native = args.includes('--native'), some = args.filter(a => /^c\d/.test(a));
const languages = args.filter(a => /^[a-z]+$/.test(a));
const problems = [];
let count = 0;
for (const language of languages) {
  const engine = await import(`./${language}_engine.mjs`);
  const make = Object.entries(engine).find(([name]) => (native ? /^native/ : /Thread$/).test(name))[1];
  const jobs = [];
  const byId = Object.fromEntries(SOLO.filter(c => c.type === language + '-code' && (!some.length || some.some(s => c.id.includes(s)))).map(c => [c.id, c]));
  const text = r => (r.errors ? r.errors.map(e => e.text).join('\n') : r.fail || JSON.stringify(r.results?.filter(x => !x.pass) ?? r, null, 1)).slice(0, 1500);
  for (const c of Object.values(byId)) {
    jobs.push(async page => { const r = await page.grade(c.solutionCode, c.testCases); if (!r.ok) problems.push(c.id + ' solution: ' + text(r)); });
    jobs.push(async page => { const r = await page.grade(c.starterCode, c.testCases); if (r.ok) problems.push(c.id + ' starter passes'); else if (r.errors && !/empty (?:file|class)/i.test(c.starterCode)) problems.push(c.id + ' starter: ' + text(r)); });
    jobs.push(async page => { const r = await page.run(c.solutionCode, ''); if (r.errors || r.fail || (!r.out && !/empty (?:file|class)/i.test(c.starterCode))) problems.push(c.id + ' ▶ Run: ' + JSON.stringify(r).slice(0, 500)); });
  }
  for (const b of leftBugs()) {
    const c = byId[b.id];
    if (c) jobs.push(async page => { const r = await page.grade(b.src, c.testCases); if (r.ok || r.errors) problems.push(b.id + ' with bug ' + b.left + ': ' + (r.ok ? 'not found' : text(r))); });
  }
  // One Kotlin compiler takes up to 4 GB.
  await Promise.all(Array.from({ length: Math.min(language === 'kotlin' ? 2 : 3, Math.max(1, availableParallelism() - 1)) }, async () => {
    const page = await make();
    while (jobs.length) { await jobs.shift()(page); count++; }
    page.end?.();
  }));
}
console.log(problems.length ? problems.join('\n\n') + '\n\n' + problems.length + ' problems' : count + ' checks passed');
process.exit(problems.length ? 1 : 0);
