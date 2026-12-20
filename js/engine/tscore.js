/**
 * TypeScript checking core, shared by the browser worker (tsworker.js) and the tests.
 * It type-checks learner code with the real TypeScript compiler (strict mode) and
 * turns it into plain JavaScript that the normal sandboxes can run.
 *
 * createChecker(ts, libs) needs the `typescript` module and a map of lib file name to
 * text (lib.es2022.d.ts, lib.dom.d.ts and everything they reference).
 */

export const TS_LIBS = ['lib.es2023.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'];

/** Every lib file the root libs need, following `/// <reference lib="..." />`. */
export function libClosure(readLib, roots) {
  const seen = new Set();
  const todo = (roots || TS_LIBS).slice();
  while (todo.length) {
    const name = todo.pop();
    if (seen.has(name)) continue;
    seen.add(name);
    const text = readLib(name);
    if (text == null) continue;
    for (const m of text.matchAll(/\/\/\/\s*<reference\s+lib="([^"]+)"\s*\/>/g)) todo.push('lib.' + m[1].toLowerCase() + '.d.ts');
  }
  return [...seen];
}

/** Remove module syntax so the JavaScript can run inside a plain function body. */
export function toScript(js) {
  return js
    .replace(/^\s*["']use strict["'];?\s*$/m, '') // run like the JavaScript exercises (sloppy global code)
    .replace(/^\s*export\s*\{\s*\};?\s*$/gm, '')
    .replace(/^\s*import\s+[^;]*?from\s*["'](react|react-dom|react-dom\/client)["'];?\s*$/gm, '') // React is a global in previews
    .replace(/^(\s*)export\s+default\s+(?=function|class|async)/gm, '$1')
    .replace(/^(\s*)export\s+(?=(const|let|var|function|class|async|enum)\b)/gm, '$1');
}

export function createChecker(ts, libs) {
  const options = {
    strict: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleDetection: ts.ModuleDetectionKind.Force, // every snippet is its own module: no clashes with DOM globals like `name`
    lib: TS_LIBS,
    noEmit: true,
    skipLibCheck: true,
    noImplicitOverride: true,
    exactOptionalPropertyTypes: false,
    useDefineForClassFields: true,
    jsx: ts.JsxEmit.Preserve
  };
  const libCache = new Map(); // parsed lib files are reused between checks
  const FILE = '/main.ts';

  function hostFor(text) {
    return {
      getSourceFile(name, lang) {
        const base = name.replace(/^.*\//, '');
        if (name === FILE) return ts.createSourceFile(FILE, text, lang, true);
        if (libs[base] != null) {
          if (!libCache.has(base)) libCache.set(base, ts.createSourceFile(name, libs[base], lang, true));
          return libCache.get(base);
        }
        return undefined;
      },
      getDefaultLibFileName: () => '/lib/lib.d.ts',
      getDefaultLibLocation: () => '/lib',
      writeFile() {},
      getCurrentDirectory: () => '/',
      getDirectories: () => [],
      fileExists: n => n === FILE || libs[n.replace(/^.*\//, '')] != null,
      readFile: n => (n === FILE ? text : libs[n.replace(/^.*\//, '')]),
      getCanonicalFileName: n => n,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => '\n'
    };
  }

  /**
   * Check `code`. `tests` are extra snippets (type tests) checked together with it, each in
   * its own block. Returns { errors, tests: [{ errors }], js }. Error lines are 1-based lines
   * of `code` (tests report their own errors).
   */
  function check(code, tests) {
    tests = tests || [];
    const parts = [code];
    const ranges = [[0, code.length]];
    let text = code;
    tests.forEach(function (t) {
      const head = '\n;{\n';
      const start = text.length + head.length;
      text += head + t + '\n}';
      ranges.push([start, start + t.length]);
      parts.push(t);
    });
    const program = ts.createProgram({ rootNames: [FILE], options: options, host: hostFor(text) });
    const sf = program.getSourceFile(FILE);
    const diags = program.getSyntacticDiagnostics(sf).concat(program.getSemanticDiagnostics(sf));
    const buckets = parts.map(() => []);
    diags.forEach(function (d) {
      const pos = d.start || 0;
      let idx = ranges.findIndex(r => pos >= r[0] && pos <= r[1]);
      if (idx < 0) idx = 0;
      const local = pos - ranges[idx][0];
      const before = parts[idx].slice(0, Math.max(0, local));
      const line = before.split('\n').length;
      const col = local - before.lastIndexOf('\n');
      buckets[idx].push({ line: line, col: col, code: d.code, message: ts.flattenDiagnosticMessageText(d.messageText, '\n') });
    });
    const out = ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.React, verbatimModuleSyntax: false }, reportDiagnostics: false });
    return { errors: buckets[0], tests: buckets.slice(1).map(e => ({ errors: e })), js: toScript(out.outputText) };
  }

  /** JSX/JS only: turn it into plain JavaScript (React.createElement), reporting syntax errors only. */
  function transpile(code) {
    const out = ts.transpileModule(code, { fileName: '/main.tsx', compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.React }, reportDiagnostics: true });
    const errors = (out.diagnostics || []).map(function (d) {
      const before = code.slice(0, d.start || 0);
      return { line: before.split('\n').length, col: (d.start || 0) - before.lastIndexOf('\n'), code: d.code, message: ts.flattenDiagnosticMessageText(d.messageText, '\n') };
    });
    return { errors: errors, js: toScript(out.outputText) };
  }

  return { check: check, transpile: transpile };
}

/** One readable line for an error, like the editor shows it. */
export function formatTsError(e) {
  return 'Line ' + e.line + ': ' + e.message.split('\n')[0] + ' (TS' + e.code + ')';
}
