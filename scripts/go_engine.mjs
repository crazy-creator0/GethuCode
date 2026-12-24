/**
 * The Go of the lesson page, in Node: `node scripts/build_go_runtime.mjs` makes its files.
 * It runs in worker threads, because a Go program without an end can only be stopped with its thread,
 * and because js/engine/go/core.js replaces globals such as `fs`.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { gunzipSync } from 'node:zlib';
import { GO_VERSION } from '../js/engine/go/version.js';

const folder = fileURLToPath(new URL(`../public/go-runtime/${GO_VERSION}/`, import.meta.url));

if (!isMainThread) {
  const { makeGo } = await import('../js/engine/go/core.js');
  const unzip = name => gunzipSync(readFileSync(folder + name + '.gz'));
  (0, eval)(readFileSync(folder + 'wasm_exec.js', 'utf8'));
  const [compile, link] = await Promise.all(['compile.wasm', 'link.wasm'].map(name => WebAssembly.compile(unzip(name))));
  const go = makeGo({ Go: globalThis.Go, compile, link, imports: JSON.parse(readFileSync(folder + 'packages.json', 'utf8')), load: async name => new Uint8Array(unzip('pkg/' + name + '.a')) });
  parentPort.on('message', async ({ id, type, args }) => {
    try { parentPort.postMessage({ id, data: await go[type](...args) }); } catch (e) { parentPort.postMessage({ id, data: { crash: e.stack } }); }
  });
}

/** One thread with { run(source, stdin, files), grade(source, cases), end() }. A job over `limit` ms gives { fail: 'timeout' }. */
export function goThread(limit = 20000) {
  let worker, seq = 0;
  const post = (type, args) => new Promise(resolve => {
    worker ??= new Worker(new URL(import.meta.url));
    const id = ++seq, mine = worker;
    const done = value => { clearTimeout(timer); mine.off('message', listen); resolve(value); };
    const listen = m => { if (m.id === id) done(m.data); };
    const timer = setTimeout(() => { mine.terminate(); worker = undefined; done({ fail: 'timeout', ok: false, results: [] }); }, limit);
    mine.on('message', listen);
    mine.postMessage({ id, type, args });
  });
  return { run: (...args) => post('run', args), grade: (...args) => post('grade', args), end: () => worker?.terminate() };
}
