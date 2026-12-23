const $ = (id) => document.getElementById(id);
const rupees = (paise) => `₹${(paise / 100).toFixed(2)}`;
let token = sessionStorage.getItem('token');
let orderKey = null; // one key for one order, kept until the server has answered

function say(text) {
  $('message').textContent = text;
}

async function call(method, path, body, headers = {}) {
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch(path, { method, headers, body: body && JSON.stringify(body) });
  const data = response.status === 204 ? null : await response.json();
  if (response.ok) return data;
  if (response.status === 401 && token) forget();
  const error = new Error(typeof data.detail === 'string' ? data.detail : 'Please check what you typed.');
  error.status = response.status;
  throw error;
}

// textContent, never innerHTML: a product name is data, not HTML.
function line(text, ...controls) {
  const li = document.createElement('li');
  const p = document.createElement('p');
  p.textContent = text;
  li.append(p, ...controls);
  return li;
}

function button(text, action) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.onclick = () => run(action, b);
  return b;
}

/** Runs one action, shows its error, and blocks the button until the answer is here. */
async function run(action, control) {
  if (control) control.disabled = true;
  say('');
  try {
    await action();
  } catch (error) {
    say(error.status ? error.message : 'No connection. Please try again.');
  } finally {
    if (control) control.disabled = false;
  }
}

async function showProducts() {
  const wanted = [...new FormData($('search'))].filter(([, value]) => value);
  const { items } = await call('GET', `/products?${new URLSearchParams(wanted)}`);
  $('products').replaceChildren(
    ...items.map((p) => {
      const add = button('Add to basket', async () => {
        if (!token) return say('Please log in first.');
        const { items: inCart } = await call('GET', '/cart');
        const have = inCart.find((item) => item.product_id === p.id)?.quantity ?? 0;
        await call('PUT', `/cart/items/${p.id}`, { quantity: have + 1 });
        await showMine();
      });
      add.disabled = p.stock === 0;
      return line(`${p.name} · ${rupees(p.price_paise)} · ${p.stock ? `${p.stock} left` : 'sold out'}`, add);
    }),
  );
  if (!items.length) $('products').append(line('Nothing found.'));
}

async function showMine() {
  $('account').hidden = Boolean(token);
  $('mine').hidden = $('logout').hidden = !token;
  $('who').textContent = 'Not logged in';
  if (!token) return;
  const [me, cart, orders] = await Promise.all([call('GET', '/me'), call('GET', '/cart'), call('GET', '/orders')]);
  $('who').textContent = me.email;
  $('cart').replaceChildren(
    ...cart.items.map((item) => {
      const amount = document.createElement('input');
      Object.assign(amount, { type: 'number', min: 1, value: item.quantity });
      amount.setAttribute('aria-label', `How many ${item.name}`);
      amount.onchange = () =>
        run(async () => {
          try {
            await call('PUT', `/cart/items/${item.product_id}`, { quantity: Number(amount.value) });
          } finally {
            await showMine();
          }
        });
      const remove = button('Remove', async () => {
        await call('DELETE', `/cart/items/${item.product_id}`);
        await showMine();
      });
      return line(`${item.name} · ${rupees(item.line_paise)}`, amount, remove);
    }),
  );
  $('total').textContent = rupees(cart.total_paise);
  $('buy').disabled = !cart.items.length;
  $('orders').replaceChildren(
    ...orders.items.map((order) => {
      const cancel = button('Cancel', async () => {
        await call('POST', `/orders/${order.id}/cancel`);
        await Promise.all([showMine(), showProducts()]);
      });
      const text = `Order ${order.id} · ${rupees(order.total_paise)} · ${order.status}`;
      return order.status === 'pending' ? line(text, cancel) : line(text);
    }),
  );
}

function forget() {
  token = null;
  orderKey = null;
  sessionStorage.removeItem('token');
  showMine();
}

$('search').onsubmit = (event) => {
  event.preventDefault();
  run(showProducts);
};

$('account').onsubmit = (event) => {
  event.preventDefault();
  const form = event.target;
  run(async () => {
    const { email, password } = Object.fromEntries(new FormData(form));
    if (event.submitter?.value === 'signup') await call('POST', '/signup', { email, password });
    token = (await call('POST', '/login', { email, password })).token;
    sessionStorage.setItem('token', token);
    form.reset();
    await showMine();
  }, event.submitter);
};

$('logout').onclick = () =>
  run(async () => {
    await call('POST', '/logout');
    forget();
  });

$('buy').onclick = () =>
  run(async () => {
    // A lost answer keeps the key, so "try again" can never buy twice.
    orderKey ??= Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');
    let order;
    try {
      order = await call('POST', '/orders', null, { 'Idempotency-Key': orderKey });
      orderKey = null;
    } catch (error) {
      if (error.status && error.status < 500) orderKey = null;
      throw error;
    }
    await Promise.all([showMine(), showProducts()]);
    say(`Thank you! Order ${order.id} is waiting for payment.`);
  });

run(() => Promise.all([showProducts(), showMine()]));
