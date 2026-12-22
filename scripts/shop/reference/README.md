# Kavi's shop, one finished version

This is **one** way to build the 10-day shop. Yours can look different and be just as good. Look at it after Day 10, not before.

## Run it

1. Unpack the starter kit from the project page. In a virtual environment, run `python -m pip install -r requirements.txt`.
2. Copy the files of this folder into the kit. Rename `gitignore.txt` to `.gitignore`.
3. Copy `.env.example` to `.env` and change the values.
4. Start it: `python -m uvicorn app:app --reload --env-file .env`
5. Open http://127.0.0.1:8000

Test it with `python -m pytest`.

Run it in Docker: `docker build -t kavi-shop .` and then
`docker run --env-file .env -e SHOP_DB=/data/shop.db -v shop-data:/data -p 8000:8000 kavi-shop`

## Where is what?

| File | Job |
|---|---|
| `app.py` | starts the shop and joins the parts |
| `db.py` | tables, connections, "all or nothing" |
| `catalog.py` | products and search |
| `accounts.py` | sign up, log in, who is asking |
| `cart.py` | the basket |
| `orders.py` | checkout, my orders, cancel |
| `payments.py` | messages from the payment company |
| `admin.py` | the shopkeeper's side |
| `static/` | the shop page |

## What I would do next

Limit wrong passwords per minute, let sessions expire, and send an email for each paid order.
