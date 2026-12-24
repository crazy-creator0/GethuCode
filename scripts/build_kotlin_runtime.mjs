/* global process, Buffer */
/**
 * Puts the Kotlin of the lesson page into public/kotlin-runtime/: the K2 compiler as WebAssembly and the standard library.
 * It only downloads, compares the SHA-512 and copies, so no Kotlin is needed.
 * The deploy workflow runs it before `npm run build`. The folder is not in the repository. Without it, the page takes the files of the live site.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKAGE, RUNTIME, SHA512 } from '../js/engine/kotlin/version.js';

const target = fileURLToPath(new URL(`../public/kotlin-runtime/${RUNTIME}/`, import.meta.url));
if (existsSync(target + 'files.json') && !process.argv.includes('--force')) { console.log('public/kotlin-runtime is up to date (--force builds it again)'); process.exit(0); }
const temp = mkdtempSync(path.join(tmpdir(), 'kotlin-runtime-')), archive = path.join(temp, 'package.tgz');
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });

execFileSync('curl', ['-sSfL', '--retry', '3', '-o', archive, PACKAGE], { stdio: 'inherit' });
const got = createHash('sha512').update(readFileSync(archive)).digest('base64');
if (got !== SHA512) throw new Error(`The package has the SHA-512 ${got}, expected ${SHA512}`);
execFileSync('tar', ['xzf', archive, '-C', temp]);
const from = path.join(temp, 'package/');

for (const i of [0, 1]) copyFileSync(`${from}assets/kotlin-compiler-worker.js.wasm.gz.${i}`, `${target}compiler.wasm.gz.${i}`);
copyFileSync(from + 'assets/kotlin-stdlib-wasm-js.bin.gz', target + 'stdlib.bin.gz');
// The script that starts the compiler looks for its .wasm file next to itself. Ours gets the place from the page.
const image = readFileSync(from + 'assets/kotlin-compiler-image.js', 'utf8'), start = 'GraalVM.run(load_cmd_args(),config).catch(console.error);', glue = image.indexOf('// Appended by the build');
if (!image.includes(start) || glue < 0) throw new Error('The script of the compiler looks different now.');
writeFileSync(target + 'compiler.js', image.slice(0, glue).replace(start, () => 'globalThis.startKotlin = place => GraalVM.run([], Object.assign(config, { wasm_path: place }));'));
writeFileSync(target + 'LICENSE.txt', ['THIRD-PARTY-NOTICES.md', 'NOTICE', 'LICENSE', 'licenses/GraalVM-LICENSE.txt', 'licenses/GraalVM-NOTICE.txt'].map(f => `===== ${f} =====\n\n` + readFileSync(from + f, 'utf8')).join('\n\n'));
writeFileSync(target + 'files.json', JSON.stringify({ package: PACKAGE }));
rmSync(temp, { recursive: true, force: true });
console.log(readdirSync(target).map(f => f + ' ' + (statSync(target + f).size / 1e6).toFixed(2) + ' MB').join('\n'));
