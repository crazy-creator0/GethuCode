// Day 8: the shopkeeper's side. The router guards every route in this file.
import { Router } from 'express';
import { needShopkeeper, needUser } from './accounts.js';
import { findProduct } from './catalog.js';
import { choice, object, text, wholeNumber } from './check.js';
import { write } from './db.js';
import { ShopError } from './errors.js';
import { move, readOrder, readOrders } from './orders.js';

const FIELDS = {
  name: value => text(value, 'name'),
  category: value => text(value, 'category'),
  price_paise: value => wholeNumber(value, 'price_paise', 1),
  stock: value => wholeNumber(value, 'stock', 0)
};
const PAID = "status IN ('paid', 'shipped')";

export function admin(db) {
  const router = Router();
  router.use(needUser(db), needShopkeeper);

  router.post('/products', (req, res) => {
    const data = object(req.body);
    const values = Object.keys(FIELDS).map(field => FIELDS[field](data[field]));
    const { lastInsertRowid } = db.prepare('INSERT INTO products(name, category, price_paise, stock) VALUES (?, ?, ?, ?)').run(...values);
    res.status(201).json(findProduct(db, String(lastInsertRowid)));
  });

  router.patch('/products/:id', (req, res) => {
    const data = object(req.body);
    res.json(write(db, () => {
      const { id } = findProduct(db, req.params.id);
      for (const field of Object.keys(FIELDS)) {
        // The column names come from the list above, never from the request.
        if (Object.hasOwn(data, field)) db.prepare(`UPDATE products SET ${field} = ? WHERE id = ?`).run(FIELDS[field](data[field]), id);
      }
      return findProduct(db, String(id));
    }));
  });

  router.get('/orders', (req, res) => {
    const { status } = req.query;
    if (status === undefined) return res.json(readOrders(db));
    res.json(readOrders(db, 'status = ?', [choice(status, 'status', ['pending', 'paid', 'shipped', 'cancelled'])]));
  });

  router.post('/orders/:id/ship', (req, res) => {
    const id = Number(req.params.id) || 0;
    if (!db.prepare('SELECT 1 FROM orders WHERE id = ?').get(id)) throw new ShopError(404, 'No such order');
    if (!move(db, id, 'paid', 'shipped')) throw new ShopError(409, 'Only a paid order can be shipped');
    res.json(readOrder(db, id));
  });

  router.get('/report', (req, res) => {
    const { count, revenue } = db.prepare(`SELECT count(*) AS count, coalesce(sum(total_paise), 0) AS revenue FROM orders WHERE ${PAID}`).get();
    const top = db.prepare(`SELECT product_id, products.name, sum(quantity) AS quantity FROM order_items
      JOIN orders ON orders.id = order_id JOIN products ON products.id = product_id
      WHERE ${PAID} GROUP BY product_id ORDER BY sum(quantity) DESC, product_id LIMIT 3`).all();
    res.json({ orders: count, revenue_paise: revenue, top_products: top });
  });
  return router;
}
