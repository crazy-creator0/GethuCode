// Kavi's shop. Start it with: npm run dev
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import express from 'express';
import { accounts, prepareShopkeeper } from './accounts.js';
import { admin } from './admin.js';
import { cart } from './cart.js';
import { catalog } from './catalog.js';
import { openDatabase } from './db.js';
import { ShopError } from './errors.js';
import { orders } from './orders.js';
import { payments } from './payments.js';

const STATIC = path.join(import.meta.dirname, 'static');

export function createApp({ db, paySecret, log = console.log }) {
  const app = express();
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    const id = randomUUID().slice(0, 13), start = performance.now();
    res.set('X-Request-ID', id);
    res.on('finish', () => log(`${id} ${req.method} ${req.path} ${res.statusCode} ${Math.round(performance.now() - start)}ms`));
    next();
  });

  app.use(payments({ db, paySecret, log })); // before express.json: it needs the raw bytes
  app.use(express.json());

  app.get('/health', (req, res) => {
    db.prepare('SELECT 1 FROM products').get();
    res.json({ status: 'ok' });
  });
  app.get('/', (req, res) => res.sendFile(path.join(STATIC, 'index.html')));
  app.use('/static', express.static(STATIC));
  app.use(catalog(db), accounts(db), cart(db), orders(db));
  app.use('/admin', admin(db));

  app.use((req, res) => res.status(404).json({ detail: 'There is nothing here' }));
  app.use((error, req, res, next) => {
    if (error instanceof ShopError) return res.status(error.status).set(error.headers).json({ detail: error.message });
    if (error.status >= 400 && error.status < 500) return res.status(422).json({ detail: 'This is not valid JSON' });
    log(`${res.get('X-Request-ID')} ${error.stack}`);
    res.status(500).json({ detail: 'Something went wrong' });
  });
  return app;
}

if (import.meta.main) {
  const env = process.env;
  for (const name of ['SHOP_ADMIN_EMAIL', 'SHOP_ADMIN_PASSWORD', 'SHOP_PAY_SECRET']) {
    if (!env[name]) {
      console.error(`${name} is missing. Copy .env.example to .env and fill it in.`);
      process.exit(1);
    }
  }
  const db = openDatabase(env.SHOP_DB ?? 'shop.db');
  prepareShopkeeper(db, env.SHOP_ADMIN_EMAIL, env.SHOP_ADMIN_PASSWORD);
  const port = Number(env.PORT ?? 8000);
  const server = createApp({ db, paySecret: env.SHOP_PAY_SECRET }).listen(port, error => {
    if (error) throw error;
    console.log(`Open http://localhost:${port}`);
  });
  process.once('SIGTERM', () => {
    server.close(() => db.close());
    server.closeIdleConnections();
  });
}
