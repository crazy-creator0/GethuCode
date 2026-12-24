/** Rust worker: loads the compiler and the standard library once, then runs one job at a time. */
import { unzip } from '../workerClient.js';
import { makeRust } from './core.js';

let rust = null;

/** The compiled compiler goes to the page, which hands it to the next worker. */
function load(base, keep) {
  rust ??= (async () => {
    const [module, packed, index] = await Promise.all([
      keep?.module || unzip(base + 'rustc.wasm.gz').then(b => WebAssembly.compile(b)),
      unzip(base + 'sysroot.bin.gz'),
      fetch(base + 'files.json').then(r => r.json())
    ]);
    if (!keep) self.postMessage({ keep: { module } });
    return makeRust({ rustc: module, sysroot: Object.fromEntries(index.map(([path, from, size]) => [path, packed.subarray(from, from + size)])) });
  })();
  rust.catch(() => { rust = null; });
  return rust;
}

self.onmessage = async e => {
  const { id, base, keep, type, code, stdin, files, tests } = e.data;
  let ready;
  try { ready = await load(base, keep); } catch (err) { self.postMessage({ id, fail: 'engine', msg: String(err && err.message || err) }); return; }
  self.postMessage({ id, ready: true });
  try {
    const data = type === 'grade' ? await ready.grade(code, tests, (results, at) => self.postMessage({ id, results, at }))
      : type === 'run' ? await ready.run(code, stdin, files, text => self.postMessage({ id, text })) : {};
    self.postMessage({ id, data });
  } catch (err) { self.postMessage({ id, fail: 'engine', msg: String(err && err.message || err) }); }
};
