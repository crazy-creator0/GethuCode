/** Java worker: loads the compiler from the CDN once, then runs one job at a time. */
import { createJava, traceJava, gradeJava } from './core.js';
import { checkFiles } from '../checkFiles.js';
import { JAVA_FILES } from '../engineHashes.js';

let java = null;

async function bytes(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Download failed (' + r.status + ')');
  return new Int8Array(await r.arrayBuffer());
}

function start(base) {
  if (!java) {
    java = checkFiles(base, JAVA_FILES).then(() => Promise.all([
      import(/* @vite-ignore */ base + 'compiler.wasm-runtime.js'),
      bytes(base + 'compiler.wasm'), bytes(base + 'compile-classlib-teavm.bin'), bytes(base + 'runtime-classlib-teavm.bin')
    ])).then(function (r) { return createJava(r[0].load, r[1], r[2], r[3]); });
    java.catch(function () { java = null; });
  }
  return java;
}

self.onmessage = async function (e) {
  const { id, base, type, code, stdin, tests } = e.data;
  let engine;
  try { engine = await start(base); } catch (err) { self.postMessage({ id, fail: 'engine', msg: String(err && err.message || err) }); return; }
  self.postMessage({ id, ready: true });
  if (type === 'warm') { self.postMessage({ id, data: true }); return; }
  try {
    self.postMessage({ id, data: type === 'grade' ? await gradeJava(engine, code, tests) : await traceJava(engine, code, stdin) });
  } catch (err) { self.postMessage({ id, fail: 'run', msg: String(err && err.message || err) }); }
};
