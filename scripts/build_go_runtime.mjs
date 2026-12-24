/* global process */
/**
 * Builds the Go of the lesson page into public/go-runtime/: the real Go compiler and linker as WebAssembly,
 * and the standard library as compiled packages. Needs Go 1.27. The deploy workflow runs it before `npm run build`.
 * The folder is not in the repository. Without it, the page takes the files of the live site (js/engine/go/client.js).
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { GO_VERSION } from '../js/engine/go/version.js';

const go = (args, options = {}) => execFileSync('go', args, { encoding: 'utf8', maxBuffer: 1 << 28, ...options, env: { ...process.env, GOTOOLCHAIN: 'local', GOFLAGS: '', ...options.env } }).trim();
const target = fileURLToPath(new URL(`../public/go-runtime/${GO_VERSION}/`, import.meta.url));
const found = go(['env', 'GOVERSION']);
if (!found.startsWith('go' + GO_VERSION)) { console.error(`This needs Go ${GO_VERSION}, found ${found}. Change js/engine/go/version.js together with the workflow.`); process.exit(1); }
if (existsSync(target + 'packages.json') && !process.argv.includes('--force')) { console.log('public/go-runtime is up to date (--force builds it again)'); process.exit(0); }

const root = go(['env', 'GOROOT']);
const temp = mkdtempSync(join(tmpdir(), 'go-runtime-'));
const wasm = { GOOS: 'js', GOARCH: 'wasm' };
rmSync(target, { recursive: true, force: true });
mkdirSync(target + 'pkg', { recursive: true });
const save = (name, bytes) => { const small = gzipSync(bytes, { level: 9 }); writeFileSync(target + name + '.gz', small); return small.length; };

// The page needs one processor type only. Leaving the others out saves two thirds of the compiler.
function onlyWasm(file, change) {
  const source = readFileSync(file, 'utf8'), copy = join(temp, file.replace(/\W/g, '_') + '.go');
  const next = change(source);
  if (next === source) throw new Error('Nothing changed in ' + file);
  writeFileSync(copy, next);
  return [file, copy];
}
const archs = /^\t"cmd\/(?:compile|link)\/internal\/(?:amd64|arm|arm64|loong64|mips|mips64|ppc64|riscv64|s390x|x86)"\n/gm;
const overlay = join(temp, 'overlay.json');
writeFileSync(overlay, JSON.stringify({ Replace: Object.fromEntries([
  onlyWasm(join(root, 'src/cmd/compile/main.go'), s => s.replace(archs, '').replace(/^\t"\w+":\s+(?!wasm)\w+\.Init,\n/gm, '')),
  onlyWasm(join(root, 'src/cmd/link/main.go'), s => s.replace(archs, '').replace(/^\tcase (?!"wasm")[^\n]*:\n(?:\t\t[^\n]*\n)+/gm, ''))
]) }));
let total = 0;
for (const tool of ['compile', 'link']) {
  go(['build', '-overlay', overlay, '-ldflags=-s -w', '-trimpath', '-o', join(temp, tool + '.wasm'), 'cmd/' + tool], { cwd: join(root, 'src'), env: wasm });
  const size = save(tool + '.wasm', readFileSync(join(temp, tool + '.wasm')));
  total += size;
  console.log(tool, (size / 1e6).toFixed(1) + ' MB');
}
copyFileSync(join(root, 'lib/wasm/wasm_exec.js'), target + 'wasm_exec.js');
copyFileSync(join(root, 'LICENSE'), target + 'LICENSE.txt'); // the license of Go asks for it

writeFileSync(join(temp, 'go.mod'), 'module t\n\ngo 1.27\n');
const list = go(['list', '-export', '-deps', '-trimpath', '-f', '{{if .Export}}{{.ImportPath}} {{.Export}} {{join .Imports ","}}{{end}}', 'std'], { cwd: temp, env: wasm });
const imports = {};
for (const line of list.split('\n')) {
  const [name, file, needs] = line.split(' ');
  imports[name] = needs ? needs.split(',').filter(n => n !== 'unsafe' && n !== 'C') : [];
  mkdirSync(join(target, 'pkg', name, '..'), { recursive: true });
  total += save('pkg/' + name + '.a', readFileSync(file));
}
// Packages of the standard library that come from golang.org/x are called vendor/...
for (const name in imports) imports[name] = imports[name].map(n => (imports[n] || !imports['vendor/' + n] ? n : 'vendor/' + n));
writeFileSync(target + 'packages.json', JSON.stringify(imports));
rmSync(temp, { recursive: true, force: true });
console.log(Object.keys(imports).length + ' packages, all together ' + (total / 1e6).toFixed(1) + ' MB');
