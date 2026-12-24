/** Page side of the Kotlin worker. The first run downloads about 32 MB. */
import { makeWorkerClient, stoppedResults } from '../workerClient.js';
import { explainKotlin, helpFor } from './explain.js';
import { RUNTIME } from './version.js';

const { post, warm } = makeWorkerClient({
  name: 'Kotlin', folder: 'kotlin-runtime/' + RUNTIME + '/', probe: 'files.json', override: '__WDM_KOTLIN_BASE', maxJobs: 30,
  start: () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
});
export const warmKotlin = warm;

/** Runs an example. Resolves { out, err, code, warnings } or { tests } (js/engine/kotlin/core.js), { problem } when it doesn't compile, or { fail, msg, text }. */
export const runKotlinCode = (code, stdin, files) => post({ type: 'run', code, stdin, files }).then(r => {
  if (r.fail) return r;
  if (r.data.errors) return { errors: r.data.errors, problem: explainKotlin(r.data.errors) };
  return { ...r.data, help: r.data.code ? helpFor(r.data.err || '') : '' };
});

/** Grades a kotlin-code exercise. Resolves { ok, results, compileError, engineError, error }. */
export const executeKotlin = (code, tests) => post({ type: 'grade', code, tests }).then(r => (r.fail ? stoppedResults(r, tests) : r.data.errors ? { ok: false, results: [], compileError: explainKotlin(r.data.errors) } : r.data));
