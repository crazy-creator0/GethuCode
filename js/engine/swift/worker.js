/** Swift worker: loads the compiler, the linker and the standard library once, then runs one job at a time. */
import { unzip } from '../workerClient.js';
import { makeSwift, unpack } from './core.js';

let swift = null, onBuilt = () => {};

const compiled = async url => {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Download failed (' + r.status + ')');
  // The engine of the browser compiles while the file comes in.
  return WebAssembly.compileStreaming(new Response(r.body.pipeThrough(new DecompressionStream('gzip')), { headers: { 'content-type': 'application/wasm' } }));
};
function load(base) {
  swift ??= (async () => {
    const wasm = name => compiled(base + name).catch(() => unzip(base + name).then(WebAssembly.compile)); // some servers unpack the file on the way
    const [frontend, linker, core] = await Promise.all([wasm('frontend.wasm.gz'), wasm('linker.wasm.gz'), unzip(base + 'core.pack.gz')]);
    return makeSwift({ frontend, linker, core: unpack(core), foundation: () => unzip(base + 'foundation.pack.gz').then(unpack) }, { onBuilt: () => onBuilt() });
  })();
  swift.catch(() => { swift = null; });
  return swift;
}

self.onmessage = async e => {
  const { id, base, type, code, stdin, files, tests } = e.data;
  let ready;
  try { ready = await load(base); } catch (err) { self.postMessage({ id, fail: 'engine', msg: String(err && err.message || err) }); return; }
  // Compiling takes a while, so the clock starts when the program is ready.
  onBuilt = () => self.postMessage({ id, ready: true });
  try {
    const data = type === 'grade' ? await ready.grade(code, tests, (results, at) => self.postMessage({ id, results, at }))
      : type === 'run' ? await ready.run(code, stdin, files, text => self.postMessage({ id, text }))
        : await ready.run('print("ready")'); // the first compilation is the slowest one
    self.postMessage({ id, data });
  } catch (err) { self.postMessage({ id, fail: 'run', msg: String(err && err.message || err) }); }
};
