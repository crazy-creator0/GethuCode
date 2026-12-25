import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { SQL_EXERCISES } from '../js/data/sqlExercises.js';
import { SQL_PROGRAM, SHOP_SEED, sqlHint, sqlResultDoc, shopTablesHtml } from '../js/engine/sqlrun.js';
import { trackChallenges } from '../js/engine/core.js';

const md = fs.readFileSync('lessons/sql/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const chapters = md.split(/^## Chapter /m).slice(1);
const code = SQL_EXERCISES.filter(c => c.type === 'sql-code');
const python = input => {
  const program = SQL_PROGRAM + `
import sys
data = json.load(sys.stdin)
def tried(sql, c, case):
    return grade(data["seed"], sql, c["solutionCode"], case)
out = {"exercises": [], "wrong": [], "blocks": [show(data["seed"], b) for b in data["blocks"]]}
for c in data["code"]:
    good = [tried(c["solutionCode"], c, t)["pass"] for t in c["testCases"]]
    bad = [tried(c["starterCode"], c, t)["pass"] for t in c["testCases"]]
    out["exercises"].append([c["id"], all(good), all(bad)])
for id, sql in data["wrong"]:
    c = next(c for c in data["code"] if c["id"] == id)
    out["wrong"].append([id, all(tried(sql, c, t)["pass"] for t in c["testCases"])])
print(json.dumps(out))`;
  const r = spawnSync('python3', ['-c', program], { input: JSON.stringify(input), encoding: 'utf8' });
  expect(r.stderr).toBe('');
  return JSON.parse(r.stdout);
};

// Mistakes that learners really make. Each one must be caught.
const WRONG = [
  ['sql-c1-menu', 'SELECT price, name FROM products'],
  ['sql-c1-double', 'SELECT name, price * 2 FROM products'],
  ['sql-c2-cheap', 'SELECT name FROM products WHERE price <= 15'],
  ['sql-c2-null', "SELECT name FROM customers WHERE city IS NULL OR city = ''"],
  ['sql-c2-null', 'SELECT name FROM customers WHERE city = NULL'],
  ['sql-c2-top', 'SELECT name, price FROM products ORDER BY price DESC LIMIT 3'],
  ['sql-c2-search', "SELECT name FROM products WHERE name LIKE '%tea' ORDER BY name"],
  ['sql-c3-price', 'UPDATE products SET price = price + 2'],
  ['sql-c4-who', 'SELECT o.id, c.name, o.ordered_on FROM orders o JOIN customers c ON c.id = o.id'],
  ['sql-c4-never', 'SELECT name FROM customers WHERE id = 5'],
  ['sql-c4-count', "SELECT c.name, COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid' GROUP BY c.id"],
  ['sql-c5-revenue', 'SELECT p.name, SUM(p.price * i.cups) a FROM order_items i JOIN products p ON p.id = i.product_id GROUP BY p.id ORDER BY a DESC, p.name'],
  ['sql-c5-regular', 'SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id HAVING COUNT(*) > 2'],
  ['sql-c5-case', "SELECT SUM(status = 'paid'), SUM(status = 'cancelled') FROM orders"],
  ['sql-c6-above', 'SELECT name, price FROM products WHERE price > 17'],
  ['sql-c6-with', "SELECT ROUND(AVG(p.price * i.cups), 2) FROM orders o JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id WHERE o.status = 'paid'"],
  ['sql-c6-exists', "SELECT DISTINCT c.name FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id WHERE p.category = 'tea'"],
  ['sql-c6-union', "SELECT joined AS day, 'joined' AS what FROM customers UNION SELECT ordered_on, 'order' FROM orders ORDER BY day, what"],
  ['sql-c7-rank', 'WITH r AS (SELECT category, name, price, ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC) n FROM products) SELECT category, name, price FROM r WHERE n = 1'],
  ['sql-c7-lag', 'SELECT customer_id, ordered_on, LAG(ordered_on) OVER (ORDER BY customer_id, ordered_on) FROM orders ORDER BY customer_id, ordered_on'],
  ['sql-c8-table', 'CREATE TABLE reviews (id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL, stars INTEGER NOT NULL, note TEXT)'],
  ['sql-c8-split', 'CREATE TABLE phones (customer_id INTEGER NOT NULL REFERENCES customers(id), number TEXT NOT NULL UNIQUE)'],
  ['sql-c9-two', 'CREATE INDEX i ON orders (ordered_on, status)'],
  ['sql-c9-function', "SELECT id FROM orders WHERE ordered_on BETWEEN '2026-04-01' AND '2026-05-01'"],
  ['sql-c10-sell', 'UPDATE products SET stock = stock - 18 WHERE id = 5'],
  ['sql-c10-order', "BEGIN; INSERT INTO orders VALUES (200, 2, '2026-04-08', 'paid')"],
  ['sql-c10-upsert', 'INSERT INTO order_items VALUES (101, 1, 2) ON CONFLICT (order_id, product_id) DO UPDATE SET cups = excluded.cups'],
  ['sql-c12-report', "SELECT c.name, COUNT(o.id) AS orders, COALESCE(SUM(p.price * i.cups), 0) AS spent, MAX(o.ordered_on) AS last_day FROM customers c LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid' LEFT JOIN order_items i ON i.order_id = o.id LEFT JOIN products p ON p.id = i.product_id GROUP BY c.id ORDER BY spent DESC, c.name"],
  ['sql-c12-final', "SELECT c.name, SUM(p.price * i.cups) AS spent FROM customers c JOIN orders o ON o.customer_id = c.id AND o.status = 'paid' JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id GROUP BY c.id HAVING spent >= 50 ORDER BY spent DESC, c.name"],
  ['sql-c12-final', "SELECT c.name, SUM(p.price * i.cups) AS spent FROM customers c JOIN orders o ON o.customer_id = c.id AND o.status = 'paid' JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id WHERE NOT EXISTS (SELECT 1 FROM orders x WHERE x.customer_id = c.id AND x.status = 'cancelled') GROUP BY c.id HAVING spent > 50 ORDER BY spent DESC, c.name"]
];

describe('SQL track', () => {
  it('links every exercise once, from its own chapter, in order', () => {
    const links = [...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1]);
    const titles = SQL_EXERCISES.map(c => c.title);
    expect(links.filter(t => titles.includes(t))).toEqual(titles);
    expect(new Set(SQL_EXERCISES.map(c => c.id)).size).toBe(SQL_EXERCISES.length);
    for (const c of SQL_EXERCISES) expect(chapters[/c(\d+)-/.exec(c.id)[1] - 1], c.id).toContain('Challenge: ' + c.title + '**');
    expect(trackChallenges('sql').filter(c => SQL_EXERCISES.includes(c)).map(c => c.id)).toEqual(SQL_EXERCISES.map(c => c.id));
  });

  it('gives hints and an explanation, except in the final check', () => {
    for (const c of SQL_EXERCISES) {
      expect(c.hints.length, c.id).toBe(c.assessment ? 0 : 2);
      expect(c.explanation && c.whyMatters, c.id).toBeTruthy();
    }
  });

  it.skipIf(spawnSync('python3', ['-V']).status !== 0)('accepts the solutions, refuses starters and typical mistakes, and runs every lesson block', () => {
    const blocks = [...md.matchAll(/^```sql\n([\s\S]*?)^```/gm)].map(m => m[1]);
    const out = python({ seed: SHOP_SEED, code, wrong: WRONG, blocks });
    expect(out.exercises.filter(([, good, bad]) => !good || bad)).toEqual([]);
    expect(out.wrong.filter(([, pass]) => pass)).toEqual([]);
    expect(blocks.length).toBeGreaterThan(30);
    out.blocks.forEach((r, i) => {
      if (/fails on purpose/.test(blocks[i])) expect(r.error, blocks[i]).toBeTruthy();
      else expect(r.error, blocks[i]).toBeUndefined();
      expect(r.results.length + (r.error ? 1 : 0), blocks[i]).toBeGreaterThan(0);
    });
  });

  it('explains the first difference in one sentence', () => {
    expect(sqlHint({ actual: [[1]], expected: [[1], [2]] })).toBe('Your result has 1 rows. It should have 2.');
    expect(sqlHint({ actual: [['a', null]], expected: [['a', 3]] })).toBe('Expected the row "a | 3", but got "a | NULL".');
    expect(sqlHint({ actual: { columns: ['x'], rows: [[1]] }, expected: { columns: ['y'], rows: [[1]] } })).toContain('column names');
    expect(sqlHint({ actual: ['accepted'], expected: ['refused'] })).toBe('Test command 1 was accepted, but it should be refused.');
    expect(sqlHint({ error: 'SQL error: near "FORM"' })).toContain('FORM');
  });

  it('shows data from the table as text, never as HTML', () => {
    const page = sqlResultDoc({ results: [{ cols: ['<b>'], rows: [['<img src=x onerror=alert(1)>'], [null]] }] });
    expect(page).not.toContain('<img');
    expect(page).toContain('NULL');
  });

  it('has one story, a lab plan and no empty table cells in each chapter', () => {
    expect(chapters).toHaveLength(12);
    chapters.forEach((ch, i) => {
      expect(ch.match(/^> \[!story\]/gm), String(i + 1)).toHaveLength(1);
      const plan = [...ch.split('\n### ')[0].matchAll(/\| (\d+\.\d) \|$/gm)].map(m => m[1]);
      expect([...ch.matchAll(/^### Lab (\S+) /gm)].map(m => m[1])).toEqual(plan);
    });
    const prose = md.replace(/^```[\s\S]*?^```/gm, '');
    expect(prose.split('\n').filter(l => /^\|.*\|\s*\|/.test(l.replace(/\\\|/g, '')))).toEqual([]);
  });

  it('shows the real columns of the shop under every exercise', () => {
    const html = shopTablesHtml();
    for (const [table, cols] of [['customers', 'id, name, city, joined'], ['products', 'id, name, category, price, stock'],
      ['orders', 'id, customer_id, ordered_on, status'], ['order_items', 'order_id, product_id, cups']]) {
      expect(html).toContain(`<code>${table}</code> ${cols}</li>`);
    }
  });
});
