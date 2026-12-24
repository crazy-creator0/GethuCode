/* global process */
/**
 * Compares the small Node of the lesson page (js/engine/nodekit.js) with real Node and real Express.
 *   node scripts/check_node.mjs            everything
 *   node scripts/check_node.mjs c5         only chapter 5
 * Every exercise solution must pass in both, every starter must fail, and every lesson block must print the same.
 * Needs Node 24 or newer and `npm ci` (express is a dev dependency).
 */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, symlinkSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { availableParallelism, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { nodeProgram, nodeCases, nodeAfterRun, tryLines } from '../js/engine/nodekit.js';
import { NODE_EXERCISES } from '../js/data/nodeExercises.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const only = process.argv[2];
const work = mkdtempSync(path.join(tmpdir(), 'gc-node-'));
symlinkSync(path.join(root, 'node_modules'), path.join(work, 'node_modules'));
writeFileSync(path.join(work, 'package.json'), '{"type":"module"}');

/** The helpers a test case may use, made from real Node parts. Loaded by every child process. */
const REAL = `
import http from 'node:http'; import { inspect, format } from 'node:util'; import fs from 'node:fs'; import path from 'node:path'; import { mock } from 'node:test';
export const logs = [];
const plain = a => a instanceof Error ? a.name + ': ' + a.message : a;
for (const k of ['log', 'info', 'debug', 'warn', 'error']) console[k] = (...a) => { logs.push(format(...a.map(plain))); };
const listen = http.Server.prototype.listen; export const servers = []; const ports = new Map();
http.Server.prototype.listen = function (port, ...rest) { if (typeof port !== 'number' && typeof port !== 'string') return listen.call(this, port, ...rest); servers.push(this); this.wanted = Number(port); ports.set(this.wanted, this); return listen.call(this, 0, ...rest); };
const realFetch = globalThis.fetch;
// The first fetch of a program loads a lot. On a busy computer it can miss the time limit of an exercise, so it happens before.
export let web = null; export const setWeb = async f => { web = () => ({ body: {} }); await (await fetch('https://warm.example/')).text(); web = f; };
globalThis.fetch = async (url, opt = {}) => {
  const u = new URL(url), local = u.hostname === 'localhost' && ports.get(Number(u.port));
  if (local) { u.port = local.address().port; return realFetch(u, opt); }
  const given = web && web(url, opt);
  if (!given) return realFetch('http://localhost:1/', opt);
  const s = http.createServer((q, r) => { const t = setTimeout(() => { r.writeHead(given.status || 200, { 'content-type': 'application/json' }); r.end(typeof given.body === 'string' ? given.body : JSON.stringify(given.body)); }, given.delay || 0); r.on('close', () => { clearTimeout(t); s.close(); }); });
  await new Promise(y => listen.call(s, 0, y));
  return realFetch('http://localhost:' + s.address().port + '/', opt);
};
export async function request(target, method, url, opt = {}) {
  target = target.default || target;
  const own = !(target instanceof http.Server) || !target.listening;
  const server = target instanceof http.Server ? target : http.createServer(target);
  if (own) await new Promise(y => listen.call(server, 0, y));
  let body = opt.body; const headers = { connection: 'close', ...opt.headers };
  if (body !== undefined && typeof body !== 'string') { body = JSON.stringify(body); if (!Object.keys(headers).some(k => k.toLowerCase() === 'content-type')) headers['content-type'] = 'application/json'; }
  if (body !== undefined) headers['content-length'] = Buffer.byteLength(body);
  const r = await new Promise((yes, no) => {
    const q = http.request({ port: server.address().port, method, path: url, headers }, res => {
      let text = ''; res.setEncoding('utf8'); res.on('data', c => { text += c; });
      const end = () => { let b = text; if (/json/.test(res.headers['content-type'] || '')) try { b = JSON.parse(text); } catch {} yes({ status: res.statusCode, headers: res.headers, body: b, text }); };
      res.on('end', end);
      if (opt.wait) setTimeout(() => { end(); q.destroy(); }, opt.wait);
    });
    q.on('error', no); q.end(body);
  });
  if (own) await new Promise(y => { server.close(y); server.closeAllConnections(); });
  return r;
}
export const sleep = ms => new Promise(y => setTimeout(y, ms));
export const mockFn = f => mock.fn(f);
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.relative('.', path.join(d, e.name))]);
const HIDE = new Set(['main.mjs', 'case.mjs', 'real.mjs']);
export const files = { read: p => fs.readFileSync(p, 'utf8'), has: p => fs.existsSync(p), list: () => walk('.').filter(f => !HIDE.has(f)).sort() };
export const runTests = async () => [];
`;

function run(dir, file, args = [], extra = []) {
  return new Promise(done => {
    const child = spawn(process.execPath, ['--no-warnings', ...extra, file, ...args], { cwd: dir, env: { ...process.env, NODE_ENV: 'development' } });
    let out = '', err = '';
    child.stdout.on('data', d => { out += d; });
    child.stderr.on('data', d => { err += d; });
    const timer = setTimeout(() => child.kill('SIGKILL'), 20000);
    child.on('close', code => { clearTimeout(timer); done({ code, out, err }); });
  });
}
let count = 0;
function folder(files = {}) {
  const dir = path.join(work, 'c' + ++count);
  mkdirSync(dir);
  for (const [name, text] of Object.entries(files)) { const p = path.resolve(dir, name); mkdirSync(path.dirname(p), { recursive: true }); writeFileSync(p, text); }
  return dir;
}

async function realCase(c, tc, source) {
  const dir = folder({ ...c.setup?.files, ...tc.files, ...Object.fromEntries(Object.entries({ ...c.setup?.modules, ...tc.modules }).map(([n, s]) => [n, s])) });
  if (/runTests/.test(tc.run)) {
    writeFileSync(path.join(dir, 'main.test.mjs'), source);
    const r = await run(dir, 'main.test.mjs', [], ['--test-reporter=tap']);
    const pass = Number(/# pass (\d+)/.exec(r.out)?.[1] || 0), fail = Number(/# fail (\d+)/.exec(r.out)?.[1] || 0);
    return { value: /every/.test(tc.run) ? pass > 0 && fail === 0 : fail > 0 };
  }
  writeFileSync(path.join(dir, 'main.mjs'), source);
  writeFileSync(path.join(dir, 'real.mjs'), REAL);
  const names = c.exports.length ? `const { ${c.exports.join(', ')} } = main;` : '';
  writeFileSync(path.join(dir, 'case.mjs'), `import { request, logs, sleep, mockFn, files, runTests, setWeb } from './real.mjs';
${tc.web ? `await setWeb(${tc.web});` : ''}
${Object.entries(tc.env || {}).map(([k, v]) => `process.env[${JSON.stringify(k)}] = ${JSON.stringify(v)};`).join('\n')}
let out;
try { const main = await import('./main.mjs'); ${names} out = { value: await (async () => { ${tc.run}\n })() }; } catch (e) { out = { threw: e.message }; }
process.stdout.write('\\n@@' + JSON.stringify(out), () => process.exit(0));`);
  const r = await run(dir, 'case.mjs', tc.argv || []);
  const at = r.out.lastIndexOf('@@');
  return at < 0 ? { threw: 'no result: ' + r.err.slice(0, 300) } : JSON.parse(r.out.slice(at + 2));
}
const kitCase = async (program, tc) => {
  const lab = (0, eval)('(function(){' + program + '\nreturn lab;})')();
  try { return { value: await Promise.race([new Function('lab', tc.runCode)(lab), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 8000))]) }; } catch (e) { return { threw: e.message }; }
};
const good = (tc, r) => tc.error ? r.threw !== undefined && (tc.expected == null || r.threw === tc.expected)
  : r.threw === undefined && isDeepStrictEqual(JSON.parse(JSON.stringify(r.value ?? null)), JSON.parse(JSON.stringify(tc.expected)));

const problems = [];
const jobs = [];
for (const c of NODE_EXERCISES.filter(x => x.type === 'node-code' && (!only || x.id.startsWith('node-' + only + '-')))) {
  const cases = nodeCases(c);
  jobs.push(async () => {
    const program = nodeProgram(c.solutionCode, c.setup), starter = nodeProgram(c.starterCode, c.setup);
    let starterPass = 0;
    for (let i = 0; i < cases.length; i++) {
      const a = await kitCase(program, cases[i]);
      if (!good(cases[i], a)) problems.push(`${c.id} [${cases[i].description}] page: ${JSON.stringify(a)}`);
      if (good(cases[i], await kitCase(starter, cases[i]).catch(() => ({ threw: 'x' })))) starterPass++;
    }
    if (starterPass === cases.length) problems.push(c.id + ': the starter already passes');
  });
  c.testCases.filter(tc => !tc.kit).forEach(tc => jobs.push(async () => {
    const b = await realCase(c, tc, c.solutionCode);
    if (!good(tc, b)) problems.push(`${c.id} [${tc.description}] real Node: ${JSON.stringify(b)}`);
  }));
}

/** The runnable blocks of the lesson: ```js without `local`. */
export function lessonBlocks(md) {
  let chapter = 0;
  const out = [];
  for (const m of md.matchAll(/^## Chapter (\d+)|^```(js|javascript)\n([\s\S]*?)^```/gm)) {
    if (m[1]) chapter = Number(m[1]);
    else out.push({ chapter, line: md.slice(0, m.index).split('\n').length, code: m[3] });
  }
  return out;
}
const AFTER = nodeAfterRun.toString();
for (const b of lessonBlocks(readFileSync(path.join(root, 'lessons/node/tutorial.md'), 'utf8')).filter(x => !only || 'c' + x.chapter === only)) {
  jobs.push(async () => {
    const where = `lesson line ${b.line}`, differs = /^\/\/ (?:changes every time|differs)/m.test(b.code);
    const kitOut = [];
    try {
      const lab = (0, eval)('(function(){' + nodeProgram(b.code) + '\nreturn lab;})')();
      const kit = await lab({ print: (t, k) => kitOut.push(t) });
      await nodeAfterRun(kit, tryLines(b.code), t => kitOut.push(t));
      await kit.sleep(/setTimeout|sleep|setInterval/.test(b.code) ? 700 : 30);
    } catch (e) { kitOut.push('✗ ' + e.message); }
    const failsOnPurpose = /fails on purpose/.test(b.code);
    if (kitOut.some(t => t.startsWith('✗')) !== failsOnPurpose) problems.push(`${where}: ${kitOut.find(t => t.startsWith('✗')) || 'should fail'}`);
    if (!kitOut.length) problems.push(where + ': prints nothing');
    if (/node:test/.test(b.code)) {
      const dir = folder({ 'a.test.mjs': b.code });
      const r = await run(dir, 'a.test.mjs', [], ['--test-reporter=tap']);
      const fail = Number(/# fail (\d+)/.exec(r.out)?.[1]), pageFail = kitOut.filter(t => t.startsWith('✖')).length;
      if (fail !== pageFail) problems.push(`${where}: ${pageFail} tests fail on the page, ${fail} in Node\n${r.out.slice(0, 600)}`);
      return;
    }
    const dir = folder({ 'main.mjs': b.code, 'real.mjs': REAL });
    writeFileSync(path.join(dir, 'case.mjs'), `import { request, logs, sleep, servers } from './real.mjs';
const after = ${AFTER};
const kit = { sleep, request, servers: new Map(servers.entries()), runTests: async () => [] };
process.on('uncaughtException', e => { logs.push('✗ ' + e.message); done(); });
const done = () => process.stdout.write('\\n@@' + JSON.stringify(logs), () => process.exit(0));
try { await import('./main.mjs'); kit.servers = new Map(servers.entries()); await after(kit, ${JSON.stringify(tryLines(b.code))}, t => logs.push(t)); await sleep(${/setTimeout|sleep|setInterval/.test(b.code) ? 700 : 30}); } catch (e) { logs.push('✗ ' + e.message); }
done();`);
    const r = await run(dir, 'case.mjs');
    const at = r.out.lastIndexOf('@@');
    const real = at < 0 ? ['no result ' + r.err.slice(0, 300)] : JSON.parse(r.out.slice(at + 2));
    if (!differs && real.join('\n') !== kitOut.join('\n')) problems.push(`${where}: different output\n  page: ${kitOut.join('\n        ')}\n  node: ${real.join('\n        ')}`);
  });
}

const total = jobs.length;
await Promise.all(Array.from({ length: Math.max(2, availableParallelism()) }, async () => { while (jobs.length) await jobs.shift()(); }));
rmSync(work, { recursive: true, force: true });
console.log(problems.length ? problems.join('\n') + `\n${problems.length} problems in ${total} checks` : `${total} checks passed: the page and real Node agree.`);
process.exit(problems.length ? 1 : 0);
