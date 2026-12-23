/**
 * Real SQL in the browser: SQLite inside the Python engine.
 *
 * runSql()      runs a lesson block on a fresh copy of the practice shop and returns every result table
 * gradeSql()    runs the learner's SQL and the solution on the same data and compares what comes out
 * SQL_PROGRAM   is plain Python, so tests/sql-track.test.js runs the same code with python3
 */

/** Kavi's shop. Every lesson block and exercise starts with a fresh copy. */
export const SHOP_SEED = `
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, joined TEXT NOT NULL);
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, category TEXT NOT NULL, price INTEGER NOT NULL CHECK (price > 0), stock INTEGER NOT NULL DEFAULT 0);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id), ordered_on TEXT NOT NULL, status TEXT NOT NULL);
CREATE TABLE order_items (order_id INTEGER NOT NULL REFERENCES orders(id), product_id INTEGER NOT NULL REFERENCES products(id), cups INTEGER NOT NULL, PRIMARY KEY (order_id, product_id));
INSERT INTO customers VALUES
  (1, 'Mani', 'Chennai', '2026-01-10'), (2, 'Divya', 'Madurai', '2026-02-03'), (3, 'Selvi', 'Chennai', '2026-02-20'),
  (4, 'Arun', NULL, '2026-03-05'), (5, 'Meena', 'Salem', '2026-03-18');
INSERT INTO products VALUES
  (1, 'Masala tea', 'tea', 12, 40), (2, 'Ginger tea', 'tea', 15, 25), (3, 'Filter coffee', 'coffee', 20, 30),
  (4, 'Medu vada', 'snack', 10, 0), (5, 'Samosa', 'snack', 15, 18), (6, 'Badam milk', 'milk', 30, 12);
INSERT INTO orders VALUES
  (101, 1, '2026-04-01', 'paid'), (102, 2, '2026-04-01', 'paid'), (103, 1, '2026-04-02', 'cancelled'),
  (104, 3, '2026-04-03', 'paid'), (105, 1, '2026-04-05', 'paid'), (106, 4, '2026-04-05', 'open');
INSERT INTO order_items VALUES
  (101, 1, 2), (101, 4, 2), (102, 3, 1), (103, 6, 1), (104, 1, 4), (104, 5, 2), (105, 2, 3), (105, 3, 1), (106, 1, 1);
`;

export const SQL_PROGRAM = String.raw`
import json, sqlite3

def open_shop(seed):
    db = sqlite3.connect(":memory:", isolation_level=None)
    db.executescript(seed)
    db.execute("PRAGMA foreign_keys = ON")
    db.setlimit(sqlite3.SQLITE_LIMIT_ATTACHED, 0)
    return db

def statements(sql):
    """Split a script into statements. A semicolon inside text or a comment does not end one."""
    out, part = [], ""
    for piece in sql.split(";"):
        part += piece + ";"
        if sqlite3.complete_statement(part):
            out.append(part)
            part = ""
    out.append(part[:-1])
    def has_code(text):
        while True:
            text = text.strip(" \t\r\n;")
            if text.startswith("--"):
                text = text.partition("\n")[2]
            elif text.startswith("/*"):
                text = text.partition("*/")[2]
            else:
                return bool(text)
    return [s for s in out if has_code(s)]

def table(cursor, limit=200):
    rows = cursor.fetchmany(limit + 1)
    return {"cols": [c[0] for c in cursor.description], "rows": [list(r) for r in rows[:limit]], "more": len(rows) > limit}

def show(seed, sql):
    db = open_shop(seed)
    out = []
    try:
        for statement in statements(sql):
            before = db.total_changes
            cursor = db.execute(statement)
            out.append(table(cursor) if cursor.description else {"changed": db.total_changes - before})
        return {"results": out}
    except sqlite3.Error as error:
        return {"results": out, "error": str(error)}

def outcome(seed, sql, case):
    db = open_shop(seed + ";" + case.get("seed", ""))
    last = None
    for statement in statements(sql):
        cursor = db.execute(statement)
        if cursor.description:
            last = table(cursor)
    if db.in_transaction:
        raise sqlite3.OperationalError("the transaction is still open: end it with COMMIT or ROLLBACK")
    if "tries" in case:
        answers = []
        for attempt in case["tries"]:
            try:
                db.execute(attempt)
                answers.append("accepted")
            except sqlite3.Error:
                answers.append("refused")
        return answers
    if "plan" in case or "planOfAnswer" in case:
        query = case["plan"] if "plan" in case else statements(sql)[-1]
        steps = [row[3] for row in db.execute("EXPLAIN QUERY PLAN " + query)]
        return "uses an index" if steps and not any(s.startswith("SCAN") for s in steps) else "reads the whole table"
    if "check" in case:
        last = table(db.execute(case["check"]))
    if last is None:
        raise sqlite3.OperationalError("no result table: write a query that starts with SELECT or WITH")
    rows = last["rows"]
    if not case.get("ordered") and "check" not in case:
        rows = sorted(rows, key=lambda row: json.dumps(row, ensure_ascii=False))
    if case.get("names"):
        return {"columns": last["cols"], "rows": rows}
    return rows

def tidy(value):
    if isinstance(value, float):
        return round(value, 6)
    if isinstance(value, list):
        return [tidy(v) for v in value]
    if isinstance(value, dict):
        return {k: tidy(v) for k, v in value.items()}
    return value

def grade(seed, sql, solution, case):
    expected = tidy(outcome(seed, solution, case))
    try:
        actual = tidy(outcome(seed, sql, case))
    except (sqlite3.Error, sqlite3.Warning) as error:
        return {"pass": False, "error": "SQL error: " + str(error), "expected": expected}
    return {"pass": actual == expected, "actual": actual, "expected": expected}
`;

/** Runs with executePython (passed in, so this file needs no other engine code and tests can import it). */
export function runSql(executePython, sql, seed = SHOP_SEED) {
  const code = SQL_PROGRAM + '\ndef answer(seed, sql):\n    return show(seed, sql)\n';
  return executePython(code, [{ input: [seed, sql], expected: null }], 'answer', 8000).then(r => {
    const first = r.results[0];
    if (r.error || first.error) return { results: [], error: r.error || String(first.actual), engineError: !!r.engineError };
    return first.actual;
  });
}

export function gradeSql(executePython, challenge, sql) {
  const seed = challenge.seed || SHOP_SEED;
  const code = SQL_PROGRAM + '\ndef answer(seed, sql, solution, case):\n    return grade(seed, sql, solution, case)\n';
  const cases = challenge.testCases.map(tc => ({ input: [seed, sql, challenge.solutionCode, tc], expected: null }));
  return executePython(code, cases, 'answer', 10000).then(r => {
    if (r.error) return r;
    const results = r.results.map((x, index) => {
      if (x.error) return { index, pass: false, actual: String(x.actual), expected: '', error: true };
      const got = x.actual;
      return { index, pass: got.pass, actual: got.error || got.actual, expected: got.expected, error: !!got.error, hint: got.pass ? undefined : sqlHint(got) };
    });
    return { ok: results.every(x => x.pass), results };
  });
}

const cell = v => v === null || v === undefined ? 'NULL' : String(v);
const rowText = row => Array.isArray(row) ? row.map(cell).join(' | ') : cell(row);

/** One plain sentence about the first difference between two result tables. */
export function sqlHint({ actual, expected, error }) {
  if (error) return error;
  const a = actual && actual.rows || actual, e = expected && expected.rows || expected;
  if (typeof e === 'string') return 'Your version ' + a + '. It should be: ' + e + '.';
  if (!Array.isArray(a) || !Array.isArray(e)) return 'The result is different.';
  if (typeof e[0] === 'string') {
    const i = e.findIndex((x, k) => x !== a[k]);
    return 'Test command ' + (i + 1) + ' was ' + a[i] + ', but it should be ' + e[i] + '.';
  }
  if (e[0] && a[0] && e[0].length !== a[0].length) return 'Your result has ' + a[0].length + ' columns. The task needs ' + e[0].length + '.';
  if (a.length !== e.length) return 'Your result has ' + a.length + ' rows. It should have ' + e.length + '.';
  const i = e.findIndex((row, k) => JSON.stringify(row) !== JSON.stringify(a[k]));
  if (i >= 0) return 'Expected the row "' + rowText(e[i]) + '", but got "' + rowText(a[i]) + '".';
  return 'The rows are right, but the column names are not: ' + (expected.columns || []).join(', ') + '.';
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** A page with every result table, for the preview frames. */
/** The four tables and their columns, folded under the task. Read from the seed, so it can't go out of date. */
export function shopTablesHtml() {
  const tables = [...SHOP_SEED.matchAll(/CREATE TABLE (\w+)\s*\(([\s\S]*?)\)\s*;/g)].map(([, name, body]) => {
    const cols = body.replace(/\([^()]*(\([^()]*\)[^()]*)*\)/g, '').split(',').map(c => c.trim().split(/\s+/)[0])
      .filter(c => c && c === c.toLowerCase());
    return '<li><code>' + name + '</code> ' + cols.join(', ') + '</li>';
  });
  return '<details class="shop-tables"><summary>The tables of the shop</summary><ul>' + tables.join('') + '</ul></details>';
}

export function sqlResultDoc(result) {
  const parts = (result.results || []).map(r => {
    if (!r.cols) return '<p class="n">✓ Done' + (r.changed ? ', ' + r.changed + (r.changed === 1 ? ' row' : ' rows') + ' changed' : '') + '</p>';
    const rows = r.rows.map(row => '<tr>' + row.map(v => '<td' + (v === null ? ' class="null"' : typeof v === 'number' ? ' class="num"' : '') + '>' + esc(cell(v)) + '</td>').join('') + '</tr>').join('');
    return '<div class="t"><table><thead><tr>' + r.cols.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="n">' + (r.more ? 'The first ' : '') + r.rows.length + (r.rows.length === 1 ? ' row' : ' rows') + '</p>';
  });
  if (result.error) parts.push('<p class="e">✗ ' + esc(result.engineError ? 'The database could not load. Check your internet and press Run again.' : result.error) + '</p>');
  if (!parts.length) parts.push('<p class="n">Nothing to run yet.</p>');
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;padding:12px 14px;background:#14181f;color:#d5dbe4;font:14px/1.5 system-ui,sans-serif}' +
    '.t{overflow-x:auto}table{border-collapse:collapse}th{text-align:left;color:#9ff0c9;background:#1c222b;font-weight:600}th,td{padding:5px 12px;border:1px solid #2b323d;white-space:nowrap}' +
    '.num{text-align:right;font-variant-numeric:tabular-nums}.null{color:#8a93a3;font-style:italic}.n{margin:6px 0 14px;color:#9aa4b2;font-size:12.5px}.e{color:#ffb4ab;margin:6px 0}</style></head><body>' +
    parts.join('') + '<script>parent.postMessage({gcVizHeight:document.documentElement.scrollHeight},"*")</script></body></html>';
}
