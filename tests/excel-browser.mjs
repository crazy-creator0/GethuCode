/**
 * Solves every challenge of the Excel page the way a learner does: typing in cells, using the toolbar and tapping answers.
 *
 *   npm run build && node tests/excel-browser.mjs [folder with a build]
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';
import { serve } from './safety-browser.mjs';

const site = await serve(path.resolve(process.argv[2] || 'dist'));
const url = site.url.replace('app.html', 'excel/index.html');
const browser = await chromium.launch();

/** Runs in the page: does what the challenge asks. Returns nothing; the page's own check decides. */
function solve() {
  /* global CTX, solutionOf, selectCell, commitActiveCellValue, toolbarFormat, toolbarSort, toolbarFilterToggle, openFilterDropdown, clearAllFilterValues, toggleFilterValue, applyFilterDropdown, toolbarCondFormat, toolbarValidation, toolbarFindReplace, toolbarComment, toolbarProtect, toolbarChart, toolbarPivot, addPivotRow, removePivotRow, addPivotCol, addPivotVal, removePivotVal, updatePivotValAgg, addPivotFilter, setPivotFilterAll, togglePivotFilterValue */
  const { ch } = CTX, t = ch.target;
  const type = (ref, value) => { selectCell(ref); commitActiveCellValue(String(value)); };
  const select = range => { const [a, b] = range.split(':'); selectCell(a); CTX.sel = { start: a, end: b || a }; };
  const fill = values => { for (const [id, v] of Object.entries(values)) { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); } document.getElementById('modalApplyBtn').click(); };
  if (ch.type === 'mcq') return document.querySelector(`.mcq-option[data-idx="${ch.answer}"]`).click();
  if (ch.type === 'value') return Object.entries(t.cells).forEach(([ref, v]) => type(ref, v));
  if (ch.type === 'format') { select(t.cell); return toolbarFormat('bold'); }
  if (ch.type === 'formula') return type(t.cell, solutionOf(ch) || t.value);
  switch (t.action) {
    case 'sort': select('A1:B5'); return toolbarSort(t.dir);
    case 'filter': toolbarFilterToggle(); openFilterDropdown(t.col, document.querySelector('.filter-icon')); clearAllFilterValues(); toggleFilterValue(t.value, true); return applyFilterDropdown();
    case 'condformat': select(t.range); toolbarCondFormat(); return fill({ modalOp: t.op, modalVal: t.value });
    case 'validation-list': select(t.range); toolbarValidation(); return fill({ modalOpts: t.options.join(', ') });
    case 'validation-range':
      select(t.range); toolbarValidation();
      document.getElementById('modalType').value = 'range'; document.getElementById('modalType').onchange();
      return fill({ modalMin: t.min, modalMax: t.max });
    case 'findreplace': toolbarFindReplace(); return fill({ modalFind: t.find, modalReplace: t.replace });
    case 'comment': select(t.cell); toolbarComment(); return fill({ modalComment: 'Please verify this figure.' });
    case 'protect': select(t.range); return toolbarProtect();
    case 'chart': select('A1:B5'); toolbarChart(); return fill({ modalChartType: t.type });
    case 'pivot': {
      toolbarPivot();
      const config = () => CTX.wb.activeSheet().pivotConfig;
      while (config().rowCols.length) removePivotRow(0);
      while (config().valFields.length) removePivotVal(0);
      (t.groupCols || [t.groupCol]).forEach(c => addPivotRow(c));
      (t.colCols || []).forEach(c => addPivotCol(c));
      addPivotVal(t.valueCol); updatePivotValAgg(0, t.agg);
      if (t.filter) { addPivotFilter(t.filter.col); setPivotFilterAll(0, false); togglePivotFilterValue(0, t.filter.val, true); }
      return;
    }
    default: throw new Error(`No way to solve ${t.action}`);
  }
}

let failed = 0;
for (const [skin, width, height] of [['sheets', 390, 844], ['excel', 1280, 860]]) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  await page.evaluate(look => { STATE.settings.uiSkin = look; STATE.settings.sound = false; applySettings(); }, skin); // eslint-disable-line no-undef
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  const worlds = await page.evaluate(() => WORLDS.map(w => ({ id: w.id, ids: w.challenges.map(c => c.id) }))); // eslint-disable-line no-undef
  let solved = 0;
  for (const [w, world] of worlds.entries()) {
    await page.evaluate(i => openLesson(i), w); // eslint-disable-line no-undef
    if (await wide()) { failed++; console.log(`✗ lesson ${world.id} is wider than the screen at ${width}px`); }
    for (const [i, id] of world.ids.entries()) {
      await page.evaluate(([a, b]) => openChallenge(a, b), [world.id, i]); // eslint-disable-line no-undef
      const check = page.getByRole('button', { name: /Check My Work/ });
      await check.click();
      assert.equal(await page.evaluate(() => !!CTX.solved), false, `${id} passes with nothing done`); // eslint-disable-line no-undef
      await page.evaluate(solve);
      await check.click();
      const ok = await page.evaluate(() => !!CTX.solved); // eslint-disable-line no-undef
      if (ok) solved++; else { failed++; console.log(`✗ ${id} is not accepted: ${await page.locator('#feedback-box').innerText()}`); }
      if (await wide()) { failed++; console.log(`✗ ${id} is wider than the screen at ${width}px`); }
    }
  }
  console.log(`${solved} challenges solved at ${width}px (${skin} view)`);

  // A typed-in answer is not a formula that works.
  await page.evaluate(() => { openChallenge('w8', 0); selectCell('B1'); commitActiveCellValue('=COUNTIF(A1:A6,"Completed")*0+3'); }); // eslint-disable-line no-undef
  await page.getByRole('button', { name: /Check My Work/ }).click();
  assert.match(await page.locator('#feedback-box').innerText(), /not when the data changes/);

  // A copied formula moves its references; "values only" pastes the result.
  const pasted = await page.evaluate(() => {
    /* global openSandbox, INTERNAL_CLIPBOARD:writable, doPaste */
    openSandbox();
    for (const [ref, v] of [['A1', '4'], ['B1', '1,250'], ['A2', '2'], ['B2', '10%'], ['C1', '=A1*B1']]) { selectCell(ref); commitActiveCellValue(v); }
    const copy = to => { INTERNAL_CLIPBOARD = { type: 'copy', sheet: 'Sheet1', range: { r0: 0, r1: 0, c0: 2, c1: 2 } }; selectCell(to); return doPaste; };
    copy('C2')(false); copy('D1')(true);
    const { cells } = CTX.wb.sheets.Sheet1;
    return [cells.C2.f, cells.C2._cache, cells.D1.v];
  });
  assert.deepEqual(pasted, ['=A2*B2', 0.2, 5000]);

  // The roadmap counts what was solved here.
  await page.evaluate(() => localStorage.setItem('gethucode.goal', 'data'));
  await page.goto(site.url);
  const row = page.locator('.rm-item', { hasText: 'Excel and Google Sheets' });
  await row.waitFor();
  assert.match(await row.innerText(), /113 \/ 113 challenges/);
  await row.getByRole('button', { name: /Learn/ }).click();
  await page.waitForURL(/excel\/index\.html/);
  await page.getByRole('link', { name: 'Back to GethuCode' }).click();
  await page.waitForSelector('.rm-h1');
  assert.deepEqual(errors, []);
  await context.close();
}
await browser.close();
await site.close();
process.exit(failed ? 1 : 0);
