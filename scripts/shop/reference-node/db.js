// The database: one SQLite file, one connection for the whole shop.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS products(
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price_paise INTEGER NOT NULL CHECK (price_paise > 0),
    stock INTEGER NOT NULL CHECK (stock >= 0));
CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer');
CREATE TABLE IF NOT EXISTS sessions(
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id));
CREATE TABLE IF NOT EXISTS cart_items(
    user_id INTEGER NOT NULL REFERENCES users(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    PRIMARY KEY (user_id, product_id));
CREATE TABLE IF NOT EXISTS orders(
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    key TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    total_paise INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    UNIQUE (user_id, key));
CREATE TABLE IF NOT EXISTS order_items(
    order_id INTEGER NOT NULL REFERENCES orders(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    name TEXT NOT NULL,
    price_paise INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    PRIMARY KEY (order_id, product_id));
CREATE TABLE IF NOT EXISTS payment_events(id TEXT PRIMARY KEY);
`;

/** Opens the file, creates the tables, and fills the shelves only when they are empty. */
export function openDatabase(file) {
  const db = new DatabaseSync(file, { timeout: 10_000 });
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(SCHEMA);
  write(db, () => {
    if (db.prepare('SELECT 1 FROM products').get()) return;
    const add = db.prepare('INSERT INTO products(name, category, price_paise, stock) VALUES (?, ?, ?, ?)');
    const products = JSON.parse(readFileSync(path.join(import.meta.dirname, 'products.json'), 'utf8'));
    for (const p of products) add.run(p.name, p.category, p.price_paise, p.stock);
  });
  return db;
}

/**
 * All or nothing. The work must not be async: without an await nobody else can come in between,
 * and IMMEDIATE keeps other programs out.
 */
export function write(db, work) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
