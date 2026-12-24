/* global process */
/**
 * The C# of the lesson page, in Node: `node scripts/build_csharp_runtime.mjs` makes its files.
 * It runs in worker threads, because a program without an end can only be stopped with its thread.
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { gunzipSync } from 'node:zlib';
import { finish, makeCsharp, startDotnet } from '../js/engine/csharp/core.js';
import { RUNTIME } from '../js/engine/csharp/version.js';

const folder = fileURLToPath(new URL(`../public/csharp-runtime/${RUNTIME}/`, import.meta.url));

if (!isMainThread) {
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

/** Checks that ended .NET (a full stack, Environment.Exit) are over. The next ones run in a new one. */
async function gradeAll(post, source, cases) {
  let r = await post('grade', [source, cases]);
  while (r.dead) r = r.next < cases.length ? await post('grade', [source, cases, undefined, r.next, r.results]) : finish(r.results);
  return r;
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
    grade: (source, cases) => gradeAll(post, source, cases),
    end: stop
  };
}

/** Builds the Runner for the installed .NET once. Resolves with its path. */
export function buildNative() {
  const project = fileURLToPath(new URL('csharp/native/', import.meta.url)), out = path.join(tmpdir(), 'gc-csharp-native'), dll = path.join(out, 'native.dll');
  const sources = ['native/Native.cs', 'native/native.csproj', 'runner/Runner.cs', 'runner/Trace.cs', 'web/Web.cs', 'web/Tests.cs'].map(f => statSync(path.join(project, '..', f)).mtimeMs);
  if (existsSync(dll) && statSync(dll).mtimeMs > Math.max(...sources)) return dll;
  const temp = mkdtempSync(path.join(tmpdir(), 'gc-csharp-build-'));
  try { execFileSync('dotnet', ['build', project, '-c', 'Release', '-o', out, '--artifacts-path', temp], { encoding: 'utf8', env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1' } }); } catch (e) { throw new Error(e.stdout + e.stderr); } finally { rmSync(temp, { recursive: true, force: true }); }
  return dll;
}

/** The same as csharpThread, with the installed .NET. A job over `limit` ms ends the process. */
export function csharpNative(dll, limit = 30000) {
  let child, ready, waiting;
  const stop = () => { child?.kill('SIGKILL'); child = undefined; };
  function begin() {
    const home = mkdtempSync(path.join(tmpdir(), 'gc-csharp-'));
    mkdirSync(path.join(home, 'work'));
    const mine = child = spawn('dotnet', [dll, home], { stdio: ['pipe', 'pipe', 'pipe'] });
    let errors = '', seq = 0;
    waiting = new Map();
    mine.stderr.on('data', d => { errors = (errors + d).slice(0, 3000); });
    mine.stdin.on('error', () => {});
    mine.on('exit', code => { rmSync(home, { recursive: true, force: true }); if (child === mine) child = undefined; waiting.forEach(w => w.reject(Object.assign(new Error('exit ' + code + ' ' + errors), { status: code }))); });
    ready = makeCsharp({
      files: { base: [], web: [] }, load: () => {}, lastErrors: () => errors,
      start: async write => {
        const calls = waiting;
        createInterface({ input: mine.stdout }).on('line', line => {
          const m = JSON.parse(line);
          if (m.text !== undefined) { try { write(m.text); } catch (e) { calls.forEach(w => w.reject(e)); stop(); } return; }
          const w = calls.get(m.id);
          calls.delete(m.id);
          if (m.error) w.reject(new Error(m.error)); else w.resolve(m.value);
        });
        return { base: [], runner: new Proxy({}, { get: (_, method) => (...args) => new Promise((resolve, reject) => { const id = ++seq; calls.set(id, { resolve, reject }); mine.stdin.write(JSON.stringify({ id, method, args }) + '\n'); }) }) };
      }
    });
  }
  async function post(type, args) {
    if (!child) begin();
    const engine = await ready;
    let timer;
    const late = new Promise(resolve => { timer = setTimeout(() => { stop(); resolve({ fail: 'timeout', ok: false, results: [] }); }, limit); });
    const r = await Promise.race([engine[type](...args).catch(e => ({ crash: String(e && e.stack || e) })), late]);
    clearTimeout(timer);
    if (r.dead || r.tooMuch) stop();
    return r;
  }
  return { run: (...args) => post('run', args), grade: (source, cases) => gradeAll(post, source, cases), end: stop };
}
