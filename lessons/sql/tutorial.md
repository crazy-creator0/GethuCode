# SQL: Ask Your Data

## Chapter 1 — Your First Questions

> [!story]
> Kavi writes every order into a notebook. On Monday the question is: "How many ginger teas did we sell in April?" Kavi turns pages for an hour. Divya brings a laptop: "Put it into tables once. Then you just **ask**." The question takes one line, and the answer comes before the tea is cold. The language for such questions is SQL.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Tables, Rows and Columns | 1.1 |
| SELECT: Ask for What You Need | 1.2 |
| Calculate in the Query | 1.3 |
| The Key That Never Repeats | 1.4 |

### Lab 1.1 — Tables, Rows and Columns

A database holds **tables**. A table has named **columns**, and each **row** is one thing: one product, one customer, one order.

Every example in this lesson runs on a real database (SQLite) with Kavi's shop. Press **▶ Run**.

```sql
SELECT * FROM products;
```

`*` means "all columns". The shop has four tables:

| Table | One row is | Columns |
|---|---|---|
| `customers` | a person | `id`, `name`, `city`, `joined` |
| `products` | something you can buy | `id`, `name`, `category`, `price`, `stock` |
| `orders` | one visit | `id`, `customer_id`, `ordered_on`, `status` |
| `order_items` | one line on the bill | `order_id`, `product_id`, `cups` |

```sql
SELECT * FROM customers;
SELECT * FROM orders;
SELECT * FROM order_items;
```

> [!tip]
> You can change every example. Each run starts with a fresh copy of the shop, so you can't break anything.

Why not just a text file or a spreadsheet?

| Problem with files | What a database does |
|---|---|
| Two people save at the same time, and one change is lost | It puts the changes in order |
| The power goes off while saving | It keeps the old or the new state, never half of it |
| A million rows, and you need one | It finds the row with an index |
| "abc" is saved as a price | It refuses bad values |

### Lab 1.2 — SELECT: Ask for What You Need

Name the columns, then the table:

```sql
SELECT name, price
FROM products;
```

| Part | Meaning |
|---|---|
| `SELECT name, price` | show these columns, in this order |
| `FROM products` | from this table |
| `;` | end of the statement |

Big or small letters don't matter for `SELECT` and `FROM`. Most people write them big, so that the names stand out. Text values go in **single** quotes: `'tea'`.

> [!mistake]
> **`SELECT *` in a program.** It sends columns you don't need, and it changes when somebody adds a column. Use `*` only to look around.

`DISTINCT` shows each value once:

```sql
SELECT DISTINCT category FROM products;
```

**→ Challenge: The Menu Card**

### Lab 1.3 — Calculate in the Query

```sql
SELECT name,
       price,
       price * 10 AS ten_cups,
       ROUND(price * 1.05, 2) AS with_tax
FROM products;
```

`AS` gives the new column a name. The table doesn't change: the calculation happens only in the answer.

| You need | Write |
|---|---|
| Join two texts | `name \|\| ' (' \|\| category \|\| ')'` |
| Big letters | `UPPER(name)` |
| Length of a text | `LENGTH(name)` |
| Round to 2 decimals | `ROUND(x, 2)` |
| A replacement for NULL | `COALESCE(city, 'not known')` |

```sql
SELECT name || ' (' || category || ')' AS label, LENGTH(name) AS letters
FROM products;
```

> [!mistake]
> **`7 / 2` is 3** in SQLite and PostgreSQL, because both are whole numbers. Write `7 / 2.0` or `7 * 1.0 / 2` for 3.5. MySQL gives 3.5 straight away.

**→ Challenge: Price for Two**

### Lab 1.4 — The Key That Never Repeats

Each table has a **primary key**: a column whose value is different in every row and never changes. Here it is `id`.

Other tables use this number to point at the row. In `orders`, the column `customer_id` holds the `id` of a customer. That is a **foreign key**.

```sql
SELECT id, customer_id, ordered_on FROM orders;
```

Order 101 belongs to customer 1, and customer 1 is Mani. The name is saved only **once**. If Mani writes the name differently tomorrow, you change one row, not a hundred.

**→ Challenge: Two Customers Called Mani**

> [!try]
> Before you go on, answer by looking at the tables: who placed order 104, and what was in it? In Chapter 4 the database does this for you.

---

## Chapter 2 — Filter and Sort

> [!story]
> A customer has 15 rupees in one hand and asks: "What can I get for this?" The helper starts to read the whole menu aloud. Kavi just says: "Tea, coffee is too much, vada, samosa." Kavi didn't read faster. Kavi left out what doesn't fit. In SQL this is one word: WHERE.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| WHERE: Keep Only Some Rows | 2.1 |
| AND, OR and the Bracket Trap | 2.2 |
| NULL: Not Known | 2.3 |
| Sort, and Take the First Few | 2.4 |
| Search in Text | 2.5 |

### Lab 2.1 — WHERE: Keep Only Some Rows

```sql
SELECT name, price
FROM products
WHERE price <= 15;
```

The database tests the condition for each row and keeps the rows where it is true.

| Condition | Keeps |
|---|---|
| `price = 15` | exactly 15 (one `=`, not two) |
| `price <> 15` | everything except 15 |
| `price BETWEEN 12 AND 20` | 12 to 20, both ends included |
| `category IN ('tea', 'milk')` | one of the list |
| `category = 'tea'` | text in single quotes |

**→ Challenge: Under 15 Rupees**

### Lab 2.2 — AND, OR and the Bracket Trap

`AND` binds tighter than `OR`, like `×` before `+`. Look at this question: "tea or snacks, but only those in stock".

```sql
-- Wrong: Medu vada is sold out (stock 0). But what about a tea that is sold out?
SELECT name, category, stock FROM products
WHERE category = 'tea' OR category = 'snack' AND stock > 0;

-- Right: the brackets say what belongs together
SELECT name, category, stock FROM products
WHERE (category = 'tea' OR category = 'snack') AND stock > 0;
```

Today both show the same rows. On the day when a tea is sold out, the first one still sells it. **Same result today doesn't mean the same query.**

> [!ivlothaan]
> If AND and OR are in one condition, always write brackets. Or use `IN (…)`.

**→ Challenge: Drinks in Stock**

### Lab 2.3 — NULL: Not Known

Arun has no city in the table. The value is `NULL`, and it means "not known". It is not `0` and not an empty text.

```sql
SELECT name, city FROM customers WHERE city = 'Chennai';
SELECT name, city FROM customers WHERE city <> 'Chennai';
```

Arun is in **neither** list. Is an unknown city equal to Chennai? Unknown. Is it different? Also unknown. WHERE keeps only "true".

```sql
SELECT name FROM customers WHERE city IS NULL;
SELECT name, COALESCE(city, 'not known') AS city FROM customers;
```

| Wrong | Right |
|---|---|
| `city = NULL` | `city IS NULL` |
| `city <> NULL` | `city IS NOT NULL` |
| `id NOT IN (1, NULL)` gives no rows at all | keep NULL out of the list |

**→ Challenge: Who Has No City?**

### Lab 2.4 — Sort, and Take the First Few

Without `ORDER BY` the database may give the rows in **any** order. Often it looks sorted, until one day it isn't.

```sql
SELECT name, price
FROM products
ORDER BY price DESC, name
LIMIT 3;
```

| Part | Meaning |
|---|---|
| `ORDER BY price` | from small to big (`ASC` is the default) |
| `ORDER BY price DESC` | from big to small |
| `, name` | decides when the prices are equal |
| `LIMIT 3` | only the first three rows |
| `LIMIT 3 OFFSET 3` | skip three, then three: page 2 |

> [!mistake]
> **LIMIT without ORDER BY** gives you *some* three rows, not the top three.

**→ Challenge: The Three Most Expensive**

### Lab 2.5 — Search in Text

`%` stands for any text (also none), `_` for exactly one letter.

```sql
SELECT name FROM products WHERE name LIKE '%tea%';
SELECT name FROM products WHERE name LIKE 'M%';
```

| Pattern | Finds |
|---|---|
| `'M%'` | starts with M |
| `'%tea'` | ends with tea |
| `'%tea%'` | contains tea |
| `'_e%'` | the second letter is e |

SQLite and MySQL usually ignore big and small letters here. PostgreSQL doesn't, and has `ILIKE` for it.

**Visual SQL** · [Watch single rows go through a filter and a sort](./backend/visual-sql.html#filter)

**→ Challenge: Find the Tea**

---

## Chapter 3 — Change Data Safely

> [!story]
> The helper should change the price of the ginger tea on the board. The helper wipes the board, and then every drink costs 16 rupees. "You didn't say **which** one!" Kavi writes a rule on the wall: first point at the line, then wipe.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| INSERT: Add Rows | 3.1 |
| UPDATE: Change Rows | 3.2 |
| DELETE: Remove Rows | 3.3 |
| A Safety Routine | 3.4 |

### Lab 3.1 — INSERT: Add Rows

```sql
INSERT INTO customers (name, city, joined)
VALUES ('Kumar', 'Trichy', '2026-04-08'),
       ('Latha', NULL, '2026-04-08');

SELECT * FROM customers;
```

We didn't give an `id`, so the database counted on. The city of Latha is not known, so it is `NULL`.

| Question | Answer |
|---|---|
| Which `id` did my row get? | `RETURNING id` at the end, in SQLite and PostgreSQL |
| Where do missing columns get their value? | From `DEFAULT`, else `NULL` |
| What if a rule is broken? | An error, and nothing is saved |

```sql
INSERT INTO products (name, category, price) VALUES ('Rose milk', 'milk', 25) RETURNING id, name, stock;
```

```sql
-- fails on purpose: the table has a rule that the price must be above 0
INSERT INTO products (name, category, price) VALUES ('Free tea', 'tea', 0);
```

**→ Challenge: A New Drink**

### Lab 3.2 — UPDATE: Change Rows

```sql
UPDATE products SET price = 16 WHERE id = 2;
SELECT name, price FROM products;
```

The new value can use the old one, and you can change several columns:

```sql
UPDATE products
SET price = price + 1,
    stock = stock + 50
WHERE category = 'tea';

SELECT name, price, stock FROM products;
```

> [!mistake]
> **No WHERE, all rows.** `UPDATE products SET price = 16;` is correct SQL, and it changes the whole menu without asking.

**→ Challenge: Snacks Cost More**

### Lab 3.3 — DELETE: Remove Rows

```sql
-- fails on purpose: order 101 still has items that point to it
DELETE FROM orders WHERE id = 101;
```

The foreign key says no. Otherwise there would be bill lines without a bill. Delete the rows that **point** first:

```sql
DELETE FROM order_items WHERE order_id = 101;
DELETE FROM orders WHERE id = 101;
SELECT id, status FROM orders;
```

| Way | When |
|---|---|
| Delete the children first | You want to see each step |
| `ON DELETE CASCADE` in the table | The children make no sense without the parent |
| A column `deleted_at` | You may need the data again, or the law asks you to keep it |

> [!tip]
> SQLite checks foreign keys only after `PRAGMA foreign_keys = ON`. It is switched on here. In your own project you must do it for every connection.

**→ Challenge: Remove Cancelled Orders**

### Lab 3.4 — A Safety Routine

Before you change real data, do it in this order:

```sql
-- 1. Look: is it really only these rows?
SELECT id, status FROM orders WHERE status = 'open';

-- 2. Change, with the same WHERE, inside a transaction
BEGIN;
UPDATE orders SET status = 'paid' WHERE status = 'open';

-- 3. Check the result
SELECT id, status FROM orders;

-- 4. COMMIT keeps it. ROLLBACK takes it back.
ROLLBACK;
SELECT id, status FROM orders;
```

After `ROLLBACK` order 106 is open again. Chapter 10 shows more about transactions.

**→ Challenge: The Line That Costs a Day**

> [!try]
> Change `ROLLBACK` to `COMMIT` in the example. What is different in the last table?

---

## Chapter 4 — Joins

> [!story]
> The order book says "customer 1, product 3". Nobody can cook from that. Kavi puts the order book, the customer list and the menu next to each other and moves a finger from line to line: customer 1 is Mani, product 3 is filter coffee. That finger is a JOIN.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Put Two Tables Together | 4.1 |
| Three Tables and More | 4.2 |
| LEFT JOIN: Keep Everybody | 4.3 |
| ON or WHERE? | 4.4 |
| Why Rows Repeat | 4.5 |

### Lab 4.1 — Put Two Tables Together

```sql
SELECT o.id, o.ordered_on, c.name
FROM orders o
JOIN customers c ON c.id = o.customer_id;
```

| Part | Meaning |
|---|---|
| `orders o` | `o` is a short name for the table |
| `JOIN customers c` | bring in the second table |
| `ON c.id = o.customer_id` | which rows belong together |

For each order the database looks for the customers that match `ON`. Each match gives one row.

> [!mistake]
> **Joining `c.id = o.id`.** Both are called id, and it even gives rows, but they are nonsense: customer 101 doesn't exist, and with small numbers you would get wrong names. Ask: which column **points** to the other table?

**→ Challenge: Who Ordered What Day?**

### Lab 4.2 — Three Tables and More

An order can have many products, and a product can be in many orders. `order_items` sits in between and holds the pairs.

```sql
SELECT o.id, c.name AS customer, p.name AS product, i.cups
FROM orders o
JOIN customers c   ON c.id = o.customer_id
JOIN order_items i ON i.order_id = o.id
JOIN products p    ON p.id = i.product_id
ORDER BY o.id, p.name;
```

Write it step by step: start with one table, run it, add one JOIN, run it again, and look at the **number of rows** each time.

**→ Challenge: The Lines of a Bill**

### Lab 4.3 — LEFT JOIN: Keep Everybody

A plain `JOIN` shows only pairs that match. Meena never ordered, so Meena disappears.

```sql
SELECT c.name, o.id AS order_id
FROM customers c
JOIN orders o ON o.customer_id = c.id;

SELECT c.name, o.id AS order_id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id;
```

`LEFT JOIN` keeps **every** row of the left table. Where nothing matches, the right side is `NULL`.

| Question | Join |
|---|---|
| Orders with the customer's name | `JOIN` |
| All customers, with their orders if they have any | `LEFT JOIN` |
| Customers **without** an order | `LEFT JOIN … WHERE o.id IS NULL` |

[See which rows stay, and which get NULL](./backend/visual-sql.html#join)

**→ Challenge: Customers Who Never Ordered**

**→ Challenge: Join type semantics**

### Lab 4.4 — ON or WHERE?

You want all customers with their **cancelled** orders:

```sql
-- WHERE throws away the rows with NULL: the LEFT JOIN is lost
SELECT c.name, o.id AS cancelled_order
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'cancelled';

-- ON decides what matches: all customers stay
SELECT c.name, o.id AS cancelled_order
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'cancelled';
```

> [!ivlothaan]
> In a LEFT JOIN, conditions about the **right** table go into `ON`. Conditions about the **left** table go into `WHERE`.

**→ Challenge: Paid Orders Per Customer**

### Lab 4.5 — Why Rows Repeat

```sql
SELECT o.id, i.product_id, i.cups
FROM orders o
JOIN order_items i ON i.order_id = o.id;
```

There are 6 orders but 9 rows, because orders 101, 104 and 105 have two items each. That is right. It becomes wrong when you now count orders or add up a column of `orders`.

```sql
SELECT COUNT(*) AS rows_seen, COUNT(DISTINCT o.id) AS orders
FROM orders o
JOIN order_items i ON i.order_id = o.id;
```

**→ Challenge: More Rows Than Orders**

> [!try]
> A table can also be joined with itself. Find pairs of customers from the same city: `FROM customers a JOIN customers b ON a.city = b.city AND a.id < b.id`. Why `a.id < b.id`?

---

## Chapter 5 — Count and Group

> [!story]
> In the evening Kavi doesn't want to see 200 lines. Kavi wants three: tea 1,400 rupees, coffee 900, snacks 600. The helper sorts the slips into three piles and adds up each pile. Piles are what GROUP BY makes.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| One Number for Many Rows | 5.1 |
| GROUP BY: Make Piles | 5.2 |
| Groups With Joins | 5.3 |
| HAVING: Filter the Piles | 5.4 |
| CASE: Count on Conditions | 5.5 |
| The Order in Which SQL Works | 5.6 |

### Lab 5.1 — One Number for Many Rows

```sql
SELECT COUNT(*) AS products,
       SUM(stock) AS pieces,
       ROUND(AVG(price), 2) AS average_price,
       MIN(price) AS cheapest,
       MAX(price) AS dearest
FROM products;
```

NULL is special here:

```sql
SELECT COUNT(*) AS customers, COUNT(city) AS with_city, COUNT(DISTINCT city) AS cities
FROM customers;
```

| Function | Counts |
|---|---|
| `COUNT(*)` | all rows |
| `COUNT(city)` | rows where `city` isn't NULL |
| `COUNT(DISTINCT city)` | different cities |
| `SUM`, `AVG`, `MIN`, `MAX` | skip NULL, and give NULL when there are no rows |

**→ Challenge: The Menu in Numbers**

### Lab 5.2 — GROUP BY: Make Piles

```sql
SELECT category, COUNT(*) AS products, MAX(price) AS dearest
FROM products
GROUP BY category
ORDER BY products DESC, category;
```

One row for each pile. In SELECT you may use:

- the columns you group by, and
- functions such as `COUNT` and `SUM`.

> [!mistake]
> **Another column in SELECT.** `SELECT category, name, COUNT(*) … GROUP BY category`: a pile has many names, so which one should it show? PostgreSQL gives an error. SQLite shows any name, and that is worse.

**→ Challenge: How Many Per Category**

### Lab 5.3 — Groups With Joins

First join, then filter, then make the piles:

```sql
SELECT c.name, SUM(i.cups) AS cups
FROM customers c
JOIN orders o      ON o.customer_id = c.id
JOIN order_items i ON i.order_id = o.id
WHERE o.status = 'paid'
GROUP BY c.id, c.name
ORDER BY cups DESC;
```

We group by `c.id` **and** `c.name`. Two customers with the same name must not end up in one pile.

[See how rows become groups](./backend/visual-sql.html#total)

**→ Challenge: Money Per Product**

### Lab 5.4 — HAVING: Filter the Piles

```sql
SELECT category, SUM(stock) AS pieces
FROM products
WHERE price < 30          -- single rows, before the piles
GROUP BY category
HAVING SUM(stock) >= 30;  -- piles, after counting
```

| | `WHERE` | `HAVING` |
|---|---|---|
| Looks at | one row | one group |
| Runs | before grouping | after grouping |
| Can use `COUNT`, `SUM` | no | yes |

**→ Challenge: Regular Customers**

### Lab 5.5 — CASE: Count on Conditions

`CASE` is the if/else of SQL.

```sql
SELECT name, price,
       CASE
         WHEN price < 12 THEN 'cheap'
         WHEN price < 20 THEN 'normal'
         ELSE 'special'
       END AS level
FROM products
ORDER BY price;
```

Together with `COUNT` it makes several counters in one row:

```sql
SELECT COUNT(*) AS all_products,
       COUNT(CASE WHEN stock = 0 THEN 1 END) AS sold_out,
       COUNT(CASE WHEN price >= 20 THEN 1 END) AS special
FROM products;
```

**→ Challenge: One Row, Three Counters**

### Lab 5.6 — The Order in Which SQL Works

You write SELECT first, but the database starts with FROM.

| Step | Part | Does |
|---|---|---|
| 1 | `FROM`, `JOIN` | collects the rows |
| 2 | `WHERE` | drops rows |
| 3 | `GROUP BY` | makes groups |
| 4 | `HAVING` | drops groups |
| 5 | `SELECT` | calculates the columns and gives them names |
| 6 | `ORDER BY` | sorts, and knows the new names |
| 7 | `LIMIT` | takes the first ones |

This explains a lot: `WHERE` can't use `COUNT`, because nothing has been counted yet. `ORDER BY` can use `AS` names, because SELECT is already done.

**→ Challenge: Why Is the Column Unknown?**

---

## Chapter 6 — Big Questions in Small Steps

> [!story]
> "What does an average customer spend per visit?" The helper starts to type one endless line and gets lost. Kavi takes three sheets of paper. Sheet 1: every bill with its total. Sheet 2: the average of sheet 1. "One sheet, one step. And write a name on top."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| A Query Inside a Query | 6.1 |
| WITH: Give Each Step a Name | 6.2 |
| EXISTS: Is There at Least One? | 6.3 |
| Put Lists Together | 6.4 |

### Lab 6.1 — A Query Inside a Query

```sql
SELECT name, price
FROM products
WHERE price = (SELECT MAX(price) FROM products);
```

The query in brackets runs first and gives **one** value. The outer query uses it.

| Inner query gives | Use it with |
|---|---|
| one value | `=`, `<`, `>` |
| one column with many rows | `IN (…)` |
| a yes or no question | `EXISTS (…)` |
| a whole table | `FROM (…) AS t`, or better `WITH` |

```sql
SELECT name FROM products
WHERE id IN (SELECT product_id FROM order_items WHERE cups >= 3);
```

**→ Challenge: Above the Average**

### Lab 6.2 — WITH: Give Each Step a Name

```sql
WITH cups_per_order AS (
  SELECT order_id, SUM(cups) AS cups
  FROM order_items
  GROUP BY order_id
),
big_orders AS (
  SELECT order_id, cups FROM cups_per_order WHERE cups >= 4
)
SELECT o.ordered_on, b.cups
FROM big_orders b
JOIN orders o ON o.id = b.order_id;
```

Each step is a small table with a name, and it exists only for this query. You read it from top to bottom, like a recipe. Its technical name is **CTE**, "common table expression".

> [!tip]
> Find a mistake in a long query like this: change the last SELECT to `SELECT * FROM cups_per_order` and look at each step alone.

**→ Challenge: The Average Bill**

### Lab 6.3 — EXISTS: Is There at Least One?

```sql
-- A join repeats Mani, once for every order
SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id;

-- EXISTS asks yes or no, once per customer
SELECT c.name FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

The inner query uses `c.id` from the outside. It is asked again for each customer and stops at the first hit. `NOT EXISTS` finds those without any.

[Compare EXISTS with a join, row by row](./backend/visual-sql.html#exists)

**→ Challenge: Ever Bought a Tea**

### Lab 6.4 — Put Lists Together

| Word | Result |
|---|---|
| `UNION ALL` | both lists, all rows |
| `UNION` | both lists, repeated rows only once |
| `INTERSECT` | rows that are in both |
| `EXCEPT` | rows of the first list that aren't in the second |

```sql
SELECT id FROM customers
EXCEPT
SELECT customer_id FROM orders;
```

This is another way to find customer 5, who never ordered. Both queries need the same number of columns, and `ORDER BY` comes only once, at the very end.

**→ Challenge: One List of Events**

---

## Chapter 7 — Window Functions

> [!story]
> At the sports day every runner gets a slip with their time. Then somebody walks along the line and adds something to each slip: your place, and the gap to the runner in front of you. Nobody is thrown out, and no slips are put together. Each runner still has their own slip, but now it knows about the others.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| A Total That Keeps the Rows | 7.1 |
| Running Totals | 7.2 |
| Places and the Best of Each Group | 7.3 |
| The Row Before | 7.4 |

### Lab 7.1 — A Total That Keeps the Rows

`GROUP BY` makes one row out of many. A **window function** looks at many rows and leaves every row in place. You see it by the word `OVER`.

```sql
SELECT name, category, price,
       AVG(price) OVER () AS average_of_all,
       MAX(price) OVER (PARTITION BY category) AS dearest_in_category
FROM products;
```

| Inside `OVER (…)` | Meaning |
|---|---|
| nothing | look at all rows |
| `PARTITION BY category` | look only at rows of the same category |
| `ORDER BY day` | look at the rows up to this one |

### Lab 7.2 — Running Totals

```sql
SELECT id, name, stock,
       SUM(stock) OVER (ORDER BY id) AS pieces_so_far
FROM products
ORDER BY id;
```

With `ORDER BY` inside `OVER`, the sum grows from row to row.

> [!mistake]
> **Equal values are added together.** If two orders have the same day and you write `OVER (ORDER BY ordered_on)`, both rows show the sum **after both**. Add a second column to make the order clear: `ORDER BY ordered_on, id`.

[Watch the window grow](./backend/visual-sql.html#window)

**→ Challenge: Cups So Far**

### Lab 7.3 — Places and the Best of Each Group

```sql
SELECT name, price,
       ROW_NUMBER() OVER (ORDER BY price DESC) AS row_no,
       RANK()       OVER (ORDER BY price DESC) AS place,
       DENSE_RANK() OVER (ORDER BY price DESC) AS dense
FROM products;
```

Ginger tea and Samosa both cost 15. Look at the three columns:

| Function | Two with the same price | The next one |
|---|---|---|
| `ROW_NUMBER` | 3 and 4, in any order | 5 |
| `RANK` | 3 and 3 | 5 |
| `DENSE_RANK` | 3 and 3 | 4 |

A window function isn't allowed in `WHERE`, because it runs later. So put it into a step first:

```sql
WITH placed AS (
  SELECT name, category, stock,
         RANK() OVER (PARTITION BY category ORDER BY stock DESC) AS place
  FROM products
)
SELECT category, name, stock FROM placed WHERE place = 1;
```

**→ Challenge: The Best in Each Category**

### Lab 7.4 — The Row Before

`LAG` reads a value from the row before, `LEAD` from the row after.

```sql
SELECT id, ordered_on,
       LAG(ordered_on) OVER (ORDER BY ordered_on, id) AS order_before,
       julianday(ordered_on) - julianday(LAG(ordered_on) OVER (ORDER BY ordered_on, id)) AS days_between
FROM orders
ORDER BY ordered_on, id;
```

The first row has nobody before it, so it shows NULL. `julianday` is SQLite's way to count days. In PostgreSQL you just subtract two dates.

**→ Challenge: Days Between Visits**

> [!try]
> Show each product with its share of the total stock in percent: `ROUND(100.0 * stock / SUM(stock) OVER (), 1)`. Why `100.0` and not `100`?

---

## Chapter 8 — Design Good Tables

> [!story]
> Kavi's first notebook had one line per customer: "Mani, 90000 1 / 90000 2, likes tea; coffee; vada". When Mani's number changed, three pages had to change, and one was forgotten. For a week nobody could reach Mani. Good tables say every fact **once**, in its own place.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| CREATE TABLE and Its Rules | 8.1 |
| One Fact, One Place | 8.2 |
| Choose the Right Type | 8.3 |
| When Repeating Is Right | 8.4 |

### Lab 8.1 — CREATE TABLE and Its Rules

```sql
CREATE TABLE deliveries (
  id       INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id),
  street   TEXT NOT NULL,
  fee      INTEGER NOT NULL DEFAULT 0 CHECK (fee >= 0)
);

INSERT INTO deliveries (order_id, street) VALUES (101, 'Anna Salai 5');
SELECT * FROM deliveries;
```

| Rule | Protects from |
|---|---|
| `PRIMARY KEY` | two rows with the same number |
| `NOT NULL` | a missing value |
| `UNIQUE` | the same value twice |
| `CHECK (…)` | impossible values |
| `REFERENCES` | pointing at a row that doesn't exist |
| `DEFAULT` | forgetting a normal value |

**→ Challenge: A Table for Reviews**

### Lab 8.2 — One Fact, One Place

Three signs of a table that will cause trouble:

| Sign | Example | Better |
|---|---|---|
| A list in one column | `phones = '90000 1, 90000 2'` | a table `phones`, one row per number |
| Numbered columns | `item1`, `item2`, `item3` | a table `order_items` |
| The same text in many rows | the customer's city in every order | save it once in `customers` |

Books call this **normalisation** and speak of the 1st, 2nd and 3rd normal form. You can remember it as one sentence: every column says something about **the key**, the **whole** key, and nothing but the key.

How do the tables belong together?

| Relation | Example | How |
|---|---|---|
| one to many | a customer has many orders | `customer_id` in `orders` |
| many to many | orders and products | a table in between: `order_items` |
| one to one | an order and its delivery | `UNIQUE` on the foreign key |

**→ Challenge: Split the Phone Column**

### Lab 8.3 — Choose the Right Type

| Data | Use | Not |
|---|---|---|
| Money | whole paise (`INTEGER`), or `NUMERIC(10,2)` | `REAL` or `FLOAT` |
| Phone number, PIN code | `TEXT` | a number: `0441` would lose its `0` |
| Day | `DATE`, in SQLite text such as `'2026-04-01'` | `'1/4/26'` |
| Moment | with time zone, in UTC | local time without a zone |
| Yes or no | `BOOLEAN`, in SQLite 0 and 1 | `'yes'`, `'Y'`, `'true'` mixed |

```sql
SELECT 0.1 + 0.2 = 0.3 AS equal_as_fractions,
       10 + 20 = 30 AS equal_in_paise;

-- As text, days sort correctly only in the order year-month-day
SELECT '2026-04-10' > '2026-04-09' AS good, '10.4.2026' > '9.4.2026' AS bad;
```

> [!tip]
> SQLite is generous: it even saves the text `'abc'` in an INTEGER column. PostgreSQL and MySQL are strict. In SQLite you can write `CREATE TABLE … (…) STRICT;`.

### Lab 8.4 — When Repeating Is Right

Not everything that looks the same **is** the same fact.

| Value | Save it again? | Why |
|---|---|---|
| The price on the bill | yes, in `order_items` | It is the price **on that day** |
| The delivery address of an order | yes | The customer may move later |
| The customer's current city | no | One fact, one place |
| The number of orders of a customer | only when counting is measurably too slow | It can become wrong |

**→ Challenge: The Old Bill Changed**

> [!try]
> Draw the tables for a library on paper: books, members, loans. One book can have three copies. Where do you save the day a book must come back?

**→ Challenge: Normalization tradeoff**

---

## Chapter 9 — Indexes and Speed

> [!story]
> A cookbook has 600 pages. To find "Rasam" you could turn every page, or you look at the end: "Rasam, page 412". The list at the end costs some paper, and whoever adds a recipe must also change the list. But everybody who searches is happy. That list is an index.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Ask the Database for Its Plan | 9.1 |
| Indexes With Two Columns | 9.2 |
| Queries That Switch the Index Off | 9.3 |
| What an Index Costs | 9.4 |

### Lab 9.1 — Ask the Database for Its Plan

`EXPLAIN QUERY PLAN` doesn't run the query. It shows how the database would do it.

```sql
EXPLAIN QUERY PLAN SELECT * FROM orders WHERE ordered_on = '2026-04-05';

CREATE INDEX orders_by_day ON orders (ordered_on);

EXPLAIN QUERY PLAN SELECT * FROM orders WHERE ordered_on = '2026-04-05';
```

| Look at the column `detail` | Meaning |
|---|---|
| `SCAN orders` | reads every row, one by one |
| `SEARCH orders USING INDEX …` | goes straight to the right rows |

With 6 rows you can't feel it. With 6 million rows it is the difference between seconds and a thousandth of a second. In PostgreSQL the word is `EXPLAIN ANALYZE`, and there `Seq Scan` is the slow one.

> [!tip]
> A primary key and a `UNIQUE` column have an index already. A **foreign key** doesn't get one automatically in SQLite and PostgreSQL. It is the first one to think about.

**→ Challenge: Find Orders Faster**

### Lab 9.2 — Indexes With Two Columns

An index on `(status, ordered_on)` is sorted by status, and inside each status by day. Like a phone book: last name, then first name.

```sql
CREATE INDEX products_by_category_price ON products (category, price);

EXPLAIN QUERY PLAN SELECT name FROM products WHERE category = 'tea' AND price < 15;
EXPLAIN QUERY PLAN SELECT name FROM products WHERE category = 'tea';
EXPLAIN QUERY PLAN SELECT name FROM products WHERE price < 15;
```

The third query reads the whole table, because the prices are sorted only **inside** a category.

| Order of the columns | Rule |
|---|---|
| First | columns you compare with `=` |
| Then | **one** column with `<`, `>`, `BETWEEN` or for sorting |

**→ Challenge: One Index, Two Columns**

### Lab 9.3 — Queries That Switch the Index Off

```sql
CREATE INDEX customers_by_day ON customers (joined);

EXPLAIN QUERY PLAN SELECT name FROM customers WHERE substr(joined, 1, 7) = '2026-02';
EXPLAIN QUERY PLAN SELECT name FROM customers WHERE joined >= '2026-02-01' AND joined < '2026-03-01';
```

| Slow | Why | Better |
|---|---|---|
| `substr(joined, 1, 7) = '2026-02'` | the function hides the column | a range of days |
| `price * 2 > 30` | calculates for each row | `price > 15` |
| `name LIKE '%tea'` | the beginning is not known | a full-text index, for big tables |
| `SELECT *` | reads more than needed | only the columns you need |

**→ Challenge: Don't Hide the Column**

### Lab 9.4 — What an Index Costs

| An index makes faster | An index makes slower |
|---|---|
| finding rows with `WHERE` | every `INSERT` |
| `JOIN` on that column | every `DELETE` |
| `ORDER BY` on that column | an `UPDATE` of that column |

A small table, or a column with only two values, usually doesn't need one. Work in this order:

1. Find the slow query (log, monitoring).
2. Look at its plan.
3. Add **one** index.
4. Look at the plan again, and measure.

**→ Challenge: An Index on Everything?**

**→ Challenge: Indexing tradeoffs**

---

## Chapter 10 — Transactions

> [!story]
> Divya pays Kavi 500 rupees by phone. The money has left Divya's account, and then the power goes off. Where are the 500 rupees? A bank can't answer "somewhere". Either both happened, or nothing happened. This "both or nothing" is a transaction.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Check and Change in One Step | 10.1 |
| BEGIN, COMMIT, ROLLBACK | 10.2 |
| Insert or Update | 10.3 |
| When Two People Come at Once | 10.4 |

### Lab 10.1 — Check and Change in One Step

12 glasses of badam milk are left. Somebody wants 20.

```sql
UPDATE products SET stock = stock - 20 WHERE id = 6 AND stock >= 20;
SELECT name, stock FROM products WHERE id = 6;
```

Nothing changed, because the condition wasn't true. Your program sees "0 rows changed" and says "sold out". There is no moment between looking and taking.

> [!mistake]
> **First SELECT, then decide in the program, then UPDATE.** Between the two, somebody else can buy the last glass.

**→ Challenge: Sell Without Going Below Zero**

### Lab 10.2 — BEGIN, COMMIT, ROLLBACK

```sql
BEGIN;
INSERT INTO orders (id, customer_id, ordered_on, status) VALUES (300, 5, '2026-04-08', 'paid');
INSERT INTO order_items (order_id, product_id, cups) VALUES (300, 6, 2);
UPDATE products SET stock = stock - 2 WHERE id = 6;
COMMIT;

SELECT name, stock FROM products WHERE id = 6;
```

| Letter | Promise | In the shop |
|---|---|---|
| **A**tomic | all or nothing | no order without items |
| **C**onsistent | the rules of the tables hold | no item without a product |
| **I**solated | others don't see half-finished work | the report never sees half an order |
| **D**urable | after COMMIT it is safe | a power cut doesn't matter |

In a program you put the three changes into a `try`. When something goes wrong, you send `ROLLBACK`. Most libraries do this for you, for example `with connection:` in Python.

> [!tip]
> Keep a transaction **short**. Never wait for a person, a payment page or an email inside it. The rows stay locked until you finish.

**→ Challenge: All or Nothing**

### Lab 10.3 — Insert or Update

```sql
CREATE TABLE visits (day TEXT PRIMARY KEY, people INTEGER NOT NULL);

INSERT INTO visits VALUES ('2026-04-08', 1)
  ON CONFLICT (day) DO UPDATE SET people = people + 1;
INSERT INTO visits VALUES ('2026-04-08', 1)
  ON CONFLICT (day) DO UPDATE SET people = people + 1;

SELECT * FROM visits;
```

The first one creates the row. The second one finds it and counts on. `excluded.people` would be the value you tried to insert. `ON CONFLICT … DO NOTHING` just ignores a repeated row.

**→ Challenge: Add or Increase**

### Lab 10.4 — When Two People Come at Once

| Time | Program A | Program B | `stock` |
|---|---|---|---|
| 1 | reads 10 | not started | 10 |
| 2 | calculates 9 | reads 10 | 10 |
| 3 | writes 9 | calculates 9 | 9 |
| 4 | finished | writes 9 | 9, but it should be 8 |

| Repair | How |
|---|---|
| Let the database calculate | `SET stock = stock - 1 WHERE stock >= 1` |
| Lock the row while you think | `SELECT … FOR UPDATE` (PostgreSQL, MySQL) |
| Notice the change | a column `version`: `… WHERE id = 6 AND version = 4` |

**→ Challenge: The Lost Cup**

> [!try]
> Where else can "two at once" hurt? Think of a coupon that may be used once, a seat in a bus, and a username. For the username one word in the table is enough. Which one?

**→ Challenge: Transaction isolation race condition**

---

## Chapter 11 — SQL in Your Program

> [!story]
> Until now you asked the questions yourself. From today a program asks, a thousand times a day, with texts typed by strangers. One of them types something clever into the search box. Kavi's rule: a stranger may put a **name** on the slip, but never write the order.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Values Go Separately | 11.1 |
| One Trip, Not a Hundred | 11.2 |
| Change Tables With Migrations | 11.3 |
| Which Database Should You Use? | 11.4 |

### Lab 11.1 — Values Go Separately

A program must never glue text into SQL. This is what the database gets when it does:

```sql
-- The program glued the typed text  x' OR '1'='1  between the quotes
SELECT name, city FROM customers WHERE name = 'x' OR '1'='1';
```

Everybody sees all customers. The repair is the same in every language: a **placeholder** in the SQL, and the value beside it.

| Language | Safe |
|---|---|
| Python | `db.execute("… WHERE name = ?", (name,))` |
| Node.js (pg) | `pool.query('… WHERE name = $1', [name])` |
| Java | `ps = con.prepareStatement("… WHERE name = ?"); ps.setString(1, name);` |
| PHP | `$st = $pdo->prepare('… WHERE name = ?'); $st->execute([$name]);` |

A placeholder works for **values** only, not for names of tables and columns. If users can choose the sort column, compare it with a list: `price`, `name`, nothing else.

**→ Challenge: The Open Window**

### Lab 11.2 — One Trip, Not a Hundred

```text
orders = SELECT * FROM orders LIMIT 100          1 trip
for each order:
    SELECT name FROM customers WHERE id = ?      100 trips
```

With 5 milliseconds for each trip, this page needs half a second only for waiting. One query does it all:

```sql
SELECT o.id, o.ordered_on, c.name
FROM orders o
JOIN customers c ON c.id = o.customer_id
ORDER BY o.id
LIMIT 100;
```

An **ORM** (SQLAlchemy, Hibernate, Eloquent, Prisma) hides the SQL, and with it this problem. Switch on the SQL log while you develop, and count the queries of each page.

**→ Challenge: One Page, 101 Queries**

**→ Challenge: ORM lazy-load N+1**

### Lab 11.3 — Change Tables With Migrations

A migration is a small, numbered SQL file. It is saved in git, and every computer runs the same files in the same order.

```sql
-- 001: add the column, optional, so that the old program still works
ALTER TABLE customers ADD COLUMN phone TEXT;

-- 002: fill the old rows
UPDATE customers SET phone = 'not known' WHERE phone IS NULL;

SELECT name, phone FROM customers;
```

In step 003 the column becomes required, after the new program is running everywhere.

| Change | Safe? |
|---|---|
| Add an optional column | yes |
| Add a table or an index | yes (for a big table in PostgreSQL: `CREATE INDEX CONCURRENTLY`) |
| Rename a column | no: add the new one, copy, change the program, remove the old one |
| Remove a column | only when no program reads it any more |

**→ Challenge: Add a Required Column**

### Lab 11.4 — Which Database Should You Use?

| Database | Good for |
|---|---|
| **SQLite** | one file: apps on a phone, tests, small tools, learning |
| **PostgreSQL** | the normal choice for a web project |
| **MySQL / MariaDB** | very common with PHP and WordPress |
| Redis | short-lived data: cache, counters, queues. Beside a real database |
| MongoDB | documents with changing shape, when you rarely need joins |

SQL is about 90 percent the same everywhere. These are the differences you will meet first:

| Topic | SQLite | PostgreSQL | MySQL |
|---|---|---|---|
| Counting id | `INTEGER PRIMARY KEY` | `GENERATED ALWAYS AS IDENTITY` | `AUTO_INCREMENT` |
| Placeholder in drivers | `?` | `$1` or `%s` | `?` or `%s` |
| Today | `date('now')` | `CURRENT_DATE` | `CURDATE()` |
| Insert or update | `ON CONFLICT` | `ON CONFLICT` | `ON DUPLICATE KEY UPDATE` |

A backup counts only if you have **restored** it once. Try it before you need it.

> [!try]
> Take the language of your roadmap and write a program with five lines: open a SQLite file, create a table, insert a row with a placeholder, read it, print it.

---

## Chapter 12 — Projects and Final Check

> [!story]
> On the last day of the month, Kavi hands you the laptop: "The accountant comes at six. I need the customer list, the days, and the names for the coupons." Nobody tells you which join to use. You take three sheets of paper and begin.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| How to Build a Big Query | 12.1 |
| Day by Day | 12.2 |
| Final Check | 12.3 |

### Lab 12.1 — How to Build a Big Query

1. **What is one row of the answer?** One customer? One day? Write it down first.
2. Which tables hold the data? Draw the way from one to the next.
3. Write the first step, run it, and **count the rows**.
4. Add one thing at a time.
5. Check one row by hand.

```sql
-- One row = one paid order. Is the total of order 101 right? 2 × 12 + 2 × 10 = 44
SELECT o.id, SUM(p.price * i.cups) AS total
FROM orders o
JOIN order_items i ON i.order_id = o.id
JOIN products p ON p.id = i.product_id
WHERE o.status = 'paid'
GROUP BY o.id;
```

**→ Challenge: Project: The Customer Report**

### Lab 12.2 — Day by Day

Here one row of the answer is **one day**. Make the rows that big first, and then use window functions.

**→ Challenge: Project: Day by Day**

### Lab 12.3 — Final Check

No hints and no solution. Read the three rules, and find the right place for each one: `JOIN`, `WHERE`, `HAVING` or `NOT EXISTS`.

**→ Challenge: Final Check: Who Should Get a Coupon?**

> [!ivlothaan]
> If you solved this one alone, you can answer nearly every question a shop, a school or an office asks its data. **SQL is over 50 years old and still in every job advert.** What you learned here won't go out of date next year.

> [!try]
> Install PostgreSQL or use SQLite on your own computer, and put in your own data: your expenses, your cricket scores, your books. Ask five questions you really want answered.
