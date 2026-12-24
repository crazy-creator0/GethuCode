/**
 * Runs Rust for the lesson examples and the exercises: the real rustc as WebAssembly (version.js says where it comes from).
 * No DOM here: js/engine/rust/worker.js uses it in the browser, scripts/rust_engine.mjs in Node.
 * What differs from Rust on a computer: no real threads (harness.js), no network, no crates, and a panic always ends the program.
 */
import { Directory, Fd, File, OpenFile, PreopenDirectory, WASI, wasi as defs } from '@bjorn3/browser_wasi_shim';
import { ASK, checksFile, testNames, testRunFile, testsFile, wholeFile } from './harness.js';

const MAX_OUTPUT = 200000;
const enc = new TextEncoder();
/** Like `cargo run`: with the checks for overflow, but quick. */
export const FLAGS = ['--edition', '2024', '-O', '-Coverflow-checks=on', '-Cdebug-assertions=on', '-Cpanic=abort', '-Adead_code', '--error-format=json'];

class TooMuch extends Error {}
class Output extends Fd {
  constructor(onText) { super(); this.text = ''; this.decoder = new TextDecoder(); this.onText = onText; }
  fd_fdstat_get() { return { ret: 0, fdstat: new defs.Fdstat(defs.FILETYPE_CHARACTER_DEVICE, 0) }; }
  fd_write(data) {
    const t = this.decoder.decode(data, { stream: true });
    this.text += t;
    if (t) this.onText?.(t);
    if (this.text.length > MAX_OUTPUT) throw new TooMuch();
    return { ret: 0, nwritten: data.byteLength };
  }
}

/** `{ 'a/b.txt': content }` as the entries of a folder. */
function tree(files) {
  const root = new Map();
  for (const [path, content] of Object.entries(files)) {
    const parts = path.split('/'), name = parts.pop();
    let at = root;
    for (const p of parts) { if (!at.has(p)) at.set(p, new Directory(new Map())); at = at.get(p).contents; }
    at.set(name, new File(typeof content === 'string' ? enc.encode(content) : content));
  }
  return root;
}

/** The messages of `--error-format=json` as [{ level, code, line, text, own }]. `own` is false when the place is not in the learner's `lines`. */
export function readMessages(log, lines) {
  const found = [];
  for (const row of log.split('\n')) {
    if (row[0] !== '{') { if (/^error: /.test(row)) found.push({ level: 'error', code: '', line: 0, text: row, own: true }); continue; }
    let d;
    try { d = JSON.parse(row); } catch { continue; }
    if ((d.level !== 'error' && d.level !== 'warning') || (!d.spans?.length && /aborting due to|warnings? emitted/.test(d.message))) continue;
    const at = d.spans?.find(s => s.is_primary);
    // Notes about the code around the learner's file would only confuse. A short example got its `fn main() {` from wholeFile.
    const text = d.rendered.trimEnd().split(/\n(?=note: |help: | +(?:= |::: ))/).filter((part, i) => !i || !(Number(/main\.rs:(\d+)/.exec(part)?.[1]) > lines)).join('\n').replace(/^( *1 [|+-] )fn main\(\) \{(?=.*\S)/gm, '$1           ');
    found.push({ level: d.level, code: d.code?.code || '', line: at?.line_start || 0, message: d.message.replace(/\bzz_main\b/g, 'main'), text: text.replace(/(?:\/work\/|\S*\/)?main\.rs/g, 'main.rs').replace(/\bzz_main\b/g, 'main'), own: !at || at.line_start <= lines });
  }
  return found;
}

/** What a crashed program says, without the folder. */
export function cleanPanic(err, trap) {
  if (/call stack|recursion/i.test(trap || '')) return "thread 'main' has overflowed its stack";
  return err.replace(/^\n?thread '(.*?)' (?:\(\d+\) )?panicked at (?:\S*\/)?main\.rs:/gm, "thread '$1' panicked at main.rs:").replace(/^thread '(.*?)' \(\d+\) panicked at/gm, "thread '$1' panicked at")
    .replace(/^note: run with `RUST_BACKTRACE.*\n?/gm, '').replace(/^fatal runtime error: .*\n?/gm, '').trim();
}
/** Only the reason of a panic. */
export const reason = text => /panicked at [^\n]*:\n([\s\S]*)$/.exec(text)?.[1].trim() ?? text;

/** The page and the installed compiler share this. `build(source)` resolves { program, messages }, `start(program, args, extra)` { code, out, err, trap, tooMuch }. */
export function grader({ build, start, native = false }) {
  const count = s => s.split('\n').length;

  async function runTests(program, tests, name) {
    const done = [];
    for (const [k, t] of tests.entries()) {
      const r = await start(program, [ASK, name(k)]);
      const ok = r.out.includes('\x01ok\x03'), why = ok ? '' : r.tooMuch ? 'It printed without an end.' : cleanPanic(r.err, r.trap);
      if (t.panics) {
        const right = !ok && reason(why).includes(t.expected);
        done.push({ name: t.path, ok: right, error: right ? '' : ok ? 'The test did not panic, but it says should_panic.' : 'It panicked with another text: ' + reason(why) });
      } else done.push({ name: t.path, ok, error: why });
    }
    return done;
  }

  /** Runs an example. Resolves { out, err, code, warnings } or { tests }, or { errors }. A line `// args: a.csv 5` fills the arguments. */
  async function run(example, stdin = '', files = {}, onText) {
    const lines = count(example), withTests = testNames(example).length > 0;
    const { file, tests } = withTests ? testRunFile(example, native) : { file: wholeFile(example, native) };
    const built = await build(file, lines);
    if (!built.program) return { errors: built.messages.filter(m => m.level === 'error') };
    const warnings = built.messages.filter(m => m.level === 'warning' && m.own && m.line).map(m => ({ line: m.line, text: m.message }));
    if (withTests) return { out: '', err: '', code: 0, tests: await runTests(built.program, tests, String), warnings };
    const r = await start(built.program, example.match(/^\/\/ args: (.+)$/m)?.[1].split(' ') || [], { stdin, files, onText });
    return { out: r.out, err: cleanPanic(r.err, r.trap), code: r.code, tooMuch: r.tooMuch, warnings };
  }

  /**
   * Grades an exercise. A test case has one of these:
   *   run       a Rust expression or block, `expected` is what `{:?}` prints for its value, or `panic: text`
   *   stdout    what the program prints, with `stdin`, `args` and `files`; `code` is the exit code (default 0)
   *   impl      code that the learner's #[test] functions check; `fails: true` when they must find something wrong
   * `more` is Rust code next to the checks (types and helpers). `progress(results, i)` is called before every check.
   */
  async function grade(source, cases, progress = () => {}) {
    const results = cases.map(tc => ({ pass: false, expected: wanted(tc), actual: undefined }));
    const checks = cases.filter(tc => tc.run !== undefined), impls = cases.filter(tc => tc.impl !== undefined), lines = count(source);
    const finish = (i, actual, notes = '') => { results[i] = { ...results[i], actual, notes: notes.slice(0, 3000), pass: actual === results[i].expected }; };
    let program, tests;
    if (impls.length) {
      const made = testsFile(source, impls.map(tc => tc.impl), native);
      tests = made.tests;
      if (!tests.length) { cases.forEach((tc, i) => finish(i, 'There is no function with #[test] yet.')); return { ok: false, results: results.map((r, index) => ({ index, ...r })) }; }
      const built = await build(made.file, lines);
      if (!built.program) return { ok: false, results: [], errors: built.messages.filter(m => m.level === 'error') };
      program = built.program;
    } else {
      const built = await build(checksFile(source, checks, cases.map(tc => tc.more || '').join('\n'), native), lines);
      if (!built.program) return { ok: false, results: [], errors: built.messages.filter(m => m.level === 'error') };
      program = built.program;
    }
    for (const [i, tc] of cases.entries()) {
      progress(results, i);
      if (tc.impl !== undefined) {
        const n = impls.indexOf(tc), bad = (await runTests(program, tests, k => n + '.' + k)).filter(t => !t.ok);
        finish(i, bad.length ? 'Your tests fail.' : 'Your tests pass.', bad.map(t => '✗ ' + t.name + '\n' + t.error).join('\n'));
        continue;
      }
      const ask = tc.run !== undefined;
      const r = await start(program, ask ? [ASK, String(checks.indexOf(tc))] : tc.args || [], { stdin: tc.stdin || '', files: tc.files });
      const why = cleanPanic(r.err, r.trap);
      if (r.tooMuch) { finish(i, 'It printed without an end.'); continue; }
      if (ask) {
        const m = /\x01([\s\S]*)\x03$/.exec(r.out);
        finish(i, m ? m[1] : why ? 'panic: ' + reason(why) : 'The program ended with exit code ' + r.code + '.', (m ? r.out.slice(0, m.index) : r.out).trim());
      } else finish(i, tidy(r.out) + (r.code !== (tc.code ?? 0) ? '\n(exit code ' + r.code + ')' + (why ? '\n' + why : '') : ''), r.code === (tc.code ?? 0) ? why : '');
    }
    return { ok: results.every(r => r.pass), results: results.map((r, index) => ({ index, ...r })) };
  }
  return { run, grade };
}
const tidy = s => s.trim().split('\n').map(l => l.trimEnd()).join('\n');
const wanted = tc => tc.impl !== undefined ? (tc.fails ? 'Your tests fail.' : 'Your tests pass.') : tc.stdout !== undefined ? tidy(tc.stdout) : tc.expected;

/** `tools`: { rustc: WebAssembly.Module, sysroot: { path: bytes } } */
export function makeRust(tools) {
  const sysroot = tree(tools.sysroot);

  async function start(module, args, { stdin = '', files = {}, onText, name = 'main', env = [], folders = [] } = {}) {
    const out = new Output(onText), err = new Output(), here = new PreopenDirectory('.', tree(files));
    const wasi = new WASI([name, ...args], env, [new OpenFile(new File(enc.encode(stdin))), out, err, here, ...folders], { debug: false });
    let code = 0, trap = '';
    try {
      const instance = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: wasi.wasiImport });
      code = wasi.start(instance);
    } catch (e) {
      if (e instanceof TooMuch) return { code: 101, out: out.text, err: err.text, tooMuch: true };
      if (!(e instanceof WebAssembly.RuntimeError || e instanceof RangeError)) throw e;
      code = 101; // what a panic gives on a computer
      trap = String(e.message);
    }
    return { code, out: out.text, err: err.text, trap, here };
  }

  async function build(source, lines) {
    const r = await start(tools.rustc, ['--sysroot', '/sysroot', '--target', 'wasm32-wasip1', ...FLAGS, 'main.rs', '-o', 'main.wasm'], { name: 'rustc', env: ['CLIF2WASM_OBJECT=1'], files: { 'main.rs': source }, folders: [new PreopenDirectory('/tmp', new Map()), new PreopenDirectory('/sysroot', sysroot)] });
    const made = r.here?.dir.contents.get('main.wasm'), messages = readMessages(r.err, lines);
    if (r.code || !made?.data.length) return { messages: messages.some(m => m.level === 'error') ? messages : [{ level: 'error', code: '', line: 0, message: 'The compiler stopped.', text: (r.err || r.trap || 'The compiler stopped without a message.').slice(0, 1500), own: true }] };
    return { program: await WebAssembly.compile(made.data), messages };
  }
  return grader({ build, start });
}
