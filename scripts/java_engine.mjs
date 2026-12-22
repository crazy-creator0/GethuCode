/** The Java engine in Node, for building and testing Java exercises (same code as the browser worker). */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createJava } from '../js/engine/java/core.js';

export { gradeJava, traceJava, tidy } from '../js/engine/java/core.js';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../node_modules/@live-codes/java-wasm/dist/teavm');

export async function nodeJava() {
  // The loader is an ES module in a package without "type": "module", so Node needs the .mjs name.
  const copy = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'java-wasm-')), 'runtime.mjs');
  fs.copyFileSync(path.join(DIR, 'compiler.wasm-runtime.js'), copy);
  const { load } = await import(pathToFileURL(copy).href);
  const read = name => { const b = fs.readFileSync(path.join(DIR, name)); return new Int8Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
  return createJava(load, read('compiler.wasm'), read('compile-classlib-teavm.bin'), read('runtime-classlib-teavm.bin'));
}
