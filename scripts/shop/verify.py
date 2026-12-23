"""Prove that the checker is fair and strict. Needs the packages of kit/requirements.txt, Node 24 for "node", or PHP 8.3 and Composer for "php":

    python scripts/shop/verify.py                 the Python kit, about a minute
    python scripts/shop/verify.py node            the Node.js kit
    python scripts/shop/verify.py php             the PHP kit
    python scripts/shop/verify.py node admin.js   only the broken shops of one file

1. An empty kit fails every day.
2. The reference passes all ten days.
3. The reference passes day N while the routes of later days do not exist yet.
4. Each broken shop below fails the day that should notice it.
"""
import os
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from build_shop import kit_files  # noqa: E402

GATE_PYTHON = '''
from app import app as shop
LATER = %r
async def app(scope, receive, send):
    if scope["type"] == "http" and (scope["path"] == "/" and %d < 9 or scope["path"].startswith(tuple(LATER))):
        await send({"type": "http.response.start", "status": 404, "headers": []})
        return await send({"type": "http.response.body", "body": b"{}"})
    await shop(scope, receive, send)
'''
GATE_NODE = '''
import http from 'node:http';
import { prepareShopkeeper } from './accounts.js';
import { createApp } from './app.js';
import { openDatabase } from './db.js';
const env = process.env, LATER = %s;
if (!env.SHOP_PAY_SECRET) process.exit(1);
const db = openDatabase(env.SHOP_DB);
prepareShopkeeper(db, env.SHOP_ADMIN_EMAIL, env.SHOP_ADMIN_PASSWORD);
const shop = createApp({ db, paySecret: env.SHOP_PAY_SECRET });
http.createServer((req, res) => {
  if (req.url === '/' && %d < 9 || LATER.some(route => req.url.startsWith(route))) return res.writeHead(404).end('{}');
  shop(req, res);
}).listen(env.PORT);
'''
GATE_PHP = '''<?php
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
foreach (%s as $route) {
    if (str_starts_with($path, $route)) { http_response_code(404); echo '{}'; return; }
}
if ($path === '/' && %d < 9) { http_response_code(404); echo '{}'; return; }
return require 'public/index.php';
'''
ROUTES = {3: ["/signup", "/login", "/logout", "/me"], 4: ["/cart"], 5: ["/orders"], 7: ["/payments"], 8: ["/admin"]}

# (day that must fail, file, old text, new text)
BROKEN_PYTHON = [
    (1, "db.py", 'if not db.execute("SELECT 1 FROM products").fetchone():', "if True:"),
    (1, "db.py", 'os.environ.get("SHOP_DB", "shop.db")', '"mine.db"'),
    (1, "catalog.py", 'raise HTTPException(404, "No such product")', "return {}"),
    (2, "catalog.py", '"instr(lower(name), lower(?)) > 0", [q.strip()]', '"name LIKE ?", [f"%{q}%"]'),
    (2, "catalog.py", '"instr(lower(name), lower(?)) > 0"', '"instr(name, ?) > 0"'),
    (2, "catalog.py", '"price_paise DESC, id"', '"price_paise DESC, id DESC"'),
    (2, "catalog.py", '"total": total}', '"total": min(total, limit)}'),
    (2, "catalog.py", "ge=1, le=100", "ge=1"),
    (2, "catalog.py", "ge=0", "ge=-5"),
    (3, "accounts.py", "return email.strip().lower()", "return email.strip()"),
    (3, "accounts.py", "min_length=8", "min_length=7"),
    (3, "accounts.py", 'if not password_ok(data.password, row["password"] if row else NOBODY) or row is None:',
     'if row is None:\n        raise HTTPException(401, "Unknown email")\n    if not password_ok(data.password, row["password"]):'),
    (3, "accounts.py", '"DELETE FROM sessions WHERE token_hash = ?", (token_hash(token),)',
     '"DELETE FROM sessions WHERE user_id = ?", (user["id"],)'),
    (3, "accounts.py", '    db.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash(token),))\n', ""),
    (3, "accounts.py", 'return f"{salt.hex()}${digest.hex()}"',
     'return f"{salt.hex()}${hashlib.sha256(password.encode()).hexdigest()}"'),
    (3, "accounts.py", "salt or secrets.token_bytes(16)", 'b"kavi"'),
    (3, "accounts.py", '    if kind.lower() != "bearer" or not token:', "    token = token or kind\n    if not token:"),
    (4, "cart.py", "strict=True, ge=1", "ge=1"),
    (4, "cart.py", "strict=True, ge=1", "strict=True"),
    (4, "cart.py", "quantity = excluded.quantity", "quantity = quantity + excluded.quantity"),
    (4, "cart.py", "WHERE user_id = ? ORDER BY", "WHERE user_id > ? - 99 ORDER BY"),
    (4, "cart.py", 'if data.quantity > find_product(db, product_id)["stock"]:', 'if data.quantity >= find_product(db, product_id)["stock"]:'),
    (4, "cart.py", 'if data.quantity > find_product(db, product_id)["stock"]:', "if not find_product(db, product_id):"),
    (5, "orders.py", 'where user_id = ? and key = ?'.replace("where", "WHERE").replace("and", "AND"), "WHERE ? AND key = ?"),
    (5, "db.py", '        db.execute("ROLLBACK")', '        db.execute("COMMIT")'),
    (5, "orders.py", " WHERE id = ? AND stock >= ?", " WHERE id = ? AND ? > 0"),
    (5, "orders.py", '        db.execute("DELETE FROM cart_items WHERE user_id = ?", (user["id"],))\n', ""),
    (5, "orders.py", "            response.status_code = 200\n", ""),
    (5, "db.py", "BEGIN IMMEDIATE", "BEGIN"),
    (6, "orders.py", "WHERE id = ? AND user_id = ?", "WHERE id = ? AND ? > 0"),
    (6, "orders.py", 'raise HTTPException(404, "No such order")',
     'raise HTTPException(404 if db.execute("SELECT count(*) FROM orders WHERE id = ?", (order_id,)).fetchone()[0] else 404, f"No order {order_id} for you")'),
    (6, "orders.py", "ORDER BY id DESC", "ORDER BY id"),
    (6, "orders.py", ' WHERE id = ? AND status = ?", (new, order_id, old)', ' WHERE id = ? AND ? > 0", (new, order_id, 1)'),
    (6, "orders.py", "SET stock = stock + ? WHERE", "SET stock = stock + 0 * ? WHERE"),
    (7, "payments.py", "if not hmac.compare_digest(expected.encode(), x_shop_signature.encode()):",
     "if x_shop_signature and expected != x_shop_signature:"),
    (7, "payments.py", "body, hashlib.sha256)", "body.strip(), hashlib.sha256)"),
    (7, "payments.py", "WHERE id = ? AND total_paise = ?", "WHERE id = ? AND total_paise >= ?"),
    (7, "payments.py", ' and event.type == "payment.captured"', ""),
    (7, "payments.py", 'move(db, event.order_id, "pending", "paid")',
     'db.execute("UPDATE orders SET status = \'paid\' WHERE id = ?", (event.order_id,)).rowcount'),
    (8, "accounts.py", "ON CONFLICT(email) DO UPDATE SET password = excluded.password, role = 'admin'", ""),
    (8, "accounts.py", 'raise HTTPException(403, "Only for the shopkeeper")', "pass"),
    (8, "admin.py", "exclude_unset=True", ""),
    (8, "admin.py", "ge=1)", "ge=0)"),
    (8, "admin.py", "strip_whitespace=True, ", ""),
    (8, "admin.py", 'move(db, order_id, "paid", "shipped")', 'move(db, order_id, "pending", "shipped")'),
    (8, "admin.py", "WHERE status IN ('paid', 'shipped')\")", "WHERE status = 'paid'\")"),
    (8, "admin.py", "WHERE status IN ('paid', 'shipped') GROUP", "WHERE status <> 'cancelled' GROUP"),
    (8, "orders.py", "SELECT product_id, name, price_paise, quantity, price_paise * quantity AS line_paise \"\n                       \"FROM order_items",
     "SELECT product_id, products.name, products.price_paise, quantity, products.price_paise * quantity AS line_paise \"\n                       \"FROM order_items JOIN products ON products.id = product_id"),
    (9, "static/index.html", '<label>Search <input name="q" type="search" /></label>', '<input name="q" type="search" />'),
    (9, "static/index.html", "/static/shop.css", "/static/style.css"),
    (9, "static/index.html", ' lang="en"', ""),
    (10, "app.py", "        if not os.environ.get(name):", "        if name not in os.environ:"),
    (10, "app.py", "uuid.uuid4().hex[:12]", '"1"'),
    (10, "tests/test_shop.py", "assert stock(client) == before - 2", "assert stock(client) == before"),
    (10, ".dockerignore", ".env\n", ""),
    (10, ".gitignore", ".env\n", ""),
]

BROKEN_NODE = [
    (1, "db.js", "if (db.prepare('SELECT 1 FROM products').get()) return;", ""),
    (1, "app.js", "env.SHOP_DB ?? 'shop.db'", "'mine.db'"),
    (1, "catalog.js", "throw new ShopError(404, 'No such product')", "return {}"),
    (1, "app.js", "json({ detail: error.message })", "json({ error: error.message })"),
    (2, "catalog.js", "let where = 'instr(lower(name), lower(?)) > 0';", "let where = \"name LIKE '%' || ? || '%'\";"),
    (2, "catalog.js", "instr(lower(name), lower(?))", "instr(name, ?)"),
    (2, "catalog.js", "'price_paise DESC, id'", "'price_paise DESC, id DESC'"),
    (2, "catalog.js", "res.json({ items, total })", "res.json({ items, total: items.length })"),
    (2, "catalog.js", "'limit', 1, 100", "'limit', 1"),
    (2, "catalog.js", "'offset', 0)", "'offset', -5)"),
    (3, "accounts.js", "{ max: 200 }).toLowerCase()", "{ max: 200 })"),
    (3, "accounts.js", "readLogin(req.body, 8)", "readLogin(req.body, 7)"),
    (3, "accounts.js", "if (!user || !right)", "if (!user) throw new ShopError(401, 'Unknown email');\n    if (!right)"),
    (3, "accounts.js", "'DELETE FROM sessions WHERE token_hash = ?').run(req.tokenHash)", "'DELETE FROM sessions WHERE user_id = ?').run(req.user.id)"),
    (3, "accounts.js", "    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(req.tokenHash);\n", ""),
    (3, "accounts.js", "/^bearer +(", "/^(?:bearer +)?("),
    (3, "accounts.js", "const salt = randomBytes(16);\n  return save(salt, await", "const salt = Buffer.alloc(16);\n  return save(salt, await"),
    (4, "check.js", "!Number.isInteger(value) || value < min", "!Number.isInteger(Number(value)) || value < min"),
    (4, "cart.js", ".quantity, 'quantity', 1)", ".quantity, 'quantity', 0)"),
    (4, "cart.js", "quantity = excluded.quantity", "quantity = quantity + excluded.quantity"),
    (4, "cart.js", "WHERE user_id = ? ORDER BY", "WHERE user_id > ? - 99 ORDER BY"),
    (4, "cart.js", "quantity > product.stock", "quantity >= product.stock"),
    (4, "cart.js", "if (quantity > product.stock)", "if (!product)"),
    (5, "orders.js", "WHERE user_id = ? AND key = ?", "WHERE ? AND key = ?"),
    (5, "db.js", "db.exec('ROLLBACK')", "db.exec('COMMIT')"),
    (5, "orders.js", " WHERE id = ? AND stock >= ?", " WHERE id = ? AND ? > 0"),
    (5, "orders.js", "  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(user.id);\n", ""),
    (5, "orders.js", "return { status: 200,", "return { status: 201,"),
    (6, "orders.js", "WHERE id = ? AND user_id = ?", "WHERE id = ? AND ? > 0"),
    (6, "orders.js", "throw new ShopError(404, 'No such order')", "throw new ShopError(404, db.prepare('SELECT 1 FROM orders WHERE id = ?').get(Number(id)) ? 'Not yours' : 'No such order')"),
    (6, "orders.js", "ORDER BY id DESC", "ORDER BY id"),
    (6, "orders.js", " WHERE id = ? AND status = ?').run(to, id, from)", " WHERE id = ?').run(to, id)"),
    (6, "orders.js", "SET stock = stock + ? WHERE", "SET stock = stock + 0 * ? WHERE"),
    (7, "payments.js", "if (expected.length", "if (given.length && expected.length"),
    (7, "payments.js", "    if (expected.length !== given.length || !timingSafeEqual(expected, given)) throw new ShopError(401, 'Wrong signature');\n", ""),
    (7, "payments.js", ".update(body)", ".update(JSON.stringify(JSON.parse(body)))"),
    (7, "payments.js", "AND total_paise = ?", "AND total_paise >= ?"),
    (7, "payments.js", " || event.type !== 'payment.captured'", ""),
    (7, "payments.js", "!move(db, event.order, 'pending', 'paid')", "!db.prepare(\"UPDATE orders SET status = 'paid' WHERE id = ?\").run(event.order).changes"),
    (8, "accounts.js", "\n    ON CONFLICT(email) DO UPDATE SET password = excluded.password, role = 'admin'", ""),
    (8, "accounts.js", "if (req.user.role !== 'admin')", "if (!req.user)"),
    (8, "admin.js", "if (Object.hasOwn(data, field))", "if (data[field])"),
    (8, "admin.js", "if (Object.hasOwn(data, field))", "if (data[field] != null)"),
    (8, "admin.js", "'price_paise', 1)", "'price_paise', 0)"),
    (8, "check.js", "trim ? value.trim() : value", "value"),
    (8, "admin.js", "move(db, id, 'paid', 'shipped')", "move(db, id, 'pending', 'shipped')"),
    (8, "admin.js", "\"status IN ('paid', 'shipped')\"", "\"status = 'paid'\""),
    (8, "admin.js", "\"status IN ('paid', 'shipped')\"", "\"status <> 'cancelled'\""),
    (8, "orders.js", "SELECT product_id, name, price_paise, quantity, price_paise * quantity AS line_paise\n    FROM order_items",
     "SELECT product_id, p.name, p.price_paise, quantity, p.price_paise * quantity AS line_paise\n    FROM order_items JOIN products p ON p.id = product_id"),
    (9, "static/index.html", '<label>Search <input name="q" type="search" /></label>', '<input name="q" type="search" />'),
    (9, "static/index.html", "/static/shop.css", "/static/style.css"),
    (10, "app.js", "if (!env[name])", "if (!(name in env))"),
    (10, "app.js", "randomUUID().slice(0, 13)", "'1'"),
    (10, "test/shop.test.js", "assert.equal(await stock(call), before - 2)", "assert.equal(await stock(call), before)"),
    (10, ".dockerignore", ".env\n", ""),
    (10, ".gitignore", ".env\n", ""),
]
BROKEN_PHP = [
    (1, "src/Settings.php", "$get('SHOP_DB') ?: 'shop.db'", "'mine.db'"),
    (1, "src/Catalog.php", "return $product ?? throw new ShopError(404, 'No such product');", "return $product ?? [];"),
    (1, "src/App.php", "Response::json($e->status, ['detail' =>", "Response::json($e->status, ['error' =>"),
    (2, "src/Catalog.php", "$where = 'instr(lower(name), lower(?)) > 0';", "$where = \"name LIKE '%' || ? || '%'\";"),
    (2, "src/Catalog.php", "instr(lower(name), lower(?))", "instr(name, ?)"),
    (2, "src/Catalog.php", "'price_paise DESC, id'", "'price_paise DESC, id DESC'"),
    (2, "src/Catalog.php", "'total' => $this->db->value(\"SELECT count(*) FROM products WHERE $where\", ...$values)", "'total' => min($limit, $this->db->value(\"SELECT count(*) FROM products WHERE $where\", ...$values))"),
    (2, "src/Catalog.php", "'limit', 1, 100", "'limit', 1"),
    (2, "src/Catalog.php", "'offset', 0)", "'offset', -5)"),
    (2, "src/Check.php", "!is_string($text) || !preg_match('/^-?\\d{1,15}$/D', $text)", "!is_string($text)"),
    (3, "src/Accounts.php", "strtolower(Check::text($data['email'] ?? null, 'email', max: 200))", "Check::text($data['email'] ?? null, 'email', max: 200)"),
    (3, "src/Accounts.php", "readLogin($request, 8)", "readLogin($request, 7)"),
    (3, "src/Accounts.php", "password_hash($password, PASSWORD_DEFAULT); // takes", "throw new ShopError(401, 'Unknown email'); // takes"),
    (3, "src/Accounts.php", "'DELETE FROM sessions WHERE token_hash = ?', self::tokenHash($this->token($request))", "'DELETE FROM sessions WHERE user_id = ?', $this->needUser($request)['id']"),
    (3, "src/Accounts.php", "        $this->db->run('DELETE FROM sessions WHERE token_hash = ?', self::tokenHash($this->token($request)));\n", ""),
    (3, "src/Accounts.php", "'/^bearer +(", "'/^(?:bearer +)?("),
    (3, "src/Accounts.php", "$hash = password_hash($password, PASSWORD_DEFAULT)", "$hash = $password"),
    (4, "src/Check.php", "!is_int($value) || $value < $min", "!is_numeric($value) || $value < $min"),
    (4, "src/Check.php", "!is_int($value) || $value < $min", "!is_int($value = (int) $value) || $value < $min"),
    (4, "src/Cart.php", "'quantity', 1)", "'quantity', 0)"),
    (4, "src/Cart.php", "quantity = excluded.quantity", "quantity = quantity + excluded.quantity"),
    (4, "src/Cart.php", "WHERE user_id = ? ORDER BY", "WHERE user_id > ? - 99 ORDER BY"),
    (4, "src/Cart.php", "$quantity > $product['stock']", "$quantity >= $product['stock']"),
    (4, "src/Cart.php", "$quantity > $product['stock']", "!$product"),
    (5, "src/Orders.php", "WHERE user_id = ? AND key = ?", "WHERE ? AND key = ?"),
    (5, "src/Database.php", "$this->pdo->exec('ROLLBACK')", "$this->pdo->exec('COMMIT')"),
    (5, "src/Orders.php", " WHERE id = ? AND stock >= ?", " WHERE id = ? AND ? > 0"),
    (5, "src/Orders.php", "        $this->cart->clear($userId);\n", ""),
    (5, "src/Orders.php", "return [200, $before]", "return [201, $before]"),
    (6, "src/Orders.php", "WHERE id = ? AND user_id = ?", "WHERE id = ? AND ? > 0"),
    (6, "src/Orders.php", "throw new ShopError(404, 'No such order') : ", "throw new ShopError(404, $this->db->row('SELECT 1 FROM orders WHERE id = ?', (int) $id) ? 'Not yours' : 'No such order') : "),
    (6, "src/Orders.php", "ORDER BY id DESC", "ORDER BY id"),
    (6, "src/Orders.php", " WHERE id = ? AND status = ?', $to, $id, $from)", " WHERE id = ?', $to, $id)"),
    (6, "src/Orders.php", "SET stock = stock + ? WHERE", "SET stock = stock + 0 * ? WHERE"),
    (7, "src/Payments.php", "if (!hash_equals(", "if ($request->header('X-Shop-Signature') !== '' && !hash_equals("),
    (7, "src/Payments.php", "if (!hash_equals($expected, $request->header('X-Shop-Signature')))", "if (false)"),
    (7, "src/Payments.php", "'sha256', $request->body,", "'sha256', json_encode(json_decode($request->body)),"),
    (7, "src/Payments.php", "AND total_paise = ?", "AND total_paise >= ?"),
    (7, "src/Payments.php", " || $type !== 'payment.captured'", ""),
    (7, "src/Payments.php", "!$this->orders->move($order, 'pending', 'paid')", "!$this->db->run(\"UPDATE orders SET status = 'paid' WHERE id = ?\", $order)"),
    (8, "src/Accounts.php", "if ($this->needUser($request)['role'] !== 'admin')", "if (!$this->needUser($request))"),
    (8, "src/App.php", "                $accounts->needShopkeeper($r);\n", ""),
    (8, "src/Admin.php", "if (array_key_exists($field, $data))", "if (isset($data[$field]))"),
    (8, "src/Admin.php", "if (array_key_exists($field, $data))", "if (!empty($data[$field]))"),
    (8, "src/Admin.php", "wholeNumber($value, $field, 1)", "wholeNumber($value, $field, 0)"),
    (8, "src/Check.php", "$trim ? trim($value) : $value", "$value"),
    (8, "src/Admin.php", "'paid', 'shipped')) {", "'pending', 'shipped')) {"),
    (8, "src/Admin.php", "\"status IN ('paid', 'shipped')\"", "\"status = 'paid'\""),
    (8, "src/Admin.php", "\"status IN ('paid', 'shipped')\"", "\"status <> 'cancelled'\""),
    (8, "src/Orders.php", "SELECT product_id, name, price_paise, quantity, price_paise * quantity AS line_paise\n            FROM order_items",
     "SELECT product_id, p.name, p.price_paise, quantity, p.price_paise * quantity AS line_paise\n            FROM order_items JOIN products p ON p.id = product_id"),
    (9, "public/static/index.html", '<label>Search <input name="q" type="search" /></label>', '<input name="q" type="search" />'),
    (9, "public/static/index.html", "/static/shop.css", "/static/style.css"),
    (10, "src/Settings.php", "$value !== false ? $value : (string) ($values[$name] ?? '')", "$value ?: (string) ($values[$name] ?? '')"),
    (10, "src/App.php", "$id = bin2hex(random_bytes(6))", "$id = '1'"),
    (10, "tests/ShopTest.php", "$this->assertSame($before - 2, $this->stock())", "$this->assertSame($before, $this->stock())"),
    (10, ".dockerignore", ".env\n", ""),
    (10, ".gitignore", ".env\n", ""),
]
LANGUAGES = {
    "python": ("reference", GATE_PYTHON, "gate.py", "python -m uvicorn gate:app --port {port}", BROKEN_PYTHON),
    "node": ("reference-node", GATE_NODE, "gate.js", "node gate.js", BROKEN_NODE),
    "php": ("reference-php", GATE_PHP, "gate.php", "php -S 127.0.0.1:{port} -t public gate.php", BROKEN_PHP),
}
ONLY = sys.argv[1:]
LANGUAGE = ONLY.pop(0) if ONLY and ONLY[0] in LANGUAGES else "python"
REFERENCE, GATE, GATE_FILE, GATE_START, BROKEN = LANGUAGES[LANGUAGE]
MODULES = None   # the packages of Node.js or PHP, installed once for all copies


def make(folder, reference=True):
    for name, text in kit_files(LANGUAGE):
        (folder / name).write_text(text, "utf-8")
    if MODULES:
        if MODULES.name == "vendor":
            shutil.copytree(MODULES, folder / "vendor", symlinks=True)   # Composer finds src from where vendor really is
        else:
            (folder / "node_modules").symlink_to(MODULES, target_is_directory=True)
    if not reference:
        return
    shutil.copytree(HERE / REFERENCE, folder, dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__", "node_modules", "vendor", ".phpunit*", ".pytest_cache", "*.db"))
    (folder / "gitignore.txt").rename(folder / ".gitignore")
    plan = folder / "PLAN.md"
    plan.write_text(plan.read_text("utf-8").replace("\nTODO\n", "\nThe database decides, in one step that nobody can split, and everybody else waits.\n"), "utf-8")
    env = (folder / ".env.example").read_text("utf-8")
    (folder / ".env").write_text(env.replace("change-this", "verify-only"), "utf-8")


def commit(folder):
    git = ["git", "-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false"]
    subprocess.run([*git, "init", "-q"], cwd=folder, check=True)
    (Path(folder) / ".git/info/exclude").write_text("/node_modules\n", "utf-8")   # here it is a link, not a folder
    subprocess.run([*git, "add", "."], cwd=folder, check=True)
    for n in range(10):
        subprocess.run([*git, "commit", "-qm", f"Day {n + 1}", "--allow-empty"], cwd=folder, check=True)


def check(folder, *args):
    done = subprocess.run([sys.executable, "check.py", *map(str, args)], cwd=folder, capture_output=True, text=True, timeout=400)
    return done.returncode, done.stdout + done.stderr


def blank(day):
    with tempfile.TemporaryDirectory() as temp:
        make(Path(temp), reference=False)
        code, text = check(temp, day, "--only")
    return bool(code) and "FAIL" in text, f"empty kit fails day {day}", text


def until(day):
    with tempfile.TemporaryDirectory() as temp:
        make(Path(temp))
        later = [route for n, routes in ROUTES.items() if n > day for route in routes]
        (Path(temp) / GATE_FILE).write_text(GATE % (later, day), "utf-8")
        (Path(temp) / "start.txt").write_text(GATE_START, "utf-8")
        commit(temp)
        code, text = check(temp, day, "--only")
    return code == 0, f"day {day} passes before later days exist", text


def whole(_):
    with tempfile.TemporaryDirectory() as temp:
        make(Path(temp))
        commit(temp)
        code, text = check(temp)
    return code == 0, "the reference passes everything", text


def broken(case):
    day, name, old, new = case
    with tempfile.TemporaryDirectory() as temp:
        make(Path(temp))
        path = Path(temp) / name
        source = path.read_text("utf-8")
        assert old in source, f"{name} no longer contains: {old}"
        path.write_text(source.replace(old, new), "utf-8")
        commit(temp)
        code, text = check(temp, day, "--only")
    fails = [line.strip() for line in text.splitlines() if "  FAIL  " in line]
    alive = bool(fails) and "Your shop does not start, or" not in text
    return bool(code) and alive, f"day {day} notices {name}: {old.strip()[:50]!r} -> {new.strip()[:40]!r}  {fails}", text


if __name__ == "__main__":
    jobs = [(whole, 0)] + [(blank, d) for d in range(1, 11)] + [(until, d) for d in range(1, 11)] + [(broken, b) for b in BROKEN]
    if ONLY:
        jobs = [(broken, b) for b in BROKEN if b[1] == ONLY[0]]
    if LANGUAGE == "node":
        packages = tempfile.TemporaryDirectory()
        shutil.copy(HERE / REFERENCE / "package.json", packages.name)
        subprocess.run([shutil.which("npm"), "install", "--silent", "--no-audit", "--no-fund"], cwd=packages.name, check=True)
        MODULES = Path(packages.name) / "node_modules"
    if LANGUAGE == "php":
        os.environ["COMPOSER_ALLOW_SUPERUSER"] = "1"
        packages = tempfile.TemporaryDirectory()
        shutil.copy(HERE / "kit-php/composer.json", packages.name)
        (Path(packages.name) / "src").mkdir()
        subprocess.run([shutil.which("composer"), "install", "--quiet", "--no-interaction"], cwd=packages.name, check=True)
        MODULES = Path(packages.name) / "vendor"
    bad = 0
    with ThreadPoolExecutor(max(2, (os.cpu_count() or 2))) as pool:
        for ok, title, text in pool.map(lambda job: job[0](job[1]), jobs):
            print("ok  " if ok else "BAD ", title, flush=True)
            if not ok:
                bad += 1
                print(text)
    print(f"{len(jobs)} runs, {bad} bad")
    sys.exit(bool(bad))
