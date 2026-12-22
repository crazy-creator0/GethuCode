/* global importScripts, loadPyodide */
// Only SQL crosses into the worker. Each visit gets a fresh in-memory database.
let runtime;
const base = 'https://cdn.jsdelivr.net/pyodide/v0.26.1/full/';

async function connect() {
  importScripts(`${base}pyodide.js`);
  const py = await loadPyodide({ indexURL: base });
  await py.loadPackage('sqlite3');
  py.runPython(`
import sqlite3, json

def database(orders):
    db = sqlite3.connect(':memory:', isolation_level=None)
    db.setlimit(sqlite3.SQLITE_LIMIT_ATTACHED, 0)
    db.setlimit(sqlite3.SQLITE_LIMIT_LENGTH, 1_000_000)
    db.executescript("""
        PRAGMA foreign_keys=ON;
        CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT, paise INTEGER);
        CREATE TABLE orders(id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products(id), qty INTEGER);
        CREATE INDEX by_product ON orders(product_id);
        INSERT INTO products VALUES (1,'Tea',1250),(2,'Coffee',1500),(3,'Bun',875);
    """)
    db.executemany('INSERT INTO orders VALUES (?,?,?)', orders)
    return db

shop = database([(1,1,2),(2,2,1),(3,1,4)])

def passes(sql):
    for orders in ([], [(1,3,2)], [(1,1,1),(2,1,2),(3,2,3)]):
        test = database(orders)
        try:
            test.execute('PRAGMA query_only=ON')
            expected = test.execute('SELECT name FROM products p WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.product_id=p.id)').fetchall()
            result = test.execute(sql)
            if not result.description or len(result.description) != 1 or sorted(result.fetchmany(5)) != sorted(expected):
                return False
        finally:
            test.close()
    return True

def run_query(sql, grade):
    correct = passes(sql) if grade else None
    cursor = shop.execute(sql)
    return json.dumps(dict(columns=[c[0] for c in cursor.description or []],
                           rows=cursor.fetchmany(101), transaction=shop.in_transaction,
                           correct=correct), default=str)
`);
  return py;
}

self.onmessage = async ({ data }) => {
  try {
    runtime ??= await connect();
    runtime.globals.set('statement', data.sql);
    runtime.globals.set('grade', data.grade);
    self.postMessage(JSON.parse(runtime.runPython('run_query(statement, grade)')));
  } catch (error) {
    self.postMessage({ error: error.message.trim().split('\n').pop(), loaded: Boolean(runtime) });
  }
};
