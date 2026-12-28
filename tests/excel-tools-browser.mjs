/**
 * Uses the free practice sheet of the Excel page with a real keyboard and mouse: every toolbar button and menu item,
 * typing, copy and paste, fill, undo, sheets, pivots, charts, the exam and the saved progress.
 *
 *   npm run build && node tests/excel-tools-browser.mjs [folder with a build]
 */
/* global CTX, STATE, WORLDS, EXAM, applySettings, openSandbox, openChallenge, solutionOf, startExam, showExamQuestion, selectCell, commitActiveCellValue, cellValue, toText */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';
import { serve } from './safety-browser.mjs';

const site = await serve(path.resolve(process.argv[2] || 'dist'));
const url = site.url.replace('app.html', 'excel/index.html');
const browser = await chromium.launch();
let failed = 0;

for (const [skin, width, height] of [['excel', 1280, 900], ['sheets', 1280, 900], ['sheets', 390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('dialog', d => { errors.push(`dialog: ${d.message()}`); d.dismiss(); });
  await page.goto(url);
  await page.evaluate(look => { STATE.settings.uiSkin = look; STATE.settings.sound = false; applySettings(); }, skin);

  const td = ref => page.locator(`table.grid td[data-ref="${ref}"]`);
  const shown = ref => td(ref).innerText().then(t => t.trim());
  const cell = ref => page.evaluate(r => { const c = CTX.wb.activeSheet().cells[r]; return c && { v: c.v, f: c.f, fmt: c.fmt, shown: toText(cellValue(c)) }; }, ref);
  const keys = async (...all) => { for (const k of all) await page.keyboard.press(k); };
  const drag = async (a, b) => { await td(a).hover(); await page.mouse.down(); await td(b).hover(); await page.mouse.up(); };
  const run = name => page.evaluate(n => window[n](), name);
  const tip = () => page.evaluate(() => document.getElementById('modalBack').classList.contains('show'));
  /** A new, empty practice sheet with these rows from A1. */
  const sheet = async (rows = []) => {
    await page.evaluate(data => {
      openSandbox();
      const { wb } = CTX;
      for (const name of [...wb.order].slice(1)) wb.remove(name);
      const s = wb.activeSheet();
      Object.assign(s, { cells: {}, rows: 16, cols: 10, merges: [], filters: {}, filterActive: false, condRules: [], validations: {}, chart: null, freezeRows: 0, freezeCols: 0, showFormulas: false });
      data.forEach((row, r) => row.forEach((v, c) => { selectCell(String.fromCharCode(65 + c) + (r + 1)); commitActiveCellValue(String(v)); }));
      CTX.undoStack = []; CTX.redoStack = [];
      selectCell('A1');
    }, rows);
  };
  const check = async (name, work) => {
    const before = errors.length;
    try { await work(); assert.deepEqual(errors.slice(before), []); } catch (e) { failed++; console.log(`✗ ${name} (${skin}, ${width}px): ${e.message.split('\n').slice(0, 12).join(' ')}`); }
    await page.evaluate(() => { document.getElementById('modalBack').classList.remove('show'); });
  };
  const table = [['Item', 'Sold'], ['Pen', 9], ['Bag', 100], ['Cap', 25]];

  await check('typing with Enter and Tab', async () => {
    await sheet();
    await td('A1').click();
    await page.keyboard.type('Pen'); await keys('Tab');
    await page.keyboard.type('1,50,000'); await keys('Enter');
    await page.keyboard.type('=b1*2'); await keys('Enter');
    assert.deepEqual([await shown('A1'), await shown('B1'), await shown('B2')], ['Pen', '1,50,000', '300000']);
  });
  await check('typing in a dialog goes into the dialog', async () => {
    await sheet([['old', 5]]);
    await td('A1').click(); await run('toolbarFindReplace');
    await page.locator('#modalFind').click(); await page.keyboard.type('OLD');
    await page.locator('#modalReplace').click(); await page.keyboard.type('new'); await keys('Enter');
    assert.equal(await tip(), false);
    assert.deepEqual([await shown('A1'), await shown('B1')], ['new', '5']);
    await run('toolbarFindReplace'); await keys('Enter');
    assert.equal(await tip(), true, 'an empty search must not close the dialog');
    await keys('Escape');
    assert.equal(await tip(), false);
    assert.equal(await page.locator('#view-sandbox').evaluate(v => v.classList.contains('active')), true, 'Escape must not leave the sheet');
  });
  await check('a tap on another cell saves what is typed in the formula bar', async () => {
    await sheet();
    await td('B2').click(); await page.locator('#formulaInput').click(); await page.keyboard.type('77'); await td('D4').click();
    assert.equal(await shown('B2'), '77');
    assert.equal(await page.locator('#nameBox').inputValue(), 'D4');
  });
  await check('hints open one after the other and stay open', async () => {
    await page.evaluate(() => openChallenge('w2', 0));
    for (const n of [1, 2, 3]) await page.getByRole('button', { name: `Show hint ${n} of 3` }).click();
    assert.equal(await page.locator('.hint-item.revealed').count(), 3);
    assert.equal(await page.locator('#hint-list button').count(), 0);
  });
  await check('picking cells for a formula', async () => {
    await sheet([[1, 10], [2, 20], [3, 30]]);
    await td('C1').click(); await page.keyboard.type('=SUM('); await drag('A1', 'B3'); await page.keyboard.type(')');
    await td('E5').click(); // the formula is complete, so this tap saves it
    assert.equal((await cell('C1')).f, '=SUM(A1:B3)');
    assert.equal(await shown('C1'), '66');
    await td('C2').click(); await page.keyboard.type('=A1+'); await td('B2').click(); await keys('Enter');
    assert.equal((await cell('C2')).f, '=A1+B2');
    await td('C3').click(); await page.keyboard.type('='); await keys('ArrowLeft', 'ArrowLeft', 'Enter');
    assert.equal((await cell('C3')).f, '=A3');
    // Ctrl+Arrow jumps to the end of the data, also inside a formula.
    await td('D1').click(); await page.keyboard.type('=SUM('); await td('A1').click(); await keys('Control+Shift+ArrowDown'); await page.keyboard.type(')'); await keys('Enter');
    assert.equal((await cell('D1')).f, '=SUM(A1:A3)');
    await td('A1').click(); await keys('Control+ArrowDown');
    assert.equal(await page.inputValue('#nameBox'), 'A3');
    await keys('Control+Shift+ArrowUp');
    assert.equal(await page.inputValue('#nameBox'), 'A3:A1');
    // In the formula bar the arrows move the cursor in the text.
    await td('C2').click(); await page.locator('#formulaInput').click(); await keys('End', 'ArrowLeft', 'ArrowRight', 'Enter');
    assert.equal((await cell('C2')).f, '=A1+B2');
  });
  await check('copy and paste', async () => {
    await sheet([[1, '=a1*10'], [2], [3], [4]]);
    await td('B1').click(); await keys('Control+c'); await drag('B2', 'B4'); await keys('Control+v');
    await page.waitForFunction(() => CTX.wb.activeSheet().cells.B4?.f);
    assert.deepEqual([(await cell('B4')).f, await shown('B4')], ['=A4*10', '40']);
    await td('B4').click(); await keys('Control+c'); await td('D1').click(); await keys('Control+Shift+V');
    await page.waitForFunction(() => CTX.wb.activeSheet().cells.D1?.v === 40);
    assert.equal((await cell('D1')).f, null);
    // Cut: formulas that used the cell follow it.
    await td('A1').click(); await keys('Control+x'); await td('F1').click(); await keys('Control+v');
    await page.waitForFunction(() => CTX.wb.activeSheet().cells.F1?.v === 1);
    assert.deepEqual([await shown('A1'), (await cell('B1')).f], ['', '=F1*10']);
    // Cells copied in another program.
    await page.evaluate(() => navigator.clipboard.writeText('City\tSales\r\nChennai\t₹1,200\r\nMadurai\t18%\r\n'));
    await td('A15').click(); await keys('Control+v');
    await page.waitForFunction(() => CTX.wb.activeSheet().cells.A17?.v === 'Madurai');
    assert.deepEqual([await shown('B16'), await shown('B17')], ['₹1,200', '18%']);
  });
  await check('fill handle, fill down and fill right', async () => {
    await sheet([[1, 'Jan', '2026-01-30', 'Week 1', '=$A1+A2'], [3]]);
    const pull = async (from, to) => { const h = page.locator('.fillhandle'); await h.hover(); await page.mouse.down(); await td(to).hover(); await page.mouse.up(); return from; };
    await drag('A1', 'A2'); await pull('A2', 'A5');
    await td('B1').click(); await pull('B1', 'B3');
    await td('C1').click(); await pull('C1', 'C3');
    await td('D1').click(); await pull('D1', 'D3');
    await td('E1').click(); await pull('E1', 'E2');
    assert.deepEqual([await shown('A5'), await shown('B3'), await shown('C3'), await shown('D3'), (await cell('E2')).f], ['9', 'Mar', '2026-02-01', 'Week 3', '=$A2+A3']);
    await drag('E1', 'E4'); await keys('Control+d');
    assert.equal((await cell('E4')).f, '=$A4+A5');
    await drag('E1', 'F1'); await keys('Control+r');
    assert.equal((await cell('F1')).f, '=$A1+B2');
  });
  await check('insert and delete rows and columns, and undo', async () => {
    await sheet([['Name', 'Marks'], ['Asha', 40], ['Ravi', 60], ['Total', '=SUM(B2:B3)'], ['Copy', '=B2']]);
    await td('A3').click(); await run('toolbarInsertRow');
    assert.deepEqual([(await cell('B5')).f, await shown('B5')], ['=SUM(B2:B4)', '100']);
    await keys('Control+z');
    assert.deepEqual([(await cell('B4')).f, await page.locator('table.grid tbody tr').count()], ['=SUM(B2:B3)', 16]);
    await keys('Control+y');
    assert.equal((await cell('B5')).f, '=SUM(B2:B4)');
    await keys('Control+z');
    await page.locator('table.grid td.rowhead').nth(1).click(); // a tap on the row number selects the row
    await run('toolbarDeleteRow');
    assert.deepEqual([(await cell('B3')).f, await shown('B4')], ['=SUM(B2:B2)', '#REF!']);
    await keys('Control+z');
    await td('A1').click(); await run('toolbarInsertCol');
    assert.equal((await cell('C4')).f, '=SUM(C2:C3)');
    await run('toolbarDeleteCol');
    assert.equal((await cell('B4')).f, '=SUM(B2:B3)');
    await keys('Control+a'); await run('toolbarDeleteRow');
    assert.equal(await shown('A1'), 'Name', 'the last row stays');
  });
  await check('text and number formats', async () => {
    await sheet([[1234.5, 'text'], [-2, 0.256]]);
    await td('A1').click(); await keys('Control+b'); await drag('A1', 'B1'); await keys('Control+b');
    assert.deepEqual([(await cell('A1')).fmt.bold, (await cell('B1')).fmt.bold], [true, true]);
    await keys('Control+u');
    assert.match(await td('A1').getAttribute('style'), /underline/);
    assert.match(await td('A1').getAttribute('style'), /text-align:right/);
    // The change must be on the screen, not only in the data.
    const text = ref => td(ref).locator('.cellval').evaluate(el => { const r = document.createRange(); r.selectNodeContents(el); const a = r.getBoundingClientRect(), b = el.getBoundingClientRect(), c = getComputedStyle(el); return { left: a.left - b.left, right: b.right - a.right, size: c.fontSize, wrap: c.whiteSpace }; });
    await td('B1').click(); await page.evaluate(() => window.toolbarAlign('right'));
    assert.ok((await text('B1')).right < 10);
    await page.evaluate(() => window.toolbarAlign('center'));
    const middle = await text('B1'); assert.ok(Math.abs(middle.left - middle.right) < 3);
    await page.evaluate(() => { window.toolbarFontSize('20'); window.toolbarWrap(); });
    assert.deepEqual([(await text('B1')).size, (await text('B1')).wrap], ['20px', 'normal']);
    await td('A1').click(); await run('toolbarComma');
    assert.equal(await shown('A1'), '1,234.5');
    await page.evaluate(() => window.toolbarDecimal(1));
    assert.equal(await shown('A1'), '1,234.50');
    await run('toolbarCurrency');
    assert.equal(await shown('A1'), '₹1,234.50');
    await page.evaluate(() => window.toolbarDecimal(-1));
    assert.equal(await shown('A1'), '₹1,234.5');
    await run('toolbarScientific');
    assert.equal(await shown('A1'), '1.23E+03');
    await td('A2').click(); await run('toolbarCurrency');
    assert.equal(await shown('A2'), '-₹2.00');
    await td('B2').click(); await run('toolbarPercent');
    assert.equal(await shown('B2'), '26%');
    assert.equal(await page.locator('#formulaInput').inputValue(), '25.6%');
    await page.keyboard.type('5'); await keys('Enter');
    assert.equal((await cell('B2')).v, 0.05);
  });
  await check('format painter', async () => {
    await sheet([['a', 'b']]);
    await td('A1').click(); await run('toolbarFormatPainter'); await keys('Escape');
    await keys('Control+i'); await run('toolbarFormatPainter'); await td('B1').click();
    assert.equal((await cell('B1')).fmt.italic, true);
    assert.equal(await shown('B1'), 'b');
  });
  await check('merge and unmerge', async () => {
    await sheet([['Title', 'x'], [1, 2]]);
    await drag('A1', 'C1'); await run('toolbarMerge');
    assert.equal(await td('A1').getAttribute('colspan'), '3');
    assert.equal(await td('B1').count(), 0);
    await keys('ArrowRight');
    assert.equal(await page.locator('#nameBox').inputValue(), 'D1');
    await td('A1').click(); await run('toolbarMerge');
    assert.equal(await td('B1').count(), 1);
    await keys('Control+z', 'Control+z');
    assert.equal(await shown('B1'), 'x');
  });
  await check('sort and filter', async () => {
    await sheet([['Item', 'Sold', 'Day', 'Twice'], ['Pen', 9, '2026-03-01', '=B2*2'], ['Bag', 100, '2025-12-31', '=B3*2'], ['Cap', 25, '2026-01-15', '=B4*2']]);
    await td('B3').click(); await page.evaluate(() => window.toolbarSort('desc'));
    assert.deepEqual([await shown('A1'), await shown('A2'), await shown('A4'), await shown('D2'), (await cell('D2')).f], ['Item', 'Bag', 'Pen', '200', '=B2*2']);
    await td('C2').click(); await page.evaluate(() => window.toolbarSort('asc'));
    assert.deepEqual([await shown('C2'), await shown('C4')], ['2025-12-31', '2026-03-01']);
    await run('toolbarFilterToggle');
    await page.locator('.filter-icon').nth(1).click();
    await page.getByRole('button', { name: /Sort Z→A/ }).click();
    assert.equal(await shown('B2'), '100');
    await page.locator('.filter-icon').first().click();
    await page.locator('.filter-search-input').click(); await page.keyboard.type('bag');
    assert.equal(await page.locator('.filter-check-row').count(), 1);
    await page.locator('.filter-search-input').fill('');
    await page.getByRole('link', { name: 'Clear', exact: true }).click();
    await page.locator('.filter-check-row', { hasText: 'Pen' }).locator('input').check();
    await page.locator('#filterDropdownPanel').getByRole('button', { name: 'OK' }).click();
    assert.deepEqual([await td('A1').isVisible(), await td('A2').isVisible(), await td('A4').isVisible()], [true, false, true]);
    await page.getByText('Clear all filters').click();
    assert.equal(await td('A2').isVisible(), true);
  });
  await check('remove duplicates', async () => {
    await sheet([['a', 1, 'keep 1'], ['A', 1, 'keep 2'], ['b', 2, 'keep 3']]);
    await drag('A1', 'B3'); await run('toolbarRemoveDuplicates');
    assert.deepEqual([await shown('A2'), await shown('A3'), await shown('C2'), await shown('C3')], ['b', '', 'keep 2', 'keep 3']);
  });
  await check('rules, validation, checkbox, comment and protection can be removed', async () => {
    await sheet([[5], [50]]);
    await drag('A1', 'A2'); await run('toolbarCondFormat');
    await page.locator('#modalVal').fill('10'); await page.locator('#modalApplyBtn').click();
    assert.match(await td('A2').getAttribute('style'), /#b7e1cd/);
    await run('toolbarCondFormat'); await page.locator('#modalClearRules').click();
    assert.doesNotMatch(await td('A2').getAttribute('style'), /#b7e1cd/);
    await td('B1').click(); await run('toolbarValidation');
    await page.locator('#modalOpts').fill('Yes, No'); await keys('Enter');
    await td('B1').locator('select').selectOption('No');
    assert.equal((await cell('B1')).v, 'No');
    await run('toolbarValidation'); await page.locator('#modalType').selectOption('none'); await page.locator('#modalApplyBtn').click();
    assert.equal(await td('B1').locator('select').count(), 0);
    await td('B2').click(); await run('toolbarValidation'); await page.locator('#modalType').selectOption('range');
    await page.locator('#modalMin').fill('1'); await page.locator('#modalMax').fill('9'); await page.locator('#modalApplyBtn').click();
    await td('B2').click(); await page.keyboard.type('20'); await keys('Enter');
    assert.equal(await shown('B2'), ''); assert.equal(await page.locator('.cell-input').count(), 0);
    await td('C1').click(); await run('toolbarInsertCheckbox'); await td('C1').locator('input').click();
    assert.equal((await cell('C1')).v, true);
    await keys('Delete');
    assert.equal(await td('C1').locator('input').count(), 0);
    await td('A1').click(); await run('toolbarComment'); await page.locator('#modalComment').fill('Check'); await page.locator('#modalApplyBtn').click();
    assert.equal(await td('A1').locator('.comment-dot').count(), 1);
    await run('toolbarComment'); assert.equal(await page.locator('#modalComment').inputValue(), 'Check');
    await page.locator('#modalComment').fill(''); await page.locator('#modalApplyBtn').click();
    assert.equal(await td('A1').locator('.comment-dot').count(), 0);
    await run('toolbarProtect'); await page.keyboard.type('9');
    assert.equal(await page.locator('.cell-input').count(), 0);
    await run('toolbarProtect'); await page.keyboard.type('9'); await keys('Enter');
    assert.equal(await shown('A1'), '9');
  });
  await check('sheets', async () => {
    await sheet([[7]]);
    await page.getByTitle('Add sheet').click();
    await td('A1').click(); await page.keyboard.type('=Sheet1!A1*2'); await keys('Enter');
    assert.equal(await shown('A1'), '14');
    await page.locator('.sheet-tab', { hasText: 'Sheet1' }).dblclick();
    await page.locator('#modalSheetName').fill('My data'); await keys('Enter');
    await page.locator('.sheet-tab', { hasText: 'Sheet2' }).click();
    assert.deepEqual([(await cell('A1')).f, await shown('A1')], ["='My data'!A1*2", '14']);
    await page.locator('.sheet-tab', { hasText: 'My data' }).dblclick(); await page.locator('#modalDeleteSheet').click();
    assert.equal(await shown('A1'), '#REF!');
    await td('A1').click(); await keys('Control+z');
    assert.equal(await shown('A1'), '14');
  });
  await check('pivot table', async () => {
    await sheet([['Region', 'Sales'], ['North', 10], ['South', 30], ['North', 20]]);
    await run('toolbarPivot');
    assert.deepEqual([await shown('A2'), await shown('B2'), await shown('B4')], ['North', '30', '60']);
    await page.evaluate(() => window.updatePivotValShowAs(0, 'pctTotal'));
    assert.equal(await shown('B2'), '50.0%');
    const label = page.locator('#pivotSidebarHost input[type="text"]').first();
    if (await label.count()) { await label.click(); await page.keyboard.type('Share'); await keys('Tab'); assert.match(await shown('B1'), /Share/); }
    await page.evaluate(() => { selectCell('A2'); commitActiveCellValue('x'); });
    assert.equal(await shown('A2'), 'North');
    await run('deletePivotSheet');
    assert.equal(await page.locator('.sheet-tab', { hasText: 'Pivot' }).count(), 0);
    await run('doUndo');
    assert.equal(await page.locator('.sheet-tab', { hasText: 'Pivot' }).count(), 1);
  });
  await check('charts', async () => {
    await sheet(table);
    await td('B2').click(); await page.evaluate(() => window.toolbarChartQuick('bar'));
    assert.equal(await page.locator('#extraResults rect[rx]').count(), 3);
    await drag('A2', 'B4'); await page.evaluate(() => window.toolbarChartQuick('pie'));
    assert.equal(await page.locator('#extraResults path').count(), 3, 'a range without headings keeps its first row');
    await run('toolbarChart'); await page.locator('#modalChartType').selectOption('line'); await page.locator('#modalChartTitle').fill('Sales'); await keys('Enter');
    assert.equal(await page.locator('#extraResults circle').count(), 3);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    await page.getByRole('button', { name: /Remove chart/ }).click();
    assert.equal(await page.locator('#extraResults').isVisible(), false);
  });
  await check('freeze, zoom and show formulas', async () => {
    await sheet([['a', '=1+1']]);
    await run('toolbarFreeze'); await page.locator('#modalFreezeRows').selectOption('1'); await page.locator('#modalFreezeCols').selectOption('1'); await page.locator('#modalApplyBtn').click();
    await page.evaluate(() => { document.getElementById('gridScrollWrap').scrollTop = 150; });
    const [head, one, two] = await page.evaluate(() => ['th.corner', 'td[data-ref="A1"]', 'td[data-ref="A9"]'].map(q => { const b = document.querySelector(`table.grid ${q}`).getBoundingClientRect(); return { top: b.top, bottom: b.bottom, left: b.left, right: b.right }; }));
    assert.ok(Math.abs(one.top - head.bottom) < 2 && Math.abs(one.left - head.right) < 2, 'row 1 stays right under the letters');
    assert.ok(two.left === one.left);
    await td('B1').click(); await keys('Control+`');
    assert.equal(await shown('B1'), '=1+1');
    await keys('Control+`');
    for (let i = 0; i < 17; i++) await keys('ArrowDown');
    assert.equal(await td('B18').isVisible(), true, 'the practice sheet grows');
  });
  await check('every button and menu item works without an error', async () => {
    const buttons = '#toolbarHost button, #toolbarHost [onclick]';
    await sheet(table);
    const count = await page.locator(buttons).count();
    assert.ok(count > 40, `${count} buttons`);
    for (let i = 0; i < count; i++) {
      await page.evaluate(([list, n]) => {
        const el = document.querySelectorAll(list)[n];
        if (!el || /open(Sandbox|World)|showView|startExam|chooseUISkin|print|import-file/.test(el.getAttribute('onclick') || '')) return;
        selectCell('A2'); CTX.sel = { start: 'A2', end: 'B3' };
        el.click();
        document.getElementById('modalApplyBtn')?.click();
        document.getElementById('modalBack').classList.remove('show');
      }, [buttons, i]);
      if (i % 10 === 9) await sheet(table);
      if (errors.length) throw new Error(`button ${i}: ${errors.at(-1)}`);
    }
  });
  await check('a typed answer counts without Enter', async () => {
    const at = await page.evaluate(() => {
      const w = WORLDS.find(x => x.challenges.some(c => c.type === 'formula' && solutionOf(c))), i = w.challenges.findIndex(c => c.type === 'formula' && solutionOf(c));
      openChallenge(w.id, i);
      return { cell: w.challenges[i].target.cell, formula: solutionOf(w.challenges[i]) };
    });
    await td(at.cell).dblclick(); await page.keyboard.type(at.formula);
    await page.getByRole('button', { name: /Check My Work/ }).click();
    assert.equal(await page.evaluate(() => !!CTX.solved), true);
  });
  await check('a wrong answer says what is wrong', async () => {
    const says = async (id, work, message) => {
      await page.evaluate(ch => { const w = WORLDS.find(x => x.challenges.some(c => c.id === ch)); openChallenge(w.id, w.challenges.findIndex(c => c.id === ch)); }, id);
      await page.evaluate(work);
      await page.getByRole('button', { name: /Check My Work/ }).click();
      assert.match(await page.locator('#feedback-box').innerText(), message, id);
      assert.equal(await page.evaluate(() => !!CTX.solved), false, id);
    };
    const put = (ref, v) => `selectCell('${ref}'); commitActiveCellValue(${JSON.stringify(v)});`;
    await says('w2c1', put('C3', '=SUM(A1:A5)'), /Your formula is in C3, but the task asks for B1/);
    await says('w2c1', put('B1', 'SUM(A1:A5)'), /needs an = at the start/);
    await says('w2c1', put('B1', '3100'), /You typed the result/);
    await says('w2c1', put('B1', '=A1+A2+A3+A4+A5'), /has to come from SUM/);
    await says('w2c1', put('B1', '=SUM(A1:A4)'), /reads A1:A4.*needs A1:A5/s);
    await says('w2c4', put('B1', '=IF(A1>500,Free,Pay)'), /#NAME\?.*double quotes/s);
    await says('w2c4', put('B1', '=IF(A1>500,"Pay","Free")'), /B1 shows "Pay"/);
    await says('w4c3', put('A1', '15 pcs'), /A1 contains "15 pcs"/);
    await says('w11c4', put('E1', '=FILTER(A1:C5,B1:B5="Madurai")'), /.+/);
    await says('w1c2', put('A1', 'Cash box'), /B1 is still empty/);
    await says('w18c1', '', /no pivot table/);
    await says('w1c1', 'document.querySelector(\'.mcq-option[data-idx="1"]\').click()', /the letter comes first/);
    // Sorting only the numbers tears the rows apart.
    await says('w2b1', () => { const { cells } = CTX.wb.activeSheet(); [87, 66, 52, 41].forEach((v, i) => { cells[`B${i + 2}`].v = v; cells[`B${i + 2}`]._cache = v; }); }, /names stayed/);
  });
  await check('a question without a choice is not counted as wrong', async () => {
    await page.evaluate(() => openChallenge('w1', 0));
    const before = await page.evaluate(() => STATE.accuracy.attempts);
    await page.getByRole('button', { name: /Check My Work/ }).click();
    assert.equal(await page.evaluate(() => STATE.accuracy.attempts), before);
  });
  await check('the table of a lesson shows its formulas and opens for practice', async () => {
    await page.evaluate(() => window.openLesson(1));
    assert.equal(await page.locator('.lesson-formula').innerText().then(t => t.replace(/\s+/g, ' ')), 'B5 =SUM(B2:B4)');
    await page.locator('.has-formula[data-ref="B7"]').click();
    assert.match(await page.locator('.lesson-formula').innerText(), /=MAX\(B2:B4\)/);
    await page.getByRole('button', { name: /Open this table/ }).click();
    assert.equal(await shown('B5'), '2010');
    await td('B2').dblclick(); await keys('Control+a'); await page.keyboard.type('1000'); await keys('Enter');
    assert.equal(await shown('B5'), '2390');
  });
  await check('the exam shows the answers of missed questions', async () => {
    await page.evaluate(() => { startExam(); EXAM.qs = [WORLDS[0].challenges[0], WORLDS[1].challenges[0]]; showExamQuestion(); });
    await page.locator('#exam-stage .mcq-option[data-idx="1"]').click();
    await page.getByRole('button', { name: /Submit Answer/ }).click();
    await page.waitForFunction(() => EXAM.i === 1 && CTX.ch === EXAM.qs[1]);
    await page.getByRole('button', { name: /Submit Answer/ }).click();
    await page.locator('.exam-review summary').nth(1).click();
    assert.match(await page.locator('.exam-review').innerText(), /=SUM\(A1:A5\)/);
    await page.locator('.exam-review details').nth(1).getByRole('button', { name: /Read the lesson/ }).click();
    assert.match(await page.locator('#lesson-content h1').innerText(), /first formulas/);
  });
  await check('the exam counts every question once', async () => {
    await page.evaluate(() => {
      startExam();
      EXAM.qs = WORLDS.flatMap(w => w.challenges).filter(c => c.type === 'mcq').slice(0, 10);
      showExamQuestion();
    });
    for (let i = 0; i < 10; i++) {
      await page.waitForFunction(n => EXAM.i === n && CTX.ch === EXAM.qs[n], i);
      await page.locator(`#exam-stage .mcq-option[data-idx="${await page.evaluate(() => CTX.ch.answer)}"]`).click();
      await page.getByRole('button', { name: /Submit Answer/ }).dblclick();
    }
    await page.getByText('You scored 10 / 10.').waitFor();
    await page.locator('.certificate').waitFor();
    assert.match(await page.locator('.certificate').innerText(), /Score 10 \/ 10/);
    await page.emulateMedia({ media: 'print' });
    assert.deepEqual([await page.locator('.certificate').isVisible(), await page.locator('#view-exam').isVisible()], [true, false], 'the certificate is printed alone');
    await page.emulateMedia({ media: null });
    await page.locator('#modalBack').getByRole('button', { name: 'Close' }).click();
  });
  await check('progress is exported and comes back', async () => {
    await page.evaluate(() => { window.showView('view-dashboard'); window.renderDashboard(); });
    const [file] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => window.downloadSave())]);
    const saved = await fs.readFile(await file.path(), 'utf8');
    const solved = Object.keys(JSON.parse(saved).completed).length;
    assert.ok(solved > 0);
    await page.evaluate(() => { localStorage.removeItem('gethucode_excel_v1'); });
    await Promise.all([page.waitForEvent('load'), page.locator('#import-file').setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(saved) })]); // eslint-disable-line no-undef
    assert.equal(await page.evaluate(() => Object.keys(STATE.completed).length), solved);
  });
  console.log(`tools checked in the ${skin} view at ${width}px`);
  await context.close();
}
await browser.close();
await site.close();
process.exit(failed ? 1 : 0);
