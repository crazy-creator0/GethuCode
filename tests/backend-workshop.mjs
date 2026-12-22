import assert from 'node:assert/strict';

export async function verifyWorkshop(browser, origin) {
  for (const width of [1366, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const fits = async () =>
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        `Workshop overflow at ${width}`,
      );
    await page.goto(`${origin}backend/index.html#orders`);
    await page.locator('#platform').waitFor();
    await fits();
    const download = page.waitForEvent('download');
    await page.locator('main [download]').click();
    assert.equal((await download).suggestedFilename(), 'orders.zip');
    await page.getByText('Start step 1 →').click();
    const solution = page.locator('.reveal pre');
    await page.locator('.reveal').waitFor();
    assert.equal(await solution.isVisible(), false);
    await page.locator('.reveal summary').click();
    assert.match(await solution.innerText(), /def connect/);
    await fits();
    await page.getByText('Next step →').click();
    await page.getByText('Reserve atomically', { exact: true }).waitFor();
    assert.equal(await solution.isVisible(), false);
    await page.getByText('← Back').click();
    await page.getByText('Create the stock table', { exact: true }).waitFor();
    await page.goto(`${origin}backend/index.html#24/8`);
    await page.getByText('Nested savepoints', { exact: true }).waitFor();
    await fits();
    await page.getByText('Next · Finish →').click();
    await page.getByText('Check the whole kit', { exact: true }).waitFor();
    await page.getByText('HTTP simulator').click();
    await page.locator('#send').click();
    assert.match(await page.locator('pre').innerText(), /201[\s\S]*2500/);
    await page.locator('textarea').fill('{"quantity":4}');
    await page.locator('#send').click();
    assert.match(await page.locator('pre').innerText(), /409/);
    await fits();
    await page.locator('nav a[href="#flow"]').click();
    await page.getByText('Next step →').click();
    assert.equal(
      await page
        .locator('.node.active')
        .innerText()
        .then((s) => s.includes('Middleware')),
      true,
    );
    await page.getByText('SQL playground').click();
    await page.locator('#run').waitFor();
    await fits();
    if (width === 1366) {
      await page.locator('#run').click();
      await page.locator('table').waitFor({ timeout: 90000 });
      assert.equal(await page.locator('tr').count(), 4);
      await page.locator('.reveal summary').click();
      await page.locator('textarea').fill("SELECT 'Bun' AS name");
      await page.locator('#check').click();
      await page.locator('[role=status]').filter({ hasText: 'Try again' }).waitFor();
      await page.locator('select').selectOption({ label: 'Find unsold items' });
      await page.locator('#check').click();
      await page.locator('[role=status]').filter({ hasText: 'Passed' }).waitFor();
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
}
