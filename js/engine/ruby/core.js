/**
 * Runs Ruby for the lesson examples and the exercises: the official Ruby as WebAssembly, with Sinatra, Minitest and SQLite.
 * No DOM here: js/engine/ruby/worker.js uses it in the browser, scripts/ruby_engine.mjs in Node.
 * Every program and every check gets a new Ruby. Threads and the network don't exist here.
 */
import { File, OpenFile, PreopenDirectory, Directory, WASI, wasi as defs } from '@bjorn3/browser_wasi_shim';
import { RubyVM } from '@ruby/wasm-wasi/dist/vm';
import { BOOT, SOCKET, SQLITE } from './boot.js';

const MAX_OUTPUT = 200000;
const bytes = s => new TextEncoder().encode(s);
const text = b => new TextDecoder().decode(b);
const usesWeb = source => /^\s*require ['"](?:sinatra|rack)/m.test(source);
const usesSql = source => /^\s*require ['"]sqlite3['"]/m.test(source);

/** `// try:` of the other languages is `# try: POST /rooms {"beds": 2} with X-Key: b and Accept: c` here. */
export function tryLines(source) {
  return [...source.matchAll(/^# try: ([A-Z]+) (\S+)(?: (?!with )(.*?))?(?: with (.+))?$/gm)].map(([, method, url, body, headers]) => ({
    method, url, ...(body ? { body } : {}),
    headers: Object.fromEntries((headers || '').split(' and ').filter(Boolean).map(h => { const i = h.indexOf(':'); return [h.slice(0, i).trim(), h.slice(i + 1).trim()]; }))
  }));
}

/** `{ 'a/b.txt': 'text' }` as folders. */
function tree(files) {
  const root = new Map();
  for (const [path, content] of Object.entries(files)) {
    const parts = path.split('/'), name = parts.pop();
    let at = root;
    for (const p of parts) { if (!at.has(p)) at.set(p, new Directory(new Map())); at = at.get(p).contents; }
    at.set(name, new File(typeof content === 'string' ? bytes(content) : content));
  }
  return root;
}

class Output extends OpenFile {
  constructor(write) { super(new File([])); this.write = write; }
  fd_fdstat_get() { const stat = new defs.Fdstat(defs.FILETYPE_CHARACTER_DEVICE, 0); stat.fs_rights_base = BigInt(defs.RIGHTS_FD_WRITE); return { ret: 0, fdstat: stat }; }
  fd_filestat_get() { return { ret: 0, filestat: new defs.Filestat(0n, defs.FILETYPE_CHARACTER_DEVICE, 0n) }; }
  fd_write(data) { this.write(data.slice()); return { ret: 0, nwritten: data.byteLength }; }
}

/** SQLite for the class SQLite3::Database in boot.js. Gives and takes JSON. */
function sqlFor(SQL) {
  const open = [];
  return (id, what, sql, binds) => {
    const db = open[id];
    try {
      if (what === 'open') { open.push(new SQL.Database()); return JSON.stringify({ id: open.length - 1 }); }
      if (!db) return JSON.stringify({ error: 'cannot use a closed database' });
      if (what === 'close') { db.close(); open[id] = null; return '{}'; }
      if (what === 'batch') { db.exec(sql); return '{}'; }
      const values = JSON.parse(binds);
      const statement = db.prepare(sql);
      try {
        statement.bind(Array.isArray(values) ? values : Object.fromEntries(Object.entries(values).flatMap(([k, v]) => [[':' + k, v], ['@' + k, v], ['$' + k, v]])));
        const rows = [];
        while (statement.step()) rows.push(statement.get().map(v => (v instanceof Uint8Array ? text(v) : v)));
        return JSON.stringify({ rows, columns: statement.getColumnNames() });
      } finally { statement.free(); }
    } catch (e) { return JSON.stringify({ error: String(e.message || e) }); }
  };
}

/** `tools`: { module: WebAssembly.Module, gems(): Promise<{ path: text }>, sqlite(): Promise<the module of sql.js> } */
export function makeRuby(tools) {
  let gems = null, sql = null;

  /** One Ruby for one job. Resolves the answer of boot.js with { out }. */
  async function once(source, job, { files = {}, impl, stdin = '' } = {}, onWrite) {
    if (usesWeb(source)) gems ??= await tools.gems();
    if (usesSql(source)) sql ??= await tools.sqlite();
    let out = '', err = '', tooMuch = false;
    const decoder = new TextDecoder();
    const write = data => {
      const t = decoder.decode(data, { stream: true });
      out += t;
      if (t) onWrite?.(t);
      if (out.length > MAX_OUTPUT) { tooMuch = true; throw new Error('It printed without an end.'); }
    };
    const page = new Map([['job.json', new File(bytes(JSON.stringify(job)))], ['boot.rb', new File(bytes(BOOT))]]);
    if (impl !== undefined) page.set('impl.rb', new File(bytes(impl)));
    const root = new Map([
      ['app', new Directory(tree({ ...files, 'main.rb': source }))],
      ['page', new Directory(page)],
      ['tmp', new Directory(new Map())],
      ['gems', new Directory(usesWeb(source) ? tree(gems) : new Map())],
      ['shim', new Directory(tree({ 'sqlite3.rb': SQLITE, 'socket.rb': SOCKET }))]
    ]);
    const wasi = new WASI([], ['PAGE_DIR=/page', 'APP_DIR=/app', 'HOME=/tmp', 'LANG=C.UTF-8'], [
      new OpenFile(new File(bytes(stdin))), new Output(write), new Output(data => { err += text(data); }), new PreopenDirectory('/', root)
    ], { debug: false });
    globalThis.pageSql = usesSql(source) ? sqlFor(sql) : undefined;
    try {
      const { vm } = await RubyVM.instantiateModule({ module: tools.module, wasip1: wasi, args: ['ruby.wasm', '-EUTF-8', '-I/gems', '-I/shim', '-e_=0'] });
      vm.eval("load '/page/boot.rb'");
    } catch (e) {
      if (tooMuch) return { out, code: 1, tooMuch };
      const message = String(e && e.message || e);
      if (!page.has('answer.json')) return { out, code: 1, err: /stack|recursion/i.test(message + e?.name) ? 'stack level too deep (SystemStackError). A method calls itself without an end.' : (err || message).slice(0, 2000) };
    }
    const answer = page.get('answer.json');
    return { ...(answer ? JSON.parse(text(answer.data)) : { code: 1, err: err || 'Ruby ended without an answer.' }), out, warnings: err };
  }
  return { ...grader(once), warm: async source => { if (usesWeb(source)) gems ??= await tools.gems(); if (usesSql(source)) sql ??= await tools.sqlite(); } };
}

const tidy = s => s.trim().split('\n').map(l => l.trimEnd()).join('\n');
const wanted = tc => tc.impl !== undefined ? (tc.fails ? 'Your tests fail.' : 'Your tests pass.') : tc.stdout !== undefined ? tidy(tc.stdout) : tc.web ? tc.expected.join('\n') : tc.expected;

/** run and grade, the same for the page and the installed Ruby. `once(source, job, extra, onWrite)` starts one Ruby. */
export function grader(once) {
  /** Runs an example. A line `# args: a.csv 5` fills ARGV. Resolves { out, err, code }, with { answers } for `# try:` lines and { tests } for Minitest classes. */
  async function run(source, stdin = '', files = {}, onWrite) {
    const requests = tryLines(source);
    const r = await once(source, { type: 'run', requests, args: source.match(/^# args: (.+)$/m)?.[1].split(' ') }, { stdin, files }, onWrite);
    return { ...r, warnings: undefined, answers: r.answers?.map((a, i) => ({ ...a, request: requests[i] })) };
  }

  /**
   * Grades an exercise. A test case has one of these:
   *   run       Ruby code, `expected` is what `p` prints for its value. An exception gives "Type: message"
   *   stdout    what the program prints, with `stdin`, `args` and `files`; `code` is the exit code (default 0)
   *   web       a list of [method, url, body?, headers?] for a Sinatra or Rack program; `expected` is a list of "status body", with
   *             `header: 'X-A'` of "status [value] body". `$name` in a Cookie header stands for the last value of the cookie `name`
   *   impl      code that the learner's Minitest classes check; `fails: true` when they must find something wrong
   * `progress(results, i)` is called before every check.
   */
  async function grade(source, cases, progress = () => {}) {
    const results = cases.map(tc => ({ pass: false, expected: wanted(tc), actual: undefined }));
    for (let i = 0; i < cases.length; i++) {
      const tc = cases[i];
      progress(results, i);
      let actual, r;
      if (tc.impl !== undefined) {
        r = await once(source, { type: 'tests' }, { impl: tc.impl });
        const bad = (r.tests || []).filter(t => !t.ok);
        actual = r.code ? undefined : !r.tests.length ? 'There is no method test_... in a Minitest class yet.' : bad.length ? 'Your tests fail.' : 'Your tests pass.';
        r.notes = bad.map(t => '✗ ' + t.name + '\n' + t.error).join('\n');
      } else if (tc.web) {
        r = await once(source, { type: 'web', requests: tc.web.map(([method, url, body, headers]) => ({ method, url, body: body === undefined || body === null ? '' : typeof body === 'string' ? body : JSON.stringify(body), headers: headers || {} })) }, { files: tc.files });
        actual = r.answers?.map(a => (a.status + (tc.header ? ' [' + (a.headers[tc.header] || '').replace(/=[0-9a-f]{32,}\b/i, '=...') + ']' : '') + ' ' + a.out).trim()).join('\n');
      } else if (tc.stdout !== undefined) {
        r = await once(source, { type: 'run', requests: [], args: tc.args }, { stdin: tc.stdin, files: tc.files });
        if (!r.tooMuch) actual = tidy(r.out) + (r.code !== (tc.code ?? 0) ? '\n(exit code ' + r.code + ')' + (r.err ? '\n' + r.err : '') : '');
      } else {
        r = await once(source, { type: 'value', check: tc.run }, { files: tc.files });
        actual = r.value;
      }
      const notes = r.notes ?? [r.out && tc.stdout === undefined ? r.out.trim() : '', tc.web ? r.err : ''].filter(Boolean).join('\n');
      results[i] = { ...results[i], actual: r.tooMuch ? 'It printed without an end.' : actual ?? (r.err || 'The program ended with exit code ' + r.code + '.'), notes: (notes || '').slice(0, 3000) };
      results[i].pass = results[i].actual === results[i].expected;
      // A file that Ruby can't read fails every check in the same way: say it once.
      if (/syntax errors? found/.test(r.err || '')) return { ok: false, results: [], syntax: r.err };
    }
    return { ok: results.every(r => r.pass), results: results.map((r, index) => ({ index, ...r })) };
  }
  return { run, grade };
}
