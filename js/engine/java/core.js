/**
 * Compiles and runs Java with javac + TeaVM built to WebAssembly (npm @live-codes/java-wasm).
 * Pure logic: the caller passes the loader module and the files, so the browser worker and the
 * Node tests share it.
 */
import { wrapProgram, instrument } from './instrument.js';
import { GC_JAVA } from './runtime.js';

/** `load` comes from compiler.wasm-runtime.js; the other three are the files as Int8Array. */
export async function createJava(load, compilerWasm, sdk, classlib) {
  const compiler = (await load(compilerWasm.buffer, {})).exports.createCompiler();
  compiler.setSdk(sdk);
  compiler.setTeaVMClasslib(classlib);
  let found = [];
  compiler.onDiagnostic(function (d) {
    if (d.severity !== 'error') return;
    const get = function (k) { try { return d[k]; } catch { return null; } };
    found.push({ file: String(get('fileName') || ''), line: Number(get('lineNumber')) || 0, col: Number(get('columnNumber')) || 0, message: String(get('message') || '') });
  });

  function compile(files) {
    found = [];
    compiler.clearSourceFiles();
    compiler.clearOutputFiles();
    Object.keys(files).forEach(function (n) { compiler.addSourceFile(n, files[n]); });
    let ok = false;
    try { ok = compiler.compile(); } catch (e) { found.push({ file: '', line: 0, col: 0, message: 'The compiler stopped: ' + (e && e.message || e), crash: true }); }
    return { ok: ok && !found.length, errors: found };
  }
  function generate(mainClass) {
    found = [];
    try {
      if (!compiler.generateWebAssembly({ outputName: 'app', mainClass, optimizationLevel: 'SIMPLE' })) return null;
    } catch (e) { found.push({ file: '', line: 0, col: 0, message: 'The compiler stopped: ' + (e && e.message || e), crash: true }); return null; }
    const w = compiler.getWebAssemblyOutputFile('app.wasm');
    return w ? w.buffer.slice(w.byteOffset, w.byteOffset + w.byteLength) : null;
  }

  /**
   * Checks the learner's code as written, then compiles it with the added checks.
   * If an added check confuses the compiler, it falls back: no step view, then no checks at all.
   */
  function build(src, extra, trace) {
    let prog;
    try { prog = wrapProgram(src); } catch { prog = { source: src, lines: src.split('\n').map(function (_, k) { return k + 1; }), name: 'Main', main: 'Main', call: 'Main.main(args);' }; }
    const file = prog.name + '.java';
    const plain = compile({ [file]: prog.source });
    if (!plain.ok) return { errors: plain.errors.map(function (e) { return { ...e, line: prog.lines[e.line - 1] || 0 }; }) };
    if (!prog.call && !extra) return { errors: [{ line: 0, col: 0, message: 'no main method' }] };
    const files = extra ? extra(prog) : {
      'GCMain.java': 'public class GCMain { public static void main(String[] args) { GC.start(5000); try { ' + prog.call + ' } catch (Throwable t) { GC.failed(t); } } }'
    };
    let testErrors = [];
    for (const mode of trace ? ['trace', 'safe', 'plain'] : ['safe', 'plain']) {
      let code = prog.source;
      try { if (mode !== 'plain') code = instrument(prog.source, prog.lines, { trace: mode === 'trace' }); } catch { continue; }
      const r = compile({ [file]: code, 'GC.java': GC_JAVA, ...files });
      if (r.ok) {
        const wasm = generate('GCMain');
        if (wasm) return { wasm, mode, errors: [] };
        testErrors = found.slice();
      } else testErrors = r.errors.filter(function (e) { return e.file !== file; }).length ? r.errors.filter(function (e) { return e.file !== file; }) : r.errors;
    }
    return { errors: testErrors.map(function (e) { return { ...e, line: 0, harness: true }; }) };
  }

  /** Runs a built program. Resolves { output, events, trap } with the reports split from the output. */
  async function exec(wasm, stdin, args) {
    const bytes = new TextEncoder().encode(stdin || '');
    let at = 0, raw = '', trap = null;
    const files = memoryFiles();
    const p = await load(wasm, {
      installImports(imports) {
        Object.assign(imports.teavmConsole, {
          readStdin: function () { return at < bytes.length ? bytes[at++] : -1; },
          putcharStdout: function (c) { if (raw.length < 3000000) raw += String.fromCharCode(c & 65535); },
          putcharStderr: function (c) { if (raw.length < 3000000) raw += String.fromCharCode(c & 65535); }
        });
        files.install(imports, function () { return p2 && p2.instance.exports; });
      }
    });
    const p2 = p;
    try {
      let done = false;
      const stopped = p.instance.exports.teavm_stopped;
      p.exports.main(args || [], function () { done = true; });
      const until = Date.now() + 12000;
      while (!done && !(stopped && stopped())) {
        if (Date.now() > until) { trap = { type: 'Timeout', msg: 'The program ran too long. A thread may be waiting forever.', line: 0 }; break; }
        await new Promise(function (r) { setTimeout(r, 0); });
      }
    } catch (e) { trap = trapError(e); }
    return { ...split(raw), trap };
  }

  return { build, exec };
}

/** WebAssembly stops that no Java code can catch, named the way Java names them. */
function trapError(e) {
  const m = String(e && e.message || e);
  if (/null/i.test(m)) return { type: 'NullPointerException', msg: 'Something here is null.', line: 0 };
  if (/array|bounds/i.test(m)) return { type: 'ArrayIndexOutOfBoundsException', msg: 'An array index is outside the array.', line: 0 };
  if (/cast/i.test(m)) return { type: 'ClassCastException', msg: 'This object is not of that class.', line: 0 };
  if (/call stack/i.test(m)) return { type: 'StackOverflowError', msg: '', line: 0 };
  return { type: 'Error', msg: m, line: 0 };
}

/** Splits \u0001{json}\u0002 reports from the program's own output; each gets `olen`, the output length so far. */
export function split(raw) {
  let output = '';
  const events = [];
  let i = 0;
  while (i < raw.length) {
    const s = raw.indexOf('\u0001', i);
    if (s < 0) { output += raw.slice(i); break; }
    output += raw.slice(i, s);
    const e = raw.indexOf('\u0002', s);
    if (e < 0) break;
    try { events.push({ ...JSON.parse(raw.slice(s + 1, e)), olen: output.length }); } catch { /* cut off */ }
    i = e + 1;
  }
  return { output: output.replace(/\r\n/g, '\n'), events };
}

/** Files that live as long as one run: write, read back, append. */
function memoryFiles() {
  const store = new Map(), results = new Map();
  let seq = 0;
  const text = function (b) { return new TextDecoder().decode(bytes(b)); };
  const bytes = function (b) { return b == null ? new Uint8Array(0) : new Uint8Array(b.buffer ? b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) : b); };
  const reply = function (flag, data) { const r = new Int8Array(data.length + 1); r[0] = flag; r.set(data, 1); return r; };
  const ok = function (d) { return reply(0, d || new Uint8Array(0)); };
  const bad = function (m) { return reply(1, new TextEncoder().encode(String(m && m.message || m))); };
  const keep = function (r) { results.set(++seq, r); return seq; };
  const get = function (id) { return results.get(id | 0) || bad('released'); };
  const open = function (name, mode) {
    const n = text(name), m = text(mode) || 'read', f = store.get(n);
    return f ? ok(f) : m === 'write' || m === 'append' ? ok() : bad('File not found: ' + n);
  };
  return {
    install(imports, exportsOf) {
      const finish = function (id, r) { const x = exportsOf(); if (x && x.teavm_file_open_complete) x.teavm_file_open_complete(id | 0, keep(r)); };
      imports.teavmFile = {
        loadFileSystem: function () { return null; }, saveFileSystem: function () { }, setActiveProgram: function () { },
        errorResult: bad, storeOperationBytes: function (b) { return keep(bytes(b)); },
        operationBytes: function (b) { return typeof b === 'number' ? get(b) : bytes(b); },
        operationByteLength: function (id) { return get(id).length | 0; }, operationByteAt: function (id, i) { return get(id)[i | 0] | 0; },
        releaseOperationBytes: function (id) { results.delete(id | 0); },
        open, openAsyncStart: function (id, n, m) { finish(id, open(n, m)); },
        write: function (n, d) { store.set(text(n), bytes(d)); return ok(); }, writeSync: function (n, d) { store.set(text(n), bytes(d)); return keep(ok()); },
        close: function (n, m, d) { if (d != null) store.set(text(n), bytes(d)); return ok(); }, closeSync: function (n, m, d) { if (d != null) store.set(text(n), bytes(d)); return keep(ok()); },
        loadImageAsyncStart: function (id) { finish(id, bad('not supported')); }, loadFontAsyncStart: function (id) { finish(id, bad('not supported')); }
      };
    }
  };
}

/** Runs a program for the step view: { steps, output, error, mode }. */
export async function traceJava(java, src, stdin) {
  const b = java.build(src, null, true);
  if (b.errors.length) return { steps: [], output: '', error: { type: 'CompileError', msg: '', line: b.errors[0].line }, errors: b.errors };
  const r = await java.exec(b.wasm, stdin);
  const steps = r.events.filter(function (e) { return e.stack; });
  const cut = r.events.some(function (e) { return e.cut; });
  const err = r.events.find(function (e) { return e.error; });
  let error = err ? err.error : r.trap;
  if (cut && error && error.type === 'Timeout') {
    // Reporting steps is slow. A long program may still finish without it.
    const b2 = java.build(src, null, false);
    const r2 = b2.wasm && await java.exec(b2.wasm, stdin);
    if (r2) { r.output = r2.output; const e2 = r2.events.find(function (e) { return e.error; }); error = e2 ? e2.error : r2.trap; }
  }
  if (error && !error.line && steps.length) error.line = steps[steps.length - 1].line;
  return { steps, output: r.output, error: error || null, cut, mode: b.mode };
}

/**
 * Exercise tests. A test case is one of
 *   { call: 'add(2, 3)', expected: '5' }                   a Java expression and its value (see GC.str)
 *   { setup: 'var a = new Box(2);', call: 'a.area()', … }  statements that run first
 *   { call | run: 'greet("Kavi");', stdout: 'Hi Kavi' }    what it prints
 *   { stdin: '3\n4\n', stdout: '7' }                       the whole program, with keyboard input
 * `expected: 'throws IllegalArgumentException'` wants an exception.
 */
export async function gradeJava(java, src, tests) {
  const extra = function (prog) {
    const cases = tests.map(function (t, i) {
      const setup = t.setup || '';
      const body = t.call !== undefined ? setup + ' got(' + t.call + ');' : t.run !== undefined ? setup + ' ' + t.run : prog.call || 'throw new Error("no main method");';
      return 'static void t' + i + '(String[] args) throws Throwable { ' + body + ' }';
    });
    return {
      'GCMain.java': 'import java.util.*; import java.util.function.*; import java.util.stream.*; import java.math.*; import java.time.*;\n' +
        'public class GCMain extends ' + prog.main + ' {\nstatic void got(Object o) { GC.send("{\\"value\\":" + GC.json(GC.str(o)) + "}"); }\n' + cases.join('\n') +
        '\npublic static void main(String[] args) { GC.start(3000); int n = Integer.parseInt(args[0]); args = new String[0]; try { switch (n) { ' +
        tests.map(function (_, i) { return 'case ' + i + ': t' + i + '(args); break;'; }).join(' ') + ' } } catch (Throwable t) { GC.failed(t); } } }'
    };
  };
  const b = java.build(src, extra, false);
  if (b.errors.length) return { errors: b.errors, results: [] };
  const results = [];
  for (let i = 0; i < tests.length; i++) {
    const t = tests[i];
    const r = await java.exec(b.wasm, t.stdin, [String(i)]);
    const ev = r.events.find(function (e) { return e.error; });
    const error = ev ? ev.error : r.trap;
    const got = r.events.find(function (e) { return e.value !== undefined; });
    const wantsOut = t.stdout !== undefined;
    let actual = error ? 'throws ' + error.type : wantsOut ? tidy(r.output) : got ? got.value : 'nothing';
    const expected = wantsOut ? tidy(t.stdout) : t.expected;
    results.push({ index: i, pass: actual === expected, actual, expected, error: error && actual !== expected ? error : null, printed: wantsOut ? '' : tidy(r.output) });
  }
  return { errors: [], results, mode: b.mode };
}

/** Output without the spaces at line ends and the empty lines at the end. */
export function tidy(s) { return String(s).replace(/[ \t]+$/gm, '').replace(/\n+$/, ''); }
