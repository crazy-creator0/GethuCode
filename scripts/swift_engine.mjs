/* global process */
/** Swift for the check scripts: the engine of the page in Node (24 or newer, --stack-size=60000), and the installed swiftc with the same code around the learner's file. */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import * as harness from '../js/engine/swift/harness.js';
import { crashText, libraryFlag, makeSwift, programArgs, readAnswer, readMessages, unpack } from '../js/engine/swift/core.js';
import { makeGrader } from '../js/engine/testGrader.js';
import { RUNTIME } from '../js/engine/swift/version.js';

const folder = fileURLToPath(new URL(`../public/swift-runtime/${RUNTIME}/`, import.meta.url));

async function pageSwift() {
  const bytes = name => new Uint8Array(gunzipSync(readFileSync(folder + name)));
  const [frontend, linker] = await Promise.all(['frontend', 'linker'].map(name => WebAssembly.compile(bytes(name + '.wasm.gz'))));
  return makeSwift({ frontend, linker, core: unpack(bytes('core.pack.gz')), foundation: async () => unpack(bytes('foundation.pack.gz')) });
}
if (!isMainThread) {
  const swift = pageSwift();
  parentPort.on('message', async ({ id, name, args }) => {
    try { parentPort.postMessage({ id, data: await (await swift)[name](...args) }); } catch (e) { parentPort.postMessage({ id, data: { fail: String(e && e.stack || e) } }); }
  });
}

/** The page engine in a thread of its own, so that an endless loop can be stopped. */
export function swiftThread(limit = 60000) {
  let worker = null, seq = 0;
  const call = (name, ...args) => new Promise(resolve => {
    worker ??= new Worker(new URL(import.meta.url), { resourceLimits: { stackSizeMb: 16 } });
    const id = ++seq, w = worker;
    const timer = setTimeout(() => { w.terminate(); worker = null; resolve({ fail: 'timeout' }); }, limit);
    const got = m => { if (m.id === id) { clearTimeout(timer); w.off('message', got); resolve(m.data); } };
    w.on('message', got);
    w.postMessage({ id, name, args });
  });
  return { run: (...a) => call('run', ...a), grade: (...a) => call('grade', ...a), end: () => worker?.terminate() };
}

/** The installed Swift. SWIFT_HOME is the folder with bin/swiftc. */
export function nativeSwift(home = process.env.SWIFT_HOME, limit = 20000) {
  const root = mkdtempSync(path.join(tmpdir(), 'swift-check-'));
  let n = 0;
  const call = (command, args, { cwd, stdin = '', ms }) => new Promise(resolve => {
    const child = spawn(command, args, { cwd, env: { ...process.env, SWIFT_BACKTRACE: 'enable=no', TZ: 'UTC', LC_ALL: 'C.UTF-8' } });
    let out = '', err = '', late = false;
    const timer = setTimeout(() => { late = true; child.kill('SIGKILL'); }, ms);
    child.stdout.setEncoding('utf8').on('data', t => { out += t; if (out.length > 1e6) child.kill('SIGKILL'); });
    child.stderr.setEncoding('utf8').on('data', t => { err += t; });
    child.stdin.on('error', () => {});
    child.stdin.end(stdin);
    child.on('close', (code, signal) => { clearTimeout(timer); resolve({ code: code ?? (signal === 'SIGKILL' ? 137 : 134), out, err: late ? 'It ran too long.' : err, tooMuch: out.length > 1e6 }); });
  });
  return makeGrader({
    harness,
    async build({ files }, source) {
      const cwd = path.join(root, String(++n));
      mkdirSync(cwd);
      for (const [name, text] of Object.entries(files)) writeFileSync(path.join(cwd, name), text);
      const r = await call(home + '/bin/swiftc', ['-swift-version', '6', '-wmo', '-Onone', '-diagnostic-style', 'llvm', '-no-color-diagnostics', '-module-name', 'main', ...libraryFlag(files), ...Object.keys(files), '-o', 'program'], { cwd, ms: 120000 });
      const messages = readMessages(r.err, source);
      return r.code ? { messages: messages.length ? messages : [{ level: 'error', line: 0, own: true, message: r.err, text: r.err }] } : { program: path.join(cwd, 'program'), messages };
    },
    async start(program, options) {
      const cwd = mkdtempSync(path.join(root, 'run-'));
      for (const [name, text] of Object.entries(options.files || {})) { mkdirSync(path.dirname(path.join(cwd, name)), { recursive: true }); writeFileSync(path.join(cwd, name), text); }
      const r = await call('stdbuf', ['-oL', program, ...programArgs(options)], { cwd, stdin: options.stdin, ms: limit });
      return readAnswer({ ...r, code: r.code === 132 || r.code === 133 ? 134 : r.code, err: r.code ? crashText(r.err) : r.err }, options.ask);
    }
  });
}
