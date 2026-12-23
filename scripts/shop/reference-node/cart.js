// Day 4: the basket. It stores only which product and how many. The price always comes from the shelf.
import { Router } from 'express';
import { needUser } from './accounts.js';
import { findProduct } from './catalog.js';
import { object, wholeNumber } from './check.js';
import { write } from './db.js';
import { ShopError } from './errors.js';

export function readCart(db, userId) {
  const items = db.prepare(`SELECT product_id, name, price_paise, quantity, price_paise * quantity AS line_paise
    FROM cart_items JOIN products ON products.id = product_id
    WHERE user_id = ? ORDER BY product_id`).all(userId);
  return { items, total_paise: items.reduce((sum, item) => sum + item.line_paise, 0) };
}

export function cart(db) {
  const router = Router();
  router.use('/cart', needUser(db));

  router.get('/cart', (req, res) => res.json(readCart(db, req.user.id)));

  router.put('/cart/items/:id', (req, res) => {
    const quantity = wholeNumber(object(req.body).quantity, 'quantity', 1);
    write(db, () => {
      const product = findProduct(db, req.params.id);
      if (quantity > product.stock) throw new ShopError(409, 'Not enough in stock');
      db.prepare(`INSERT INTO cart_items VALUES (?, ?, ?)
        ON CONFLICT DO UPDATE SET quantity = excluded.quantity`).run(req.user.id, product.id, quantity);
    });
    res.json(readCart(db, req.user.id));
  });

  router.delete('/cart/items/:id', (req, res) => {
    db.prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?').run(req.user.id, Number(req.params.id) || 0);
    res.status(204).end();
  });
  return router;
}
