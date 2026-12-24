/* global process, Buffer */
/**
 * Puts the Rust of the lesson page into public/rust-runtime/: rustc as WebAssembly and the standard library.
 * It downloads, compares the SHA-256, applies our repairs (scripts/rust/README.md) and packs, so no Rust is needed.
 * Needs Node 22.15 or newer (zstd).
 * The deploy workflow runs it before `npm run build`. The folder is not in the repository. Without it, the page takes the files of the live site.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, zstdDecompressSync } from 'node:zlib';
import { ARCHIVES, REPAIRED, RELEASE, RUNTIME } from '../js/engine/rust/version.js';

const target = fileURLToPath(new URL(`../public/rust-runtime/${RUNTIME}/`, import.meta.url));
if (existsSync(target + 'files.json') && !process.argv.includes('--force')) { console.log('public/rust-runtime is up to date (--force builds it again)'); process.exit(0); }
const temp = mkdtempSync(path.join(tmpdir(), 'rust-runtime-'));
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

/** The other half of scripts/rust/make_patch.py: every step adds bytes to a piece of the old file, then takes new bytes. */
function repair(old, patch) {
  const size = patch.readUInt32LE(0), controlEnd = 12 + patch.readUInt32LE(4), out = Buffer.alloc(size);
  let diff = controlEnd, extra = controlEnd + patch.readUInt32LE(8), from = 0, to = 0;
  // The sign of these numbers is the highest bit, the rest is the amount.
  const number = at => Number(patch.readBigUInt64LE(at) & 0x7fffffffffffffffn) * (patch[at + 7] & 0x80 ? -1 : 1);
  for (let at = 12; at < controlEnd; at += 24) {
    const add = number(at), copy = number(at + 8);
    for (let i = 0; i < add; i++) out[to + i] = old[from + i] + patch[diff + i];
    to += add; diff += add; from += add + number(at + 16);
    to += patch.copy(out, to, extra, extra + copy); extra += copy;
  }
  return out;
}

for (const [name, sha] of Object.entries(ARCHIVES)) {
  const file = path.join(temp, name);
  execFileSync('curl', ['-sSfL', '--retry', '3', '-o', file, RELEASE + name], { stdio: 'inherit' });
  const bytes = readFileSync(file), got = sha256(bytes);
  if (got !== sha) throw new Error(`${name} has the SHA-256 ${got}, expected ${sha}`);
  writeFileSync(file + '.tar', zstdDecompressSync(bytes));
  execFileSync('tar', ['xf', file + '.tar', '-C', temp]);
}
const patch = zstdDecompressSync(readFileSync(new URL('./rust/rustc.patch.zst', import.meta.url)));
const rustc = repair(readFileSync(path.join(temp, 'rustc/rustc.wasm')), patch);
if (sha256(rustc) !== REPAIRED) throw new Error(`the repaired rustc.wasm has the SHA-256 ${sha256(rustc)}, expected ${REPAIRED}`);
writeFileSync(target + 'rustc.wasm.gz', gzipSync(rustc, { level: 9 }));

// The page has its own way to run tests, so the test library stays away.
const root = path.join(temp, 'rustc/sysroot-wasip1'), parts = [], index = [];
let from = 0;
for (const f of readdirSync(root, { recursive: true }).map(f => f.replace(/\\/g, '/')).sort()) {
  if (!statSync(path.join(root, f)).isFile() || /lib(?:test|getopts)-|manifest\.json/.test(f)) continue;
  const bytes = readFileSync(path.join(root, f));
  parts.push(bytes);
  index.push([f, from, bytes.length]);
  from += bytes.length;
}
writeFileSync(target + 'sysroot.bin.gz', gzipSync(Buffer.concat(parts), { level: 9 }));
writeFileSync(target + 'files.json', JSON.stringify(index));
writeFileSync(target + 'LICENSE.txt', `rustc, the Rust standard library and Cranelift: Copyright (c) The Rust Project Contributors and the Bytecode Alliance,
MIT License or Apache License 2.0, see https://github.com/rust-lang/rust and https://github.com/bytecodealliance/wasmtime

The WebAssembly build and its linker: github.com/AngelOnFira/weblings and github.com/AngelOnFira/wasm-rustc, MIT License.

MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"),
to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
`);
rmSync(temp, { recursive: true, force: true });
console.log(readdirSync(target).map(f => f + ' ' + (statSync(target + f).size / 1e6).toFixed(2) + ' MB').join('\n'));
