# Kavi's shop in PHP, one finished version

This is **one** way to build the 10-day shop. Yours can look different and be just as good. Look at it after Day 10, not before.
It has no framework, so that you can read every line.

## Run it

You need PHP 8.3 or newer with `pdo_sqlite` and `mbstring`, and Composer.

1. Unpack the starter kit from the project page.
2. Copy the files of this folder into the kit. Rename `gitignore.txt` to `.gitignore`.
3. Run `composer install`.
4. Copy `.env.example` to `.env` and change the values.
5. Start it with `composer dev` and open http://localhost:8000

Test it with `composer test`.

Run it in Docker: `docker build -t kavi-shop .` and then
`docker run --env-file .env -e SHOP_DB=/shop-data/shop.db -v shop-data:/shop-data -p 8000:8000 kavi-shop`

## Where is what?

| File | Job |
|---|---|
| `public/index.php` | every request starts here |
| `src/App.php` | joins the parts, finds the route, gives each request a number |
| `src/Settings.php` | the environment and `.env` |
| `src/Database.php` | tables, and "all or nothing" |
| `src/Request.php`, `src/Response.php` | what comes in and what goes out |
| `src/Check.php`, `src/ShopError.php` | is the data good, and what goes wrong |
| `src/Catalog.php` | products and search |
| `src/Accounts.php` | sign up, log in, who is asking |
| `src/Cart.php` | the basket |
| `src/Orders.php` | checkout, my orders, cancel |
| `src/Payments.php` | messages from the payment company |
| `src/Admin.php` | the shopkeeper's side |
| `public/static/` | the shop page |

## What I would do next

Limit wrong passwords per minute, let sessions expire, and send an email for each paid order.
