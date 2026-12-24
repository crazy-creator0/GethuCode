/** Page side of the Swift worker. The first run downloads about 70 MB, the first program with Foundation 22 MB more. */
import { makeWorkerClient, stoppedResults } from '../workerClient.js';
import { explainSwift, helpFor } from './explain.js';
import { RUNTIME } from './version.js';

const { post, warm } = makeWorkerClient({
  name: 'Swift', folder: 'swift-runtime/' + RUNTIME + '/', probe: 'files.json', override: '__WDM_SWIFT_BASE',
  start: () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
});
export const warmSwift = warm;

/** Runs an example. Resolves { out, err, code, warnings } or { tests } (js/engine/testGrader.js), { problem } when it doesn't compile, or { fail, msg, text }. */
export const runSwiftCode = (code, stdin, files) => post({ type: 'run', code, stdin, files }).then(r => {
  if (r.fail) return r;
  if (r.data.errors) return { errors: r.data.errors, problem: explainSwift(r.data.errors) };
  return { ...r.data, help: r.data.code ? helpFor(r.data.err || '') : '' };
});

/** Grades a swift-code exercise. Resolves { ok, results, compileError, engineError, error }. */
export const executeSwift = (code, tests) => post({ type: 'grade', code, tests }).then(r => (r.fail ? stoppedResults(r, tests) : r.data.errors ? { ok: false, results: [], compileError: explainSwift(r.data.errors) } : r.data));
