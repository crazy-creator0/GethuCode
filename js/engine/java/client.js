/**
 * Page side of the Java worker. Java loads on first use (about 4 MB) and stays loaded.
 * A program that never ends is stopped by the guard in GC.java; if even that fails, the worker is replaced.
 */
import { explain } from './explain.js';

export const JAVA_BASE = 'https://cdn.jsdelivr.net/npm/@live-codes/java-wasm@0.1.0/dist/teavm/';
const LOAD_MS = 120000, RUN_MS = 45000;
let worker = null, seq = 0;
const jobs = new Map();

function stop(msg) {
  if (worker) worker.terminate();
  worker = null;
  jobs.forEach(function (j) { clearTimeout(j.timer); j.resolve(msg); });
  jobs.clear();
}

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = function (e) {
      const j = jobs.get(e.data.id);
      if (!j) return;
      // A failed dynamic import can stay cached in this worker. Retry in a fresh one.
      if (e.data.fail === 'engine') { stop(e.data); return; }
      if (e.data.ready) { arm(j, RUN_MS, 'timeout'); return; }
      clearTimeout(j.timer);
      jobs.delete(e.data.id);
      j.resolve(e.data);
    };
    worker.onerror = function (e) { stop({ fail: 'engine', msg: e && e.message || 'the Java worker did not start' }); };
  }
  return worker;
}
function arm(j, ms, fail) {
  clearTimeout(j.timer);
  j.timer = setTimeout(function () { stop({ fail, msg: fail === 'timeout' ? 'The program ran too long.' : 'Java took too long to download.' }); }, ms);
}
function post(msg) {
  return new Promise(function (resolve) {
    const id = ++seq, job = { resolve };
    jobs.set(id, job);
    arm(job, LOAD_MS, 'engine');
    getWorker().postMessage({ ...msg, id, base: window.__WDM_JAVA_BASE || JAVA_BASE });
  });
}

/** Start loading Java in the background, so the first ▶ Run is quick. */
export function warmJava() { if (!worker) post({ type: 'warm' }); }

/** Run code step by step. Resolves { steps, output, error } like tracePython. */
export function runJava(code, stdin) {
  return post({ type: 'trace', code, stdin: stdin || '' }).then(function (r) {
    if (r.fail) return { steps: [], output: '', error: { type: r.fail === 'timeout' ? 'Timeout' : 'EngineError', msg: r.msg, line: 0 } };
    const d = r.data;
    if (d.errors) { const x = explain(d.errors, code); return { steps: [], output: '', error: { type: x.title, msg: x.text, line: x.line, help: x.help, more: x.more } }; }
    return d;
  });
}

/** Grade an exercise. Resolves { ok, results, compileError, engineError, error }. */
export function executeJava(code, tests) {
  return post({ type: 'grade', code, tests }).then(function (r) {
    if (r.fail === 'engine') return { ok: false, results: [], engineError: true, error: r.msg };
    if (r.fail) return { ok: false, error: r.msg, results: tests.map(function (t, i) { return { index: i, pass: false, actual: r.msg, expected: '', hint: 'The program ran too long, so it was stopped. Check that every loop can end.' }; }) };
    const d = r.data;
    if (d.errors.length) return { ok: false, results: [], compileError: explain(d.errors, code) };
    const results = d.results.map(function (x) { return x.pass ? x : { ...x, hint: hintFor(x, tests[x.index]) }; });
    return { ok: results.every(function (x) { return x.pass; }), results };
  });
}

/** One line on why a test failed: what ran, what was wanted, what came. */
export function hintFor(r, t) {
  const show = function (s) { return s === '' ? '(nothing)' : s; };
  const what = t.call !== undefined ? t.call + ' ' : t.stdin ? 'With input ' + t.stdin.trim().split('\n').join(' ⏎ ') + ' it ' : '';
  const wanted = t.stdout !== undefined ? 'should print:\n' + show(r.expected) + '\n' : 'should give ' + r.expected + '. ';
  const start = what ? what + wanted : 'It ' + wanted;
  if (r.error) return start + 'It stopped with ' + r.error.type + (r.error.line ? ' on line ' + r.error.line : '') + (r.error.msg ? ': ' + r.error.msg : '');
  if (t.stdout !== undefined) return start + 'Yours printed:\n' + show(r.actual);
  if (r.actual === 'nothing') return start + 'It gave nothing.';
  return start + 'Yours gave ' + r.actual + (r.actual === 'null' && r.printed ? '. Return the value, do not only print it.' : '');
}
