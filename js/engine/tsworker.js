/**
 * Web worker that owns the TypeScript compiler, so checking never freezes the page.
 * Messages in: { id, code, tests }. Messages out: { id, result } or { id, error }.
 */
import ts from 'typescript';
import { createChecker, TS_LIBS } from './tscore.js';

// Lib files are loaded on demand (only the ones the root libs reference).
const LIB_FILES = import.meta.glob('../../node_modules/typescript/lib/lib.*.d.ts', { query: '?raw', import: 'default' });
const byName = {};
Object.keys(LIB_FILES).forEach(function (k) { byName[k.replace(/^.*\//, '')] = LIB_FILES[k]; });

let checkerPromise = null;
async function getChecker() {
  if (!checkerPromise) {
    checkerPromise = (async function () {
      const libs = {};
      let todo = TS_LIBS.slice();
      while (todo.length) {
        const batch = todo.filter(function (n) { return libs[n] == null && byName[n]; });
        todo = [];
        const texts = await Promise.all(batch.map(function (n) { return byName[n](); }));
        batch.forEach(function (n, i) {
          libs[n] = texts[i];
          for (const m of texts[i].matchAll(/\/\/\/\s*<reference\s+lib="([^"]+)"\s*\/>/g)) todo.push('lib.' + m[1].toLowerCase() + '.d.ts');
        });
      }
      return createChecker(ts, libs);
    })();
  }
  return checkerPromise;
}

self.onmessage = async function (e) {
  const d = e.data || {};
  try {
    const checker = await getChecker();
    const code = String(d.code || '');
    self.postMessage({ id: d.id, result: d.mode === 'transpile' ? checker.transpile(code) : checker.check(code, d.tests || []) });
  } catch (err) {
    self.postMessage({ id: d.id, error: String(err && err.message || err) });
  }
};
