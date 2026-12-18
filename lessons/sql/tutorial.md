# SQL & Databases: The Data Layer

> **Before you start:** This tutorial assumes you've completed the JavaScript module. You should be comfortable with arrays, objects, and loops — SQL concepts map directly onto those skills.

> **Data outlives code.** Frameworks come and go, but the relational database remains the bedrock of almost every serious application. Mastering SQL separates senior developers from the rest.

---

## Chapter 1 — What Is a Database, and Why Do We Need One?

### The Problem Without a Database

Imagine you're building a blog. You could store posts as JSON files:

```
/posts/post-1.json  { title: "Hello", author: "Alice", views: 142 }
/posts/post-2.json  { title: "React Tips", author: "Bob", views: 38 }
/posts/post-3.json  { title: "SQL Basics", author: "Alice", views: 901 }
```

**Find all posts by Alice.** You'd have to read every single file, parse each JSON, and check the author field. With 10 files: fine. With 1 million files: your server crashes.

**Questions that become hard:**
- "What are Alice's total views across all posts?"
- "Which authors wrote posts this week, sorted by views?"
- "Delete all posts by Bob but keep his comments."

A **relational database** solves this. Data is stored in structured **tables**, linked by relationships, and queried with **SQL** (Structured Query Language).

### Relational Databases vs. Everything Else

| Database Type | Examples | Best For |
|---|---|---|
| **Relational (SQL)** | PostgreSQL, MySQL, SQLite | Structured data, relationships, transactions |
| Document | MongoDB | Flexible schemas, nested data |
| Key-Value | Redis | Caching, sessions |
| Graph | Neo4j | Connections (social networks) |

> **90% of web apps use a relational database.** PostgreSQL is the modern standard for serious projects.

---

## Chapter 2 — Tables, Columns & Basic Queries

### The Basic Schema

A relational database stores data in **tables** (like spreadsheets). Every row is a record. Every column is a field.

**`users` table:**
| id | name | email | created_at |
|---|---|---|---|
| 1 | Alice | alice@example.com | 2023-01-01 |
| 2 | Bob | bob@example.com | 2023-01-05 |
| 3 | Carol | carol@example.com | 2023-02-10 |

**`orders` table:**
| id | user_id | amount | status | created_at |
|---|---|---|---|---|
| 100 | 1 | 45.00 | shipped | 2023-03-01 |
| 101 | 1 | 120.50 | pending | 2023-03-15 |
| 102 | 2 | 15.00 | shipped | 2023-03-02 |
| 103 | 3 | 89.99 | cancelled | 2023-03-10 |

The `user_id` column in `orders` is a **foreign key** — it references the `id` column in `users`. This is the "relation" in relational database.

### SELECT: Reading Data

```sql
-- The anatomy of a SELECT query:
-- SELECT [what columns] FROM [which table] WHERE [filter] ORDER BY [sort];

-- Get everything from a table
SELECT * FROM users;

-- Get specific columns only (prefer this over * in production)
SELECT name, email FROM users;

-- Filter rows with WHERE
SELECT name, email FROM users WHERE id = 1;

-- Filter with multiple conditions
SELECT * FROM orders WHERE status = 'shipped' AND amount > 50;

-- Sort results
SELECT name, email FROM users ORDER BY name ASC;
SELECT * FROM orders ORDER BY amount DESC;

-- Limit results (first 10 rows)
SELECT * FROM users LIMIT 10;

-- Skip rows (useful for pagination)
SELECT * FROM users LIMIT 10 OFFSET 20;  -- page 3 (rows 21-30)
```

### Try It — Basic SELECT

```sql
SELECT name, email FROM users WHERE id > 0 ORDER BY name ASC;
```

```sql
SELECT * FROM orders WHERE status = 'shipped' ORDER BY amount DESC;
```

### INSERT, UPDATE, DELETE

```sql
-- INSERT: add a new row
INSERT INTO users (name, email, created_at)
VALUES ('Dave', 'dave@example.com', NOW());

-- UPDATE: change existing rows
UPDATE users SET email = 'newalice@example.com' WHERE id = 1;

-- ⚠️ ALWAYS use WHERE with UPDATE and DELETE — without it you affect ALL rows!
UPDATE users SET email = 'bad@example.com';  -- changes EVERY user's email!

-- DELETE: remove rows
DELETE FROM users WHERE id = 3;

-- Delete without WHERE = wipe entire table!
-- DELETE FROM users;  -- ⚠️ Removes all rows!
```

### Try It — Query Simulation

```js
// Simulating SQL queries with JavaScript arrays
// This exact same logic runs in your database engine
var users = [
  { id: 1, name: "Alice", email: "alice@example.com", created_at: "2023-01-01" },
  { id: 2, name: "Bob",   email: "bob@example.com",   created_at: "2023-01-05" },
  { id: 3, name: "Carol", email: "carol@example.com", created_at: "2023-02-10" }
];

var orders = [
  { id: 100, user_id: 1, amount: 45.00,  status: "shipped"   },
  { id: 101, user_id: 1, amount: 120.50, status: "pending"   },
  { id: 102, user_id: 2, amount: 15.00,  status: "shipped"   },
  { id: 103, user_id: 3, amount: 89.99,  status: "cancelled" }
];

// SELECT * FROM orders WHERE status = 'shipped' ORDER BY amount DESC
var shipped = orders
  .filter(o => o.status === "shipped")
  .sort((a, b) => b.amount - a.amount);
console.log("Shipped orders:", JSON.stringify(shipped));

// SELECT name, email FROM users WHERE id > 1
var filtered = users
  .filter(u => u.id > 1)
  .map(u => ({ name: u.name, email: u.email }));
console.log("Users with id > 1:", JSON.stringify(filtered));

// SELECT COUNT(*) FROM orders
console.log("Total orders:", orders.length);
```

---

## Chapter 3 — JOINs: Combining Tables

A JOIN combines rows from two tables based on a matching column. This is the most powerful — and most misunderstood — SQL feature.

### INNER JOIN

Returns only rows that have a match in BOTH tables.

```sql
-- Get each order WITH the user's name
SELECT users.name, orders.amount, orders.status
FROM orders
INNER JOIN users ON orders.user_id = users.id;

-- Result:
-- name  | amount | status
-- Alice | 45.00  | shipped
-- Alice | 120.50 | pending
-- Bob   | 15.00  | shipped
-- Carol | 89.99  | cancelled

-- Note: if a user has NO orders, they don't appear in INNER JOIN results
```

### LEFT JOIN

Returns ALL rows from the LEFT table, plus matching rows from the right (NULL if no match).

```sql
-- Get ALL users AND their orders (even users with no orders)
SELECT users.name, orders.amount, orders.status
FROM users
LEFT JOIN orders ON users.id = orders.user_id;

-- Result (if Dave has no orders):
-- name  | amount | status
-- Alice | 45.00  | shipped
-- Alice | 120.50 | pending
-- Bob   | 15.00  | shipped
-- Carol | 89.99  | cancelled
-- Dave  | NULL   | NULL    ← Dave appears! Has no orders.
```

### Visual Diagram

```
 users table          orders table
 ┌──────────┐         ┌──────────┐
 │ Alice    │─────────│ order100 │
 │ Alice    │─────────│ order101 │
 │ Bob      │─────────│ order102 │
 │ Carol    │─────────│ order103 │
 │ Dave     │  ← LEFT JOIN keeps Dave even with no match
 └──────────┘         └──────────┘

INNER JOIN: only rows with matches on both sides
LEFT JOIN:  all left + matching right (NULL if no match)
RIGHT JOIN: all right + matching left (NULL if no match)
```

### Aliases: Cleaner Queries

```sql
-- Use aliases (AS) to shorten long table names
SELECT u.name, u.email, o.amount, o.status
FROM users AS u
LEFT JOIN orders AS o ON u.id = o.user_id
ORDER BY u.name, o.amount DESC;
```

### Try It — JOIN Simulation

```js
// Simulating INNER JOIN and LEFT JOIN in JavaScript
var users = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" },
  { id: 3, name: "Carol" },
  { id: 4, name: "Dave" }  // no orders
];

var orders = [
  { id: 100, user_id: 1, amount: 45.00,  status: "shipped" },
  { id: 101, user_id: 1, amount: 120.50, status: "pending" },
  { id: 102, user_id: 2, amount: 15.00,  status: "shipped" }
];

// INNER JOIN: only users who HAVE orders
var innerJoin = users
  .flatMap(u => {
    var userOrders = orders.filter(o => o.user_id === u.id);
    return userOrders.map(o => ({ name: u.name, amount: o.amount, status: o.status }));
  });
console.log("INNER JOIN result:", innerJoin.length, "rows");
innerJoin.forEach(r => console.log(" ", r.name, "$" + r.amount, r.status));

// LEFT JOIN: ALL users, NULL if no orders
console.log("\nLEFT JOIN result:");
users.forEach(u => {
  var userOrders = orders.filter(o => o.user_id === u.id);
  if (userOrders.length === 0) {
    console.log(" ", u.name, "| NULL (no orders)");
  } else {
    userOrders.forEach(o => console.log(" ", u.name, "| $" + o.amount, o.status));
  }
});
```

---

## Chapter 4 — Aggregation: COUNT, SUM, GROUP BY

Aggregation answers questions like "how many?", "what's the total?", "what's the average?".

### Aggregate Functions

```sql
-- COUNT: how many rows?
SELECT COUNT(*) FROM orders;                          -- total orders
SELECT COUNT(*) FROM orders WHERE status = 'shipped'; -- shipped only

-- SUM: total of a column
SELECT SUM(amount) FROM orders;                       -- total revenue
SELECT SUM(amount) FROM orders WHERE user_id = 1;     -- Alice's total spend

-- AVG: average value
SELECT AVG(amount) FROM orders;                       -- average order value

-- MIN / MAX
SELECT MIN(amount), MAX(amount) FROM orders;
```

### GROUP BY: Aggregating Per-Group

GROUP BY splits rows into groups and applies aggregate functions to each group.

```sql
-- Total spent per user
SELECT user_id, COUNT(*) AS order_count, SUM(amount) AS total_spent
FROM orders
GROUP BY user_id
ORDER BY total_spent DESC;

-- Result:
-- user_id | order_count | total_spent
-- 1       | 2           | 165.50
-- 3       | 1           | 89.99
-- 2       | 1           | 15.00
```

### HAVING: Filtering Groups

`WHERE` filters individual rows BEFORE grouping. `HAVING` filters groups AFTER aggregation.

```sql
-- Find users who spent MORE than $50 total (filter on aggregated result)
SELECT user_id, SUM(amount) AS total_spent
FROM orders
GROUP BY user_id
HAVING SUM(amount) > 50;   -- HAVING filters groups, not rows

-- ⚠️ Common mistake: using WHERE instead of HAVING for aggregates
-- SELECT user_id, SUM(amount) FROM orders
-- WHERE SUM(amount) > 50          -- ❌ ERROR: can't use aggregate in WHERE
-- GROUP BY user_id;
```

### The SQL Execution Order (Critical!)

SQL doesn't execute in the order you write it. The actual order:

```
1. FROM   — which table(s)?
2. JOIN   — combine tables
3. WHERE  — filter rows
4. GROUP BY — group the filtered rows
5. HAVING — filter the groups
6. SELECT — compute the output columns
7. ORDER BY — sort the output
8. LIMIT  — take top N rows
```

This is why `WHERE` can't use column aliases (they're defined in step 6, after WHERE runs at step 3) and why `HAVING` exists separately from `WHERE`.

### Try It — Aggregation

```sql
SELECT user_id, COUNT(*) AS order_count, SUM(amount) AS total_spent
FROM orders
GROUP BY user_id
ORDER BY total_spent DESC;
```

```js
// Same aggregation logic in JavaScript
var orders = [
  { id: 100, user_id: 1, amount: 45.00,  status: "shipped"   },
  { id: 101, user_id: 1, amount: 120.50, status: "pending"   },
  { id: 102, user_id: 2, amount: 15.00,  status: "shipped"   },
  { id: 103, user_id: 3, amount: 89.99,  status: "cancelled" }
];

// GROUP BY user_id, aggregate SUM and COUNT
var grouped = orders.reduce((acc, order) => {
  var key = order.user_id;
  if (!acc[key]) acc[key] = { user_id: key, order_count: 0, total_spent: 0 };
  acc[key].order_count++;
  acc[key].total_spent += order.amount;
  return acc;
}, {});

var result = Object.values(grouped)
  .sort((a, b) => b.total_spent - a.total_spent);

console.log("GROUP BY user_id, SUM(amount) DESC:");
result.forEach(r => {
  console.log("  user_id=" + r.user_id,
    "| orders=" + r.order_count,
    "| total=$" + r.total_spent.toFixed(2));
});

// HAVING: only users who spent > $50
var highSpenders = result.filter(r => r.total_spent > 50);
console.log("\nHAVING total_spent > 50:", highSpenders.map(r => "user " + r.user_id));
```

---

## Chapter 5 — Indexes & Performance

### What Is an Index?

A database index is like a book's index in the back: instead of reading every page to find "JavaScript", you look up the index → it tells you "page 147". Without an index, the database reads every single row (a "full table scan").

```sql
-- Without an index on user_id:
-- SELECT * FROM orders WHERE user_id = 1;
-- → Database reads ALL 10 million rows, checks each one ← O(n)

-- With an index on user_id:
-- → Database jumps directly to Alice's rows ← O(log n)

-- Create an index
CREATE INDEX idx_orders_user_id ON orders (user_id);

-- Multi-column index (covers both filters in one lookup)
CREATE INDEX idx_orders_status_created ON orders (status, created_at);
```

### The Index Trade-Off

| | Without Index | With Index |
|---|---|---|
| **SELECT** (reads) | Slow (full scan) | Fast (direct lookup) |
| **INSERT / UPDATE / DELETE** | Fast | Slower (must update index too) |
| **Disk space** | Less | More |

**Rule of thumb:** Add indexes on columns you frequently `WHERE`, `JOIN ON`, or `ORDER BY`. Don't index every column — write-heavy tables pay a high cost.

### The EXPLAIN Command (Query Profiling)

```sql
-- See HOW the database will execute your query
EXPLAIN SELECT * FROM orders WHERE user_id = 1;

-- Look for: "Seq Scan" (bad — full table scan) vs "Index Scan" (good)
-- EXPLAIN ANALYZE actually runs the query and shows real timing:
EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 1;
```

### Common Performance Traps

```sql
-- ❌ BAD: Function on indexed column defeats the index
SELECT * FROM orders WHERE UPPER(status) = 'SHIPPED';
-- → Full scan! The index is on status, not UPPER(status)

-- ✅ GOOD: Compare directly
SELECT * FROM orders WHERE status = 'shipped';

-- ❌ BAD: Leading wildcard search can't use index
SELECT * FROM users WHERE email LIKE '%@gmail.com';
-- → Full scan! Database can't skip to the middle of strings.

-- ✅ GOOD: Prefix search CAN use index
SELECT * FROM users WHERE email LIKE 'alice%';
-- → Uses index! Knows where 'alice...' starts.

-- ❌ BAD: Implicit type conversion breaks indexes
SELECT * FROM orders WHERE user_id = '1';  -- user_id is INTEGER but '1' is string
```

### Try It — Index Impact Simulation

```js
// Simulating the performance difference between indexed and unindexed lookups
var TOTAL_ROWS = 10000;

// Generate fake orders
var orders = Array.from({ length: TOTAL_ROWS }, (_, i) => ({
  id: i + 1,
  user_id: Math.floor(Math.random() * 100) + 1,
  amount: Math.round(Math.random() * 500 * 100) / 100
}));

// Build an "index" (like a B-tree lookup map)
var userIndex = orders.reduce((idx, order) => {
  if (!idx[order.user_id]) idx[order.user_id] = [];
  idx[order.user_id].push(order);
  return idx;
}, {});

var TARGET_USER = 42;

// WITHOUT index: scan entire table
var t1 = performance.now();
var fullScanResult = orders.filter(o => o.user_id === TARGET_USER);
var t2 = performance.now();

// WITH index: direct lookup
var t3 = performance.now();
var indexResult = userIndex[TARGET_USER] || [];
var t4 = performance.now();

console.log("Dataset size:", TOTAL_ROWS, "rows");
console.log("Full scan (no index):", (t2 - t1).toFixed(3) + "ms", "→", fullScanResult.length, "matches");
console.log("Index lookup:        ", (t4 - t3).toFixed(3) + "ms", "→", indexResult.length, "matches");
console.log("Speedup factor: ~" + Math.round((t2-t1)/(t4-t3+0.001)) + "x");
```

---

## Chapter 6 — Transactions & ACID

### What Is a Transaction?

A transaction is a group of SQL operations that either ALL succeed or ALL fail together. The classic example: bank transfer.

```sql
-- Transfer $100 from Alice (id=1) to Bob (id=2)

BEGIN;  -- Start transaction

UPDATE accounts SET balance = balance - 100 WHERE id = 1;  -- Debit Alice
UPDATE accounts SET balance = balance + 100 WHERE id = 2;  -- Credit Bob

-- If BOTH succeed:
COMMIT;

-- If ANYTHING goes wrong (error, crash, disk full):
ROLLBACK;  -- Both operations are undone — no money lost or created
```

Without a transaction: if the server crashes after debiting Alice but before crediting Bob, the $100 disappears.

### ACID Properties

Every serious database guarantees ACID:

| Property | Meaning | Example |
|---|---|---|
| **Atomicity** | All or nothing — no partial transactions | Transfer succeeds fully or not at all |
| **Consistency** | Data always follows defined rules (constraints) | Balance can't go negative if a CHECK constraint exists |
| **Isolation** | Transactions don't interfere with each other mid-flight | Two users buying the last item don't both get it |
| **Durability** | Committed data survives crashes | After COMMIT, the data is on disk |

### Try It — Transaction Simulation

```js
// Simulating transaction atomicity in JavaScript
var accounts = [
  { id: 1, name: "Alice", balance: 500 },
  { id: 2, name: "Bob",   balance: 200 }
];

function transfer(fromId, toId, amount) {
  // Snapshot current state (for rollback)
  var snapshot = accounts.map(a => ({ ...a }));

  try {
    var from = accounts.find(a => a.id === fromId);
    var to   = accounts.find(a => a.id === toId);

    if (!from || !to) throw new Error("Account not found");
    if (from.balance < amount) throw new Error("Insufficient funds");

    // "BEGIN"
    from.balance -= amount;  // Debit
    to.balance   += amount;  // Credit
    // "COMMIT" — both succeeded, no rollback needed

    console.log("✅ Transfer complete: $" + amount + " from " + from.name + " to " + to.name);
  } catch (err) {
    // "ROLLBACK" — restore snapshot
    accounts.length = 0;
    snapshot.forEach(a => accounts.push(a));
    console.log("❌ Transaction rolled back:", err.message);
  }

  console.log("  Alice: $" + accounts[0].balance, "| Bob: $" + accounts[1].balance);
}

transfer(1, 2, 100);    // ✅ valid transfer
transfer(1, 2, 1000);   // ❌ insufficient funds — rolled back
```

---

## Chapter 7 — The N+1 Query Problem

This is the most common performance bug in any backend that uses an ORM (Object-Relational Mapper like Prisma, TypeORM, Sequelize, SQLAlchemy, or ActiveRecord).

### The Problem

```javascript
// ❌ BAD: N+1 queries
// Query 1: get all users
const users = await User.findAll();   // 1 query

for (const user of users) {
  // Query 2, 3, 4... N: separate query for each user's orders
  const orders = await Order.findAll({ where: { userId: user.id } });
  // With 100 users = 101 total queries!
  // With 1000 users = 1001 total queries!
  console.log(user.name, orders.length);
}
```

With a slow database (even 5ms per query), 1000 users = 1001 queries × 5ms = **5 seconds** just for this page.

### The Fix: Eager Loading (One JOIN Query)

```javascript
// ✅ GOOD: 1 query total (JOIN under the hood)
const users = await User.findAll({
  include: [{ model: Order }]   // fetch all orders in the same query
});

// users[0].orders is already populated — no extra queries!
for (const user of users) {
  console.log(user.name, user.orders.length);
}
```

```sql
-- What the ORM generates under the hood:
SELECT users.*, orders.*
FROM users
LEFT JOIN orders ON orders.user_id = users.id;
-- 1 query. Done.
```

### Try It — N+1 Visualizer

```js
// Watch the query count grow with N+1 vs stay flat with eager loading
var users = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  name: ["Alice","Bob","Carol","Dave","Eve","Frank","Grace","Hank"][i]
}));

var allOrders = users.flatMap(u =>
  Array.from({ length: Math.floor(Math.random() * 4) }, (_, j) => ({
    userId: u.id, item: "Item " + (j + 1)
  }))
);

console.log("=== N+1 PROBLEM ===");
var n1QueryCount = 1; // initial "get all users"
console.log("Query 1: SELECT * FROM users → " + users.length + " users");

users.forEach(user => {
  var orders = allOrders.filter(o => o.userId === user.id);
  n1QueryCount++;
  console.log("Query " + n1QueryCount + ": SELECT * FROM orders WHERE user_id=" + user.id +
    " → " + orders.length + " orders for " + user.name);
});
console.log("TOTAL QUERIES:", n1QueryCount, "(with 100 users this is 101!)");

console.log("\n=== EAGER LOADING (JOIN) ===");
var joined = users.map(u => ({
  ...u,
  orders: allOrders.filter(o => o.userId === u.id)
}));
console.log("Query 1: SELECT users.*, orders.* FROM users LEFT JOIN orders ON ...");
console.log("TOTAL QUERIES: 1 — got ALL data for", joined.length, "users in one shot");
```

---

## Chapter 8 — SQL Injection (The Most Critical Security Bug)

SQL injection is the #1 cause of data breaches worldwide. Every developer must understand this before writing any backend code.

### How It Happens

```javascript
// ❌ DANGEROUS: building queries by string concatenation
const userInput = "1 OR 1=1";

const query = `SELECT * FROM users WHERE id = ${userInput}`;
// Becomes: SELECT * FROM users WHERE id = 1 OR 1=1
// Returns ALL users! 1=1 is always true.

// Even worse:
const maliciousInput = "1; DROP TABLE users;--";
const query2 = `DELETE FROM orders WHERE id = ${maliciousInput}`;
// Becomes: DELETE FROM orders WHERE id = 1; DROP TABLE users;--
// Deletes your entire users table!
```

### The Fix: Parameterized Queries

```javascript
// ✅ SAFE: parameterized query — user input is NEVER part of the SQL string
// The database treats the parameter as DATA, not as SQL code

// Node.js with pg (PostgreSQL):
const result = await db.query(
  'SELECT * FROM users WHERE id = $1',   // $1 is a placeholder
  [userInput]                             // value is passed separately
);

// Node.js with mysql2:
const [rows] = await db.execute(
  'SELECT * FROM users WHERE id = ?',    // ? is a placeholder
  [userInput]
);

// ORM (Prisma / Sequelize) — automatically parameterized:
const user = await User.findOne({ where: { id: userId } }); // always safe
```

The database receives the SQL template and the values separately. No matter what the user types in `userInput`, it's treated as a string value — never executed as SQL code.

### Try It — SQL Injection Demo

```js
// Demonstrating the difference between vulnerable and safe query building
function buildQueryVulnerable(userId) {
  // ❌ String concatenation — user can inject anything
  return `SELECT * FROM users WHERE id = ${userId}`;
}

function buildQuerySafe(userId) {
  // ✅ Parameterized — value is separate from SQL template
  return { sql: "SELECT * FROM users WHERE id = ?", params: [userId] };
}

var normalInput = "1";
var maliciousInput = "1 OR 1=1";
var dropInput = "1; DROP TABLE users;--";

console.log("=== Vulnerable (string concat) ===");
console.log("Normal:    ", buildQueryVulnerable(normalInput));
console.log("Malicious: ", buildQueryVulnerable(maliciousInput));
console.log("Dangerous: ", buildQueryVulnerable(dropInput));

console.log("\n=== Safe (parameterized) ===");
var safe = buildQuerySafe(maliciousInput);
console.log("SQL template:", safe.sql);
console.log("Param value: ", JSON.stringify(safe.params));
console.log("→ Database receives the injection attempt as a plain string, not as SQL code");
console.log("→ Query returns 0 rows (no user has id='1 OR 1=1' as a literal string)");
```

---

## Chapter 8B — Subqueries and CTEs (Advanced Queries)

Sometimes you need to query the results of another query. 

### The Old Way: Nested Subqueries
```sql
-- Find users whose total order amount is greater than the average total order amount
SELECT user_id, total_spent
FROM (
  SELECT user_id, SUM(amount) as total_spent
  FROM orders
  GROUP BY user_id
) as user_totals
WHERE total_spent > (
  SELECT AVG(amount) FROM orders
);
```
*(Nested subqueries get incredibly hard to read very quickly).*

### The Modern Way: CTEs (Common Table Expressions)
A CTE acts like a temporary table that exists just for the duration of the query. You define it at the top using the `WITH` keyword. It makes SQL read top-to-bottom like regular code.

```sql
WITH UserTotals AS (
  SELECT user_id, SUM(amount) as total_spent
  FROM orders
  GROUP BY user_id
),
AverageOrder AS (
  SELECT AVG(amount) as avg_amt FROM orders
)

SELECT u.name, t.total_spent
FROM UserTotals t
JOIN users u ON u.id = t.user_id
JOIN AverageOrder a ON 1=1
WHERE t.total_spent > a.avg_amt;
```

---

## Chapter 8C — Window Functions (Expert Analytics)

Window functions allow you to perform calculations across a set of rows related to the current row **WITHOUT grouping them**.

When you use `GROUP BY`, you collapse the rows. When you use a Window Function (like `OVER()`), you keep the original rows but append a new calculated column.

### Example: Running Totals and Rankings

```sql
SELECT 
  id,
  user_id,
  amount,
  created_at,
  -- 1. Running Total: Sum amount over time, partitioned by each user
  SUM(amount) OVER (
    PARTITION BY user_id 
    ORDER BY created_at
  ) as running_total_for_user,

  -- 2. Rank: Rank this user's orders by amount (highest first)
  RANK() OVER (
    PARTITION BY user_id 
    ORDER BY amount DESC
  ) as order_size_rank

FROM orders;
```

**Why this is magic:** 
Without Window Functions, calculating a running total requires a hideous self-join that kills performance. With `OVER (PARTITION BY ...)`, the database does it instantly in a single pass.

---

## Chapter 9 — Mini Project: Query a Real Dataset

Combine everything you've learned into one chained query.

```sql
-- Find the top 3 highest-spending users who placed orders this month,
-- including their email and order count, excluding cancelled orders

SELECT
  u.name,
  u.email,
  COUNT(o.id)    AS order_count,
  SUM(o.amount)  AS total_spent
FROM users AS u
INNER JOIN orders AS o ON u.id = o.user_id
WHERE
  o.status != 'cancelled'
  AND o.created_at >= DATE_TRUNC('month', NOW())
GROUP BY u.id, u.name, u.email
HAVING SUM(o.amount) > 0
ORDER BY total_spent DESC
LIMIT 3;
```

### Breaking It Down (SQL Execution Order)

```
Step 1 — FROM users AS u
         → Start with the users table

Step 2 — INNER JOIN orders AS o ON u.id = o.user_id
         → Attach each user's orders

Step 3 — WHERE o.status != 'cancelled' AND o.created_at >= ...
         → Remove cancelled orders and old orders

Step 4 — GROUP BY u.id, u.name, u.email
         → One group per user

Step 5 — HAVING SUM(o.amount) > 0
         → Remove any users with $0 total (edge case)

Step 6 — SELECT u.name, u.email, COUNT(o.id), SUM(o.amount)
         → Compute the output columns

Step 7 — ORDER BY total_spent DESC
         → Highest spenders first

Step 8 — LIMIT 3
         → Top 3 only
```

### Try It — Full Pipeline

```js
// Implementing the full SQL pipeline in JavaScript
var users = [
  { id: 1, name: "Alice", email: "alice@example.com" },
  { id: 2, name: "Bob",   email: "bob@example.com"   },
  { id: 3, name: "Carol", email: "carol@example.com" },
  { id: 4, name: "Dave",  email: "dave@example.com"  }
];

var orders = [
  { id: 100, user_id: 1, amount: 45.00,  status: "shipped",   created_at: "2026-07-01" },
  { id: 101, user_id: 1, amount: 120.50, status: "pending",   created_at: "2026-07-05" },
  { id: 102, user_id: 2, amount: 15.00,  status: "shipped",   created_at: "2026-07-02" },
  { id: 103, user_id: 3, amount: 89.99,  status: "cancelled", created_at: "2026-07-03" },
  { id: 104, user_id: 4, amount: 210.00, status: "shipped",   created_at: "2026-07-08" },
  { id: 105, user_id: 2, amount: 55.00,  status: "shipped",   created_at: "2026-07-09" }
];

var CURRENT_MONTH = "2026-07";

// Step 1-3: JOIN + WHERE
var activeOrders = orders.filter(o =>
  o.status !== "cancelled" &&
  o.created_at.startsWith(CURRENT_MONTH)
);

// Step 4-5: GROUP BY + HAVING
var grouped = {};
activeOrders.forEach(o => {
  if (!grouped[o.user_id]) grouped[o.user_id] = { order_count: 0, total_spent: 0 };
  grouped[o.user_id].order_count++;
  grouped[o.user_id].total_spent += o.amount;
});

// Step 6: SELECT with JOIN back to users
var result = Object.entries(grouped)
  .filter(([uid, g]) => g.total_spent > 0)                         // HAVING
  .map(([uid, g]) => {
    var user = users.find(u => u.id === parseInt(uid));
    return { name: user.name, email: user.email, ...g };
  })
  .sort((a, b) => b.total_spent - a.total_spent)                    // ORDER BY
  .slice(0, 3);                                                      // LIMIT 3

console.log("Top 3 spenders this month:");
result.forEach((r, i) => {
  console.log(
    (i+1) + ".", r.name,
    "| " + r.order_count + " orders",
    "| $" + r.total_spent.toFixed(2)
  );
});
```

---

## Chapter 10 — What's Next?

You now understand the fundamentals that power every serious web application:

- ✅ **Tables & SELECT** — structure data and query it
- ✅ **JOINs** — combine related tables (INNER, LEFT)
- ✅ **Aggregation** — COUNT, SUM, GROUP BY, HAVING
- ✅ **Execution order** — FROM → WHERE → GROUP → HAVING → SELECT → ORDER → LIMIT
- ✅ **Indexes** — why queries are slow and how to fix them
- ✅ **Transactions** — atomicity and the ACID guarantee
- ✅ **N+1 problem** — the most common ORM performance bug
- ✅ **SQL injection** — why parameterized queries are non-negotiable

**The SQL challenges** will test you on exactly these patterns — JOINs that return unexpected results, GROUP BY vs WHERE confusion, the N+1 trap, and injection vulnerabilities.

---

## Chapter 8 — Database Normalization

Normalization eliminates duplicate data and prevents anomalies when inserting, updating, or deleting. The three most common forms solve predictable problems.

### First Normal Form (1NF): Atomic Columns

Each column must hold a single value — no lists, no JSON blobs.

```sql
-- ❌ VIOLATES 1NF: Multiple values in one column
CREATE TABLE orders (
  id INT PRIMARY KEY,
  items VARCHAR(500) -- "widget,gadget,thing"
);

-- ✅ 1NF: Each value in its own row
CREATE TABLE order_items (
  order_id INT,
  item_name VARCHAR(100),
  quantity INT,
  PRIMARY KEY (order_id, item_name)
);
```

### Second Normal Form (2NF): No Partial Dependencies

Every non-key column must depend on the **entire** primary key, not just part of it. This only matters for composite primary keys.

```sql
-- ❌ VIOLATES 2NF: product_name depends only on product_id, not on (order_id, product_id)
CREATE TABLE order_details (
  order_id INT,
  product_id INT,
  product_name VARCHAR(100), -- depends only on product_id
  quantity INT,
  PRIMARY KEY (order_id, product_id)
);

-- ✅ 2NF: Split into two tables
CREATE TABLE products (
  id INT PRIMARY KEY,
  name VARCHAR(100)
);

CREATE TABLE order_details (
  order_id INT,
  product_id INT,
  quantity INT,
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
```

### Third Normal Form (3NF): No Transitive Dependencies

Non-key columns must not depend on other non-key columns.

```sql
-- ❌ VIOLATES 3NF: city and zip depend on warehouse_id, not on order_id
CREATE TABLE orders (
  id INT PRIMARY KEY,
  product VARCHAR(100),
  warehouse_id INT,
  warehouse_city VARCHAR(100), -- transitive
  warehouse_zip VARCHAR(10)    -- transitive
);

-- ✅ 3NF: Extract warehouse into its own table
CREATE TABLE warehouses (
  id INT PRIMARY KEY,
  city VARCHAR(100),
  zip VARCHAR(10)
);

CREATE TABLE orders (
  id INT PRIMARY KEY,
  product VARCHAR(100),
  warehouse_id INT,
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id)
);
```

### Denormalization: When to Break the Rules

Normalization saves storage and prevents anomalies but can slow reads (more JOINs). Denormalization trades write safety for read speed:

```sql
-- ✅ DENORMALIZED: Deliberately duplicate data for read performance
-- A dashboard that shows order counts by warehouse city 1000x/sec
-- avoids joining orders → warehouses on every query
ALTER TABLE orders ADD COLUMN warehouse_city VARCHAR(100);
```

**Rule of thumb:** Start normalized (3NF). Denormalize only when profiling proves a JOIN is a bottleneck. Premature denormalization is technical debt.

Pass the SQL challenges, then unlock **DevOps**, **Testing**, and **Security** tracks.
