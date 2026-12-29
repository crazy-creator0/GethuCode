# Node.js: JavaScript on the Server

## Chapter 1 — JavaScript Without a Browser

> [!story]
> Kavi's tea shop has a website now. It is the shop window: nice to look at. But who writes down the order, checks the stock and keeps the money? That happens in the kitchen, and guests don't go in there. "I already speak JavaScript in the window," says Kavi. "Can I speak it in the kitchen, too?" Yes. The kitchen is called **Node.js**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| What Node Is, and What It Isn't | 1.1 |
| Install and Start It | 1.2 |
| Modules: Cut Your Program Into Files | 1.3 |
| Talk to the Terminal | 1.4 |
| Settings and Secrets | 1.5 |
| Packages and npm | 1.6 |

### Lab 1.1 — What Node Is, and What It Isn't

Node.js runs JavaScript **outside** the browser. The language is the same. What is around it is different.

| | Browser | Node.js |
|---|---|---|
| The page (`document`, `window`) | yes | no |
| Files on the disk | no | yes, `node:fs` |
| Answer requests from others | no | yes, `node:http` |
| `fetch`, `URL`, `setTimeout` | yes | yes |
| Who can read the code? | everybody | only you |

```js
console.log(typeof document);   // no page here
console.log(typeof process);    // but a program that runs on a computer
console.log(process.version.startsWith('v'), process.platform.length > 0);
```

> [!tip]
> The examples of this lesson run on this page, in a small Node with Express that we built for you. Press **▶ Run**. Blocks with the sign 💻 need your own computer.

**→ Challenge: Copied From a Web Page**

### Lab 1.2 — Install and Start It

1. Go to [nodejs.org](https://nodejs.org) and install the **LTS** version. LTS means "supported for a long time". At the end of 2026 that is version 26.
2. Make a folder and a file `hello.js` in it.
3. Open the terminal in this folder.

```bash
node --version        # v26 or newer
npm init -y           # makes package.json
npm pkg set type=module
node hello.js         # runs the file
node --watch hello.js # runs it again after each save
```

| Command | Meaning |
|---|---|
| `node file.js` | run a file once |
| `node --watch file.js` | run it again on every change |
| `Ctrl` + `C` | stop the program |
| `node` alone | a place to try single lines, `.exit` to leave |

> [!mistake]
> **"Cannot use import statement outside a module".** Then `"type": "module"` is missing in `package.json`. With it you can use `import`, as in the browser. Older code uses `require(...)`.

**→ Challenge: I Changed It, and Nothing Happens**

### Lab 1.3 — Modules: Cut Your Program Into Files

Each file is a module. What another file may use gets the word `export`.

```js local
// prices.js
export const prices = { tea: 12, coffee: 20 };

export function total(drink, cups) {
  return prices[drink] * cups;
}

// main.js
import { total } from './prices.js';   // your own file: ./ and the ending .js
import path from 'node:path';          // a part of Node: node: in front
import express from 'express';         // a package from npm: only the name

console.log(total('tea', 2));
```

| Import starts with | Comes from |
|---|---|
| `./` or `../` | your own files |
| `node:` | Node itself, nothing to install |
| a name | the folder `node_modules` |

```js
import path from 'node:path';

console.log(path.join('data', 'orders', 'april.json'));
console.log(path.extname('bill.pdf'), path.basename('/srv/uploads/bill.pdf'));
```

**→ Challenge: The Price List Moves Out**

### Lab 1.4 — Talk to the Terminal

`process.argv` holds what somebody typed after the file name. The first two entries are Node and the file, so we cut them off.

```js
// on your PC: node greet.js Mani Divya
const names = process.argv.slice(2);

if (names.length === 0) {
  console.error('How to use: node greet.js NAME [NAME ...]');
  process.exitCode = 1;
}
for (const name of names) console.log('Vanakkam, ' + name + '!');
```

| | For |
|---|---|
| `console.log` | results |
| `console.error` | problems (they go through a second channel, so a file with results stays clean) |
| `process.exitCode = 1` | tells other programs: it didn't work |

**→ Challenge: A Tool for the Terminal**

### Lab 1.5 — Settings and Secrets

The program is the same on your PC and on the server. The settings come from outside, from **environment variables**.

```bash
# .env   (never in git!)
PORT=3000
SECRET=change-me
```

```bash
node --env-file=.env server.js
```

```js
console.log(process.env.NODE_ENV);
console.log(process.env.PORT);                  // not set: undefined
console.log(Number(process.env.PORT ?? 3000));  // everything in env is text
```

> [!mistake]
> **The secret in git.** If a password was in git once, it stays in the history. Deleting the line doesn't help. Change the password. Before that, write `.env` into the file `.gitignore`.

**→ Challenge: Settings From Outside**

### Lab 1.6 — Packages and npm

```bash
npm install express          # for the program
npm install --save-dev prettier   # only for you while you work
npm ci                       # install exactly what the lock file says
npm audit                    # known security holes?
```

| File | What it is | In git? |
|---|---|---|
| `package.json` | name, scripts, which packages | yes |
| `package-lock.json` | the exact version of every package | yes |
| `node_modules/` | the packages themselves | no |

| Written | Allows |
|---|---|
| `5.1.0` | exactly this one |
| `^5.1.0` | 5.1.0 and newer, but not 6 |
| `~5.1.0` | 5.1.x |

> [!ivlothaan]
> Before you install a package, ask: does Node do this already? Node 26 can read `.env` files, watch for changes, run tests and call other servers. Each package you don't install can't break and can't be attacked.

**→ Challenge: Works on My Machine**

> [!try]
> Write a file `day.js` on your PC that prints today's weekday. Start it with `node day.js`.

---

## Chapter 2 — Wait Without Standing Still

> [!story]
> A new helper puts milk on the stove and then stands there and looks at it for four minutes. Five guests wait. Kavi puts milk on the stove too, but then takes the next order. When the milk rises, Kavi hears it and goes back. There is only one Kavi, but nobody waits longer than needed. Node works like Kavi: **one** person who never just stands there.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Event Loop | 2.1 |
| Never Block It | 2.2 |
| Await Without Losing Time | 2.3 |
| A Limit for Waiting | 2.4 |
| Many Jobs, a Few at a Time | 2.5 |

### Lab 2.1 — The Event Loop

Your code runs on **one** thread. Slow things (disk, network, timers) happen outside. When they are ready, their function goes into a queue.

```js
console.log('1. take the order');
setTimeout(() => console.log('4. the milk is hot'), 0);
Promise.resolve().then(() => console.log('3. a finished promise'));
console.log('2. next guest, please');
```

| Order | What runs |
|---|---|
| first | the code that is running, to its end |
| then | all promises that are ready (`.then`, the part after `await`) |
| then | the next timer or the next finished job from disk or network |

**→ Challenge: What Is Printed First?**

### Lab 2.2 — Never Block It

```js
const start = Date.now();
setTimeout(() => {
  const late = Date.now() - start >= 100;
  console.log('This should come after 10 ms. More than 100 ms late?', late);
}, 10);

while (Date.now() - start < 120) { /* a long calculation */ }
console.log('Finished calculating');
```

While the loop runs, nothing else can happen: no answer, no timer, no login.

| Blocks everybody | Better |
|---|---|
| `readFileSync` while answering a request | `await readFile` |
| a loop over a million entries | let the database do it |
| images, videos, big calculations | `node:worker_threads`, or a separate worker program with a queue |
| `JSON.parse` of 200 MB | read in pieces (Chapter 3) |

> [!mistake]
> **"I write async in front, then it doesn't block."** `async` changes nothing about a calculation. It only helps while you **wait** for something outside.

**→ Challenge: One Sum Stops Everybody**

### Lab 2.3 — Await Without Losing Time

```js
import { setTimeout as sleep } from 'node:timers/promises';

async function ask(what) {
  await sleep(100);
  return what;
}

let start = Date.now();
await ask('menu');
await ask('stock');
console.log('one after another, at least 200 ms:', Date.now() - start >= 195);

start = Date.now();
const [menu, stock] = await Promise.all([ask('menu'), ask('stock')]);
console.log('together, less than 190 ms:', Date.now() - start < 190, menu, stock);
```

| | If one fails |
|---|---|
| `Promise.all` | everything fails at once |
| `Promise.allSettled` | you get a report about each one |
| `Promise.any` | the first success counts |
| `Promise.race` | the first one counts, good or bad |

> [!mistake]
> **`forEach` with `await`.** `list.forEach(async x => { await save(x) })` doesn't wait for anything. Use `for (const x of list) await save(x)`, or `Promise.all`.

**→ Challenge: Three Calls at Once**

**→ Challenge: Missing await**

### Lab 2.4 — A Limit for Waiting

Another server can take very long, or never answer. Give each call a limit:

```js
import { createServer } from 'node:http';

// a slow partner
createServer((req, res) => setTimeout(() => res.end('finally'), 500)).listen(4000);

try {
  await fetch('http://localhost:4000/', { signal: AbortSignal.timeout(50) });
} catch (error) {
  console.log(error.name, '- we go on without it');
}
```

| `fetch` with | Throws? |
|---|---|
| no connection | yes |
| time is over | yes, `TimeoutError` |
| status 404 or 500 | **no**, look at `response.ok` |

**→ Challenge: Don't Wait Forever**

### Lab 2.5 — Many Jobs, a Few at a Time

`Promise.all` over 5,000 addresses starts 5,000 requests at once. The other server will block you, or your memory is full. Kavi's way: three helpers and one pile of work. Whoever is finished takes the next one.

```js
import { setTimeout as sleep } from 'node:timers/promises';

const pile = ['A', 'B', 'C', 'D', 'E'];
async function helper(name) {
  while (pile.length) {
    const job = pile.shift();
    await sleep(20);
    console.log(name, 'finished', job);
  }
}
await Promise.all([helper('Mani'), helper('Divya')]);
```

**→ Challenge: Only Three at a Time**

> [!try]
> What is printed if you add a third helper? Guess first, then run it.

---

## Chapter 3 — Files and Streams

> [!story]
> The order book is on paper. If Kavi spills tea on it while writing, half a page is gone. So Kavi writes the new page on a separate sheet first and swaps it in only when it is complete. And when the tax office wants the numbers of the whole year, Kavi doesn't lay 365 pages on the table. Kavi turns the pages, one after another, with one pencil and one sum.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Read and Write | 3.1 |
| What If It Isn't There? | 3.2 |
| Save Without Fear | 3.3 |
| Streams: Big Files, Little Memory | 3.4 |
| Paths From Strangers | 3.5 |

### Lab 3.1 — Read and Write

```js
import { writeFile, readFile, appendFile, readdir, mkdir } from 'node:fs/promises';

await mkdir('data', { recursive: true });          // fine if it exists already
await writeFile('data/today.txt', 'tea\n');        // makes or replaces the file
await appendFile('data/today.txt', 'coffee\n');    // adds at the end

const text = await readFile('data/today.txt', 'utf8');
console.log(text.trim().split('\n'));
console.log(await readdir('data'));
```

Without `'utf8'` you get a **Buffer**, that is, the raw bytes. You need that for images. Text needs an encoding.

```js
const bytes = Buffer.from('டீ');
console.log(bytes.length, bytes);           // 6 bytes for 2 signs
console.log(bytes.toString('utf8'));
console.log(bytes.toString('base64'));
```

**→ Challenge: A Diary for the Shop**

### Lab 3.2 — What If It Isn't There?

```js
import { readFile } from 'node:fs/promises';

try {
  await readFile('nothing.json', 'utf8');
} catch (error) {
  console.log(error.code);
  console.log(error.message);
}
```

| `code` | Meaning |
|---|---|
| `ENOENT` | there is no such file or folder |
| `EACCES` | you have no right to it |
| `EEXIST` | it exists already |
| `EISDIR` | that is a folder |
| `ENOSPC` | the disk is full |

> [!mistake]
> **`if (exists) read`.** Between the question and the reading, somebody can delete the file. Just try to read, and handle `ENOENT`.

**→ Challenge: Read It, or Start Empty**

### Lab 3.3 — Save Without Fear

```js
import { writeFile, rename, readFile } from 'node:fs/promises';

const orders = [{ id: 1, drink: 'tea' }];
await writeFile('orders.json.tmp', JSON.stringify(orders, null, 2));  // 1. a separate sheet
await rename('orders.json.tmp', 'orders.json');                       // 2. swap, in one step
console.log(await readFile('orders.json', 'utf8'));
```

Two programs that save the same file still overwrite each other. As soon as several people write at the same time, use a database.

**→ Challenge: Never Half a File**

### Lab 3.4 — Streams: Big Files, Little Memory

A stream gives you the file in pieces. With `for await` you take one after another.

```js
import { writeFile } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

await writeFile('sales.csv', 'tea,2\ncoffee,1\ntea,3\n');

const lines = createInterface({ input: createReadStream('sales.csv', 'utf8') });
let cups = 0;
for await (const line of lines) {
  cups += Number(line.split(',')[1]);
}
console.log('cups:', cups);
```

`pipeline` connects a source, any number of steps and a target. It also cleans up when something fails.

```js
import { writeFile, readFile } from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

await writeFile('names.txt', 'mani\ndivya\n');

await pipeline(
  createReadStream('names.txt', 'utf8'),
  async function* (source) {
    for await (const chunk of source) yield chunk.toUpperCase();
  },
  createWriteStream('big-names.txt')
);
console.log(await readFile('big-names.txt', 'utf8'));
```

| Use | `readFile` | Stream |
|---|---|---|
| small settings file | yes | not needed |
| log file with gigabytes | no | yes |
| send a video to a user | no | yes, `pipeline(file, res)` |

**→ Challenge: Count in a Big File**

### Lab 3.5 — Paths From Strangers

```js
import path from 'node:path';

const base = '/srv/uploads';
console.log(path.resolve(base, 'bill.pdf'));
console.log(path.resolve(base, '../../etc/passwd'));   // out of the folder!
```

A file name from a user is only a wish. Calculate the real path first and check that it is still in your folder. Even better: give each file your own name (`crypto.randomUUID()`) and save the name of the user only as text in the database.

**→ Challenge: Stay in the Folder**

> [!try]
> Write a small diary for the terminal: `node diary.js "Today I learned streams"` adds a line with the date to `diary.txt`.

---

## Chapter 4 — Your First Server

> [!story]
> A kitchen has a small window. Slips come in: "GET menu", "POST order: 2 teas". For each slip something goes out: a number on top (200: here you are, 404: we don't have that) and the plate below. Kavi has one iron rule: **no slip stays without an answer.** Whoever waits at the window without a word never comes back.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| A Server in Five Lines | 4.1 |
| Method, Path, Status | 4.2 |
| Answer With JSON | 4.3 |
| Read What the Client Sends | 4.4 |
| Every Request Needs One End | 4.5 |

### Lab 4.1 — A Server in Five Lines

```js
import { createServer } from 'node:http';

const server = createServer((req, res) => {
  res.end('Welcome to the tea shop! You asked for ' + req.url);
});
server.listen(3000, () => console.log('Open http://localhost:3000'));

// try: GET /
// try: GET /menu?max=15
```

On this page, the lines with `// try:` send requests to your server. On your PC you open the address in the browser, or use the terminal:

```bash
curl -i http://localhost:3000/menu
```

| Word | Meaning |
|---|---|
| `localhost` | this computer |
| port 3000 | the number of the door. One program per door |
| `EADDRINUSE` | somebody is already behind this door: stop the old program |

**→ Challenge: Visitor Number 1**

### Lab 4.2 — Method, Path, Status

| Method | Wants to | Example |
|---|---|---|
| `GET` | read, change nothing | `GET /menu` |
| `POST` | create something | `POST /orders` |
| `PUT` | replace it completely | `PUT /menu/3` |
| `PATCH` | change a part | `PATCH /menu/3` |
| `DELETE` | remove it | `DELETE /menu/3` |

| Status | Says |
|---|---|
| 200, 201, 204 | fine, created, fine but nothing to show |
| 301, 302, 304 | it is somewhere else, you still have it |
| 400, 401, 403, 404, 409, 429 | your request is wrong, who are you, not allowed, not there, conflict, too many |
| 500, 502, 503 | our mistake, the one behind us failed, closed right now |

**→ Challenge: The Right Number**

**→ Challenge: Status code semantics**

### Lab 4.3 — Answer With JSON

```js
import { createServer } from 'node:http';

const menu = [{ id: 1, name: 'Tea', price: 12 }, { id: 2, name: 'Coffee', price: 20 }];

const server = createServer((req, res) => {
  const { pathname, searchParams } = new URL(req.url, 'http://localhost');

  if (req.method === 'GET' && pathname === '/menu') {
    const max = Number(searchParams.get('max') ?? Infinity);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(menu.filter(m => m.price <= max)));
  }
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});
server.listen(3000);

// try: GET /menu
// try: GET /menu?max=15
// try: GET /juice
```

> [!mistake]
> **`req.url === '/menu'`.** For `/menu?max=15` this is false, because the query belongs to `req.url`. Take it apart with `new URL(...)`.

**→ Challenge: Three Answers**

### Lab 4.4 — Read What the Client Sends

The body comes in pieces, like a stream. You collect it, and you set a **limit**.

```js
import { createServer } from 'node:http';

const server = createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString('utf8');
  try {
    const order = JSON.parse(text);
    res.end('Thank you: ' + order.cups + ' x ' + order.drink);
  } catch {
    res.writeHead(400);
    res.end('That is not valid JSON');
  }
});
server.listen(3000);

// try: POST /orders {"drink": "tea", "cups": 2}
// try: POST /orders {"drink": "tea"
```

**→ Challenge: Collect the Body**

### Lab 4.5 — Every Request Needs One End

| | What the user sees |
|---|---|
| no `res.end()` | the page loads forever |
| two answers | `ERR_HTTP_HEADERS_SENT` in your log |
| an error that nobody catches | the whole server goes down |

```js
import { createServer } from 'node:http';

const server = createServer(async (req, res) => {
  try {
    if (req.url === '/bad') throw new Error('the milk is burnt');
    res.end('fine');
  } catch (error) {
    console.error(error.message);
    if (!res.headersSent) res.writeHead(500);
    res.end('Something went wrong');
  }
});
server.listen(3000);

// try: GET /good
// try: GET /bad
```

**→ Challenge: The Page That Never Loads**

> [!try]
> Add `GET /time` to the server of Lab 4.3. It should answer `{ "now": "2026-…" }`. Tip: `new Date().toISOString()`.

---

## Chapter 5 — Express: Routes and Middleware

> [!story]
> The shop has grown. A slip now goes through several hands: the first writes the time on it, the second checks whether the guest has a card, the third makes the tea. Each one does one small thing and passes the slip on, or gives it back with a "sorry". Nobody has to know everything. In Express these hands are called **middleware**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Routes in One Line Each | 5.1 |
| Params, Query, Body | 5.2 |
| Middleware: Passing the Slip On | 5.3 |
| The Order Decides | 5.4 |
| Routers: One Room per Topic | 5.5 |

### Lab 5.1 — Routes in One Line Each

```bash
npm install express
```

```js
import express from 'express';

const app = express();

app.get('/', (req, res) => res.send('Welcome!'));
app.get('/menu', (req, res) => res.json(['tea', 'coffee']));

app.listen(3000, () => console.log('ready'));

// try: GET /
// try: GET /menu
// try: GET /juice
```

| | Does |
|---|---|
| `res.json(data)` | JSON, with the right header |
| `res.status(404)` | sets the number, and you can go on: `.json(…)` |
| `res.send(text)` | sends text or HTML |
| `res.sendStatus(204)` | only the number |
| `res.redirect('/menu')` | sends the browser somewhere else |

This lesson uses Express **5**. Many examples on the internet are for version 4. The most important difference: in version 5, errors in `async` routes reach the error handler by themselves.

**→ Challenge: The First Four Doors**

### Lab 5.2 — Params, Query, Body

```js
import express from 'express';

const app = express();
app.use(express.json());

app.post('/tables/:table/orders', (req, res) => {
  res.status(201).json({
    table: req.params.table,
    express: req.query.fast === '1',
    drink: req.body.drink
  });
});
app.listen(3000);

// try: POST /tables/7/orders?fast=1 {"drink": "tea"}
```

| | Comes from | Is |
|---|---|---|
| `req.params.table` | `/tables/7/orders` | always text |
| `req.query.fast` | `?fast=1` | text, a list, or `undefined` |
| `req.body.drink` | the body | whatever the client sent |
| `req.get('Authorization')` | the header | text or `undefined` |

> [!mistake]
> **`menu.find(m => m.id === req.params.id)` finds nothing.** `'2' === 2` is false. Write `Number(req.params.id)`.

**→ Challenge: A Menu API**

### Lab 5.3 — Middleware: Passing the Slip On

A middleware is a function with `(req, res, next)`. It has two choices: call `next()`, or answer.

```js
import express from 'express';

const app = express();

app.use((req, res, next) => {          // for every request
  req.startedAt = Date.now();
  console.log(req.method, req.url);
  next();
});

const onlyStaff = (req, res, next) => {
  if (req.get('x-key') !== 'chai') return res.status(401).json({ error: 'Staff only' });
  next();
};

app.get('/menu', (req, res) => res.json(['tea']));
app.get('/money', onlyStaff, (req, res) => res.json({ today: 5400 }));   // only for this route
app.listen(3000);

// try: GET /menu
// try: GET /money
// try: GET /money with x-key: chai
```

| Ready-made middleware | For |
|---|---|
| `express.json()` | fills `req.body` |
| `express.static('public')` | sends files from a folder |
| `helmet` | sets safe headers |
| `cors` | allows other websites to call your API |

**→ Challenge: Who Was Here?**

### Lab 5.4 — The Order Decides

Express goes from top to bottom. The first one that answers ends the way.

| Place | What stands there |
|---|---|
| 1 | log, safe headers |
| 2 | `express.json()` |
| 3 | who is it? (login) |
| 4 | your routes |
| 5 | 404 for everything that is left |
| 6 | the error handler |

```js
import express from 'express';
const app = express();

app.get('/menu/today', (req, res) => res.send('Today: ginger tea'));
app.get('/menu/:id', (req, res) => res.send('Drink number ' + req.params.id));
app.use((req, res) => res.status(404).send('Nothing here'));
app.listen(3000);

// try: GET /menu/today
// try: GET /menu/7
// try: GET /cake
```

If you swap the first two routes, `/menu/today` lands in `/menu/:id`, with the id `today`.

**→ Challenge: The Middleware That Came Too Late**

### Lab 5.5 — Routers: One Room per Topic

```js
import express, { Router } from 'express';

const menu = Router();                       // on your PC: the file routes/menu.js
menu.get('/', (req, res) => res.json(['tea']));
menu.get('/:id', (req, res) => res.json({ id: Number(req.params.id) }));

const app = express();
app.use('/menu', menu);                      // all of it starts with /menu
app.listen(3000);

// try: GET /menu
// try: GET /menu/3
```

A structure that works for most projects:

```text
src/
  app.js          builds the app and exports it (no listen!)
  server.js       reads the settings and calls app.listen
  routes/         one file per topic: read the request, answer
  services/       the rules: what may be ordered, what does it cost
  store/          the only place that knows the database
```

> [!tip]
> `app.js` without `listen` pays off in Chapter 10: the tests can use the app without opening a port.

**→ Challenge: Split by Topic**

> [!try]
> Write a middleware that answers every request with 503 and "Closed" when `process.env.CLOSED` is `1`. Where must it stand?

---

## Chapter 6 — Errors and Checked Input

> [!story]
> A slip says: "minus 3 teas, to table banana". The new helper goes into the kitchen, searches for table banana and gets confused. Kavi gives the slip back at the window: "The number must be 1 or more, and please write the table as a number." The mistake never came into the kitchen. And when the stove really breaks, Kavi tells the guests "a small problem, one moment please", and tells the electrician the details.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Check at the Door | 6.1 |
| Create Something the Right Way | 6.2 |
| Errors That Belong to the User | 6.3 |
| Headers Already Sent | 6.4 |
| The Two Last Nets | 6.5 |

### Lab 6.1 — Check at the Door

TypeScript doesn't help here: it checks your code, not the data of strangers.

```js
function check(body) {
  const errors = [];
  if (typeof body.name !== 'string' || body.name.trim() === '') errors.push('name is missing');
  if (!Number.isInteger(body.table) || body.table < 1) errors.push('table must be a number from 1');
  return errors;
}
console.log(check({ name: 'Mani', table: 4 }));
console.log(check({ name: '  ', table: 'banana' }));
```

| Looks fine | But |
|---|---|
| `if (!body.cups)` | also refuses 0, and accepts `"2"` as text |
| `typeof x === 'object'` | is also true for `null` and lists |
| `Number(x)` | makes 0 out of `''` and of `null` |
| `isNaN('tea')` | turns it into a number first. Use `Number.isInteger` |

For bigger forms there are libraries. **Zod** is the most popular one:

```js local
import { z } from 'zod';

const Order = z.object({
  drink: z.enum(['tea', 'coffee']),
  cups: z.number().int().min(1).max(20)
});

const result = Order.safeParse(req.body);
if (!result.success) return res.status(400).json({ errors: result.error.issues });
const { drink, cups } = result.data;   // only the fields you know
```

**→ Challenge: Check the Order**

### Lab 6.2 — Create Something the Right Way

| Step | Why |
|---|---|
| check the body | 400, and nothing was saved |
| take only the fields you know | nobody sets `status: "paid"` themselves |
| calculate prices yourself | the price in the request is only a wish |
| save | the id comes from you |
| 201 with `Location` and the new object | the client doesn't have to ask again |

```js
const body = { drink: 'tea', cups: 2, status: 'paid', price: 0 };

const { drink, cups } = body;                    // the rest stays outside
const order = { id: 1, drink, cups, status: 'open' };
console.log(order);
```

**→ Challenge: Create an Order**

### Lab 6.3 — Errors That Belong to the User

There are two kinds of errors. Mix them up and you either leak secrets or confuse people.

| | Expected | Unexpected |
|---|---|---|
| Example | order not found, cup sold out | database down, bug in your code |
| Status | 4xx | 500 |
| The user reads | what is wrong and what to do | "Something went wrong" |
| Your log | short | everything, with the stack |

```js
import express from 'express';

class ShopError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const app = express();
app.get('/orders/:id', async (req, res) => {
  if (req.params.id === '404') throw new ShopError(404, 'We have no such order');
  if (req.params.id === '500') throw new Error('connect ECONNREFUSED 10.0.0.7:5432');
  res.json({ id: Number(req.params.id) });
});

app.use((error, req, res, next) => {              // four parameters: an error handler
  if (error instanceof ShopError) return res.status(error.status).json({ error: error.message });
  console.error('LOG:', error.message);
  res.status(500).json({ error: 'Something went wrong' });
});
app.listen(3000);

// try: GET /orders/7
// try: GET /orders/404
// try: GET /orders/500
```

**→ Challenge: One Place for Errors**

### Lab 6.4 — Headers Already Sent

`res.json()` sends the answer, but the function goes on.

```js
import express from 'express';
const app = express();

app.get('/wrong', (req, res) => {
  res.status(404).json({ error: 'Not found' });
  try { res.json({ id: 1 }); } catch (error) { console.log(error.code); }
});
app.get('/right', (req, res) => {
  return res.status(404).json({ error: 'Not found' });
});
app.listen(3000);

// try: GET /wrong
// try: GET /right
```

**→ Challenge: Headers Already Sent**

### Lab 6.5 — The Two Last Nets

If an error reaches nobody, Node stops the program. That is right: nobody knows in which state it is.

```js local
process.on('uncaughtException', error => {
  console.error('UNEXPECTED', error);
  process.exit(1);          // write it down, stop, and let it be started again
});
process.on('unhandledRejection', error => { throw error; });
```

| Who starts it again? | |
|---|---|
| Docker | `restart: unless-stopped` |
| Linux | systemd |
| Cloud services | do it by themselves |

> [!mistake]
> **`catch (e) {}`**: an empty catch hides the problem until it becomes big. Handle it, throw it on, or at least write it down.

> [!try]
> In Lab 6.3, add a check: if the id isn't a whole number, throw a `ShopError` with 400. What does `/orders/tea` answer now?

**→ Challenge: The Net That Hides the Hole**

---

## Chapter 7 — Data Behind the API

> [!story]
> At first Kavi keeps the orders in the head. In the evening the light goes out for a moment, Kavi gets a fright, and everything is forgotten. A program that keeps orders only in a variable forgets them with every restart. So they move into a proper book. And one person looks after the book: the waiters say what they need, and they don't dig in the shelves themselves.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| One Place That Knows the Data | 7.1 |
| SQLite, Built Into Node | 7.2 |
| PostgreSQL and the Pool | 7.3 |
| Page by Page | 7.4 |
| The N+1 Problem | 7.5 |
| The Last Cup: Race Conditions | 7.6 |
| GraphQL in One Page | 7.7 |

### Lab 7.1 — One Place That Knows the Data

```js
function createStore() {
  const rows = new Map();
  let lastId = 0;
  return {
    async add(data) { const row = { id: ++lastId, ...data }; rows.set(row.id, row); return row; },
    async get(id) { return rows.get(id) ?? null; }
  };
}
const store = createStore();
await store.add({ drink: 'tea' });
console.log(await store.get(1), await store.get(2));
```

The routes only know `store.add` and `store.get`. Today a Map is behind them, tomorrow a database, and in the test again a Map. This idea is called a **repository**.

**→ Challenge: A Shelf for the Data**

### Lab 7.2 — SQLite, Built Into Node

Node has a database inside, `node:sqlite`. Nothing to install, one file on the disk.

```js local
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('shop.db');
db.exec(`
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS orders (
    id    INTEGER PRIMARY KEY,
    drink TEXT NOT NULL,
    cups  INTEGER NOT NULL CHECK (cups > 0)
  )`);

const add = db.prepare('INSERT INTO orders (drink, cups) VALUES (?, ?)');
const { lastInsertRowid } = add.run('tea', 2);          // values go separately
console.log(db.prepare('SELECT * FROM orders WHERE id = ?').get(lastInsertRowid));
console.log(db.prepare('SELECT * FROM orders').all());
```

| | Returns |
|---|---|
| `.run(…)` | how many rows changed, and the new id |
| `.get(…)` | one row, or `undefined` |
| `.all(…)` | a list |

> [!mistake]
> **Text glued into SQL.** `"WHERE name = '" + name + "'"` opens the door for everybody. Always use `?` and hand the value over separately. See [SQL, Lab 11.1](#lab/sql/11/11.1).

SQLite is great for learning, tools and small sites. `DatabaseSync` blocks while it works, but a small query takes far less than a millisecond.

**→ Challenge: The Order That Doesn't Exist**

### Lab 7.3 — PostgreSQL and the Pool

```bash
npm install pg
```

```js local
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });

export async function pay(orderId, amount) {
  const client = await pool.connect();         // one connection for the whole transaction
  try {
    await client.query('BEGIN');
    const { rowCount } = await client.query(
      "UPDATE orders SET status = 'paid' WHERE id = $1 AND status = 'open'", [orderId]);
    if (rowCount === 0) throw new Error('not open');
    await client.query('INSERT INTO payments (order_id, amount) VALUES ($1, $2)', [orderId, amount]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();                          // give it back, always
  }
}
```

| Why a pool? | |
|---|---|
| A new connection takes many milliseconds | the pool keeps some open |
| The database allows only about 100 | the pool never opens more than `max` |
| `release()` forgotten | after ten requests everything hangs |

| Tool | Gives you |
|---|---|
| `pg`, `mysql2` | plain SQL |
| Drizzle, Kysely | SQL that TypeScript understands |
| Prisma | a model file, and migrations |

**→ Challenge: Give the Connection Back**

### Lab 7.4 — Page by Page

```js
const orders = Array.from({ length: 95 }, (_, i) => i + 1);
const page = 3, size = 20;
const start = (page - 1) * size;
console.log(orders.slice(start, start + size).join(' '));
console.log('pages:', Math.ceil(orders.length / size));
```

For very long lists, "everything after id 4711" is faster than "skip 100,000 rows": `WHERE id > $1 ORDER BY id LIMIT 20`.

**→ Challenge: Page by Page**

### Lab 7.5 — The N+1 Problem

```js
let trips = 0;
const db = {
  orders: async () => { trips++; return [{ id: 1, customerId: 1 }, { id: 2, customerId: 2 }, { id: 3, customerId: 1 }]; },
  customer: async id => { trips++; return { id, name: 'Guest ' + id }; },
  customers: async ids => { trips++; return ids.map(id => ({ id, name: 'Guest ' + id })); }
};

for (const o of await db.orders()) o.customer = await db.customer(o.customerId);
console.log('one by one:', trips, 'trips');

trips = 0;
const list = await db.orders();
await db.customers([...new Set(list.map(o => o.customerId))]);
console.log('together:', trips, 'trips');
```

With 3 orders nobody notices. With 500 orders it is 501 trips against 2.

**→ Challenge: One Question, Not Fifty**

**→ Challenge: N+1 query**

### Lab 7.6 — The Last Cup: Race Conditions

One thread, and still two requests can disturb each other: at every `await` somebody else gets a turn.

```js
import { setTimeout as sleep } from 'node:timers/promises';

let stock = 1;
async function buy(name) {
  const seen = stock;             // look
  await sleep(10);                // ... somebody else looks too
  if (seen < 1) return name + ': sold out';
  stock = seen - 1;               // write
  return name + ': here you are';
}
console.log(await Promise.all([buy('Mani'), buy('Divya')]), 'stock:', stock);
```

Two guests, one cup, and both got it.

| Repair | When |
|---|---|
| look and write without `await` in between | data in memory |
| `UPDATE … SET stock = stock - 1 WHERE stock >= 1` | a database, the best way |
| a queue: one after another | when several steps belong together |

**→ Challenge: The Last Cup**

**→ Challenge: Race condition on shared state**

### Lab 7.7 — GraphQL in One Page

With REST the server decides what an answer contains. With **GraphQL** the client asks for exactly the fields it needs, and there is only one address.

```text
query {
  order(id: 1) {
    total
    customer { name }
    items { drink cups }
  }
}
```

| | REST | GraphQL |
|---|---|---|
| Addresses | many: `/orders/1`, `/customers/7` | one: `/graphql` |
| Too much or too little data | happens | the client chooses |
| Caching | easy, the browser does it | you do it yourself |
| Danger | many small requests | N+1 inside, and very big queries |

For most projects REST is the simpler start. GraphQL is worth it when many different apps need different pieces of the same data.

> [!try]
> In Lab 7.6, remove the `await sleep(10)`. Who gets the cup now? Why does one single word change everything?

**→ Challenge: GraphQL resolver N+1 variant**

---

## Chapter 8 — Login and Safety

> [!story]
> At a wedding you show your invitation at the door **once** and get a wristband. Later nobody asks for the invitation again, they only look at the wristband. But the wristband of a guest doesn't open the kitchen. Two questions, two answers: *Who are you?* and *May you do that?* Many hacked websites asked only the first one.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Save Passwords the Right Way | 8.1 |
| Session or Token | 8.2 |
| Sign Something Yourself | 8.3 |
| May This Person Do That? | 8.4 |
| Cookies, CORS and Safe Headers | 8.5 |

### Lab 8.1 — Save Passwords the Right Way

You save only a **hash**: a text that you can calculate from the password, but not back.

```js
import { createHash, scryptSync } from 'node:crypto';

const quick = createHash('sha256').update('chai123').digest('hex');
console.log('sha256:', quick.slice(0, 20) + '…');

const a = scryptSync('chai123', 'salt-of-Mani', 32).toString('hex');
const b = scryptSync('chai123', 'salt-of-Divya', 32).toString('hex');
console.log('same password, different salt, same hash?', a === b);
```

| | Good for passwords? |
|---|---|
| plain text | never |
| MD5, SHA-256 | no, a graphics card tries billions per second |
| scrypt, argon2, bcrypt, each with its own salt | yes, slow on purpose |

> [!tip]
> The best login is one you don't have to build. "Sign in with Google" or a service saves you the passwords completely.

**→ Challenge: Save No Passwords**

### Lab 8.2 — Session or Token

| | Session | Token (JWT) |
|---|---|---|
| The browser holds | a random number | signed data |
| The server holds | a table: number to user | only the secret |
| Log out at once | easy: delete the row | hard until it expires |
| Several servers | need a shared table (Redis) | works by itself |
| Good for | normal websites | APIs, apps, services among themselves |

```js
import { randomBytes } from 'node:crypto';
import express from 'express';

const sessions = new Map();
const app = express();

app.post('/login', express.json(), (req, res) => {
  if (req.body?.password !== 'chai') return res.status(401).json({ error: 'Wrong name or password' });
  const id = 'demo-' + randomBytes(16).toString('hex').length;   // really: randomBytes(32).toString('hex')
  sessions.set(id, { user: req.body.name });
  res.cookie('sid', id, { httpOnly: true, secure: true, sameSite: 'lax' });
  res.json({ ok: true });
});

app.get('/me', (req, res) => {
  const id = /(?:^|; )sid=([^;]+)/.exec(req.get('cookie') ?? '')?.[1];
  const session = sessions.get(id);
  if (!session) return res.status(401).json({ error: 'Please log in' });
  res.json(session);
});
app.listen(3000);

// try: POST /login {"name": "Mani", "password": "tea"}
// try: POST /login {"name": "Mani", "password": "chai"}
// try: GET /me with Cookie: sid=demo-32
// try: GET /me
```

> [!mistake]
> **"This user doesn't exist."** With this message, strangers find out who has an account. Always say the same: "Wrong name or password".

**→ Challenge: Thirty Minutes, Then Log In Again**

### Lab 8.3 — Sign Something Yourself

A signature proves: this comes from me, and nobody has changed it.

```js
import { createHmac } from 'node:crypto';

const sign = text => createHmac('sha256', 'my-secret').update(text).digest('base64url');

const data = Buffer.from(JSON.stringify({ user: 'Mani' })).toString('base64url');
console.log(data + '.' + sign(data));
console.log('everybody can read it:', Buffer.from(data, 'base64url').toString());
console.log('one letter changed:', sign(data) === sign(data + 'x'));
```

A real JWT has a third part in front that names the method. Never check it with your own code in a project: use `jose`, give the allowed method (`algorithms: ['HS256']`), and choose a short lifetime.

**→ Challenge: A Token You Can Check**

### Lab 8.4 — May This Person Do That?

| Question | Name | If not |
|---|---|---|
| Who are you? | authentication | 401 |
| May your **role** do that? | authorization | 403 |
| Is this **your** order? | ownership | 404 |

The third question is forgotten most often. Then `/orders/2` shows Divya's order to Mani, only because somebody changed the number in the address.

```js
const orders = [{ id: 1, owner: 'Mani' }, { id: 2, owner: 'Divya' }];

const wrong = id => orders.find(o => o.id === id);
const right = (id, user) => orders.find(o => o.id === id && o.owner === user);

console.log(wrong(2));
console.log(right(2, 'Mani'));
```

**→ Challenge: Who May Do What?**

### Lab 8.5 — Cookies, CORS and Safe Headers

| Setting of a cookie | Protects from |
|---|---|
| `HttpOnly` | scripts that steal it (XSS) |
| `Secure` | reading along without HTTPS |
| `SameSite=Lax` | other websites that act in your name (CSRF) |
| `Max-Age` | a login that never ends |

**CORS** answers the question: which *other* websites may read answers of your API in the browser? It is not a login and doesn't stop `curl`.

```js local
import helmet from 'helmet';
import cors from 'cors';

app.use(helmet());                                         // a set of safe headers
app.use(cors({ origin: 'https://shop.example', credentials: true }));   // never '*' with cookies
app.disable('x-powered-by');
```

**→ Challenge: Where Does the Token Live?**

> [!try]
> In Lab 8.2 there is no way to log out. Write `POST /logout`: delete the entry in `sessions` and call `res.clearCookie('sid')`.

---

## Chapter 9 — Events and Live Updates

> [!story]
> "Is my tea ready?" — "No." — "And now?" — "No." After the tenth question Kavi hangs a bell on the wall. When something is ready, the bell rings, and everybody who waits looks up. Nobody has to ask any more. The kitchen doesn't even know who is listening.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Bell: EventEmitter | 9.1 |
| Live to the Browser: SSE | 9.2 |
| WebSockets: Both Directions | 9.3 |
| Work for Later: Queues | 9.4 |

### Lab 9.1 — The Bell: EventEmitter

```js
import { EventEmitter } from 'node:events';

const kitchen = new EventEmitter();
kitchen.on('ready', order => console.log('Waiter: table', order.table));
kitchen.on('ready', order => console.log('Statistics: +1', order.drink));
kitchen.once('ready', () => console.log('The first tea of the day!'));

kitchen.emit('ready', { table: 4, drink: 'tea' });
kitchen.emit('ready', { table: 2, drink: 'coffee' });
```

| | |
|---|---|
| `on` / `off` | listen / stop listening (with the **same** function) |
| `once` | only the first time |
| `emit` | calls all listeners, now, one after another |
| `'error'` without a listener | throws. So always listen for `'error'` |

**→ Challenge: Tell Everybody Who Wants to Know**

### Lab 9.2 — Live to the Browser: SSE

With **Server-Sent Events** the answer simply never ends. The server adds a line whenever there is something new.

```js
import express from 'express';
import { EventEmitter } from 'node:events';

const kitchen = new EventEmitter();
const app = express();

app.get('/events', (req, res) => {
  res.set('Content-Type', 'text/event-stream');
  res.flushHeaders();
  const send = order => res.write('data: ' + JSON.stringify(order) + '\n\n');
  kitchen.on('ready', send);
  res.on('close', () => kitchen.off('ready', send));   // the visitor has left
});
app.listen(3000);

setTimeout(() => kitchen.emit('ready', { table: 4 }), 150);
setTimeout(() => kitchen.emit('ready', { table: 9 }), 200);

// try: GET /events
```

In the browser it takes three lines, and it reconnects by itself:

```text
const live = new EventSource('/events');
live.onmessage = event => showOrder(JSON.parse(event.data));
```

**→ Challenge: Live Updates**

### Lab 9.3 — WebSockets: Both Directions

For a chat or a game both sides have to talk. A **WebSocket** starts as a normal request and then stays open.

```bash
npm install ws
```

```js local
import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ server });     // the same server as Express

wss.on('connection', (socket, req) => {
  // check the login here: the cookie is in req.headers.cookie
  socket.on('message', data => {
    let message;
    try { message = JSON.parse(data); } catch { return; }     // never trust it
    for (const other of wss.clients) {
      if (other.readyState === 1) other.send(JSON.stringify({ text: String(message.text).slice(0, 500) }));
    }
  });
  socket.on('error', console.error);
});
```

| | Asking again and again | SSE | WebSocket |
|---|---|---|---|
| Direction | client asks | server to client | both |
| Reconnect | – | by itself | you build it |
| Login with cookies | yes | yes | check it yourself, and the `Origin` too |
| Good for | a status every 30 seconds | news, progress, orders | chat, games, drawing together |

With several servers, each one knows only its own visitors. Then they need a common bell, for example Redis Pub/Sub.

**→ Challenge: Which Line Do You Need?**

### Lab 9.4 — Work for Later: Queues

Sending an email takes two seconds. The user shouldn't wait for it.

```js
import { setTimeout as sleep } from 'node:timers/promises';

const jobs = [];
async function worker() {
  while (jobs.length) {
    const job = jobs.shift();
    await sleep(20);
    console.log('sent:', job.to);
  }
}
jobs.push({ to: 'mani' }, { to: 'divya' });
console.log('The user already has the answer');
await worker();
```

This list is gone after a restart. In a project, a tool such as **BullMQ** keeps the jobs in Redis, repeats failed ones and shares them between several workers.

> [!ivlothaan]
> When a job may run twice (and that happens), the second time must do no harm. Write down the id of what you have handled. This is called **idempotent**.

**→ Challenge: Try Again, but Politely**

> [!try]
> In Lab 9.1, add a listener that removes itself after the second event. Which function does `off` need?

---

## Chapter 10 — Tests

> [!story]
> Each morning, before the shop opens, Kavi tastes the tea. One sip, ten seconds. Once somebody had put salt into the sugar jar. The sip saved forty guests. Kavi doesn't taste because Kavi is afraid. Kavi tastes so as not to have to be afraid.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Your First Test | 10.1 |
| What Is Worth Testing? | 10.2 |
| Time, Network and Chance | 10.3 |
| Test the Whole Way | 10.4 |

### Lab 10.1 — Your First Test

Node brings its own test tool. Save the file as `price.test.js` and start `node --test`.

```js
import test from 'node:test';
import assert from 'node:assert/strict';

const total = (cups, price) => cups * price;

test('two cups cost twice as much', () => {
  assert.equal(total(2, 12), 24);
});
test('objects are compared with deepEqual', () => {
  assert.deepEqual({ a: [1] }, { a: [1] });
});
test('this one fails, so you see what it looks like', () => {
  assert.equal(total(3, 12), 35);
});
```

| | |
|---|---|
| `node --test` | runs all files that end in `.test.js` |
| `node --test --watch` | again after each change |
| `assert.equal(a, b)` | the same value |
| `assert.deepEqual(a, b)` | the same content |
| `assert.throws(fn)`, `assert.rejects(promise)` | an error must come |

**→ Challenge: The List That Changed in Secret**

### Lab 10.2 — What Is Worth Testing?

| Test this | Example |
|---|---|
| the normal way | 2 cups |
| the borders | 0, 1, 9, 10 |
| the wrong way | -1, `"two"`, nothing |
| every bug you found | first a test that fails, then the repair |

You don't have to test Express or Node. They have their own tests.

**→ Challenge: Write Tests That Catch It**

### Lab 10.3 — Time, Network and Chance

A function that gets the clock from outside can be tested at any time of day:

```js
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';

function createGreeter({ now, send }) {
  return () => send(now().getUTCHours() < 12 ? 'Good morning' : 'Good evening');
}

test('in the morning', () => {
  const send = mock.fn();
  createGreeter({ now: () => new Date('2026-04-01T08:00:00Z'), send })();
  assert.deepEqual(send.mock.calls[0].arguments, ['Good morning']);
  assert.equal(send.mock.callCount(), 1);
});
```

`mock.fn()` is a function that remembers how it was called. In the program you hand in `() => new Date()` and the real `send`.

**→ Challenge: The Test That Fails at Night**

### Lab 10.4 — Test the Whole Way

A test through everything: a real request, the real app, a real database for tests.

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';

const app = express();                                  // really: import { app } from './app.js'
app.get('/menu', (req, res) => res.json(['tea']));

test('GET /menu', async () => {
  const server = app.listen(0);                         // 0: any free port
  await new Promise(ready => server.once('listening', ready));
  const response = await fetch('http://localhost:' + server.address().port + '/menu');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), ['tea']);
  server.close();
});
```

| | Many | Few |
|---|---|---|
| Kind | small functions, no network | requests through the whole app |
| Fast? | thousands per second | some per second |
| Finds | wrong rules | wrong SQL, wrong order of middleware, wrong status |

**→ Challenge: All Green, Still Broken**

> [!try]
> The third test in Lab 10.1 fails. Repair the **test**, and then break the function `total` on purpose. How many tests notice it?

---

## Chapter 11 — Ready for the World

> [!story]
> At home your tea tastes great. But a shop is something else: a sign with opening hours, a fire extinguisher, a second gas bottle, somebody who notices when the queue gets too long. None of it changes the taste. All of it decides whether you are still open next month.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Not So Fast: Rate Limits | 11.1 |
| Remember Answers: Caching | 11.2 |
| Logs You Can Search | 11.3 |
| Stop Without Losing Orders | 11.4 |
| Into a Container and Online | 11.5 |

### Lab 11.1 — Not So Fast: Rate Limits

| Route | A good limit |
|---|---|
| login, "forgot password" | 5 per minute |
| normal API | 100 per minute |
| expensive reports | 5 per hour, only with login |

Too many: status **429** and the header `Retry-After`. In a project take the package `express-rate-limit`. If your server stands behind a proxy, set `app.set('trust proxy', 1)`, or all visitors look like one.

**→ Challenge: Not So Fast**

### Lab 11.2 — Remember Answers: Caching

| Where | How | Good for |
|---|---|---|
| in the browser | header `Cache-Control: max-age=3600` | images, the menu |
| in your program | a `Map` with a time | small, rarely changing data |
| Redis | with an expiry time | several servers |

```js
import express from 'express';
const app = express();

let asked = 0, memory = null;
app.get('/weather', (req, res) => {
  if (!memory || Date.now() > memory.until) memory = { value: ++asked, until: Date.now() + 60_000 };
  res.set('Cache-Control', 'max-age=60').json({ askedTheRealService: memory.value });
});
app.listen(3000);

// try: GET /weather
// try: GET /weather
```

> [!mistake]
> **Personal answers in a shared cache.** Then Mani sees Divya's basket. For everything with a login: `Cache-Control: private` or `no-store`.

**→ Challenge: Ask Once, Remember**

### Lab 11.3 — Logs You Can Search

```js
const log = (level, msg, more) => console.log(JSON.stringify({ level, msg, ...more }));

log('info', 'order created', { orderId: 17, ms: 42, requestId: 'a1b2' });
log('error', 'payment failed', { orderId: 18, requestId: 'a1b3' });
```

One line, one event, as JSON. Then you can ask "all errors for order 18". The package **pino** does it fast and can hide fields such as passwords.

A route `GET /health` tells the cloud service whether you are alive:

| Route | Asks |
|---|---|
| `/health` | does the program run? Without looking at the database |
| `/ready` | can it work? With a short question to the database |

**→ Challenge: What Belongs in the Log?**

### Lab 11.4 — Stop Without Losing Orders

```js
process.once('SIGTERM', () => {
  console.log('1. take no new guests');
  console.log('2. finish the running orders');
  console.log('3. close the database, then go');
});
process.emit('SIGTERM');      // the cloud does this with every new version
```

**→ Challenge: Close the Shop Properly**

### Lab 11.5 — Into a Container and Online

```text
# Dockerfile
FROM node:26-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "src/server.js"]
```

| Line | Why |
|---|---|
| `package*.json` first | the packages are only installed again when they change |
| `npm ci --omit=dev` | exactly the lock file, without the tools for you |
| `USER node` | not as root |
| `node …` and not `npm start` | then SIGTERM reaches your program |

**Before you go online:**

| Check | |
|---|---|
| `NODE_ENV=production` | no error details for users, and Express is faster |
| Secrets | in the settings of the service, not in the image |
| `npm audit` | no known serious holes |
| Backup of the database | and restored once as a test |
| HTTPS | the service or a proxy such as Caddy does it |

> [!try]
> Which of these points are missing in your last project? Choose one and do it today.

**→ Challenge: Three Minutes for One Comma**

---

## Chapter 12 — Projects and Final Check

> [!story]
> Kavi puts the key on the counter. "Tomorrow I'm at a wedding. You have the shop." No one stands beside you any more. But you know how to take a slip, check it, pass it on, keep the book, and what to say when the stove is broken.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Order Desk | 12.1 |
| Short Links | 12.2 |
| Final Check | 12.3 |

### Lab 12.1 — The Order Desk

Work in this order, as in a real project:

1. Read the whole table of the task. What does one order look like?
2. First only `POST /orders`, without checks. Does it run?
3. Then the checks, then the other routes.
4. Last: 404 and the error handler.

**→ Challenge: Project: The Order Desk**

### Lab 12.2 — Short Links

Here the store and the random code come from outside. Ask yourself: why does that make the service easier to test?

**→ Challenge: Project: Short Links**

### Lab 12.3 — Final Check

No hints and no solution. The most important thing here is the **order** of the steps: what do you check first, and when may you change something?

**→ Challenge: Final Check: The Payment Bell**

> [!ivlothaan]
> Look back: a request comes in, you **check** it, you apply the **rules**, you **save**, you **answer**. All frameworks, in all languages, do only this. What you learned here works in NestJS and Fastify, and also in Django and Spring.

> [!try]
> Now build it for real, on your own computer, with a database: the shop project is the next stage of your roadmap.
