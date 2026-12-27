/**
 * Exercises are solved inside the lesson: the card opens in place, a wrong answer helps, the right one counts for
 * the lab, and nothing is lost when the page is drawn again. One lesson per kind of exercise that needs no download.
 *
 *   npm run build && node tests/lesson-exercise-browser.mjs [folder with a build]
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { serve } from './safety-browser.mjs';
import { isCodeType } from '../js/data/codeTypes.js';

const LESSONS = { 'HTML Fund': 'html', 'CSS Fund': 'css', 'JavaScript Core': 'jscore', TypeScript: 'ts', React: 'react', 'Node.js &': 'node' };
// The catalog is made by the build, so Vite reads the exercises.
const vite = await createServer({ server: { middlewareMode: true, open: false }, appType: 'custom', logLevel: 'error' });
const { CHALLENGES, loadAllTracks } = await vite.ssrLoadModule('/js/data/catalog.js');
const { getAllChallenges } = await vite.ssrLoadModule('/js/data/challengeLoader.js');
await loadAllTracks();
const exercises = new Map(CHALLENGES.concat(getAllChallenges()).map(c => [c.id, c]));
await vite.close();
const exercise = id => exercises.get(id);

const site = await serve(path.resolve(process.argv[2] || 'dist'));
const browser = await chromium.launch();

async function check(row, track, width) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.addInitScript(goal => localStorage.setItem('gethucode.goal', goal), track === 'node' ? 'backend-node' : 'frontend');
  const page = await context.newPage();
  await page.goto(site.url);
  await page.locator('#mobileNavBtn').click();
  await page.evaluate(text => [...document.querySelectorAll('.lesson-row')].find(n => n.textContent.trim().startsWith(text)).click(), row);
  await page.locator('.lab-pill').first().waitFor();
  const lab = page.locator('.lab-panel:not([hidden])'), here = page.locator('.ex-here');
  const cards = lab.locator('.ex-inline');
  const pills = await page.locator('.lab-pill').count();
  for (let i = 0; i < pills && !await cards.count(); i++) await page.locator('.lab-pill').nth(i).click();
  const total = await cards.count();
  assert.ok(total, `${track}: no exercise in the first chapter`);

  for (let n = 0; n < total; n++) {
    const card = cards.nth(n), id = await card.getAttribute('data-ex'), c = exercise(id);
    if (c.assessment) continue;
    if (!await here.count()) await card.click();
    await here.getByRole('heading', { name: c.title, exact: true }).waitFor();
    assert.equal(await page.locator('.lesson-hud').count(), 1, `${id}: the lesson stays`);
    assert.equal(await card.isVisible(), false, `${id}: the card gives its place to the exercise`);
    if (isCodeType(c.type)) {
      const editor = here.locator(`[id="codeEditor_${id}"]`);
      await editor.fill(c.starterCode + '\n');
      await editor.press('End');
      if (n === 0) {
        // The whole app is drawn again: the exercise is still open, with the learner's text.
        await editor.fill('my draft');
        await page.locator('.topbar').getByRole('button', { name: /dark|light|☾|☀/i }).first().click();
        await here.locator('textarea').waitFor();
        assert.equal(await here.locator('textarea').first().inputValue(), 'my draft', `${id}: the draft stays`);
      }
      await here.locator('textarea').first().fill(c.solutionCode);
      await here.locator('[id^="runBtn_"]').click();
      await here.locator('.test-summary.all-pass').waitFor({ timeout: 30000 });
    } else if (c.type === 'spot') await here.locator('.code-line').nth(c.answerLine).click();
    else {
      await here.locator('.opt-btn').filter({ hasText: c.options.find(o => !o.correct).text }).first().click();
      await here.getByRole('button', { name: 'Try again' }).click();
      const texts = await here.locator('.opt-btn span:last-child').allTextContents();
      await here.locator('.opt-btn').nth(texts.indexOf(c.options.find(o => o.correct).text)).click();
    }
    const links = here.locator('.solved-next .btn');
    await links.first().waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${id}: wider than the screen`);
    assert.match(await links.first().innerText(), n < total - 1 ? /^Next exercise/ : /^Continue the lesson/);
    await links.first().click();
    assert.match(await card.innerText(), /Solved/, `${id}: the card shows it`);
  }
  assert.equal(await here.count(), 0);
  assert.match(await lab.locator('.lab-status').innerText(), /Lab done/);
  assert.match(await page.locator('#lessonLabCount').innerText(), /^1 of/);

  // The other way is still there: the exercise on its own page, and back to the same lab.
  await cards.first().click();
  await here.locator('[data-full]').click();
  await page.locator('.challenge-title h1').waitFor();
  await page.locator('.back-to-lab').click();
  await cards.first().waitFor();
  console.log(`${track} at ${width}px: ${total} exercises solved inside the lesson`);
  await context.close();
}

/** A task in several languages: the row of languages opens the picked version in the same place. */
async function checkLanguages() {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' })).newPage();
  await page.goto(site.url);
  await page.locator('#mobileNavBtn').click();
  await page.evaluate(() => [...document.querySelectorAll('.lesson-row')].find(n => n.textContent.includes('Code Without Help')).click());
  await page.locator('.lab-pill').first().waitFor();
  const row = page.locator('.lab-panel:not([hidden]) .task-langs'), here = page.locator('.ex-here');
  for (let i = 0; i < await page.locator('.lab-pill').count() && !await row.count(); i++) await page.locator('.lab-pill').nth(i).click();
  await row.first().getByRole('button', { name: 'JavaScript' }).click();
  await here.locator('.challenge-title').getByText('(JavaScript)').waitFor();
  await here.locator('.task-langs').getByRole('button', { name: 'Java', exact: true }).click();
  await here.locator('.challenge-title').getByText('(Java)').waitFor();
  assert.equal(await page.locator('.lesson-hud').count(), 1);
  await here.locator('[data-close]').click();
  assert.equal(await here.count(), 0);
  console.log('languages of one task open inside the lesson');
}

await Promise.all([checkLanguages(), ...Object.entries(LESSONS).map(([row, track], i) => check(row, track, i % 2 ? 1280 : 390))]);
await browser.close();
await site.close();
