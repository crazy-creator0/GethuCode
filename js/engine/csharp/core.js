/**
 * Runs C# for the lesson examples and the exercises: .NET as WebAssembly with the real compiler in it (scripts/build_csharp_runtime.mjs).
 * No DOM here: js/engine/csharp/worker.js uses it in the browser, scripts/csharp_engine.mjs in Node.
 *
 * What differs from C# on a computer: there is one thread, so `new Thread`, `.Wait()` and `.Result` of an unfinished task don't work,
 * and the network exists only between the page and the program. ASP.NET Core is the real one, with a server that reads from the page.
 */
import { checksFile, hasTests, isWeb, needsLibraries, tryLines, usingsFile } from './harness.js';

export { needsLibraries, tryLines };
const MAX_OUTPUT = 200000;
const MAIN = 'Program.cs';

class Stopped extends Error {}

/** `tools`: { start(write): Promise<exports of the class Runner>, load(name): Promise<bytes>, files: { base, web } } */
export async function makeCsharp(tools) {
  let out = '', listen = null;
  const write = text => {
    out += text;
    listen?.(text);
    if (out.length > MAX_OUTPUT) throw new Stopped('It printed without an end.');
  };
  const { runner, base } = await tools.start(write);
  for (const bytes of base) runner.Add(bytes, false);
  let libraries = null;
  const loadLibraries = () => (libraries ??= Promise.all(tools.files.web.map(tools.load)).then(all => all.forEach(bytes => runner.Add(bytes, true))).catch(e => { libraries = null; throw e; }));

  async function build(sources) {
    const all = sources.map(s => s.text).join('\n');
    if (needsLibraries(all)) await loadLibraries();
    const built = JSON.parse(await runner.Compile(JSON.stringify([usingsFile(all), ...sources])));
    return { ...built, warnings: built.warnings.filter(w => w.file === MAIN) };
  }
  /**
   * The runtime ends for good when a program calls Environment.Exit or fills the stack. `dead` tells the caller to start a new one.
   * An answer has { code, error?, dead?, tooMuch? }, the output stands in `out`.
   */
  async function alive(work) {
    try { return await work(); } catch (e) {
      const text = String(e && (e.message + ' ' + e.stack) || e);
      if (/It printed without an end/.test(text)) return { code: 1, tooMuch: true };
      const exit = /exit(?:ed)? with (?:code|status) ?\(?(-?\d+)|ExitStatus|\bexit\((-?\d+)\)/i.exec(text);
      if (/stack ?overflow|call stack size/i.test(text + tools.lastErrors())) return { code: 134, dead: true, error: 'Stack overflow. A method calls itself without an end.' };
      if (exit || e?.status !== undefined) return { code: Number(e?.status ?? exit[1] ?? exit[2] ?? 1), dead: true };
      return { code: 134, dead: true, error: text.slice(0, 500) };
    }
  }
  const begin = async (files = {}) => { out = ''; await runner.Files(JSON.stringify(files)); };
  const startMain = (id, stdin = '', args = []) => alive(async () => JSON.parse(await runner.Start(id, args, stdin)));

  /** Sends requests to a web program that has started. Cookies come back with the next request, as in a browser. */
  async function sendAll(requests) {
    const answers = [], jar = new Map(), old = new Map();
    for (const r of requests) {
      const headers = { ...r.headers };
      if (headers.Cookie) headers.Cookie = headers.Cookie.replace(/\$(\w+)/g, (all, name) => old.get(name) || all);
      else if (jar.size) headers.Cookie = [...jar].map(([k, v]) => k + '=' + v).join('; ');
      const a = JSON.parse(await runner.Send(JSON.stringify({ ...r, headers })));
      for (const c of (a.headers['Set-Cookie'] || '').split(' | ')) { const m = /^([^=;]+)=([^;]*)/.exec(c); if (m) { if (/expires=Thu, 01 Jan 1970/i.test(c)) jar.delete(m[1]); else { jar.set(m[1], m[2]); old.set(m[1], m[2]); } } }
      answers.push(a);
    }
    return answers;
  }

  /**
   * Runs an example. Resolves { out, err, code, warnings }, with { answers } for `// try:` lines and { tests } for a file with [Fact] methods,
   * or { errors }.
   */
  async function run(source, stdin = '', files = {}, onWrite) {
    const built = await build([{ name: MAIN, text: source }]);
    if (built.errors.length) return { errors: built.errors };
    await begin(files);
    listen = onWrite;
    try {
      let result, answers, tests;
      if (hasTests(source)) result = await alive(async () => { tests = JSON.parse(await runner.Test(built.id)); return { code: tests.some(t => !t.ok) ? 1 : 0 }; });
      else if (isWeb(source)) {
        result = await alive(async () => {
          const ended = await runner.StartWeb(built.id, []);
          if (ended) return JSON.parse(ended);
          const requests = tryLines(source);
          answers = (await sendAll(requests)).map((a, i) => ({ ...a, request: requests[i] }));
          return { code: 0 };
        });
      } else if (built.starts) result = await startMain(built.id, stdin);
      else return { errors: [{ file: MAIN, line: 0, column: 0, id: 'CS5001', text: 'Program does not contain a static \'Main\' method suitable for an entry point' }] };
      return { out, err: result.error || '', code: result.code, warnings: built.warnings, answers, tests, tooMuch: result.tooMuch, dead: result.dead };
    } finally { listen = null; }
  }

  /**
   * Grades an exercise. A test case has one of these:
   *   run       a C# expression, `body` C# code with a `return`; `expected` is the text that Show() makes of it (harness.js)
   *   stdout    what the program prints, with `stdin` as input, `args` and `files` in its folder; `code` is the exit code (default 0)
   *   web       a list of [method, url, body?, headers?] for the web program; `expected` is a list of "status body", with `header: 'X-A'` of
   *             "status [value] body". `$session` in a header stands for the last value of the cookie session
   *   impl      code that the learner's [Fact] methods check; `fails: true` when they must find something wrong
   * `more` is C# code next to the learner's file (types and helpers of the checks).
   * `progress(results, i)` is called before every check. `from` and `before` go on after a check that ended the runtime (`dead`).
   */
  async function grade(source, cases, progress = () => {}, from = 0, before) {
    const results = before || cases.map(tc => ({ pass: false, expected: wanted(tc), actual: undefined }));
    const checks = cases.map((tc, i) => [tc, i]).filter(([tc]) => tc.run ?? tc.body);
    const more = cases.filter(tc => tc.more).map(tc => tc.more).join('\n');
    let built = null;
    for (let i = from; i < cases.length; i++) {
      const tc = cases[i];
      progress(results, i);
      let ended, actual;
      if (tc.impl !== undefined) {
        if (!hasTests(source)) { results[i].actual = 'There is no method with [Fact] or [Theory] yet.'; continue; }
        const own = await build([{ name: MAIN, text: source }, { name: 'Impl.cs', text: tc.impl }]);
        if (own.errors.length) return { ok: false, results: [], errors: own.errors };
        await begin();
        ended = await alive(async () => {
          const tests = JSON.parse(await runner.Test(own.id)), bad = tests.filter(t => !t.ok);
          actual = bad.length ? 'Your tests fail.' : 'Your tests pass.';
          return { code: 0, notes: bad.map(t => '✗ ' + t.name + '\n' + t.error).join('\n') };
        });
      } else {
        built ??= await build([{ name: MAIN, text: source }, { name: 'zz_checks.cs', text: checksFile(checks, more) }]);
        if (built.errors.length) return { ok: false, results: [], errors: built.errors };
        await begin(tc.files);
        if (tc.web) {
          ended = await alive(async () => {
            const stopped = await runner.StartWeb(built.id, []);
            if (stopped) { const s = JSON.parse(stopped); return { ...s, error: s.error || 'The program ended before it could answer. Is app.Run() missing?' }; }
            actual = (await sendAll(tc.web.map(([method, url, body, headers]) => ({ method, url, body: body === undefined || body === null ? '' : typeof body === 'string' ? body : JSON.stringify(body), headers })))).map(a => (a.status + (tc.header ? ' [' + (a.headers[tc.header] || '').replace(/=[0-9A-F]{32}\b/i, '=...') + ']' : '') + ' ' + a.out).trim()).join('\n');
            return { code: 0, notes: out.trim() };
          });
        } else if (tc.stdout !== undefined) {
          ended = built.starts ? await startMain(built.id, tc.stdin, tc.args) : { code: 1, error: 'There is no program to start: write statements outside of a class.' };
          const code = tc.code ?? 0;
          if (!ended.tooMuch) actual = tidy(out) + (ended.code !== code ? '\n(exit code ' + ended.code + ')' : '') + (ended.error && ended.code !== code ? '\n' + ended.error : '');
        } else {
          ended = await alive(async () => { await runner.Load(built.id); actual = await runner.Answer(i); return { code: 0, notes: out.trim() }; });
        }
      }
      results[i] = { ...results[i], actual: ended.tooMuch ? 'It printed without an end.' : (actual ?? ended.error ?? 'The program ended here with exit code ' + ended.code + '.'), notes: ended.notes || '' };
      results[i].pass = results[i].actual === results[i].expected;
      if (ended.dead) return { dead: true, results, next: i + 1 };
    }
    return finish(results);
  }
  return { run, grade, build, loadLibraries };
}

/** The answer when all checks are through, also when the last one ended the runtime. */
export const finish = results => ({ ok: results.every(r => r.pass), results: results.map((r, index) => ({ index, ...r })) });

const wanted = tc => tc.impl !== undefined ? (tc.fails ? 'Your tests fail.' : 'Your tests pass.') : tc.stdout !== undefined ? tidy(tc.stdout) : tc.web ? tc.expected.join('\n') : tc.expected;
const tidy = s => s.trim().split('\n').map(l => l.trimEnd()).join('\n');

/**
 * Starts dotnet.js. `get(name)` resolves the unpacked bytes of a file. Gives { runner, base } for makeCsharp.
 * The bytes of the start-up libraries are used twice: by the runtime and as references for the compiler.
 */
export async function startDotnet({ dotnet, get, files, write, printErr }) {
  const base = new Map();
  const { getAssemblyExports, setModuleImports } = await dotnet
    .withModuleConfig({ print: () => {}, printErr })
    .withResourceLoader((type, name) => {
      if (type === 'dotnetjs' || /\.js$/.test(name)) return undefined;
      return get(name).then(bytes => { if (files.base.includes(name)) base.set(name, bytes); return new Response(bytes, { headers: { 'Content-Type': name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' } }); });
    })
    .create();
  setModuleImports('page', { write });
  const { Runner } = await getAssemblyExports('runner.dll');
  return { runner: Runner, base: [...base.values()].filter((b, i) => [...base.keys()][i] !== 'runner.dll') };
}
