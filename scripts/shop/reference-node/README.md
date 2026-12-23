# Kavi's shop in Node.js, one finished version

This is **one** way to build the 10-day shop. Yours can look different and be just as good. Look at it after Day 10, not before.

## Run it

1. Unpack the starter kit from the project page.
2. Copy the files of this folder into the kit. Rename `gitignore.txt` to `.gitignore`.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and change the values.
5. Start it with `npm run dev` and open http://localhost:8000

Test it with `npm test`.

Run it in Docker: `docker build -t kavi-shop .` and then
`docker run --env-file .env -e SHOP_DB=/data/shop.db -v shop-data:/data -p 8000:8000 kavi-shop`

## Where is what?

| File | Job |
|---|---|
| `app.js` | joins the parts and starts the shop |
| `db.js` | tables, and "all or nothing" |
| `check.js`, `errors.js` | what comes in, and what goes wrong |
| `catalog.js` | products and search |
| `accounts.js` | sign up, log in, who is asking |
| `cart.js` | the basket |
| `orders.js` | checkout, my orders, cancel |
| `payments.js` | messages from the payment company |
| `admin.js` | the shopkeeper's side |
| `static/` | the shop page |

## What I would do next

Limit wrong passwords per minute, let sessions expire, and send an email for each paid order.
