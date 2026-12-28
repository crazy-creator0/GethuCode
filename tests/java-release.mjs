import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preview } from 'vite';
import { models } from '../js/render/javaModels.js';

export async function verifyJavaRelease(browser) {
  const server = await preview({ base: '/GethuCode/', preview: { host: '127.0.0.1', port: 4195, strictPort: true, open: false } });
  const meta = JSON.parse(readFileSync('languages/java/meta.json'));
  const first = JSON.parse(readFileSync('languages/java/challenges/ch01/05-average.json'));
  try {
    for (const width of [1366, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 840 } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.setDefaultTimeout(12000);
      let online = false;
      await page.route('**/java-wasm@*/dist/teavm/**', route => {
        if (!online) return route.abort();
        const name = new URL(route.request().url()).pathname.split('/').pop();
        const type = name.endsWith('.js') ? 'application/javascript' : 'application/octet-stream';
        return route.fulfill({ path: 'node_modules/@live-codes/java-wasm/dist/teavm/' + name,
          contentType: type, headers: { 'Access-Control-Allow-Origin': '*' } });
      });
      await page.addInitScript(() => window === window.top && localStorage.setItem('gethucode.goal', 'backend-java'));
      await page.goto('http://127.0.0.1:4195/GethuCode/app.html');
      const summary = page.locator('.sidebar-summary');
      await summary.waitFor({ state: 'attached' });
      const open = at => page.locator(`.rm-item-btns [data-open="${at}"]`).evaluate(el => el.click());
      await open('0:0');
      const toc = page.locator('.lesson-toc a[data-slug]');
      await toc.first().waitFor({ state: 'attached' });
      assert.equal(await toc.count(), meta.readerEntries);
      // The exercise opens inside its lab, so show the lab first.
      const openExercise = async title => {
        const lab = await page.locator(`[data-title^="${title}"]`).first().evaluate(el => el.closest('.lab-panel').querySelector('h3').textContent.split(' ')[1]);
        await page.locator('.lab-pill').filter({ hasText: new RegExp('^' + lab + '$') }).first().click();
        await page.locator(`.lab-panel:not([hidden]) [data-title^="${title}"]`).first().click();
      };
      const visited = [];
      let links = 0;
      for (let i = 0; i < meta.readerEntries; i++) {
        await toc.nth(i).evaluate(el => el.click());
        const chapter = page.locator('.chapter-page');
        await chapter.waitFor();
        const recall = chapter.locator('.lab-panel .recall-card');
        assert.equal(await recall.count(), 1, 'Recall in reader entry ' + i);
        if (i === 11) {
          await page.locator('.lab-pill').filter({ hasText: /^9B\.1$/ }).first().click();
          const download = page.waitForEvent('download');
          await chapter.locator('a[download="ClockLab.java"]').click();
          const file = await download;
          assert.equal(file.suggestedFilename(), 'ClockLab.java');
          assert.match(readFileSync(await file.path(), 'utf8'), /class ClockLab/);
          await recall.getByRole('button', { name: 'Compare reasoning' }).click();
          await recall.getByRole('button', { name: 'Review tomorrow' }).click();
          assert.match(await recall.innerText(), /Next review on this device/);
        }
        links += await chapter.locator('.challenge-link.ex-card').count();
        assert.equal(await chapter.locator('.challenge-link:not(.ex-card):not(.animlab-link)').count(), 0);
        for (const host of await chapter.locator('.java-model').all()) {
          const id = await host.getAttribute('data-java-model');
          visited.push(id);
          const title = await host.evaluate(el => el.closest('.lab-panel').querySelector('h3').textContent);
          const label = title.split(' ')[1];
          await page.locator('.lab-pill').filter({ hasText: new RegExp('^' + label + '$') }).first().click();
          await host.getByRole('button', { name: models[id].choices[models[id].answer], exact: true }).click();
          assert.match(await host.getByRole('status').textContent(), /Correct/);
          await host.getByRole('button', { name: 'Next →' }).click();
          assert.equal(await host.locator('section code').first().innerText(), models[id].steps[1][1]);
          await host.getByRole('button', { name: 'Reset' }).click();
          assert.ok(await host.evaluate(el => el.scrollWidth <= el.clientWidth + 1), id + ' overflow');
        }
      }
      assert.deepEqual(visited.sort(), Object.keys(models).sort());
      assert.equal(links, meta.challengeCount);
      console.log('Verified models at', width);
      await toc.first().evaluate(el => el.click());
      await openExercise('Honest Average');
      const run = page.locator('#runBtn_' + first.id);
      await page.locator('#codeEditor_' + first.id).fill(first.solutionCode);
      await run.click();
      await page.locator('.engine-note').waitFor();
      assert.equal(await page.locator('#codeEditor_' + first.id).inputValue(), first.solutionCode);
      assert.equal(await page.evaluate(id => JSON.parse(localStorage.getItem('webdevMastery.v3') || '{}').progress?.[id]?.attempts || 0, first.id), 0);
      online = true;
      await run.click();
      await page.locator('.test-summary.all-pass').waitFor({ timeout: 90000 });
      online = false;
      await page.locator('#codeEditor_' + first.id).fill(first.solutionCode + '\n// offline retry');
      await run.click();
      await page.locator('.test-summary.all-pass').waitFor();
      await page.waitForFunction(id => JSON.parse(localStorage.getItem('webdevMastery.v3')).progress[id].attempts === 2, first.id);
      await page.reload();
      await page.locator('.sidebar-summary').waitFor({ state: 'attached' });
      assert.match(await summary.textContent(), /roadmap1 ?\/ ?\d{3,}/, 'progress after one exercise: ' + await summary.textContent());
      await open('3:0');
      await toc.first().waitFor({ state: 'attached' });
      await toc.filter({ hasText: 'Chapter 19 ' }).first().evaluate(el => el.click());
      await openExercise('Chapter 19 Knowledge Check');
      await page.locator('.challenge-meta').first().waitFor();
      assert.match(await page.locator('.challenge-meta').first().innerText(), /knowledge check/i);
      assert.doesNotMatch(await page.locator('.ex-here').first().innerText(), /undefined/);
      await page.reload();
      await open('4:3');
      await page.locator('.chapter-page').filter({ hasText: 'A parcel booked, a notification lost' }).first().waitFor();
      assert.deepEqual(errors, []);
      console.log('PASS Java reader, simulations and compiler retry', width);
      await page.close();
    }
  } finally {
    await server.close();
  }
}
