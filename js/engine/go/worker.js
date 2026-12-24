/** Go worker: loads the compiler, the linker and the needed packages once, then runs one job at a time. */
import { makeGo } from './core.js';

let go = null;

async function unzip(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Download failed (' + r.status + ')');
  // Some servers unpack .gz files on the way. Then the bytes don't start like a gzip file.
  const bytes = new Uint8Array(await r.arrayBuffer());
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes;
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}

/** The compiled tools go to the page, which hands them to the next worker: compiling them again takes a second. */
function load(base, compiled) {
  if (go) return go;
  go = (async () => {
    const [glue, imports, compile, link] = await Promise.all([
      fetch(base + 'wasm_exec.js').then(r => { if (!r.ok) throw new Error('Download failed (' + r.status + ')'); return r.text(); }),
      fetch(base + 'packages.json').then(r => r.json()),
      ...['compile', 'link'].map(async name => compiled?.[name] || WebAssembly.compile(await unzip(base + name + '.wasm.gz')))
    ]);
    (0, eval)(glue); // defines the class Go
    if (!compiled) self.postMessage({ compiled: { compile, link } });
    // http.Get inside of a program must reach the server inside of the same program, not the internet.
    self.goFetch = self.fetch;
    self.fetch = undefined;
    return makeGo({ Go: self.Go, compile, link, imports, load: name => { self.fetch = self.goFetch; const p = unzip(base + 'pkg/' + name + '.a.gz'); self.fetch = undefined; return p; } });
  })();
  go.catch(() => { go = null; });
  return go;
}

self.onmessage = async e => {
  const { id, base, compiled, type, code, stdin, files, tests } = e.data;
  let ready;
  try {
    ready = await load(base, compiled);
    await ready.warm(['fmt', 'os', 'encoding/json', ...(type === 'warm' ? [] : ready.importsNeeded(code, tests))]);
  } catch (err) { self.postMessage({ id, fail: 'engine', msg: String(err && err.message || err) }); return; }
  if (type === 'warm') { self.postMessage({ id, data: true }); return; }
  self.postMessage({ id, ready: true });
  try {
    const data = type === 'grade'
      ? await ready.grade(code, tests, (results, at) => self.postMessage({ id, results, at }))
      : await ready.run(code, stdin, files, (fd, text) => self.postMessage({ id, text }));
    self.postMessage({ id, data });
  } catch (err) { self.postMessage({ id, fail: err && /Download failed|fetch/i.test(err.message) ? 'engine' : 'run', msg: String(err && err.message || err) }); }
};
