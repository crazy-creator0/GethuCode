// Day 1 and 2: the shelves, search and pages.
import { Router } from 'express';
import { choice, numberText } from './check.js';
import { ShopError } from './errors.js';

const ORDER = { price: 'price_paise, id', '-price': 'price_paise DESC, id', name: 'name, id' };

export function findProduct(db, id) {
  const product = /^\d{1,15}$/.test(id) && db.prepare('SELECT * FROM products WHERE id = ?').get(Number(id));
  if (!product) throw new ShopError(404, 'No such product');
  return product;
}

export function catalog(db) {
  const router = Router();

  router.get('/products', (req, res) => {
    const { q = '', category, sort, limit = '50', offset = '0' } = req.query;
    const order = sort === undefined ? 'id' : ORDER[choice(sort, 'sort', Object.keys(ORDER))];
    const size = numberText(limit, 'limit', 1, 100), skip = numberText(offset, 'offset', 0);
    // instr() looks for plain text, so % and _ are ordinary letters here. LIKE would treat them as wildcards.
    let where = 'instr(lower(name), lower(?)) > 0';
    const values = [String(q).trim()];
    if (category !== undefined) {
      where += ' AND category = ?';
      values.push(String(category));
    }
    const { total } = db.prepare(`SELECT count(*) AS total FROM products WHERE ${where}`).get(...values);
    const items = db.prepare(`SELECT * FROM products WHERE ${where} ORDER BY ${order} LIMIT ? OFFSET ?`).all(...values, size, skip);
    res.json({ items, total });
  });

  router.get('/products/:id', (req, res) => res.json(findProduct(db, req.params.id)));
  return router;
}
