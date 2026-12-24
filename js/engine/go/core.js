/**
 * Runs Go for the lesson examples and the exercises: the real Go compiler and linker, built as WebAssembly by
 * scripts/build_go_runtime.mjs. No DOM here: js/engine/go/worker.js uses it in the browser, scripts/go_engine.mjs in Node.
 *
 * A job is: compile the learner's file (and a second file that asks questions about it), link it, run it.
 * What differs from Go on a computer: one processor core, no -race, and the network exists only inside of the program.
 */
import { memfs, TooMuchOutput } from './memfs.js';
import { ASK, checksFile, requestsFile, testMainFile, tryLines, wholeFile } from './harness.js';

export { tryLines };
const WORK = '/work';
/**
 * Without syscall/js, Go in WebAssembly can't notice that all goroutines are asleep. fmt and os bring it, a file with println only doesn't.
 */
const WAKE = 'package main\n\nimport _ "syscall/js"\n';
const enc = new TextEncoder();
const text = bytes => new TextDecoder().decode(bytes);

/** The packages that a file imports. */
export function importsOf(source) {
  const code = source.replace(/`[^`]*`|\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, m => (/^`[\w./]+`$/.test(m) ? m : ''));
  const found = [];
  for (const m of code.matchAll(/^import\s*(?:\(([\s\S]*?)^\s*\)|(.*))/gm)) for (const p of (m[1] ?? m[2]).matchAll(/["`]([^"`]+)["`]/g)) found.push(p[1]);
  return found;
}

/** `tools`: { Go, compile, link, imports: {package: [packages]}, load(package) } */
export function makeGo(tools) {
  const saved = new Map();
  const load = name => {
    if (!saved.has(name)) { const p = tools.load(name); p.catch(() => saved.delete(name)); saved.set(name, p); }
    return saved.get(name);
  };
  const withDeps = names => {
    const all = new Set();
    const add = n => { if (!all.has(n) && tools.imports[n]) { all.add(n); tools.imports[n].forEach(add); } };
    ['runtime', ...names].forEach(add);
    return [...all];
  };

  /** One start of a WebAssembly program made with Go. Resolves { code, out, err, read, tooMuch }. */
  async function start(module, argv, files, { stdin, onWrite, cwd = WORK } = {}) {
    const out = ['', '', ''], decoders = [null, new TextDecoder(), new TextDecoder()];
    const disk = memfs(files, { stdin, cwd, onWrite(fd, bytes) { const s = decoders[fd].decode(bytes, { stream: true }); out[fd] += s; onWrite?.(fd, s); } });
    globalThis.fs = disk.fs;
    globalThis.process = { ...globalThis.process, pid: 1, ppid: 1, umask: () => 0o22, getuid: () => 1000, getgid: () => 1000, geteuid: () => 1000, getegid: () => 1000, getgroups: () => [], cwd: disk.cwd, chdir: disk.chdir };
    globalThis.path = { resolve: (...parts) => parts.join('/') };
    const go = new tools.Go();
    go.argv = argv;
    go.env = { GOOS: 'js', GOARCH: 'wasm', GOROOT: '/go', HOME: WORK, TMPDIR: '/tmp', PWD: cwd };
    let code = 0, woken = false, stop;
    const broken = new Promise((resolve, reject) => { stop = reject; });
    broken.catch(() => {});
    go.exit = c => { code = c; };
    // Nothing left to wait for, but the program has not ended: all goroutines are asleep. Go says so when it is woken without an event.
    const resume = go._resume;
    const settle = () => {
      if (go.exited || go._scheduledTimeouts.size || woken) return;
      woken = true;
      go._pendingEvent = { id: 0 };
      try { resume.call(go); } catch (e) { stop(e); }
    };
    go._resume = function () { resume.call(go); queueMicrotask(settle); };
    const timeout = globalThis.setTimeout;
    try {
      const instance = await WebAssembly.instantiate(module, go.importObject);
      // An error inside of a timer would be lost otherwise.
      globalThis.setTimeout = (work, ms) => timeout(() => { try { work(); } catch (e) { stop(e); } }, ms);
      const run = go.run(instance);
      queueMicrotask(settle);
      await Promise.race([run, broken]);
    } catch (e) {
      woken = true;
      go._scheduledTimeouts.forEach(clearTimeout);
      if (e instanceof TooMuchOutput) return { code: 2, out: out[1], err: out[2], read: disk.read, tooMuch: true };
      // The WebAssembly stack is smaller than the one of a real Go program.
      if (e instanceof RangeError || /unreachable|call stack/i.test(e.message)) return { code: 2, out: out[1], err: out[2] || 'fatal error: stack overflow', read: disk.read };
      throw e;
    } finally { globalThis.setTimeout = timeout; }
    go._scheduledTimeouts.forEach(clearTimeout);
    return { code, out: out[1], err: out[2], read: disk.read };
  }

  /** Compiles files ({ 'main.go': source }) to a program. Resolves { module } or { errors }. */
  async function build(sources) {
    const direct = [...new Set(Object.values(sources).flatMap(importsOf))];
    const needed = withDeps(direct);
    const files = new Map();
    let config = '';
    await Promise.all(needed.map(async name => files.set('/pkg/' + name + '.a', await load(name))));
    for (const name of needed) config += 'packagefile ' + name + '=/pkg/' + name + '.a\n';
    files.set('/importcfg', enc.encode(config));
    const linkFiles = new Map(files);
    for (const [name, source] of Object.entries(sources)) files.set(WORK + '/' + name, enc.encode(source));
    const compiled = await start(tools.compile, ['compile', '-o', '/main.a', '-p', 'main', '-complete', '-c=1', '-pack', '-importcfg', '/importcfg', ...Object.keys(sources).map(n => WORK + '/' + n)], files);
    if (compiled.code) return { errors: readErrors(compiled.out + compiled.err) };
    linkFiles.set('/main.a', compiled.read('/main.a').slice());
    const linked = await start(tools.link, ['link', '-o', '/main.wasm', '-importcfg', '/importcfg', '-buildmode=exe', '-s', '-w', '/main.a'], linkFiles);
    if (linked.code) return { errors: readErrors(linked.out + linked.err) };
    return { module: await WebAssembly.compile(linked.read('/main.wasm')) };
  }
  const disk = files => new Map(Object.entries(files || {}).map(([name, content]) => [WORK + '/' + name, enc.encode(content)]));

  /**
   * Runs an example, which may be a short one (wholeFile). Resolves { out, err, code }, { answers, out, err } for `// try:` lines, or { errors }.
   * A file with Test functions runs like `go test -v`.
   */
  async function run(example, stdin = '', files = {}, onWrite) {
    const source = wholeFile(example);
    const tries = tryLines(source), sources = { 'main.go': source, 'zz_js.go': WAKE };
    const tests = !/^func main\(/m.test(source) && testMainFile(source);
    if (tests) sources['zz_main.go'] = tests;
    if (tries.length) sources['zz_ask.go'] = requestsFile(source, tries);
    const built = await build(sources);
    if (built.errors) return built;
    const r = await start(built.module, ['main', ...(tests ? ['-test.v'] : [])], disk(files), { stdin, onWrite });
    const result = { code: r.code, err: cleanTrace(r.err), out: tests ? cleanTests(r.out) : r.out, tooMuch: r.tooMuch };
    if (!tries.length) return result;
    const { rest, answers } = readAnswers(r.out);
    return { ...result, out: rest, answers: answers.map((a, i) => ({ ...a, request: tries[i] })) };
  }

  /**
   * Grades an exercise. A test case has one of these:
   *   run       a Go expression, `body` Go code that returns a value; `expected` is the text that show() makes of it (harness.js)
   *   stdout    what main prints, with `stdin` as input and `files` on the disk; `code` is the exit code (default 0)
   *   web       a list of [method, url, body?, headers?] for the http.Handler `handler`; `expected` is a list of "status body"
   *   impl      code that the learner's Test functions check; `fails: true` when they must find something wrong
   * `more` is Go code next to the learner's file (types and helpers of the checks).
   * `progress(results)` is called after every answer, so that a program without an end still shows what went well.
   */
  async function grade(source, cases, progress = () => {}) {
    const results = cases.map(tc => ({ pass: false, expected: wanted(tc), actual: undefined }));
    const checks = cases.map((tc, i) => [tc, i]).filter(([tc]) => tc.run ?? tc.body ?? tc.web);
    const prints = cases.map((tc, i) => [tc, i]).filter(([tc]) => tc.stdout !== undefined);
    if (checks.length || prints.length) {
      const built = await build({ 'main.go': source, 'zz_check.go': checksFile(source, checks, cases.find(tc => tc.more)?.more) });
      if (built.errors) return { ok: false, results: [], errors: built.errors };
      for (let at = 0; at < checks.length;) {
        progress(results, checks[at][1]);
        const reader = answerReader((n, value, notes) => {
          const i = checks[n][1];
          results[i] = { ...results[i], actual: value, notes, pass: value === results[i].expected };
          at = n + 1;
          if (at < checks.length) progress(results, checks[at][1]);
        });
        const r = await start(built.module, ['main', ASK, String(at)], disk(checks[at][0].files), { stdin: '', onWrite: (fd, s) => fd === 1 && reader.add(s) });
        if (at >= checks.length) break;
        // The program ended in the middle of a check: a deadlock, a panic in a goroutine, os.Exit. The next start goes on after it.
        const i = checks[at][1];
        results[i] = { ...results[i], actual: r.tooMuch ? 'It printed without an end.' : short(cleanTrace(r.err)) || 'The program ended here with exit code ' + r.code + '.', notes: reader.rest() };
        at++;
      }
      for (const [tc, i] of prints) {
        progress(results, i);
        const r = await start(built.module, ['main', ...(tc.args || [])], disk(tc.files), { stdin: tc.stdin });
        const code = tc.code ?? 0, actual = tidy(r.out) + (r.code !== code ? '\n(exit code ' + r.code + ')' + (r.err ? '\n' + short(cleanTrace(r.err)) : '') : '');
        results[i] = { ...results[i], actual, notes: r.code === code ? r.err.trim() : '', pass: actual === results[i].expected };
      }
    }
    for (const [i, tc] of cases.entries()) {
      if (tc.impl === undefined) continue;
      progress(results, i);
      const main = testMainFile(source);
      if (!main) { results[i].actual = 'There is no function like func TestSomething(t *testing.T) yet.'; continue; }
      const built = await build({ 'main.go': source, 'impl.go': tc.impl, 'zz_main.go': main });
      if (built.errors) return { ok: false, results: [], errors: built.errors };
      const r = await start(built.module, ['main', '-test.v'], new Map());
      const failed = r.code !== 0;
      results[i] = { ...results[i], pass: failed === !!tc.fails, notes: cleanTests(r.out).trim(), actual: failed ? 'Your tests fail.' : 'Your tests pass.' };
    }
    return { ok: results.every(r => r.pass), results: results.map((r, index) => ({ index, ...r })) };
  }
  const warm = names => Promise.all(withDeps(names).map(load));
  /** What a job downloads before its clock starts. */
  const importsNeeded = (code, tests = []) => [...importsOf(wholeFile(code)), ...(tests.some(t => t.web) || tryLines(code).length ? ['net/http', 'net/http/httptest', 'net/http/cookiejar'] : []), ...tests.flatMap(t => (t.impl ? importsOf(t.impl) : []))];
  return { run, grade, build, warm, importsNeeded };
}

const wanted = tc => tc.impl !== undefined ? (tc.fails ? 'Your tests fail.' : 'Your tests pass.') : tc.stdout !== undefined ? tidy(tc.stdout) : tc.web ? tc.expected.join('\n') : tc.expected;
const tidy = s => s.trim().split('\n').map(l => l.trimEnd()).join('\n');

/** The answers of zz_check.go stand between control characters in the output: \x01 number \x02 JSON text \x03 */
function answerReader(found) {
  let buffer = '';
  return {
    add(s) {
      buffer += s;
      for (let m; (m = /\x01(\d+)\x02([^\x03]*)\x03/.exec(buffer)); buffer = buffer.slice(m.index + m[0].length)) found(+m[1], JSON.parse(m[2]), buffer.slice(0, m.index).trim());
    },
    rest: () => buffer.trim()
  };
}
function readAnswers(out) {
  const answers = [];
  const rest = out.replace(/\x01(\d+)\x02([^\x03]*)\x03/g, (all, n, json) => { answers[+n] = JSON.parse(json); return ''; });
  return { rest, answers };
}

/** `/work/main.go:3:14: declared and not used: x` as { file, line, column, text } */
export function readErrors(output) {
  const errors = [];
  for (const line of output.split('\n')) {
    const m = /^(?:\/work\/)?([\w.]+\.go):(\d+)(?::(\d+))?: (.*)$/.exec(line);
    if (m) errors.push({ file: m[1], line: +m[2], column: +(m[3] || 0), text: m[4] });
    else if (/^\t/.test(line) && errors.length) errors[errors.length - 1].text += '\n' + line.trim();
    else if (line.trim() && !/too many errors/.test(line)) errors.push({ file: '', line: 0, column: 0, text: line.trim() });
  }
  return errors;
}

/** A crash as Go prints it, without the lines about Go's own code. */
export function cleanTrace(err) {
  const lines = err.split('\n'), kept = [];
  let inTrace = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^goroutine \d+ .*\[.*\]:$/.test(line)) { inTrace = true; kept.push(line.replace(/ gp=\S+ m=\S+( mp=\S+)?/, '')); continue; }
    if (!inTrace) { if (!/^\[signal /.test(line)) kept.push(line); continue; }
    if (!line) { inTrace = false; kept.push(''); continue; }
    // A function and, on the next line, its place.
    const place = /^\t(\S+?):(\d+)/.exec(lines[i + 1] || '');
    if (place && place[1].startsWith(WORK + '/') && !place[1].includes('zz_')) kept.push(line.replace(/\(0x[^)]*\)$|\(\{?0x.*\)$/, '(...)').replace(/ in goroutine \d+$/, ''), '\t' + place[1].slice(WORK.length + 1) + ':' + place[2]);
    if (place) i++;
  }
  // A function that calls itself without an end fills the stack. WebAssembly reports that as a nil pointer.
  const own = kept.filter(l => l.startsWith('\t')), endless = own.length > 60 && new Set(own.slice(0, 60)).size < 8;
  if (endless) return 'fatal error: stack overflow\n\n' + 'goroutine 1 [running]:\n' + kept.filter(l => l && !/^(goroutine|panic|\[|runtime:|fatal)/.test(l)).slice(0, 6).join('\n') + '\n... (the same again and again)';
  // Goroutines without a line of the learner say nothing.
  return kept.join('\n').replace(/^goroutine .*\]:\n(?=\n|$)/gm, '').replace(/\n{3,}/g, '\n\n').replace(/\/work\//g, '').replace(/^exit status \d+$/m, '').trim();
}
const short = err => err.split('\n\ngoroutine')[0].trim();
const cleanTests = out => out.replace(/\/work\//g, '').replace(/ \((\d+\.\d+)s\)$/gm, '');
