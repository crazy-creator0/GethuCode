/* global process */
/** Rust for the check scripts: the engine of the page in Node, and the installed rustc with the same code around the learner's file. */
import { execFile, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { FLAGS, grader, makeRust, readMessages } from '../js/engine/rust/core.js';
import { RUNTIME } from '../js/engine/rust/version.js';

const folder = fileURLToPath(new URL(`../public/rust-runtime/${RUNTIME}/`, import.meta.url));
const unzip = name => gunzipSync(readFileSync(folder + name));

async function pageRust() {
  const packed = unzip('sysroot.bin.gz');
  const sysroot = Object.fromEntries(JSON.parse(readFileSync(folder + 'files.json', 'utf8')).map(([name, from, size]) => [name, new Uint8Array(packed.subarray(from, from + size))]));
  return makeRust({ rustc: await WebAssembly.compile(unzip('rustc.wasm.gz')), sysroot });
}

if (!isMainThread) {
  const rust = pageRust();
  parentPort.on('message', async ({ id, name, args }) => {
    try { parentPort.postMessage({ id, data: await (await rust)[name](...args) }); } catch (e) { parentPort.postMessage({ id, data: { fail: String(e && e.stack || e) } }); }
  });
}

/** The page engine in a thread of its own, so that an endless loop can be stopped. */
export function rustThread(limit = 40000) {
  let worker = null, seq = 0;
  const call = (name, ...args) => new Promise(resolve => {
    worker ??= new Worker(new URL(import.meta.url));
    const id = ++seq, w = worker;
    const timer = setTimeout(() => { w.terminate(); worker = null; resolve({ fail: 'timeout' }); }, limit);
    const got = m => { if (m.id === id) { clearTimeout(timer); w.off('message', got); resolve(m.data); } };
    w.on('message', got);
    w.postMessage({ id, name, args });
  });
  return { run: (...a) => call('run', ...a), grade: (...a) => call('grade', ...a), end: () => worker?.terminate() };
}

/** The installed Rust, with real threads. */
export function nativeRust(limit = 20000) {
  const root = mkdtempSync(path.join(tmpdir(), 'rust-check-'));
  let n = 0;
  return grader({
    native: true,
    build: (source, lines) => new Promise(resolve => {
      const cwd = path.join(root, String(++n));
      mkdirSync(cwd);
      writeFileSync(cwd + '/main.rs', source);
      execFile('rustc', [...FLAGS, 'main.rs', '-o', 'main'], { cwd, maxBuffer: 1e8 }, (error, out, err) => resolve({ program: error ? null : cwd + '/main', messages: readMessages(err, lines) }));
    }),
    start: (program, args, { stdin = '', files = {} } = {}) => new Promise(resolve => {
      const cwd = mkdtempSync(path.join(root, 'run-'));
      for (const [name, content] of Object.entries(files)) { mkdirSync(path.dirname(path.join(cwd, name)), { recursive: true }); writeFileSync(path.join(cwd, name), content); }
      const child = spawn(program, args, { cwd, env: { ...process.env, RUST_BACKTRACE: '0' } });
      let out = '', err = '', late = false;
      child.stdout.setEncoding('utf8').on('data', d => { out += d; if (out.length > 200000) child.kill('SIGKILL'); });
      child.stderr.setEncoding('utf8').on('data', d => { err += d; });
      child.stdin.on('error', () => {});
      child.stdin.end(stdin);
      const timer = setTimeout(() => { late = true; child.kill('SIGKILL'); }, limit);
      child.on('close', code => { clearTimeout(timer); resolve({ code: code ?? 101, out, err: late ? 'timeout' : err, trap: /overflowed its stack/.test(err) ? 'call stack' : '', tooMuch: out.length > 200000 }); });
    })
  });
}
