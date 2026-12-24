/**
 * Runs Kotlin for the lesson examples and the exercises: the real compiler as WebAssembly (version.js says where it comes from).
 * No DOM here: js/engine/kotlin/worker.js uses it in the browser, scripts/kotlin_engine.mjs in Node.
 * What differs from Kotlin on a computer: no classes of Java besides the few in shims.js, coroutines from coroutines.js, no threads, and a crash has no line numbers.
 */
import { checksFile, testNames, testRunFile, testsFile, wholeFile } from './harness.js';

const MAX_OUTPUT = 200000;

/** Text of `v` with `digits` places, half goes up, like String.format of Java. toFixed of JavaScript rounds the binary value. */
export function fixed(v, digits) {
  if (!Number.isFinite(v)) return Number.isNaN(v) ? 'NaN' : v < 0 ? '-Infinity' : 'Infinity';
  const [, sign, whole, part = '', e = '0'] = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec((Object.is(v, -0) ? '-' : '') + String(v));
  let n = whole + part, point = whole.length + Number(e);
  if (point < 0) { n = '0'.repeat(-point) + n; point = 0; }
  n = n.padEnd(point + digits + 1, '0');
  const up = (BigInt(n.slice(0, point + digits) || '0') + (n[point + digits] >= '5' ? 1n : 0n)).toString().padStart(digits + 1, '0');
  return sign + up.slice(0, up.length - digits) + (digits ? '.' + up.slice(-digits) : '');
}

class Exit extends Error {}
/** What a program can ask for. `zz` is this object. */
function outside({ ask = '', stdin = '', files, onText }) {
  const lines = stdin.replace(/\r/g, '').split('\n');
  if (lines.at(-1) === '') lines.pop();
  let skipped = 0;
  const box = {
    out: '', err: '', answer: undefined, code: 0, tooMuch: false, over: false,
    say(text) { box.out += text; onText?.(text); if (box.out.length > MAX_OUTPUT) { box.tooMuch = true; throw new Exit(); } },
    zz: {
      ask: () => ask, answer: t => { box.answer = t; }, err: t => { if (!box.over) box.err += t + '\n'; }, exit: c => { if (!box.over) box.code = c; box.over = true; throw new Exit(); },
      line: () => (lines.length ? lines.shift() : null), fixed, skip: ms => { skipped += ms; }, now: () => Date.now() + skipped,
      load: n => files[n] ?? null, save: (n, t) => { files[n] = t; }, remove: n => { const had = n in files; delete files[n]; return had; },
      list: n => { const at = n === '.' || n === '' ? '' : n.replace(/\/$/, '') + '/', all = Object.keys(files).filter(f => f.startsWith(at)); return at && !all.length ? null : [...new Set(all.map(f => f.slice(at.length).split('/')[0]))].sort().join('\n'); }
    },
    performance: { now: () => performance.now() + skipped }, Date: { now: () => Date.now() + skipped }
  };
  return box;
}

/** The two generated script files of a program as one function that gives the imports. */
function importsOf(files) {
  const text = name => files[name].replace(/\bexport \{[^}]*\};?/g, '');
  const names = [...files['main.js-builtins.mjs'].matchAll(/^\s*export const (\w+)/gm)].map(m => m[1]);
  const builtins = '(() => {' + text('main.js-builtins.mjs').replace(/^\s*export const /gm, 'const ') + '\nreturn {' + names.join(',') + '};})()';
  const glue = text('main.import-object.mjs').replace(/^import \* as (\w+) from .*$/m, (all, name) => 'const ' + name + ' = ' + builtins + ';').replace('export const importObject =', 'return');
  return new Function('console', 'write', 'zz', 'performance', 'Date', 'process', glue);
}

/** Diagnostics with offsets as [{ level, line, column, message, text, own }]. */
function readMessages(found, { file, adds }, source) {
  const starts = [0];
  for (let i = file.indexOf('\n'); i >= 0; i = file.indexOf('\n', i + 1)) starts.push(i + 1);
  const own = source.split('\n');
  return found.filter(d => d.severity === 'ERROR' || d.severity === 'WARNING').map(d => {
    let line = 0;
    while (line + 1 < starts.length && starts[line + 1] <= (d.from ?? 0)) line++;
    const mine = line < own.length, column = Math.max(0, (d.from ?? 0) - starts[line] - (adds[line + 1] || 0)), shown = own[line] ?? '';
    const length = Math.max(1, Math.min((d.to ?? 0) - (d.from ?? 0), shown.length - column));
    const message = d.message.replace(/\bzzMn\b/g, 'main').replace(/\bZz0\./g, '');
    return { level: d.severity === 'ERROR' ? 'error' : 'warning', line: line + 1, column: column + 1, message, own: mine, text: mine ? `main.kt:${line + 1}:${column + 1}: ${d.severity.toLowerCase()}: ${message}\n${shown}\n${shown.slice(0, column).replace(/[^\t]/g, ' ')}${'^'.repeat(length)}` : message };
  });
}

/** The page and the installed compiler share this. `build(made, source)` resolves { program, messages }, `start(program, extra)` { code, out, err, answer, tooMuch }. */
export function grader({ build, start, native = false }) {
  async function runTests(program, tests, name) {
    const done = [];
    for (const [k, t] of tests.entries()) {
      const r = await start(program, { ask: name(k) });
      done.push({ name: t.name, ok: r.answer === 'ok', error: r.answer === 'ok' ? '' : r.answer ?? (r.tooMuch ? 'It printed without an end.' : r.err.trim() || 'It ended early.') });
    }
    return done;
  }

  /** Runs an example. Resolves { out, err, code, warnings } or { tests }, or { errors }. A line `// args: a.csv 5` fills the arguments. */
  async function run(example, stdin = '', files = {}, onText) {
    const withTests = testNames(example).length > 0;
    const made = withTests ? testRunFile(example, native) : wholeFile(example, example.match(/^\/\/ args: (.+)$/m)?.[1].split(' '), native);
    const built = await build(made, example);
    if (!built.program) return { errors: built.messages.filter(m => m.level === 'error') };
    const warnings = built.messages.filter(m => m.level === 'warning' && m.own).map(m => ({ line: m.line, text: m.message }));
    if (withTests) return { out: '', err: '', code: 0, tests: await runTests(built.program, made.tests, String), warnings };
    const r = await start(built.program, { stdin, files: { ...files }, onText });
    return { out: r.out, err: r.err.trim(), code: r.code, tooMuch: r.tooMuch, warnings };
  }

  /**
   * Grades an exercise. A test case has one of these:
   *   run       a Kotlin expression or lines with one at the end; `expected` is its value as SHOW prints it, or `throws Type: text`
   *   stdout    what the program prints, with `stdin`, `args` and `files`; `code` is the exit code (default 0)
   *   impl      code that the learner's @Test functions check; `fails: true` when they must find something wrong
   * `more` is Kotlin code next to the checks. `progress(results, i)` is called before every check.
   */
  async function grade(source, cases, progress = () => {}) {
    const results = cases.map(tc => ({ pass: false, expected: wanted(tc), actual: undefined }));
    const checks = cases.filter(tc => tc.run !== undefined), io = cases.filter(tc => tc.stdout !== undefined), impls = cases.filter(tc => tc.impl !== undefined);
    const finish = (i, actual, notes = '') => { results[i] = { ...results[i], actual, notes: notes.slice(0, 3000), pass: actual === results[i].expected }; };
    const answer = () => ({ ok: results.every(r => r.pass), results: results.map((r, index) => ({ index, ...r })) });
    const tests = testNames(source);
    if (impls.length && !tests.length) { cases.forEach((tc, i) => finish(i, 'There is no function with @Test yet.')); return answer(); }
    const made = impls.length ? testsFile(source, impls.map(tc => tc.impl), native) : checksFile(source, checks, cases.map(tc => tc.more || '').join('\n'), io.map(tc => tc.args || []), native);
    const built = await build(made, source);
    if (!built.program) return { ok: false, results: [], errors: built.messages.filter(m => m.level === 'error') };
    for (const [i, tc] of cases.entries()) {
      progress(results, i);
      if (tc.impl !== undefined) {
        const n = impls.indexOf(tc), bad = (await runTests(built.program, tests, k => n + '.' + k)).filter(t => !t.ok);
        finish(i, bad.length ? 'Your tests fail.' : 'Your tests pass.', bad.map(t => '✗ ' + t.name + '\n' + t.error).join('\n'));
        continue;
      }
      const ask = tc.run !== undefined, r = await start(built.program, { ask: ask ? String(checks.indexOf(tc)) : 'main' + io.indexOf(tc), stdin: tc.stdin || '', files: { ...tc.files } });
      if (r.tooMuch) finish(i, 'It printed without an end.');
      else if (ask) finish(i, r.answer ?? (r.err.trim() || 'The program ended before it gave an answer.'), (r.out + r.err).trim());
      else finish(i, tidy(r.out) + (r.code !== (tc.code ?? 0) ? '\n(exit code ' + r.code + ')' + (r.err ? '\n' + r.err.trim() : '') : ''), r.err.trim());
    }
    return answer();
  }
  return { run, grade };
}
const tidy = s => s.trim().split('\n').map(l => l.trimEnd()).join('\n');
const wanted = tc => tc.impl !== undefined ? (tc.fails ? 'Your tests fail.' : 'Your tests pass.') : tc.stdout !== undefined ? tidy(tc.stdout) : tc.expected;

/** `compiler.call(operation, text, more)` is the host of the compiler image, `onBuilt` is told when a program is ready. */
export function makeKotlin(compiler, onBuilt = () => {}) {
  async function build(made, source) {
    const r = JSON.parse(compiler.call('compile', made.file, ''));
    if (r.error) throw new Error(r.error);
    const messages = readMessages(r.diagnostics || [], made, source);
    if (!r.ok) return { messages: messages.some(m => m.level === 'error') ? messages : [{ level: 'error', line: 0, own: true, message: 'The compiler stopped.', text: 'The compiler stopped.' }] };
    const files = {};
    let wasm;
    for (const f of r.files) { const bytes = Uint8Array.from(atob(f.content), c => c.charCodeAt(0)); if (f.name.endsWith('.wasm')) wasm = bytes; else files[f.name] = new TextDecoder().decode(bytes); }
    const program = { module: await WebAssembly.compile(wasm, { builtins: ['js-string'], importedStringConstants: "'" }), imports: importsOf(files) };
    onBuilt();
    return { program, messages };
  }
  async function start({ module, imports }, options) {
    const box = outside({ files: {}, ...options });
    const log = (...a) => box.say(a.map(String).join(' ') + '\n'), quiet = { log, info: log, debug: log, warn: log, error: log };
    try {
      const { exports } = await WebAssembly.instantiate(module, imports(quiet, t => box.say(String(t)), box.zz, box.performance, box.Date, undefined));
      exports._start();
    } catch (e) {
      if (!(e instanceof Exit)) {
        box.code = 1;
        box.err += e instanceof RangeError || /call stack|recursion/i.test(e.message) ? 'Exception in thread "main" StackOverflowError' : 'Exception in thread "main" ' + (e.name || 'Error') + ': ' + e.message;
      }
    }
    return { code: box.code, out: box.out, err: box.err, answer: box.answer, tooMuch: box.tooMuch };
  }
  return grader({ build, start });
}
