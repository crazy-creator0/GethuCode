/**
 * Runs Swift for the lesson examples and the exercises: the real compiler and linker as WebAssembly (version.js says where they come from).
 * No DOM here: js/engine/swift/worker.js uses it in the browser, scripts/swift_engine.mjs in Node.
 * What differs from Swift on a computer: one thread, no network, no packages, and `import Testing` is a small one of our own (harness.js).
 */
import { Directory, Fd, File, OpenFile, PreopenDirectory, WASI, wasi as defs } from '@bjorn3/browser_wasi_shim';
import { makeGrader } from '../testGrader.js';
import * as harness from './harness.js';

const MAX_OUTPUT = 200000;
const enc = new TextEncoder();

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
/** A file that grows quickly: the compiler writes megabytes in small pieces. */
class GrowingFile extends OpenFile {
  fd_write(data) {
    const at = Number(this.file_pos), end = at + data.byteLength;
    let now = this.file.data;
    if (end > now.byteLength) {
      if (now.byteOffset + end > now.buffer.byteLength) { const more = new Uint8Array(Math.max(end, now.byteLength * 2, 65536)); more.set(now); now = more; }
      this.file.data = now = new Uint8Array(now.buffer, now.byteOffset, end);
    }
    now.set(data, at);
    this.file_pos = BigInt(end);
    return { ret: 0, nwritten: data.byteLength };
  }
}
class WorkFile extends File {
  path_open(oflags, rights, flags) {
    if ((oflags & defs.OFLAGS_TRUNC) === defs.OFLAGS_TRUNC) this.data = new Uint8Array(0);
    const fd = new GrowingFile(this);
    if (flags & defs.FDFLAGS_APPEND) fd.fd_seek(0n, defs.WHENCE_END);
    return { ret: 0, fd_obj: fd };
  }
}
/** A folder in which new files are of that kind. */
class WorkFolder extends PreopenDirectory {
  constructor(name, entries) {
    super(name, entries);
    const make = this.dir.create_entry_for_path;
    this.dir.create_entry_for_path = (...a) => { const r = make.apply(this.dir, a); if (r.entry instanceof File) Object.setPrototypeOf(r.entry, WorkFile.prototype); return r; };
  }
}

/** `{ 'a/b.txt': content }` as the entries of a folder. */
export function tree(files, readonly = false) {
  const root = new Map();
  for (const [path, content] of Object.entries(files)) {
    const parts = path.split('/'), name = parts.pop();
    let at = root;
    for (const p of parts) { if (!at.has(p)) at.set(p, new Directory(new Map())); at = at.get(p).contents; }
    const data = typeof content === 'string' ? enc.encode(content) : content;
    at.set(name, readonly ? new File(data, { readonly: true }) : new WorkFile(data));
  }
  return root;
}
/** Adds the files of one tree to another one. */
function merge(into, from) {
  for (const [name, entry] of from) { const old = into.get(name); if (old instanceof Directory && entry instanceof Directory) merge(old.contents, entry.contents); else into.set(name, entry); }
}

/** Starts a WebAssembly program. `folders` is { '/work': entries }. Resolves { code, out, err, trap, tooMuch }. `onOpen` hears of every file. */
export async function start(module, args, { folders = {}, stdin = '', onText, env = [], onOpen } = {}) {
  const out = new Output(onText), err = new Output(), names = Object.keys(folders);
  const wasi = new WASI(args, env, [new OpenFile(new File(enc.encode(stdin))), out, err, ...names.map(n => new WorkFolder(n, folders[n]))], { debug: false });
  const { path_readlink, fd_fdstat_get, clock_time_get, path_open } = wasi.wasiImport;
  let instance, skipped = 0n, lastWish = 0n, rounds = 0;
  const view = () => new DataView(instance.exports.memory.buffer);
  const imports = {
    ...wasi.wasiImport,
    path_readlink: (...a) => { const r = path_readlink(...a); return r === defs.ERRNO_NOTSUP ? defs.ERRNO_INVAL : r; },
    // The C library asks for its rights before it opens a file. (With all rights, the output would be no terminal, and nothing would come out before a crash.)
    fd_fdstat_get: (fd, p) => { const r = fd_fdstat_get(fd, p); if (!r && fd > 2) { view().setBigUint64(p + 8, ~0n, true); view().setBigUint64(p + 16, ~0n, true); } return r; },
    // A program that sleeps doesn't wait, its clock jumps.
    clock_time_get: (id, precision, p) => { const r = clock_time_get(id, precision, p); if (!r) view().setBigUint64(p, view().getBigUint64(p, true) + skipped, true); return r; },
    poll_oneoff: (from, to, n, count) => {
      const v = view();
      let best = -1, wait = 0n;
      for (let i = 0; i < n; i++) {
        const at = from + i * 48;
        if (v.getUint8(at + 8) !== 0) continue;
        let ns = v.getBigUint64(at + 24, true);
        if (v.getUint16(at + 40, true) & 1) { clock_time_get(v.getUint32(at + 16, true), 0n, to); const now = v.getBigUint64(to, true) + skipped; ns = ns > now ? ns - now : 0n; }
        if (best < 0 || ns < wait) { best = at; wait = ns; }
      }
      if (best < 0) return defs.ERRNO_NOTSUP;
      // Swift 6.4 goes to sleep although a task has just become ready. So it is woken up at once, and only when it wants the same time again and again, the clock jumps.
      clock_time_get(1, 0n, to);
      const wish = v.getBigUint64(to, true) + skipped + wait, same = wish - lastWish;
      lastWish = wish;
      rounds = same < 200000n && same > -200000n ? rounds + 1 : 0;
      if (rounds === 100) { skipped += wait; rounds = 0; }
      const user = v.getBigUint64(best, true);
      for (let i = 0; i < 32; i += 8) v.setBigUint64(to + i, 0n, true);
      v.setBigUint64(to, user, true);
      v.setUint32(count, 1, true);
      return 0;
    },
    ...(onOpen && { path_open: (fd, f, p, length, ...rest) => { const r = path_open(fd, f, p, length, ...rest); if (!r) onOpen((names[fd - 3] ?? '') + '/' + new TextDecoder().decode(new Uint8Array(instance.exports.memory.buffer, p, length))); return r; } })
  };
  let code = 0, trap = '';
  try {
    // The compiler can start programs for macros. There are none here.
    instance = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: imports, swiftbrowser: { plugin_spawn: () => -1, plugin_write: () => -1, plugin_read: () => -1, plugin_close() {} } });
    code = wasi.start(instance);
  } catch (e) {
    if (e instanceof TooMuch) return { code: 1, out: out.text, err: err.text, trap: '', tooMuch: true };
    code = 134;
    trap = String(e && e.message || e);
  }
  return { code, out: out.text, err: err.text, trap, tooMuch: false };
}

const SDK = '/sdk/WASI.sdk', LIB = '/sdk/swift.xctoolchain/usr/lib/swift_static', C = SDK + '/lib/wasm32-wasip1';
const COMPILE = ['swift-frontend', '-frontend', '-c', '-target', 'wasm32-unknown-wasip1', '-disable-objc-interop', '-sdk', SDK, '-sysroot', SDK, '-no-color-diagnostics', '-Xcc', '-fno-color-diagnostics', '-diagnostic-style', 'llvm',
  '-empty-abi-descriptor', '-resource-dir', LIB, '-use-static-resource-dir', '-Xcc', '-resource-dir', '-Xcc', LIB + '/clang', '-module-name', 'main', '-module-cache-path', '/tmp/cache', '-swift-version', '6'];
const FOUNDATION = ['-lFoundation', '-lFoundationInternationalization', '-lFoundationEssentials', '-l_FoundationCollections', '-l_FoundationCShims', '-lCoreFoundation', '-l_FoundationICU', '-lswiftObservation', LIB + '/wasi/icu.o'];
const LINK = ['wasm-ld', '-m', 'wasm32', `-L${LIB}/wasi`, '-L' + C, C + '/crt1-command.o', LIB + '/wasi/wasm32/swiftrt.o', '/work/main.o'];
const LIBRARIES = ['-lswiftSynchronization', '-lswiftSwiftOnoneSupport', '-lswiftCore', '-lswift_Concurrency', '-lswift_StringProcessing', '-lswift_RegexParser', '-lswiftRegexBuilder', '-lswift_Builtin_float', '-lswiftWASILibc', '-ldl', '-lc++', '-lc++abi', '-lm',
  '-lwasi-emulated-mman', '-lwasi-emulated-signal', '-lwasi-emulated-process-clocks', '-lwasi-emulated-getpid', '--error-limit=0', '--threads=1', '--strip-debug', '--global-base=4096', '--table-base=4096', '-z', 'stack-size=1048576', '-lc',
  LIB + '/clang/lib/wasip1/libclang_rt.builtins-wasm32.a', '-o', '/work/main.wasm'];
export const usesFoundation = files => Object.values(files).some(f => /^\s*import (?:struct |class |func )?Foundation\b/m.test(f));
/** A file with `@main` has no lines outside of its types. swiftc finds that out by itself when it gets only one file. */
export const libraryFlag = files => (Object.keys(files).length === 1 && /^\s*@main\b/m.test(Object.values(files)[0]) ? ['-parse-as-library'] : []);

/** The messages of the compiler as [{ level, line, column, message, text, own }]. `own` is false when the place is not in the learner's main.swift. */
export function readMessages(log, source) {
  const found = [], lines = source.split('\n').length;
  let skip = false;
  for (const row of log.replace(/\r/g, '').split('\n')) {
    const m = /^(\S*?)([\w.]+\.swift):(\d+):(\d+): (error|warning|note): (.*)$/.exec(row) || (/^(?:<unknown>:0: )?(error|warning): /.test(row) && ['', '', '', 0, 0, ...row.replace(/^<unknown>:0: /, '').split(/: (.*)/s)]);
    if (!m) { if (found.length && !skip) found.at(-1).text += '\n' + row; continue; }
    const [, , file, line, column, level, message] = m, own = !file || (file === 'main.swift' && Number(line) <= lines);
    // A note about the code around the learner's file would only confuse.
    if (level === 'note') { skip = !own || !found.length; if (!skip) found.at(-1).text += `\n${file}:${line}:${column}: note: ${message}`; continue; }
    skip = false;
    found.push({ level, line: Number(line), column: Number(column), message: clean(message), text: (file ? `${file}:${line}:${column}: ` : '') + `${level}: ${clean(message)}`, own });
  }
  // The same error can come twice.
  return found.map(m => ({ ...m, text: clean(m.text).trimEnd() })).filter((m, i, all) => all.findIndex(x => x.line === m.line && x.column === m.column && x.message === m.message) === i);
}
/** Foundation for WebAssembly can't write a file in one step. The replacements are as long as the words, so all places stay right. */
const notAtomic = s => s.replace(/\batomically: true\b/g, 'atomically: 1==0').replace(/\boptions: \.atomic\b/g, 'options: [     ]');
const clean = s => s.replace(/atomically: 1==0/g, 'atomically: true').replace(/options: \[ {5}\]/g, 'options: .atomic').replace(/\bzzExpct\b/g, '#expect').replace(/\bzzRequir\b/g, '#require').replace(/~~/g, '==').replace(/!~/g, '!=');

/** What a crashed program says. */
export function crashText(err, trap) {
  if (/call stack|recursion|out of bounds/i.test(trap || '')) return 'Fatal error: stack overflow (a function calls itself without an end)';
  const text = err.replace(/^\S*?(?:main\/)?(main|Code|Checks)\.swift:/gm, '$1.swift:').replace(/^\S*\/(\w+\.swift):\d+: (?=Fatal error)/gm, '').replace(/^\n?(?:\*\*\* .*|Current stack trace:[\s\S]*)$/gm, '').trim();
  return text || 'Fatal error: this step is not allowed, for example a number that is too big or too small for its type';
}

/** What `start` of the grader gives, from the raw result of a program. */
export function readAnswer(r, ask) {
  const at = r.out.indexOf('\x02'), out = ask && at >= 0 ? r.out.slice(at + 1) : r.out, m = /\x01([\s\S]*)\x03$/.exec(out); // eslint-disable-line no-control-regex
  return { code: r.code, out: m ? out.slice(0, m.index) : out, err: r.err, answer: m?.[1], tooMuch: r.tooMuch };
}
/** The grader asks for a check with its number, or for the program itself with `main0`. */
export const programArgs = ({ ask = '', args = [] }) => (/^\d/.test(ask) ? ['--zz', ask] : args);

/**
 * `tools`: { frontend, linker: WebAssembly.Module, core: { path: bytes }, foundation(): Promise<{ path: bytes }> }. Paths start with sdk/, cache/ or zones/.
 * `onBuilt` is told when a program is ready. `onOpen` is for scripts/build_swift_runtime.mjs.
 */
export function makeSwift(tools, { onBuilt = () => {}, onOpen } = {}) {
  const all = tree({}, true), cacheOf = () => all.get('cache')?.contents ?? new Map();
  const add = files => { merge(all, tree(files, true)); };
  add(tools.core);
  let foundation;

  async function compile(given) {
    const files = Object.fromEntries(Object.entries(given).map(([name, text]) => [name, notAtomic(text)])), work = tree(files), more = usesFoundation(files);
    if (more) { foundation ??= tools.foundation().then(add); await foundation; }
    const cache = new Directory(cacheOf()), folders = { '/': new Map(), '/sdk': all.get('sdk').contents, '/work': work, '/tmp': new Map([['cache', cache]]) }, env = ['TMPDIR=/tmp'];
    const compiled = await start(tools.frontend, [...COMPILE, ...libraryFlag(files), ...Object.keys(files).map(n => '/work/' + n), '-o', '/work/main.o'], { folders, env, onOpen });
    if (compiled.code) return { log: compiled.err + (compiled.trap ? '\nerror: the compiler stopped: ' + compiled.trap : ''), cache };
    const linked = await start(tools.linker, [...LINK, ...(more ? FOUNDATION : []), ...LIBRARIES], { folders, env, onOpen });
    if (linked.code) return { log: 'error: ' + (linked.err || linked.trap).trim(), cache };
    return { log: compiled.err, wasm: work.get('main.wasm').data, cache };
  }
  async function build({ files }, source) {
    const { log, wasm } = await compile(files), messages = readMessages(log, source);
    if (!wasm) return { messages: messages.some(m => m.level === 'error') ? messages : [{ level: 'error', line: 0, own: true, message: 'The compiler stopped.', text: log || 'The compiler stopped.' }] };
    const program = { module: await WebAssembly.compile(wasm), zones: usesFoundation(files) ? all.get('zones').contents : new Map() };
    onBuilt();
    return { program, messages };
  }
  async function run(program, options) {
    const { ask, stdin, files = {}, onText } = options;
    const r = await start(program.module, ['main', ...programArgs(options)], { folders: { '/': tree(files), '/usr/share/zoneinfo': program.zones }, stdin, onText, env: ['PWD=/', 'HOME=/'] });
    return readAnswer({ ...r, err: r.code ? crashText(r.err, r.trap) : r.err }, ask);
  }
  return { ...makeGrader({ harness, build, start: run }), compile };
}

/** The files of a pack from scripts/build_swift_runtime.mjs. */
export function unpack(bytes) {
  const size = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true), files = {};
  let at = 4 + size;
  for (const [name, length] of JSON.parse(new TextDecoder().decode(bytes.subarray(4, at)))) { files[name] = bytes.subarray(at, at + length); at += length; }
  return files;
}
