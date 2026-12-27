/**
 * The first ten minutes of someone who has never written code: the first win on the welcome page, choosing a road,
 * and the one step for today, on a phone and on a desktop.
 *
 *   npm run build && node tests/beginner-browser.mjs [folder with a build]
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';
import { serve } from './safety-browser.mjs';

const site = await serve(path.resolve(process.argv[2] || 'dist'));
const browser = await chromium.launch();
for (const width of [390, 1280]) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const page = await context.newPage();
  const fits = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'wider than the screen');
  await page.goto(site.url.replace('app.html', ''));
  await page.locator('#winRun').click();
  assert.equal(await page.locator('#winOut').innerText(), 'Type your name first.');
  await page.locator('#winName').fill('Meena');
  await page.locator('#winRun').click();
  assert.equal(await page.locator('#winOut').innerText(), 'Hello, Meena');
  await page.locator('#winCups').fill('20');
  await page.locator('#winCups').press('Enter');
  assert.equal(await page.locator('#cupsOut').innerText(), '240');
  await fits();

  await page.locator('#winDone a').click();
  await page.locator('.pq').waitFor();
  assert.equal(await page.locator('.rm-goal').count(), 0, 'the questions come first');
  await fits();
  await page.getByRole('button', { name: 'I don\'t know yet' }).click();
  await page.locator('[data-path-back]').click();
  await page.getByRole('button', { name: 'Find the answer that is hidden in a lot of numbers' }).click();
  await page.getByRole('button', { name: 'Work out which tea earns the most money' }).click();
  await page.getByRole('button', { name: 'No, never' }).click();
  await page.locator('.rm-goal').first().waitFor();
  assert.equal(await page.locator('.rm-goal').count(), 3, 'every road can still be picked');
  assert.match(await page.locator('.rm-goal.best').innerText(), /Suggested for you\s+Data analyst/);
  await fits();
  assert.doesNotMatch(await page.locator('.sidebar-summary').innerText(), /0\/\d/, 'no big number that starts at 0');
  assert.match(await page.locator('.rm-goal[data-goal="data"]').innerText(), /begin with Excel, without programming/);
  await page.locator('.rm-goal[data-goal="data"]').click();
  await page.locator('.rm-next').waitFor();
  assert.ok(await page.locator('[data-next]').evaluate(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), 'the first step is on the screen');
  assert.equal(await page.locator('.rm-stages').isVisible(), false);
  await page.locator('.rm-road summary').click();
  assert.equal(await page.locator('.rm-stage').count(), 7);
  await fits();
  await page.locator('[data-next]').click();
  await page.waitForURL(/excel\/index\.html/);
  console.log(`first steps checked at ${width}px`);
  await context.close();
}
await browser.close();
await site.close();
