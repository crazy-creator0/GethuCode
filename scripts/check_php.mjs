/* global process, Buffer */
/**
 * Compares the PHP of the lesson page (WebAssembly, js/engine/php) with the PHP that is installed here.
 *   node scripts/check_php.mjs            everything
 *   node scripts/check_php.mjs c5         only chapter 5
 * Every exercise solution must pass in both, every starter must fail, and every lesson block must print the same.
 * Needs `npm ci` and php 8.3 or newer with pdo_sqlite and mbstring. Set PHP=/path/to/php for another one.
 */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, readdirSync, statSync } from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { availableParallelism, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makePhp } from './php_engine.mjs';
import { gradePhp, runPhp, cleanOutput, tryLines, withType } from '../js/engine/php/core.js';
import { PHP_EXERCISES } from '../js/data/phpExercises.js';
import { SOLO } from '../js/data/solo.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const only = process.argv[2];
const PHP = process.env.PHP || 'php';
process.env.XDEBUG_MODE = 'off'; // Xdebug prints var_dump and errors in its own way
const work = mkdtempSync(path.join(tmpdir(), 'gc-php-'));

/** A PHP with the calls of php-wasm, but every run is a process (or a request to php -S) on this computer. */
let count = 0;
const nativePhp = async request => {
  const dir = path.join(work, 'r' + ++count);
  mkdirSync(dir);
  let out = '', boot = '';
  const real = p => p.replace(/^\/app/, dir);
  const FS = {
    readdir: d => readdirSync(real(d)).filter(n => n !== '.meta'), stat: p => statSync(real(p)), isDir: mode => (mode & 0o170000) === 0o040000,
    readFile: p => readFileSync(real(p)), writeFile: (p, c) => writeFileSync(real(p), c),
    mkdir: p => { if (real(p) !== p) mkdirSync(real(p), { recursive: true }); }, analyzePath: p => ({ exists: p === '/app' || statSync(real(p), { throwIfNoEntry: false }) !== undefined })
  };
  const php = {
    binary: Promise.resolve({ FS }),
    run: code => new Promise(done => {
      // The WebAssembly PHP keeps its state between runs. A process does not, so it writes the answer to
      // "which status and headers?" at its end, and a test case starts with the learner's file again.
      const body = code.replace(/^<\?php /, '');
      if (body === 'echo __meta();') { out += readFileSync(path.join(dir, '.meta'), 'utf8'); done(0); return; }
      if (boot) code = '<?php ob_start(); ' + boot + ' ob_end_clean(); ' + body;
      else code = "<?php register_shutdown_function(fn() => file_put_contents('/app/.meta', __meta())); " + (boot = body);
      const file = path.join(work, 'run' + ++count + '.php');
      writeFileSync(file, code.replaceAll('/app', dir).replace("define('STDIN'", "if (0) define('STDIN'").replace("define('STDERR'", "if (0) define('STDERR'").replace("define('STDOUT'", "if (0) define('STDOUT'"));
      const child = spawn(PHP, ['-d', 'display_errors=1', '-d', 'html_errors=0', '-d', 'log_errors=0', '-d', 'error_reporting=-1', file], { cwd: dir, stdio: ['pipe', 'pipe', 'pipe'] });
      child.stdin.end(readFileSync(path.join(dir, '.stdin')));
      const chunks = [];
      child.stdout.on('data', d => chunks.push(d));
      child.stderr.on('data', () => {});
      const timer = setTimeout(() => child.kill('SIGKILL'), 30000);
      child.on('close', exit => { clearTimeout(timer); out += Buffer.concat(chunks).toString('utf8').replaceAll(dir, '/app').replaceAll(file, 'run'); done(exit ?? 1); });
    })
  };
  // A request goes to PHP's own web server.
  if (request) php.run = async code => {
    if (code === '<?php echo __meta();') { out += JSON.stringify(php.meta); return 0; }
    const main = path.join(dir, 'main.php');
    writeFileSync(main, readFileSync(main, 'utf8').replaceAll("'/app/.body'", "'php://input'"));
    const free = net.createServer().listen(0, '127.0.0.1');
    await once(free, 'listening');
    const { port } = free.address();
    await new Promise(done => free.close(done));
    const server = spawn(PHP, ['-d', 'display_errors=1', '-d', 'html_errors=0', '-d', 'error_reporting=-1', '-d', 'session.save_path=' + dir, '-S', '127.0.0.1:' + port, 'main.php'], { cwd: dir, stdio: ['ignore', 'ignore', 'pipe'] });
    try {
      for await (const line of server.stderr) if (/started/.test(line)) break;
      const q = http.request({ port, host: '127.0.0.1', method: request.method, path: request.url, headers: { ...withType(request.headers || {}, request.body), 'Content-Length': Buffer.byteLength(request.body ?? '') } });
      q.end(request.body);
      const [res] = await once(q, 'response');
      const chunks = await res.toArray();
      out += Buffer.concat(chunks).toString('utf8').replaceAll(dir, '/app');
      const headers = [];
      for (let i = 0; i < res.rawHeaders.length; i += 2) if (!/^(Host|Date|Connection|Content-Length)$/i.test(res.rawHeaders[i])) headers.push(res.rawHeaders[i] + ': ' + res.rawHeaders[i + 1]);
      php.meta = { status: res.statusCode, headers, fatal: false };
    } finally { server.kill(); }
    return 0;
  };
  return { php, output: { take: () => { const all = out; out = ''; return all; }, takeErrors: () => '' } };
};

const problems = [], jobs = [];
const wanted = id => !only || new RegExp('-' + only + '-').test(id);
for (const c of [...PHP_EXERCISES, ...SOLO].filter(x => x.type === 'php-code' && wanted(x.id))) {
  const show = r => JSON.stringify(r.results.filter(x => !x.pass)).slice(0, 700);
  jobs.push(async () => { const r = await gradePhp(makePhp, c.solutionCode, c.testCases); if (!r.ok) problems.push(c.id + ' page: ' + show(r)); });
  jobs.push(async () => { if ((await gradePhp(makePhp, c.starterCode, c.testCases)).ok) problems.push(c.id + ': the starter already passes'); });
  jobs.push(async () => { const r = await gradePhp(nativePhp, c.solutionCode, c.testCases); if (!r.ok) problems.push(c.id + ' native PHP: ' + show(r)); });
}

/** The runnable blocks of the lesson: ```php without `local`. */
export function lessonBlocks(md) {
  let chapter = 0;
  const out = [];
  for (const m of md.matchAll(/^## Chapter (\d+)|^```php\n([\s\S]*?)^```/gm)) {
    if (m[1]) chapter = Number(m[1]); else out.push({ chapter, line: md.slice(0, m.index).split('\n').length, code: m[2] });
  }
  return out;
}
const blocks = lessonBlocks(readFileSync(path.join(root, 'languages/php/lesson/tutorial.md'), 'utf8').replace(/\r/g, ''));
for (const b of blocks.filter(x => !only || 'c' + x.chapter === only)) {
  jobs.push(async () => {
    const inputs = [...b.code.matchAll(/^\/\/ input: (.*)$/gm)].map(m => m[1] + '\n').join('');
    const flat = r => (r.answers || [r]).map(a => [a.status, a.headers, cleanOutput(a.out).trim()]);
    const [page, native] = [await runPhp(makePhp, b.code, inputs), await runPhp(nativePhp, b.code, inputs)].map(flat);
    const where = 'lesson line ' + b.line, text = page.map(p => p[2]).join('\n');
    const fails = /(?:Warning|Notice|Deprecated|Fatal error|Parse error)(?::| on line)/.test(text);
    if (fails !== /fails on purpose|warns on purpose/.test(b.code)) problems.push(where + (fails ? ' has an error: ' : ' should fail: ') + text.slice(0, 300));
    if (!text && !tryLines(b.code).length) problems.push(where + ' prints nothing');
    if (!/^\/\/ (?:changes every time|only in PHP 8\.4)/m.test(b.code) && JSON.stringify(page) !== JSON.stringify(native)) problems.push(where + ' differs\n  page:   ' + JSON.stringify(page).slice(0, 500) + '\n  native: ' + JSON.stringify(native).slice(0, 500));
  });
}

const total = jobs.length;
await Promise.all(Array.from({ length: Math.min(8, availableParallelism() + 1) }, async () => {
  while (jobs.length) { const job = jobs.shift(); try { await job(); } catch (e) { problems.push(String(e && e.stack || e).slice(0, 600)); } }
}));
rmSync(work, { recursive: true, force: true });
console.log(total + ' checks, ' + problems.length + ' problems');
problems.forEach(p => console.log('✗ ' + p));
process.exit(problems.length ? 1 : 0);
