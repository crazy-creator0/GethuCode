/**
 * Page side of a language that runs in a worker (Go, C#, Ruby, Kotlin, Swift, Rust). The language loads on first use and the browser keeps its files.
 * A program that never ends is stopped with its worker. Jobs wait for each other, so only the endless one is stopped.
 *
 * What the worker sends back for a job `id`: `ready` when everything is loaded (now the clock starts), `text` for printed text,
 * `results` + `at` before every check, `data` or `fail` + `msg` at the end. `keep` without a job is handed to the next worker.
 */
const LOAD_MS = 240000, RUN_MS = 12000;
const MAX_JOBS = 60; // `maxJobs`: the browser gives the memory of old programs back only when their worker ends
const TOO_LONG = 'The program ran too long, so it was stopped. Check that every loop can end.';

/** `folder` is the place of the files on the site, `probe` a JSON file in it. A local copy of the project without them takes the ones of the live site. */
export function makeWorkerClient({ name, folder, probe, start, override, maxJobs = MAX_JOBS }) {
  let worker = null, seq = 0, count = 0, keep = null, base = null, last = Promise.resolve();
  const jobs = new Map();

  async function findBase() {
    if (window[override]) return window[override];
    if (base) return base;
    const here = new URL(folder, document.baseURI).href;
    // The dev server answers with its start page when a file is missing, so look at the type as well.
    const ok = await fetch(here + probe).then(r => r.ok && /json/.test(r.headers.get('content-type') || ''), () => false);
    return (base = ok ? here : 'https://crazy-creator0.github.io/GethuCode/' + folder);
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
    job.timer = setTimeout(() => stop({ fail, msg: fail === 'timeout' ? TOO_LONG : name + ' took too long to download.' }), ms);
  }
  function getWorker() {
    if (worker) return worker;
    worker = start();
    worker.onmessage = ({ data }) => {
      if (data.keep) { keep = data.keep; return; }
      const job = jobs.get(data.id);
      if (!job) return;
      if (data.ready) { arm(job, RUN_MS, 'timeout'); return; }
      if (data.text !== undefined) { job.text += data.text; return; }
      if (data.at !== undefined) { job.results = data.results; job.at = data.at; arm(job, RUN_MS, 'timeout'); return; }
      clearTimeout(job.timer);
      jobs.delete(data.id);
      if (++count >= maxJobs || data.data?.dead) stop(); // nobody else is in there
      job.resolve(data);
    };
    worker.onerror = e => stop({ fail: 'engine', msg: (e && e.message) || 'The ' + name + ' worker did not start.' });
    return worker;
  }
  function post(msg) {
    const run = last.then(findBase).then(from => new Promise(resolve => {
      const id = ++seq, job = { resolve, text: '' };
      jobs.set(id, job);
      arm(job, LOAD_MS, 'engine');
      getWorker().postMessage({ ...msg, id, keep, base: from });
    }));
    last = run;
    return run;
  }
  return {
    post,
    /** Start loading in the background, so the first ▶ Run is quick. */
    warm() { if (!worker) post({ type: 'warm' }); }
  };
}

/** The answer of a grading job that was stopped. Everything before the endless check has its result already. */
export function stoppedResults(r, tests) {
  if (r.fail === 'engine') return { ok: false, results: [], engineError: true, error: r.msg };
  const results = tests.map((t, index) => ({ expected: t.expected ?? t.stdout ?? '', ...r.results?.[index], index }));
  results.forEach((x, i) => { if (i === (r.at ?? 0)) Object.assign(x, { pass: false, actual: r.msg }); else if (!x.pass && x.actual === undefined) x.actual = 'Not tested, because the program was stopped before.'; });
  return { ok: false, error: r.msg, results };
}

/** Bytes of a .gz file. Some servers unpack such files on the way, then they don't start like a gzip file. */
export async function unzip(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Download failed (' + r.status + ')');
  const bytes = new Uint8Array(await r.arrayBuffer());
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes;
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
