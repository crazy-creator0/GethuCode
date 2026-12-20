/**
 * Main-thread side of the TypeScript worker. tsCheck(code, tests) resolves to
 * { errors, tests, js } (see tscore.js). The compiler loads once, on first use.
 */
let worker = null;
let seq = 0;
const jobs = new Map();

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('./tsworker.js', import.meta.url), { type: 'module' });
    worker.onmessage = function (e) {
      const job = jobs.get(e.data.id);
      if (!job) return;
      jobs.delete(e.data.id);
      if (e.data.error) job.reject(new Error(e.data.error)); else job.resolve(e.data.result);
    };
    worker.onerror = function (e) {
      jobs.forEach(function (job) { job.reject(new Error('TypeScript checker failed to load' + (e && e.message ? ': ' + e.message : ''))); });
      jobs.clear();
      worker = null;
    };
  }
  return worker;
}

export function tsCheck(code, tests, timeoutMs, mode) {
  return new Promise(function (resolve, reject) {
    const id = ++seq;
    const timer = setTimeout(function () { jobs.delete(id); reject(new Error('TypeScript check timed out')); }, timeoutMs || 30000);
    jobs.set(id, { resolve: function (r) { clearTimeout(timer); resolve(r); }, reject: function (e) { clearTimeout(timer); reject(e); } });
    getWorker().postMessage({ id: id, code: code, tests: tests || [], mode: mode || 'check' });
  });
}

/** JSX/JavaScript to plain JavaScript (no type checking): resolves to { errors, js }. */
export function tsTranspile(code, timeoutMs) {
  return tsCheck(code, [], timeoutMs, 'transpile');
}
