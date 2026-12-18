# Node.js: JavaScript on the Server

> **Node.js allows you to run JavaScript outside the browser.** Built on Chrome's V8 JavaScript engine, it enables developers to build scalable network applications, APIs, and backend services using the same language they use for the frontend.

---

## Chapter 1 — The Node Environment & Setup

Node doesn't have a `window` or `document` object like the browser. Instead, it gives you access to the file system, network protocols, and the operating system.

### Initializing a Project

Every Node project starts with `package.json`. It tracks your dependencies and scripts.

```bash
# 1. Initialize a new Node project (creates package.json)
npm init -y

# 2. Install Express (our web framework) and dotenv (for environment variables)
npm install express dotenv

# 3. Install nodemon for development (auto-restarts server on save)
npm install --save-dev nodemon
```

### The `package.json`

Update your `package.json` scripts to make development easier. Also add `"type": "module"` if you want to use modern ES imports instead of `require()`.

```json
{
  "name": "my-node-api",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "dotenv": "^16.3.1",
    "express": "^4.18.2"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

### Environment Variables (`.env`)

Never hardcode secrets (like database passwords or API keys) into your code. Use a `.env` file instead.

```env
# .env file
PORT=3000
DATABASE_URL=mongodb://localhost:27017/myapp
SECRET_KEY=my_super_secret_key
```

```javascript
// server.js
import 'dotenv/config'; // Automatically loads .env variables into process.env

console.log("Starting server on port:", process.env.PORT);
```

---

## Chapter 2 — Express.js Servers & Routing

While Node has a built-in `http` module, almost everyone uses **Express.js** to build web servers and APIs because it makes routing trivial.

### Building a Basic API

```javascript
import express from 'express';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse incoming JSON bodies
app.use(express.json());

// A simple GET route
app.get('/', (req, res) => {
  res.send('Welcome to my API!');
});

// A GET route with dynamic URL parameters
app.get('/users/:id', (req, res) => {
  const userId = req.params.id; // Extract from URL
  res.json({ id: userId, name: "Alice" });
});

// A POST route (creating data)
app.post('/users', (req, res) => {
  const newUser = req.body; // Extract JSON from request body
  
  if (!newUser.name) {
    return res.status(400).json({ error: "Name is required" });
  }
  
  // Send 201 Created status
  res.status(201).json({ message: "User created", user: newUser });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
```

### Try It — Simulated Express Router

```js
// Express concepts in the browser
var routes = {};

function get(path, handler) { routes[path] = handler; }
function post(path, handler) { routes[path] = handler; }

function request(method, path) {
  var handler = routes[path];
  if (!handler) { console.log("404 —", method, path, "not found"); return; }
  var res = { json: function(d) { console.log("→", JSON.stringify(d)); }, send: function(m) { console.log("→", m); } };
  handler({ params: {}, query: {}, body: {} }, res);
}

get("/", function(req, res) { res.send("API Home"); });
post("/users", function(req, res) { res.json({ created: true }); });

request("GET", "/");
request("POST", "/users");
request("GET", "/nowhere");
```

### Testing APIs with curl

You don't need a browser to test an API. You can use the terminal command `curl`.

```bash
# Test a GET request
curl http://localhost:3000/users/1

# Test a POST request with JSON
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Bob", "role":"Admin"}'
```

---

## Chapter 3 — Middleware & Error Handling

Middleware functions sit between the incoming request and the final route handler. They can modify the request, execute code, or end the response cycle.

### Writing Custom Middleware

```javascript
// A simple logging middleware
const logger = (req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  
  // You MUST call next() to pass control to the next middleware/route,
  // otherwise the request hangs forever!
  next(); 
};

// Global middleware (runs on EVERY request)
app.use(logger);

// Route-specific middleware
const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader !== 'Bearer my-secret-token') {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};

app.get('/protected', requireAuth, (req, res) => {
  res.json({ secretData: "You made it!" });
});
```

### Try It — Middleware Pipeline

```js
// A middleware pipeline — like Express, each step can modify the request
function createPipeline() {
  var middlewares = [];
  return {
    use: function(fn) { middlewares.push(fn); },
    run: function(req) {
      var idx = 0;
      function next() {
        if (idx < middlewares.length) {
          middlewares[idx++](req, next);
        }
      }
      next();
      return req;
    }
  };
}

var app = createPipeline();
app.use(function(req, next) { req.timestamp = Date.now(); console.log("1. Logger"); next(); });
app.use(function(req, next) { req.auth = true; console.log("2. Auth"); next(); });
app.use(function(req, next) { req.data = { user: "Alice" }; console.log("3. Data Loader"); next(); });

var result = app.run({});
console.log("Final Request:", JSON.stringify(result, null, 2));
```

### Global Error Handling

Express allows you to catch errors gracefully instead of crashing the server.

```javascript
// 1. A route that intentionally throws an error
app.get('/error', (req, res, next) => {
  try {
    throw new Error("Database connection failed!");
  } catch (err) {
    // Pass the error to the global handler
    next(err);
  }
});

// 2. Global Error Handling Middleware (must be the LAST app.use())
// Notice it has 4 parameters: (err, req, res, next)
app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR CAUGHT:", err.message);
  
  res.status(500).json({
    status: "error",
    message: err.message || "Internal Server Error"
  });
});
```

---

## Chapter 4 — The Event Loop & Async I/O

Node.js is famous for being "Single-Threaded and Non-Blocking". How does it handle thousands of concurrent users with only one thread? **The Event Loop.**

### How it Works

```text
       Incoming Requests
              │
              ▼
 ┌─────────────────────────┐
 │     V8 Main Thread      │ (Executes JS synchronously)
 │       (Call Stack)      │ 
 └────────────┬────────────┘
              │ 
        Async I/O Task (e.g. fs.readFile, db.query)
              │
              ▼
 ┌─────────────────────────┐
 │       Worker Pool       │ (C++ Threads hidden in the OS)
 │     (libuv handles this)│ 
 └────────────┬────────────┘
              │ Task Finishes!
              ▼
 ┌─────────────────────────┐
 │       Event Queue       │ (Holds callbacks ready to run)
 └────────────┬────────────┘
              │ 
              │ The Event Loop constantly checks:
              │ "Is the Call Stack empty? Yes? Move callback up!"
              ▼
 ┌─────────────────────────┐
 │     V8 Main Thread      │ (Executes the callback)
 └─────────────────────────┘
```

When you call an async function like reading from a database, Node offloads the heavy lifting to the OS (Worker Pool). The main thread immediately continues handling the next user's request. When the database finishes, the callback is pushed back to the Event Loop to be executed. **This is why Node is incredibly fast for I/O heavy tasks!**

---

## Chapter 5 — Multi-Step Project: Task API

Let's build a fully functional REST API for a Task Manager.

### Step 1: Setup and Basic Routes

Create a file named `server.js`.

```javascript
import express from 'express';
import 'dotenv/config';

const app = express();
app.use(express.json());

// In-memory "database"
let tasks = [
  { id: 1, title: "Learn Node", completed: true },
  { id: 2, title: "Master Express", completed: false }
];
let nextId = 3;

// GET all tasks
app.get('/tasks', (req, res) => {
  res.json(tasks);
});

// GET single task
app.get('/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ error: "Task not found" });
  res.json(task);
});
```

### Step 2: Creating and Validating Data

```javascript
// POST new task
app.post('/tasks', (req, res) => {
  const { title } = req.body;
  
  // Validation
  if (!title || typeof title !== 'string') {
    return res.status(400).json({ error: "Title is required and must be a string" });
  }
  
  const newTask = {
    id: nextId++,
    title: title.trim(),
    completed: false
  };
  
  tasks.push(newTask);
  res.status(201).json(newTask);
});
```

### Step 3: Updating and Deleting

```javascript
// PUT update task
app.put('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const taskIndex = tasks.findIndex(t => t.id === id);
  
  if (taskIndex === -1) {
    return res.status(404).json({ error: "Task not found" });
  }
  
  // Merge existing task with new body data
  tasks[taskIndex] = {
    ...tasks[taskIndex],
    ...req.body,
    id: id // Ensure ID cannot be changed
  };
  
  res.json(tasks[taskIndex]);
});

// DELETE task
app.delete('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const initialLength = tasks.length;
  
  tasks = tasks.filter(t => t.id !== id);
  
  if (tasks.length === initialLength) {
    return res.status(404).json({ error: "Task not found" });
  }
  
  res.status(204).send(); // 204 No Content
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Task API running on port ${PORT}`));
```

Test it with curl:
`curl -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d '{"title":"Write documentation"}'`

---

## Chapter 6 — Authentication: JWT & Sessions

Almost every API needs to know WHO is calling it. Authentication verifies identity; authorization controls what they can do.

### JWT (JSON Web Tokens)

A JWT is a self-contained token. It contains a JSON payload signed by the server. The client sends it on every request.

```javascript
import jwt from 'jsonwebtoken';

// Sign a token (server does this on login)
const token = jwt.sign(
  { userId: 42, role: 'admin' },
  process.env.SECRET_KEY,
  { expiresIn: '24h' }
);

// Verify a token (server does this on every protected request)
try {
  const decoded = jwt.verify(token, process.env.SECRET_KEY);
  // decoded = { userId: 42, role: 'admin', iat: ..., exp: ... }
} catch (err) {
  // Token expired or tampered with
}
```

### Auth Middleware Pattern

```javascript
function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed token' });
  }
  try {
    const token = header.split(' ')[1];
    req.user = jwt.verify(token, process.env.SECRET_KEY);
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

// Protect a route
app.get('/profile', authenticate, (req, res) => {
  res.json({ user: req.user, message: 'This is protected data' });
});
```

### Session-Based Auth (Alternative)

JWT is stateless (no server storage needed). Sessions store state server-side:

```javascript
import session from 'express-session';

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: true, sameSite: 'strict', maxAge: 24 * 60 * 60 * 1000 }
}));

// Session data stored server-side, only session ID in the cookie
app.post('/login', (req, res) => {
  req.session.userId = 42;
  res.json({ message: 'Logged in' });
});

app.get('/profile', (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
  res.json({ userId: req.session.userId });
});
```

> **Rule of thumb:** JWT for APIs (mobile apps, SPAs), sessions for server-rendered apps. Both need httpOnly cookies and CSRF protection in browsers.

---

## Chapter 7 — The N+1 Query Problem

The N+1 problem is the most common performance killer in backend APIs. You fetch a list of items (1 query), then loop through them to fetch related data for each (N more queries).

### The Problem

```javascript
// N+1: 1 query for posts + N queries for authors
app.get('/posts', async (req, res) => {
  const posts = await db.query('SELECT * FROM posts'); // 1 query
  for (const post of posts) { // N iterations = N queries
    const [author] = await db.query('SELECT * FROM users WHERE id = ?', [post.user_id]);
    post.author = author;
  }
  res.json(posts);
});
```

With 100 posts, this makes 101 database round-trips. Each round-trip adds 1-5ms latency.

### The Fix: JOIN or Batching

```javascript
// Fix 1: JOIN — one query returns everything
app.get('/posts', async (req, res) => {
  const posts = await db.query(`
    SELECT p.*, u.name AS author_name, u.email AS author_email
    FROM posts p
    JOIN users u ON p.user_id = u.id
  `); // 1 query
  res.json(posts);
});

// Fix 2: Batching (DataLoader pattern) — 1 + 1 = 2 queries
app.get('/posts', async (req, res) => {
  const posts = await db.query('SELECT * FROM posts'); // 1
  const userIds = [...new Set(posts.map(p => p.user_id))];
  const users = await db.query('SELECT * FROM users WHERE id IN (?)', [userIds]); // 1
  const userMap = Object.fromEntries(users.map(u => [u.id, u]));
  posts.forEach(p => { p.author = userMap[p.user_id]; });
  res.json(posts);
});
```

### Try It — N+1 Simulator

```js
// Compare N+1 vs batched query performance
function simulateQueries(count) {
  var n1Total = 0, batchTotal = 0;
  for (var i = 0; i < count; i++) {
    n1Total += 2 + Math.random() * 3;     // 2-5ms per query
    batchTotal += 2 + Math.random() * 3;
  }
  // N+1: 1 initial + N individual
  var n1 = 1 * 3 + count * n1Total / count;
  // Batched: 1 initial + 1 batch
  var batch = 1 * 3 + 1 * (batchTotal / count);
  console.log("N+1 (" + (count + 1) + " queries): " + n1.toFixed(1) + "ms");
  console.log("Batched (2 queries):     " + batch.toFixed(1) + "ms");
  console.log("Speedup: " + (n1 / batch).toFixed(1) + "x faster");
}
simulateQueries(50);
```

**Key insight:** Every round-trip to the database costs ~2-5ms. JOINs or batched queries reduce round-trips from N+1 to just 1 or 2.

---

## Chapter 8 — Race Conditions & Concurrency

Race conditions happen when two requests read and write the same data at the same time, and the second write overwrites the first without seeing it.

### The Classic Bug: Inventory Deduction

```javascript
// ❌ RACE CONDITION: Two users buy the last item simultaneously
app.post('/orders', async (req, res) => {
  const product = await db.query('SELECT stock FROM products WHERE id = ?', [req.body.productId]);
  if (product.stock <= 0) return res.status(400).json({ error: 'Out of stock' });

  // BOTH requests pass this check before either deducts!
  await db.query('UPDATE products SET stock = stock - 1 WHERE id = ?', [req.body.productId]);
  // stock becomes -1, not 0 — oversold!
});
```

### Fix 1: Atomic Operations

```javascript
// ✅ ATOMIC: Decrement and check in one operation
app.post('/orders', async (req, res) => {
  const result = await db.query(
    'UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0',
    [req.body.productId]
  );
  if (result.affectedRows === 0) {
    return res.status(400).json({ error: 'Out of stock' });
  }
  // Order confirmed — stock was decremented atomically
});
```

### Fix 2: Database Transactions

```javascript
// ✅ TRANSACTION: All-or-nothing with proper isolation
app.post('/orders', async (req, res) => {
  const trx = await db.beginTransaction();
  try {
    const [product] = await trx.query('SELECT stock FROM products WHERE id = ? FOR UPDATE', [req.body.productId]);
    if (product.stock <= 0) throw new Error('Out of stock');

    await trx.query('UPDATE products SET stock = stock - 1 WHERE id = ?', [req.body.productId]);
    await trx.query('INSERT INTO orders (product_id, user_id) VALUES (?, ?)', [req.body.productId, req.user.id]);

    await trx.commit();
    res.json({ success: true });
  } catch (err) {
    await trx.rollback();
    res.status(400).json({ error: err.message });
  }
});
```

> **The `FOR UPDATE` clause** locks the row for the duration of the transaction. No other transaction can read (with lock) or write that row until the first transaction commits.

### Try It — Race Condition Visualizer

```js
// Simulate concurrent requests to demonstrate race conditions
function simulateRace() {
  var stock = 1;
  var request1Reached = false;

  function buy(user) {
    if (stock <= 0) { console.log(user + ": ❌ Out of stock"); return; }
    // Simulate async gap where both requests pass the check
    if (!request1Reached) {
      request1Reached = true;
      console.log(user + ": ✅ Stock available (" + stock + ")");
      // Request 2 sneaks in here
      setTimeout(function() { stock--; console.log(user + ": ✅ Deducted. Stock now " + stock); }, 10);
    } else {
      console.log(user + ": ✅ Stock available (" + stock + ") — BUT it's already sold!");
      // Both deduct — stock goes negative!
      setTimeout(function() { stock--; console.log(user + ": ❌ Oversold! Stock now " + stock); }, 5);
    }
  }

  buy("User A");
  buy("User B");
}
simulateRace();
```

---

## Chapter 9 — WebSockets & Real-Time

WebSockets keep a persistent connection open between client and server. Both sides can send messages at any time — no polling needed.

### Setting Up WebSocket Server

```javascript
import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (ws) => {
  console.log('Client connected');

  // Send a welcome message
  ws.send(JSON.stringify({ type: 'welcome', message: 'Connected!' }));

  // Handle incoming messages
  ws.on('message', (data) => {
    const msg = JSON.parse(data.toString());
    console.log('Received:', msg);

    // Echo back
    ws.send(JSON.stringify({ type: 'echo', payload: msg }));
  });

  ws.on('close', () => console.log('Client disconnected'));
});
```

### Broadcasting to All Clients

```javascript
function broadcast(wss, message) {
  const data = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) { // WebSocket.OPEN
      client.send(data);
    }
  });
}

// Broadcast when a new task is created
app.post('/tasks', async (req, res) => {
  const task = await createTask(req.body);
  broadcast(wss, { type: 'task:created', task });
  res.status(201).json(task);
});
```

### Client-Side WebSocket

```javascript
const ws = new WebSocket('ws://localhost:8080');

ws.onopen = () => console.log('Connected');
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'task:created') {
    appendTaskToList(data.task);
  }
};
ws.onclose = () => console.log('Disconnected');
```

### Express + WebSocket Together

You can run both HTTP and WebSocket on the same port using the `http` server:

```javascript
import { createServer } from 'http';
import { WebSocketServer } from 'ws';

const server = createServer(app);
const wss = new WebSocketServer({ server });

server.listen(PORT, () => console.log(`Server + WS on port ${PORT}`));
```

---

## Chapter 10 — GraphQL APIs

GraphQL lets clients request exactly the data they need — no over-fetching, no under-fetching.

### Schema & Resolvers

```javascript
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';

const typeDefs = `
  type Task {
    id: ID!
    title: String!
    completed: Boolean!
    user: User
  }

  type User {
    id: ID!
    name: String!
    tasks: [Task!]!
  }

  type Query {
    tasks(completed: Boolean): [Task!]!
    users: [User!]!
  }

  type Mutation {
    createTask(title: String!): Task!
    completeTask(id: ID!): Task!
  }
`;

const resolvers = {
  Query: {
    tasks: async (_, { completed }) => {
      if (completed !== undefined) {
        return db.query('SELECT * FROM tasks WHERE completed = ?', [completed]);
      }
      return db.query('SELECT * FROM tasks');
    },
    users: () => db.query('SELECT * FROM users'),
  },
  Mutation: {
    createTask: async (_, { title }) => {
      const result = await db.query('INSERT INTO tasks (title) VALUES (?)', [title]);
      return { id: result.insertId, title, completed: false };
    },
    completeTask: async (_, { id }) => {
      await db.query('UPDATE tasks SET completed = true WHERE id = ?', [id]);
      return db.query('SELECT * FROM tasks WHERE id = ?', [id]).then(r => r[0]);
    },
  },
};

const server = new ApolloServer({ typeDefs, resolvers });
await server.start();
app.use('/graphql', expressMiddleware(server));
```

### Querying GraphQL

```graphql
# Request only what you need
query {
  tasks(completed: false) {
    id
    title
    user {
      name
    }
  }
}

# Mutation
mutation {
  createTask(title: "Learn GraphQL") {
    id
    title
  }
}
```

> **GraphQL vs REST:** REST uses fixed endpoints (`GET /tasks`, `POST /tasks`). GraphQL uses a single endpoint (`POST /graphql`) and lets the client describe the shape of the response. GraphQL shines when different clients (web, mobile, API) need different data shapes from the same backend.
