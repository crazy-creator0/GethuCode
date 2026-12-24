/** Page side of the Go worker. The first run downloads about 18 MB. */
import { makeWorkerClient, stoppedResults } from '../workerClient.js';
import { explainGo } from './explain.js';
import { GO_VERSION } from './version.js';

const { post, warm } = makeWorkerClient({
  name: 'Go', folder: 'go-runtime/' + GO_VERSION + '/', probe: 'packages.json', override: '__WDM_GO_BASE',
  start: () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
});
export const warmGo = warm;

/** Runs an example. Resolves { out, err, code } or { answers } (js/engine/go/core.js), { problem } for a compile error, or { fail, msg, text }. */
export const runGoCode = (code, stdin, files) => post({ type: 'run', code, stdin, files }).then(r => (r.fail ? r : r.data.errors ? { errors: r.data.errors, problem: explainGo(r.data.errors) } : r.data));

/** Grades a go-code exercise. Resolves { ok, results, compileError, engineError, error }. */
export const executeGo = (code, tests) => post({ type: 'grade', code, tests }).then(r => (r.fail ? stoppedResults(r, tests) : r.data.errors ? { ok: false, results: [], compileError: explainGo(r.data.errors) } : r.data));
