/* global process */
/**
 * The C# of the lesson page, in Node: `node scripts/build_csharp_runtime.mjs` makes its files.
 * It runs in worker threads, because a program without an end can only be stopped with its thread.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { gunzipSync } from 'node:zlib';
import { finish } from '../js/engine/csharp/core.js';
import { RUNTIME } from '../js/engine/csharp/version.js';

const folder = fileURLToPath(new URL(`../public/csharp-runtime/${RUNTIME}/`, import.meta.url));

if (!isMainThread) {
  const { makeCsharp, startDotnet } = await import('../js/engine/csharp/core.js');
  const get = async name => new Uint8Array(gunzipSync(readFileSync(folder + name + '.gz')));
  const files = JSON.parse(readFileSync(folder + 'files.json', 'utf8'));
  const { dotnet } = await import(pathToFileURL(folder + 'dotnet.js').href);
  let errors = '';
  const csharp = await makeCsharp({ files, load: name => get('web/' + name), lastErrors: () => errors, start: write => startDotnet({ dotnet, get, files, write, printErr: line => { errors = (errors + line).slice(0, 2000); } }) });
  process.on('uncaughtException', () => {}); // a dead runtime still has timers
  parentPort.on('message', async ({ id, type, args }) => {
    try { parentPort.postMessage({ id, data: await csharp[type](...args) }); } catch (e) { parentPort.postMessage({ id, data: { crash: String(e && e.stack || e) } }); }
  });
}

/** One thread with { run(source, stdin, files), grade(source, cases), end() }. A job over `limit` ms gives { fail: 'timeout' }. */
export function csharpThread(limit = 30000) {
  let worker, seq = 0, jobs = 0;
  const stop = () => { worker?.terminate(); worker = undefined; jobs = 0; };
  const post = (type, args) => new Promise(resolve => {
    if (++jobs > 60) stop();
    worker ??= new Worker(new URL(import.meta.url));
    const id = ++seq, mine = worker;
    const done = value => { clearTimeout(timer); mine.off('message', listen); if (value.dead) stop(); resolve(value); };
    const listen = m => { if (m.id === id) done(m.data); };
    const timer = setTimeout(() => { stop(); done({ fail: 'timeout', ok: false, results: [] }); }, limit);
    mine.on('message', listen);
    mine.postMessage({ id, type, args });
  });
  return {
    run: (...args) => post('run', args),
    async grade(source, cases) {
      let r = await post('grade', [source, cases]);
      while (r.dead) r = r.next < cases.length ? await post('grade', [source, cases, undefined, r.next, r.results]) : finish(r.results);
      return r;
    },
    end: stop
  };
}
