/** Page side of the Rust worker. The first run downloads about 42 MB. */
import { makeWorkerClient, stoppedResults } from '../workerClient.js';
import { explainRust } from './explain.js';
import { RUNTIME } from './version.js';

const { post, warm } = makeWorkerClient({
  name: 'Rust', folder: 'rust-runtime/' + RUNTIME + '/', probe: 'files.json', override: '__WDM_RUST_BASE',
  start: () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
});
export const warmRust = warm;

/** Runs an example. Resolves { out, err, code, warnings } or { tests } (js/engine/rust/core.js), { problem } when it doesn't compile, or { fail, msg, text }. */
export const runRustCode = (code, stdin, files) => post({ type: 'run', code, stdin, files }).then(r => (r.fail ? r : r.data.errors ? { errors: r.data.errors, problem: explainRust(r.data.errors) } : r.data));

/** Grades a rust-code exercise. Resolves { ok, results, compileError, engineError, error }. */
export const executeRust = (code, tests) => post({ type: 'grade', code, tests }).then(r => (r.fail ? stoppedResults(r, tests) : r.data.errors ? { ok: false, results: [], compileError: explainRust(r.data.errors) } : r.data));
