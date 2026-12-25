/**
 * Node.js track. `node-code` runs in js/engine/nodekit.js; a test case is `run`: code that sees the exports
 * of the learner's module plus request(app, method, path, { headers, body }), logs, files, runTests, sleep, mockFn.
 * Order here = order of the links in lessons/node/tutorial.md. scripts/check_node.mjs repeats every solution in real Node.
 */
const ex = (id, type, difficulty, concepts, title, whyMatters, prompt) => ({ id: 'node-' + id, track: 'node', type, difficulty, concepts, title, whyMatters, prompt });
const M = (id, concepts, title, whyMatters, prompt, code, options, hints, explanation) => Object.assign(ex(id, 'mcq', 'medium', concepts, title, whyMatters, prompt),
  { code, options: options.map((text, i) => ({ text, correct: i === 0 })), hints, explanation });
const S = (id, concepts, title, whyMatters, prompt, code, answerLine, hints, explanation) =>
  Object.assign(ex(id, 'spot', 'medium', concepts, title, whyMatters, prompt), { code, answerLine, hints, explanation });
const T = (description, run, expected, more) => ({ description, run, expected, ...more });
/** exports: the names the learner's module must export. o: { difficulty, assessment, setup } */
const N = (id, concepts, title, whyMatters, prompt, exports, starterCode, solutionCode, testCases, hints, explanation, o = {}) =>
  Object.assign(ex(id, 'node-code', o.difficulty || 'medium', concepts, title, whyMatters, prompt), { exports, starterCode, solutionCode, testCases, hints, explanation },
    o.setup ? { setup: o.setup } : {}, o.assessment ? { assessment: true } : {});

const MENU = `const menu = [
  { id: 1, name: 'Masala tea', price: 12 },
  { id: 2, name: 'Ginger tea', price: 15 },
  { id: 3, name: 'Filter coffee', price: 20 }
];`;

export const NODE_EXERCISES = [
  // ---------- 1 ----------
  N('c1-cli', ['process.argv', 'exitCode'], 'A Tool for the Terminal', 'Scripts for the terminal are the fastest way to save yourself daily work.',
    'Somebody starts your tool like this: `node bill.js tea:2 coffee:1`\n\nPrint **one** line for each part, in the same order, and then the total:\n\n```\ntea x 2 = 24\ncoffee x 1 = 20\nTotal: 44\n```\n\nFor a drink that isn\'t in `prices`, print `Unknown: juice` with `console.error`, set `process.exitCode = 1`, and leave it out of the total.',
    [], "const prices = { tea: 12, coffee: 20, milk: 30 };\nconst orders = process.argv.slice(2); // for example ['tea:2', 'coffee:1']\n\n// Your code here\n",
    `const prices = { tea: 12, coffee: 20, milk: 30 };
const orders = process.argv.slice(2); // for example ['tea:2', 'coffee:1']

let total = 0;
for (const order of orders) {
  const [name, count] = order.split(':');
  if (!Object.hasOwn(prices, name)) {
    console.error('Unknown: ' + name);
    process.exitCode = 1;
    continue;
  }
  const sum = prices[name] * Number(count);
  total += sum;
  console.log(name + ' x ' + count + ' = ' + sum);
}
console.log('Total: ' + total);
`,
    [T('tea:2 coffee:1', 'return logs', ['tea x 2 = 24', 'coffee x 1 = 20', 'Total: 44'], { argv: ['tea:2', 'coffee:1'] }),
      T('nothing ordered', 'return [logs, process.exitCode === undefined]', [['Total: 0'], true], { argv: [] }),
      T('an unknown drink: message and exit code 1', 'return [logs, process.exitCode]', [['Unknown: juice', 'milk x 3 = 90', 'Total: 90'], 1], { argv: ['juice:5', 'milk:3'] }),
      T('"constructor" isn\'t a drink', 'return logs', ['Unknown: constructor', 'Total: 0'], { argv: ['constructor:1'] })],
    ['`\'tea:2\'.split(\':\')` gives two texts.', '`Object.hasOwn(prices, name)` asks if the drink exists.', '`continue` jumps to the next order.'],
    'An exit code other than 0 tells the terminal and every script around your tool that something went wrong.', { difficulty: 'easy', setup: { argv: ['tea:2', 'coffee:1', 'juice:1'] } }),
  N('c1-config', ['process.env', 'configuration'], 'Settings From Outside', 'The same program runs on your PC, in the test and on the server. Only its settings differ.',
    'Write `loadConfig(env)`. It gets an object like `process.env` and returns `{ port, secret }`.\n\n- `port` is a **number**. Without `PORT` it is `3000`.\n- If `PORT` isn\'t a whole number from 1 to 65535, throw an `Error` with the message `PORT is not valid`.\n- If `SECRET` is missing or empty, throw an `Error` with the message `SECRET is missing`.\n\nCheck `PORT` first.',
    ['loadConfig'], 'export function loadConfig(env) {\n  // Your code here\n}\n',
    `export function loadConfig(env) {
  const port = env.PORT === undefined ? 3000 : Number(env.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT is not valid');
  if (!env.SECRET) throw new Error('SECRET is missing');
  return { port, secret: env.SECRET };
}
`,
    [T('uses 3000 when PORT is missing', "return loadConfig({ SECRET: 'abc' })", { port: 3000, secret: 'abc' }),
      T('PORT becomes a number', "return loadConfig({ PORT: '8080', SECRET: 'abc' })", { port: 8080, secret: 'abc' }),
      T('refuses PORT=eighty', "return loadConfig({ PORT: 'eighty', SECRET: 'abc' })", 'PORT is not valid', { error: true }),
      T('refuses PORT=0 and PORT=70000', "return ['0', '70000', '80.5'].map(p => { try { return loadConfig({ PORT: p, SECRET: 'x' }) } catch (e) { return e.message } })", ['PORT is not valid', 'PORT is not valid', 'PORT is not valid']),
      T('stops when SECRET is empty', "return loadConfig({ PORT: '80', SECRET: '' })", 'SECRET is missing', { error: true })],
    ['Everything in `process.env` is text.', '`Number(\'eighty\')` is `NaN`. `Number.isInteger(NaN)` is false.', 'Check first, return last.'],
    'A program that starts with a wrong setting fails later, in a strange place. Checking at the start gives one clear message instead.', { difficulty: 'easy' }),
  M('kc-c1-lock', ['package-lock', 'npm ci'], 'Works on My Machine', 'Different versions on two computers cost teams whole days.',
    'Your project works for you. On a friend\'s PC the same code crashes inside a package. `package.json` says `"express": "^5.1.0"`, and `package-lock.json` isn\'t in git. What is the reason, and what helps?', ['"dependencies": { "express": "^5.1.0" }'],
    ['`^` allows newer versions, so you two have different ones. Put the lock file into git and install with `npm ci`', 'The friend must copy your `node_modules` folder', '`^5.1.0` means exactly version 5.1.0, so both PCs have the same packages and the friend\'s installation of Node is broken', 'Delete `package.json` and install again'],
    ['What does the `^` sign allow?', 'Which file writes down the exact version of every package?'],
    'The lock file holds the exact version of every package. `npm ci` installs exactly those. `node_modules` never belongs in git.'),

  // ---------- 2 ----------
  M('kc-c2-order', ['event loop', 'microtasks'], 'What Is Printed First?', 'If you know this order, you can read async code without guessing.',
    'In which order are the letters printed?', ["console.log('A');", "setTimeout(() => console.log('B'), 0);", "Promise.resolve().then(() => console.log('C'));", "console.log('D');"],
    ['A D C B', 'A B C D', 'A C D B', 'A D B C'],
    ['First the whole file runs, line by line.', 'Then the promises that are ready, and only then the timers.'],
    'Normal code runs to its end: A, D. Then come finished promises: C. Timers come last: B, even with 0 milliseconds.'),
  M('kc-c2-block', ['event loop', 'blocking'], 'One Sum Stops Everybody', 'Node has one thread for your code. If you hold it, all users wait.',
    'One user opens `/report`. It calculates for 5 seconds in a `for` loop. What do the other users of the server see meanwhile?', ["app.get('/report', (req, res) => {", '  let sum = 0;', '  for (let i = 0; i < 5e9; i++) sum += i;', '  res.json({ sum });', '});'],
    ['Nobody gets an answer until the loop is finished', 'Only the user of `/report` waits', 'Node starts a second thread for them, so they notice nothing', 'It helps to write `async` before the function'],
    ['How many threads run your JavaScript?', '`async` doesn\'t move the work to somewhere else.'],
    'Your code runs on one thread. `await` lets others go first only while you wait for something outside. For long calculations use a worker thread or a job queue.'),
  N('c2-parallel', ['Promise.all', 'await'], 'Three Calls at Once', 'Waiting one after another is the most common reason for slow pages.',
    'Write `loadPage(getUser, getMenu, getStock)`. All three are async functions without parameters, and none needs the result of another.\n\nReturn `{ user, menu, stock }`. Start all three **at the same time**. If `getStock` fails, `stock` is `null` and the page still works. If one of the others fails, `loadPage` fails too.',
    ['loadPage'], 'export async function loadPage(getUser, getMenu, getStock) {\n  // Your code here\n}\n',
    `export async function loadPage(getUser, getMenu, getStock) {
  const [user, menu, stock] = await Promise.all([
    getUser(),
    getMenu(),
    getStock().catch(() => null)
  ]);
  return { user, menu, stock };
}
`,
    [T('returns the three results', "return loadPage(async () => 'Mani', async () => ['tea'], async () => 5)", { user: 'Mani', menu: ['tea'], stock: 5 }),
      T('all three are started before the first one ends', 'let now = 0, most = 0; const slow = v => async () => { most = Math.max(most, ++now); await sleep(20); now--; return v }; await loadPage(slow(1), slow(2), slow(3)); return most', 3),
      T('works without the stock', "return loadPage(async () => 'Mani', async () => [], async () => { throw new Error('down') })", { user: 'Mani', menu: [], stock: null }),
      T('fails when the menu fails', "return loadPage(async () => 'Mani', async () => { throw new Error('no menu') }, async () => 1)", 'no menu', { error: true })],
    ['`await getUser(); await getMenu();` waits one after another.', '`Promise.all([...])` gets promises, so the functions are already started.', '`getStock().catch(() => null)` turns a failure into a value.'],
    'Three calls of 200 ms take 200 ms instead of 600 ms. The `.catch` on one promise decides which part of the page may be missing.'),
  N('c2-timeout', ['AbortSignal.timeout', 'fetch'], 'Don\'t Wait Forever', 'A slow partner must not make your own server slow.',
    'Write `getRate(url)`. It asks `url` with `fetch` and returns the number `rate` from the JSON.\n\n- Give up after **100 ms** and return `null`.\n- When the answer isn\'t ok (`response.ok` is false) or there is no connection, return `null` as well.',
    ['getRate'], 'export async function getRate(url) {\n  // Your code here\n}\n',
    `export async function getRate(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(100) });
    if (!response.ok) return null;
    const data = await response.json();
    return data.rate;
  } catch {
    return null;
  }
}
`,
    [T('returns the rate', "return getRate('https://rates.example/usd')", 88.5, { web: 'u => ({ body: { rate: 88.5 } })' }),
      T('gives up on a slow server', "const start = Date.now(); const r = await getRate('https://rates.example/usd'); return [r, Date.now() - start < 600]", [null, true], { web: 'u => ({ body: { rate: 1 }, delay: 1500 })' }),
      T('answer 500 gives null', "return getRate('https://rates.example/usd')", null, { web: 'u => ({ status: 500, body: { rate: 7 } })' }),
      T('no connection gives null', "return getRate('https://rates.example/usd')", null, { web: 'u => null' })],
    ['`fetch` accepts `{ signal: AbortSignal.timeout(100) }`.', 'A timeout and a missing connection both throw, so one `try` catches both.', '`fetch` does **not** throw for the status 500.'],
    'Without a limit, `fetch` can wait for minutes. `AbortSignal.timeout` stops the waiting, and a missing rate is easier to handle than a hanging page.'),
  N('c2-limit', ['concurrency', 'Promise.all'], 'Only Three at a Time', 'Starting 5,000 downloads at once gets you blocked, or runs out of memory.',
    'Write `mapLimit(items, limit, fn)`. It calls the async function `fn(item)` for each item, but never more than `limit` at the same time. It returns the results **in the order of the items**. If one call fails, `mapLimit` fails.',
    ['mapLimit'], 'export async function mapLimit(items, limit, fn) {\n  // Your code here\n}\n',
    `export async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}
`,
    [T('results stay in order', 'return mapLimit([30, 5, 15, 1], 2, async ms => { await sleep(ms); return ms * 2 })', [60, 10, 30, 2]),
      T('never more than 3 at once, but really 3', 'let now = 0, most = 0; await mapLimit([1,2,3,4,5,6,7,8], 3, async () => { most = Math.max(most, ++now); await sleep(5); now-- }); return most', 3),
      T('a free place is used at once', 'const done = []; await mapLimit([120, 10, 10, 10], 2, async ms => { await sleep(ms); done.push(ms) }); return done', [10, 10, 10, 120]),
      T('an empty list', 'return mapLimit([], 3, async () => 1)', []),
      T('fails when one fails', "return mapLimit([1, 2], 2, async n => { if (n === 2) throw new Error('broken'); return n })", 'broken', { error: true })],
    ['Think of `limit` helpers. Each one takes the next item from the pile until it is empty.', 'All helpers share one counter `next`.', 'Save each result at the place of its item: `results[i] = …`'],
    'Groups of three would wait for the slowest one in each group. With helpers who take the next item, no place stays empty.', { difficulty: 'hard' }),

  // ---------- 3 ----------
  N('c3-json', ['fs/promises', 'ENOENT'], 'Read It, or Start Empty', 'Swallowing every error can destroy data: a broken file looks like an empty one.',
    'Write `loadOrders(path)`. It reads a JSON file and returns its content.\n\nIf the file doesn\'t exist yet, return an empty array. **Every other** problem, for example broken JSON, must still be an error.',
    ['loadOrders'], "import { readFile } from 'node:fs/promises';\n\nexport async function loadOrders(path) {\n  // Your code here\n}\n",
    `import { readFile } from 'node:fs/promises';

export async function loadOrders(path) {
  let text;
  try {
    text = await readFile(path, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  return JSON.parse(text);
}
`,
    [T('returns the content', "return loadOrders('orders.json')", [{ id: 1 }], { files: { 'orders.json': '[{"id":1}]' } }),
      T('no file yet: an empty list', "return loadOrders('orders.json')", []),
      T('broken JSON is still an error', "try { await loadOrders('orders.json'); return 'no error' } catch (e) { return e.name }", 'SyntaxError', { files: { 'orders.json': '[{"id":1' } }),
      T('a folder instead of a file is still an error', "try { await loadOrders('data'); return 'no error' } catch (e) { return e.code }", 'EISDIR', { files: { 'data/a.txt': '' } })],
    ['File errors have a `code`.', '`ENOENT` means "no such file". Look for exactly this one.', '`throw error` gives all others on.'],
    'If you return `[]` for a broken file, the next save replaces the old orders with an empty list. Catch only the error you expect.'),
  N('c3-save', ['writeFile', 'rename'], 'Never Half a File', 'If the power goes off while saving, you still want yesterday\'s data.',
    'Write `saveJson(path, data)`. First write the JSON (with 2 spaces, `JSON.stringify(data, null, 2)`) into the file `path + \'.tmp\'`. Then rename it to `path`.\n\nIf `data` can\'t be turned into JSON, the old file must stay as it was.',
    ['saveJson'], "import { writeFile, rename } from 'node:fs/promises';\n\nexport async function saveJson(path, data) {\n  // Your code here\n}\n",
    `import { writeFile, rename } from 'node:fs/promises';

export async function saveJson(path, data) {
  const text = JSON.stringify(data, null, 2);
  await writeFile(path + '.tmp', text);
  await rename(path + '.tmp', path);
}
`,
    [T('the file has the new content', "await saveJson('menu.json', { tea: 12 }); return files.read('menu.json')", '{\n  "tea": 12\n}', { files: { 'menu.json': '{}' } }),
      T('first .tmp, then rename', "await saveJson('menu.json', [1]); return files.ops.filter(o => /^(writeFile|rename)/.test(o)).slice(0, 2)", ['writeFile menu.json.tmp', 'rename menu.json.tmp'], { kit: true }),
      T('no .tmp file is left', "await saveJson('menu.json', [1]); return files.list()", ['menu.json']),
      T('bad data leaves the old file alone', "const loop = {}; loop.me = loop; try { await saveJson('menu.json', loop) } catch {} return files.read('menu.json')", 'old', { files: { 'menu.json': 'old' } })],
    ['Make the text first. If that fails, nothing has been touched.', '`await writeFile(path + \'.tmp\', text)`', '`await rename(from, to)`'],
    'Writing takes time, and a crash in the middle leaves half a file. Renaming on the same disk is one step: there is always the old or the new file.'),
  N('c3-lines', ['streams', 'readline'], 'Count in a Big File', 'A log file with 10 GB doesn\'t fit into memory. Line by line it is no problem.',
    'A file has one sale per line: `tea,2`. Write `countSales(path)` and return an object with the sum for each product, for example `{ tea: 5, coffee: 1 }`.\n\nRead the file **line by line** with `createReadStream` and `createInterface`, not with `readFile`. Skip empty lines.',
    ['countSales'], "import { createReadStream } from 'node:fs';\nimport { createInterface } from 'node:readline';\n\nexport async function countSales(path) {\n  // Your code here\n}\n",
    `import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

export async function countSales(path) {
  const lines = createInterface({ input: createReadStream(path, 'utf8') });
  const sums = {};
  for await (const line of lines) {
    if (!line.trim()) continue;
    const [name, count] = line.split(',');
    sums[name] = (sums[name] ?? 0) + Number(count);
  }
  return sums;
}
`,
    [T('adds up each product', "return countSales('sales.csv')", { tea: 5, coffee: 1 }, { files: { 'sales.csv': 'tea,2\ncoffee,1\ntea,3\n' } }),
      T('skips empty lines, and the last line may have no line break', "return countSales('sales.csv')", { milk: 4 }, { files: { 'sales.csv': '\nmilk,1\n\nmilk,3' } }),
      T('30,000 lines', "return countSales('big.csv')", { tea: 60000 }, { files: { 'big.csv': 'tea,2\n'.repeat(30000) } }),
      T('without readFile', "await countSales('a.csv'); return files.ops.some(o => o.startsWith('readFile'))", false, { kit: true, files: { 'a.csv': 'tea,1' } })],
    ['`const lines = createInterface({ input: createReadStream(path, \'utf8\') })`', '`for await (const line of lines)`', '`Number(count)`, or you will glue texts together.'],
    'The stream holds only a small piece of the file at a time. Memory stays the same for 1 MB and for 10 GB.'),
  N('c3-safe', ['path traversal', 'path.resolve'], 'Stay in the Folder', 'With ../ in a file name, attackers read your .env file.',
    'Users download files from the folder `/srv/uploads`. Write `safePath(name)`. It returns the full path of the file.\n\nIf the path would leave the folder, throw an `Error` with the message `Not allowed`. Watch out: `/srv/uploads-old` also starts with `/srv/uploads`.',
    ['safePath'], "import path from 'node:path';\n\nconst BASE = '/srv/uploads';\n\nexport function safePath(name) {\n  // Your code here\n}\n",
    `import path from 'node:path';

const BASE = '/srv/uploads';

export function safePath(name) {
  const full = path.resolve(BASE, name);
  if (!full.startsWith(BASE + path.sep)) throw new Error('Not allowed');
  return full;
}
`,
    [T('a normal file', "return safePath('bill.pdf')", '/srv/uploads/bill.pdf'),
      T('a file in a subfolder', "return safePath('2026/bill.pdf')", '/srv/uploads/2026/bill.pdf'),
      T('.. inside the folder is fine', "return safePath('2026/../bill.pdf')", '/srv/uploads/bill.pdf'),
      T('refuses ../../etc/passwd', "return safePath('../../etc/passwd')", 'Not allowed', { error: true }),
      T('refuses /etc/passwd and ../uploads-old/a', "return ['/etc/passwd', '../uploads-old/a.txt', '..'].map(n => { try { return safePath(n) } catch (e) { return e.message } })", ['Not allowed', 'Not allowed', 'Not allowed'])],
    ['`path.resolve(BASE, name)` calculates the real path, with all `..` applied.', 'Compare **after** that.', 'Compare with `BASE + path.sep`, so that `uploads-old` doesn\'t fit.'],
    'Searching for `..` in the text isn\'t enough, because there are many ways to write it. Calculate the final path, and then check where it is.'),

  // ---------- 4 ----------
  M('kc-c4-status', ['status codes', 'HTTP'], 'The Right Number', 'The status is read by programs. A wrong one makes them do wrong things.',
    'Somebody sends an order for 0 cups. Your code notices it. Which answer is right?', ["POST /orders", '{ "drink": "tea", "cups": 0 }'],
    ['400 with a message that says what is wrong', '200 with `{ "error": "cups" }`, because the server itself worked', '500, because the order doesn\'t work', '404, because there is no such order'],
    ['Whose mistake is it: the client\'s or the server\'s?', '4xx: the client must change something. 5xx: the server has a problem.'],
    '4xx says "change your request", 5xx says "try later, it is our fault". With a 200 the other program believes that all is well.'),
  N('c4-routes', ['node:http', 'status codes'], 'Three Answers', 'Under every framework there is this one function: a request comes in, an answer goes out.',
    'Build a server with `node:http` and export it as `server`. Answer with JSON and the header `Content-Type: application/json`:\n\n- `GET /health`: status 200, `{ "ok": true }`\n- `GET /menu`: status 200, the array `menu`\n- a known path with another method: status 405, `{ "error": "Method not allowed" }`\n- everything else: status 404, `{ "error": "Not found" }`\n\nA query like `/menu?x=1` must not disturb it. Don\'t call `listen`.',
    ['server'], `import { createServer } from 'node:http';\n\n${MENU}\n\nexport const server = createServer((req, res) => {\n  // Your code here\n});\n`,
    `import { createServer } from 'node:http';

${MENU}

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

const pages = { '/health': () => ({ ok: true }), '/menu': () => menu };

export const server = createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (!Object.hasOwn(pages, pathname)) return send(res, 404, { error: 'Not found' });
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
  send(res, 200, pages[pathname]());
});
`,
    [T('GET /health', "const r = await request(server, 'GET', '/health'); return [r.status, r.body, r.headers['content-type'].startsWith('application/json')]", [200, { ok: true }, true]),
      T('GET /menu?x=1', "const r = await request(server, 'GET', '/menu?x=1'); return [r.status, r.body.length]", [200, 3]),
      T('GET /nothing', "const r = await request(server, 'GET', '/nothing'); return [r.status, r.body]", [404, { error: 'Not found' }]),
      T('POST /menu', "const r = await request(server, 'POST', '/menu', { body: { a: 1 } }); return [r.status, r.body]", [405, { error: 'Method not allowed' }])],
    ['`new URL(req.url, \'http://localhost\').pathname` is the path without the query.', '`res.writeHead(status, { \'Content-Type\': \'application/json\' })`', 'Every way through the function must reach `res.end(…)`.'],
    'A server is one function. It looks at `req.method` and `req.url` and must finish every answer exactly once.'),
  N('c4-body', ['request body', 'limit'], 'Collect the Body', 'Without a limit, one user can fill the memory of your server.',
    'The body of a request arrives in pieces. Write `readJson(req, limit)`. It collects the pieces and returns the finished object.\n\nThrow an error with the property `status`:\n- more than `limit` **bytes**: `status` 413\n- not valid JSON: `status` 400',
    ['readJson'], 'export async function readJson(req, limit) {\n  // Your code here: for await (const chunk of req) …\n}\n',
    `export async function readJson(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw Object.assign(new Error('Too large'), { status: 413 });
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw Object.assign(new Error('Not valid JSON'), { status: 400 });
  }
}
`,
    [T('puts the pieces together', "async function* req() { yield Buffer.from('{\"tea\":'); yield Buffer.from('2}') } return readJson(req(), 100)", { tea: 2 }),
      T('a letter cut in two pieces', "const b = Buffer.from('{\"name\":\"தேநீர்\"}'); async function* req() { yield b.subarray(0, 11); yield b.subarray(11) } return readJson(req(), 100)", { name: 'தேநீர்' }),
      T('exactly the limit is fine, one more byte isn\'t', "async function* req() { yield Buffer.from('[1,2]') } const a = await readJson(req(), 5); try { await readJson(req(), 4); return 'no error' } catch (e) { return [a, e.status] }", [[1, 2], 413]),
      T('stops at once and doesn\'t read on', "let read = 0; async function* req() { while (read < 50) { read++; yield Buffer.from('xxxxxxxxxx') } } try { await readJson(req(), 25) } catch (e) { return [e.status, read] }", [413, 3]),
      T('broken JSON', "async function* req() { yield Buffer.from('{\"tea\":') } try { await readJson(req(), 100); return 'no error' } catch (e) { return e.status }", 400)],
    ['Each `chunk` is a `Buffer`. Its `length` is the number of bytes.', 'Put the buffers together first (`Buffer.concat`), and then make text of them.', '`Object.assign(new Error(\'…\'), { status: 413 })`'],
    'Tamil letters need three bytes. If you turn each piece into text alone, a letter on the border breaks. And the limit must work while you read, not after it.'),
  S('c4-hang', ['res.end', 'return'], 'The Page That Never Loads', 'A forgotten answer looks like a slow internet connection and is hard to find.',
    'Some requests never get an answer: the browser loads and loads. Which line is the reason?', ["const server = createServer((req, res) => {", "  if (req.url === '/menu') {", "    res.writeHead(200, { 'Content-Type': 'application/json' });", '    res.end(JSON.stringify(menu));', "  } else if (req.url.startsWith('/menu/')) {", "    const item = menu.find(m => m.id === Number(req.url.slice(6)));", '    if (item) res.end(JSON.stringify(item));', '  } else {', '    res.writeHead(404);', "    res.end('Not found');", '  }', '});'], 6,
    ['Go through the code once for each possible request.', 'What happens for `/menu/99`?'],
    'For an unknown id nothing is sent, because the `if` has no `else`. Every way through a handler needs exactly one end.'),

  // ---------- 5 ----------
  N('c5-menu', ['Express', 'params', 'query'], 'A Menu API', 'Lists with filters and single items: half of all APIs are made of these two.',
    'Build two routes with Express and export `app`:\n\n- `GET /menu` returns all drinks. With `?max=15` it returns only those that cost **at most** 15. If `max` isn\'t a number, answer 400 with `{ "error": "max must be a number" }`.\n- `GET /menu/:id` returns one drink. If it doesn\'t exist, answer 404 with `{ "error": "Not found" }`.',
    ['app'], `import express from 'express';\n\n${MENU}\n\nexport const app = express();\n\n// Your routes here\n`,
    `import express from 'express';

${MENU}

export const app = express();

app.get('/menu', (req, res) => {
  if (req.query.max === undefined) return res.json(menu);
  const max = Number(req.query.max);
  if (req.query.max === '' || Number.isNaN(max)) return res.status(400).json({ error: 'max must be a number' });
  res.json(menu.filter(m => m.price <= max));
});

app.get('/menu/:id', (req, res) => {
  const item = menu.find(m => m.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});
`,
    [T('GET /menu', "return (await request(app, 'GET', '/menu')).body.map(m => m.id)", [1, 2, 3]),
      T('GET /menu?max=15 includes 15', "return (await request(app, 'GET', '/menu?max=15')).body.map(m => m.id)", [1, 2]),
      T('GET /menu?max=0 is an empty list', "return (await request(app, 'GET', '/menu?max=0')).body", []),
      T('GET /menu?max=cheap', "const r = await request(app, 'GET', '/menu?max=cheap'); return [r.status, r.body]", [400, { error: 'max must be a number' }]),
      T('GET /menu/2', "return (await request(app, 'GET', '/menu/2')).body.name", 'Ginger tea'),
      T('GET /menu/99', "const r = await request(app, 'GET', '/menu/99'); return [r.status, r.body]", [404, { error: 'Not found' }])],
    ['`req.params.id` and `req.query.max` are always text.', 'Is `max` there at all? Ask with `=== undefined`, because `0` is also a number.', '`return res.status(404).json(…)` ends the function too.'],
    'Everything in the URL is text. Convert it, check it, and only then work with it.', { difficulty: 'easy' }),
  N('c5-logger', ['middleware', 'finish'], 'Who Was Here?', 'When something breaks at night, the log is the only witness.',
    'Write a middleware `logger`. For each request it prints one line **after the answer is finished**, for example:\n\n`GET /menu 200`\n\nUse `req.originalUrl`, so that the full path is shown even in a router. Then put it in front of the routes of `app`.',
    ['app', 'logger'], "import express from 'express';\n\nexport function logger(req, res, next) {\n  // Your code here\n}\n\nexport const app = express();\n// Use the logger here\n\napp.get('/menu', (req, res) => res.json(['tea']));\napp.get('/broken', () => { throw new Error('oops'); });\napp.use((error, req, res, next) => res.status(500).json({ error: 'Server error' }));\n",
    `import express from 'express';

export function logger(req, res, next) {
  res.on('finish', () => {
    console.log(req.method + ' ' + req.originalUrl + ' ' + res.statusCode);
  });
  next();
}

export const app = express();
app.use(logger);

app.get('/menu', (req, res) => res.json(['tea']));
app.get('/broken', () => { throw new Error('oops'); });
app.use((error, req, res, next) => res.status(500).json({ error: 'Server error' }));
`,
    [T('logs a normal request', "const r = await request(app, 'GET', '/menu'); await sleep(20); return [r.body, logs]", [['tea'], ['GET /menu 200']]),
      T('knows the real status of an error', "await request(app, 'GET', '/broken'); await sleep(20); return logs", ['GET /broken 500']),
      T('unknown pages are logged too', "await request(app, 'POST', '/nothing?a=1'); await sleep(20); return logs", ['POST /nothing?a=1 404'])],
    ['`res.on(\'finish\', () => { … })` runs when the answer has been sent.', 'Call `next()` straight away, or the request hangs.', '`app.use(logger)` must stand **above** the routes.'],
    'At the beginning nobody knows the status yet. So the middleware leaves a note ("tell me when it is finished") and lets the request go on.'),
  N('c5-order', ['middleware order', 'debugging'], 'The Middleware That Came Too Late', 'Express works from top to bottom. A line in the wrong place is a bug without an error message.',
    'Fix the bugs in this server. The code of each part is right, but two parts stand in the wrong place:\n\n- `POST /orders` with `{ "drink": "tea" }` should answer 201 with `{ "drink": "tea" }`\n- unknown pages should answer 404 with `{ "error": "Not found" }`\n- `GET /menu` should answer with the menu',
    ['app'], "import express from 'express';\n\nexport const app = express();\n\napp.post('/orders', (req, res) => {\n  res.status(201).json({ drink: req.body.drink });\n});\n\napp.use((req, res) => res.status(404).json({ error: 'Not found' }));\n\napp.use(express.json());\n\napp.get('/menu', (req, res) => res.json(['tea', 'coffee']));\n",
    `import express from 'express';

export const app = express();

app.use(express.json());

app.post('/orders', (req, res) => {
  res.status(201).json({ drink: req.body.drink });
});

app.get('/menu', (req, res) => res.json(['tea', 'coffee']));

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
`,
    [T('POST /orders', "const r = await request(app, 'POST', '/orders', { body: { drink: 'tea' } }); return [r.status, r.body]", [201, { drink: 'tea' }]),
      T('GET /menu', "const r = await request(app, 'GET', '/menu'); return [r.status, r.body]", [200, ['tea', 'coffee']]),
      T('GET /nothing', "const r = await request(app, 'GET', '/nothing'); return [r.status, r.body]", [404, { error: 'Not found' }])],
    ['Who fills `req.body`, and when?', 'The 404 part catches everything that comes to it.', 'Order: body parser, routes, 404, error handler.'],
    'A request walks from top to bottom until somebody answers. What must happen before the routes stands above them, and the 404 comes after all of them.'),
  N('c5-router', ['Router', 'middleware'], 'Split by Topic', 'A server with one file of 3,000 lines is hard to change. Routers cut it into rooms.',
    'Build a `Router` for orders and mount it at `/orders`:\n\n- `GET /orders` returns the array `orders`\n- `DELETE /orders/:id` removes the order and answers 204 without a body, or 404 with `{ "error": "Not found" }`\n\nAll routes of this router need the header `x-staff-key: chai`. Without it, answer 401 with `{ "error": "Staff only" }`. `GET /menu` stays open for everybody.',
    ['app'], "import express, { Router } from 'express';\n\nconst orders = [{ id: 1, drink: 'tea' }, { id: 2, drink: 'coffee' }];\n\nexport const app = express();\napp.get('/menu', (req, res) => res.json(['tea', 'coffee']));\n\n// Your router here\n",
    `import express, { Router } from 'express';

const orders = [{ id: 1, drink: 'tea' }, { id: 2, drink: 'coffee' }];

export const app = express();
app.get('/menu', (req, res) => res.json(['tea', 'coffee']));

const staff = Router();
staff.use((req, res, next) => {
  if (req.get('x-staff-key') !== 'chai') return res.status(401).json({ error: 'Staff only' });
  next();
});
staff.get('/', (req, res) => res.json(orders));
staff.delete('/:id', (req, res) => {
  const i = orders.findIndex(o => o.id === Number(req.params.id));
  if (i === -1) return res.status(404).json({ error: 'Not found' });
  orders.splice(i, 1);
  res.status(204).end();
});
app.use('/orders', staff);
`,
    [T('without the key', "const r = await request(app, 'GET', '/orders'); return [r.status, r.body]", [401, { error: 'Staff only' }]),
      T('with the key', "return (await request(app, 'GET', '/orders', { headers: { 'x-staff-key': 'chai' } })).body.length", 2),
      T('delete, and it is really gone', "const h = { headers: { 'x-staff-key': 'chai' } }; const r = await request(app, 'DELETE', '/orders/1', h); return [r.status, r.text, (await request(app, 'GET', '/orders', h)).body]", [204, '', [{ id: 2, drink: 'coffee' }]]),
      T('delete an unknown order', "const h = { headers: { 'x-staff-key': 'chai' } }; const r = await request(app, 'DELETE', '/orders/9', h); return [r.status, r.body, (await request(app, 'GET', '/orders', h)).body.length]", [404, { error: 'Not found' }, 2]),
      T('delete without the key changes nothing', "await request(app, 'DELETE', '/orders/1'); return (await request(app, 'GET', '/orders', { headers: { 'x-staff-key': 'chai' } })).body.length", 2),
      T('the menu is open for all', "return (await request(app, 'GET', '/menu')).status", 200)],
    ['`const staff = Router(); staff.use(check); staff.get(\'/\', …); app.use(\'/orders\', staff);`', 'Inside the router, paths start after `/orders`.', '`findIndex` gives -1 for "not found". `splice(-1, 1)` would delete the last one!'],
    'A middleware inside a router guards only this router. New routes in it are safe by default, and nobody can forget the check.'),

  // ---------- 6 ----------
  N('c6-validate', ['validation', 'typeof'], 'Check the Order', 'Never trust the body of a request. It can hold anything.',
    'Write `checkOrder(body)`. It returns an array with **all** problems. An empty array means that the order is fine.\n\n- `body` isn\'t an object: `["Send a JSON object"]` and nothing else (arrays and `null` don\'t count as objects)\n- `drink` isn\'t one of `tea`, `coffee`, `milk`: `drink is not on the menu`\n- `cups` isn\'t a whole number from 1 to 20: `cups must be a whole number from 1 to 20`\n- `note` is there but isn\'t a text, or has more than 100 letters: `note is not valid`',
    ['checkOrder'], "const DRINKS = ['tea', 'coffee', 'milk'];\n\nexport function checkOrder(body) {\n  // Your code here\n}\n",
    `const DRINKS = ['tea', 'coffee', 'milk'];

export function checkOrder(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return ['Send a JSON object'];
  const errors = [];
  if (!DRINKS.includes(body.drink)) errors.push('drink is not on the menu');
  if (!Number.isInteger(body.cups) || body.cups < 1 || body.cups > 20) errors.push('cups must be a whole number from 1 to 20');
  if (body.note !== undefined && (typeof body.note !== 'string' || body.note.length > 100)) errors.push('note is not valid');
  return errors;
}
`,
    [T('a good order', "return checkOrder({ drink: 'tea', cups: 2 })", []),
      T('with a note', "return checkOrder({ drink: 'milk', cups: 20, note: 'less sugar' })", []),
      T('all problems at once', "return checkOrder({ drink: 'juice', cups: 0, note: 5 })", ['drink is not on the menu', 'cups must be a whole number from 1 to 20', 'note is not valid']),
      T('"2" as text, 1.5 and 21 are not fine', "return ['2', 1.5, 21, null].map(cups => checkOrder({ drink: 'tea', cups }).length)", [1, 1, 1, 1]),
      T('null, a list, a text and nothing', "return [null, [], 'tea', undefined].map(b => checkOrder(b))", [['Send a JSON object'], ['Send a JSON object'], ['Send a JSON object'], ['Send a JSON object']])],
    ['`typeof null` is `\'object\'`, and so is `typeof []`.', '`Number.isInteger(\'2\')` is false, and that is what we want.', 'Collect the problems in an array instead of returning at the first one.'],
    'Collecting all problems saves the user three attempts. Later you can leave this work to a library such as Zod, but the questions stay the same.'),
  N('c6-post', ['POST', '201', 'Location'], 'Create an Order', 'This is the route where money comes in. It must be right on every way.',
    'Write `POST /orders`. The function `checkOrder` is ready and returns an array of problems.\n\n- Problems: status 400 and `{ "errors": [ … ] }`. Nothing is saved.\n- All fine: save `{ id, drink, cups, status: "open" }` in `orders`. The first `id` is 1, then it counts up. Answer 201, with the header `Location: /orders/1` and the order as JSON.\n\nTake over only `drink` and `cups` from the body. A guest who sends `"status": "paid"` must not succeed.',
    ['app', 'orders'], `import express from 'express';

function checkOrder(body) {
  const errors = [];
  if (!['tea', 'coffee'].includes(body?.drink)) errors.push('drink is not on the menu');
  if (!Number.isInteger(body?.cups) || body.cups < 1) errors.push('cups must be 1 or more');
  return errors;
}

export const orders = [];
export const app = express();
app.use(express.json());

// Your route here
`,
    `import express from 'express';

function checkOrder(body) {
  const errors = [];
  if (!['tea', 'coffee'].includes(body?.drink)) errors.push('drink is not on the menu');
  if (!Number.isInteger(body?.cups) || body.cups < 1) errors.push('cups must be 1 or more');
  return errors;
}

export const orders = [];
export const app = express();
app.use(express.json());

let lastId = 0;
app.post('/orders', (req, res) => {
  const errors = checkOrder(req.body);
  if (errors.length) return res.status(400).json({ errors });
  const { drink, cups } = req.body;
  const order = { id: ++lastId, drink, cups, status: 'open' };
  orders.push(order);
  res.status(201).location('/orders/' + order.id).json(order);
});
`,
    [T('creates order 1', "const r = await request(app, 'POST', '/orders', { body: { drink: 'tea', cups: 2 } }); return [r.status, r.headers.location, r.body]", [201, '/orders/1', { id: 1, drink: 'tea', cups: 2, status: 'open' }]),
      T('the next one is order 2, and both are saved', "await request(app, 'POST', '/orders', { body: { drink: 'tea', cups: 2 } }); const r = await request(app, 'POST', '/orders', { body: { drink: 'coffee', cups: 1 } }); return [r.body.id, orders.length]", [2, 2]),
      T('a bad order isn\'t saved', "const r = await request(app, 'POST', '/orders', { body: { drink: 'juice', cups: 0 } }); return [r.status, r.body.errors.length, orders.length]", [400, 2, 0]),
      T('nobody can pay with JSON', "const r = await request(app, 'POST', '/orders', { body: { drink: 'tea', cups: 1, status: 'paid', id: 77 } }); return [r.body.status, r.body.id]", ['open', 1]),
      T('without a body', "const r = await request(app, 'POST', '/orders'); return r.status", 400),
      T('an id is never used twice', "const p = () => request(app, 'POST', '/orders', { body: { drink: 'tea', cups: 1 } }); await p(); await p(); orders.shift(); return (await p()).body.id", 3)],
    ['`const { drink, cups } = req.body` takes only what you want.', '`res.status(201).location(\'/orders/\' + id).json(order)`', '`orders.length + 1` isn\'t a safe id: what if an order was deleted?'],
    'Copying the whole body (`{ ...req.body }`) lets users set fields that are not theirs. This mistake has its own name: mass assignment.'),
  N('c6-handler', ['error handler', 'AppError'], 'One Place for Errors', 'An error message with a file path or a password in it is a gift for attackers.',
    'Finish the class `AppError` and the error handler:\n\n- `new AppError(404, \'No such order\')` has `status` and `message`.\n- The handler answers an `AppError` with its status and `{ "error": message }`.\n- Broken JSON in the body (Express gives such an error the `status` 400) is answered with 400 and `{ "error": "Not valid JSON" }`.\n- **Every other** error: status 500 and `{ "error": "Something went wrong" }`. The real message goes only to `console.error`.',
    ['app', 'AppError'], `import express from 'express';

export class AppError extends Error {
  // Your code here
}

export const app = express();
app.use(express.json());

app.get('/orders/:id', async (req, res) => {
  if (req.params.id === '7') throw new Error('password=chai123 refused by db.internal');
  if (req.params.id !== '1') throw new AppError(404, 'No such order');
  res.json({ id: 1 });
});
app.post('/orders', (req, res) => res.status(201).json(req.body));

app.use((error, req, res, next) => {
  // Your code here
});
`,
    `import express from 'express';

export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'AppError';
    this.status = status;
  }
}

export const app = express();
app.use(express.json());

app.get('/orders/:id', async (req, res) => {
  if (req.params.id === '7') throw new Error('password=chai123 refused by db.internal');
  if (req.params.id !== '1') throw new AppError(404, 'No such order');
  res.json({ id: 1 });
});
app.post('/orders', (req, res) => res.status(201).json(req.body));

app.use((error, req, res, next) => {
  if (error instanceof AppError) return res.status(error.status).json({ error: error.message });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Not valid JSON' });
  console.error(error.message);
  res.status(500).json({ error: 'Something went wrong' });
});
`,
    [T('AppError is an Error with a status', "const e = new AppError(409, 'Sold out'); return [e instanceof Error, e.status, e.message]", [true, 409, 'Sold out']),
      T('GET /orders/99', "const r = await request(app, 'GET', '/orders/99'); return [r.status, r.body]", [404, { error: 'No such order' }]),
      T('the secret doesn\'t reach the user', "const r = await request(app, 'GET', '/orders/7'); return [r.status, r.body, r.text.includes('chai123')]", [500, { error: 'Something went wrong' }, false]),
      T('but it is in the log', "await request(app, 'GET', '/orders/7'); return logs.join(' ').includes('chai123')", true),
      T('broken JSON', "const r = await request(app, 'POST', '/orders', { body: '{\"tea\":', headers: { 'content-type': 'application/json' } }); return [r.status, r.body]", [400, { error: 'Not valid JSON' }]),
      T('a good request still works', "return (await request(app, 'GET', '/orders/1')).body", { id: 1 })],
    ['`super(message)` comes first in the constructor.', 'An error handler is known by its **four** parameters.', 'The JSON error has `error.type === \'entity.parse.failed\'`.'],
    'Errors you made yourself are for the user. All others are surprises: write them to the log and tell the user nothing about the inside of your server.'),
  S('c6-double', ['headers sent', 'return'], 'Headers Already Sent', 'The message ERR_HTTP_HEADERS_SENT is one of the most searched Node errors.',
    'For an unknown order the server logs: "Cannot set headers after they are sent to the client". Which line needs a change?', ["app.get('/orders/:id', async (req, res) => {", '  const order = await findOrder(req.params.id);', '  if (!order) {', "    res.status(404).json({ error: 'Not found' });", '  }', '  res.json(order);', '});'], 3,
    ['What does the program do after line 4?', '`res.json()` sends the answer, but it doesn\'t end the function.'],
    'Without `return` the function goes on and tries to answer a second time. Write `return res.status(404)…`.'),

  // ---------- 7 ----------
  N('c7-store', ['repository', 'copies'], 'A Shelf for the Data', 'If the routes don\'t know where the data lives, you can change to a database later.',
    'Write `createStore()`. It returns an object with four async functions:\n\n- `add(data)`: saves `{ id, ...data }` and returns it. Ids count up from 1.\n- `get(id)`: the entry, or `null`\n- `list()`: all entries\n- `remove(id)`: `true` if there was one, otherwise `false`\n\nIf somebody changes an object they got from the store, the store itself must **not** change. Two stores know nothing of each other.',
    ['createStore'], 'export function createStore() {\n  // Your code here\n}\n',
    `export function createStore() {
  const rows = new Map();
  let lastId = 0;
  return {
    async add(data) {
      const row = structuredClone({ ...data, id: ++lastId });
      rows.set(row.id, row);
      return structuredClone(row);
    },
    async get(id) {
      return rows.has(id) ? structuredClone(rows.get(id)) : null;
    },
    async list() {
      return structuredClone([...rows.values()]);
    },
    async remove(id) {
      return rows.delete(id);
    }
  };
}
`,
    [T('add and get', "const s = createStore(); const a = await s.add({ drink: 'tea' }); return [a, await s.get(1), await s.get(2)]", [{ id: 1, drink: 'tea' }, { id: 1, drink: 'tea' }, null]),
      T('list and remove', "const s = createStore(); await s.add({ d: 'a' }); await s.add({ d: 'b' }); return [await s.remove(1), await s.remove(1), await s.list(), (await s.add({ d: 'c' })).id]", [true, false, [{ id: 2, d: 'b' }], 3]),
      T('changes outside don\'t reach the store', "const s = createStore(); const input = { items: ['tea'] }; const a = await s.add(input); input.items.push('x'); a.items.push('y'); (await s.get(1)).items.push('z'); (await s.list())[0].items.push('q'); return (await s.get(1)).items", ['tea']),
      T('two stores', 'const a = createStore(), b = createStore(); await a.add({}); return [(await a.list()).length, (await b.list()).length]', [1, 0]),
      T('an id in the data doesn\'t win', 'const s = createStore(); return (await s.add({ id: 50, d: 1 })).id', 1)],
    ['A `Map` from id to entry makes everything short.', '`structuredClone(x)` makes a deep copy.', 'The variables live inside `createStore`, so each store has its own.'],
    'The functions are async although a Map doesn\'t need it. So you can put a real database behind them later, and no route has to change.'),
  N('c7-paging', ['pagination', 'limits'], 'Page by Page', 'A list without an end works in the test and breaks with real data.',
    'Write `GET /orders` for the array `orders` (45 entries, `id` 1 to 45).\n\n- `?page=2&size=10` returns `{ "page": 2, "size": 10, "total": 45, "items": [ … ] }`\n- Without values: page 1, size 20.\n- `size` is at most 50, also when somebody asks for more.\n- If a value isn\'t a whole number of 1 or more, use the default for it.',
    ['app'], "import express from 'express';\n\nconst orders = Array.from({ length: 45 }, (_, i) => ({ id: i + 1 }));\nexport const app = express();\n\n// Your route here\n",
    `import express from 'express';

const orders = Array.from({ length: 45 }, (_, i) => ({ id: i + 1 }));
export const app = express();

function whole(value, fallback) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : fallback;
}

app.get('/orders', (req, res) => {
  const page = whole(req.query.page, 1);
  const size = Math.min(whole(req.query.size, 20), 50);
  const start = (page - 1) * size;
  res.json({ page, size, total: orders.length, items: orders.slice(start, start + size) });
});
`,
    [T('page 2 with 10 entries', "const b = (await request(app, 'GET', '/orders?page=2&size=10')).body; return [b.page, b.size, b.total, b.items.length, b.items[0].id]", [2, 10, 45, 10, 11]),
      T('the defaults', "const b = (await request(app, 'GET', '/orders')).body; return [b.page, b.size, b.items.length]", [1, 20, 20]),
      T('the last page is shorter', "return (await request(app, 'GET', '/orders?page=3')).body.items.map(o => o.id)", [41, 42, 43, 44, 45]),
      T('size=9999 becomes 50', "return (await request(app, 'GET', '/orders?size=9999')).body.size", 50),
      T('nonsense gives the defaults', "return await Promise.all(['page=-1', 'page=two&size=0', 'size=2.5'].map(async q => { const b = (await request(app, 'GET', '/orders?' + q)).body; return [b.page, b.size] }))", [[1, 20], [1, 20], [1, 20]]),
      T('after the end: an empty list', "return (await request(app, 'GET', '/orders?page=99')).body.items", [])],
    ['`Number(undefined)` is `NaN`, so one small function can handle all cases.', '`start = (page - 1) * size`', '`Math.min(size, 50)`'],
    'With SQL it is the same idea: `ORDER BY id LIMIT 10 OFFSET 10`. The upper limit protects your server from `?size=1000000`.'),
  N('c7-n1', ['N+1', 'Map'], 'One Question, Not Fifty', 'A page with 50 orders shouldn\'t ask the database 51 times.',
    'Write `withCustomers(orders, db)`. Each order has a `customerId`. Return new orders with the extra field `customer` (the name).\n\nAsk the database **once**: `db.customersByIds([1, 2])` returns `[{ id: 1, name: "Mani" }, …]` in any order. Send each id only once. If a customer no longer exists, `customer` is `null`. With no orders, don\'t ask at all.',
    ['withCustomers'], 'export async function withCustomers(orders, db) {\n  // Your code here\n}\n',
    `export async function withCustomers(orders, db) {
  if (orders.length === 0) return [];
  const ids = [...new Set(orders.map(o => o.customerId))];
  const customers = await db.customersByIds(ids);
  const names = new Map(customers.map(c => [c.id, c.name]));
  return orders.map(o => ({ ...o, customer: names.get(o.customerId) ?? null }));
}
`,
    [T('puts the names in', "const db = { customersByIds: async ids => [{ id: 2, name: 'Divya' }, { id: 1, name: 'Mani' }] }; return withCustomers([{ id: 10, customerId: 1 }, { id: 11, customerId: 2 }], db)", [{ id: 10, customerId: 1, customer: 'Mani' }, { id: 11, customerId: 2, customer: 'Divya' }]),
      T('one question, each id once', "const asked = []; const db = { customersByIds: async ids => { asked.push([...ids].sort()); return [] } }; await withCustomers([1, 2, 1, 2, 1].map((c, i) => ({ id: i, customerId: c })), db); return asked", [[1, 2]]),
      T('a deleted customer', 'return withCustomers([{ id: 1, customerId: 9 }], { customersByIds: async () => [] })', [{ id: 1, customerId: 9, customer: null }]),
      T('no orders, no question', 'let n = 0; const r = await withCustomers([], { customersByIds: async () => { n++; return [] } }); return [r, n]', [[], 0])],
    ['`new Set(…)` removes the repeated ids.', 'A `Map` from id to name finds each name at once.', '`?? null` for a missing one.'],
    'In SQL this is `WHERE id IN (1, 2)`, or straight away a JOIN. GraphQL servers do the same with a tool called DataLoader.'),
  N('c7-race', ['race condition', 'queue'], 'The Last Cup', 'Between await and await, other requests get their turn. That is when stock goes below zero.',
    'Two guests order the last cup at the same moment, and both get it. Fix the bug in `createShop`.\n\n`db.read()` and `db.write(n)` are slow and must stay as they are. Make sure that only **one** order at a time looks and writes. The next one waits its turn, also when the one before failed.\n\n`order(n)` returns `true` if there was enough, otherwise `false`.',
    ['createShop'], `export function createShop(db) {
  return {
    async order(n) {
      const stock = await db.read();
      if (stock < n) return false;
      await db.write(stock - n);
      return true;
    }
  };
}
`,
    `export function createShop(db) {
  let last = Promise.resolve();
  return {
    order(n) {
      const turn = last.then(async () => {
        const stock = await db.read();
        if (stock < n) return false;
        await db.write(stock - n);
        return true;
      });
      last = turn.catch(() => {});
      return turn;
    }
  };
}
`,
    [T('two guests, one cup', 'let stock = 1; const db = { read: async () => { await sleep(5); return stock }, write: async n => { await sleep(5); stock = n } }; const shop = createShop(db); const r = await Promise.all([shop.order(1), shop.order(1)]); return [r, stock]', [[true, false], 0]),
      T('ten orders of 2, but only 15 cups', 'let stock = 15; const db = { read: async () => { await sleep(1); return stock }, write: async n => { await sleep(1); stock = n } }; const shop = createShop(db); const r = await Promise.all(Array.from({ length: 10 }, () => shop.order(2))); return [r.filter(Boolean).length, stock]', [7, 1]),
      T('an error doesn\'t block the queue', "let stock = 3, first = true; const db = { read: async () => { if (first) { first = false; throw new Error('db down') } return stock }, write: async n => { stock = n } }; const shop = createShop(db); const r = await Promise.allSettled([shop.order(1), shop.order(1)]); return [r[0].status, r[1].value, stock]", ['rejected', true, 2])],
    ['Remember the promise of the order before: `let last = Promise.resolve()`.', 'Start the next one with `last.then(…)`.', 'If one fails, `last` must still go on: `last = turn.catch(() => {})`.'],
    'This works inside one program. With several servers the database must do it: `UPDATE … SET stock = stock - 1 WHERE stock >= 1`.', { difficulty: 'hard' }),

  // ---------- 8 ----------
  N('c8-password', ['scrypt', 'salt', 'timingSafeEqual'], 'Save No Passwords', 'Databases get stolen. What isn\'t in them can\'t be read.',
    'Write two functions with `scryptSync` from `node:crypto`:\n\n- `hashPassword(password)` returns the text `salt:hash`. The salt is 16 random bytes as hex. The hash is `scryptSync(password, salt, 32)` as hex (use the salt **text**).\n- `checkPassword(password, saved)` returns `true` or `false`. Compare with `timingSafeEqual`. A damaged `saved` without a hash gives `false`, not an error.',
    ['hashPassword', 'checkPassword'], "import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';\n\nexport function hashPassword(password) {\n  // Your code here\n}\n\nexport function checkPassword(password, saved) {\n  // Your code here\n}\n",
    `import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + scryptSync(password, salt, 32).toString('hex');
}

export function checkPassword(password, saved) {
  const [salt, hash] = saved.split(':');
  const expected = Buffer.from(hash ?? '', 'hex');
  if (expected.length !== 32) return false;
  return timingSafeEqual(scryptSync(password, salt, 32), expected);
}
`,
    [T('the right password', "return checkPassword('chai123', hashPassword('chai123'))", true),
      T('the wrong password', "return checkPassword('chai124', hashPassword('chai123'))", false),
      T('salt and hash have the right length', "const [s, h] = hashPassword('chai123').split(':'); return [/^[0-9a-f]{32}$/.test(s), /^[0-9a-f]{64}$/.test(h)]", [true, true]),
      T('the same password, two different texts', "return hashPassword('chai123') === hashPassword('chai123')", false),
      T('reads a hash that another server made', "return checkPassword('chai123', '00112233445566778899aabbccddeeff:32e182dd5798cf0f10d9b624086bd0314179ff70f91bfe8d20f90ec9a3cf9409')", true),
      T('a damaged entry gives false', "return ['', 'abc', 'abc:12'].map(s => checkPassword('x', s))", [false, false, false])],
    ['`randomBytes(16).toString(\'hex\')`', '`scryptSync` gives a Buffer. Turn the saved hex back into one with `Buffer.from(hash, \'hex\')`.', '`timingSafeEqual` throws when the lengths differ. Check the length first.'],
    'The salt makes equal passwords look different, and scrypt is slow on purpose, so guessing is expensive. SHA-256 alone would be far too fast.'),
  N('c8-token', ['HMAC', 'token', 'expiry'], 'A Token You Can Check', 'JWT is this idea with a fixed format. Build it once and you know what it can and can\'t do.',
    'A token has the form `data.signature`.\n\n- `makeToken(user, secret, now)`: `data` is the JSON of `{ user, exp }` as `base64url`, with `exp = now + 3600`. The signature is the HMAC with `sha256` and `secret` over `data`, as `base64url`.\n- `readToken(token, secret, now)`: returns `user`, or `null` if the signature is wrong, the token is damaged or `now >= exp`.\n\n`now` is given in seconds.',
    ['makeToken', 'readToken'], "import { createHmac, timingSafeEqual } from 'node:crypto';\n\nexport function makeToken(user, secret, now) {\n  // Your code here\n}\n\nexport function readToken(token, secret, now) {\n  // Your code here\n}\n",
    `import { createHmac, timingSafeEqual } from 'node:crypto';

const sign = (data, secret) => createHmac('sha256', secret).update(data).digest('base64url');

export function makeToken(user, secret, now) {
  const data = Buffer.from(JSON.stringify({ user, exp: now + 3600 })).toString('base64url');
  return data + '.' + sign(data, secret);
}

export function readToken(token, secret, now) {
  const [data, signature] = String(token).split('.');
  if (!data || !signature) return null;
  const expected = Buffer.from(sign(data, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  const { user, exp } = JSON.parse(Buffer.from(data, 'base64url').toString());
  return now < exp ? user : null;
}
`,
    [T('there and back', "return readToken(makeToken('Mani', 's1', 1000), 's1', 1500)", 'Mani'),
      T('valid for exactly one hour', "const t = makeToken('Mani', 's1', 1000); return [readToken(t, 's1', 4599), readToken(t, 's1', 4600)]", ['Mani', null]),
      T('another secret', "return readToken(makeToken('Mani', 's1', 1000), 's2', 1500)", null),
      T('changed data are noticed', "const t = makeToken('Mani', 's1', 1000); const fake = Buffer.from(JSON.stringify({ user: 'Admin', exp: 9e9 })).toString('base64url'); return readToken(fake + '.' + t.split('.')[1], 's1', 1500)", null),
      T('damaged tokens', "return ['', 'abc', 'a.b', undefined].map(t => readToken(t, 's1', 1))", [null, null, null, null]),
      T('everybody can read the data', "return JSON.parse(Buffer.from(makeToken('Mani', 's1', 1000).split('.')[0], 'base64url').toString())", { user: 'Mani', exp: 4600 })],
    ['Write a small function `sign(data, secret)` and use it in both.', '`createHmac(\'sha256\', secret).update(data).digest(\'base64url\')`', 'First check the signature. Only then read the data.'],
    'The signature protects from changes, not from reading. Never put a password or a secret into a token. In a project use a tested library such as `jose`.', { difficulty: 'hard' }),
  N('c8-guard', ['401', '403', 'authorization'], 'Who May Do What?', 'Checking the login isn\'t enough. The most common security hole in APIs is a missing "is this yours?".',
    '`req.user` is already filled: `{ name, role }`, or `null` without a login. Write:\n\n- `needLogin`: without a user, answer 401 with `{ "error": "Please log in" }`\n- `needRole(role)`: returns a middleware. Wrong role: 403 with `{ "error": "Not allowed" }`\n- `GET /orders/:id`: for everybody who is logged in, but only for their **own** order. Someone else\'s order looks like a missing one: 404 with `{ "error": "Not found" }`. An `admin` sees all.\n- `GET /admin/report`: only for `admin`, answers `{ "orders": 2 }`',
    ['app'], `import express from 'express';

const users = { m: { name: 'Mani', role: 'guest' }, k: { name: 'Kavi', role: 'admin' } };
const orders = [{ id: 1, owner: 'Mani' }, { id: 2, owner: 'Divya' }];

export const app = express();
app.use((req, res, next) => { req.user = users[req.get('x-user')] ?? null; next(); });

// Your code here
`,
    `import express from 'express';

const users = { m: { name: 'Mani', role: 'guest' }, k: { name: 'Kavi', role: 'admin' } };
const orders = [{ id: 1, owner: 'Mani' }, { id: 2, owner: 'Divya' }];

export const app = express();
app.use((req, res, next) => { req.user = users[req.get('x-user')] ?? null; next(); });

function needLogin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please log in' });
  next();
}

function needRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) return res.status(403).json({ error: 'Not allowed' });
    next();
  };
}

app.get('/orders/:id', needLogin, (req, res) => {
  const order = orders.find(o => o.id === Number(req.params.id));
  const mayRead = order && (order.owner === req.user.name || req.user.role === 'admin');
  if (!mayRead) return res.status(404).json({ error: 'Not found' });
  res.json(order);
});

app.get('/admin/report', needLogin, needRole('admin'), (req, res) => {
  res.json({ orders: orders.length });
});
`,
    [T('without a login', "const r = await request(app, 'GET', '/orders/1'); return [r.status, r.body]", [401, { error: 'Please log in' }]),
      T('Mani sees the own order', "return (await request(app, 'GET', '/orders/1', { headers: { 'x-user': 'm' } })).body", { id: 1, owner: 'Mani' }),
      T('Mani can\'t see Divya\'s order', "const r = await request(app, 'GET', '/orders/2', { headers: { 'x-user': 'm' } }); return [r.status, r.body]", [404, { error: 'Not found' }]),
      T('the admin sees it, but not order 99', "const h = { headers: { 'x-user': 'k' } }; return [(await request(app, 'GET', '/orders/2', h)).status, (await request(app, 'GET', '/orders/99', h)).status]", [200, 404]),
      T('the report', "const get = async u => (await request(app, 'GET', '/admin/report', { headers: u ? { 'x-user': u } : {} })); return [(await get()).status, (await get('m')).status, (await get('k')).body]", [401, 403, { orders: 2 }])],
    ['401: we don\'t know you. 403: we know you, but no.', '`needRole(role)` returns a function: `return (req, res, next) => { … }`', '`app.get(path, needLogin, needRole(\'admin\'), handler)`'],
    'A 403 for someone else\'s order would tell that it exists. The check "is it yours?" belongs in every route with an id, because no login check can do it for you.'),
  M('kc-c8-cookie', ['cookies', 'HttpOnly', 'XSS'], 'Where Does the Token Live?', 'The place where you keep the login decides what a foreign script can steal.',
    'A website stores the login token in the browser. Which place is the safest against a foreign script on the page?', [],
    ['A cookie with `HttpOnly`, `Secure` and `SameSite=Lax`', '`localStorage`, because only my own page can read what is in there', 'A hidden input field in the page', 'In the URL, so that every page has it'],
    ['Which of these can JavaScript read?', '`HttpOnly` means: no script can read it.'],
    'Every script on your page can read `localStorage`, also one that came in through a hole. It can\'t read an `HttpOnly` cookie. `SameSite` keeps other websites from using it.'),

  // ---------- 9 ----------
  N('c9-board', ['EventEmitter'], 'Tell Everybody Who Wants to Know', 'The order code shouldn\'t have to know the kitchen, the bill and the statistics.',
    'Finish the class `Board extends EventEmitter`.\n\n- `add(order)` saves the order and emits `\'order\'` with it.\n- `finish(id)` removes it from the open ones and emits `\'done\'` with it. For an unknown id nothing happens, and it returns `false`, otherwise `true`.\n- `open` (a getter) returns the number of open orders.\n- When the **last** open order is finished, it also emits `\'quiet\'`, after `\'done\'`.',
    ['Board'], "import { EventEmitter } from 'node:events';\n\nexport class Board extends EventEmitter {\n  // Your code here\n}\n",
    `import { EventEmitter } from 'node:events';

export class Board extends EventEmitter {
  #orders = new Map();

  get open() {
    return this.#orders.size;
  }

  add(order) {
    this.#orders.set(order.id, order);
    this.emit('order', order);
  }

  finish(id) {
    const order = this.#orders.get(id);
    if (!order) return false;
    this.#orders.delete(id);
    this.emit('done', order);
    if (this.open === 0) this.emit('quiet');
    return true;
  }
}
`,
    [T('two listeners hear each order', "const b = new Board(), seen = []; b.on('order', o => seen.push('kitchen ' + o.id)); b.on('order', o => seen.push('bill ' + o.id)); b.add({ id: 7 }); return [seen, b.open]", [['kitchen 7', 'bill 7'], 1]),
      T('done, and quiet at the end', "const b = new Board(), seen = []; b.on('done', o => seen.push('done ' + o.id)); b.on('quiet', () => seen.push('quiet')); b.add({ id: 1 }); b.add({ id: 2 }); const r = [b.finish(1), b.finish(2)]; return [seen, r]", [['done 1', 'done 2', 'quiet'], [true, true]]),
      T('an unknown id', "const b = new Board(); let n = 0; b.on('done', () => n++); b.on('quiet', () => n++); return [b.finish(5), n]", [false, 0]),
      T('works without listeners', 'const b = new Board(); b.add({ id: 1 }); return [b.finish(1), b.open]', [true, 0]),
      T('two boards are separate', 'const a = new Board(), b = new Board(); a.add({ id: 1 }); return [a.open, b.open]', [1, 0])],
    ['`this.emit(\'order\', order)` calls all listeners.', 'Remove the order first and then emit, so that listeners see the new number.', 'A private field `#orders = new Map()` belongs to each board alone.'],
    'The board only says what happened. Who listens is decided elsewhere. Listeners run one after another and at once, not later.'),
  N('c9-live', ['Server-Sent Events', 'cleanup'], 'Live Updates', 'A page that updates itself feels alive, and it needs only a few lines.',
    'Write the route `GET /events` with Server-Sent Events:\n\n- Header `Content-Type: text/event-stream`, and the connection stays open.\n- For each `\'order\'` event of `board`, send `data: {"id":1}` followed by **two** line breaks.\n- When the visitor leaves (`\'close\'` on `req` or `res`), remove the listener again.',
    ['app', 'board'], "import express from 'express';\nimport { EventEmitter } from 'node:events';\n\nexport const board = new EventEmitter();\nexport const app = express();\n\n// Your route here\n",
    `import express from 'express';
import { EventEmitter } from 'node:events';

export const board = new EventEmitter();
export const app = express();

app.get('/events', (req, res) => {
  res.set('Content-Type', 'text/event-stream');
  res.flushHeaders();
  const send = order => res.write('data: ' + JSON.stringify(order) + '\\n\\n');
  board.on('order', send);
  res.on('close', () => board.off('order', send));
});
`,
    [T('two orders arrive', "const p = request(app, 'GET', '/events', { wait: 150 }); await sleep(60); board.emit('order', { id: 1 }); board.emit('order', { id: 2 }); const r = await p; return [r.text, r.headers['content-type'].split(';')[0]]", ['data: {"id":1}\n\ndata: {"id":2}\n\n', 'text/event-stream']),
      T('two visitors, both see it', "const a = request(app, 'GET', '/events', { wait: 150 }), b = request(app, 'GET', '/events', { wait: 150 }); await sleep(60); board.emit('order', { id: 9 }); return [(await a).text, (await b).text]", ['data: {"id":9}\n\n', 'data: {"id":9}\n\n']),
      T('nobody is left behind after they go', "await request(app, 'GET', '/events', { wait: 80 }); await sleep(60); return board.listenerCount('order')", 0)],
    ['`res.write(…)` sends a piece without ending the answer.', 'Two line breaks end one message: `\\n\\n`', 'Keep the function in a variable. `off` needs the same function as `on`.'],
    'Without the cleanup, every visitor leaves a listener behind. After a day there are thousands of them: a memory leak.'),
  M('kc-c9-ws', ['WebSocket', 'SSE', 'polling'], 'Which Line Do You Need?', 'Many projects build WebSockets although something simpler would do.',
    'A page should show new orders as soon as they come in. The page itself has nothing to say. What fits best?', [],
    ['Server-Sent Events: one direction, normal HTTP, and the browser reconnects by itself', 'WebSocket: live data always needs a connection that is open in both directions at the same time', 'The page reloads itself every second', 'A `while` loop on the server that waits'],
    ['Who talks: one side or both?', 'A chat or a game needs both directions.'],
    'SSE is enough when only the server talks. WebSockets are for both directions, for example a chat. They need more care: reconnect, login, several servers.'),
  N('c9-retry', ['retry', 'backoff'], 'Try Again, but Politely', 'Networks fail for a moment all the time. A good program tries again, but not wildly.',
    'Write `retry(fn, { tries, wait, sleep })`.\n\n- Call the async function `fn`. If it works, return its result.\n- If it fails, wait `wait` ms, then try again. The waiting time **doubles** each time: `wait`, `2 * wait`, `4 * wait` …\n- After `tries` attempts, throw the last error. Don\'t wait after the last one.\n- If the error has a `status` from 400 to 499, don\'t try again: throw it at once.\n\nUse the given function `sleep(ms)`.',
    ['retry'], 'export async function retry(fn, { tries, wait, sleep }) {\n  // Your code here\n}\n',
    `export async function retry(fn, { tries, wait, sleep }) {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (error) {
      const ourFault = error.status >= 400 && error.status < 500;
      if (ourFault || i >= tries) throw error;
      await sleep(wait * 2 ** (i - 1));
    }
  }
}
`,
    [T('works at the third attempt', "let n = 0; const waits = []; const r = await retry(async () => { if (++n < 3) throw new Error('down'); return 'tea' }, { tries: 5, wait: 100, sleep: async ms => { waits.push(ms) } }); return [r, n, waits]", ['tea', 3, [100, 200]]),
      T('gives up after 4 attempts', "let n = 0; const waits = []; try { await retry(async () => { throw new Error('down ' + ++n) }, { tries: 4, wait: 10, sleep: async ms => { waits.push(ms) } }) } catch (e) { return [e.message, waits] }", ['down 4', [10, 20, 40]]),
      T('our own mistake: only once', "let n = 0; try { await retry(async () => { n++; throw Object.assign(new Error('bad'), { status: 400 }) }, { tries: 5, wait: 1, sleep: async () => {} }) } catch (e) { return [e.message, n] }", ['bad', 1]),
      T('503 is tried again', "let n = 0; return retry(async () => { if (++n === 1) throw Object.assign(new Error('busy'), { status: 503 }); return n }, { tries: 2, wait: 1, sleep: async () => {} })", 2)],
    ['`return await fn()` inside `try`: without `await` the error isn\'t caught here.', 'The third waiting time is `wait * 2 ** 2`.', 'Ask first: may I try again at all?'],
    'A 400 stays a 400, however often you ask. For orders and payments you also need a key, so that a second attempt doesn\'t create a second order.'),

  // ---------- 10 ----------
  N('c10-tests', ['node:test', 'edge cases'], 'Write Tests That Catch It', 'A test that never fails protects nobody.',
    'Now you are the tester. `./price.js` exports `total(cups, price)`:\n\n- it returns `cups * price`\n- from **10 cups on** there is 10 % off\n- for cups below 1 it throws an error\n\nWrite tests with `test` and `assert`. They must pass for the right version **and** fail for each of the broken versions that we put in its place.',
    [], "import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { total } from './price.js';\n\n// Your tests here\n",
    `import test from 'node:test';
import assert from 'node:assert/strict';
import { total } from './price.js';

test('a few cups cost the normal price', () => {
  assert.equal(total(2, 12), 24);
  assert.equal(total(9, 10), 90);
});

test('from 10 cups on there is 10 % off', () => {
  assert.equal(total(10, 10), 90);
  assert.equal(total(20, 10), 180);
});

test('zero cups are refused', () => {
  assert.throws(() => total(0, 12));
  assert.throws(() => total(-1, 12));
});
`,
    [T('your tests pass for the right version', 'const r = await runTests(); return r.length > 0 && r.every(t => t.ok)', true, { modules: { './price.js': "export function total(c, p) { if (c < 1) throw new Error('no cups'); return c >= 10 ? c * p * 0.9 : c * p; }" }, hint: 'A test fails although the function is right, or there is no test yet.' }),
      T('they catch: discount only from 11 cups', 'return (await runTests()).some(t => !t.ok)', true, { modules: { './price.js': "export function total(c, p) { if (c < 1) throw new Error('no cups'); return c > 10 ? c * p * 0.9 : c * p; }" }, hint: 'Which number of cups shows this mistake? Test the border itself.' }),
      T('they catch: discount already from 9 cups', 'return (await runTests()).some(t => !t.ok)', true, { modules: { './price.js': "export function total(c, p) { if (c < 1) throw new Error('no cups'); return c >= 9 ? c * p * 0.9 : c * p; }" }, hint: 'Test the last number without a discount, too.' }),
      T('they catch: 0 cups are accepted', 'return (await runTests()).some(t => !t.ok)', true, { modules: { './price.js': 'export function total(c, p) { return c >= 10 ? c * p * 0.9 : c * p; }' }, hint: 'Does a test check the error? `assert.throws(() => …)`' }),
      T('they catch: the price is always 12', 'return (await runTests()).some(t => !t.ok)', true, { modules: { './price.js': "export function total(c, p) { if (c < 1) throw new Error('no cups'); return c >= 10 ? c * 12 * 0.9 : c * 12; }" }, hint: 'Use more than one price.' })],
    ['`test(\'name\', () => { assert.equal(total(2, 12), 24); });`', 'Mistakes live at the borders: 0, 1, 9, 10.', '`assert.throws(() => total(0, 12))`'],
    'You check your tests by breaking the code. If they stay green, a test is missing. Tools such as Stryker do this automatically.', { setup: { modules: { './price.js': "export function total(cups, price) {\n  if (cups < 1) throw new Error('no cups');\n  return cups >= 10 ? cups * price * 0.9 : cups * price;\n}" } } }),
  N('c10-clock', ['dependency injection', 'testing'], 'The Test That Fails at Night', 'Code that asks for the time by itself can\'t be tested at any time.',
    'Fix `sendReminder`, so that it can be tested. Today it uses the real clock and really sends messages.\n\nWrite `createReminder({ now, send })`. It returns an async function `remind(customer)`:\n\n- `now()` gives a `Date`. Use the **UTC** hour: `now().getUTCHours()`.\n- From 9 up to (not including) 21: call `await send(customer.phone, \'Hi Mani, your tea is ready!\')` with the right name, and return `true`.\n- Otherwise send nothing and return `false`.',
    ['createReminder'], "// Before: impossible to test\n// async function sendReminder(customer) {\n//   const hour = new Date().getUTCHours();\n//   if (hour > 9 && hour < 21) await sms(customer.phone, ...);\n// }\n\nexport function createReminder({ now, send }) {\n  // Your code here\n}\n",
    `export function createReminder({ now, send }) {
  return async function remind(customer) {
    const hour = now().getUTCHours();
    if (hour < 9 || hour >= 21) return false;
    await send(customer.phone, 'Hi ' + customer.name + ', your tea is ready!');
    return true;
  };
}
`,
    [T('at noon it sends one message', "const send = mockFn(async () => {}); const remind = createReminder({ now: () => new Date('2026-04-01T12:00:00Z'), send }); const r = await remind({ name: 'Mani', phone: '90000' }); return [r, send.mock.calls.map(c => c.arguments)]", [true, [['90000', 'Hi Mani, your tea is ready!']]]),
      T('at night it sends nothing', "const send = mockFn(async () => {}); const remind = createReminder({ now: () => new Date('2026-04-01T23:30:00Z'), send }); return [await remind({ name: 'Mani', phone: '1' }), send.mock.callCount()]", [false, 0]),
      T('the borders 8:59, 9:00, 20:59, 21:00', "return Promise.all(['08:59', '09:00', '20:59', '21:00'].map(t => createReminder({ now: () => new Date('2026-04-01T' + t + ':00Z'), send: async () => {} })({ name: 'A', phone: '1' })))", [false, true, true, false]),
      T('it asks for the time at each call', "let t = '12:00'; const remind = createReminder({ now: () => new Date('2026-04-01T' + t + ':00Z'), send: async () => {} }); const a = await remind({ name: 'A', phone: '1' }); t = '22:00'; return [a, await remind({ name: 'A', phone: '1' })]", [true, false]),
      T('an error while sending isn\'t hidden', "return createReminder({ now: () => new Date('2026-04-01T12:00:00Z'), send: async () => { throw new Error('no network') } })({ name: 'A', phone: '1' })", 'no network', { error: true })],
    ['`createReminder` returns a function.', 'Call `now()` inside the inner function, not outside.', 'The message must wait: `await send(…)`.'],
    'Everything that comes from outside (time, network, chance) is handed in. In the test you give a fixed clock, in the program `() => new Date()`.'),
  M('kc-c10-mock', ['mocks', 'integration tests'], 'All Green, Still Broken', 'With too many fakes you test the fakes and not your program.',
    'All 200 tests are green. On the real server every order fails, because a column in the database has a new name. In the tests the database is always a fake. What was missing?', [],
    ['A few tests that send real requests through the app to a real test database', '200 more tests with the same fake database, so that every function and every branch is tested at least twice', 'A higher number for test coverage', 'Nothing. Tests can\'t find that'],
    ['Did any test ever touch the real SQL?', 'Many small, fast tests, and a few that go through everything.'],
    'A fake only knows what you told it. A few tests through all layers, with a real database in a container or a file, find such mistakes.'),

  // ---------- 11 ----------
  N('c11-limit', ['rate limiting', '429'], 'Not So Fast', 'A login without a limit is an invitation to try a million passwords.',
    'Write `rateLimit({ max, windowMs, now })`. It returns an Express middleware:\n\n- Each visitor (`req.ip`) may send `max` requests per window.\n- A window starts with the first request and lasts `windowMs`. After that, counting starts again.\n- Too many: status 429, header `Retry-After` with the **whole seconds** until the window ends (rounded up), and `{ "error": "Too many requests" }`.\n\n`now()` gives the time in milliseconds.',
    ['rateLimit'], 'export function rateLimit({ max, windowMs, now = Date.now }) {\n  // Your code here\n}\n',
    `export function rateLimit({ max, windowMs, now = Date.now }) {
  const visitors = new Map();
  return (req, res, next) => {
    const time = now();
    let entry = visitors.get(req.ip);
    if (!entry || time >= entry.end) {
      entry = { count: 0, end: time + windowMs };
      visitors.set(req.ip, entry);
    }
    entry.count++;
    if (entry.count <= max) return next();
    res.set('Retry-After', String(Math.ceil((entry.end - time) / 1000)));
    res.status(429).json({ error: 'Too many requests' });
  };
}
`,
    [T('2 are fine, the third isn\'t', 'const lim = rateLimit({ max: 2, windowMs: 60000, now: () => 0 }); const hit = ip => { const out = {}; const res = { set(k, v) { out[k.toLowerCase()] = String(v); return res }, setHeader(k, v) { return res.set(k, v) }, status(s) { out.status = s; return res }, json(b) { out.body = b; return res } }; lim({ ip }, res, () => { out.next = true }); return out }; return [hit(1), hit(1), hit(1)]', [{ next: true }, { next: true }, { 'retry-after': '60', status: 429, body: { error: 'Too many requests' } }]),
      T('every visitor counts alone', 'const lim = rateLimit({ max: 1, windowMs: 1000, now: () => 0 }); const seen = []; const res = { set: () => res, setHeader: () => res, status: s => { seen.push(s); return res }, json: () => res }; [1, 2, 1].forEach(ip => lim({ ip }, res, () => seen.push(\'ok\'))); return seen', ['ok', 'ok', 429]),
      T('after the window it starts again', 'let t = 0; const lim = rateLimit({ max: 1, windowMs: 1000, now: () => t }); const seen = []; const res = { set: (k, v) => { seen.push(String(v)); return res }, setHeader: (k, v) => { seen.push(String(v)); return res }, status: s => { seen.push(s); return res }, json: () => res }; const go = () => lim({ ip: 1 }, res, () => seen.push(\'ok\')); go(); t = 999; go(); t = 1000; go(); return seen', ['ok', '1', 429, 'ok']),
      T('refused attempts don\'t make the window longer', 'let t = 0; const lim = rateLimit({ max: 1, windowMs: 1000, now: () => t }); let ok = 0; const res = { set: () => res, setHeader: () => res, status: () => res, json: () => res }; for (t = 0; t <= 2000; t += 500) lim({ ip: 1 }, res, () => ok++); return ok', 3)],
    ['Keep `{ count, end }` for each ip in a `Map`.', 'Is there no entry, or is it over? Then make a new one.', '`Math.ceil((end - time) / 1000)`'],
    'This Map lives in one process. With several servers all of them must count together, usually in Redis. And old entries should be thrown away from time to time.'),
  N('c11-cache', ['cache', 'TTL', 'deduplication'], 'Ask Once, Remember', 'The fastest question is the one you don\'t have to ask.',
    'Write `cached(fn, ms, now)`. It returns a function `get(key)`:\n\n- The first time it calls `await fn(key)` and remembers the result for `ms` milliseconds.\n- Within this time it returns the remembered result, without calling `fn`.\n- If ten requests for the same key come **at the same time**, `fn` still runs only once.\n- Errors are not remembered: the next call tries again.\n\n`now()` gives the time in milliseconds.',
    ['cached'], 'export function cached(fn, ms, now = Date.now) {\n  // Your code here\n}\n',
    `export function cached(fn, ms, now = Date.now) {
  const entries = new Map();
  return function get(key) {
    const entry = entries.get(key);
    if (entry && now() < entry.end) return entry.promise;
    const promise = Promise.resolve(fn(key));
    entries.set(key, { promise, end: now() + ms });
    promise.catch(() => entries.delete(key));
    return promise;
  };
}
`,
    [T('the second call comes from memory', 'let n = 0; const get = cached(async k => k + ++n, 1000, () => 0); return [await get(\'a\'), await get(\'a\'), await get(\'b\')]', ['a1', 'a1', 'b2']),
      T('after the time it asks again', 'let n = 0, t = 0; const get = cached(async () => ++n, 1000, () => t); await get(1); t = 999; const a = await get(1); t = 1000; return [a, await get(1)]', [1, 2]),
      T('ten at once, one call', 'let n = 0; const get = cached(async () => { n++; await sleep(10); return n }, 1000, () => 0); await Promise.all(Array.from({ length: 10 }, () => get(\'x\'))); return n', 1),
      T('an error isn\'t remembered', "let n = 0; const get = cached(async () => { if (++n === 1) throw new Error('down'); return 'ok' }, 1000, () => 0); const a = await get(1).catch(e => e.message); await sleep(1); return [a, await get(1)]", ['down', 'ok']),
      T('null and 0 are results too', 'let n = 0; const get = cached(async () => { n++; return 0 }, 1000, () => 0); await get(1); await get(1); return n', 1)],
    ['Remember the **promise**, not only the finished value.', 'Then the second request simply waits for the same promise.', '`promise.catch(() => entries.delete(key))`'],
    'When the cache is empty and a thousand requests come, all of them would ask the database. Sharing the promise prevents this rush.', { difficulty: 'hard' }),
  M('kc-c11-log', ['logging', 'secrets'], 'What Belongs in the Log?', 'Logs are read by many people and kept for a long time.',
    'A login fails. Which line belongs in the log?', [],
    ['`{ "level": "warn", "msg": "login failed", "userId": 42, "requestId": "a1b2" }`', '`Login failed: mani@example.com tried it with the password chai123 at 10:42 from the phone`', '`something went wrong`', 'Nothing, because a failed login isn\'t an error of the server'],
    ['Could you find the case again with it?', 'Would you want this line to be read by everybody in the company?'],
    'A good line can be searched, says what happened and to whom, and holds no secrets. Passwords, tokens and card numbers never belong in a log.'),
  N('c11-stop', ['SIGTERM', 'graceful shutdown'], 'Close the Shop Properly', 'With each new version your server is stopped. Orders that are running must not get lost.',
    'When a server is stopped, it gets the signal `SIGTERM`. Write `closeOnSignal(server, db, proc)`:\n\n- Listen with `proc.once(\'SIGTERM\', …)`.\n- First `server.close(callback)`: no new requests, and the running ones may finish.\n- **After that** `await db.close()`.\n- Then set `proc.exitCode = 0`. If `db.close()` fails, set `proc.exitCode = 1`.\n\n`proc` is `process` in the real program.',
    ['closeOnSignal'], 'export function closeOnSignal(server, db, proc) {\n  // Your code here\n}\n',
    `export function closeOnSignal(server, db, proc) {
  proc.once('SIGTERM', () => {
    server.close(async () => {
      try {
        await db.close();
        proc.exitCode = 0;
      } catch {
        proc.exitCode = 1;
      }
    });
  });
}
`,
    [T('the server first, then the database', "const steps = [], on = {}; const proc = { once: (n, f) => { on[n] = f }, on: (n, f) => { on[n] = f } }; closeOnSignal({ close: cb => { steps.push('server closing'); setTimeout(() => { steps.push('server closed'); cb?.() }, 10) } }, { close: async () => { steps.push('db') } }, proc); on.SIGTERM(); await sleep(40); return [steps, proc.exitCode]", [['server closing', 'server closed', 'db'], 0]),
      T('nothing happens without the signal', "const steps = []; closeOnSignal({ close: () => steps.push('x') }, { close: async () => steps.push('y') }, { once() {}, on() {} }); await sleep(5); return steps", []),
      T('a problem with the database gives exit code 1', "const on = {}; const proc = { once: (n, f) => { on[n] = f }, on: (n, f) => { on[n] = f } }; closeOnSignal({ close: cb => cb?.() }, { close: async () => { throw new Error('stuck') } }, proc); on.SIGTERM(); await sleep(10); return proc.exitCode", 1)],
    ['The callback of `server.close` runs when the last answer is finished.', 'Put `await db.close()` into this callback.', '`try` / `catch` decides about the exit code.'],
    'Docker and all cloud services send SIGTERM and wait about 10 to 30 seconds. After that they switch the program off, whether it is ready or not.'),

  // ---------- 12 ----------
  N('c12-orders', ['project', 'REST API'], 'Project: The Order Desk', 'A complete small API, built by you alone. This is what you show in an interview.',
    'Build the order desk. All answers are JSON.\n\n| Request | Answer |\n|---|---|\n| `POST /orders` with `{ "items": [{ "drink": "tea", "cups": 2 }] }` | 201 and the order |\n| `GET /orders/:id` | the order, or 404 |\n| `GET /orders?status=open` | a list, newest first. Without `status`: all |\n| `POST /orders/:id/pay` | the paid order |\n\nAn order looks like this: `{ "id": 1, "items": [ … ], "total": 24, "status": "open" }`\n\n**Rules**\n- Prices come only from `PRICES`. A price in the request is ignored, and `items` in the answer holds only `drink` and `cups`.\n- `items` must be a list with at least 1 entry, each with a known drink and 1 to 20 whole cups. Otherwise 400.\n- Paying twice: 409. Unknown order: 404.\n- Broken JSON: 400. Every error looks like `{ "error": "…" }` with a text of your choice.',
    ['app'], "import express from 'express';\n\nconst PRICES = { tea: 12, coffee: 20, milk: 30 };\n\nexport const app = express();\n\n// Your project here\n",
    `import express from 'express';

const PRICES = { tea: 12, coffee: 20, milk: 30 };

export const app = express();
app.use(express.json());

const orders = new Map();
let lastId = 0;

const fail = (status, message) => Object.assign(new Error(message), { status, known: true });

function readItems(body) {
  const items = body?.items;
  if (!Array.isArray(items) || items.length === 0) throw fail(400, 'items must be a list with at least one entry');
  return items.map(item => {
    if (!Object.hasOwn(PRICES, String(item?.drink))) throw fail(400, 'This drink is not on the menu');
    if (!Number.isInteger(item.cups) || item.cups < 1 || item.cups > 20) throw fail(400, 'cups must be a whole number from 1 to 20');
    return { drink: item.drink, cups: item.cups };
  });
}

function findOrder(id) {
  const order = orders.get(Number(id));
  if (!order) throw fail(404, 'No such order');
  return order;
}

app.post('/orders', (req, res) => {
  const items = readItems(req.body);
  const total = items.reduce((sum, i) => sum + PRICES[i.drink] * i.cups, 0);
  const order = { id: ++lastId, items, total, status: 'open' };
  orders.set(order.id, order);
  res.status(201).json(order);
});

app.get('/orders', (req, res) => {
  const { status } = req.query;
  const list = [...orders.values()].reverse();
  res.json(status === undefined ? list : list.filter(o => o.status === status));
});

app.get('/orders/:id', (req, res) => res.json(findOrder(req.params.id)));

app.post('/orders/:id/pay', (req, res) => {
  const order = findOrder(req.params.id);
  if (order.status === 'paid') throw fail(409, 'This order is already paid');
  order.status = 'paid';
  res.json(order);
});

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((error, req, res, next) => {
  if (error.known) return res.status(error.status).json({ error: error.message });
  if (error.status === 400) return res.status(400).json({ error: 'Not valid JSON' });
  console.error(error);
  res.status(500).json({ error: 'Something went wrong' });
});
`,
    [T('create an order', "const r = await request(app, 'POST', '/orders', { body: { items: [{ drink: 'tea', cups: 2 }, { drink: 'milk', cups: 1 }] } }); return [r.status, r.body]", [201, { id: 1, items: [{ drink: 'tea', cups: 2 }, { drink: 'milk', cups: 1 }], total: 54, status: 'open' }]),
      T('nobody chooses their own price', "const r = await request(app, 'POST', '/orders', { body: { total: 1, status: 'paid', items: [{ drink: 'tea', cups: 1, price: 0 }] } }); return r.body", { id: 1, items: [{ drink: 'tea', cups: 1 }], total: 12, status: 'open' }),
      T('bad orders are refused', "const bad = [{}, { items: [] }, { items: 'tea' }, { items: [{ drink: 'juice', cups: 1 }] }, { items: [{ drink: 'tea', cups: 0 }] }, { items: [{ drink: 'tea', cups: 21 }] }, { items: [{ drink: 'tea', cups: '2' }] }, { items: [null] }, { items: [{ drink: 'constructor', cups: 1 }] }]; const out = []; for (const body of bad) { const r = await request(app, 'POST', '/orders', { body }); out.push(r.status + ' ' + typeof r.body.error) } return [...new Set(out)]", ['400 string']),
      T('get one order, and 404', "await request(app, 'POST', '/orders', { body: { items: [{ drink: 'tea', cups: 1 }] } }); const a = await request(app, 'GET', '/orders/1'), b = await request(app, 'GET', '/orders/5'); return [a.body.total, b.status, typeof b.body.error]", [12, 404, 'string']),
      T('pay, and not twice', "await request(app, 'POST', '/orders', { body: { items: [{ drink: 'tea', cups: 1 }] } }); const a = await request(app, 'POST', '/orders/1/pay'), b = await request(app, 'POST', '/orders/1/pay'), c = await request(app, 'POST', '/orders/9/pay'); return [a.status, a.body.status, b.status, c.status]", [200, 'paid', 409, 404]),
      T('the list: newest first, with a filter', "const p = () => request(app, 'POST', '/orders', { body: { items: [{ drink: 'tea', cups: 1 }] } }); await p(); await p(); await p(); await request(app, 'POST', '/orders/2/pay'); const ids = async q => (await request(app, 'GET', '/orders' + q)).body.map(o => o.id); return [await ids(''), await ids('?status=open'), await ids('?status=paid')]", [[3, 2, 1], [3, 1], [2]]),
      T('broken JSON', "const r = await request(app, 'POST', '/orders', { body: '{\"items\":', headers: { 'content-type': 'application/json' } }); return [r.status, typeof r.body.error]", [400, 'string'])],
    ['Start with `POST /orders` and `GET /orders/:id`. Run the tests. Then go on.', 'One function that throws an error with a `status`, and one error handler, make every route short.', '`Object.hasOwn(PRICES, name)` also protects from the word `constructor`.'],
    'The routes only tell the story, the rules live in small functions, and all errors go through one door. That is the structure of most good Node servers.', { difficulty: 'hard' }),
  N('c12-links', ['project', 'redirect', 'store'], 'Project: Short Links', 'You use such services every day. Now you know what is inside.',
    'Build a service for short links with `createApp({ store, makeCode })`. It returns an Express app.\n\n- `POST /links` with `{ "url": "https://…" }`: get a code from `makeCode()`, save it, and answer 201 with `{ "code": "abc", "url": "https://…" }`. If the code is already taken, take another one.\n- Only addresses that start with `http:` or `https:` are allowed. Otherwise 400 with `{ "error": "Not a valid address" }`.\n- `GET /:code`: status 302 to the address, and count the visit. Unknown code: 404 with `{ "error": "Not found" }`.\n- `GET /links/:code`: `{ "code", "url", "visits" }`, or 404. This doesn\'t count as a visit.\n\n`store` is a `Map` that belongs to you alone.',
    ['createApp'], "import express from 'express';\n\nexport function createApp({ store, makeCode }) {\n  const app = express();\n\n  // Your project here\n\n  return app;\n}\n",
    `import express from 'express';

function isWebAddress(text) {
  if (typeof text !== 'string' || !URL.canParse(text)) return false;
  return ['http:', 'https:'].includes(new URL(text).protocol);
}

export function createApp({ store, makeCode }) {
  const app = express();
  app.use(express.json());

  app.post('/links', (req, res) => {
    const url = req.body?.url;
    if (!isWebAddress(url)) return res.status(400).json({ error: 'Not a valid address' });
    let code = makeCode();
    while (store.has(code)) code = makeCode();
    store.set(code, { url, visits: 0 });
    res.status(201).json({ code, url });
  });

  app.get('/links/:code', (req, res) => {
    const link = store.get(req.params.code);
    if (!link) return res.status(404).json({ error: 'Not found' });
    res.json({ code: req.params.code, url: link.url, visits: link.visits });
  });

  app.get('/:code', (req, res) => {
    const link = store.get(req.params.code);
    if (!link) return res.status(404).json({ error: 'Not found' });
    link.visits++;
    res.redirect(link.url);
  });

  return app;
}
`,
    [T('make a link and follow it', "const app = createApp({ store: new Map(), makeCode: () => 'abc' }); const a = await request(app, 'POST', '/links', { body: { url: 'https://example.com/menu' } }); const b = await request(app, 'GET', '/abc'); return [a.status, a.body, b.status, b.headers.location]", [201, { code: 'abc', url: 'https://example.com/menu' }, 302, 'https://example.com/menu']),
      T('counts the visits, but not the look at the numbers', "const app = createApp({ store: new Map(), makeCode: () => 'abc' }); await request(app, 'POST', '/links', { body: { url: 'https://a.in/' } }); await request(app, 'GET', '/abc'); await request(app, 'GET', '/abc'); await request(app, 'GET', '/links/abc'); return (await request(app, 'GET', '/links/abc')).body", { code: 'abc', url: 'https://a.in/', visits: 2 }),
      T('a code that is taken', "const codes = ['x', 'x', 'x', 'y']; const app = createApp({ store: new Map(), makeCode: () => codes.shift() }); const p = url => request(app, 'POST', '/links', { body: { url } }); await p('https://a.in/'); const b = await p('https://b.in/'); return [b.body.code, (await request(app, 'GET', '/x')).headers.location]", ['y', 'https://a.in/']),
      T('dangerous and wrong addresses', "const store = new Map(); const app = createApp({ store, makeCode: () => 'a' + store.size }); const out = []; for (const url of ['javascript:alert(1)', 'tea', '', 5, undefined, 'file:///etc/passwd']) out.push((await request(app, 'POST', '/links', { body: { url } })).status); return [out, store.size]", [[400, 400, 400, 400, 400, 400], 0]),
      T('unknown codes', "const app = createApp({ store: new Map(), makeCode: () => 'a' }); const a = await request(app, 'GET', '/nope'), b = await request(app, 'GET', '/links/nope'); return [a.status, a.body, b.status]", [404, { error: 'Not found' }, 404])],
    ['`URL.canParse(text)` and `new URL(text).protocol`', '`while (store.has(code)) code = makeCode();`', '`res.redirect(url)` sends 302 and the header Location.'],
    'The store and the random code come from outside, so the tests can control them. Without the check of the protocol, your short links could carry `javascript:` addresses.', { difficulty: 'hard' }),
  N('c12-final', ['final check', 'webhook'], 'Final Check: The Payment Bell', 'No hints here. In a job you get the rules and an empty page.',
    'A payment service calls your server after each payment. Write `createApp({ secret, orders })`. `orders` is a `Map` from id to `{ total, status }`.\n\n**`POST /payments`** gets the body `{ "eventId": "e1", "orderId": 1, "amount": 24 }`.\n\n1. The header `x-signature` holds the HMAC (`sha256`, `hex`) of the **raw text** of the body with `secret`. If it is missing or wrong: 401. Read the raw text with `express.text({ type: \'application/json\' })`, then `req.body` is the text.\n2. If the text isn\'t valid JSON: 400.\n3. The service may send the same `eventId` **several times**. If it has already been handled: 200 with `{ "ok": true, "repeated": true }`, and nothing else happens.\n4. Unknown order: 404. If `amount` doesn\'t equal `total`: 409, and the order stays open. Such events don\'t count as handled.\n5. All fine: set `status` to `"paid"`, and answer 200 with `{ "ok": true }`.\n\nError answers have the form `{ "error": "…" }`.',
    ['createApp'], "import express from 'express';\nimport { createHmac, timingSafeEqual } from 'node:crypto';\n\nexport function createApp({ secret, orders }) {\n  const app = express();\n\n  // Your code here\n\n  return app;\n}\n",
    `import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';

function signatureFits(text, given, secret) {
  const expected = Buffer.from(createHmac('sha256', secret).update(text).digest('hex'));
  const actual = Buffer.from(given ?? '');
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function createApp({ secret, orders }) {
  const app = express();
  const handled = new Set();
  app.use(express.text({ type: 'application/json' }));

  app.post('/payments', (req, res) => {
    const text = req.body ?? '';
    if (!signatureFits(text, req.get('x-signature'), secret)) return res.status(401).json({ error: 'Wrong signature' });
    let event;
    try {
      event = JSON.parse(text);
    } catch {
      return res.status(400).json({ error: 'Not valid JSON' });
    }
    if (handled.has(event.eventId)) return res.json({ ok: true, repeated: true });
    const order = orders.get(event.orderId);
    if (!order) return res.status(404).json({ error: 'No such order' });
    if (order.total !== event.amount) return res.status(409).json({ error: 'Wrong amount' });
    order.status = 'paid';
    handled.add(event.eventId);
    res.json({ ok: true });
  });

  return app;
}
`,
    ['a good payment|const o = mk(); const r = await send(o, { eventId: "e1", orderId: 1, amount: 24 }); return [r.status, r.body, o.orders.get(1).status]',
      'a wrong or missing signature|const o = mk(); const e = { eventId: "e1", orderId: 1, amount: 24 }; const a = await send(o, e, "abc"), b = await send(o, e, null), c = await send(o, e, "0".repeat(64)); return [a.status, b.status, c.status, typeof a.body.error, o.orders.get(1).status]',
      'the same event three times|const o = mk(); const e = { eventId: "e1", orderId: 1, amount: 24 }; await send(o, e); o.orders.get(1).status = "refunded"; const r = await send(o, e); return [r.status, r.body, o.orders.get(1).status]',
      'a wrong amount, and then the right one|const o = mk(); const a = await send(o, { eventId: "e1", orderId: 1, amount: 1 }); const s = o.orders.get(1).status; const b = await send(o, { eventId: "e1", orderId: 1, amount: 24 }); return [a.status, s, b.body, o.orders.get(1).status]',
      'an unknown order|const o = mk(); const r = await send(o, { eventId: "e9", orderId: 9, amount: 24 }); return [r.status, typeof r.body.error]',
      'signed, but not JSON|const o = mk(); const r = await send(o, "{oops"); return [r.status, typeof r.body.error]'
    ].map((line, i) => {
      const [description, code] = [line.slice(0, line.indexOf('|')), line.slice(line.indexOf('|') + 1)];
      const help = `const mk = () => { const orders = new Map([[1, { total: 24, status: 'open' }]]); return { orders, app: createApp({ secret: 's3', orders }) } };
const SIGN = ${JSON.stringify({ '{"eventId":"e1","orderId":1,"amount":24}': '81aa1611b3e3100fe0e8b36e28f06587d7d8496f388503d6123507fe9c776092', '{"eventId":"e1","orderId":1,"amount":1}': '312bffa76dd50ff55a71cd8395acf9d5376a79aa45528896670b9e86bdf94ed8', '{"eventId":"e9","orderId":9,"amount":24}': 'e1b13df084b230c5a6dcdf7f79adaa71c55c3f86e0d1004a6857787340bb3346', '{oops': '58621feae9472658edcda0008da5b7bf9456fb3d656a19229185b46b83518401' })};
const send = (o, e, sig) => { const body = typeof e === 'string' ? e : JSON.stringify(e); const s = sig === undefined ? SIGN[body] : sig; return request(o.app, 'POST', '/payments', { body, headers: { 'content-type': 'application/json', ...(s === null ? {} : { 'x-signature': s }) } }) };
`;
      return T(description, help + code, [[200, { ok: true }, 'paid'], [401, 401, 401, 'string', 'open'], [200, { ok: true, repeated: true }, 'refunded'], [409, 'open', { ok: true }, 'paid'], [404, 'string'], [400, 'string']][i]);
    }),
    [], 'Signature first, then read, then "have I seen this already?", then the rules, and only at the end the change. Every payment service works like this.', { difficulty: 'hard', assessment: true })
];
