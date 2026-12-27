import { describe, it, expect } from 'vitest';
import fs from 'node:fs';

// The Power BI chapter tells the learner which numbers they must see. They come from the three files in public/analyst.
const read = name => fs.readFileSync('public/analyst/' + name + '.csv', 'utf8').trim().split('\n').slice(1).map(l => l.split(','));
const chapter = fs.readFileSync('languages/python/lesson/lessons/extras.md', 'utf8').split('## Chapter 31 ')[1];
const items = new Map(read('items').map(([item, category, price, cost]) => [item, { category, price: +price, cost: +cost }]));
const areas = new Map(read('customers'));
const sales = read('sales').map(([bill, date, raw, customer, qty]) => {
  const item = raw.trim();
  const { category, price, cost } = items.get(item);
  const [d, m, y] = date.split('/').map(Number);
  return { bill, raw, item, category, area: areas.get(customer), month: m, qty: +qty, money: qty * price, profit: qty * (price - cost),
    weekday: new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }) };
});
const sum = (rows, key = 'money') => rows.reduce((a, r) => a + r[key], 0);
const by = key => Object.entries(Object.groupBy(sales, r => r[key])).map(([name, rows]) => [name, sum(rows), sum(rows, 'profit')]).sort((a, b) => a[1] - b[1]);
const text = n => n.toLocaleString('en-US');

describe('Files of the Power BI chapter', () => {
  const total = sum(sales), bills = new Set(sales.map(r => r.bill)).size;

  it('give the totals that the lesson asks for', () => {
    expect(chapter).toContain('must have ' + text(sales.length) + ' rows');
    expect(chapter).toContain('must show **₹' + text(total) + '**. If it shows ₹' + text(sum(sales.filter(r => r.raw === r.item))) + ',');
    expect(chapter).toContain('| Bills | ' + text(bills) + ' |');
    expect(chapter).toContain('| Average bill | ₹' + (total / bills).toFixed(2) + ' |');
    expect(chapter).toContain('| Profit | ₹' + text(sum(sales, 'profit')) + ' |');
    expect(chapter).toContain('| Profit margin | ' + (100 * sum(sales, 'profit') / total).toFixed(1) + '%');
    const drinks = sum(sales.filter(r => r.category === 'Drinks'));
    expect(chapter).toContain('only at drinks: ₹' + text(drinks));
    expect(chapter).toContain('you see ' + (100 * drinks / total).toFixed(1) + '% for drinks');
  });

  it('give the months, the best groups and the numbers of the last task', () => {
    const month = m => sum(sales.filter(r => r.month === m));
    const growth = m => (100 * (month(m) - month(m - 1)) / month(m - 1)).toFixed(1).replace('-', '−');
    expect(chapter).toContain('| Oct | ₹' + text(month(10)) + ' | ' + growth(10) + '% |');
    expect(chapter).toContain('| Nov | ₹' + text(month(11)) + ' | ' + growth(11) + '% |');
    const product = by('item');
    expect(chapter).toContain(product.at(-1)[0] + ' is the best item with ₹' + text(product.at(-1)[1]) + ', before ' + product.at(-2)[0] + ' with ₹' + text(product.at(-2)[1]));
    expect(chapter).toContain(by('area').at(-1)[0] + ' is the best area with ₹' + text(by('area').at(-1)[1]));
    expect(chapter).toContain('called (Blank), with ₹' + text(sum(sales.filter(r => !r.area))));
    const [low, next] = by('weekday');
    expect(chapter).toContain('lowest revenue is ' + low[0] + ' with ₹' + text(low[1]) + ', and the next one is only ₹' + text(next[1] - low[1]) + ' higher');
    expect(chapter).toContain('lowest revenue is ' + product[0][0] + ' with ₹' + text(product[0][1]) + '. It also brings the lowest profit, ₹' + text(product[0][2]));
  });
});
