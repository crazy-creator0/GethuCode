import assert from 'node:assert/strict';

/** The road is folded until the first exercise is solved. */
export async function openRoad(page) {
  await page.locator('.rm-road').waitFor();
  await page.locator('.rm-road').evaluate(el => { el.open = true; });
}

/** The 10-day shop: from the roadmap into a day, a hint, the kit, a lesson link, and a finished day. */
export async function verifyShop(browser, origin, shots) {
  for (const width of [1366, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 850 }, deviceScaleFactor: shots ? 2 : 1 });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const shot = async name => { if (shots) await page.screenshot({ path: `${shots}/${name}-${width}.png` }); };
    const fits = async () => assert.deepEqual(await page.locator('.panel, .chapter-content-inner, .lab-status')
      .evaluateAll(nodes => nodes.filter(n => n.scrollWidth > n.clientWidth + 1).map(n => n.className)), [], `Shop overflow at ${width}`);
    await page.addInitScript(() => localStorage.setItem('gethucode.goal', 'python'));
    await page.goto(`${origin}app.html`);
    const later = page.getByRole('button', { name: /skip|close|got it/i }).first();
    if (await later.isVisible().catch(() => false)) await later.click();
    await openRoad(page);
    const stage = page.locator('.rm-stage').filter({ hasText: 'Build a shop in 10 days' });
    await stage.waitFor();
    assert.match(await stage.innerText(), /0 \/ 10 days/);
    assert.equal(await stage.locator('[data-practice]').count(), 0);
    await stage.scrollIntoViewIfNeeded();
    await shot('roadmap');
    await stage.locator('[data-open]').first().click();
    await page.locator('.chapter-number').getByText('Day 1').waitFor();
    await fits();
    await page.waitForTimeout(shots ? 700 : 0);
    await shot('day1');
    const download = page.waitForEvent('download');
    await page.getByRole('link', { name: 'starter kit (ZIP)' }).click();
    assert.equal((await download).suggestedFilename(), 'shop.zip');

    const hints = page.locator('details.go-deeper');
    assert.equal(await hints.count(), 3);
    assert.equal(await page.locator('details.go-deeper[open]').count(), 0);
    assert.equal(await page.getByRole('heading', { name: 'Prove it' }).isVisible(), true);
    await page.locator('.lab-mark').click();
    await page.locator('.lab-status.done').getByText('Day done').waitFor();
    assert.match(await page.locator('#lessonLabCount').textContent(), /^1 of 10 days$/);
    await page.getByRole('button', { name: 'Next Day' }).click();
    await page.locator('.chapter-number').getByText('Day 2').waitFor();
    await hints.first().locator('summary').click();
    await shot('hint');
    await fits();
    await page.getByRole('link', { name: 'Lab 14.1', exact: true }).click();
    await page.locator('.lab-panel:not([hidden]) .section-heading').getByText('Injection Prevention').waitFor();
    await page.locator('#lessonBack').click();
    await stage.waitFor();
    assert.match(await stage.innerText(), /1 \/ 10 days/);
    await stage.locator('[data-open]').first().click();
    await page.locator('.chapter-number').getByText('Day 2').waitFor(); // continues where the learner stopped
    assert.deepEqual(errors, []);
    await page.close();
  }
}
