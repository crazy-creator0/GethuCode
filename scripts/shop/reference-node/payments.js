// Day 7: the payment company tells us that an order is paid.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Router, raw } from 'express';
import { object, text, wholeNumber } from './check.js';
import { write } from './db.js';
import { ShopError } from './errors.js';
import { move } from './orders.js';

function readEvent(body) {
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    throw new ShopError(422, 'This is not a payment event');
  }
  const { event_id, type, order_id, amount_paise } = object(data);
  return { id: text(event_id, 'event_id'), type: text(type, 'type'), order: wholeNumber(order_id, 'order_id', 1), amount: wholeNumber(amount_paise, 'amount_paise', 0) };
}

export function payments({ db, paySecret, log }) {
  const router = Router();

  router.post('/payments/webhook', raw({ type: () => true }), (req, res) => {
    const body = req.body ?? Buffer.alloc(0); // the raw bytes, exactly as they were signed
    const expected = Buffer.from(createHmac('sha256', paySecret).update(body).digest('hex'));
    const given = Buffer.from(req.get('x-shop-signature') ?? '');
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) throw new ShopError(401, 'Wrong signature');

    const event = readEvent(body);
    write(db, () => {
      const isNew = db.prepare('INSERT OR IGNORE INTO payment_events VALUES (?)').run(event.id).changes;
      if (!isNew || event.type !== 'payment.captured') return;
      const fits = db.prepare('SELECT 1 FROM orders WHERE id = ? AND total_paise = ?').get(event.order, event.amount);
      if (!fits || !move(db, event.order, 'pending', 'paid')) log(`Payment ${event.id} does not fit order ${event.order}. A person must look at it.`);
    });
    res.json({ ok: true });
  });
  return router;
}
