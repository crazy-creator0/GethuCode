/* global process */
/**
 * Puts the Ruby of the lesson page into public/ruby-runtime/: the official Ruby as WebAssembly, SQLite and the gems for web programs.
 * It only downloads and packs, so no Ruby is needed. The deploy workflow runs it before `npm run build`.
 * The folder is not in the repository. Without it, the page takes the files of the live site (js/engine/ruby/client.js).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { GEMS, PACKAGES, RUNTIME } from '../js/engine/ruby/version.js';

const target = fileURLToPath(new URL(`../public/ruby-runtime/${RUNTIME}/`, import.meta.url));
if (existsSync(target + 'files.json') && !process.argv.includes('--force')) { console.log('public/ruby-runtime is up to date (--force builds it again)'); process.exit(0); }
const temp = mkdtempSync(path.join(tmpdir(), 'ruby-runtime-'));
const sh = (cmd, args) => execFileSync(cmd, args, { cwd: temp, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
let license = '';

for (const [name, version] of Object.entries(PACKAGES)) {
  const file = sh('npm', ['pack', '--silent', name + '@' + version]).trim().split('\n').pop();
  const folder = path.join(temp, name.replace(/\W/g, '_'));
  mkdirSync(folder);
  sh('tar', ['xzf', file, '-C', folder]);
  const at = f => path.join(folder, 'package', f);
  if (name === 'sql.js') {
    writeFileSync(target + 'sql-wasm.js', readFileSync(at('dist/sql-wasm-browser.js')));
    writeFileSync(target + 'sql-wasm.wasm.gz', gzipSync(readFileSync(at('dist/sql-wasm-browser.wasm')), { level: 9 }));
    license += '\n\n===== sql.js (SQLite itself is in the public domain) =====\n' + readFileSync(at('LICENSE'), 'utf8');
  } else {
    writeFileSync(target + 'ruby.wasm.gz', gzipSync(readFileSync(at('dist/ruby+stdlib.wasm')), { level: 9 }));
    license += '===== ruby.wasm =====\n' + readFileSync(at('dist/LICENSE'), 'utf8') + '\n' + readFileSync(at('dist/NOTICE'), 'utf8');
  }
}

const gems = {};
for (const [name, version] of Object.entries(GEMS)) {
  sh('curl', ['-sSfL', '--retry', '3', '-O', `https://rubygems.org/downloads/${name}-${version}.gem`]);
  const folder = path.join(temp, 'gem_' + name);
  mkdirSync(folder);
  sh('tar', ['xf', `${name}-${version}.gem`, '-C', folder]);
  sh('tar', ['xzf', path.join(folder, 'data.tar.gz'), '-C', folder]);
  const lib = path.join(folder, 'lib');
  for (const f of readdirSync(lib, { recursive: true })) if (f.endsWith('.rb') && statSync(path.join(lib, f)).isFile()) gems[f.replace(/\\/g, '/')] = readFileSync(path.join(lib, f), 'utf8');
  const own = readdirSync(folder).find(f => /licen[cs]e/i.test(f));
  license += `\n\n===== ${name} =====\n` + (own ? readFileSync(path.join(folder, own), 'utf8') : 'MIT License, https://rubygems.org/gems/' + name);
}
writeFileSync(target + 'gems.json.gz', gzipSync(JSON.stringify(gems), { level: 9 }));
writeFileSync(target + 'LICENSE.txt', license);
writeFileSync(target + 'files.json', JSON.stringify({ gems: Object.keys(gems).length }));
rmSync(temp, { recursive: true, force: true });
console.log(readdirSync(target).map(f => f + ' ' + (statSync(target + f).size / 1e6).toFixed(2) + ' MB').join('\n'));
