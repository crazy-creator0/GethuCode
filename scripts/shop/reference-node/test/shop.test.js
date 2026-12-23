// Tests of the shop's own promises. Each test gets an empty database in memory.
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import { prepareShopkeeper } from '../accounts.js';
import { createApp } from '../app.js';
import { openDatabase } from '../db.js';

const SECRET = 'test-secret';

/** A test with its own shop. call(method, path, body, token, headers) answers { status, data, headers }. */
function shopTest(name, work) {
  test(name, async () => {
    const db = openDatabase(':memory:');
    prepareShopkeeper(db, 'kavi@example.com', 'admin-password');
    const server = createApp({ db, paySecret: SECRET, log() {} }).listen(0);
    await new Promise(ready => server.once('listening', ready));
    const call = async (method, path, body, token, headers = {}) => {
      const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
        method, body: body === undefined || typeof body === 'string' ? body : JSON.stringify(body),
        headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }), ...headers }
      });
      const text = await response.text();
      return { status: response.status, data: text && JSON.parse(text), headers: response.headers };
    };
    try {
      await work(call);
    } finally {
      server.close();
      server.closeAllConnections();
      db.close();
    }
  });
}

async function login(call, email = 'ravi@example.com', password = 'long-password') {
  await call('POST', '/signup', { email, password });
  return (await call('POST', '/login', { email, password })).data.token;
}

async function order(call, who, { product = 1, quantity = 2, key = 'k1' } = {}) {
  await call('PUT', `/cart/items/${product}`, { quantity }, who);
  return call('POST', '/orders', undefined, who, { 'Idempotency-Key': key });
}

function pay(call, made, { amount = made.total_paise, secret = SECRET } = {}) {
  const body = JSON.stringify({ event_id: 'e1', type: 'payment.captured', order_id: made.id, amount_paise: amount });
  return call('POST', '/payments/webhook', body, null, { 'X-Shop-Signature': createHmac('sha256', secret).update(body).digest('hex') });
}

const stock = async (call, product = 1) => (await call('GET', `/products/${product}`)).data.stock;

shopTest('search treats % as text', async call => {
  assert.deepEqual((await call('GET', '/products?q=%25')).data.items.map(p => p.name), ['100% Ragi Biscuit']);
});

shopTest('an email is used once', async call => {
  await login(call);
  assert.equal((await call('POST', '/signup', { email: 'RAVI@example.com', password: 'long-password' })).status, 409);
});

shopTest('a wrong password and an unknown email look the same', async call => {
  await login(call);
  const a = await call('POST', '/login', { email: 'ravi@example.com', password: 'wrong-password' });
  const b = await call('POST', '/login', { email: 'nobody@example.com', password: 'wrong-password' });
  assert.deepEqual([a.status, a.data], [401, b.data]);
});

shopTest('a bad quantity is refused', async call => {
  const who = await login(call);
  for (const quantity of [0, -1, 1.5, '2', true, null]) assert.equal((await call('PUT', '/cart/items/1', { quantity }, who)).status, 422);
});

shopTest('checkout takes the stock once', async call => {
  const who = await login(call), before = await stock(call);
  const first = await order(call, who), second = await call('POST', '/orders', undefined, who, { 'Idempotency-Key': 'k1' });
  assert.deepEqual([first.status, second.status], [201, 200]);
  assert.deepEqual(first.data, second.data);
  assert.equal(await stock(call), before - 2);
});

shopTest('a failed checkout changes nothing', async call => {
  const ravi = await login(call), meena = await login(call, 'meena@example.com');
  await call('PUT', '/cart/items/1', { quantity: 1 }, ravi);
  await call('PUT', '/cart/items/9', { quantity: 1 }, ravi);
  assert.equal((await order(call, meena, { product: 9, quantity: 1 })).status, 201);
  const before = await stock(call);
  assert.equal((await call('POST', '/orders', undefined, ravi, { 'Idempotency-Key': 'k1' })).status, 409);
  assert.equal(await stock(call), before);
  assert.equal((await call('GET', '/cart', undefined, ravi)).data.items.length, 2);
});

shopTest('orders are private', async call => {
  const made = (await order(call, await login(call))).data;
  assert.equal((await call('GET', `/orders/${made.id}`, undefined, await login(call, 'meena@example.com'))).status, 404);
});

shopTest('cancel gives the stock back once', async call => {
  const who = await login(call), before = await stock(call), made = (await order(call, who)).data;
  assert.equal((await call('POST', `/orders/${made.id}/cancel`, undefined, who)).status, 200);
  assert.equal((await call('POST', `/orders/${made.id}/cancel`, undefined, who)).status, 409);
  assert.equal(await stock(call), before);
});

for (const [name, change, code, status] of [['right', {}, 200, 'paid'], ['too small', { amount: 100 }, 200, 'pending'], ['forged', { secret: 'guess' }, 401, 'pending']]) {
  shopTest(`a ${name} payment`, async call => {
    const who = await login(call), made = (await order(call, who)).data;
    assert.equal((await pay(call, made, change)).status, code);
    assert.equal((await call('GET', `/orders/${made.id}`, undefined, who)).data.status, status);
  });
}

shopTest('a customer is not the shopkeeper', async call => {
  assert.equal((await call('GET', '/admin/orders', undefined, await login(call))).status, 403);
});

shopTest('old orders keep their price', async call => {
  const who = await login(call), kavi = await login(call, 'kavi@example.com', 'admin-password');
  const made = (await order(call, who)).data;
  assert.equal((await call('PATCH', '/admin/products/1', { price_paise: 1 }, kavi)).status, 200);
  assert.deepEqual((await call('GET', `/orders/${made.id}`, undefined, who)).data, made);
});

shopTest('only paid orders ship', async call => {
  const kavi = await login(call, 'kavi@example.com', 'admin-password'), made = (await order(call, await login(call))).data;
  assert.equal((await call('POST', `/admin/orders/${made.id}/ship`, undefined, kavi)).status, 409);
  await pay(call, made);
  assert.equal((await call('POST', `/admin/orders/${made.id}/ship`, undefined, kavi)).data.status, 'shipped');
});
