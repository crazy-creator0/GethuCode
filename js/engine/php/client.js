/**
 * Page side of the PHP worker. PHP loads on first use (about 5 MB) and stays loaded.
 * A program that never ends is stopped with its worker.
 */
export const PHP_BASE = 'https://cdn.jsdelivr.net/npm/';
const LOAD_MS = 120000, RUN_MS = 8000;
const MAX_STARTS = 25; // the browser gives the memory of old PHPs back only when their worker ends
let worker = null, seq = 0, starts = 0, compiled = null;
const jobs = new Map();

function stop(answer) {
  if (worker) worker.terminate();
  worker = null;
  starts = 0;
  jobs.forEach(j => { clearTimeout(j.timer); j.resolve(answer); });
  jobs.clear();
}
function arm(job, ms, fail) {
  clearTimeout(job.timer);
  job.timer = setTimeout(() => stop({ fail, msg: fail === 'timeout' ? 'The program ran too long, so it was stopped. Check that every loop can end.' : 'PHP took too long to download.' }), ms);
}
function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = e => {
    if (e.data.compiled) { compiled = e.data.compiled; return; }
    const job = jobs.get(e.data.id);
    if (!job) return;
    if (e.data.ready) { starts++; arm(job, RUN_MS, 'timeout'); return; }
    clearTimeout(job.timer);
    jobs.delete(e.data.id);
    if (starts >= MAX_STARTS) stop(); // jobs wait for each other, so nobody else is in there
    job.resolve(e.data);
  };
  worker.onerror = e => stop({ fail: 'engine', msg: (e && e.message) || 'The PHP worker did not start.' });
  return worker;
}
let last = Promise.resolve();
/** One job after the other, so that a program without an end only stops itself. */
function post(msg) {
  const run = last.then(() => new Promise(resolve => {
    const id = ++seq, job = { resolve };
    jobs.set(id, job);
    arm(job, LOAD_MS, 'engine');
    getWorker().postMessage({ ...msg, id, compiled, base: window.__WDM_PHP_BASE || PHP_BASE });
  }));
  last = run;
  return run;
}

/** Start loading PHP in the background, so the first ▶ Run is quick. */
export function warmPhp() { if (!worker) post({ type: 'warm' }); }

/** Runs an example. Resolves { out, err } or { answers } (js/engine/php/core.js), or { fail, msg }. */
export const runPhpCode = (code, stdin, files) => post({ type: 'run', code, stdin, files }).then(r => (r.fail ? r : r.data));

/** Grades a php-code exercise. Resolves { ok, results, error }. */
export function executePhp(code, tests) {
  return post({ type: 'grade', code, tests }).then(r => {
    if (r.fail === 'engine') return { ok: false, results: [], engineError: true, error: r.msg };
    if (r.fail) return { ok: false, error: r.msg, results: tests.map((t, index) => ({ index, pass: false, actual: r.msg, expected: t.expected ?? t.stdout })) };
    // The file itself is broken: one message says it, not the same one for each test.
    const broken = r.data.results.find(x => x.broken);
    return broken ? { ...r.data, error: broken.actual } : r.data;
  });
}
