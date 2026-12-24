/**
 * Page side of the Go worker. Go loads on first use (about 18 MB) and the browser keeps it.
 * A program that never ends is stopped with its worker.
 */
import { explainGo } from './explain.js';
import { GO_VERSION } from './version.js';

/** The files stand on the site itself. A local copy of the project without them takes the ones of the live site. */
const LIVE = 'https://crazy-creator0.github.io/GethuCode/go-runtime/' + GO_VERSION + '/';
const LOAD_MS = 240000, RUN_MS = 12000;
const MAX_JOBS = 60; // the browser gives the memory of old programs back only when their worker ends
const TOO_LONG = 'The program ran too long, so it was stopped. Check that every loop can end.';
let worker = null, seq = 0, count = 0, compiled = null, base = null;
const jobs = new Map();

async function findBase() {
  if (window.__WDM_GO_BASE) return window.__WDM_GO_BASE;
  if (base) return base;
  const here = new URL('go-runtime/' + GO_VERSION + '/', document.baseURI).href;
  // The dev server answers with its start page when a file is missing, so look at the type as well.
  const ok = await fetch(here + 'packages.json').then(r => r.ok && /json/.test(r.headers.get('content-type') || ''), () => false);
  return (base = ok ? here : LIVE);
}
function stop(answer) {
  if (worker) worker.terminate();
  worker = null;
  count = 0;
  jobs.forEach(j => { clearTimeout(j.timer); j.resolve({ ...answer, text: j.text, results: j.results, at: j.at }); });
  jobs.clear();
}
function arm(job, ms, fail) {
  clearTimeout(job.timer);
  job.timer = setTimeout(() => stop({ fail, msg: fail === 'timeout' ? TOO_LONG : 'Go took too long to download.' }), ms);
}
function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (data.compiled) { compiled = data.compiled; return; }
    const job = jobs.get(data.id);
    if (!job) return;
    if (data.ready) { arm(job, RUN_MS, 'timeout'); return; }
    if (data.text !== undefined) { job.text += data.text; return; }
    if (data.at !== undefined) { job.results = data.results; job.at = data.at; arm(job, RUN_MS, 'timeout'); return; }
    clearTimeout(job.timer);
    jobs.delete(data.id);
    if (++count >= MAX_JOBS) stop(); // jobs wait for each other, so nobody else is in there
    job.resolve(data);
  };
  worker.onerror = e => stop({ fail: 'engine', msg: (e && e.message) || 'The Go worker did not start.' });
  return worker;
}
let last = Promise.resolve();
/** One job after the other, so that a program without an end only stops itself. */
function post(msg) {
  const run = last.then(findBase).then(from => new Promise(resolve => {
    const id = ++seq, job = { resolve, text: '' };
    jobs.set(id, job);
    arm(job, LOAD_MS, 'engine');
    getWorker().postMessage({ ...msg, id, compiled, base: from });
  }));
  last = run;
  return run;
}

/** Start loading Go in the background, so the first ▶ Run is quick. */
export function warmGo() { if (!worker) post({ type: 'warm' }); }

/** Runs an example. Resolves { out, err, code } or { answers } (js/engine/go/core.js), { problem } for a compile error, or { fail, msg, text }. */
export const runGoCode = (code, stdin, files) => post({ type: 'run', code, stdin, files }).then(r => (r.fail ? r : r.data.errors ? { errors: r.data.errors, problem: explainGo(r.data.errors) } : r.data));

/** Grades a go-code exercise. Resolves { ok, results, compileError, engineError, error }. */
export function executeGo(code, tests) {
  return post({ type: 'grade', code, tests }).then(r => {
    if (r.fail === 'engine') return { ok: false, results: [], engineError: true, error: r.msg };
    if (r.fail) {
      // Everything before the endless check has its answer already.
      const results = tests.map((t, index) => ({ expected: t.expected ?? t.stdout ?? '', ...r.results?.[index], index }));
      results.forEach((x, i) => { if (i === (r.at ?? 0)) Object.assign(x, { pass: false, actual: r.msg }); else if (!x.pass && x.actual === undefined) x.actual = 'Not tested, because the program was stopped before.'; });
      return { ok: false, error: r.msg, results };
    }
    return r.data.errors ? { ok: false, results: [], compileError: explainGo(r.data.errors) } : r.data;
  });
}
