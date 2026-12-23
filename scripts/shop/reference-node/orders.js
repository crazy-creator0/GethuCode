// Day 5 and 6: from basket to order, and back again.
import { Router } from 'express';
import { needUser } from './accounts.js';
import { readCart } from './cart.js';
import { text } from './check.js';
import { write } from './db.js';
import { ShopError } from './errors.js';

export function readOrder(db, id) {
  const order = db.prepare('SELECT id, status, total_paise, created_at FROM orders WHERE id = ?').get(id);
  const items = db.prepare(`SELECT product_id, name, price_paise, quantity, price_paise * quantity AS line_paise
    FROM order_items WHERE order_id = ? ORDER BY product_id`).all(id);
  return { ...order, items };
}

export function readOrders(db, where = '1', values = []) {
  const items = db.prepare(`SELECT id FROM orders WHERE ${where} ORDER BY id DESC`).all(...values).map(row => readOrder(db, row.id));
  return { items, total: items.length };
}

/** Changes the status only when it is still the old one. Says if it worked. */
export function move(db, id, from, to) {
  return db.prepare('UPDATE orders SET status = ? WHERE id = ? AND status = ?').run(to, id, from).changes === 1;
}

function myOrder(db, id, user) {
  // Somebody else's order and an order that does not exist get the same answer.
  const mine = /^\d{1,15}$/.test(id) && db.prepare('SELECT id FROM orders WHERE id = ? AND user_id = ?').get(Number(id), user.id);
  if (!mine) throw new ShopError(404, 'No such order');
  return readOrder(db, mine.id);
}

function checkout(db, user, key) {
  const before = db.prepare('SELECT id FROM orders WHERE user_id = ? AND key = ?').get(user.id, key);
  if (before) return { status: 200, order: readOrder(db, before.id) };

  const cart = readCart(db, user.id);
  if (!cart.items.length) throw new ShopError(409, 'Your cart is empty');
  const id = Number(db.prepare('INSERT INTO orders(user_id, key, total_paise) VALUES (?, ?, ?)').run(user.id, key, cart.total_paise).lastInsertRowid);
  const take = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?');
  const add = db.prepare('INSERT INTO order_items VALUES (?, ?, ?, ?, ?)');
  for (const item of cart.items) {
    const taken = take.run(item.quantity, item.product_id, item.quantity).changes;
    if (!taken) throw new ShopError(409, `Not enough ${item.name} in stock`); // write() undoes everything
    add.run(id, item.product_id, item.name, item.price_paise, item.quantity);
  }
  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(user.id);
  return { status: 201, order: readOrder(db, id) };
}

export function orders(db) {
  const router = Router();
  router.use('/orders', needUser(db));

  router.post('/orders', (req, res) => {
    const key = text(req.get('idempotency-key'), 'The header Idempotency-Key');
    const { status, order } = write(db, () => checkout(db, req.user, key));
    res.status(status).json(order);
  });

  router.get('/orders', (req, res) => res.json(readOrders(db, 'user_id = ?', [req.user.id])));
  router.get('/orders/:id', (req, res) => res.json(myOrder(db, req.params.id, req.user)));

  router.post('/orders/:id/cancel', (req, res) => {
    res.json(write(db, () => {
      const order = myOrder(db, req.params.id, req.user);
      if (!move(db, order.id, 'pending', 'cancelled')) throw new ShopError(409, 'Only an unpaid order can be cancelled');
      const back = db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?');
      for (const item of order.items) back.run(item.quantity, item.product_id);
      return readOrder(db, order.id);
    }));
  });
  return router;
}
