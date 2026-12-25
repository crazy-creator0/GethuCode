/**
 * Writes js/engine/engineHashes.js: the SHA-256 of every engine file that the page loads from jsDelivr.
 * Run it after a version in executor.js, java/client.js or php/worker.js changes. The files come from npm, not from jsDelivr.
 *   node scripts/engine_hashes.mjs
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix } from 'node:path';

const box = mkdtempSync(join(tmpdir(), 'engines-'));
function unpack(spec) {
  const dir = join(box, spec.replace(/\W/g, '_'));
  mkdirSync(dir);
  const name = JSON.parse(execFileSync('npm', ['pack', spec, '--json', '--silent'], { cwd: dir, encoding: 'utf8' }))[0].filename;
  execFileSync('tar', ['xzf', name.replace('@', '').replace('/', '-')], { cwd: dir });
  return join(dir, 'package');
}
const digest = file => createHash('sha256').update(readFileSync(file)).digest('base64');
const listOf = (dir, files, prefix = '') => Object.fromEntries(files.map(f => [prefix + f, digest(join(dir, f))]));

/** A module and everything it loads with a relative path. */
function graph(dir, entry, seen = new Set()) {
  if (seen.has(entry)) return seen;
  seen.add(entry);
  const code = readFileSync(join(dir, entry), 'utf8');
  for (const m of code.matchAll(/(?:^|[;\n])\s*(?:import|export)\b[^'"\n;]*?['"](\.\.?\/[^'"]+)['"]/g)) graph(dir, posix.join(dirname(entry), m[1]), seen);
  return seen;
}

const python = unpack('pyodide@0.26.1');
const java = join(unpack('@live-codes/java-wasm@0.1.0'), 'dist/teavm');
const php = {};
for (const [spec, entries] of [['php-wasm@0.2.0', ['PhpWeb.mjs', 'php8.4-web.mjs']], ['php-wasm-mbstring@0.2.0', ['index.mjs']], ['php-wasm-sqlite@0.2.0', ['index.mjs']]]) {
  const dir = unpack(spec), files = new Set();
  entries.forEach(e => graph(dir, e, files));
  if (spec.startsWith('php-wasm@')) files.add(/[0-9a-f]{40}\.wasm/.exec(readFileSync(join(dir, 'php8.4-web.mjs'), 'utf8'))[0]);
  else for (const lib of (await import(join(dir, 'index.mjs'))).getLibs({ phpVersion: '8.4' })) files.add(posix.basename(new URL(lib.url).pathname));
  Object.assign(php, listOf(dir, [...files].sort(), spec + '/'));
}
const all = {
  PYTHON_FILES: listOf(python, ['pyodide.mjs', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']),
  JAVA_FILES: listOf(java, ['compiler.wasm-runtime.js', 'compiler.wasm', 'compile-classlib-teavm.bin', 'runtime-classlib-teavm.bin']),
  PHP_FILES: php
};
writeFileSync(new URL('../js/engine/engineHashes.js', import.meta.url),
  '/** SHA-256 of the engine files on jsDelivr. Written by scripts/engine_hashes.mjs; do not edit by hand. */\n' +
  Object.entries(all).map(([name, files]) => 'export const ' + name + ' = ' + JSON.stringify(files, null, 2).replace(/"/g, "'") + ';\n').join(''));
rmSync(box, { recursive: true });
