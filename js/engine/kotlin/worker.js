/** Kotlin worker: loads the compiler and the standard library once, then runs one job at a time. */
import { unzip } from '../workerClient.js';
import { makeKotlin } from './core.js';

let kotlin = null, onBuilt = () => {};

function load(base) {
  kotlin ??= (async () => {
    const fetched = async name => { const r = await fetch(base + name); if (!r.ok) throw new Error('Download failed (' + r.status + ')'); return r; };
    const [glue, wasm, library] = await Promise.all([fetched('compiler.js').then(r => r.text()), wholeWasm(base), unzip(base + 'stdlib.bin.gz')]);
    (0, eval)(glue);
    const url = URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' }));
    await self.startKotlin(url);
    while (!self.kotlinCompilerHost) await new Promise(r => setTimeout(r, 20));
    URL.revokeObjectURL(url);
    const answer = JSON.parse(self.kotlinCompilerHost.call('init', await base64(library), ''));
    if (answer.error) throw new Error(answer.error);
    return makeKotlin(self.kotlinCompilerHost, () => onBuilt());
  })();
  kotlin.catch(() => { kotlin = null; });
  return kotlin;
}
/** GitHub has a limit for one file, so the compiler comes in two halves of one gzip file. */
async function wholeWasm(base) {
  const parts = await Promise.all([0, 1].map(i => fetch(base + 'compiler.wasm.gz.' + i).then(r => { if (!r.ok) throw new Error('Download failed (' + r.status + ')'); return r.blob(); })));
  return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
const base64 = bytes => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1));
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(new Blob([bytes]));
});

self.onmessage = async e => {
  const { id, base, type, code, stdin, files, tests } = e.data;
  let ready;
  try { ready = await load(base); } catch (err) { self.postMessage({ id, fail: 'engine', msg: String(err && err.message || err) }); return; }
  // The compiler needs a few seconds, so the clock starts when the program is ready.
  onBuilt = () => self.postMessage({ id, ready: true });
  try {
    const data = type === 'grade' ? await ready.grade(code, tests, (results, at) => self.postMessage({ id, results, at }))
      : type === 'run' ? await ready.run(code, stdin, files, text => self.postMessage({ id, text }))
        : await ready.run('fun main() = println("ready")'); // the first compilation is the slowest one
    self.postMessage({ id, data });
  } catch (err) { self.postMessage({ id, fail: 'run', msg: String(err && err.message || err) }); }
};
