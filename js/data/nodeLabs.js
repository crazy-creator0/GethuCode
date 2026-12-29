/**
 * Node.js track: one exercise for each lab that had none.
 * NODE_LABS: [id of the exercise that comes next in the lesson, the new exercise]. nodeExercises.js puts them in place.
 */
import { M, S, T, N } from './nodeParts.js';

const NAMES = "export function names(menu) {\n  return menu.map(drink => drink.name).sort();\n}";
const TESTER = "import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { names } from './menu.js';\n";

export const NODE_LABS = [
  // ---------- 1 JavaScript Without a Browser ----------
  ['c1-cli', S('kc-c1-browser', ['Node and browser'], 'Copied From a Web Page', 'Much code on the internet is written for the browser. If you know what is missing in Node, you see at once what you can use.',
    'You copy this code from a web page into a file and start it with `node offer.js`. It stops with an error. Which line is the reason?', ["const url = new URL('https://shop.example/offer?day=monday');", "const day = url.searchParams.get('day');", 'setTimeout(() => {', "  const text = 'Today is ' + day;", "  document.querySelector('h1').textContent = text;", '  console.log(text);', '}, 100);'], 4,
    ['Look at the table of the lab: what exists only in the browser?', 'Node has no page. So who could have an `h1`?'],
    'Node gives "document is not defined". `URL`, `setTimeout` and `console` exist in both worlds. In Node you print the text, write it into a file or send it as an answer.')],
  ['c1-cli', M('kc-c1-watch', ['node --watch'], 'I Changed It, and Nothing Happens', 'Every beginner loses an hour with this once. Lose it here, and then never again.',
    'You start your server and open the page. Then you change the text in `server.js`, save the file and load the page again. It still shows the **old** text. What is the reason?', ['$ node server.js', 'Open http://localhost:3000'],
    ['Node has read the file only once, at the start', 'The browser can\'t show changes of a file on localhost', 'You must run npm init again after each change', 'Port 3000 always belongs to the first version of a file'],
    ['When does `node` read your file?', 'What does `--watch` do?'],
    'The running program is in memory. It knows nothing about your new file. Stop it with `Ctrl` + `C` and start it again, or use `node --watch server.js`, and it does that for you after each save.')],
  ['c1-cli', N('c1-modules', ['import', 'export', 'node:path'], 'The Price List Moves Out', 'When prices stand in one file only, you change them in one place only.',
    'The file `./prices.js` exists already. It exports the function `total(drink, cups)`. Write the main file. It exports two functions:\n\n- `bill(order)`: for `{ tea: 2, coffee: 1 }` it returns the sum of all drinks. Use `total` from `./prices.js`, and don\'t copy the prices.\n- `customerOf(file)`: for `/srv/bills/mani.json` it returns `mani`. Use `node:path`.',
    ['bill', 'customerOf'], '// Your two imports here\n\nexport function bill(order) {\n  // Your code here\n}\n\nexport function customerOf(file) {\n  // Your code here\n}\n',
    `import { total } from './prices.js';
import path from 'node:path';

export function bill(order) {
  let sum = 0;
  for (const [drink, cups] of Object.entries(order)) sum += total(drink, cups);
  return sum;
}

export function customerOf(file) {
  return path.basename(file, '.json');
}
`,
    [T('two drinks', 'return bill({ tea: 2, coffee: 1 })', 44), T('an empty order', 'return bill({})', 0),
      T('new prices in prices.js: your file follows', 'return bill({ tea: 2, coffee: 1 })', 7, { modules: { './prices.js': 'export function total(drink, cups) { return { tea: 1, coffee: 5 }[drink] * cups; }' }, hint: 'Take `total` from `./prices.js`, and don\'t write any price here.' }),
      T('the name of the customer', "return [customerOf('/srv/bills/mani.json'), customerOf('bills/2026/divya.json')]", ['mani', 'divya'])],
    ['`import { total } from \'./prices.js\';` with `./` in front and `.js` at the end.', '`import path from \'node:path\';`', '`Object.entries(order)` gives pairs such as `[\'tea\', 2]`. `path.basename(file, \'.json\')` cuts off the folder and the ending.'],
    'The start of an import tells you where something comes from: `./` is yours, `node:` is part of Node. The test has replaced the price list, and your file works without a change. That is the reason for modules.',
    { difficulty: 'easy', setup: { modules: { './prices.js': 'const prices = { tea: 12, coffee: 20 };\nexport function total(drink, cups) {\n  return prices[drink] * cups;\n}' } } })],

  // ---------- 3 Files ----------
  ['c3-json', N('c3-diary', ['appendFile', 'mkdir', 'readdir'], 'A Diary for the Shop', 'With three functions for files you can already keep something that is still there tomorrow.',
    'Each day gets its own text file in the folder `diary`. Write two functions:\n\n- `note(day, text)` adds one line at the **end** of `diary/monday.txt`, if the day is `monday`. Each note ends with `\\n`.\n- `days()` returns the days that have a file, sorted, for example `[\'friday\', \'monday\']`. Only files with the ending `.txt` count.\n\nAt the very beginning there is no folder `diary`. Both functions must work then, too.',
    ['note', 'days'], "import { mkdir, appendFile, readdir } from 'node:fs/promises';\n\nexport async function note(day, text) {\n  // Your code here\n}\n\nexport async function days() {\n  // Your code here\n}\n",
    `import { mkdir, appendFile, readdir } from 'node:fs/promises';

export async function note(day, text) {
  await mkdir('diary', { recursive: true });
  await appendFile('diary/' + day + '.txt', text + '\\n');
}

export async function days() {
  await mkdir('diary', { recursive: true });
  const files = await readdir('diary');
  return files.filter(name => name.endsWith('.txt')).map(name => name.slice(0, -4)).sort();
}
`,
    [T('two notes on one day', "await note('monday', 'Milk is empty'); await note('monday', '40 cups sold'); return files.read('diary/monday.txt')", 'Milk is empty\n40 cups sold\n'),
      T('an old note stays', "await note('monday', 'new'); return files.read('diary/monday.txt')", 'old\nnew\n', { files: { 'diary/monday.txt': 'old\n' } }),
      T('the days, sorted', "await note('monday', 'a'); await note('friday', 'b'); return days()", ['friday', 'monday']),
      T('no folder yet: no days', 'return days()', []), T('other files don\'t count', 'return days()', ['sunday'], { files: { 'diary/sunday.txt': 'closed\n', 'diary/photo.jpg': 'x' } })],
    ['`mkdir(\'diary\', { recursive: true })` doesn\'t mind if the folder exists already.', '`appendFile` adds at the end, `writeFile` would replace everything.', '`readdir` gives names such as `monday.txt`. `name.slice(0, -4)` cuts off the last four signs.'],
    'The files stay when your program ends. Don\'t forget `await`: without it, the next line reads a file that isn\'t written yet.', { difficulty: 'easy' })],

  // ---------- 4 Server ----------
  ['kc-c4-status', N('c4-visitor', ['createServer', 'req.url'], 'Visitor Number 1', 'A server is a program that doesn\'t end. So it can remember something from one visitor to the next.',
    'Build a server with `createServer` and export it as `server`. It counts its visitors and answers with one line of text:\n\n```\nVisitor 1 asked for /\nVisitor 2 asked for /menu\n```\n\nBrowsers also ask for the small picture in the tab, `/favicon.ico`, without telling you. Answer this request with **nothing** (an empty text), and don\'t count it.\n\nDon\'t call `listen`, the test does it.',
    ['server'], "import { createServer } from 'node:http';\n\nlet visitors = 0;\n\nexport const server = createServer((req, res) => {\n  // Your code here\n});\n",
    `import { createServer } from 'node:http';

let visitors = 0;

export const server = createServer((req, res) => {
  if (req.url === '/favicon.ico') {
    res.end();
    return;
  }
  visitors++;
  res.end('Visitor ' + visitors + ' asked for ' + req.url);
});
`,
    [T('the first visitor', "return (await request(server, 'GET', '/')).text", 'Visitor 1 asked for /'), T('three visitors', "const out = []; for (const u of ['/', '/menu', '/menu?max=15']) out.push((await request(server, 'GET', u)).text); return out", ['Visitor 1 asked for /', 'Visitor 2 asked for /menu', 'Visitor 3 asked for /menu?max=15']),
      T('the small picture gets an empty answer', "const r = await request(server, 'GET', '/favicon.ico'); return [r.status, r.text]", [200, '']), T('and it isn\'t counted', "await request(server, 'GET', '/'); await request(server, 'GET', '/favicon.ico'); return (await request(server, 'GET', '/')).text", 'Visitor 2 asked for /')],
    ['`req.url` is the text after the port, for example `/menu`.', '`res.end()` without a text sends an empty answer.', 'After `res.end()` the function goes on. Write `return` behind it.'],
    'The variable lives as long as the program. After a restart it begins at 0 again, and with two servers each has its own number. What must stay belongs in a file or a database.', { difficulty: 'easy' })],

  // ---------- 5 Express ----------
  ['c5-menu', N('c5-doors', ['express', 'redirect', 'sendStatus'], 'The First Four Doors', 'With four lines like these, many real projects have begun.',
    'Build an Express app and export it as `app`:\n\n- `GET /` sends the text `Welcome!`\n- `GET /menu` sends the array `menu` as JSON\n- `GET /card` is the old address of the menu. Send the browser on to `/menu`.\n- `DELETE /cart` sends only the status 204\n\nAll other addresses get 404. For that you need no code. Don\'t call `listen`.',
    ['app'], "import express from 'express';\n\nconst menu = ['tea', 'coffee'];\n\nexport const app = express();\n\n// Your code here\n",
    `import express from 'express';

const menu = ['tea', 'coffee'];

export const app = express();

app.get('/', (req, res) => res.send('Welcome!'));
app.get('/menu', (req, res) => res.json(menu));
app.get('/card', (req, res) => res.redirect('/menu'));
app.delete('/cart', (req, res) => res.sendStatus(204));
`,
    [T('GET /', "const r = await request(app, 'GET', '/'); return [r.status, r.text]", [200, 'Welcome!']), T('GET /menu', "const r = await request(app, 'GET', '/menu'); return [r.status, r.body, /json/.test(r.headers['content-type'])]", [200, ['tea', 'coffee'], true]),
      T('GET /card goes on to /menu', "const r = await request(app, 'GET', '/card'); return [r.status >= 300 && r.status < 400, r.headers.location]", [true, '/menu']), T('DELETE /cart', "const r = await request(app, 'DELETE', '/cart'); return [r.status, r.text]", [204, '']),
      T('GET /cart and GET /juice don\'t exist', "return [(await request(app, 'GET', '/cart')).status, (await request(app, 'GET', '/juice')).status]", [404, 404])],
    ['The method is the name of the function: `app.get`, `app.delete`.', '`res.redirect(\'/menu\')`', '`res.sendStatus(204)`. 204 means: done, and there is nothing to read.'],
    'Each line says: this method, this address, this answer. `GET /cart` gives 404 although `DELETE /cart` exists, because Express looks at both.', { difficulty: 'easy' })],

  // ---------- 6 Errors ----------
  ['c7-store', M('kc-c6-net', ['uncaughtException', 'process.exit'], 'The Net That Hides the Hole', 'A program that never stops sounds good. But it can also take wrong orders all night.',
    'A colleague is proud: "With these lines, our server never crashes again!" What is the problem?', ["process.on('uncaughtException', error => {", '  console.error(error);', '});'],
    ['The server goes on, although nobody knows in which state it is', 'The handler is never called, because Node has no such event', 'Errors in Express routes don\'t reach the user as status 500 any more', 'console.error stops the program before the text is written'],
    ['What was the program doing when the error came? Is it finished now?', 'Which line of the lab is missing here?'],
    'Perhaps a file is half written, or a connection was never given back. Write the error down, end the program with `process.exit(1)`, and let Docker, systemd or the cloud start a fresh one. That takes a second.')],

  // ---------- 7 Data ----------
  ['c7-paging', M('kc-c7-get', ['node:sqlite', 'get and all'], "The Order That Doesn't Exist", 'The wrong one of two similar functions gives no error message. It only gives wrong answers.',
    'There is no order with the number 99. What does `GET /orders/99` answer?', ["app.get('/orders/:id', (req, res) => {", "  const order = db.prepare('SELECT * FROM orders WHERE id = ?').all(req.params.id);", "  if (!order) return res.status(404).json({ error: 'Not found' });", '  res.json(order);', '});'],
    ['Status 200 and an empty list', 'Status 404 and "Not found"', 'Status 500, because nothing was found', 'Nothing, the request hangs'],
    ['What does `.all()` return when no row fits?', 'Is `![]` true or false?'],
    '`.all()` always gives a list, here an empty one, and an empty list counts as true. For one row use `.get()`. It gives `undefined` when there is nothing, and then your check works.')],
  ['c7-paging', N('c7-pool', ['transactions', 'connection pool', 'finally'], 'Give the Connection Back', 'A forgotten release() works on your PC, and stops the shop on its first good day.',
    'You need the same frame around every transaction. Write it once: `inTransaction(pool, work)`.\n\n1. Get a connection with `await pool.connect()`.\n2. Send `BEGIN` with `client.query`, then call the async function `work(client)`, and then send `COMMIT`.\n3. Return what `work` has returned.\n4. If something fails, send `ROLLBACK` and throw the same error on.\n5. In **every** case call `client.release()` at the end, exactly once.',
    ['inTransaction'], 'export async function inTransaction(pool, work) {\n  // Your code here\n}\n',
    `export async function inTransaction(pool, work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
`,
    [T('everything is fine', "await inTransaction(pool, async c => { await sleep(5); await c.query('UPDATE') }); return log", ['connect', 'BEGIN', 'UPDATE', 'COMMIT', 'release']), T('you get the result', 'return inTransaction(pool, async () => ({ id: 7 }))', { id: 7 }),
      T('work fails', "try { await inTransaction(pool, async c => { await c.query('UPDATE'); throw new Error('not open') }); return 'no error' } catch (e) { return [e.message, log] }", ['not open', ['connect', 'BEGIN', 'UPDATE', 'ROLLBACK', 'release']]),
      T('COMMIT fails', "bad = 'COMMIT'; try { await inTransaction(pool, async () => 1); return 'no error' } catch (e) { return [e.message, log] }", ['COMMIT failed', ['connect', 'BEGIN', 'COMMIT', 'ROLLBACK', 'release']])]
      .map(t => ({ ...t, run: "const log = []; let bad; const pool = { async connect() { log.push('connect'); return { async query(sql) { log.push(sql); if (sql === bad) throw new Error(sql + ' failed') }, release() { log.push('release') } } } }; " + t.run })),
    ['The frame is `try { … } catch (error) { … } finally { … }`.', '`await work(client)`: without `await` the COMMIT is sent before the work is done.', '`client.release()` belongs in `finally`, and only there.'],
    'Now nobody in your team can forget the `ROLLBACK` or the `release()`. A payment is then only `inTransaction(pool, async client => { … })`, with the two queries inside.')],

  // ---------- 8 Login ----------
  ['c8-token', N('c8-session', ['sessions', 'randomBytes', 'Map'], 'Thirty Minutes, Then Log In Again', 'Somebody forgets to log out in a shop with public computers. The session has to end by itself.',
    'Write `createSessions(now)`. It returns an object with three functions. `now()` gives the time in milliseconds, like `Date.now`.\n\n- `start(user)` remembers the user and returns the id of the session: 32 random bytes as `hex`.\n- `find(id)` returns the user. If the id is unknown or the session is **30 minutes** old or older, it returns `null`.\n- `stop(id)` logs out at once.\n\nTo keep the memory from filling up, `find` also deletes a session that is too old. For this check there is a fourth function, `count()`. It is ready.',
    ['createSessions'], "import { randomBytes } from 'node:crypto';\n\nexport function createSessions(now) {\n  const sessions = new Map();\n  return {\n    start(user) {\n      // Your code here\n    },\n    find(id) {\n      // Your code here\n    },\n    stop(id) {\n      // Your code here\n    },\n    count: () => sessions.size\n  };\n}\n",
    `import { randomBytes } from 'node:crypto';

const HALF_HOUR = 30 * 60 * 1000;

export function createSessions(now) {
  const sessions = new Map();
  return {
    start(user) {
      const id = randomBytes(32).toString('hex');
      sessions.set(id, { user, end: now() + HALF_HOUR });
      return id;
    },
    find(id) {
      const session = sessions.get(id);
      if (!session) return null;
      if (now() >= session.end) {
        sessions.delete(id);
        return null;
      }
      return session.user;
    },
    stop(id) {
      sessions.delete(id);
    },
    count: () => sessions.size
  };
}
`,
    [T('start and find', "const s = createSessions(() => 0); const a = s.start('Mani'), b = s.start('Divya'); return [s.find(a), s.find(b)]", ['Mani', 'Divya']), T('nobody can guess the id', "const s = createSessions(() => 0); const a = s.start('Mani'), b = s.start('Mani'); return [/^[0-9a-f]{64}$/.test(a), a !== b]", [true, true]),
      T('unknown ids', "const s = createSessions(() => 0); return [s.find('abc'), s.find(undefined), s.find('constructor')]", [null, null, null]), T('log out: one session ends, the other one stays', "const s = createSessions(() => 0); const a = s.start('Mani'), b = s.start('Divya'); s.stop(a); return [s.find(a), s.find(b)]", [null, 'Divya']),
      T('one millisecond before the end, and at the end', "let t = 5000; const s = createSessions(() => t); const a = s.start('Mani'); t += 1799999; const before = s.find(a); t += 1; return [before, s.find(a)]", ['Mani', null]), T('an old session is deleted', "let t = 0; const s = createSessions(() => t); const a = s.start('Mani'); t = 9e6; s.find(a); return s.count()", 0)],
    ['`randomBytes(32).toString(\'hex\')` gives 64 signs.', 'Save two things under the id: the user, and the time when it ends.', '30 minutes are `30 * 60 * 1000` milliseconds.'],
    'The browser holds only the random number. Everything else is on the server, so you can end a session at once. Because `now` comes from outside, the test doesn\'t have to wait for 30 minutes.')],

  // ---------- 10 Tests ----------
  ['c10-tests', N('c10-first', ['node:test', 'deepEqual'], 'The List That Changed in Secret', 'A function can give the right answer and still break something else. Only a test that looks at both notices it.',
    'The file `./menu.js` exports `names(menu)`. It makes a list of names out of drinks such as `{ name: \'Tea\' }`:\n\n- The names are sorted from A to Z.\n- The array `menu` itself stays as it was.\n- For an empty menu it returns an empty list.\n\nWrite one test for each of these sentences. They must pass for the right version, and fail for the broken versions that we put in its place.',
    [], TESTER + '\n// Your tests here\n',
    TESTER + `
test('the names are sorted', () => {
  assert.deepEqual(names([{ name: 'Tea' }, { name: 'Coffee' }, { name: 'Milk' }]), ['Coffee', 'Milk', 'Tea']);
});

test('the menu stays as it was', () => {
  const menu = [{ name: 'Tea' }, { name: 'Coffee' }];
  const before = [{ name: 'Tea' }, { name: 'Coffee' }];
  names(menu);
  assert.deepEqual(menu, before);
});

test('an empty menu gives an empty list', () => {
  assert.deepEqual(names([]), []);
});
`,
    [T('your tests pass for the right version', 'const r = await runTests(); return r.length > 0 && r.every(t => t.ok)', true, { modules: { './menu.js': NAMES }, hint: 'A test fails although the function is right, or there is no test yet. Lists are compared with `deepEqual`.' }),
      T('they catch: the names aren\'t sorted', 'return (await runTests()).some(t => !t.ok)', true, { modules: { './menu.js': 'export function names(menu) { return menu.map(d => d.name); }' }, hint: 'Use drinks that aren\'t in the right order at first.' }),
      T('they catch: the menu itself is sorted, too', 'return (await runTests()).some(t => !t.ok)', true, { modules: { './menu.js': 'export function names(menu) { return menu.sort((a, b) => a.name < b.name ? -1 : 1).map(d => d.name); }' }, hint: 'Look at `menu` after the call. Is `Tea` still the first one?' }),
      T('they catch: an empty menu gives undefined', 'return (await runTests()).some(t => !t.ok)', true, { modules: { './menu.js': 'export function names(menu) { if (!menu.length) return undefined; return menu.map(d => d.name).sort(); }' }, hint: 'What should `names([])` be?' })],
    ['`assert.deepEqual(names([]), [])`', '`assert.equal` compares lists by asking "is it the same list?". Two lists with the same content aren\'t the same one, so use `deepEqual`.', 'For the second sentence: make a menu, call `names(menu)`, and then compare `menu` with what it was.'],
    'All three broken versions look fine at first sight. `sort()` changes the array on which you call it, and this is one of the most common hidden bugs in JavaScript.', { difficulty: 'easy', setup: { modules: { './menu.js': NAMES } } })],

  // ---------- 11 Online ----------
  ['c12-orders', S('kc-c11-docker', ['Dockerfile', 'layers'], 'Three Minutes for One Comma', 'You wait for the build many times a day. The right order of the lines gives you this time back.',
    'You change one comma in `src/server.js`, and the build takes three minutes, because **all** packages are installed again. Which line comes too early?', ['FROM node:26-slim', 'WORKDIR /app', 'COPY . .', 'RUN npm ci --omit=dev', 'USER node', 'CMD ["node", "src/server.js"]'], 2,
    ['Docker goes through the lines from top to bottom. From the first line where something has changed, it does everything again.', 'Which files does `npm ci` really need?'],
    '`COPY . .` copies all your files, so with each comma this step and all steps after it run again. Copy only `package*.json` first, then run `npm ci`, and copy the rest after that. Then the packages come from the cache, and the build takes seconds.')]
];
