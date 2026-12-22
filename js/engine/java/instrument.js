/**
 * Prepares learner Java for the browser.
 *
 * The compiler (TeaVM) turns Java into WebAssembly, where a bad array index, a call on null
 * or a wrong cast stops the whole program instead of throwing an exception Java code can
 * catch. So before compiling, this module adds small checks (GC.ix, GC.nn, GC.ck), a loop
 * guard, and, for the step view, a report of the line and variables before each statement.
 * Everything is inserted on the same line, so line numbers stay the learner's own.
 *
 * It is a statement-level parser: expressions are only scanned, never understood. If it meets
 * something it does not know it throws, and the caller runs the code without instrumentation.
 */

const MODIFIERS = new Set(['public', 'private', 'protected', 'static', 'final', 'abstract', 'native', 'synchronized', 'transient', 'volatile', 'strictfp', 'default', 'sealed']);
const PRIMITIVES = new Set(['int', 'long', 'double', 'float', 'char', 'byte', 'short', 'boolean']);
const KEYWORDS = new Set(['if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'try', 'catch', 'finally', 'return', 'throw', 'break', 'continue', 'new', 'instanceof', 'assert', 'synchronized', 'this', 'super', 'null', 'true', 'false', 'class', 'interface', 'enum', 'import', 'package', 'void', 'extends', 'implements', 'throws', ...PRIMITIVES]);
const OPS = ['>>>=', '<<=', '>>=', '...', '->', '::', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '==', '!=', '<=', '>=', '&&', '||', '<<'];
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '>>>=']);
const OPEN = { '(': ')', '[': ']', '{': '}' };

export function tokenize(src) {
  const out = [];
  let i = 0, line = 1;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') {
      const e = src.indexOf('*/', i + 2);
      if (e < 0) throw new Error('open comment');
      for (let k = i; k < e; k++) if (src[k] === '\n') line++;
      i = e + 2; continue;
    }
    const s = i, l = line;
    let k = 'op';
    if (src.startsWith('"""', i)) {
      k = 'str'; i += 3;
      while (i < n && !src.startsWith('"""', i)) { if (src[i] === '\\') i++; else if (src[i] === '\n') line++; i++; }
      i += 3;
    } else if (c === '"' || c === "'") {
      k = c === '"' ? 'str' : 'char'; i++;
      while (i < n && src[i] !== c) { if (src[i] === '\\') i++; if (src[i] === '\n') throw new Error('open string'); i++; }
      i++;
    } else if (/[A-Za-z_$\u0080-\uffff]/.test(c)) {
      k = 'id';
      while (i < n && /[\w$\u0080-\uffff]/.test(src[i])) i++;
    } else if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      k = 'num';
      while (i < n && (/[\w.]/.test(src[i]) || (/[+-]/.test(src[i]) && /[eE]/.test(src[i - 1]) && !/^0[xX]/.test(src.slice(s, i))))) i++;
    } else {
      const op = OPS.find(function (o) { return src.startsWith(o, i); });
      i += op ? op.length : 1;
    }
    out.push({ k, v: src.slice(s, i), s, e: i, line: l });
  }
  return out;
}

/** Index of the bracket that closes the one at `i`. */
function closer(toks, i) {
  let d = 0;
  for (let j = i; j < toks.length; j++) {
    const v = toks[j].k === 'op' ? toks[j].v : '';
    if (OPEN[v]) d++;
    else if (v === ')' || v === ']' || v === '}') { d--; if (!d) return j; }
  }
  throw new Error('unbalanced');
}

/** End of a generic argument list `<...>` that starts at `i`, or -1 when it is a comparison. */
function generics(toks, i) {
  let d = 0;
  for (let j = i; j < toks.length; j++) {
    const v = toks[j].v;
    if (v === '<') d++;
    else if (v === '>') { d--; if (!d) return j; }
    else if (!(toks[j].k === 'id' || v === ',' || v === '.' || v === '?' || v === '[' || v === ']' || v === '&' || v === '@')) return -1;
  }
  return -1;
}

/** End index (exclusive) of a type that starts at `i`, or -1. */
function typeEnd(toks, i) {
  if (!toks[i] || toks[i].k !== 'id' || (KEYWORDS.has(toks[i].v) && !PRIMITIVES.has(toks[i].v))) return -1;
  let j = i + 1;
  for (;;) {
    if (toks[j] && toks[j].v === '<') { const g = generics(toks, j); if (g < 0) return -1; j = g + 1; }
    if (toks[j] && toks[j].v === '.' && toks[j + 1] && toks[j + 1].k === 'id' && !KEYWORDS.has(toks[j + 1].v)) j += 2; else break;
  }
  while (toks[j] && toks[j].v === '[' && toks[j + 1] && toks[j + 1].v === ']') j += 2;
  if (toks[j] && toks[j].v === '...') j++;
  return j;
}

const isTypeDecl = function (toks, i) {
  const v = toks[i] && toks[i].v, nx = toks[i + 1];
  if (v === '@' && nx && nx.v === 'interface') return true;
  if (v === 'class' || v === 'interface' || v === 'enum') return true;
  return v === 'record' && !!nx && nx.k === 'id' && !!toks[i + 2] && (toks[i + 2].v === '(' || toks[i + 2].v === '<');
};

function skipModifiers(toks, i) {
  for (;;) {
    const t = toks[i];
    if (!t) return i;
    if (t.v === '@' && toks[i + 1] && toks[i + 1].v !== 'interface') {
      i += 2;
      while (toks[i] && toks[i].v === '.') i += 2;
      if (toks[i] && toks[i].v === '(') i = closer(toks, i) + 1;
    } else if (t.v === 'non' && toks[i + 1] && toks[i + 1].v === '-') i += 3;
    else if (MODIFIERS.has(t.v) && !(t.v === 'default' && toks[i + 1] && (toks[i + 1].v === ':' || toks[i + 1].v === '->')) &&
      !(t.v === 'synchronized' && toks[i + 1] && toks[i + 1].v === '(')) i++;
    else return i;
  }
}

/**
 * Lesson snippets may leave out the class and main, as in jshell. Sorts the code into imports,
 * types, methods and statements and wraps them. Returns { source, lines, name, call } where
 * lines[k] is the learner's line number of generated line k + 1.
 */
export function wrapProgram(src) {
  const toks = tokenize(src);
  const parts = { imports: [], types: [], methods: [], stmts: [] };
  let i = 0, mainType = null, publicType = null, call = '';
  while (i < toks.length) {
    const start = i;
    if (toks[i].v === ';') { i++; continue; }
    if (toks[i].v === 'import' || toks[i].v === 'package') {
      while (toks[i] && toks[i].v !== ';') i++;
      i++;
      parts.imports.push([start, i]);
      continue;
    }
    let j = skipModifiers(toks, i);
    if (isTypeDecl(toks, j)) {
      const nameTok = toks[j].v === '@' ? toks[j + 2] : toks[j + 1];
      let b = j + 2;
      while (toks[b] && toks[b].v !== '{') b = toks[b].v === '(' ? closer(toks, b) + 1 : b + 1;
      const end = closer(toks, b);
      for (let m = b + 1; m < end; m++) {
        if (OPEN[toks[m].v] && toks[m].v !== '(') { m = closer(toks, m); continue; }
        if (toks[m].v === 'main' && toks[m - 1].v === 'void' && toks[m + 1].v === '(' && !mainType) {
          let s = m;
          while (s > b && !['{', '}', ';'].includes(toks[s - 1].v)) s--;
          const isStatic = toks.slice(s, m).some(function (t) { return t.v === 'static'; }) || toks[j].v === 'interface';
          mainType = nameTok.v;
          call = (isStatic ? mainType : 'new ' + mainType + '()') + '.main(' + (toks[m + 2].v === ')' ? '' : 'args') + ');';
        }
      }
      if (toks.slice(i, j).some(function (t) { return t.v === 'public'; })) publicType = nameTok.v;
      parts.types.push([start, end + 1, toks[j].v, toks.slice(i, j).some(function (t) { return t.v === 'static'; })]);
      i = end + 1;
      continue;
    }
    // A method: [<T>] type name ( params ) [throws ...] {
    let t0 = j;
    if (toks[t0].v === '<') t0 = generics(toks, t0) + 1;
    const te = toks[t0].v === 'void' ? t0 + 1 : typeEnd(toks, t0);
    if (te > 0 && toks[te] && toks[te].k === 'id' && !KEYWORDS.has(toks[te].v) && toks[te + 1] && toks[te + 1].v === '(') {
      let b = closer(toks, te + 1) + 1;
      while (toks[b] && toks[b].v !== '{' && toks[b].v !== ';') b++;
      if (toks[b] && toks[b].v === '{') {
        const end = closer(toks, b);
        if (toks[te].v === 'main') call = 'main(' + (toks[te + 2].v === ')' ? '' : 'args') + ');';
        parts.methods.push([start, end + 1, toks.slice(i, t0).some(function (t) { return t.v === 'static'; })]);
        i = end + 1;
        continue;
      }
    }
    // A statement: up to its `;`, or its last block.
    i = stmtEnd(toks, i);
    parts.stmts.push([start, i]);
  }
  const typeNames = parts.types.map(function (p) { let k = p[0]; while (!isTypeDecl(toks, k)) k++; return toks[k + 1].v; });
  const onlyTypes = !mainType && parts.types.length && !parts.stmts.length && !parts.methods.length;
  if (onlyTypes) mainType = typeNames.includes('Main') ? 'Main' : publicType || typeNames[0];
  if (mainType) {
    const n = src.split('\n').length;
    return { source: src, lines: Array.from({ length: n }, function (_, k) { return k + 1; }), name: publicType || 'Main', main: mainType, call: call, snippet: false };
  }
  // Put it together. Text between two parts (comments, blank lines) is dropped.
  const out = [], lines = [];
  const add = function (text, line) { text.split('\n').forEach(function (l, k) { out.push(l); lines.push(line ? line + k : 0); }); };
  const piece = function (p, pre) { add((pre || '') + src.slice(toks[p[0]].s, toks[p[1] - 1].e), toks[p[0]].line); };
  add('import java.util.*; import java.util.function.*; import java.util.stream.*; import java.math.*; import java.time.*; import java.io.*; import java.nio.file.*;');
  parts.imports.forEach(function (p) { if (toks[p[0]].v === 'import') piece(p); });
  add('public class Main {');
  parts.types.forEach(function (p) { piece(p, p[2] === 'class' && !p[3] ? 'static ' : ''); });
  parts.methods.forEach(function (p) { piece(p, p[2] ? '' : 'static '); });
  if (!call) {
    add('public static void main(String[] args) throws Throwable {');
    parts.stmts.forEach(function (p) { piece(p); });
    add('}');
    call = 'Main.main(args);';
  } else call = 'Main.' + call;
  add('}');
  return { source: out.join('\n'), lines: lines, name: 'Main', main: 'Main', call: call, snippet: true };
}

/** End (exclusive) of the statement at `i`, without looking inside. */
function stmtEnd(toks, i) {
  const v = toks[i].v;
  if (v === '{') return closer(toks, i) + 1;
  if (v === 'if' || v === 'while' || v === 'for' || (v === 'synchronized' && toks[i + 1].v === '(')) {
    let e = stmtEnd(toks, closer(toks, i + 1) + 1);
    if (v === 'if' && toks[e] && toks[e].v === 'else') e = stmtEnd(toks, e + 1);
    return e;
  }
  if (v === 'do') { let e = stmtEnd(toks, i + 1); while (toks[e] && toks[e].v !== ';') e++; return e + 1; }
  if (v === 'switch') { const b = closer(toks, i + 1) + 1; return closer(toks, b) + 1; }
  if (v === 'try') {
    let e = i + 1;
    if (toks[e].v === '(') e = closer(toks, e) + 1;
    e = closer(toks, e) + 1;
    while (toks[e] && (toks[e].v === 'catch' || toks[e].v === 'finally')) {
      if (toks[e].v === 'catch') e = closer(toks, e + 1) + 1; else e++;
      e = closer(toks, e) + 1;
    }
    return e;
  }
  if (toks[i].k === 'id' && toks[i + 1] && toks[i + 1].v === ':' ) return stmtEnd(toks, i + 2);
  let e = i;
  while (toks[e] && toks[e].v !== ';') e = OPEN[toks[e].v] ? closer(toks, e) + 1 : e + 1;
  return Math.min(e + 1, toks.length);
}

/**
 * Adds the checks. `opts.trace` also reports every step for the step view.
 * `lines` maps generated line numbers to the learner's (0 = not the learner's line).
 */
export function instrument(src, lines, opts) {
  const trace = !!(opts && opts.trace);
  const toks = tokenize(src);
  const ins = [];
  const put = function (pos, text, rank) { ins.push({ pos, text, rank: rank || 0, n: ins.length }); };
  const lineOf = function (t) { return lines ? lines[t.line - 1] || 0 : t.line; };
  const names = new Set(), typeVars = new Set(), userTypes = new Set();
  const V = function (i) { return toks[i] ? toks[i].v : ''; };
  const q = function (s) { return '"' + s.replace(/\s+/g, ' ').replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; };

  // ── What is declared anywhere: variable names, classes, type parameters.
  for (let i = 0; i < toks.length; i++) {
    if (isTypeDecl(toks, i) && toks[i].v !== '@') {
      userTypes.add(V(i + 1));
      if (V(i + 2) === '<') { const g = generics(toks, i + 2); for (let j = i + 3; j < g; j++) if (toks[j].k === 'id' && ['<', ','].includes(V(j - 1))) typeVars.add(V(j)); }
    }
    if (V(i) === '<' && i && (MODIFIERS.has(V(i - 1)) || ['{', '}', ';'].includes(V(i - 1)))) {
      const g = generics(toks, i);
      for (let j = i + 1; j < g; j++) if (toks[j].k === 'id' && ['<', ','].includes(V(j - 1))) typeVars.add(V(j));
    }
    if (toks[i].k === 'id' && !KEYWORDS.has(V(i))) {
      const p = toks[i - 1], nx = V(i + 1);
      if (nx === '->' ) names.add(V(i));
      if (p && (p.k === 'id' && (!KEYWORDS.has(p.v) || PRIMITIVES.has(p.v)) || p.v === '>' || p.v === ']' || p.v === '...') &&
        ['=', ';', ':', ',', ')', '->', '&&', '||', '?'].includes(nx)) names.add(V(i));
      if (nx === ',' || nx === ')') { // (a, b) ->
        let j = i; while (toks[j] && (toks[j].k === 'id' || toks[j].v === ',')) j++;
        if (V(j) === ')' && V(j + 1) === '->') names.add(V(i));
      }
      if (p && p.v === ',' && (nx === '=' || nx === ';' || nx === ',')) names.add(V(i)); // int a = 1, b = 2;
    }
  }

  // ── Checks inside expressions.
  const typePos = function (i) { // is the name at i the tail of `new X[`, or part of a type?
    let j = i;
    while (V(j - 1) === '.') j -= 2;
    return V(j - 1) === 'new' || V(j - 1) === '@';
  };
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    // name.field[ index ]  →  name.field[GC.ix(name.field, index)]
    if (t.v === '[' && V(i + 1) !== ']' && i) {
      const p = toks[i - 1];
      let a = -1;
      if (p.k === 'id' && !PRIMITIVES.has(p.v) && !typePos(i - 1)) { a = i - 1; }
      else if (p.v === ']') { // grid[r][c]
        let j = i - 1;
        while (toks[j] && toks[j].v === ']') { let d = 0; do { if (V(j) === ']') d++; if (V(j) === '[') d--; j--; } while (d && j >= 0); }
        if (toks[j] && toks[j].k === 'id' && !PRIMITIVES.has(V(j)) && !typePos(j)) a = j;
      }
      if (a >= 0) {
        while (V(a - 1) === '.' && toks[a - 2] && toks[a - 2].k === 'id') a -= 2;
        const text = src.slice(toks[a].s, p.e);
        if (V(a - 1) !== '.' && !/[()=]|\+\+|--/.test(text)) {
          put(t.e, 'GC.ix(' + text + ',', 6);
          put(toks[closer(toks, i)].s, ')', -1);
        }
      }
    }
    // name.member  →  GC.nn(name,"name","member").member, for every step of a.b.c
    if (t.k === 'id' && names.has(t.v) && V(i - 1) !== '.' && V(i - 1) !== '::' && V(i + 1) === '.' && !['new', '@'].includes(V(i - 1)) && toks[i + 2] && toks[i + 2].k === 'id') {
      const stops = [];
      let j = i;
      while (V(j + 1) === '.' && toks[j + 2] && toks[j + 2].k === 'id') { stops.push(j); if (['(', '<'].includes(V(j + 3))) break; j += 2; }
      if (V(j) !== 'class') {
        put(t.s, 'GC.nn('.repeat(stops.length), 5);
        stops.forEach(function (s) {
          put(toks[s].e, ',' + q(src.slice(t.s, toks[s].e)) + ',' + q(V(s + 2) + (V(s + 3) === '(' ? '()' : '')) + ')', -2);
        });
      }
    }
    // list.get(i)  →  list.get(GC.li(list, i)), and Integer.parseInt(x) → GC.parseInt(x): same exceptions, Java's own messages
    if (t.k === 'id' && names.has(t.v) && V(i - 1) !== '.' && V(i + 1) === '.' && ['get', 'set', 'remove'].includes(V(i + 2)) && V(i + 3) === '(' && V(i + 4) !== ')') {
      const c = closer(toks, i + 3);
      let e = i + 4, plain = true;
      while (e < c && V(e) !== ',') { if (V(e) === '->' || V(e) === '<') plain = false; e = OPEN[V(e)] ? closer(toks, e) + 1 : e + 1; }
      if (plain) { put(toks[i + 3].e, 'GC.li(' + t.v + ',', 7); put(toks[e - 1].e, ')', -4); }
    }
    if ((t.v === 'Integer' || t.v === 'Double') && V(i + 1) === '.' && (V(i + 2) === 'parseInt' || V(i + 2) === 'parseDouble') && V(i + 3) === '(' && !V(i + 4).includes(')')) ins.push({ pos: t.s, text: 'GC', rank: 1, n: ins.length, skip: t.v.length });
    // TeaVM's distinct() lets repeats through right after flatMap(...): use a filter that remembers.
    if (t.v === 'distinct' && V(i - 1) === '.' && V(i - 2) === ')' && V(i + 1) === '(') {
      let j = i - 2, d = 0;
      do { if (V(j) === ')') d++; if (V(j) === '(') d--; j--; } while (d && j >= 0);
      if (V(j) === 'flatMap') ins.push({ pos: t.s, text: 'filter(GC.first())', rank: 1, n: ins.length, skip: toks[closer(toks, i + 1)].e - t.s });
    }
    // (Dog) animal  →  (Dog) GC.ck(Dog.class, animal)
    if (t.v === '(' && toks[i + 1] && toks[i + 1].k === 'id' && /^[A-Z]/.test(V(i + 1)) && !typeVars.has(V(i + 1)) && (i === 0 || !(toks[i - 1].k === 'id' && !['return', 'case', 'throw', 'yield', 'else'].includes(V(i - 1))) && !['>', ')', ']'].includes(V(i - 1)))) {
      const e = typeEnd(toks, i + 1);
      if (e > 0 && V(e) === ')' && V(e - 1) !== ']' && toks[e + 1] && ((toks[e + 1].k === 'id' && !['instanceof', 'switch', 'new'].includes(V(e + 1))) || toks[e + 1].k === 'str') && V(e + 2) !== '->') {
        let j = e + 1;
        for (;;) {
          if (V(j + 1) === '.' && toks[j + 2] && toks[j + 2].k === 'id') j += 2;
          else if (V(j + 1) === '(' || V(j + 1) === '[') j = closer(toks, j + 1);
          else break;
        }
        let g = i + 1;
        while (V(g + 1) === '.') g += 2;
        put(toks[e + 1].s, 'GC.ck(' + src.slice(toks[i + 1].s, toks[g].e) + '.class,', 9);
        put(toks[j].e, ')', -3);
      }
    }
  }

  // ── Statements. A scope holds the variables that surely have a value here.
  const scopeCopy = function (s) { return { vars: s.vars.slice(), declared: { ...s.declared }, line: s.line }; };
  const snap = function (sc) { return sc.vars.map(function (v) { return ',' + q(v[1] + ' ' + v[0]) + ',' + v[0]; }).join(''); };
  const at = function (tok, sc) { return trace && lineOf(tok) ? 'GC.at(' + lineOf(tok) + snap(sc) + ');' : lineOf(tok) ? 'GC.line=' + lineOf(tok) + ';' : ''; };
  const setVar = function (sc, name, type) {
    if (!sc.vars.some(function (v) { return v[0] === name; })) sc.vars.push([name, type]);
  };

  /** Blocks hidden in an expression: lambdas, switch arms and anonymous classes. */
  function expr(i, end, sc) {
    while (i < end) {
      const v = V(i);
      if (v === '->' && V(i + 1) === '{') {
        const inner = { vars: [], declared: {} };
        lambdaParams(i, inner);
        block(i + 1, inner, 'lambda');
        i = closer(toks, i + 1) + 1;
      } else if (v === 'switch' && V(i + 1) === '(') {
        const b = closer(toks, i + 1) + 1;
        expr(i + 2, b - 1, sc);
        switchBody(b, sc, true);
        i = closer(toks, b) + 1;
      } else if (v === '{' && V(i - 1) === ')' && anonymousClass(i)) {
        members(i, null);
        i = closer(toks, i) + 1;
      } else i++;
    }
  }
  function anonymousClass(i) {
    let j = i - 1, d = 0;
    do { if (V(j) === ')') d++; if (V(j) === '(') d--; j--; } while (d && j >= 0);
    while (j > 0 && (toks[j].k === 'id' || ['<', '>', ',', '.', '?'].includes(V(j)))) { if (V(j) === 'new') return true; j--; }
    return false;
  }
  function lambdaParams(arrow, sc) {
    if (toks[arrow - 1].k === 'id') { sc.vars.push([V(arrow - 1), '']); return; }
    let j = arrow - 1, d = 0;
    do { if (V(j) === ')') d++; if (V(j) === '(') d--; j--; } while (d && j >= 0);
    params(j + 1, sc);
  }
  function params(open, sc) {
    const end = closer(toks, open);
    let i = open + 1;
    while (i < end) {
      i = skipModifiers(toks, i);
      const te = typeEnd(toks, i);
      if (te > 0 && toks[te] && toks[te].k === 'id' && te < end) {
        sc.vars.push([V(te), src.slice(toks[i].s, toks[te - 1].e)]);
        i = te + 1;
      } else { if (toks[i].k === 'id') sc.vars.push([V(i), '']); i++; }
      while (i < end && V(i) !== ',') i++;
      i++;
    }
  }

  /** The block at `i`. `frame` names a method: its calls show in the step view. Returns names given a value. */
  function block(i, sc, frame) {
    const end = closer(toks, i);
    const inner = scopeCopy(sc);
    let j = i + 1;
    let open = i;
    if (frame !== undefined && (V(j) === 'super' || V(j) === 'this') && V(j + 1) === '(') { // must stay first
      const e = stmtEnd(toks, j);
      expr(j, e, inner);
      open = e - 1; j = e;
    }
    if (frame !== undefined) {
      put(toks[open].e, 'GC.in(' + q(frame) + ');try{', -9);
      put(toks[end].s, '}finally{GC.out(' + (lineOf(toks[end]) || 0) + ');}', 9);
    }
    const got = new Set();
    while (j < end) j = stmt(j, inner, false, got);
    return got;
  }

  /** One statement. `bare`: it is the brace-less body of an if or a loop. Returns the index after it. */
  function stmt(i, sc, bare, got, quiet) {
    const v = V(i), tok = toks[i];
    const end = stmtEnd(toks, i);
    if (v === '{') { block(i, sc).forEach(function (n) { got.add(n); assigned(sc, n); }); return end; }
    if (v === ';') return end;
    const m = skipModifiers(toks, i);
    if (isTypeDecl(toks, m)) { return typeDecl(m) + 1; }
    if (tok.k === 'id' && V(i + 1) === ':' && !KEYWORDS.has(v)) { put(tok.s, (bare ? '{' : '') + at(tok, sc), 8); if (bare) put(toks[end - 1].e, '}', -8); return stmt(i + 2, sc, false, got, true); }
    const pre = quiet ? '' : at(tok, sc); // nothing may stand between a label and its loop
    put(tok.s, (bare ? '{' : '') + pre, 8);
    if (bare) put(toks[end - 1].e, '}', -8);
    const body = function (k, s2, loop) { // the statement after if (...) or while (...)
      const g = new Set();
      if (loop) {
        const each = 'GC.tick(' + lineOf(tok) + ');' + (trace && v !== 'do' ? at(tok, s2) : ''); // every round of the loop
        if (V(k) === '{') put(toks[k].e, each, -5);
        else { put(toks[k].s, '{' + each, 10); put(toks[stmtEnd(toks, k) - 1].e, '}', -10); }
      }
      if (V(k) === ';') return g;
      if (V(k) === '{') return block(k, s2);
      stmt(k, scopeCopy(s2), true, g);
      return g;
    };
    if (v === 'if') {
      const c = closer(toks, i + 1);
      expr(i + 2, c, sc);
      const a = body(c + 1, sc);
      const e = stmtEnd(toks, c + 1);
      if (V(e) === 'else') {
        const b = body(e + 1, sc);
        a.forEach(function (n) { if (b.has(n)) { got.add(n); assigned(sc, n); } });
      }
      return end;
    }
    if (v === 'while') { const c = closer(toks, i + 1); expr(i + 2, c, sc); body(c + 1, sc, true); return end; }
    if (v === 'do') { body(i + 1, sc, true); const e = stmtEnd(toks, i + 1); expr(e, end, sc); return end; }
    if (v === 'for') {
      const c = closer(toks, i + 1);
      const s2 = scopeCopy(sc);
      let j = skipModifiers(toks, i + 2);
      const te = typeEnd(toks, j);
      if (te > 0 && toks[te].k === 'id' && te < c) {
        if (V(te + 1) === ':') { expr(te + 2, c, sc); setVar(s2, V(te), src.slice(toks[j].s, toks[te - 1].e)); }
        else {
          const semi = declaration(j, s2, new Set());
          expr(semi, c, s2);
        }
      } else expr(j, c, sc);
      body(c + 1, s2, true);
      return end;
    }
    if (v === 'switch') { const b = closer(toks, i + 1) + 1; expr(i + 2, b - 1, sc); switchBody(b, sc, false); return end; }
    if (v === 'synchronized') { const b = closer(toks, i + 1) + 1; block(b, sc); return end; }
    if (v === 'try') {
      const s2 = scopeCopy(sc);
      let j = i + 1;
      if (V(j) === '(') {
        const c = closer(toks, j);
        let k = j + 1;
        while (k < c) { const d = skipModifiers(toks, k); const te = typeEnd(toks, d); if (te > 0 && toks[te].k === 'id') { let e = te; while (e < c && V(e) !== ';') e = OPEN[V(e)] ? closer(toks, e) + 1 : e + 1; expr(te + 1, e, sc); setVar(s2, V(te), src.slice(toks[d].s, toks[te - 1].e)); k = e + 1; } else break; }
        j = c + 1;
      }
      block(j, s2);
      j = closer(toks, j) + 1;
      while (V(j) === 'catch' || V(j) === 'finally') {
        const s3 = scopeCopy(sc);
        if (V(j) === 'catch') {
          const c = closer(toks, j + 1);
          const from = skipModifiers(toks, j + 2);
          setVar(s3, V(c - 1), src.slice(toks[from].s, toks[c - 2].e));
          j = c + 1;
        } else j++;
        block(j, s3);
        j = closer(toks, j) + 1;
      }
      return end;
    }
    if (v === 'return') {
      if (V(i + 1) !== ';') {
        expr(i + 1, end - 1, sc);
        if (trace && lineOf(tok)) { put(tok.e, ' GC.ret(' + lineOf(tok) + ',(', -7); put(toks[end - 1].s, '))', 7); }
      }
      return end;
    }
    if (['throw', 'break', 'continue', 'assert', 'yield'].includes(v)) { expr(i, end, sc); return end; }
    // A local variable, or an expression.
    const d = skipModifiers(toks, i);
    const te = typeEnd(toks, d);
    if (te > 0 && toks[te] && toks[te].k === 'id' && !KEYWORDS.has(V(te)) && ['=', ';', ',', '['].includes(V(te + 1))) { declaration(d, sc, got); return end; }
    expr(i, end, sc);
    if (tok.k === 'id' && ASSIGN.has(V(i + 1)) && sc.declared[v] !== undefined) { got.add(v); assigned(sc, v); }
    return end;
  }
  function assigned(sc, name) { if (sc.declared[name] !== undefined) setVar(sc, name, sc.declared[name]); }

  /** `int a = 1, b;` from its type at `i`. Returns the index of the `;`. */
  function declaration(i, sc) {
    const te = typeEnd(toks, i);
    const type = src.slice(toks[i].s, toks[te - 1].e);
    let j = te;
    for (;;) {
      const name = V(j);
      sc.declared[name] = type;
      j++;
      while (V(j) === '[') j += 2;
      if (V(j) === '=') {
        let e = j + 1;
        while (toks[e] && V(e) !== ';' && V(e) !== ',') {
          if (V(e) === '<') { const g = generics(toks, e); if (g > 0) { e = g + 1; continue; } }
          e = OPEN[V(e)] ? closer(toks, e) + 1 : e + 1;
        }
        expr(j + 1, e, sc);
        setVar(sc, name, type);
        j = e;
      }
      if (V(j) !== ',') return j;
      j++;
    }
  }

  function switchBody(b, sc, isExpr) {
    const end = closer(toks, b);
    let j = b + 1;
    while (j < end) {
      if (V(j) !== 'case' && V(j) !== 'default') { j = stmt(j, scopeCopy(sc), false, new Set()); continue; }
      while (V(j) !== '->' && V(j) !== ':') j = OPEN[V(j)] ? closer(toks, j) + 1 : j + 1;
      if (V(j) === ':') { j++; continue; }
      j++;
      if (V(j) === '{') { block(j, sc); j = closer(toks, j) + 1; }
      else {
        const e = stmtEnd(toks, j);
        if (!isExpr && V(j) !== 'throw' && lineOf(toks[j])) { put(toks[j].s, '{' + at(toks[j], sc), 8); put(toks[e - 1].e, '}', -8); }
        expr(j, e, sc);
        j = e;
      }
    }
  }

  /** The type whose keyword is at `i`. Returns the index of its closing brace. */
  function typeDecl(i) {
    if (V(i) === '@') { let b = i; while (V(b) !== '{') b++; return closer(toks, b); }
    const kind = V(i), name = V(i + 1);
    let b = i + 2, impl = -1, ext = '';
    const comps = [];
    while (V(b) !== '{') {
      if (V(b) === '(') { if (kind === 'record') params(b, { vars: comps }); b = closer(toks, b) + 1; continue; }
      if (V(b) === 'extends') ext = V(b + 1);
      if (V(b) === 'implements') impl = b;
      if (V(b) === 'permits') break;
      b++;
    }
    const headEnd = b;
    while (V(b) !== '{') b++;
    const fields = members(b, name, kind);
    if (trace && kind !== 'interface' && kind !== 'enum') {
      put(toks[headEnd - 1].e, impl < 0 ? ' implements GC.F' : ', GC.F', -4);
      const own = (kind === 'record' ? comps : fields).map(function (f) { return q(f[1] + ' ' + f[0]) + ',' + (kind === 'record' ? 'this.' : 'this.') + f[0]; }).join(',');
      put(toks[b].e, 'public Object[] gcf(){return ' + (ext && userTypes.has(ext) && kind === 'class' ? 'GC.join(super.gcf(),' : 'GC.join(null,') + 'new Object[]{' + own + '});}', -9);
    }
    return closer(toks, b);
  }

  /** Members of the type body at `b`. Returns its instance fields as [name, type]. */
  function members(b, typeName, kind) {
    const end = closer(toks, b);
    const fields = [];
    let i = b + 1;
    if (kind === 'enum') {
      while (i < end && V(i) !== ';') {
        if (V(i) === '{') { members(i, null); i = closer(toks, i) + 1; } else i = OPEN[V(i)] ? closer(toks, i) + 1 : i + 1;
      }
      i++;
    }
    while (i < end) {
      if (V(i) === ';') { i++; continue; }
      const m = skipModifiers(toks, i);
      const isStatic = toks.slice(i, m).some(function (t) { return t.v === 'static'; });
      if (V(m) === '{') { block(m, { vars: [], declared: {} }, isStatic ? 'static { }' : 'init { }'); i = closer(toks, m) + 1; continue; }
      if (isTypeDecl(toks, m)) { i = typeDecl(m) + 1; continue; }
      let j = m;
      if (V(j) === '<') j = generics(toks, j) + 1;
      const s0 = j;
      while (j < end && !['(', '=', ';', '{'].includes(V(j))) j++;
      if (V(j) === '(' || V(j) === '{') {
        const name = V(j - 1);
        const sc = { vars: [], declared: {} };
        if (V(j) === '(') { params(j, sc); j = closer(toks, j) + 1; }
        while (V(j) !== '{' && V(j) !== ';') j++;
        if (V(j) === '{') {
          if (name === 'main') sc.vars = sc.vars.filter(function (v) { return !/^String\s*(\[\]|\.\.\.)/.test(v[1]); });
          block(j, sc, name === typeName ? 'new ' + name : name);
          j = closer(toks, j);
        }
        i = j + 1;
        continue;
      }
      // Field(s)
      const te = typeEnd(toks, s0);
      const e = stmtEnd(toks, s0);
      expr(s0, e, { vars: [], declared: {} });
      if (te > 0 && !isStatic && kind !== 'interface') {
        const type = src.slice(toks[s0].s, toks[te - 1].e);
        let k = te;
        while (k < e) { fields.push([V(k), type]); while (k < e && V(k) !== ',') { if (V(k) === '<') { const g = generics(toks, k); if (g > 0) { k = g + 1; continue; } } k = OPEN[V(k)] ? closer(toks, k) + 1 : k + 1; } k++; }
      }
      i = e;
    }
    return fields;
  }

  let i = 0;
  while (i < toks.length) {
    if (V(i) === 'import' || V(i) === 'package') { while (V(i) !== ';') i++; i++; continue; }
    if (V(i) === ';') { i++; continue; }
    const m = skipModifiers(toks, i);
    if (!isTypeDecl(toks, m)) throw new Error('unexpected ' + V(m));
    i = typeDecl(m) + 1;
  }

  // Same position: closing text (negative rank) goes first, then opening text, outermost first.
  ins.sort(function (a, b) {
    if (a.pos !== b.pos) return a.pos - b.pos;
    const ca = a.rank < 0, cb = b.rank < 0;
    if (ca !== cb) return ca ? -1 : 1;
    return ca ? b.rank - a.rank || a.n - b.n : b.rank - a.rank || a.n - b.n;
  });
  let out = '', p = 0;
  ins.forEach(function (x) { out += src.slice(p, x.pos) + x.text; p = x.pos + (x.skip || 0); });
  return out + src.slice(p);
}
