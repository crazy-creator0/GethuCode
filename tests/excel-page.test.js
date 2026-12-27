// The Excel page (public/excel) runs as plain scripts, so the test loads them the same way.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import { GOALS } from '../js/data/roadmap.js';

const read = name => fs.readFileSync(`public/excel/${name}`, 'utf8');
const page = vm.createContext({ window: {} });
vm.runInContext(`${read('worlds.js')}\n${read('engine.js')}
;this.api = { WORLDS, EXCEL_NOTES, EXCEL_CHALLENGE_NOTES, solutionOf, Workbook, recalc, toText, translateFormulaRefs, resizeSheet, renameSheetIn, fillValue, compareForSort, showNumber };`, page);
const { WORLDS, EXCEL_NOTES, EXCEL_CHALLENGE_NOTES, solutionOf, Workbook, recalc, toText, translateFormulaRefs, resizeSheet, renameSheetIn, fillValue, compareForSort, showNumber } = page.api;
const challenges = WORLDS.flatMap(w => w.challenges);

/** The sheet after a formula in Z1 (or another cell), as shown text. */
function sheetWith(data, formula, at = 'Z1', other) {
  const wb = new Workbook();
  const sheet = wb.add('Sheet1', 26, 20);
  if (other) { const s = wb.add(other.name, 6, 8); Object.entries(other.data).forEach(([ref, v]) => s.setRaw(ref, v)); }
  Object.entries(data).forEach(([ref, v]) => sheet.setRaw(ref, v));
  if (formula) sheet.setRaw(at, formula);
  recalc(wb);
  return ref => (sheet.cells[ref] ? toText(sheet.cells[ref]._cache) : '');
}
const result = (formula, data = {}) => sheetWith(data, formula)('Z1');
/** The cell to the right of or below a reference. */
const step = (ref, down, right) => String.fromCharCode(ref.charCodeAt(0) + right) + (Number(ref.slice(1)) + down);

describe('Excel page: challenges', () => {
  it('has the number of challenges that the roadmap shows', () => {
    const item = GOALS.find(g => g.id === 'data').stages.flatMap(s => s.items).find(i => i.page);
    expect(challenges).toHaveLength(item.tasks);
    expect(new Set(challenges.map(c => c.id)).size).toBe(challenges.length);
  });

  it('saves progress under the name that the roadmap reads', () => {
    const key = read('app.js').match(/const SAVE_KEY = '([^']+)'/)[1];
    expect(fs.readFileSync('js/data/roadmap.js', 'utf8')).toContain(`'${key}'`);
  });

  it.each(challenges.filter(c => solutionOf(c)).map(c => [c.id, c]))('the formula in the hints of %s gives the expected result', (_, c) => {
    const t = c.target, formula = solutionOf(c);
    const cell = sheetWith(c.grid.data, formula, t.cell, c.grid.otherSheet);
    for (const word of t.mustUse) expect(formula.replace(/\s/g, '')).toContain(word.replace(/\s/g, ''));
    if (t.value !== undefined) expect(cell(t.cell)).toBe(toText(t.value));
    else if (t.patternType) expect(cell(t.cell)).toMatch(/^\d\d-[A-Z][a-z]{2}-\d{4}$/);
    else (t.spillRows || [t.spill]).forEach((row, r) => row.forEach((v, i) => expect(cell(step(t.cell, r, i))).toBe(toText(v))));
  });

  it('gives a formula for every formula challenge, except the two that repair the data', () => {
    expect(challenges.filter(c => c.type === 'formula' && !solutionOf(c)).map(c => c.id)).toEqual(['w4c1', 'w4c3']);
  });

  it('teaches every world in full: words, a worked table, mistakes and a recap', () => {
    for (const w of WORLDS) {
      const { words, points, sheet, example, mistakes, recap } = w.lesson;
      expect(words.length, w.id).toBeGreaterThanOrEqual(3);
      expect(points.length, w.id).toBeGreaterThanOrEqual(5);
      expect(mistakes.length, w.id).toBeGreaterThanOrEqual(2);
      expect([...words, ...mistakes].every(pair => pair.length === 2 && pair.every(Boolean)), w.id).toBe(true);
      expect(Boolean(example && recap && sheet.notes.length), w.id).toBe(true);
    }
  });

  it('works out the tables of the lessons as their notes say', () => {
    const at = (id, ref) => {
      const { rows } = WORLDS.find(w => w.id === id).lesson.sheet, wb = new Workbook(), s = wb.add('Example', 6, rows.length);
      rows.forEach((row, r) => row.forEach((v, c) => { if (v !== '') s.setRaw(step('A1', r, c), v); }));
      recalc(wb);
      return toText(s.cells[ref]._cache);
    };
    expect(['B5', 'B6', 'B7', 'B8'].map(ref => at('w2', ref))).toEqual(['2010', '670', '910', 'Yes']);
    expect(['C2', 'C3', 'C4', 'C5'].map(ref => at('w4', ref))).toEqual(['300', '#DIV/0!', '#VALUE!', '#NAME?']);
    expect([at('w3', 'C5'), at('w5', 'B6'), at('w6', 'B5'), at('w6', 'C5')]).toEqual(['180', '3', '12', '4']);
    expect(['D2', 'D3', 'D4'].map(ref => at('w7', ref))).toEqual(['Order', 'Wait', 'Wait']);
    expect(['B5', 'B6', 'B7'].map(ref => at('w8', ref))).toEqual(['2000', '2', '800']);
    expect(['E2', 'E3', 'E4'].map(ref => at('w9', ref))).toEqual(['650', '10', 'Not in the list']);
    expect(['C2', 'C3', 'C4', 'D4'].map(ref => at('w10', ref))).toEqual(['300', 'No bills yet', 'No bills yet', 'FALSE']);
    expect(['D3', 'D4', 'D5'].map(ref => at('w11', ref))).toEqual(['500', '1000', '250']);
    expect(['B2', 'B3', 'B4', 'C3'].map(ref => at('w12', ref))).toEqual(['TRUE', 'FALSE', 'FALSE', '9812345670']);
    expect(['D2', 'D3', 'B4', 'C4'].map(ref => at('w13', ref))).toEqual(['118', '6-9', '12', '10']);
    expect(['D2', 'D3', 'D4'].map(ref => at('w14', ref))).toEqual(['2', '650', '650']);
    expect(['B5', 'B6'].map(ref => at('w15', ref))).toEqual(['2', '15']);
    expect(at('w16', 'D4')).toBe('10000');
    expect(['E2', 'E4', 'E5'].map(ref => at('w17', ref))).toEqual(['4700', '0.94', 'Below goal']);
    expect(['E2', 'E3', 'E4', 'E5'].map(ref => at('w18', ref))).toEqual(['1000', '550', '500', '2050']);
  });

  it('says for every wrong option why it is wrong', () => {
    for (const c of challenges.filter(x => x.type === 'mcq')) {
      expect(c.why.length, c.id).toBe(c.options.length);
      c.why.forEach((line, i) => expect(Boolean(line), `${c.id} option ${i}`).toBe(i !== c.answer));
    }
  });

  it('shows hints as plain text, so they have no HTML', () => {
    for (const c of challenges) for (const hint of c.hints) expect(hint, c.id).not.toMatch(/<\/?(b|code|i)>|&\w+;/);
  });

  it('says for every world what is different in Excel', () => {
    expect(Object.keys(EXCEL_NOTES).sort()).toEqual(Array.from(WORLDS, w => w.id).sort());
    for (const id of Object.keys(EXCEL_CHALLENGE_NOTES)) expect(challenges.some(c => c.id === id), id).toBe(true);
  });
});

describe('Excel page: formulas give what Excel and Sheets give', () => {
  const bills = { A1: 'North', B1: 400, A2: 'South', B2: 250, A3: 'north', B3: 600, A4: '', B4: '', A5: 'East', B5: 'late' };
  it.each([
    // errors
    ['="twelve"+8', {}, '#VALUE!'], ['=A1+8', { A1: 'twelve' }, '#VALUE!'], ['=SUME(A1)', {}, '#NAME?'], ['=hello', {}, '#NAME?'],
    ['=SUM(A1:A2)', { A1: '=1/0', A2: 5 }, '#DIV/0!'], ['=AVERAGE(A1:A3)', {}, '#DIV/0!'], ['=1+', {}, '#ERROR!'], ['=5;6', {}, '#ERROR!'],
    ['=IFERROR(FIND("x","abc"),"none")', {}, 'none'], ['=IFNA(REGEXEXTRACT("abc","\\d"),"none")', {}, 'none'], ['=IFERROR(A1,"none")', { A1: '=1/0' }, 'none'],
    // arithmetic
    ['=2+3*4^2', {}, '50'], ['=-2^2', {}, '4'], ['=50%*200', {}, '100'], ['=0.1+0.2', {}, '0.3'], ['="a""b"', {}, 'a"b'], ['=1<=2', {}, 'TRUE'],
    // text and empty cells are not numbers
    ['=SUM(B1:B5)', bills, '1250'], ['=SUM(B1,B2,10)', bills, '660'], ['=AVERAGE(B1:B5)', bills, '416.666666666667'], ['=MIN(B1:B5)', bills, '250'],
    ['=COUNT(B1:B5)', bills, '3'], ['=COUNTA(A1:B5)', bills, '8'], ['=MEDIAN(B1:B5)', bills, '400'], ['=SUM(B:B)', bills, '1250'], ['=SUM(B2:B)', bills, '850'],
    // conditions
    ['=A1="NORTH"', bills, 'TRUE'], ['=COUNTIF(A1:A5,"north")', bills, '2'], ['=COUNTIF(A1:A5,"<>North")', bills, '3'], ['=COUNTIF(A1:A5,"*th")', bills, '3'],
    ['=COUNTIF(B1:B5,">"&300)', bills, '2'], ['=SUMIF(A1:A5,"North",B1:B5)', bills, '1000'], ['=SUMIFS(B1:B5,A1:A5,"North",B1:B5,"<500")', bills, '400'],
    ['=SUMPRODUCT((A1:A5="North")*1)', bills, '2'], ['=AND(A1:A2)', { A1: true, A2: false }, 'FALSE'],
    // lookups
    ['=VLOOKUP("south",A1:B5,2,FALSE)', bills, '250'], ['=VLOOKUP("Sou*",A1:B5,2,0)', bills, '250'], ['=VLOOKUP("West",A1:B5,2,FALSE)', bills, '#N/A'], ['=VLOOKUP("South",A1:B5,3,FALSE)', bills, '#REF!'],
    ['=VLOOKUP(75,A1:B3,2)', { A1: 0, B1: 'C', A2: 60, B2: 'B', A3: 80, B3: 'A' }, 'B'], ['=VLOOKUP(101,A1:B1,2,FALSE)', { A1: '101', B1: 'Pen' }, '#N/A'],
    ['=INDEX(B1:B5,MATCH("South",A1:A5,0))', bills, '250'], ['=XLOOKUP("West",A1:A5,B1:B5,"none")', bills, 'none'],
    // dates
    ['=DATEDIF("2000-12-30","2026-12-27","Y")', {}, '25'], ['=DATEDIF("2026-01-31","2026-03-01","M")', {}, '1'], ['=A2-A1', { A1: '2026-01-01', A2: '2026-01-31' }, '30'],
    ['=DATE(2026,1,31)+1', {}, '2026-02-01'], ['=EDATE(DATE(2026,1,31),1)', {}, '2026-02-28'], ['=A1>DATE(2025,12,31)', { A1: '2026-01-01' }, 'TRUE'], ['=NETWORKDAYS("2026-01-01","2026-01-31")', {}, '22'],
    ['=TEXT(DATE(2026,8,15),"dd-mmm-yyyy")', {}, '15-Aug-2026'], ['=TEXT(DATE(2026,8,15),"dddd")', {}, 'Saturday'],
    ['=TEXT(1234567.891,"#,##0.00")', {}, '1,234,567.89'], ['=TEXT(100000,"₹#,##,##0")', {}, '₹1,00,000'], ['=TEXT(0.256,"0.0%")', {}, '25.6%'], ['=TEXT(7,"000")', {}, '007'],
    // rounding and text
    ['=ROUND(-2.5,0)', {}, '-3'], ['=ROUND(1.005,2)', {}, '1.01'], ['=PROPER("o\'neil raj")', {}, 'O\'Neil Raj'], ['=INDIRECT("A"&1)', { A1: 9 }, '9']
  ])('%s', (formula, data, expected) => {
    expect(result(formula, data)).toBe(expected);
  });

  it('reads another sheet, with and without quotes', () => {
    const other = { name: 'Pay roll', data: { B2: 52000 } };
    expect(sheetWith({}, "='Pay roll'!B2", 'A1', other)('A1')).toBe('52000');
  });

  it('never writes over data and leaves nothing behind when a result gets shorter', () => {
    expect(sheetWith({ A1: 'x', A2: 'y', D2: 'mine' }, '=UNIQUE(A1:A2)', 'D1')('D1')).toBe('#REF!');
    const wb = new Workbook(), s = wb.add('Sheet1', 6, 8);
    ['x', 'y', 'z'].forEach((v, i) => s.setRaw(`A${i + 1}`, v));
    s.setRaw('C1', '=COUNTA(D1:D3)');
    s.setRaw('D1', '=UNIQUE(A1:A3)');
    recalc(wb);
    expect([s.cells.D3._cache, s.cells.C1._cache]).toEqual(['z', 3]);
    s.setRaw('A3', 'x');
    recalc(wb);
    expect([s.cells.D3._cache, s.cells.C1._cache]).toEqual(['', 2]);
  });

  it('runs QUERY with AND, single quotes, ORDER BY and a wrong column', () => {
    const data = { A1: 'Region', B1: 'Sales', A2: 'North', B2: 400, A3: 'South', B3: 250, A4: 'North', B4: 600 };
    const top = sheetWith(data, '=QUERY(A1:B4,"SELECT A, B WHERE A = \'North\' AND B > 100 ORDER BY B DESC LIMIT 1",1)', 'D1');
    expect([top('D2'), top('E2'), top('D3')]).toEqual(['North', '600', '']);
    expect(result('=QUERY(A1:B4,"SELECT A, SUM(B)",1)', data)).toBe('#VALUE!');
    expect(result('=QUERY(A1:B4,"SELECT K",1)', data)).toBe('#VALUE!');
  });
});

describe('Excel page: formulas follow their cells', () => {
  it.each([
    ['=a1*$B$1', 1, 0, '=A2*$B$1'],
    ['=$A1+A$1', 2, 3, '=$A3+D$1'],
    ['=SUM(A1:B2,C:C)', 1, 1, '=SUM(B2:C3,D:D)'],
    ['=IF(A1="B2 A1",LOG10(A1),"")', 1, 0, '=IF(A2="B2 A1",LOG10(A2),"")'],
    ["='My data'!A1+Sheet2!B2", 0, 1, "='My data'!B1+Sheet2!C2"],
    ['=A1', -1, 0, '=#REF!'],
  ])('%s copied %i down and %i right', (formula, down, right, expected) => {
    expect(translateFormulaRefs(formula, down, right)).toBe(expected);
  });

  /** Formulas of Sheet1 after a change to its rows or columns. */
  function resized(formula, axis, at, count) {
    const wb = new Workbook();
    const sheet = wb.add('Sheet1', 12, 20), other = wb.add('Other', 6, 8);
    sheet.setRaw('J1', formula);
    other.setRaw('A1', formula.replace(/([A-Z]+\d*)(:[A-Z]+\d*)?/g, (m, a) => (/\d/.test(a) || m.includes(':') ? `Sheet1!${m}` : m)));
    resizeSheet(wb, 'Sheet1', axis, at, count);
    recalc(wb);
    return Object.values(sheet.cells).find(c => c.f).f;
  }
  it.each([
    ['=SUM(B2:B5)', 'row', 2, 1, '=SUM(B2:B6)'],
    ['=SUM(B2:B5)', 'row', 5, 1, '=SUM(B2:B5)'],
    ['=SUM(B2:B5)', 'row', 1, 2, '=SUM(B4:B7)'],
    ['=SUM(B2:B5)', 'row', 4, -1, '=SUM(B2:B4)'],
    ['=SUM(B2:B5)', 'row', 1, -4, '=SUM(#REF!)'],
    ['=B3+B9', 'row', 2, -1, '=#REF!+B8'],
    ['=SUM(B:B)', 'row', 2, 1, '=SUM(B:B)'],
    ['=SUM(B:C)', 'col', 1, 1, '=SUM(C:D)'],
    ['=$C$3', 'col', 0, -1, '=$B$3'],
  ])('%s after a change of %s %i by %i', (formula, axis, at, count, expected) => {
    expect(resized(formula, axis, at, count)).toBe(expected);
  });

  it('moves rules, merged cells and charts with the rows, also for other sheets', () => {
    const wb = new Workbook(), sheet = wb.add('Data', 6, 10), other = wb.add('Other', 6, 8);
    sheet.setRaw('A5', 7); other.setRaw('A1', '=Data!A5'); sheet.validations.A5 = { type: 'range', min: 1, max: 9 };
    sheet.merges.push({ r0: 6, r1: 7, c0: 0, c1: 1 }); sheet.condRules.push({ r0: 0, r1: 4, c0: 0, c1: 0 });
    sheet.chart = { type: 'bar', range: { r0: 4, r1: 6, c0: 0, c1: 1 } };
    resizeSheet(wb, 'Data', 'row', 1, 2);
    renameSheetIn(wb, 'Data', 'My data');
    recalc(wb);
    expect([other.cells.A1.f, other.cells.A1._cache, Object.keys(sheet.validations)[0], sheet.rows]).toEqual(["='My data'!A7", 7, 'A7', 12]);
    expect([sheet.merges[0].r0, sheet.condRules[0].r1, sheet.chart.range.r0]).toEqual([8, 6, 6]);
  });

  it('continues series, sorts and shows numbers like Sheets and Excel', () => {
    const fill = (list, ...at) => at.map(n => fillValue(list, n));
    expect(fill([1, 3], 2, 3, -1)).toEqual([5, 7, -1]);
    expect(fill([5], 1)).toEqual([5]);
    expect(fill(['Dec'], 1)).toEqual(['Jan']);
    expect(fill(['Monday'], 7, -1)).toEqual(['Monday', 'Sunday']);
    expect(fill(['2026-02-28'], 1)).toEqual(['2026-03-01']);
    expect(fill(['Bill 009'], 1)).toEqual(['Bill 010']);
    expect(fill(['a', 'b'], 2, 3)).toEqual(['a', 'b']);
    expect(['', 'b', 10, '2026-01-02', 'A', 9].sort((a, b) => compareForSort(a, b, 'asc'))).toEqual([9, 10, '2026-01-02', 'A', 'b', '']);
    expect([3, '', 5].sort((a, b) => compareForSort(a, b, 'desc'))).toEqual([5, 3, '']);
    expect([showNumber(150000, { numFmt: 'comma' }), showNumber(-5, { numFmt: 'currency' }), showNumber(0.125, { numFmt: 'percent', decimals: 1 }), showNumber(0.1 + 0.2, {})]).toEqual(['1,50,000', '-₹5.00', '12.5%', '0.3']);
  });
});
