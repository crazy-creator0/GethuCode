/** Page side of the C# worker. The first run downloads about 11 MB, web servers and tests 5 MB more. */
import { makeWorkerClient, stoppedResults } from '../workerClient.js';
import { finish } from './core.js';
import { explainCsharp } from './explain.js';
import { RUNTIME } from './version.js';

const { post, warm } = makeWorkerClient({
  name: 'C#', folder: 'csharp-runtime/' + RUNTIME + '/', probe: 'files.json', override: '__WDM_CSHARP_BASE',
  start: () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
});
export const warmCsharp = warm;

/** Runs an example. Resolves what run() in js/engine/csharp/core.js gives, { problem } for a compile error, or { fail, msg, text }. */
export const runCsharpCode = (code, stdin, files) => post({ type: 'run', code, stdin, files }).then(r => (r.fail ? r : r.data.errors ? { errors: r.data.errors, problem: explainCsharp(r.data.errors) } : r.data));

/** Grades a csharp-code exercise. Resolves { ok, results, compileError, engineError, error }. */
export async function executeCsharp(code, tests) {
  let r = await post({ type: 'grade', code, tests });
  // A full stack or Environment.Exit ends .NET. The checks go on in a new worker.
  while (r.data?.dead) r = r.data.next < tests.length ? await post({ type: 'grade', code, tests, from: r.data.next, before: r.data.results }) : { data: finish(r.data.results) };
  return r.fail ? stoppedResults(r, tests) : r.data.errors ? { ok: false, results: [], compileError: explainCsharp(r.data.errors) } : r.data;
}
