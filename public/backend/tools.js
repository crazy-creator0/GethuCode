const guides = {
  'Request and middleware': [
    ['Browser', 'A click sends POST /orders with quantity 2. The request has a body and headers.'],
    ['Middleware', 'A timer starts and assigns a request ID before forwarding the request.'],
    ['Handler', 'Validate the quantity, reserve two cups and prepare a receipt. Invalid input stops here.'],
    ['Middleware', 'On the way back, record elapsed time and status for the same request ID.'],
    ['Browser', 'Read status 201 and display the receipt. Try the HTTP simulator to change the quantity.'],
  ],
  'Sign-in and permissions': [
    ['Sign in', 'A member completes sign-in. The server creates a session linked to their member ID.'],
    ['Session', 'The browser sends its session cookie on a later request for a private receipt.'],
    ['Identity', 'Resolve the session to a member. A missing or expired session can result in 401.'],
    ['Permission', 'Check ownership of this specific receipt. A signed-in member may still receive 403.'],
    ['Response', 'Only the permitted receipt fields are returned.'],
  ],
  'Database transaction': [
    ['Begin', 'Five cups remain. Two checkouts each request four.'],
    [
      'First update',
      'A conditional update requiring stock of at least four succeeds. One cup remains in this transaction.',
    ],
    ['Commit', 'Save the receipt and stock update together. A failed receipt write should roll both changes back.'],
    [
      'Second update',
      'After the first commit the condition fails. No rows change. Return 409 instead of promising a second order.',
    ],
  ],
  'Cache hit and expiry': [
    ['Second 0', 'The menu is missing from cache. Read the database.'],
    ['Fill', 'Store the result with an expiry at second 5.'],
    ['Second 4', 'A second read reuses the cached menu. Its expiry stays at 5.'],
    ['Second 5', 'The entry has expired. Read fresh data and start a new lifetime.'],
  ],
  'Background queue': [
    ['API', 'Accept a report request and return a job ID.'],
    ['Queue', 'Keep pending report IDs in arrival order.'],
    ['Worker', 'Claim the next ID, build the report and record success or failure.'],
    ['Result', 'The client checks the ID and displays the finished report.'],
  ],
  'WebSocket messages': [
    ['Connect', 'Open a connection to /board. The server accepts the handshake.'],
    ['Frame 1', 'The client sends hello and receives sequence 1.'],
    ['Blank frame', 'An empty message returns an error. The next sequence stays at 2.'],
    ['Frame 2', 'The same connection sends ready and receives sequence 2.'],
    ['Close', 'The handler releases connection state. Another connection starts at 1.'],
  ],
  'Async tasks': [
    ['Start', 'Two coroutines are scheduled on the same event loop.'],
    ['Task A', 'A requests a file and yields while it waits.'],
    ['Task B', 'B can now start its own request. It finishes first.'],
    ['Resume A', 'The first result arrives. A resumes at its await expression.'],
    ['Gather', 'Gather returns results in the original argument order, A followed by B.'],
  ],
  'Index lookup': [
    ['Search', 'Find the order with key 42 in a table with an index on the order key.'],
    ['Root', 'Compare 42 with a separator of 50. Follow the lower branch.'],
    ['Leaf', 'Locate 42 among the sorted keys 38, 42 and 47.'],
    ['Row', 'Use the row locator to fetch the receipt. Try EXPLAIN QUERY PLAN in SQL playground.'],
  ],
  'Load balancing': [
    ['Router', 'Three independent requests arrive at a round-robin router.'],
    ['Worker A', 'Send request 1 to the first healthy worker.'],
    ['Worker B', 'Send request 2 to the second healthy worker.'],
    ['Worker A', 'Request 3 wraps around to A. Shared state belongs in a common store if either worker must read it.'],
  ],
};

function nodes(root, labels, active) {
  root.replaceChildren(
    ...labels.map((label, i) => {
      const box = document.createElement('div');
      box.className = `node ${i === active ? 'active' : i < active ? 'done' : ''}`;
      const number = document.createElement('b');
      number.textContent = `0${i + 1}`;
      box.append(number, label);
      return box;
    }),
  );
}

function visual(stage) {
  stage.innerHTML = `<p class="kicker">Visual guides · 9 walkthroughs</p><h1>Follow the request</h1>
    <p>Choose a process. Predict what happens next, then move forward one step.</p>
    <section class="card"><label>Process<select></select></label><div class="nodes"></div>
    <div aria-live="polite"><h2></h2><p></p></div><div class="buttons">
    <button class="secondary">← Back</button><button>Next step →</button></div></section>`;
  const select = stage.querySelector('select');
  Object.keys(guides).forEach((k) => select.add(new Option(k, k)));
  const [back, next] = stage.querySelectorAll('button');
  let i = 0;
  function show(n) {
    const steps = guides[select.value];
    i = n % steps.length;
    nodes(
      stage.querySelector('.nodes'),
      steps.map((s) => s[0]),
      i,
    );
    stage.querySelector('h2').textContent = steps[i][0];
    stage.querySelector('[aria-live] p').textContent = steps[i][1];
    back.disabled = !i;
    next.textContent = i === steps.length - 1 ? 'Replay ↻' : 'Next step →';
  }
  select.onchange = () => show(0);
  back.onclick = () => show(i - 1);
  next.onclick = () => show(i + 1);
  show(0);
}

export function request(stock, route, text) {
  if (route === 'GET /stock') return [200, { units: stock }, stock];
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return [422, { detail: 'Invalid JSON' }, stock];
  }
  const n = data?.quantity;
  if (!Number.isInteger(n) || n < 1) return [422, { detail: 'Use a positive integer quantity' }, stock];
  if (n > stock) return [409, { detail: 'Insufficient stock' }, stock];
  return [201, { total_paise: n * 1250 }, stock - n];
}

function http(stage) {
  stage.innerHTML = `<p class="kicker">In-browser simulation</p><h1>Tea stall API</h1>
    <p>Start with five cups at 1,250 paise each. Try buying two, then four. Watch which request changes stock. No network requests are sent.</p>
    <section class="card"><div class="row"><h2 id="stock">5 cups left</h2></div>
    <label>Request<select><option>POST /orders</option><option>GET /stock</option></select></label>
    <label id="body">JSON body<textarea rows="3" spellcheck="false">{"quantity": 2}</textarea></label>
    <div class="row"><button id="send">Send request →</button><button class="secondary" id="reset">Reset stock</button></div>
    <div class="nodes"></div><div aria-live="polite"><h3>Response</h3><pre>Waiting for a request</pre></div>
    <div id="history"></div></section><p><a href="#orders">Build the real API locally →</a></p>`;
  const select = stage.querySelector('select');
  const output = stage.querySelector('pre');
  const diagram = stage.querySelector('.nodes');
  const history = stage.querySelector('#history');
  const stockLabel = stage.querySelector('#stock');
  const body = stage.querySelector('textarea');
  let stock = 5;
  select.onchange = () => {
    stage.querySelector('#body').hidden = select.selectedIndex === 1;
  };
  stage.querySelector('#send').onclick = () => {
    const [status, result, left] = request(stock, select.value, body.value);
    const reason = { 422: 'Validation failed', 409: 'No update', 201: 'Committed', 200: 'Read only' }[status];
    nodes(diagram, [select.value, reason, `Stock ${stock} → ${left}`, `HTTP ${status}`], 3);
    const record = document.createElement('p');
    record.textContent = `${select.value} · ${status} · ${stock} → ${left} cups`;
    history.prepend(record);
    if (history.childElementCount > 5) history.lastElementChild.remove();
    stock = left;
    stockLabel.textContent = stock + (stock === 1 ? ' cup left' : ' cups left');
    output.textContent = `HTTP ${status}\n${JSON.stringify(result, null, 2)}`;
  };
  stage.querySelector('#reset').onclick = () => {
    stock = 5;
    stockLabel.textContent = '5 cups left';
    output.textContent = 'Waiting for a request';
    history.replaceChildren();
    diagram.replaceChildren();
  };
}

function sql(stage) {
  const samples = {
    'Browse products': 'SELECT * FROM products ORDER BY id',
    'Join orders':
      'SELECT o.id, p.name, o.qty, p.paise * o.qty AS total_paise\nFROM orders o JOIN products p ON p.id = o.product_id\nORDER BY o.id',
    'Find unsold items': 'SELECT name FROM products WHERE id NOT IN (SELECT product_id FROM orders)',
    'Inspect an index': 'EXPLAIN QUERY PLAN SELECT * FROM orders WHERE product_id = 1',
    'Begin transaction': 'BEGIN',
    'Change a price': 'UPDATE products SET paise = paise + 100 WHERE id = 1',
    'Undo transaction': 'ROLLBACK',
    'Commit transaction': 'COMMIT',
  };
  stage.innerHTML = `<p class="kicker">SQLite · Temporary browser database</p><h1>SQL playground</h1>
    <p>Run one statement at a time. For a transaction try Begin, Change a price, Browse, Undo, then Browse again. Reset or leave this tool to discard changes.</p>
    <section class="card"><div class="nodes"><div class="node done"><b>products</b>id · name · paise</div>
    <div class="node"><b>1 → many</b>id → product_id</div><div class="node done"><b>orders</b>id · product_id · qty</div></div>
    <label>Example<select></select></label><label>SQL<textarea rows="5" spellcheck="false"></textarea></label>
    <div class="row"><button id="run">Run SQL →</button><button id="reset" class="secondary">Reset database</button></div>
    <p role="status">First run downloads the Python runtime and SQLite. An internet connection is required.</p>
    <div class="scroll"></div>
    <details class="reveal"><summary>Challenge · Which items have no orders?</summary>
    <p>Return just the name column for unsold products. The starting database has one, Bun.</p>
    <button class="secondary" id="check">Check current query</button></details></section>`;
  const select = stage.querySelector('select');
  const editor = stage.querySelector('textarea');
  const output = stage.querySelector('.scroll');
  const status = stage.querySelector('[role=status]');
  const run = stage.querySelector('#run');
  const check = stage.querySelector('#check');
  Object.keys(samples).forEach((k) => select.add(new Option(k, k)));
  select.onchange = () => {
    editor.value = samples[select.value];
  };
  select.onchange();
  let worker,
    timer,
    ready = false;
  function idle() {
    clearTimeout(timer);
    run.disabled = check.disabled = false;
  }
  function reset() {
    worker?.terminate();
    worker = null;
    ready = false;
    idle();
    output.replaceChildren();
    status.textContent = 'Reset. Run a query to create a fresh database.';
  }
  function execute(grade) {
    output.replaceChildren();
    status.textContent = ready ? 'Running…' : 'Loading SQLite…';
    run.disabled = check.disabled = true;
    worker ??= new Worker('./sqlite.js');
    worker.onerror = () => {
      reset();
      status.textContent = 'Could not load SQLite. Check your connection and retry.';
    };
    timer = setTimeout(
      () => {
        reset();
        status.textContent = 'Timed out. The database was reset.';
      },
      ready ? 6000 : 60000,
    );
    worker.onmessage = ({ data }) => {
      idle();
      if (data.error) {
        if (!data.loaded) reset();
        status.textContent = data.error;
        return;
      }
      ready = true;
      const { columns, rows, transaction, correct } = data;
      const count = rows.length > 100 ? 'First 100 rows' : `${rows.length} rows`;
      status.textContent =
        (grade ? (correct ? 'Passed. ' : 'Try again. ') : '') +
        (columns.length ? count : 'Statement complete') +
        (transaction ? ' · transaction open' : ' · autocommit');
      if (!columns.length) return;
      const table = document.createElement('table');
      [columns, ...rows.slice(0, 100)].forEach((row, i) => {
        const tr = table.insertRow();
        row.forEach((value) => {
          const cell = document.createElement(i ? 'td' : 'th');
          cell.textContent = value ?? 'NULL';
          tr.append(cell);
        });
      });
      output.append(table);
    };
    worker.postMessage({ sql: editor.value, grade });
  }
  run.onclick = () => execute(false);
  check.onclick = () => execute(true);
  stage.querySelector('#reset').onclick = reset;
  return reset;
}

export function renderTool(stage, id) {
  return { http, sql, flow: visual }[id](stage);
}
