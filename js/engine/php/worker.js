/** PHP worker: loads PHP from the CDN once, then runs one job at a time. Every run gets a fresh PHP from the saved parts. */
import { runPhp, gradePhp } from './core.js';
import { collect } from './output.js';
import { checkFiles } from '../checkFiles.js';
import { PHP_FILES } from '../engineHashes.js';

// The web build of PHP asks for a page. It needs none of it, only the names.
self.window = self;
self.document = self.document || { currentScript: null, baseURI: self.location.href, addEventListener() {}, createElement: () => ({}) };

let parts = null;

/** Every file is downloaded once. The WebAssembly is also compiled only once, and the page hands it to the next worker. */
function load(cdn, compiled) {
  if (parts) return parts;
  parts = (async () => {
    await checkFiles(cdn, PHP_FILES);
    const [{ PhpWeb }, mb, sqlite] = await Promise.all(['php-wasm@0.2.0/PhpWeb.mjs', 'php-wasm-mbstring@0.2.0/index.mjs', 'php-wasm-sqlite@0.2.0/index.mjs']
      .map(path => import(/* @vite-ignore */ cdn + path)));
    const libs = [mb, sqlite].flatMap(m => m.getLibs({ phpVersion: '8.4' }));
    const sharedLibs = await Promise.all(libs.map(async lib => {
      const r = await fetch(lib.url);
      if (!r.ok) throw new Error('Download failed (' + r.status + ')');
      return { ...lib, url: URL.createObjectURL(await r.blob()) };
    }));
    let module = compiled;
    const make = async () => {
      const php = new PhpWeb({
        version: '8.4', sharedLibs, autoTransaction: false,
        instantiateWasm(imports, done) {
          const start = m => WebAssembly.instantiate(m, imports).then(instance => done(instance, m));
          if (module) { start(module); return {}; }
          fetch(wasmUrl).then(r => WebAssembly.compileStreaming(r)).then(m => { module = m; self.postMessage({ compiled: m }); return start(m); });
          return {};
        }
      });
      return { php, output: collect(php) };
    };
    const glue = await (await fetch(cdn + 'php-wasm@0.2.0/php8.4-web.mjs')).text();
    const wasmUrl = cdn + 'php-wasm@0.2.0/' + /[0-9a-f]{40}\.wasm/.exec(glue)[0];
    return make;
  })();
  parts.catch(() => { parts = null; });
  return parts;
}

self.onmessage = async e => {
  const { id, base, compiled, type, code, stdin, files, tests } = e.data;
  let make;
  try {
    make = await load(base, compiled);
    if (type === 'warm' || !self.warm) { const { php } = await make(); await php.binary; self.warm = true; }
  } catch (err) { self.postMessage({ id, fail: 'engine', msg: String(err && err.message || err) }); return; }
  // Every PHP that starts gets the full time: an exercise can have many requests.
  const start = () => { self.postMessage({ id, ready: true }); return make(); };
  try {
    self.postMessage({ id, data: type === 'warm' ? true : type === 'grade' ? await gradePhp(start, code, tests) : await runPhp(start, code, stdin, files) });
  } catch (err) { self.postMessage({ id, fail: 'run', msg: String(err && err.message || err) }); }
};
