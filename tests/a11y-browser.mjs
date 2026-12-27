/**
 * Every kind of page passes the axe rules (names, contrast, headings), in the light and the dark look.
 *
 *   npm run build && node tests/a11y-browser.mjs [folder with a build]
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';
import { serve } from './safety-browser.mjs';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const menuRow = (page, selector, name) => page.evaluate(([css, text]) => [...document.querySelectorAll(css)].find(n => n.textContent.includes(text)).click(), [selector, name]);

const PAGES = {
  async 'welcome page'(page, url) { await page.goto(url.replace('app.html', 'index.html')); },
  async roadmap(page, url) { await page.goto(url); await page.waitForSelector('.rm-h1'); },
  async 'road questions'(page, url) { await page.addInitScript(() => localStorage.removeItem('gethucode.goal')); await page.goto(url); await page.waitForSelector('.pq'); },
  async menu(page, url) { await PAGES.roadmap(page, url); await page.click('#mobileNavBtn'); },
  async track(page, url) { await PAGES.menu(page, url); await menuRow(page, '.tree-track:not(.lesson-row)', 'JavaScript Core'); await page.waitForSelector('.ex-card, .track-challenge-item'); },
  async exercise(page, url) { await PAGES.track(page, url); await page.click('.ex-card, .track-challenge-item'); await page.waitForSelector('.challenge-title'); },
  async lesson(page, url) { await PAGES.menu(page, url); await menuRow(page, '.lesson-row', 'HTML Fund'); await page.waitForSelector('.chapter-page'); },
  async 'exercise in a lesson'(page, url) {
    await PAGES.lesson(page, url);
    for (let i = 0; i < 6 && !await page.locator('.lab-panel:not([hidden]) .ex-inline').count(); i++) await page.locator('.lab-pill').nth(i).click();
    await page.locator('.lab-panel:not([hidden]) .ex-inline').first().click();
    await page.waitForSelector('.ex-here .challenge-wrap');
  },
  async 'code lab'(page, url) { await PAGES.roadmap(page, url); await page.click('#playgroundBtn'); await page.waitForSelector('.playground-title'); }
};

const site = await serve(path.resolve(process.argv[2] || 'dist'));
const browser = await chromium.launch();
let bad = 0;
for (const theme of ['light', 'dark']) {
  for (const [name, open] of Object.entries(PAGES)) {
    const context = await browser.newContext({ bypassCSP: true, viewport: { width: 1200, height: 900 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await context.addInitScript(look => {
      if (!localStorage.getItem('webdevMastery.v3')) localStorage.setItem('webdevMastery.v3', JSON.stringify({ version: 4, theme: look, _uiV2: true, progress: {} }));
      localStorage.setItem('gethucode.goal', 'frontend');
    }, theme);
    const page = await context.newPage();
    await open(page, site.url);
    await page.waitForTimeout(800);
    await page.evaluate(axe);
    const { violations } = await page.evaluate(() => globalThis.axe.run(document, { iframes: false }));
    console.log((violations.length ? '✗ ' : '✓ ') + name + ', ' + theme);
    for (const v of violations) {
      bad++;
      console.log('   ' + v.id + ': ' + v.help + '\n      ' + v.nodes.slice(0, 5).map(n => n.target.join(' ')).join('\n      '));
    }
    await context.close();
  }
}
await browser.close();
await site.close();
process.exit(bad ? 1 : 0);
