/** Ruby worker: loads Ruby once, then runs one job at a time. */
import { unzip } from '../workerClient.js';
import { makeRuby } from './core.js';

let ruby = null;

/** The compiled Ruby goes to the page, which hands it to the next worker: compiling it again takes a moment. */
function load(base, keep) {
  if (ruby) return ruby;
  ruby = (async () => {
    const module = keep?.ruby || await WebAssembly.compile(await unzip(base + 'ruby.wasm.gz'));
    if (!keep) self.postMessage({ keep: { ruby: module } });
    return makeRuby({
      module,
      gems: async () => JSON.parse(new TextDecoder().decode(await unzip(base + 'gems.json.gz'))),
      sqlite: async () => {
        const [glue, wasmBinary] = await Promise.all([fetch(base + 'sql-wasm.js').then(r => { if (!r.ok) throw new Error('Download failed (' + r.status + ')'); return r.text(); }), unzip(base + 'sql-wasm.wasm.gz')]);
        return (0, eval)('(() => { var module = { exports: {} }, exports = module.exports;' + glue + '\n; return module.exports; })()')({ wasmBinary });
      }
    });
  })();
  ruby.catch(() => { ruby = null; });
  return ruby;
}

self.onmessage = async e => {
  const { id, base, keep, type, code, stdin, files, tests } = e.data;
  let ready;
  try {
    ready = await load(base, keep);
    if (type !== 'warm') await ready.warm(code);
  } catch (err) { self.postMessage({ id, fail: 'engine', msg: String(err && err.message || err) }); return; }
  if (type === 'warm') { self.postMessage({ id, data: true }); return; }
  self.postMessage({ id, ready: true });
  try {
    const data = type === 'grade'
      ? await ready.grade(code, tests, (results, at) => self.postMessage({ id, results, at }))
      : await ready.run(code, stdin, files, text => self.postMessage({ id, text }));
    self.postMessage({ id, data });
  } catch (err) { self.postMessage({ id, fail: 'run', msg: String(err && err.message || err) }); }
};
