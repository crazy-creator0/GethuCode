"""Prove that the checker is fair and strict. Needs the packages of kit/requirements.txt:

    python scripts/shop/verify.py            about a minute
    python scripts/shop/verify.py admin.py   only the broken shops of one file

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

GATE = '''
from app import app as shop
LATER = %r
async def app(scope, receive, send):
    if scope["type"] == "http" and (scope["path"] == "/" and %d < 9 or scope["path"].startswith(tuple(LATER))):
        await send({"type": "http.response.start", "status": 404, "headers": []})
        return await send({"type": "http.response.body", "body": b"{}"})
    await shop(scope, receive, send)
'''
ROUTES = {3: ["/signup", "/login", "/logout", "/me"], 4: ["/cart"], 5: ["/orders"], 7: ["/payments"], 8: ["/admin"]}

# (day that must fail, file, old text, new text)
BROKEN = [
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


def make(folder, reference=True):
    for name, text in kit_files():
        (folder / name).write_text(text, "utf-8")
    if not reference:
        return
    shutil.copytree(HERE / "reference", folder, dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__", ".pytest_cache", "*.db"))
    (folder / "gitignore.txt").rename(folder / ".gitignore")
    plan = folder / "PLAN.md"
    plan.write_text(plan.read_text("utf-8").replace("\nTODO\n", "\nThe database decides, in one step that nobody can split, and everybody else waits.\n"), "utf-8")
    env = (folder / ".env.example").read_text("utf-8")
    (folder / ".env").write_text(env.replace("change-this", "verify-only"), "utf-8")


def commit(folder):
    git = ["git", "-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false"]
    subprocess.run([*git, "init", "-q"], cwd=folder, check=True)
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
        (Path(temp) / "gate.py").write_text(GATE % (later, day), "utf-8")
        (Path(temp) / "start.txt").write_text("python -m uvicorn gate:app --port {port}", "utf-8")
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
    if len(sys.argv) == 2:
        jobs = [(broken, b) for b in BROKEN if b[1] == sys.argv[1]]
    bad = 0
    with ThreadPoolExecutor(max(2, (os.cpu_count() or 2))) as pool:
        for ok, title, text in pool.map(lambda job: job[0](job[1]), jobs):
            print("ok  " if ok else "BAD ", title, flush=True)
            if not ok:
                bad += 1
                print(text)
    print(f"{len(jobs)} runs, {bad} bad")
    sys.exit(bool(bad))
