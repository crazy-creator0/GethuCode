"""The database: one SQLite file, one connection per request."""
import json
import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

SCHEMA = """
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
"""


def connect():
    # isolation_level=None: no hidden transactions. write() below starts them by hand.
    db = sqlite3.connect(os.environ.get("SHOP_DB", "shop.db"), timeout=10,
                         isolation_level=None, check_same_thread=False)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db


def get_db():
    """FastAPI dependency: open a connection for one request, then close it."""
    db = connect()
    try:
        yield db
    finally:
        db.close()


@contextmanager
def write(db):
    """All or nothing. IMMEDIATE lets one writer in at a time, so what we read stays true."""
    db.execute("BEGIN IMMEDIATE")
    try:
        yield
    except BaseException:
        db.execute("ROLLBACK")
        raise
    db.execute("COMMIT")


def prepare():
    """Create the tables, and fill the shelves only when they are empty."""
    db = connect()
    try:
        db.executescript(SCHEMA)
        with write(db):
            if not db.execute("SELECT 1 FROM products").fetchone():
                rows = json.loads(Path(__file__).with_name("products.json").read_text("utf-8"))
                db.executemany("INSERT INTO products(name, category, price_paise, stock) "
                               "VALUES (:name, :category, :price_paise, :stock)", rows)
    finally:
        db.close()
