/**
 * The exercises of js/data/labs/ in a real browser: the solution passes, the starter and typical mistakes don't, other right ways do.
 *
 *   npm run dev -- --port 4173 & node tests/labs-browser.mjs [address] [part of an id]
 */
import assert from 'node:assert/strict';
import process from 'node:process';
import { chromium } from 'playwright';
import { WRONG, ALSO_RIGHT } from './lab-practice.mistakes.js';

const [origin = 'http://127.0.0.1:4173', only = ''] = process.argv.slice(2);

const check = (page, name) => page.evaluate(async ({ WRONG, ALSO_RIGHT, only, name }) => {
  const { executeChallenge } = await import('/js/engine/executor.js');
  const all = Object.values(await import(`/js/data/labs/${name}.js`))[0].filter(c => c.id.includes(only));
  const errors = [];
  const say = r => JSON.stringify(r.error || r.results.filter(x => !x.pass)).slice(0, 400);
  const change = (c, find, instead) => {
    if (!c.solutionCode.includes(find)) errors.push(`${c.id}: not in the solution: ${find}`);
    return c.solutionCode.replace(find, () => instead);
  };
  const jobs = c => [
    async () => { const r = await executeChallenge(c, c.solutionCode); if (!r.ok || r.results.length < c.testCases.length) errors.push(`${c.id} solution: ${say(r)}`); },
    async () => { if ((await executeChallenge(c, c.starterCode)).ok) errors.push(`${c.id}: the starter passes`); },
    ...WRONG.filter(([id]) => id === c.id).map(([, find, instead]) => async () => { if ((await executeChallenge(c, change(c, find, instead))).ok) errors.push(`${c.id} accepts: ${instead || 'without ' + find}`); }),
    ...ALSO_RIGHT.filter(([id]) => id === c.id).map(([, find, instead]) => async () => { const r = await executeChallenge(c, change(c, find, instead)); if (!r.ok) errors.push(`${c.id} refuses: ${instead}: ${say(r)}`); })
  ];
  // One at a time in each browser: it has one keyboard focus, and some exercises count milliseconds.
  const code = all.filter(c => c.testCases);
  let runs = 0;
  for (const job of code.flatMap(jobs)) { await job(); runs++; }
  return { total: all.length, code: code.length, runs, errors };
}, { WRONG, ALSO_RIGHT, only, name });

// Each track gets its own browser, so that they can run at the same time.
const reports = await Promise.all(['html', 'css', 'js', 'ts', 'react'].map(async name => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(origin + '/app.html');
  try { return await check(page, name); } finally { await browser.close(); }
}));
const sum = key => reports.reduce((n, r) => n + r[key], 0);
const errors = reports.flatMap(r => r.errors);
console.log(`${sum('total')} lab exercises, ${sum('code')} with code, ${sum('runs')} runs`);
errors.forEach(e => console.log('✗', e));
assert.deepEqual(errors, []);
