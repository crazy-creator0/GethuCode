import { guides } from './visual-guide.js';
import { lessons, trace } from './visual-model.js';

const $ = (id) => document.getElementById(id);
const answers = {
  filter: 3,
  join: 'LEFT',
  nulls: 'IS NOT NULL',
  total: 2,
  count: 'COUNT(o.id)',
  distinct: 'DISTINCT',
  value: 1,
  case: 2,
  window: 'All orders',
  exists: 'NOT EXISTS',
};
const drafts = new Map();
let lesson, model, index, timer, active, worker, timeout;
const button = (label, action) => {
  const el = document.createElement('button');
  el.textContent = label;
  el.onclick = action;
  return el;
};

function table({ name, columns, rows }) {
  const el = document.createElement('table');
  el.createCaption().textContent = name + ' · ' + rows.length + (rows.length === 1 ? ' row' : ' rows');
  const head = el.createTHead().insertRow();
  columns.forEach((c) => {
    const th = document.createElement('th');
    th.textContent = c;
    head.append(th);
  });
  const body = el.createTBody();
  rows.forEach((row) => {
    const tr = body.insertRow();
    row.forEach((v) => {
      tr.insertCell().textContent = v ?? 'NULL';
    });
  });
  return el;
}

function draw() {
  const { links } = model.steps[index];
  const svg = $('flow');
  svg.innerHTML =
    '<defs><marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#148675"/></marker></defs>';
  const rect = svg.getBoundingClientRect();
  const source = [...$('before').querySelectorAll('tbody tr')];
  const target = [...$('after').querySelectorAll('tbody tr')];
  const mobile = matchMedia('(max-width:760px)').matches;
  const selected = active && (active.side ? target : source)[active.i];
  const connected = new Set();
  links.forEach((from, j) =>
    from.forEach((i) => {
      const a = source[i].getBoundingClientRect();
      const b = target[j].getBoundingClientRect();
      const x = a.right - rect.left + 1,
        y = a.top + a.height / 2 - rect.top;
      const u = b.left - rect.left - 2,
        v = b.top + b.height / 2 - rect.top;
      const mid = (x + u) / 2;
      const bridge = $('before').getBoundingClientRect().bottom - rect.top + 12 + j * 12;
      const lane = 9 + i * 4;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const route = mobile
        ? ' H' + (x + lane) + ' V' + bridge + ' H' + (u - 10 - j * 6) + ' V' + v + ' H' + u
        : ' C' + mid + ' ' + y + ' ' + mid + ' ' + v + ' ' + u + ' ' + v;
      path.setAttribute('d', 'M' + x + ' ' + y + route);
      path.setAttribute('pathLength', '1');
      path.setAttribute('marker-end', 'url(#arrow)');
      if (selected) {
        const hit = selected === source[i] || selected === target[j];
        path.classList.add(hit ? 'bright' : 'dim');
        if (hit) connected.add(selected === source[i] ? target[j] : source[i]);
      }
      svg.append(path);
    }),
  );
  [source, target].forEach((rows, side) =>
    rows.forEach((row, i) => {
      row.tabIndex = 0;
      row.classList.toggle('lost', !side && !links.some((list) => list.includes(i)));
      row.classList.toggle('selected', row === selected);
      row.classList.toggle('connected', connected.has(row));
      row.onclick = () => {
        pause();
        active = selected === row ? null : { side, i };
        draw();
      };
      row.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          row.click();
        }
      };
    }),
  );
  const label = (row) =>
    row.closest('table').caption.textContent.split(' · ')[0] +
    ' [' +
    [...row.cells].map((cell) => cell.textContent).join(', ') +
    ']';
  $('clearRow').disabled = !selected;
  $('description').textContent = selected
    ? label(selected) +
      (connected.size ? (active.side ? ' ← ' : ' → ') + [...connected].map(label).join(' / ') : ' → No output row')
    : source.length + ' input rows → ' + target.length + ' output rows · Select any row to trace it.';
}

function pause() {
  clearInterval(timer);
  timer = null;
  $('play').textContent = '▶ Play';
}

function show(n) {
  index = n;
  active = null;
  const step = model.steps[n];
  $('progress').textContent = 'STEP ' + (n + 1) + ' / ' + model.steps.length + ' · ' + step.key.toUpperCase();
  $('note').textContent = step.note;
  $('traceRow').disabled = !step.output.rows.length;
  $('before').replaceChildren(...step.inputs.map(table));
  $('after').replaceChildren(table(step.output));
  $('lines').replaceChildren(
    ...Object.entries(model.clauses).map(([key, text]) => {
      const line = document.createElement('div');
      line.textContent = text;
      if (key === (step.key === 'distinct' ? 'select' : step.key)) line.className = 'active';
      return line;
    }),
  );
  [...$('steps').children].forEach((el, k) => {
    el.className = k === n ? '' : 'secondary';
    el.setAttribute('aria-current', k === n ? 'step' : 'false');
  });
  $('back').disabled = n === 0;
  $('next').textContent = n === model.steps.length - 1 ? 'Try it ↓' : 'Next →';
  if (n === model.steps.length - 1) pause();
  draw();
}

function guided(reset) {
  pause();
  const previous = model?.steps[index]?.key;
  model = trace(lesson[0], lesson[4][$('option').selectedIndex]);
  $('copy').textContent = 'Copy SQL';
  $('steps').replaceChildren(
    ...model.steps.map((step, i) =>
      button(step.key.toUpperCase(), () => {
        pause();
        show(i);
      }),
    ),
  );
  show(
    reset
      ? 0
      : Math.max(
          0,
          model.steps.findIndex((s) => s.key === previous),
        ),
  );
}

function choose() {
  if (lesson) drafts.set(lesson[0], $('sql').value);
  const i = $('lesson').selectedIndex;
  lesson = lessons[i];
  history.replaceState(null, '', '#' + lesson[0]);
  $('parameter').textContent = lesson[3];
  $('option').replaceChildren(...lesson[4].map((v) => new Option(v, v)));
  $('question').textContent = lesson[2];
  $('task').textContent = lesson[5];
  $('transfer').open = false;
  ['rule', 'experiment', 'transferQuestion', 'transferAnswer'].forEach((name, part) => {
    $(name).textContent = guides[lesson[0]][part];
  });
  $('answer').textContent = trace(lesson[0], answers[lesson[0]]).sql;
  $('answer').parentElement.open = false;
  $('sql').value = drafts.get(lesson[0]) || '';
  $('more').textContent = i === lessons.length - 1 ? 'First lesson ↺' : 'Next lesson →';
  if ($('run').disabled) cancel();
  $('result').replaceChildren();
  $('status').textContent = help;
  guided(true);
}

$('traceRow').onclick = () => {
  pause();
  const next = active?.side ? active.i + 1 : 0;
  active = { side: 1, i: next % model.steps[index].output.rows.length };
  draw();
};
$('clearRow').onclick = () => {
  active = null;
  draw();
};
$('back').onclick = () => {
  pause();
  show(index - 1);
};
$('next').onclick = () => {
  pause();
  if (index + 1 < model.steps.length) show(index + 1);
  else $('sql').focus();
};
$('play').onclick = () => {
  if (timer) return pause();
  if (index === model.steps.length - 1) show(0);
  $('play').textContent = 'Ⅱ Pause';
  timer = setInterval(() => show(index + 1), 4200);
};
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(model.sql);
    $('copy').textContent = 'Copied';
  } catch {
    $('copy').textContent = 'Select text to copy';
  }
};
$('more').onclick = () => {
  $('lesson').selectedIndex = ($('lesson').selectedIndex + 1) % lessons.length;
  choose();
  $('lesson').focus();
  window.scrollTo(0, 0);
};
$('option').onchange = () => guided(false);
$('lesson').onchange = choose;
lessons.forEach(([id, name], i) => $('lesson').add(new Option(i + 1 + ' · ' + name, id)));
$('lesson').selectedIndex = Math.max(
  0,
  lessons.findIndex((l) => '#' + l[0] === location.hash),
);
$('schema').replaceChildren(...trace('join', 'LEFT').steps[0].inputs.map(table));
const help = $('status').textContent;
function cancel() {
  clearTimeout(timeout);
  worker?.terminate();
  worker = null;
  $('run').disabled = $('check').disabled = false;
  $('result').replaceChildren();
  $('status').textContent = help;
}

function execute(grade) {
  const sql = $('sql').value.trim();
  if (!sql) {
    $('status').textContent = 'Write a query first or load the guided SQL.';
    return;
  }
  $('result').replaceChildren();
  $('run').disabled = $('check').disabled = true;
  $('status').textContent = 'Running in SQLite…';
  worker ??= new Worker('./sqlite.js');
  const fail = () => {
    cancel();
    $('status').textContent = 'SQLite unavailable or timed out. Check your connection and try again.';
  };
  timeout = setTimeout(fail, 60000);
  worker.onerror = fail;
  worker.onmessage = ({ data }) => {
    clearTimeout(timeout);
    $('run').disabled = $('check').disabled = false;
    if (data.error) {
      $('status').textContent = data.error;
      return;
    }
    $('status').textContent = grade
      ? data.correct
        ? 'Passed on all four datasets.'
        : 'Try again. Dataset ' + data.sample + ' differs. Compare the input, your rows and the target below.'
      : 'SQLite result · Guided arrows remain unchanged.';
    if (data.sample) {
      $('result').replaceChildren(
        table({ name: 'Orders for this check', columns: ['id', 'product_id', 'qty'], rows: data.orders }),
        table({ ...data, name: 'Your result', rows: data.rows.slice(0, 100) }),
        table({ name: 'Expected result', columns: data.headers, rows: data.expected }),
      );
      return;
    }
    $('result').replaceChildren(
      table({ ...data, name: data.rows.length > 100 ? 'First 100 rows' : 'Result', rows: data.rows.slice(0, 100) }),
    );
  };
  worker.postMessage({ sql, visual: true, reference: grade ? $('answer').textContent : '' });
}
$('sql').oninput = () => {
  if ($('run').disabled) cancel();
  $('result').replaceChildren();
  $('status').textContent = 'Query edited. Run again to see the result.';
};
$('load').onclick = () => {
  const editor = $('sql');
  if (editor.value.trim() && editor.value !== model.sql && !confirm('Replace your current query with the guided SQL?'))
    return;
  editor.value = model.sql;
  editor.oninput();
  editor.focus();
};
$('run').onclick = () => execute(false);
$('check').onclick = () => execute(true);
choose();
new ResizeObserver(draw).observe($('diagram'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
