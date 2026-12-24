/* global process */
/** Ruby for the check scripts: the engine of the page in Node, and the installed Ruby with the same boot file. */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { BOOT } from '../js/engine/ruby/boot.js';
import { RUNTIME } from '../js/engine/ruby/version.js';

const folder = fileURLToPath(new URL(`../public/ruby-runtime/${RUNTIME}/`, import.meta.url));
const unzip = name => gunzipSync(readFileSync(folder + name));

export async function pageRuby() {
  const { makeRuby } = await import('../js/engine/ruby/core.js');
  return makeRuby({
    module: await WebAssembly.compile(unzip('ruby.wasm.gz')),
    gems: async () => JSON.parse(unzip('gems.json.gz')),
    sqlite: async () => { const m = { exports: {} }; new Function('module', 'exports', 'require', '__dirname', readFileSync(folder + 'sql-wasm.js', 'utf8'))(m, m.exports, undefined, ''); return m.exports({ wasmBinary: unzip('sql-wasm.wasm.gz') }); }
  });
}

if (!isMainThread) {
  const ruby = pageRuby();
  parentPort.on('message', async ({ id, name, args }) => {
    try { parentPort.postMessage({ id, data: await (await ruby)[name](...args) }); } catch (e) { parentPort.postMessage({ id, data: { fail: String(e && e.stack || e) } }); }
  });
}

/** The page engine in a thread of its own, so that an endless loop can be stopped. */
export function rubyThread(limit = 20000) {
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

/** The installed Ruby. RUBY names another one than the first in the PATH. */
export async function nativeRuby(limit = 20000) {
  const { grader } = await import('../js/engine/ruby/core.js');
  return grader((source, job, { files = {}, impl, stdin = '' } = {}) => new Promise(resolve => {
    const root = mkdtempSync(path.join(tmpdir(), 'ruby-check-')), app = path.join(root, 'app'), page = path.join(root, 'page');
    mkdirSync(app); mkdirSync(page);
    for (const [name, content] of Object.entries({ ...files, 'main.rb': source })) { mkdirSync(path.dirname(path.join(app, name)), { recursive: true }); writeFileSync(path.join(app, name), content); }
    writeFileSync(page + '/job.json', JSON.stringify(job));
    writeFileSync(page + '/boot.rb', BOOT);
    if (impl !== undefined) writeFileSync(page + '/impl.rb', impl);
    const child = spawn(process.env.RUBY || 'ruby', ['-EUTF-8', page + '/boot.rb'], { cwd: app, env: { ...process.env, PAGE_DIR: page, APP_DIR: app, LANG: 'C.UTF-8' } });
    let out = '', err = '', late = false;
    child.stdout.setEncoding('utf8').on('data', d => { out += d; if (out.length > 200000) child.kill('SIGKILL'); });
    child.stderr.setEncoding('utf8').on('data', d => { err += d; });
    child.stdin.on('error', () => {});
    child.stdin.end(stdin);
    const timer = setTimeout(() => { late = true; child.kill('SIGKILL'); }, limit);
    child.on('close', code => {
      clearTimeout(timer);
      const file = page + '/answer.json';
      const answer = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { code: code ?? 1, err: late ? 'timeout' : err };
      rmSync(root, { recursive: true, force: true });
      resolve({ ...answer, out, warnings: err, ...(out.length > 200000 && { tooMuch: true }) });
    });
  }));
}
