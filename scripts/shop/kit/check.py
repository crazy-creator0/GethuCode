"""Checks your shop from the outside, the way a browser or a phone app would use it.

    python check.py 3          Day 3, and that Days 1 and 2 still work
    python check.py 3 --only   Day 3 alone (faster while you are building)
    python check.py            all ten days

It starts your shop by itself on a free port with an empty database, so your own shop.db is never touched.
It starts it with:  @START@   (the port is also in the variable PORT)
Another framework? Write your command in a file named start.txt, with {port} where the port goes.
"""
import contextlib
import hashlib
import hmac
import json
import os
import re
import secrets
import shlex
import shutil
import signal
import socket
import sqlite3
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ADMIN = ("kavi@shop.example", "kavi-" + secrets.token_hex(8))
PAY_SECRET = secrets.token_hex(16)
PASSWORD = "ravi-likes-tea-" + secrets.token_hex(4)
GONE = 99999999
DAYS = {1: "Open the shop", 2: "Find things", 3: "Who are you?", 4: "The basket", 5: "Checkout",
        6: "My orders", 7: "Getting paid", 8: "The shopkeeper's side", 9: "The shop page", 10: "Ship it"}
PRODUCTS_SHA = "@PRODUCTS_SHA@"
LANGUAGE = "@LANGUAGE@"
# How each language starts the shop, runs its tests, counts them, and what its README must mention
START, TESTS, PASSED, README_WORDS = {
    "python": ("python -m uvicorn app:app --host 127.0.0.1 --port {port}", "python -m pytest -q", r"(\d+) passed",
               ("requirements.txt", ".env", "pytest")),
    "node": ("node app.js", "npm test", r"\bpass (\d+)|Tests:? .*?(\d+) passed", ("npm install", ".env", "npm test")),
    "php": ("php -S 127.0.0.1:{port} -t public public/index.php", "composer test", r"OK \((\d+) test|Tests: +(\d+)",
            ("composer install", ".env", "composer test")),
}[LANGUAGE]
checks = []


class Broken(Exception):
    """A promise that the shop does not keep."""


def promise(day, text):
    def add(function):
        checks.append((day, text, function))
        return function
    return add


def short(value):
    text = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
    return text if len(text) < 300 else text[:300] + "..."


def same(what, got, wanted):
    # type() too, because in Python True == 1 and 1.0 == 1
    if got != wanted or type(got) is not type(wanted):
        raise Broken(f"{what}: wanted {short(wanted)}, got {short(got)}")


def true(ok, message):
    if not ok:
        raise Broken(message)


class Answer:
    def __init__(self, request, status, body, headers):
        self.request, self.status, self.body, self.headers = request, status, body, headers

    def want(self, *codes):
        if self.status not in codes:
            wanted = " or ".join(map(str, codes))
            raise Broken(f"{self.request}: wanted status {wanted}, got {self.status} {short(self.text())}")
        return self

    def text(self):
        return self.body.decode("utf-8", "replace")

    def json(self):
        try:
            return json.loads(self.body)
        except ValueError:
            raise Broken(f"{self.request}: the answer is not JSON: {short(self.text())}") from None

    def field(self, name):
        data = self.json()
        if not isinstance(data, dict) or name not in data:
            raise Broken(f"{self.request}: the answer has no \"{name}\": {short(data)}")
        return data[name]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect)


def program(line):
    """A command line as a list, with the real place of the program. Windows needs that for npm."""
    name, *rest = shlex.split(line, posix=os.name != "nt")
    found = sys.executable if name in ("python", "python3", "py") else shutil.which(name)
    if not found:
        sys.exit(f"This terminal cannot find the program '{name}'. Is it installed?")
    return [found, *rest]


class Shop:
    """Your shop, running on its own port with its own empty database."""

    def __init__(self, folder, **env):
        self.folder, self.changes, self.process, self.people = Path(folder), env, None, {}
        self.log = self.folder / "server.log"
        self.start()

    def start(self, wait=30):
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            self.port = s.getsockname()[1]
        custom = ROOT / "start.txt"
        line = custom.read_text("utf-8").strip() if custom.exists() else START
        command = program(line.replace("{port}", str(self.port)))
        env = {**os.environ, "SHOP_DB": str(self.folder / "shop.db"), "SHOP_ADMIN_EMAIL": ADMIN[0],
               "SHOP_ADMIN_PASSWORD": ADMIN[1], "SHOP_PAY_SECRET": PAY_SECRET, "PORT": str(self.port), "PYTHONUNBUFFERED": "1",
               "PHP_CLI_SERVER_WORKERS": "8", **self.changes}   # PHP: really answer several people at once (not on Windows)
        with self.log.open("ab") as log:
            self.process = subprocess.Popen(command, cwd=ROOT, env=env, stdout=log, stderr=log, start_new_session=os.name != "nt")
        end = time.monotonic() + wait
        while time.monotonic() < end and self.process.poll() is None:
            try:
                if self.call("GET", "/health").status == 200:
                    return True
            except Broken:
                pass
            time.sleep(0.1)
        return False

    def stop(self):
        if self.process and self.process.poll() is None:
            self.end(signal.SIGTERM)
            try:
                self.process.wait(10)
            except subprocess.TimeoutExpired:
                self.end(getattr(signal, "SIGKILL", signal.SIGTERM))
                self.process.wait()

    def end(self, how):
        """Also stops the helpers that your shop has started."""
        if os.name == "nt":
            self.process.kill()
        else:
            with contextlib.suppress(ProcessLookupError):
                os.killpg(self.process.pid, how)

    def restart(self):
        self.stop()
        true(self.start(), "The shop did not start a second time with the same database.")

    def last_lines(self):
        text = self.log.read_text("utf-8", "replace") if self.log.exists() else ""
        return "\n".join(text.splitlines()[-12:])

    def call(self, method, path, data=None, who=None, headers=None, raw=None):
        headers = dict(headers or {})
        if who:
            headers["Authorization"] = f"Bearer {who}"
        if data is not None:
            raw = json.dumps(data).encode()
        if raw is not None:
            headers.setdefault("Content-Type", "application/json")
        request = urllib.request.Request(f"http://127.0.0.1:{self.port}{path}", raw, headers, method=method)
        name = f"{method} {path}" + (f" {short(data)}" if data is not None else "")
        try:
            with opener.open(request, timeout=20) as r:
                return Answer(name, r.status, r.read(), r.headers)
        except urllib.error.HTTPError as r:
            with r:
                return Answer(name, r.code, r.read(), r.headers)
        except OSError as error:
            raise Broken(f"{name}: no answer from your shop ({error})") from None

    # Small steps that many checks need
    def signup(self, email=None):
        email = email or f"{secrets.token_hex(5)}@mail.example"
        self.call("POST", "/signup", {"email": email, "password": PASSWORD}).want(201)
        return email

    def login(self, email, password=PASSWORD):
        token = self.call("POST", "/login", {"email": email, "password": password}).want(200).field("token")
        true(isinstance(token, str) and len(token) >= 16, "POST /login: the token must be a text of 16 or more characters")
        return token

    def person(self):
        return self.login(self.signup())

    def admin(self):
        if "admin" not in self.people:
            self.people["admin"] = self.login(*ADMIN)
        return self.people["admin"]

    def product(self, name):
        for item in self.call("GET", "/products").want(200).field("items"):
            if item["name"] == name:
                return item
        raise Broken(f"GET /products: {name} is missing")

    def stock(self, product):
        return self.call("GET", f"/products/{product['id']}").want(200).field("stock")

    def put(self, who, product, quantity):
        return self.call("PUT", f"/cart/items/{product['id']}", {"quantity": quantity}, who)

    def cart(self, who):
        return self.call("GET", "/cart", who=who).want(200).json()

    def checkout(self, who, key=None):
        return self.call("POST", "/orders", who=who, headers={"Idempotency-Key": key or secrets.token_hex(8)})

    def order(self, who, product, quantity=1):
        self.put(who, product, quantity).want(200)
        return self.checkout(who).want(201).json()

    def read(self, who, order):
        return self.call("GET", f"/orders/{order['id']}", who=who).want(200).json()

    def cancel(self, who, order):
        return self.call("POST", f"/orders/{order['id']}/cancel", who=who)

    def pay(self, order, amount=None, event=None, kind="payment.captured", secret=None, change=None):
        body = json.dumps({"event_id": event or secrets.token_hex(6), "type": kind, "order_id": order["id"],
                           "amount_paise": order["total_paise"] if amount is None else amount}, indent=3).encode()
        signature = hmac.new((secret or PAY_SECRET).encode(), body, hashlib.sha256).hexdigest()
        return self.call("POST", "/payments/webhook", raw=change(body) if change else body,
                         headers={"X-Shop-Signature": signature})

    def ship(self, order, who=None):
        return self.call("POST", f"/admin/orders/{order['id']}/ship", who=who or self.admin())


def together(jobs):
    """Run all jobs at the same moment."""
    gate = threading.Barrier(len(jobs))

    def wait_and_go(job):
        gate.wait()
        return job()
    with ThreadPoolExecutor(len(jobs)) as pool:
        return list(pool.map(wait_and_go, jobs))


def names(answer):
    return [item["name"] for item in answer.want(200).field("items")]


def shelf():
    return json.loads((ROOT / "products.json").read_text("utf-8"))


# ---------------------------------------------------------------- Day 1

@promise(1, "PLAN.md has your own answers")
def plan(shop):
    path = ROOT / "PLAN.md"
    true(path.exists(), "PLAN.md is missing. Take it from the ZIP again.")
    text = path.read_text("utf-8", "replace")
    true(not re.search(r"^\s*TODO", text, re.M), "There is still a TODO in PLAN.md. Write one or two sentences there.")
    true(len(text.split()) >= 90, "PLAN.md is very short. Write one or two sentences under each question.")


@promise(1, "GET /health says that the shop is open")
def health(shop):
    same("GET /health", shop.call("GET", "/health").want(200).json(), {"status": "ok"})


@promise(1, "GET /products shows everything from products.json, in the same order")
def all_products(shop):
    answer = shop.call("GET", "/products").want(200)
    rows = [{k: item[k] for k in ("name", "category", "price_paise", "stock")} for item in answer.field("items")]
    for got, wanted in zip(rows, shelf()):
        same("GET /products", got, wanted)
    same("GET /products, number of items", len(rows), len(shelf()))
    same("GET /products, total", answer.field("total"), len(shelf()))


@promise(1, "GET /products/{id} shows one product, and 404 for one that does not exist")
def one_product(shop):
    product = shop.product("Ginger Tea Powder")
    same("The same product", shop.call("GET", f"/products/{product['id']}").want(200).json(), product)
    shop.call("GET", f"/products/{GONE}").want(404).field("detail")
    shop.call("GET", "/products/abc").want(422, 404)


@promise(1, "The products live in the database file named by SHOP_DB")
def in_database(shop):
    file = shop.folder / "shop.db"
    true(file.exists(), "No file was made at the path in the SHOP_DB environment variable.")
    data = b"".join(p.read_bytes() for p in shop.folder.glob("shop.db*"))
    true(b"Ginger Tea Powder" in data, "The products are not in the file at SHOP_DB.")


@promise(1, "A restart does not double the products")
def restart_products(shop):
    before = shop.call("GET", "/products").want(200).json()
    shop.restart()
    same("GET /products after a restart", shop.call("GET", "/products").want(200).json(), before)


# ---------------------------------------------------------------- Day 2

def find(shop, **query):
    return shop.call("GET", "/products?" + urllib.parse.urlencode(query))


@promise(2, "?q= finds part of a name, in small or capital letters")
def search(shop):
    wanted = [p["name"] for p in shelf() if "pickle" in p["name"].lower()]
    for q in ("pickle", "PICKLE", "ickl"):
        same(f"?q={q}", names(find(shop, q=q)), wanted)
    same("?q=zebra", find(shop, q="zebra").want(200).json(), {"items": [], "total": 0})


@promise(2, "?q=% and ?q=_ look for these signs, they are not wildcards")
def wildcards(shop):
    same("?q=%", names(find(shop, q="%")), ["100% Ragi Biscuit"])
    same("?q=_", names(find(shop, q="_")), ["Glass Jar_Large"])


@promise(2, "Text that looks like SQL is only text")
def injection(shop):
    for text in ("' OR 1=1 --", "x' UNION SELECT 1,2,3,4,5 --", '"', "'"):
        same(f"?q={text}", names(find(shop, q=text)), [])
        same(f"?category={text}", names(find(shop, category=text)), [])


@promise(2, "?category= shows one category, also together with ?q=")
def category(shop):
    same("?category=coffee", names(find(shop, category="coffee")), [p["name"] for p in shelf() if p["category"] == "coffee"])
    same("?category=tea&q=ginger", names(find(shop, category="tea", q="ginger")), ["Ginger Tea Powder"])


@promise(2, "?sort= takes price, -price and name. The same price keeps the order of the shelf")
def sort(shop):
    rows = shelf()
    by_price = [p["name"] for p in sorted(rows, key=lambda p: p["price_paise"])]
    dearest = [p["name"] for p in sorted(rows, key=lambda p: -p["price_paise"])]
    same("?sort=price", names(find(shop, sort="price")), by_price)
    same("?sort=-price", names(find(shop, sort="-price")), dearest)
    same("?sort=name", names(find(shop, sort="name")), sorted(p["name"] for p in rows))


@promise(2, "?limit= and ?offset= cut pages, and total still counts everything found")
def pages(shop):
    wanted = [p["name"] for p in shelf() if p["category"] == "tea"]
    first, second, after = (find(shop, category="tea", limit=4, offset=n) for n in (0, 4, 40))
    same("First page", names(first), wanted[:4])
    same("Second page", names(second), wanted[4:])
    same("A page after the end", names(after), [])
    for page in (first, second, after):
        same("total", page.field("total"), len(wanted))


@promise(2, "A wrong limit, offset or sort gets 422")
def bad_query(shop):
    for query in ({"limit": 0}, {"limit": 101}, {"limit": "ten"}, {"limit": "10abc"}, {"offset": -1}, {"offset": "x"}, {"sort": "stock; DROP TABLE products"}):
        find(shop, **query).want(422)
    find(shop, limit=100).want(200)


# ---------------------------------------------------------------- Day 3

@promise(3, "Sign up, log in, and GET /me knows who you are")
def account(shop):
    email = f"{secrets.token_hex(5)}@mail.example"
    made = shop.call("POST", "/signup", {"email": email, "password": PASSWORD}).want(201)
    same("POST /signup, email", made.field("email"), email)
    true("password" not in made.text().lower(), "POST /signup must not send anything about the password back.")
    me = shop.call("GET", "/me", who=shop.login(email)).want(200).json()
    same("GET /me", me, {"id": made.field("id"), "email": email, "role": "customer"})


@promise(3, "One email has one account, also with capitals and spaces around it")
def one_email(shop):
    name = secrets.token_hex(5)
    shop.signup(f"{name}@mail.example")
    for again in (f"{name}@mail.example", f"{name.upper()}@Mail.Example", f"  {name}@mail.example "):
        shop.call("POST", "/signup", {"email": again, "password": PASSWORD}).want(409)
    shop.login(f" {name.upper()}@mail.example")


@promise(3, "A bad email, a password under 8 characters or a missing field gets 422")
def bad_signup(shop):
    for data in ({"email": "ravi", "password": PASSWORD}, {"email": "a@b.example", "password": "1234567"},
                 {"email": "a@b.example"}, {"password": PASSWORD}, {}):
        shop.call("POST", "/signup", data).want(422)


@promise(3, "Nobody can make themselves the shopkeeper while signing up")
def no_role(shop):
    email = f"{secrets.token_hex(5)}@mail.example"
    data = {"email": email, "password": PASSWORD, "role": "admin", "is_admin": True}
    if shop.call("POST", "/signup", data).want(201, 422).status == 201:
        same("GET /me, role", shop.call("GET", "/me", who=shop.login(email)).want(200).field("role"), "customer")


@promise(3, "A wrong password and an unknown email get the same 401")
def wrong_login(shop):
    email = shop.signup()
    wrong = shop.call("POST", "/login", {"email": email, "password": "not-the-password"}).want(401)
    unknown = shop.call("POST", "/login", {"email": "nobody@mail.example", "password": PASSWORD}).want(401)
    same("Both answers", unknown.json(), wrong.json())


@promise(3, "Without a token, or with a made-up one, GET /me gets 401")
def tokens(shop):
    token = shop.person()
    for headers in ({}, {"Authorization": "Bearer "}, {"Authorization": "Bearer made-up-token-1234567890"},
                    {"Authorization": f"Bearer {token[:-3]}"}, {"Authorization": token}):
        shop.call("GET", "/me", headers=headers).want(401)


@promise(3, "Logging out stops that token at once, and only that one")
def logout(shop):
    email = shop.signup()
    phone, laptop = shop.login(email), shop.login(email)
    true(phone != laptop, "Two logins must give two different tokens.")
    shop.call("POST", "/logout", who=phone).want(204)
    shop.call("GET", "/me", who=phone).want(401)
    shop.call("GET", "/me", who=laptop).want(200)


@promise(3, "Passwords are stored with a slow, salted hash")
def hashed(shop):
    people = [shop.signup() for _ in range(2)]   # both have the same password
    shop.stop()   # so that everything is written to the file
    data = b"".join(p.read_bytes() for p in shop.folder.glob("shop.db*"))
    true(shop.start(), "The shop did not start again.")
    true(PASSWORD.encode() not in data, "The password itself is in the database file.")
    for kind in ("md5", "sha1", "sha256", "sha512"):
        digest = hashlib.new(kind, PASSWORD.encode())
        true(digest.hexdigest().encode() not in data.lower() and digest.digest() not in data,
             f"The password is stored as plain {kind}. That is too fast to guess, and has no salt.")
    first, second = (person_row(shop, email) for email in people)
    for column in first or ():
        value = first[column]
        twins = isinstance(value, (str, bytes)) and len(value) >= 20 and value == (second or {}).get(column)
        true(not twins or re.match(r"\d{4}-\d\d-\d\d", str(value)),
             f"Two people with the same password have the same {column} in the database. Give each person a new random salt.")


def person_row(shop, email):
    """The row of the table that holds this email, whatever the table is called."""
    with contextlib.closing(sqlite3.connect(shop.folder / "shop.db")) as db:
        db.row_factory = sqlite3.Row
        for (table,) in db.execute("SELECT name FROM sqlite_master WHERE type = 'table'").fetchall():
            for row in db.execute('SELECT * FROM "{}"'.format(table.replace('"', '""'))):
                if email in tuple(row):
                    return dict(row)


# ---------------------------------------------------------------- Day 4

@promise(4, "A new basket is empty, and everything about baskets needs a login")
def empty_cart(shop):
    same("GET /cart", shop.cart(shop.person()), {"items": [], "total_paise": 0})
    path = f"/cart/items/{shop.product('Murukku')['id']}"
    shop.call("GET", "/cart").want(401)
    shop.call("PUT", path, {"quantity": 1}).want(401)
    shop.call("DELETE", path).want(401)


@promise(4, "PUT sets the quantity, and the totals are right")
def put_cart(shop):
    who, tea, snack = shop.person(), shop.product("Masala Tea Powder"), shop.product("Murukku")
    shop.put(who, tea, 5).want(200)
    shop.put(who, tea, 2).want(200)
    answer = shop.put(who, snack, 3).want(200).json()
    lines = [{"product_id": p["id"], "name": p["name"], "price_paise": p["price_paise"], "quantity": n,
              "line_paise": p["price_paise"] * n} for p, n in ((tea, 2), (snack, 3))]
    wanted = {"items": lines, "total_paise": 2 * tea["price_paise"] + 3 * snack["price_paise"]}
    same("The answer to PUT", answer, wanted)
    same("GET /cart", shop.cart(who), wanted)


@promise(4, "DELETE takes a product out, and a second DELETE does no harm")
def delete_cart(shop):
    who, tea, snack = shop.person(), shop.product("Green Tea"), shop.product("Murukku")
    shop.put(who, tea, 1).want(200)
    shop.put(who, snack, 1).want(200)
    for _ in range(2):
        shop.call("DELETE", f"/cart/items/{tea['id']}", who=who).want(204)
    same("Left in the basket", [i["name"] for i in shop.cart(who)["items"]], ["Murukku"])


@promise(4, "The quantity must be a whole number from 1")
def bad_quantity(shop):
    who, tea = shop.person(), shop.product("Green Tea")
    shop.put(who, tea, 2).want(200)
    for quantity in (0, -1, 1.5, "2", True, None):
        shop.put(who, tea, quantity).want(422)
    same("The quantity after six wrong tries", shop.cart(who)["items"][0]["quantity"], 2)


@promise(4, "An unknown product gets 404, and more than the stock gets 409")
def cart_limits(shop):
    who, kettle = shop.person(), shop.product("Copper Kettle")
    shop.put(who, {"id": GONE}, 1).want(404)
    shop.put(who, kettle, kettle["stock"] + 1).want(409)
    same("The basket", shop.cart(who)["items"], [])
    shop.put(who, kettle, kettle["stock"]).want(200)


@promise(4, "The price comes from the shelf, never from the customer")
def cart_price(shop):
    who, kettle = shop.person(), shop.product("Copper Kettle")
    shop.call("PUT", f"/cart/items/{kettle['id']}", {"quantity": 1, "price_paise": 1, "line_paise": 1}, who).want(200, 422)
    shop.put(who, kettle, 1).want(200)
    same("GET /cart, total_paise", shop.cart(who)["total_paise"], kettle["price_paise"])


@promise(4, "Everybody has their own basket, and it survives a restart")
def own_cart(shop):
    ravi, meena, tea = shop.person(), shop.person(), shop.product("Green Tea")
    shop.put(ravi, tea, 4).want(200)
    same("The other person's basket", shop.cart(meena)["items"], [])
    before = shop.cart(ravi)
    shop.restart()
    same("The basket after a restart", shop.cart(ravi), before)


# ---------------------------------------------------------------- Day 5

@promise(5, "POST /orders turns the basket into an order, takes the stock and empties the basket")
def checkout(shop):
    who, tea, snack = shop.person(), shop.product("Masala Tea Powder"), shop.product("Murukku")
    shop.put(who, tea, 2).want(200)
    cart = shop.put(who, snack, 3).want(200).json()
    order = shop.checkout(who).want(201)
    same("status", order.field("status"), "pending")
    same("items", order.field("items"), cart["items"])
    same("total_paise", order.field("total_paise"), cart["total_paise"])
    order.field("id"), order.field("created_at")
    same("Stock of the tea", shop.stock(tea), tea["stock"] - 2)
    same("Stock of the snack", shop.stock(snack), snack["stock"] - 3)
    same("The basket after checkout", shop.cart(who), {"items": [], "total_paise": 0})


@promise(5, "No login gets 401, no Idempotency-Key gets 422, an empty basket gets 409")
def bad_checkout(shop):
    who = shop.person()
    shop.checkout(None).want(401)
    shop.checkout(who).want(409)
    shop.put(who, shop.product("Green Tea"), 1).want(200)
    shop.call("POST", "/orders", who=who).want(422)


@promise(5, "The same key again gives the same order, and takes no more stock")
def same_key(shop):
    who, tea, key = shop.person(), shop.product("Lemon Tea Sachets"), secrets.token_hex(8)
    shop.put(who, tea, 2).want(200)
    first = shop.checkout(who, key).want(201).json()
    same("The second answer", shop.checkout(who, key).want(200).json(), first)
    shop.put(who, tea, 5).want(200)   # a new basket, but the old key
    same("The third answer", shop.checkout(who, key).want(200).json(), first)
    same("Stock", shop.stock(tea), tea["stock"] - 2)
    same("The new basket is still there", shop.cart(who)["items"][0]["quantity"], 5)


@promise(5, "Two people may use the same key and never see each other's order")
def key_per_person(shop):
    ravi, meena, key = shop.person(), shop.person(), secrets.token_hex(8)
    shop.put(ravi, shop.product("Peanut Chikki"), 1).want(200)
    shop.put(meena, shop.product("Butter Biscuit"), 1).want(200)
    shop.checkout(ravi, key).want(201)
    same("Meena's order", [i["name"] for i in shop.checkout(meena, key).want(201).field("items")], ["Butter Biscuit"])


@promise(5, "When one product is gone, nothing of the order happens")
def all_or_nothing(shop):
    ravi, meena = shop.person(), shop.person()
    before, last, behind = (shop.product(n) for n in ("Chicory Coffee Mix", "Garlic Pickle", "Clay Tea Cup"))
    for product in (before, last, behind):
        shop.put(ravi, product, 1).want(200)
    shop.order(meena, last)
    cart, key = shop.cart(ravi), secrets.token_hex(8)
    shop.checkout(ravi, key).want(409)
    for product in (before, behind):
        same(f"Stock of {product['name']}", shop.stock(product), product["stock"])
    same("Ravi's basket", shop.cart(ravi), cart)
    shop.call("DELETE", f"/cart/items/{last['id']}", who=ravi).want(204)
    shop.checkout(ravi, key).want(201)


@promise(5, "Eight people want the last one at the same second: one gets it")
def last_one(shop):
    for name in ("Cold Brew Bag", "Glass Jar_Large"):
        product, people = shop.product(name), [shop.person() for _ in range(8)]
        for who in people:
            shop.put(who, product, 1).want(200)
        codes = sorted(a.status for a in together([lambda w=who: shop.checkout(w) for who in people]))
        same("The eight answers", codes, [201] + [409] * 7)
        same("Stock", shop.stock(product), 0)


@promise(5, "Six fast clicks with one key make one order")
def double_click(shop):
    for name in ("Filter Coffee Powder", "Coconut Cookie", "Steel Tumbler"):
        who, product, key = shop.person(), shop.product(name), secrets.token_hex(8)
        shop.put(who, product, 2).want(200)
        answers = together([lambda: shop.checkout(who, key)] * 6)
        good = [a.want(200, 201, 409) for a in answers if a.status != 409]
        same("Number of different orders", len({str(a.field("id")) for a in good}), 1)
        same("Stock", shop.stock(product), product["stock"] - 2)


# ---------------------------------------------------------------- Day 6

@promise(6, "GET /orders shows my orders, the newest first")
def my_orders(shop):
    ravi, meena, tea = shop.person(), shop.person(), shop.product("Green Tea")
    same("GET /orders of a new person", shop.call("GET", "/orders", who=ravi).want(200).json(), {"items": [], "total": 0})
    first, second = shop.order(ravi, tea), shop.order(ravi, tea, 2)
    shop.order(meena, tea)
    same("GET /orders", shop.call("GET", "/orders", who=ravi).want(200).json(), {"items": [second, first], "total": 2})
    same("GET /orders/{id}", shop.read(ravi, first), first)


@promise(6, "Somebody else's order looks exactly like one that does not exist")
def private_orders(shop):
    ravi, meena = shop.person(), shop.person()
    order = shop.order(ravi, shop.product("Green Tea"))
    for method, end in (("GET", ""), ("POST", "/cancel")):
        shop.call(method, f"/orders/{order['id']}{end}").want(401)
        theirs = shop.call(method, f"/orders/{order['id']}{end}", who=meena).want(404)
        missing = shop.call(method, f"/orders/{GONE}{end}", who=meena).want(404)
        same("Both answers", theirs.json(), missing.json())
    same("The order's status", shop.read(ravi, order)["status"], "pending")


@promise(6, "Cancelling gives the stock back, once")
def cancel(shop):
    who, tea = shop.person(), shop.product("Nilgiri Black Tea")
    order = shop.order(who, tea, 3)
    same("The answer", shop.cancel(who, order).want(200).json(), {**order, "status": "cancelled"})
    same("Stock", shop.stock(tea), tea["stock"])
    shop.cancel(who, order).want(409)
    same("Stock after a second try", shop.stock(tea), tea["stock"])


@promise(6, "Six cancels at the same second still give the stock back once")
def cancel_race(shop):
    for name in ("Banana Chips", "Tea Strainer", "Lime Pickle"):
        who, product = shop.person(), shop.product(name)
        order = shop.order(who, product, 2)
        codes = sorted(a.status for a in together([lambda: shop.cancel(who, order)] * 6))
        same("The six answers", codes, [200] + [409] * 5)
        same("Stock", shop.stock(product), product["stock"])


# ---------------------------------------------------------------- Day 7

@promise(7, "A signed payment message with the right amount makes the order paid")
def paid(shop):
    who = shop.person()
    order, other = shop.order(who, shop.product("Green Tea")), shop.order(who, shop.product("Murukku"))
    shop.pay(order).want(200)
    same("The order", shop.read(who, order), {**order, "status": "paid"})
    same("Another order", shop.read(who, other)["status"], "pending")


@promise(7, "A wrong, missing or borrowed signature gets 401 and changes nothing")
def forged(shop):
    who = shop.person()
    order = shop.order(who, shop.product("Green Tea"))
    shop.pay(order, secret="guess").want(401)
    shop.pay(order, change=lambda body: body + b" ").want(401)
    body = json.dumps({"event_id": "e", "type": "payment.captured", "order_id": order["id"],
                       "amount_paise": order["total_paise"]}).encode()
    for headers in ({}, {"X-Shop-Signature": ""}, {"X-Shop-Signature": hashlib.sha256(body).hexdigest()}):
        shop.call("POST", "/payments/webhook", raw=body, headers=headers).want(401)
    same("The order's status", shop.read(who, order)["status"], "pending")


@promise(7, "The same message twice is fine, and a real message always gets 200")
def paid_twice(shop):
    who = shop.person()
    order = shop.order(who, shop.product("Green Tea"))
    for _ in range(2):
        shop.pay(order, event="evt-" + str(order["id"])).want(200)
    shop.pay({"id": GONE, "total_paise": 100}).want(200)
    same("The order's status", shop.read(who, order)["status"], "paid")


@promise(7, "A wrong amount or another kind of message does not pay the order")
def wrong_amount(shop):
    who = shop.person()
    order = shop.order(who, shop.product("Green Tea"))
    for change in ({"amount": order["total_paise"] - 1}, {"amount": 1}, {"amount": 0}, {"kind": "payment.failed"}):
        shop.pay(order, **change).want(200)
        same(f"The order's status after {change}", shop.read(who, order)["status"], "pending")


@promise(7, "A cancelled order stays cancelled, and a paid one cannot be cancelled")
def pay_and_cancel(shop):
    who, tea = shop.person(), shop.product("Cardamom Tea Powder")
    order = shop.order(who, tea)
    shop.cancel(who, order).want(200)
    shop.pay(order).want(200)
    same("A late payment for a cancelled order", shop.read(who, order)["status"], "cancelled")
    order = shop.order(who, tea)
    shop.pay(order).want(200)
    shop.cancel(who, order).want(409)
    same("Stock", shop.stock(tea), tea["stock"] - 1)


# ---------------------------------------------------------------- Day 8

@promise(8, "The shopkeeper from the environment can log in, also after a restart")
def shopkeeper(shop):
    for _ in range(2):
        who = shop.login(*ADMIN)
        me = shop.call("GET", "/me", who=who).want(200)
        same("GET /me", (me.field("email"), me.field("role")), (ADMIN[0], "admin"))
        shop.restart()


@promise(8, "Every /admin route answers 401 to strangers and 403 to customers")
def guarded(shop):
    who = shop.person()
    product = shop.product("Green Tea")
    order = shop.order(who, product)
    shop.pay(order).want(200)
    new = {"name": "Free tea", "category": "tea", "price_paise": 1, "stock": 1}
    for method, path, data in (("POST", "/admin/products", new), ("PATCH", f"/admin/products/{product['id']}", {"stock": 0}),
                               ("GET", "/admin/orders", None), ("POST", f"/admin/orders/{order['id']}/ship", None),
                               ("GET", "/admin/report", None)):
        shop.call(method, path, data).want(401)
        shop.call(method, path, data, who).want(403)
    same("The order's status", shop.read(who, order)["status"], "paid")
    same("Search for the product", names(find(shop, q="Free tea")), [])


@promise(8, "POST /admin/products adds a product that customers can find")
def add_product(shop):
    new = {"name": "Tulsi Tea " + secrets.token_hex(3), "category": "tea", "price_paise": 17500, "stock": 0}
    made = shop.call("POST", "/admin/products", new, shop.admin()).want(201).json()
    same("The new product", made, {"id": made.get("id"), **new})
    same("GET /products/{id}", shop.call("GET", f"/products/{made['id']}").want(200).json(), made)
    same("Search", names(find(shop, q=new["name"])), [new["name"]])


@promise(8, "Impossible products get 422")
def bad_product(shop):
    good = {"name": "Bad idea", "category": "tea", "price_paise": 100, "stock": 1}
    for change in ({"name": "   "}, {"price_paise": 0}, {"price_paise": -5}, {"price_paise": 99.5},
                   {"price_paise": "100"}, {"stock": -1}, {"category": ""}):
        shop.call("POST", "/admin/products", {**good, **change}, shop.admin()).want(422)
    product = shop.product("Green Tea")
    for change in ({"name": ""}, {"price_paise": 0}, {"stock": -1}, {"stock": None}):
        shop.call("PATCH", f"/admin/products/{product['id']}", change, shop.admin()).want(422)
    same("The product", shop.product("Green Tea"), product)
    same("Search", names(find(shop, q="Bad idea")), [])


@promise(8, "PATCH changes only what you send")
def patch(shop):
    path = f"/admin/products/{shop.product('Brass Coffee Filter')['id']}"
    before = shop.product("Brass Coffee Filter")
    for change in ({"price_paise": 90000}, {"stock": 0}, {"stock": 11, "category": "brass"}):
        before = {**before, **change}
        same("The answer", shop.call("PATCH", path, change, shop.admin()).want(200).json(), before)
    shop.call("PATCH", f"/admin/products/{GONE}", {"stock": 1}, shop.admin()).want(404)


@promise(8, "A new price changes baskets, and never an old order")
def price_history(shop):
    who, product = shop.person(), shop.product("Lime Pickle")
    order = shop.order(who, product, 2)
    shop.put(who, product, 1).want(200)
    shop.call("PATCH", f"/admin/products/{product['id']}", {"price_paise": 99900, "name": "Lime Pickle Gold"},
              shop.admin()).want(200)
    same("The old order", shop.read(who, order), order)
    same("The basket's total", shop.cart(who)["total_paise"], 99900)


@promise(8, "Only a paid order can be shipped, once, and then it cannot be cancelled")
def ship(shop):
    who = shop.person()
    order = shop.order(who, shop.product("Peanut Chikki"))
    shop.ship(order).want(409)
    shop.pay(order).want(200)
    same("The answer", shop.ship(order).want(200).json(), {**order, "status": "shipped"})
    shop.ship(order).want(409)
    shop.cancel(who, order).want(409)
    shop.ship({"id": GONE}).want(404)


@promise(8, "GET /admin/orders shows everybody's orders, and ?status= picks some")
def all_orders(shop):
    ravi, meena, product = shop.person(), shop.person(), shop.product("Peanut Chikki")
    first, second = shop.order(ravi, product), shop.order(meena, product)
    shop.pay(second).want(200)
    paid_order = {**second, "status": "paid"}
    every = shop.call("GET", "/admin/orders", who=shop.admin()).want(200)
    same("The two newest orders", every.field("items")[:2], [paid_order, first])
    same("total", every.field("total"), len(every.field("items")))
    some = shop.call("GET", "/admin/orders?status=paid", who=shop.admin()).want(200).field("items")
    true(paid_order in some and all(o["status"] == "paid" for o in some), "?status=paid must show all paid orders and no others.")
    shop.call("GET", "/admin/orders?status=lost", who=shop.admin()).want(422)


@promise(8, "The report counts money that really came in: paid and shipped orders")
def report(shop):
    who = shop.person()
    shop.order(who, shop.product("Clay Tea Cup"), 40)                # never paid
    gone = shop.order(who, shop.product("Masala Tea Powder"), 5)
    shop.cancel(who, gone).want(200)
    for name, n in (("Butter Biscuit", 30), ("Coconut Cookie", 20), ("Lemon Tea Sachets", 20)):
        order = shop.order(who, shop.product(name), n)
        shop.pay(order).want(200)
        if n == 30:
            shop.ship(order).want(200)
    orders = shop.call("GET", "/admin/orders", who=shop.admin()).want(200).field("items")
    good = [o for o in orders if o["status"] in ("paid", "shipped")]
    sold = {}
    for item in (i for o in good for i in o["items"]):
        sold[item["product_id"]] = sold.get(item["product_id"], 0) + item["quantity"]
    shelf_names = {p["id"]: p["name"] for p in shop.call("GET", "/products").field("items")}
    order = list(shelf_names)
    top = sorted(sold.items(), key=lambda x: (-x[1], order.index(x[0])))[:3]
    same("GET /admin/report", shop.call("GET", "/admin/report", who=shop.admin()).want(200).json(), {
        "orders": len(good), "revenue_paise": sum(o["total_paise"] for o in good),
        "top_products": [{"product_id": i, "name": shelf_names[i], "quantity": n} for i, n in top]})


# ---------------------------------------------------------------- Day 9

class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.tags, self.title, self.fields, self.labels, self.open = [], "", [], set(), []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = {k: v or "" for k, v in attrs}
        self.tags.append((tag, attrs))
        if tag in ("label", "title"):
            self.open.append(tag)
        if tag == "label" and "for" in attrs:
            self.labels.add(attrs["for"])
        if tag in ("input", "select", "textarea") and attrs.get("type") not in ("hidden", "submit", "button", "reset", "image"):
            self.fields.append((attrs, "label" in self.open))

    def handle_endtag(self, tag):
        if tag in self.open:
            self.open.remove(tag)

    def handle_data(self, data):
        if "title" in self.open:
            self.title += data

    def all(self, tag):
        return [attrs for name, attrs in self.tags if name == tag]


def front(shop):
    answer = shop.call("GET", "/").want(200)
    true("text/html" in answer.headers.get("Content-Type", ""), "GET / must answer with an HTML page.")
    return Page(answer.text()), answer.text()


def assets(shop, page):
    links = [a["src"] for t in ("script", "img") for a in page.all(t) if a.get("src")]
    links += [a["href"] for a in page.all("link") if a.get("href")]
    here = [urllib.parse.urljoin("/", link) for link in links if not re.match(r"(?:[a-z]+:|//)", link)]
    return {path: shop.call("GET", path).want(200) for path in here}


@promise(9, "GET / is a real page: title, language, one main heading, and it fits a phone")
def basics(shop):
    page, _ = front(shop)
    true(page.title.strip(), "The page has no <title>.")
    true(page.all("html") and page.all("html")[0].get("lang"), 'The <html> tag needs lang="en" (or your language).')
    same("Number of <h1>", len(page.all("h1")), 1)
    true(any(m.get("name") == "viewport" for m in page.all("meta")), 'The page needs <meta name="viewport" ...> for phones.')


@promise(9, "Every field has a label, and every picture has an alt text")
def labels(shop):
    page, _ = front(shop)
    true(page.fields, "There is no field to search in.")
    for attrs, inside in page.fields:
        ok = inside or attrs.get("id") in page.labels or attrs.get("aria-label") or attrs.get("aria-labelledby")
        true(ok, f"This field has no label: {attrs}")
    for img in page.all("img"):
        true("alt" in img, f"This picture has no alt text: {img.get('src')}")


@promise(9, "All its scripts, styles and pictures load, and the page uses your products")
def loads(shop):
    page, text = front(shop)
    everything = text + "".join(a.text() for a in assets(shop, page).values())
    true("/products" in everything or "Masala Tea Powder" in everything, "The page shows no products from your shop.")


@promise(9, "No secret travels to the browser")
def no_secret(shop):
    page, text = front(shop)
    everything = text + "".join(a.text() for a in assets(shop, page).values())
    for secret in (PAY_SECRET, ADMIN[1]):
        true(secret not in everything, "A secret from the environment is in the page or its files.")


# ---------------------------------------------------------------- Day 10

def git(*args):
    try:
        done = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, timeout=30)
    except FileNotFoundError:
        raise Broken("Git is not installed, or this terminal cannot find it.") from None
    true(done.returncode == 0, f"git {args[0]}: {done.stderr.decode('utf-8', 'replace').strip()}")
    return done.stdout.decode("utf-8", "replace")


def env_values(name):
    path = ROOT / name
    lines = path.read_text("utf-8", "replace").splitlines() if path.exists() else []
    pairs = (line.split("=", 1) for line in lines if "=" in line and not line.lstrip().startswith("#"))
    return {key.strip(): value.strip().strip("'\"") for key, value in pairs}


@promise(10, "Your own tests pass, at least ten of them")
def own_tests(shop):
    try:
        done = subprocess.run(program(TESTS), cwd=ROOT, env={**os.environ, "NO_COLOR": "1"}, capture_output=True, timeout=300)
    except subprocess.TimeoutExpired:
        raise Broken(f"{TESTS} did not finish in 5 minutes.") from None
    text = done.stdout.decode("utf-8", "replace")
    true(done.returncode == 0, f"{TESTS} failed:\n" + "\n".join(text.splitlines()[-8:]))
    count = max((int(next(filter(None, found.groups()))) for found in re.finditer(PASSED, text)), default=0)
    true(count >= 10, f"Only {count} tests passed. Write at least 10.")


@promise(10, "Without SHOP_PAY_SECRET the shop refuses to start")
def refuses(shop):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        other = Shop.__new__(Shop)
        other.folder, other.changes, other.process = Path(folder), {"SHOP_PAY_SECRET": ""}, None
        other.log = other.folder / "server.log"
        try:
            true(not other.start(wait=10), "The shop opened with an empty SHOP_PAY_SECRET. Then anybody can sign a payment.")
        finally:
            other.stop()


@promise(10, "Every answer has its own X-Request-ID, also a 404")
def request_ids(shop):
    ids = [shop.call("GET", path).headers.get("X-Request-ID") for path in ("/health", "/health", "/products", f"/products/{GONE}")]
    true(all(ids), "An answer has no X-Request-ID header.")
    same("Different IDs", len(set(ids)), len(ids))


@promise(10, "Git has at least 10 commits, and no secrets or databases")
def history(shop):
    count = int(git("rev-list", "--count", "HEAD"))
    true(count >= 10, f"There are {count} commits. One for each day is the least.")
    files = git("ls-files", "-z").split("\0")
    bad = [f for f in files if Path(f).name == ".env" or re.search(r"\.(db|sqlite3?)(-\w+)?$", f) or f.startswith((".venv/", "venv/", "node_modules/"))]
    true(not bad, f"These files must not be in Git: {', '.join(bad[:5])}")
    real, example = env_values(".env"), env_values(".env.example")
    true(real, "There is no .env file. Copy .env.example and change the values.")
    for name in ("SHOP_ADMIN_PASSWORD", "SHOP_PAY_SECRET"):
        value = real.get(name, "")
        true(value and value != example.get(name), f"Choose your own {name} in .env.")
        for file in filter(None, files):
            path = ROOT / file
            true(not path.is_file() or value.encode() not in path.read_bytes(), f"The value of {name} is inside {file}, which is in Git.")


@promise(10, "README.md tells a stranger how to run and test the shop")
def readme(shop):
    path = ROOT / "README.md"
    true(path.exists(), "README.md is missing.")
    text = path.read_text("utf-8", "replace")
    true(len(text.split()) >= 80, "README.md is very short.")
    for word in README_WORDS:
        true(word in text, f"README.md does not mention {word}.")


@promise(10, "There is a Dockerfile, and it leaves .env outside")
def dockerfile(shop):
    path = ROOT / "Dockerfile"
    true(path.exists(), "Dockerfile is missing.")
    text = path.read_text("utf-8", "replace")
    true(re.search(r"^FROM ", text, re.M) and re.search(r"^(CMD|ENTRYPOINT)\b", text, re.M), "The Dockerfile needs FROM and CMD.")
    ignore = ROOT / ".dockerignore"
    ignored = ignore.exists() and re.search(r"^/?(\*\*/)?\.env\*?$", ignore.read_text("utf-8", "replace"), re.M)
    true(ignored, "Put .env in a file named .dockerignore, so that the image never holds your secrets.")


# ---------------------------------------------------------------- Running

def run_day(day):
    print(f"\nDay {day} - {DAYS[day]}")
    failed = 0
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        shop = Shop(folder)
        try:
            if shop.process.poll() is not None or not shop_answers(shop):
                print("  FAIL  Your shop does not start, or GET /health does not answer 200.")
                print(indent(shop.last_lines() or "It printed nothing."))
                return 1
            for number, text, function in checks:
                if number != day:
                    continue
                try:
                    function(shop)
                except Broken as error:
                    message = str(error)
                except (KeyError, IndexError, TypeError, AttributeError) as error:
                    message = f"An answer does not have the shape that the contract asks for ({type(error).__name__}: {error})"
                else:
                    print(f"  PASS  {text}")
                    continue
                failed += 1
                print(f"  FAIL  {text}")
                print(indent(message))
                if "got 500" in message:
                    print(indent("The last lines of your shop:\n" + shop.last_lines()))
                if shop.process.poll() is not None and not shop.start():
                    print(indent("Your shop stopped and does not start again:\n" + shop.last_lines()))
                    return failed
        finally:
            shop.stop()
    return failed


def shop_answers(shop):
    try:
        return shop.call("GET", "/health").status == 200
    except Broken:
        return False


def indent(text):
    return "\n".join("        " + line for line in text.splitlines())


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(errors="replace")   # old Windows terminals cannot print every letter
    args = [a for a in sys.argv[1:] if a != "--only"]
    if len(args) > 1 or (args and args[0] not in map(str, DAYS)):
        sys.exit(__doc__)
    last = int(args[0]) if args else 10
    if hashlib.sha256(json.dumps(shelf(), sort_keys=True).encode()).hexdigest() != PRODUCTS_SHA:
        sys.exit("products.json was changed. Take it from the ZIP again: the checks need these products.")
    days = [last] if "--only" in sys.argv else range(1, last + 1)
    for day in days:
        failed = run_day(day)
        if failed:
            sys.exit(f"\nDay {day}: {failed} promise{'s' if failed > 1 else ''} not kept yet. Fix the first one, then run this again.")
    if last == 10 and len(days) == 10:
        print(f"\nAll 10 days and all {len(checks)} promises. You built a shop. Ivlothaan!")
    else:
        print(f"\nDay {last} is done. Commit it: git add . && git commit -m \"Day {last}\"")


if __name__ == "__main__":
    main()
