// A pretend payment company. No real money moves.
// It sends the same kind of signed message that a real one sends:
//   node --env-file=.env pay.js ORDER_ID AMOUNT_IN_PAISE
//   node --env-file=.env pay.js ORDER_ID AMOUNT_IN_PAISE evt-1     (choose the event ID, to send it twice)
// Your shop must be running on port 8000.
import { createHmac, randomUUID } from 'node:crypto';

const [orderId, amount, eventId = `evt-${randomUUID().slice(0, 8)}`] = process.argv.slice(2);
const secret = process.env.SHOP_PAY_SECRET;
if (!orderId || !amount) stop('How to use: node --env-file=.env pay.js ORDER_ID AMOUNT_IN_PAISE [EVENT_ID]');
if (!secret) stop('SHOP_PAY_SECRET is missing. Put it in your .env file and start me with --env-file=.env');

const body = JSON.stringify({ event_id: eventId, type: 'payment.captured', order_id: Number(orderId), amount_paise: Number(amount) });
const signature = createHmac('sha256', secret).update(body).digest('hex');
try {
  const response = await fetch('http://127.0.0.1:8000/payments/webhook', {
    method: 'POST', body, headers: { 'Content-Type': 'application/json', 'X-Shop-Signature': signature }
  });
  console.log(response.status, await response.text());
} catch (error) {
  stop(`Could not reach your shop on port 8000: ${error.cause?.code ?? error.message}`);
}

function stop(message) {
  console.error(message);
  process.exit(1);
}
