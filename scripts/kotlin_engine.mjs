/* global process, Buffer */
/** Kotlin for the check scripts: the engine of the page in Node (24 or newer), and the installed kotlinc with the same code around the learner's file. */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { grader, makeKotlin } from '../js/engine/kotlin/core.js';
import { RUNTIME } from '../js/engine/kotlin/version.js';

const folder = fileURLToPath(new URL(`../public/kotlin-runtime/${RUNTIME}/`, import.meta.url));

async function pageKotlin() {
  const temp = mkdtempSync(path.join(tmpdir(), 'kotlin-page-'));
  writeFileSync(temp + '/compiler.wasm', gunzipSync(Buffer.concat([0, 1].map(i => readFileSync(folder + `compiler.wasm.gz.${i}`)))));
  writeFileSync(temp + '/compiler.cjs', readFileSync(folder + 'compiler.js'));
  createRequire(import.meta.url)(temp + '/compiler.cjs');
  await globalThis.startKotlin(temp + '/compiler.wasm');
  while (!globalThis.kotlinCompilerHost) await new Promise(r => setTimeout(r, 20));
  const host = globalThis.kotlinCompilerHost, answer = JSON.parse(host.call('init', gunzipSync(readFileSync(folder + 'stdlib.bin.gz')).toString('base64'), ''));
  if (answer.error) throw new Error(answer.error);
  return makeKotlin(host);
}

if (!isMainThread) {
  const kotlin = pageKotlin();
  parentPort.on('message', async ({ id, name, args }) => {
    try { parentPort.postMessage({ id, data: await (await kotlin)[name](...args) }); } catch (e) { parentPort.postMessage({ id, data: { fail: String(e && e.stack || e) } }); }
  });
}

/** The page engine in a thread of its own, so that an endless loop can be stopped. */
export function kotlinThread(limit = 90000) {
  let worker = null, seq = 0, count = 0;
  const call = (name, ...args) => new Promise(resolve => {
    // The compiler never gives its memory back, so a new one takes over from time to time.
    if (++count > 30) { worker?.terminate(); worker = null; count = 1; }
    worker ??= new Worker(new URL(import.meta.url));
    const id = ++seq, w = worker;
    const timer = setTimeout(() => { w.terminate(); worker = null; resolve({ fail: 'timeout' }); }, limit);
    const got = m => { if (m.id === id) { clearTimeout(timer); w.off('message', got); resolve(m.data); } };
    w.on('message', got);
    w.postMessage({ id, name, args });
  });
  return { run: (...a) => call('run', ...a), grade: (...a) => call('grade', ...a), end: () => worker?.terminate() };
}

/** The installed Kotlin. KOTLIN_HOME is the folder with bin/ and lib/. */
export function nativeKotlin(home = process.env.KOTLIN_HOME, limit = 20000) {
  const root = mkdtempSync(path.join(tmpdir(), 'kotlin-check-')), jars = ['kotlin-stdlib', 'kotlinx-coroutines-core-jvm', 'kotlin-test'].map(j => `${home}/lib/${j}.jar`).join(':');
  const env = { ...process.env };
  delete env.JAVA_TOOL_OPTIONS; // Java would print them
  delete env._JAVA_OPTIONS;
  let n = 0, compiler = null;
  const waiting = [];
  const server = () => {
    const child = spawn('java', ['-Xmx2g', '-cp', `${home}/lib/kotlin-compiler.jar`, fileURLToPath(new URL('KotlinServer.java', import.meta.url)), jars], { env, stdio: ['pipe', 'pipe', 'ignore'] });
    createInterface({ input: child.stdout }).on('line', code => waiting.shift()(Number(code)));
    child.on('close', () => waiting.splice(0).forEach(done => done(98)));
    return child;
  };
  return { ...grader({
    native: true,
    build: made => new Promise(resolve => {
      const cwd = path.join(root, String(++n));
      mkdirSync(cwd);
      writeFileSync(cwd + '/main.kt', made.file);
      compiler ??= server();
      waiting.push(code => {
        const text = code ? existsSync(cwd + '/messages.txt') ? readFileSync(cwd + '/messages.txt', 'utf8') : 'The compiler stopped.' : '';
        resolve({ program: code ? null : cwd + '/out', messages: code ? [{ level: 'error', line: 0, own: true, message: text, text }] : [] });
      });
      compiler.stdin.write(cwd + '\n');
    }),
    start: (program, { ask = '', stdin = '', files = {} } = {}) => new Promise(resolve => {
      const cwd = mkdtempSync(path.join(root, 'run-'));
      for (const [name, content] of Object.entries(files)) { mkdirSync(path.dirname(path.join(cwd, name)), { recursive: true }); writeFileSync(path.join(cwd, name), content); }
      const child = spawn('java', ['-Xss4m', '-Dzz.ask=' + ask, '-Dstdout.encoding=UTF-8', '-Dstdin.encoding=UTF-8', '-cp', `${program}:${jars}`, 'MainKt'], { cwd, env });
      let out = '', err = '', late = false;
      child.stdout.setEncoding('utf8').on('data', d => { out += d; if (out.length > 200000) child.kill('SIGKILL'); });
      child.stderr.setEncoding('utf8').on('data', d => { err += d; });
      const timer = setTimeout(() => { late = true; child.kill('SIGKILL'); }, limit);
      child.on('close', code => {
        clearTimeout(timer);
        const m = /\x01([\s\S]*)\x03/.exec(out);
        resolve({ code: late ? 'late' : code, out: m ? out.slice(0, m.index) : out, err, answer: m?.[1], tooMuch: out.length > 200000 });
      });
      child.stdin.on('error', () => {});
      child.stdin.end(stdin);
    })
  }), end: () => compiler?.stdin.end() };
}
