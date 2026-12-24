/** Page side of the Ruby worker. The first run downloads about 9 MB. */
import { makeWorkerClient, stoppedResults } from '../workerClient.js';
import { explainSyntax, helpFor, isSyntaxError } from './explain.js';
import { RUNTIME } from './version.js';

const { post, warm } = makeWorkerClient({
  name: 'Ruby', folder: 'ruby-runtime/' + RUNTIME + '/', probe: 'files.json', override: '__WDM_RUBY_BASE',
  start: () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
});
export const warmRuby = warm;

/** Runs an example. Resolves { out, err, code } with { answers } or { tests } (js/engine/ruby/core.js), { problem } for a file that Ruby can't read, or { fail, msg, text }. */
export const runRubyCode = (code, stdin, files) => post({ type: 'run', code, stdin, files }).then(r => {
  if (r.fail) return r;
  if (isSyntaxError(r.data.err)) return { problem: explainSyntax(r.data.err) };
  return { ...r.data, help: r.data.code ? helpFor(r.data.err || '') : '' };
});

/** Grades a ruby-code exercise. Resolves { ok, results, compileError, engineError, error }. */
export const executeRuby = (code, tests) => post({ type: 'grade', code, tests }).then(r => (r.fail ? stoppedResults(r, tests) : r.data.syntax ? { ok: false, results: [], compileError: isSyntaxError(r.data.syntax) ? explainSyntax(r.data.syntax) : { title: 'Ruby can\'t read this', line: 0, text: r.data.syntax.split('\n')[0], help: '', more: 0 } } : r.data));
