# Node.js: Shop in 10 Days

## Day 1 — Open the Shop

> [!story]
> Kavi's tea kadai is full every evening. People from other streets ask on the phone: "Do you still have ginger tea powder? Can you keep one for me?" Kavi says: "I need an online shop. You know Node.js now. Can you build it?"

Yes, you can. In ten days you build a real shop on **your own PC**: products, accounts, a basket, orders, payments, and a page that people can click.

This time nobody shows you the code. You get the **contract** (what each request must answer), questions to think about, and three hints per day. A checker on your PC tells you which promises your shop already keeps.

| Day | You build | From the lessons |
|---|---|---|
| 1 | Products in a database | Express, SQLite |
| 2 | Search, sort, pages | SQL, query parameters |
| 3 | Accounts and login | hashing, tokens |
| 4 | The basket | joins, validation |
| 5 | Checkout | transactions, idempotency |
| 6 | My orders, cancel | permissions, status |
| 7 | Payments | webhooks, signatures |
| 8 | The shopkeeper's side | roles, reports |
| 9 | The shop page | HTML, fetch |
| 10 | Tests, Docker, README | shipping |

Plan about 4 hours for a day. A day may also take a whole weekend. That is fine.

#### Set up your folder

1. Download the [starter kit (ZIP)](./shop/shop-node.zip) and unpack it. Open the folder `kavi-shop` in your editor.
2. You need Node.js 24 or newer, and Git. Type `node -v` to see your version.
3. The checker is written in Python, because it plays a stranger who knows nothing about your code. Install Python 3.12 or newer from [python.org](https://www.python.org/downloads/). You don't have to write any Python.
4. Open a terminal in the folder.

On Windows (Command Prompt):

```text
npm install
copy .env.example .env
git init
```

On macOS or Linux:

```text
npm install
cp .env.example .env
git init
```

Make a file `.gitignore` before your first commit. Which files should never go into Git? `.env` and `node_modules` are two of them.
Start with an empty `app.js`. The checker starts your shop with `node app.js`, and the port is in the variable `PORT`. While you work, keep your shop running with this command:

```text
npm run dev
```

It restarts the shop each time you save a file. Without a `PORT`, use 8000.

#### Today's job

First fill in `PLAN.md`: four questions, one or two sentences each. Then put the 24 products of `products.json` into a database, and show them.

| Request | Answer |
|---|---|
| `GET /health` | 200 and `{"status": "ok"}` |
| `GET /products` | 200, all products in the order of the file, and how many there are |
| `GET /products/1` | 200 and one product |
| `GET /products/99999999` | 404 and `{"detail": "..."}` with your own text |

`GET /products` looks like this:

```json
{
  "items": [
    {"id": 1, "name": "Masala Tea Powder", "category": "tea", "price_paise": 18000, "stock": 40}
  ],
  "total": 24
}
```

- Money is always a whole number of **paise**. 18000 is ₹180.
- The database is one SQLite file. Its path comes from the environment variable `SHOP_DB`.
- The products go in on the first start only. After a restart there are still 24.
- Every error in this shop is JSON with a `detail`.

#### Think before you type

- How does your program know that this is the first start?
- Which part of your code will open the database, and who closes it again?

#### Hint 1 — Where to look

[Lab 7.2](#lab/node/7/7.2) opens an SQLite file, and [Lab 5.1](#lab/node/5/5.1) makes the first routes. Settings from the environment are in [Lab 1.5](#lab/node/1/1.5).

#### Hint 2 — The first start

Create the table with `CREATE TABLE IF NOT EXISTS`. Then ask the table if it has any row. Load the JSON file only when it has none.

#### Hint 3 — The shape

1. A function that opens the database at `SHOP_DB` and prepares it: table, then products.
2. A function `createApp` that gets the database and returns the Express app. It does not listen yet. On Day 10 your tests will thank you.
3. Three small routes that only read, and one error handler at the very end that answers with a `detail`.

---

#### Prove it

```text
python check.py 1
```

The checker starts your shop by itself, with an empty database of its own. Your `shop.db` stays as it is. When every line says PASS, save the day:

```text
git add .
git commit -m "Day 1"
```

> [!tip]
> Stuck for 30 minutes? Say aloud what you expected and what you see instead. Then open one hint, not all three.

## Day 2 — Find Things

> [!story]
> "I have 24 products today," says Kavi. "At Deepavali I will have 400. Nobody scrolls through 400 products to find ginger tea."

#### Today's job

`GET /products` learns to search, sort and cut pages. The names go into the address:

| Part of the address | What it does |
|---|---|
| `?q=pickle` | products with this text **anywhere** in the name, in small or capital letters |
| `?category=tea` | only this category |
| `?sort=price` | cheapest first. Also `-price` (dearest first) and `name` |
| `?limit=10` | at most 10 products, from 1 to 100. Without it: 50 |
| `?offset=20` | skip the first 20. Without it: 0 |

- All of them work together: `/products?category=tea&q=ginger&sort=price&limit=5`
- `total` counts **everything found**, not only this page. The shop page needs it to write "Page 2 of 7".
- Two products with the same price stay in the order of the shelf, in both directions.
- A wrong `limit`, `offset` or `sort` gets 422. An unknown category is not an error. It just finds nothing.

#### Think before you type

- Kavi sells a "100% Ragi Biscuit". What does your search do with `%`?
- A customer types `' OR 1=1 --`. What does your database see?
- You can use a `?` for a value in SQL. Can you use it for the name of a column in `ORDER BY`? Try it.

#### Hint 1 — Where to look

[Lab 11.1](#lab/sql/11/11.1) is about text that wants to be SQL. [Lab 7.4](#lab/node/7/7.4) is about pages. In a web address, `%` is written as `%25`.

#### Hint 2 — The percent sign

`LIKE` gives `%` and `_` a special meaning. Either you escape them, or you use a function that only looks for text. SQLite has one: `instr`.

#### Hint 3 — The shape

1. Build the `WHERE` part and its list of values step by step. Every value goes in with a `?`.
2. Use the same `WHERE` twice: once to count, once for the page.
3. For the sort, a small object from the allowed words to your own `ORDER BY` text. Nothing that a customer typed ever goes into the SQL.
4. Everything in `req.query` is text. `Number("")` is 0 and `Number("10abc")` is `NaN`. Which texts do you accept as a number?

---

#### Prove it

```text
python check.py 2
```

This also runs Day 1 again. A shop that finds ginger tea but forgets the tumbler is not better. Working on one stubborn promise? `python check.py 2 --only` is faster.

## Day 3 — Who Are You?

> [!story]
> Ravi wants to order. Meena wants to order. To the server, both are just "somebody". Before there can be a basket, the shop must know who is asking.

#### Today's job

| Request | Answer |
|---|---|
| `POST /signup` with `{"email": "...", "password": "..."}` | 201 and `{"id": 7, "email": "..."}` |
| `POST /login` with the same two fields | 200 and `{"token": "..."}` |
| `GET /me` | 200 and `{"id": 7, "email": "...", "role": "customer"}` |
| `POST /logout` | 204, and this token is dead from now on |

After the login, the customer sends the token with every request, in this header:

```text
Authorization: Bearer THE_TOKEN
```

- `Ravi@Mail.example` and ` ravi@mail.example ` are the same person. A second account for one email gets 409.
- A password has at least 8 characters. A bad email or a short password gets 422.
- A wrong password and an unknown email get **exactly the same** 401.
- No token, a made-up token or a dead token: 401.
- Ravi is logged in on his phone and on his laptop. When he logs out on the phone, the laptop stays logged in.
- Nobody becomes the shopkeeper by sending `"role": "admin"`.

#### Think before you type

- One night somebody steals your `shop.db`. What can they read in it?
- Why must a wrong password and an unknown email look the same? Who would like to know the difference?
- "This token is dead from now on." Can a token do that when the server remembers nothing about it?

#### Hint 1 — Where to look

[Lab 8.1](#lab/node/8/8.1) is about passwords and [Lab 8.2](#lab/node/8/8.2) is about sessions and tokens.

#### Hint 2 — Two choices

For the password, use a hash that is **slow** and has a new **salt** for each person. `scrypt` comes with `node:crypto`. For the token, long random text from `randomBytes` and a table of the living tokens is the simplest way that can log out.

#### Hint 3 — The shape

1. Two tables: people, and tokens with the person they belong to.
2. A `UNIQUE` email in the table, and the email cleaned **before** you save it or look for it.
3. One middleware, `needUser`. It reads the header and fills `req.user`, or answers 401. From tomorrow, every route that needs a login uses it.
4. `scrypt` waits for its turn, `scryptSync` stops the whole shop. Which one belongs into a route?

---

#### Prove it

```text
python check.py 3
```

> [!try]
> Open your `shop.db` in a viewer, or print the table of people. Would you be happy if a stranger saw this?

## Day 4 — The Basket

> [!story]
> Ravi puts two packets of masala tea into his basket on the bus. At home he opens his laptop. The basket is still there, with two packets in it.

#### Today's job

| Request | Answer |
|---|---|
| `GET /cart` | 200 and the basket |
| `PUT /cart/items/1` with `{"quantity": 2}` | 200 and the whole basket |
| `DELETE /cart/items/1` | 204, also when it was not in the basket |

A basket looks like this. The products are in the order of the shelf:

```json
{
  "items": [
    {"product_id": 1, "name": "Masala Tea Powder", "price_paise": 18000, "quantity": 2, "line_paise": 36000}
  ],
  "total_paise": 36000
}
```

- All three need a login. Without one: 401.
- `PUT` **sets** the quantity. Two times `{"quantity": 2}` is 2, not 4.
- The quantity is a whole number from 1. All of these get 422: `0`, `-1`, `1.5`, `"2"`, `true`, `null`.
- An unknown product gets 404. More than the shop has in stock gets 409.
- Everybody sees only their own basket. It survives a restart.
- The price always comes from your database.

#### Think before you type

- Which columns does a basket table need? Is the price one of them?
- What makes sure that one product is only once in one basket?
- `Number(true)` is 1, and `Number("2")` is 2. What does your check do with `{"quantity": true}`?

#### Hint 1 — Where to look

[Lab 4.1](#lab/sql/4/4.1) puts two tables together. [Lab 6.1](#lab/node/6/6.1) checks the data that comes in.

#### Hint 2 — What to store

Store only who, which product, and how many. Name and price come from the products table each time somebody looks. If you save the price too, you have two prices, and one day they are different.

#### Hint 3 — The shape

1. A table whose primary key is the pair (person, product).
2. One function that reads a basket with a `JOIN` and adds it up. `GET` and `PUT` both use it. Tomorrow the checkout uses it too.
3. SQLite can "insert, or change it if it is there": look for `ON CONFLICT` in [Lab 10.3](#lab/sql/10/10.3).
4. `Number.isInteger` looks at the value as it is. It does not turn text into a number first.

---

#### Prove it

```text
python check.py 4
```

## Day 5 — Checkout

> [!story]
> One jar of garlic pickle is left. Ravi and Meena both press "Buy" at 18:04:07. Ravi's phone is slow, so he presses again. And again. How many jars does Kavi sell?

This is the hardest day, and the most important one. Take your time.

#### Today's job

| Request | Answer |
|---|---|
| `POST /orders` with the header `Idempotency-Key: any-text` | 201 and the new order |
| The same key from the same person again | 200 and **the same** order |

```json
{
  "id": 1,
  "status": "pending",
  "items": [
    {"product_id": 1, "name": "Masala Tea Powder", "price_paise": 18000, "quantity": 2, "line_paise": 36000}
  ],
  "total_paise": 36000,
  "created_at": "2027-01-05T18:04:07Z"
}
```

- A new order takes the stock from the shelf and empties the basket.
- **All or nothing.** If one product is gone, the answer is 409. Then no stock moves, no order exists, and the basket stays as it was.
- Eight people want the last jar at the same second. One gets 201 and seven get 409. The stock is 0, never -1.
- Six fast clicks with one key make **one** order.
- Two people may use the same key by accident. They never see each other's order.
- A key whose order failed may be used again.
- No key: 422. An empty basket: 409.

#### Think before you type

- You read "stock is 1". Then you write "stock is 0". What can happen between these two lines, if there is an `await` in the middle?
- Draw two columns, Ravi and Meena. Write their steps under each other, and mix them in the worst order you can find.
- An order must look the same in five years. Which numbers do you copy into it?

#### Hint 1 — Where to look

[Lab 10.2](#lab/sql/10/10.2) has transactions, [Lab 7.6](#lab/node/7/7.6) sells the last cup, and [Lab 10.4](#lab/sql/10/10.4) shows two people at once.

#### Hint 2 — Ask and take in one step

Do not ask first and take later. One `UPDATE` can do both: take the stock **where** there is enough. Then look at how many rows changed. In `node:sqlite`, `run()` tells you in `changes`. Zero rows means that somebody was faster.

#### Hint 3 — The shape

1. One helper `write(db, work)`: `BEGIN IMMEDIATE`, do the work, `COMMIT`. When the work throws an error: `ROLLBACK`, then throw it again.
2. The work has **no** `await` in it. Your shop has one database connection. With an `await`, a second order could slip into the transaction of the first.
3. Inside it: look for the key. Read the basket. Write the order. Take each product. Empty the basket.
4. Any problem on the way: throw an error that becomes a 409.
5. The pair (person, key) is `UNIQUE` in the orders table.

---

#### Prove it

```text
python check.py 5
```

> [!mistake]
> It passes once and fails the next time? That is not bad luck. It is a race that you sometimes win. Go back to your two columns.

## Day 6 — My Orders

> [!story]
> Meena opens her order. The address ends with `/orders/41`. She is curious, so she types `/orders/40`. What does she see?

#### Today's job

| Request | Answer |
|---|---|
| `GET /orders` | 200 and `{"items": [...], "total": 2}`, my orders, the newest first |
| `GET /orders/41` | 200 and one order, in the same shape as at the checkout |
| `POST /orders/41/cancel` | 200 and the order, now with the status `cancelled` |

- Somebody else's order gets 404, with the same text as an order that does not exist. This is also true for cancelling.
- Cancelling puts the stock back on the shelf.
- Only a `pending` order can be cancelled. For any other status: 409.
- Six cancels at the same second put the stock back **once**.

#### Think before you type

- Why 404 and not 403 for somebody else's order? What does a 403 tell Meena?
- Where do you check that the order is mine? Will you still remember it in the next route that you write?

#### Hint 1 — Where to look

[Lab 8.4](#lab/node/8/8.4) asks "may this person do that?".

#### Hint 2 — The race again

It is the same trick as yesterday. Change the status **where** it is still `pending`, and look at how many rows changed. Only the one who changed it puts the stock back.

#### Hint 3 — The shape

1. One function that finds "my order or 404". It searches for the order and the person together.
2. One function that moves an order from one status to the next, and says if it worked. You need it again on Day 7 and Day 8.
3. The cancel is one transaction: move the status, then give back each product.

---

#### Prove it

```text
python check.py 6
```

## Day 7 — Getting Paid

> [!story]
> Ravi pays by UPI. Then his battery dies. The money is on its way, but his phone cannot tell you anything. The payment company can.

No real money moves in this project. The file `pay.js` plays the payment company. It sends your shop the same kind of signed message that a real one sends.

#### Today's job

| Request | Answer |
|---|---|
| `POST /payments/webhook` with a good signature | 200 and `{"ok": true}` |
| The same with a wrong or missing signature | 401, and nothing changes |

The message is JSON:

```json
{"event_id": "evt-1", "type": "payment.captured", "order_id": 1, "amount_paise": 36000}
```

The signature is in the header `X-Shop-Signature`. It is the HMAC-SHA256 of the **raw body**, as hex text, made with the secret in `SHOP_PAY_SECRET`.

- A `pending` order with exactly this amount becomes `paid`.
- The same `event_id` may come twice. The second one gets 200 and does nothing.
- A wrong amount, an unknown order or another `type`: 200, and the order stays as it is. The message is real, and sending it again would not help. Write a line in your log, so that a person can look at it.
- A cancelled order stays cancelled, even if the money comes late.
- A paid order cannot be cancelled any more: 409.

#### Think before you type

- Anybody on the internet can send a POST to your webhook. How do you know who it is?
- Why must you check the raw bytes, before you turn them into JSON?
- The order was cancelled, and then the money came. What should Kavi do?

#### Hint 1 — Where to look

[Lab 8.3](#lab/node/8/8.3) signs something and checks it. [Lab 5.4](#lab/node/5/5.4) shows why the order of middleware matters.

#### Hint 2 — The order of the steps

Signature first. Only then read the JSON. Only then open the transaction. Compare the signatures with `timingSafeEqual`, not with `===`. It throws an error when the two are not equally long, so look at the length first.

#### Hint 3 — The shape

1. `express.json()` eats the raw bytes. Give the webhook its own `express.raw({ type: () => true })`, and register it **before** `express.json()`. Then `req.body` is a `Buffer`.
2. A table of the event IDs that you have seen. An insert that changes no row means "seen before". Look for `INSERT OR IGNORE`.
3. Saving the event and moving the order from `pending` to `paid` happen in one transaction.

---

#### Prove it

```text
python check.py 7
```

Then play it for real. Make an order in your running shop, and pay it from a second terminal. The numbers are the order and the amount in paise:

```text
node --env-file=.env pay.js 1 36000
```

## Day 8 — The Shopkeeper's Side

> [!story]
> "The price of ginger went up," says Kavi. "And how much did I sell this week?" Until now, only you can answer, by looking into the database. Today Kavi can do it alone.

#### Today's job

When the shop starts, it makes sure that the shopkeeper's account exists. Email and password come from `SHOP_ADMIN_EMAIL` and `SHOP_ADMIN_PASSWORD`. Kavi uses the same `/login` as everybody, but `/me` says `"role": "admin"`.

| Request | Answer |
|---|---|
| `POST /admin/products` with name, category, price_paise, stock | 201 and the new product |
| `PATCH /admin/products/2` with the fields to change | 200 and the product |
| `GET /admin/orders` | 200, everybody's orders, the newest first |
| `GET /admin/orders?status=paid` | only these. An unknown status gets 422 |
| `POST /admin/orders/1/ship` | 200, and the order goes from `paid` to `shipped` |
| `GET /admin/report` | 200 and the numbers below |

```json
{
  "orders": 2,
  "revenue_paise": 54000,
  "top_products": [{"product_id": 12, "name": "Murukku", "quantity": 5}]
}
```

- Every `/admin` route: 401 without a login, 403 for a customer.
- A price is a whole number from 1, and stock is a whole number from 0. A name or category of only spaces gets 422.
- `PATCH` changes only what was sent. `{"stock": 0}` sets the stock to 0 and touches nothing else. `{"stock": null}` gets 422.
- A new price changes the baskets. **Old orders never change**, not the price and not the name.
- Only a `paid` order can be shipped. Anything else gets 409.
- The report counts orders that are `paid` or `shipped`. It shows at most three top products, the most sold first. When two are equal, the one with the smaller ID comes first.

#### Think before you type

- You will add a sixth admin route next month. What makes sure that it is guarded too?
- In JavaScript, `0` and `undefined` are both "falsy". What does `if (body.stock)` do with `{"stock": 0}`?
- Kavi changes the password in `.env` and restarts. Which password works now?

#### Hint 1 — Where to look

[Lab 5.5](#lab/node/5/5.5) has routers, [Lab 8.4](#lab/node/8/8.4) has roles, and [Lab 5.2](#lab/sql/5/5.2) helps with the report.

#### Hint 2 — One guard

A router can have its own middleware: `router.use(needUser, needShopkeeper)` on the first line. Then the guard stands at the door of the whole room, not in front of each chair.

#### Hint 3 — The shape

1. A second middleware after `needUser`: is the role `admin`? If not, 403.
2. For the `PATCH`, ask if a field was sent, not if it is truthy: `Object.hasOwn(req.body, 'stock')`. Go through your **own** list of fields. A column name from the request never goes into the SQL.
3. The report is two queries: one for count and sum, one with `GROUP BY` and `LIMIT 3`.

---

#### Prove it

```text
python check.py 8
```

If "never an old order" fails, the mistake is in Day 5. That is normal. Real bugs are often older than the day you find them.

## Day 9 — The Shop Page

> [!story]
> You show Kavi the shop. JSON in a dark window. Kavi looks at it for a long time and says: "Very nice. Where do my customers click?"

#### Today's job

`GET /` answers with a page. A customer can do all of this on it, on a phone too:

1. See the products, search and sort them
2. Sign up, log in and log out
3. Put things into the basket, change the quantity, take them out
4. Place the order and see "Thank you"
5. See their orders and cancel one

One HTML file, one CSS file and one JavaScript file are enough. If you know React from the frontend path, use it. It does not have to be beautiful. It has to be clear.

- The page has a title, a language, one `h1`, and it fits a phone.
- Every field has a label. Every picture has an alt text.
- No secret from `.env` ever reaches the browser.

#### Think before you type

- The answer to "Place the order" gets lost in a tunnel. The customer presses again. Which key does your page send?
- The basket says "2 packets", but the shop has only 1 left now. What does the customer read on the page?
- Where does the page keep the token, and what happens after a reload?

#### Hint 1 — Where to look

[Lab 4.4](#lab/node/4/4.4) shows what the server does with a body, and [Lab 6.3](#lab/node/6/6.3) makes the messages that your page can show. `express.static` sends the files of a folder.

#### Hint 2 — One helper

Write one function `call(method, path, body)`. It adds the token, sends the request, and turns an error into one sentence for the customer. Everything else on the page uses it.

#### Hint 3 — The key

Make a new key for a new order. Keep it when no answer came, and forget it when the server has answered. Use `textContent` for names from the database, never `innerHTML`.

---

#### Prove it

```text
python check.py 9
```

The checker cannot click. So you click, with this list:

- Buy two products from sign-up to "Thank you". Then reload. Is the order still there?
- Set the quantity to 0, and to 5000. Do you get a clear message?
- Write a small Node script with `fetch` that logs in as Kavi and adds a product with the name `<img src=x onerror=alert(1)>`. The page must show this text. If a window pops up, a stranger's code runs in your shop.
- Stop the server and press a button. Does the page say something helpful?
- Use only the keyboard, with Tab and Enter. Can you still buy?
- Make the window as narrow as a phone. Can you read everything?

## Day 10 — Ship It

> [!story]
> "It works on my PC" is not a shop. Kavi's cousin Mani also knows Node.js. He should be able to run your shop, test it and repair it, without calling you.

#### Today's job

1. **Your own tests.** At least 10, started by `npm test`, and with a database that is only for the tests. Test what would cost Kavi money or trust: the last jar, the double click, somebody else's order.
2. **No secret, no shop.** When `SHOP_PAY_SECRET` is empty, the shop refuses to start and says why.
3. **A number for every answer.** Each response has the header `X-Request-ID` with its own value, and the log shows the same value. When a customer has a problem, you can find it.
4. **README.md for a stranger.** What it is, how to install it (`npm install`, `.env`), how to run it, how to test it with `npm test`.
5. **A Dockerfile.** `.env` stays outside of the image, with the help of `.dockerignore`.
6. **A clean Git history.** At least 10 commits. No `.env`, no `node_modules` and no database in it. Your secrets are your own, not the ones from `.env.example`.

#### Think before you type

- Break your checkout on purpose. Does one of your tests fail? If not, what did it test?
- What would Mani ask you after five minutes? Write the answer into the README.

#### Hint 1 — Where to look

[Lab 10.4](#lab/node/10/10.4) tests the whole way, [Lab 11.5](#lab/node/11/11.5) has Docker, and [Lab 11.3](#lab/node/11/11.3) follows a request by its ID.

#### Hint 2 — A fresh shop for each test

`openDatabase(':memory:')` gives every test its own empty database, and `listen(0)` takes any free port. This only works if importing your `app.js` does not start the shop. `import.meta.main` is true only in the file that you started.

#### Hint 3 — The shape

The ID and the log line fit into one small middleware, the very first one. The event `finish` of the response tells you the status and the time. The check for missing settings belongs at the start, before the shop opens its doors.

---

#### Prove it

All ten days, from the beginning:

```text
python check.py
```

#### Now explain it

A job interview is not only code. Answer these aloud, without looking:

- What happens, step by step, when two people buy the last jar?
- Why does the customer send a key with an order?
- What can a thief do with a stolen copy of your database?
- How does your shop know that a payment message is real?
- What would you change first if Kavi had 100,000 customers?

> [!ivlothaan]
> You started with an empty `app.js`. Now there is a shop that never sells the same jar twice. Put it on GitHub, and show it to somebody.

When you are finished, compare your shop with [one finished version](https://github.com/crazy-creator0/GethuCode/tree/main/scripts/shop/reference-node). Yours may be different, and just as good. Look for one thing that you like better there, and one thing that you like better in yours.
