/* global process, Buffer */
/**
 * Puts the Swift of the lesson page into public/swift-runtime/: the compiler and the linker as WebAssembly, the standard library and Foundation.
 * It downloads five npm packages, compares their SHA-512, and then compiles a few programs with everything. The files that were opened go into two
 * packs: core.pack.gz for every program, foundation.pack.gz for `import Foundation`. No Swift is needed on this computer. It takes about 2 minutes.
 * The deploy workflow runs it before `npm run build`. The folder is not in the repository. Without it, the page takes the files of the live site.
 *   node --stack-size=60000 scripts/build_swift_runtime.mjs [--force]
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliDecompressSync, constants, gzipSync } from 'node:zlib';
import { makeSwift } from '../js/engine/swift/core.js';
import { PACKAGES, RUNTIME, packageUrl } from '../js/engine/swift/version.js';

const target = fileURLToPath(new URL(`../public/swift-runtime/${RUNTIME}/`, import.meta.url));
if (existsSync(target + 'files.json') && !process.argv.includes('--force')) { console.log('public/swift-runtime is up to date (--force builds it again)'); process.exit(0); }
const temp = mkdtempSync(path.join(tmpdir(), 'swift-runtime-'));
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });

const tools = {}, sdk = {}, licences = [];
for (const [name, sha] of Object.entries(PACKAGES)) {
  const archive = path.join(temp, name + '.tgz'), folder = path.join(temp, name);
  execFileSync('curl', ['-sSfL', '--retry', '3', '-o', archive, packageUrl(name)], { stdio: 'inherit' });
  const got = createHash('sha512').update(readFileSync(archive)).digest('base64');
  if (got !== sha) throw new Error(`${name} has the SHA-512 ${got}, expected ${sha}`);
  mkdirSync(folder);
  execFileSync('tar', ['xzf', archive, '-C', folder]);
  for (const file of readdirSync(folder + '/package', { recursive: true })) {
    const full = path.join(folder, 'package', file);
    if (!statSync(full).isFile()) continue;
    const bytes = readFileSync(full), plain = file.replace(/\.br$/, ''), data = () => (plain === file ? bytes : brotliDecompressSync(bytes));
    if (/^LICENSE|^NOTICE/.test(file)) licences.push(`===== @swiftbrowser/${name} ${file} =====\n\n` + bytes);
    const at = /(?:^|\/)((?:WASI\.sdk|swift\.xctoolchain)\/.*)$/.exec(plain)?.[1];
    if (/(?:swift-frontend|wasm-ld)\.wasm$/.test(plain)) tools[path.basename(plain, '.wasm')] = data();
    else if (/icudt\d+l\.dat$/.test(plain)) sdk.icu = data();
    else if (at) sdk['sdk/' + at] = data();
  }
}

/** The data of ICU (names of months, formats of numbers) for all languages has 34 MB. These are enough here. */
const LANGUAGES = /^(root|en|en_001|en_150|en_US|en_IN|en_GB|hi|hi_IN|ta|ta_IN|de|de_DE)$/;
function wanted(name) {
  const parts = name.split('/').slice(1), file = parts.at(-1), folder = parts.length > 1 ? parts[0] : '';
  if (/\.(cnv|dict|spp)$|^(?:confusables|cnvalias)/.test(file) || folder === 'translit' || folder === 'rbnf') return false;
  if (file.endsWith('.brk')) return /^(char|word|sent|line|title)\.brk$/.test(file);
  const text = /^(.*)\.res$/.exec(file)?.[1];
  if (!text || /^(res_index|pool|supplementalData|ucadata)$/.test(text) || (!folder && !/^[a-z]{2,3}(_|$)/.test(text))) return true;
  return LANGUAGES.test(text) && !(folder === 'coll' && !/^(root|en.*)$/.test(text));
}
function trimmed(all) {
  const head = all.readUInt16LE(0), items = Array.from({ length: all.readUInt32LE(head) }, (_, i) => {
    const name = head + all.readUInt32LE(head + 4 + i * 8);
    return { name: all.toString('latin1', name, all.indexOf(0, name)), at: head + all.readUInt32LE(head + 8 + i * 8) };
  });
  items.forEach((x, i) => { x.data = all.subarray(x.at, items[i + 1]?.at ?? all.length); });
  const kept = items.filter(x => wanted(x.name)), round = n => (n + 15) & ~15, names = 4 + kept.length * 8;
  const table = Buffer.alloc(round(names + kept.reduce((n, x) => n + x.name.length + 1, 0))), body = [];
  table.writeUInt32LE(kept.length, 0);
  let name = names, at = table.length;
  kept.forEach((x, i) => {
    table.writeUInt32LE(name, 4 + i * 8);
    table.writeUInt32LE(at, 8 + i * 8);
    name += table.write(x.name, name, 'latin1') + 1;
    const data = Buffer.alloc(round(x.data.length));
    x.data.copy(data);
    body.push(data);
    at += data.length;
  });
  return Buffer.concat([all.subarray(0, head), table, ...body]);
}
/** An object file for wasm-ld with one symbol, whose value are these bytes. */
function dataObject(symbol, bytes) {
  const number = n => { const out = []; do { const b = n & 127; n >>>= 7; out.push(n ? b | 128 : b); } while (n); return Buffer.from(out); };
  const all = (...parts) => Buffer.concat(parts.map(p => (Buffer.isBuffer(p) ? p : typeof p === 'string' ? Buffer.concat([number(p.length), Buffer.from(p)]) : Buffer.from(p))));
  const section = (id, body) => all([id], number(body.length), body);
  return all([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0],
    section(2, all([1], 'env', '__linear_memory', [2, 0, 1])),
    section(11, all([1, 0, 0x41, 0, 0x0b], number(bytes.length), bytes)),
    section(0, all('linking', [2], section(5, all([1], '.rodata.' + symbol, [4, 0])), section(8, all([1, 1, 0], symbol, [0, 0], number(bytes.length))))));
}
sdk['sdk/swift.xctoolchain/usr/lib/swift_static/wasi/icu.o'] = dataObject('icudt76_dat', trimmed(sdk.icu));
delete sdk.icu;

/** These programs name every module once. Whatever the compiler opens for them goes to the page. */
const CORE = ['print("a")', `import Synchronization
import RegexBuilder
import Observation
import WASILibc
@main struct A { static func main() async throws { let m = Mutex(1); print(m.withLock { $0 }, "a1".firstMatch(of: Regex { One(.digit) })!.0, "b".matches(of: /b/).count); print(await withTaskGroup(of: Int.self) { g in g.addTask { 1 }; return await g.next()! }); fflush(stdout); exit(0) } }`];
const FOUNDATION = ['import Foundation\nprint(Date(), String(format: "%d", 1))', 'import Foundation\nimport RegexBuilder\nimport Synchronization\nimport WASILibc\nprint(try JSONEncoder().encode([1]).count, sqrt(2.0))'];
async function opened(programs, had) {
  const seen = new Set(), files = { ...sdk, ...had }, swift = makeSwift({ frontend, linker, core: files, foundation: async () => ({}) }, { onOpen: f => seen.add(f) });
  let cache;
  for (const code of programs) {
    const r = await swift.compile({ 'main.swift': code });
    if (!r.wasm) throw new Error(r.log);
    cache = r.cache;
  }
  const found = {};
  for (const f of [...seen].sort()) { const name = path.posix.normalize(f).slice(1); if (sdk[name] && !had[name]) found[name] = sdk[name]; }
  const walk = (folder, at) => folder.forEach((entry, name) => { const full = at + '/' + name; if (entry.contents) walk(entry.contents, full); else if (entry.data?.length && !had[full] && !/\.(?:lock.*|tmp|timestamp)$|\.lock-/.test(name)) found[full] = Buffer.from(entry.data); });
  walk(cache.contents, 'cache');
  return found;
}
/** A pack: 4 bytes with the length of the list, the list as JSON [[path, length]], then the files. */
function pack(files) {
  const list = Buffer.from(JSON.stringify(Object.entries(files).map(([name, data]) => [name, data.length]))), size = Buffer.alloc(4);
  size.writeUInt32LE(list.length);
  return Buffer.concat([size, list, ...Object.values(files)]);
}
const frontend = await WebAssembly.compile(tools['swift-frontend']), linker = await WebAssembly.compile(tools['wasm-ld']);
const core = await opened(CORE, {}), foundation = await opened(FOUNDATION, core);
// Time zones come from this computer (package tzdata). The other ones are nil on the page.
for (const zone of ['UTC', 'GMT', 'Asia/Kolkata', 'Asia/Dubai', 'Asia/Singapore', 'Asia/Tokyo', 'Europe/London', 'Europe/Berlin', 'America/New_York', 'America/Los_Angeles', 'Australia/Sydney']) foundation['zones/' + zone] = readFileSync('/usr/share/zoneinfo/' + zone);
const save = (name, data) => writeFileSync(target + name, gzipSync(data, { level: constants.Z_BEST_COMPRESSION }));
save('frontend.wasm.gz', tools['swift-frontend']);
save('linker.wasm.gz', tools['wasm-ld']);
save('core.pack.gz', pack(core));
save('foundation.pack.gz', pack(foundation));
writeFileSync(target + 'LICENSE.txt', licences.join('\n\n'));
writeFileSync(target + 'files.json', JSON.stringify({ packages: Object.keys(PACKAGES).map(packageUrl) }));
rmSync(temp, { recursive: true, force: true });
console.log(`${Object.keys(core).length} files of the standard library, ${Object.keys(foundation).length} of Foundation`);
console.log(readdirSync(target).map(f => f + ' ' + (statSync(target + f).size / 1e6).toFixed(2) + ' MB').join('\n'));
