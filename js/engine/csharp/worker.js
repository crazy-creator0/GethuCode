/** C# worker: loads .NET with the compiler once, then runs one job at a time. */
import { unzip } from '../workerClient.js';
import { makeCsharp, needsLibraries, startDotnet } from './core.js';

let csharp = null;
self.dotnetSidecar = true; // .NET takes a worker with an onmessage handler for one of its own threads and waits forever otherwise

function load(base) {
  if (csharp) return csharp;
  csharp = (async () => {
    const get = name => unzip(base + name + '.gz');
    let errors = '';
    const [files, { dotnet }] = await Promise.all([
      fetch(base + 'files.json').then(r => { if (!r.ok) throw new Error('Download failed (' + r.status + ')'); return r.json(); }),
      import(/* @vite-ignore */ base + 'dotnet.js')
    ]);
    return makeCsharp({ files, load: name => get('web/' + name), lastErrors: () => errors, start: write => startDotnet({ dotnet, get, files, write, printErr: line => { errors = (errors + line).slice(0, 2000); } }) });
  })();
  csharp.catch(() => { csharp = null; });
  return csharp;
}

self.onmessage = async e => {
  const { id, base, type, code, stdin, files, tests, from, before } = e.data;
  let ready;
  try {
    ready = await load(base);
    // Compiling something small warms the compiler up, so the first real run is quick.
    if (type === 'warm') await ready.build([{ name: 'Program.cs', text: 'Console.WriteLine("Hi");' }]);
    else if (needsLibraries(code)) await ready.loadLibraries();
  } catch (err) { self.postMessage({ id, fail: 'engine', msg: String(err && err.message || err) }); return; }
  if (type === 'warm') { self.postMessage({ id, data: true }); return; }
  self.postMessage({ id, ready: true });
  try {
    const data = type === 'grade'
      ? await ready.grade(code, tests, (results, at) => self.postMessage({ id, results, at }), from, before)
      : await ready.run(code, stdin, files, text => self.postMessage({ id, text }));
    self.postMessage({ id, data });
  } catch (err) { self.postMessage({ id, fail: 'run', msg: String(err && err.message || err) }); }
};
