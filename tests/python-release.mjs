import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { preview } from 'vite';
import { verifyWorkshop } from './backend-workshop.mjs';
import { openRoad, verifyShop } from './shop-project.mjs';

// Opening a lab must not finish it; its exercises or the learner do. The header lines up with the page.
async function verifyLabs(page, firstSolved) {
  const labs = page.locator('#lessonLabCount');
  const before = firstSolved ? 1 : 0;
  const pills = page.locator('.lab-pill');
  for (const i of [2, 3, 1]) await pills.nth(i).click();
  assert.match(await labs.innerText(), new RegExp(`^${before} of \\d+ labs$`));
  assert.equal(await page.locator('.lab-pill.done').count(), before);
  await page.locator('.lab-panel:not([hidden]) .lab-mark').click(); // Lab 1.1 has no exercises
  assert.match(await labs.innerText(), new RegExp(`^${before + 1} of`));
  const edges = await page.evaluate(() => ['.mobile-nav-toggle', '.hud-back-btn', '.lesson-hero', '.lesson-body > div:not([hidden])']
    .map(s => [...document.querySelectorAll(s)].find(n => n.offsetWidth)).map(n => Math.round(n.getBoundingClientRect().left)));
  assert.equal(new Set(edges).size, 1, `Header and content start at ${edges.join(', ')}px`);
  // Desktop: hiding the Contents list gives its space to the lesson, and showing it again takes it back.
  const toggle = page.locator('#lessonTocBtn');
  if (await toggle.isVisible()) {
    const width = async () => {
      await page.waitForTimeout(500);
      return page.locator('.lesson-content-wrap').evaluate(n => n.offsetWidth);
    };
    const open = await width();
    await toggle.click();
    assert.equal(await width(), open + 304);
    await toggle.click();
    assert.equal(await width(), open);
  }
  await page.reload();
  await page.locator('.gc-hero [data-lesson]').click();
  await page.waitForSelector('.chapter-page');
  assert.match(await labs.innerText(), new RegExp(`^${before + 1} of`));
}

// Without the Python engine the learner sees a message and a way to retry, and loses no attempt.
async function verifyOffline(page, first) {
  const cdn = '**/pyodide/**';
  await page.route(cdn, route => route.abort());
  const attempts = () => page.evaluate(id => JSON.parse(localStorage.getItem('webdevMastery.v3')).progress[id].attempts, first.id);
  const before = await attempts();
  await page.reload();
  await page.locator('[data-review]').click();
  await page.locator(`#codeEditor_${first.id}`).fill(first.starterCode + '\n# first try');
  await page.locator(`#runBtn_${first.id}`).click();
  await page.locator('.engine-note').waitFor({ timeout: 30000 });
  assert.equal(await attempts(), before);
  await page.locator('.watch-run-btn').click();
  const frame = page.frameLocator(`#previewIframe_${first.id}`);
  const retry = frame.getByRole('button', { name: 'Try again' });
  await retry.waitFor({ timeout: 30000 });
  await page.unroute(cdn);
  await page.locator(`#codeEditor_${first.id}`).fill("def greet(name):\n    best = float('inf')\n    return name");
  await page.locator('.watch-run-btn').click();
  await frame.locator('#mem').getByText('inf', { exact: true }).first().waitFor({ timeout: 90000 }); // infinity is not valid JSON
  await page.locator(`#codeEditor_${first.id}`).fill(first.starterCode);
}

// Serve only dist, mounted under the repository path used by GitHub Pages.
export async function verifyRelease(browser) {
  const server = await preview({
    base: '/GethuCode/',
    preview: { host: '127.0.0.1', port: 4191, strictPort: true, open: false }
  });
  const origin = 'http://127.0.0.1:4191/GethuCode/';
  const first = JSON.parse(readFileSync('languages/python/challenges/basics/python-c1-print.json', 'utf8'));
  try {
    await verifyWorkshop(browser, origin);
    await verifyShop(browser, origin);
    for (const width of [1366, 390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const menu = async () => {
        const button = page.locator('#mobileNavBtn');
        if (await button.isVisible()) await button.click();
      };
      const checkWidth = async () => {
        const overflow = await page.locator('body, .panel, .gc-home, .py-activity, .mastery-card, .split-layout')
          .evaluateAll(nodes => nodes.filter(n => n.scrollWidth > n.clientWidth + 1).map(n => n.className));
        assert.deepEqual(overflow, [], `Horizontal overflow at ${width}px`);
      };
      await page.goto(origin);
      await page.locator('a[href="app.html"]:visible').first().click();
      await page.waitForSelector('#sidebarNav', { state: 'attached' });
      assert.equal(await page.locator('.bypass-bar, a[href*="tests/"]').count(), 0);
      await menu();
      await page.locator('.sidebar-section').filter({ hasText: 'Language' }).last().click();
      await page.locator('.lang-opt').filter({ hasText: 'Python' }).click();
      await page.locator('#langConfirmBtn').click();
      await page.waitForSelector('.gc-home');
      await checkWidth();
      await menu();
      const download = page.waitForEvent('download');
      await page.locator('#exportProgressBtn').click();
      const backup = JSON.parse(readFileSync(await (await download).path(), 'utf8'));
      backup.hintsShown = { [first.id]: 1 };
      backup.progress[first.id] = { pass: false, attempts: 1, history: [{ ok: false, ts: Date.now() }] };
      page.once('dialog', dialog => dialog.accept());
      await page.locator('#importFileInput').setInputFiles({
        name: 'progress.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup))
      });
      await page.waitForSelector('.py-activity');
      await page.reload();
      assert.match(await page.locator('.py-activity').innerText(), /0 of 1/);
      await checkWidth();
      await page.locator('[data-review]').click();
      if (width === 320) await verifyOffline(page, first);
      const editor = page.locator(`#codeEditor_${first.id}`);
      assert.equal(await editor.inputValue(), first.starterCode);
      if (width === 1366) {
        await editor.fill('');
        await page.keyboard.type('def greet(name):');
        await editor.press('Enter');
        await page.keyboard.type('print("hi")');
        assert.equal(await editor.inputValue(), 'def greet(name):\n    print("hi")');
        await editor.press('Control+a');
        await editor.press('Tab');
        assert.equal(await editor.inputValue(), '    def greet(name):\n        print("hi")');
        await editor.press('Shift+Tab');
        assert.equal(await editor.inputValue(), 'def greet(name):\n    print("hi")');
        await editor.fill('print([1)');
        assert.match(await page.locator('.split-middle [role=status]').textContent(), /expected \]/);
        await editor.fill(first.starterCode);
      }
      await checkWidth();
      if (width === 390) {
        await editor.fill(first.solutionCode);
        await page.locator(`#runBtn_${first.id}`).click();
        await page.locator('.test-summary.all-pass').waitFor({ timeout: 90000 });
        await page.locator('.solved-next .btn.primary').click(); // back to the lab that holds this exercise
        await page.locator('.ex-card-done:visible').first().waitFor();
        await page.goBack();
        await page.waitForSelector(`#codeEditor_${first.id}`);
      }
      await page.reload();
      if (width === 390) assert.match(await page.locator('.py-activity').innerText(), /1 of 2/);
      await openRoad(page);
      await page.locator('.rm-stage [data-practice="0:0"]').click();
      await page.waitForSelector('.mastery-card');
      await checkWidth();
      await page.reload();
      await page.locator('.gc-hero [data-lesson]').click();
      await page.waitForSelector('.chapter-page');
      await verifyLabs(page, width === 390);
      await checkWidth();
      if (width !== 390) {
        await page.reload();
        await page.locator('.rm-goal[data-goal="data"]').click();
        for (const [ref, title] of [
          ['0:1', 'Your First Questions'], ['3:1', 'Validate a messy CSV'], ['4:0', 'Independent analytics capstone'],
          ['4:1', 'Delivery Quality Report'], ['4:2', 'School Results Analyzer'],
          ['4:3', 'Independent report and defence']
        ]) {
          await openRoad(page);
          await page.locator('.rm-item-btns [data-open="' + ref + '"]').click();
          const active = page.locator('.lab-panel:not([hidden])');
          await active.waitFor();
          assert.ok((await active.innerText()).includes(title), 'Wrong destination for ' + title);
          if (ref === '3:1') {
            const setup = active.locator('.python-setup').first();
            await setup.locator('summary').click();
            await setup.locator('input').first().check();
            assert.match(await setup.locator('summary').innerText(), /Run with 1 earlier/);
            assert.ok(await setup.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
          }
          await checkWidth();
          await page.reload();
        }
      }
      assert.deepEqual(errors, []);
      await page.close();
      console.log(`Production Python smoke test passed at ${width}px`);
    }
  } finally {
    await server.close();
  }
}
