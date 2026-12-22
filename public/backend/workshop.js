import { renderTool } from './tools.js';

const stage = document.querySelector('#stage');
const menu = document.querySelector('#menu');
const directory = document.querySelector('#directory');
const mobile = matchMedia('(max-width:820px)');
const projects = ['orders', 'socket', 'jobs', 'health', 'shelf'];
const chapters = ['13b', '17', '18', '19', '20', '21', '22', '23', '24'];
const order = [...projects, ...chapters];
let catalog;
let cleanup;

function escapeText(text) {
  const span = document.createElement('span');
  span.textContent = text;
  return span.innerHTML;
}

function code(label, text) {
  return `<div class="code"><div class="codebar">${label}<button class="copy">Copy</button></div><pre>${escapeText(text)}</pre></div>`;
}

stage.addEventListener('click', async (event) => {
  const button = event.target.closest('.copy');
  if (!button) return;
  const pre = button.closest('.code').querySelector('pre');
  try {
    await navigator.clipboard.writeText(pre.textContent);
    button.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(pre);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    button.textContent = 'Selected · copy manually';
  }
  setTimeout(() => {
    button.textContent = 'Copy';
  }, 2000);
});

function setup(id, kit) {
  const install = kit.install ? '\npython -m pip install -r requirements.txt' : '';
  return `<h2>Set up your folder</h2>
    <p>Download and extract the ZIP into a new folder. Open that folder in your editor. Start a terminal beside <code>check.py</code>.</p>
    <a class="btn" download href="./${id}.zip">↓ Download starter ZIP</a>
    <h3>Prepare Python 3.12</h3>
    <p>Choose your terminal. Run these commands once per folder. The prompt should show <code>(.venv)</code>.</p>
    <label for="platform">Terminal</label>
    <select id="platform"><option>Windows · Command Prompt</option><option>macOS or Linux</option><option>Windows · PowerShell</option></select>
    <div id="commands">${code('Command Prompt', `py -3.12 -m venv .venv\n.venv\\Scripts\\activate.bat${install}`)}</div>
    <p class="muted">${kit.install ? 'The requirements file lists the packages for this project. Internet access is needed for installation.' : 'This kit uses only the Python standard library.'}</p>
    <p>Run <code>python check.py 1</code> before you start. The starter should fail. Click Next to see what to build, compare your result, and reveal the code if you get stuck. Use fictional data. All checks run on your computer.</p>`;
}

function bindSetup(kit) {
  const select = document.querySelector('#platform');
  const commands = [
    'py -3.12 -m venv .venv\n.venv\\Scripts\\activate.bat',
    'python3.12 -m venv .venv\nsource .venv/bin/activate',
    'py -3.12 -m venv .venv\n.\\.venv\\Scripts\\Activate.ps1',
  ];
  select.onchange = () => {
    const install = kit.install ? '\npython -m pip install -r requirements.txt' : '';
    document.querySelector('#commands').innerHTML = code(select.value, commands[select.selectedIndex] + install);
  };
  if (!navigator.userAgent.includes('Windows')) select.selectedIndex = 1;
  select.onchange();
}

function checkpoint(step, n) {
  return `<p class="kicker">Step ${n} · ${step.file}</p>
    <h2>${escapeText(step.title)}</h2>
    <p><b>${step.action} <code>${step.file}</code>.</b> ${escapeText(step.brief)}</p>
    ${step.file.startsWith('task_') ? code('Function to implement', `${step.code.split('\n')[0]}\n    pass`) : ''}
    <h3>Expected behavior</h3>
    <pre class="result">${escapeText(step.sample)}</pre>
    <h3>Check your work</h3>
    ${code('Terminal', `python check.py ${n}`)}
    <p>Look for <code>PASS ${n} - ${escapeText(step.title)}</code>. If you see FAIL, compare the error with the expected behavior and try again.</p>
    <details class="reveal"><summary>Show reference code</summary>
      <p>Compare your approach with this working version. ${step.action} <code>${step.file}</code>.</p>
      ${code(step.file, step.code)}
    </details>`;
}

function finish(kit) {
  return `<h2>Check the whole kit</h2>
    ${code('Terminal', 'python check.py')}
    <p>Expect ${kit.steps.length} PASS lines. If a checkpoint fails, return to its number above. Your results stay on your computer.</p>
    ${
      kit.run
        ? `<h3>Run the finished project</h3>${code('Terminal', kit.run)}<p>${escapeText(kit.tryIt)}</p>${
            kit.run.includes('8000')
              ? '<p>Stop the local server with <code>Ctrl+C</code> before starting the next project.</p>'
              : ''
          }`
        : ''
    }
    <p class="hint">Try one more variation. Add an edge case in <code>checks.json</code> or write a separate test, predict the result and run it.</p>`;
}

function link(id, n, text, cls, active = false) {
  return `<a class="${cls}" href="#${id}/${n}" ${active ? 'aria-current="step"' : ''}>${text}</a>`;
}

function renderLab(id, requested) {
  const kit = catalog[id];
  const end = kit.steps.length + 1;
  const n = Number.isInteger(requested) && requested >= 0 && requested <= end ? requested : 0;
  const nextId = order[order.indexOf(id) + 1];
  const labels = ['Setup', ...kit.steps.map((_, i) => i + 1), 'Finish'];
  const next =
    n < end
      ? link(id, n + 1, n === 0 ? 'Start step 1 →' : n === end - 1 ? 'Next · Finish →' : 'Next step →', 'btn')
      : nextId
        ? link(nextId, 0, `Next · ${catalog[nextId].title} →`, 'btn')
        : '<a class="btn" href="#flow">Visual guides →</a>';
  stage.innerHTML = `<p class="kicker">${kit.run ? 'Local project' : `Chapter ${id.toUpperCase()}`} · ${kit.steps.length} steps</p>
    <h1>${kit.title}</h1><p class="muted">${kit.focus}</p>
    <div class="track" aria-label="Checkpoints">${labels.map((label, i) => link(id, i, label, 'pill', i === n)).join('')}
      ${n < end ? link(id, n + 1, 'Next →', 'btn forward') : ''}</div>
    <section class="card">
      ${n === 0 ? setup(id, kit) : n === end ? finish(kit) : checkpoint(kit.steps[n - 1], n)}
      <div class="buttons">${n ? link(id, n - 1, '← Back', 'btn secondary') : '<small>Local practice · ungraded on the site</small>'}
        ${n ? `<a download href="./${id}.zip">Starter ZIP</a>` : ''}${next}</div>
    </section>`;
  if (!n) bindSetup(kit);
  document.querySelector('#learn').href = `#${id}/${n}`;
}

function render() {
  cleanup?.();
  const [key, index] = location.hash.slice(1).split('/');
  const tool = ['sql', 'http', 'flow'].includes(key);
  const id = order.includes(key) || tool ? key : 'orders';
  directory.open = !mobile.matches;
  for (const a of document.querySelectorAll('nav a, #menu a')) {
    const active = a.id === 'learn' ? !tool : a.hash === `#${id}`;
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (tool) cleanup = renderTool(stage, id);
  else {
    cleanup = null;
    renderLab(id, Number(index));
  }
  document.title = `${stage.querySelector('h1').textContent} · GethuCode`;
  stage.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

async function start() {
  const response = await fetch('./catalog.json');
  if (!response.ok) throw Error('Catalog unavailable');
  catalog = await response.json();
  const list = (ids) =>
    ids
      .map(
        (id, i) =>
          `<a href="#${id}"><b>${catalog[id].run ? `P${i + 1}` : id.toUpperCase()}</b>${catalog[id].title}<small>${catalog[id].steps.length}</small></a>`,
      )
      .join('');
  menu.innerHTML = `<h3>5 local projects</h3>${list(projects)}<h3>64 practice tasks</h3>${list(chapters)}`;
  window.addEventListener('hashchange', render);
  mobile.addEventListener('change', () => {
    directory.open = !mobile.matches;
  });
  render();
}

start().catch(() => {
  stage.textContent = 'Could not load the workshop. Check your connection and reload the page.';
});
