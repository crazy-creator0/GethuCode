/** The Kotlin code around the learner's file: it adds the missing parts of the library, calls the functions and starts the tests. */
import { COROUTINES, FLOWS } from './coroutines.js';
import { BASE, NATIVE, PARTS, SHOW } from './shims.js';

/** The code without comments and texts, but every letter stays where it is. Code in a `${…}` stays, also when it has texts of its own. */
function bare(source) {
  let out = '', i = 0;
  const hide = n => { out += source.slice(i, i + n).replace(/[^\n]/g, ' '); i += n; };
  const code = end => {
    let depth = 0;
    while (i < source.length) {
      const rest = source.slice(i, i + 3), c = rest[0];
      if (end && c === '}' && !depth) return;
      if (c === '{') depth++;
      else if (c === '}') depth--;
      if (rest.startsWith('//')) { const at = source.indexOf('\n', i); hide((at < 0 ? source.length : at) - i); }
      else if (rest.startsWith('/*')) { const at = source.indexOf('*/', i + 2); hide((at < 0 ? source.length : at + 2) - i); }
      else if (rest === '"""') text('"""');
      else if (c === '"') text('"');
      else if (c === "'") hide(/^'(?:\\.|[^'\\\n])+'/.exec(source.slice(i, i + 12))?.[0].length || 1);
      else { out += c; i++; }
    }
  };
  const text = quote => {
    hide(quote.length);
    while (i < source.length) {
      if (source.startsWith(quote, i)) { hide(quote.length); while (quote.length > 1 && source[i] === '"') hide(1); return; }
      if (quote.length === 1 && source[i] === '\n') return;
      if (quote.length === 1 && source[i] === '\\') hide(2);
      else if (source.startsWith('${', i)) { hide(2); code(true); hide(1); } else hide(1);
    }
  };
  code(false);
  return out;
}
const MAIN = /^((?:suspend )?fun )main(?=\s*\(([^)]*)\))/m;

/** The declarations of a library text that `code` needs, also the ones that those need. The compiler takes seconds for the whole library. */
function needed(library, code) {
  const times = /\bkotlin\.time\b/.test(code); // Duration brings a big part of the standard library with it
  const units = library.split(/\n(?=[a-z@])/).filter(u => u.trim() && (times || !u.includes('kotlin.time.Duration'))).map(text => {
    const head = text.replace(/^(?:@\w+(?:\([^)]*\))?\s+)*/, '');
    const name = /^(?:[a-z]+ )*?(?:fun interface|class|interface|object|typealias) (\w+)/.exec(head)?.[1] ?? /^(?:[a-z]+ )*?(?:fun|val|var) (?:<.+?>+ )?(?:[\w.]+(?:<.*?>+)?\??\.)?(\w+)\s*[(:=]/.exec(head)?.[1];
    return { text, name: /^(?:[a-z]+ )*operator /.test(head) ? undefined : name, uses: new Set(text.match(/\w+/g)) };
  });
  const taken = new Set(units.filter(u => !u.name)), todo = [new Set(code.match(/\w+/g)), ...[...taken].map(u => u.uses)];
  while (todo.length) {
    const words = todo.pop();
    for (const u of units) if (!taken.has(u) && words.has(u.name)) { taken.add(u); todo.push(u.uses); }
  }
  return units.filter(u => taken.has(u)).map(u => u.text).join('\n') + '\n';
}

/** The `@Test` functions: { name, call } */
export function testNames(source) {
  const plain = bare(source), found = [];
  let type = '';
  for (const m of plain.matchAll(/^(?:internal |open )?class (\w+)|^\}|^[ \t]*@Test\b(?:\s*@\w+(?:\([^)]*\))?)*\s*fun\s+(`[^`\n]+`|\w+)\s*\(/gm)) {
    if (m[1]) type = m[1];
    else if (!m[2]) type = '';
    else found.push({ name: m[2].replace(/`/g, ''), type, call: m[2] + '()' });
  }
  for (const t of found) {
    const own = t.type && new RegExp('^(?:internal |open )?class ' + t.type + '\\b[\\s\\S]*?^\\}', 'm').exec(plain)?.[0] || '';
    const all = word => [...own.matchAll(new RegExp('@' + word + '\\s*fun\\s+(`[^`\\n]+`|\\w+)', 'g'))].map(m => m[1] + '()');
    t.before = all('BeforeTest');
    t.after = all('AfterTest');
  }
  return found;
}
const callTest = (t, from = '') => (t.type ? `with(${from}${t.type}()) { ${[...t.before, t.call, ...t.after].join('; ')} }` : from + t.call);

/** Parts of the library that the page has as Kotlin source. Their import lines become spaces. */
const OWN = /^import (?:kotlinx\.coroutines\.[\w.*]+|kotlin\.(?:test|system)\.[\w.*]+|java\.io\.(?:File|IOException|FileNotFoundException|\*)|java\.util\.PriorityQueue)[ \t]*;?/gm;

/**
 * Puts the file together. `head` is the learner's code (all lines stay), `rest` is added below, `main` runs at the start.
 * `prefix` goes in front of the first line that is no import. Resolves { file, from }: the learner's line `from.line` got `from.add` letters more.
 */
function build(source, rest, main, native, prefix = '') {
  let code = source.replace(/^package .*/m, m => ' '.repeat(m.length));
  const plain = bare(code + '\n' + rest), waits = /^import kotlinx\.coroutines/m.test(plain) || /^suspend fun (?:main|zzMn)\b/m.test(plain);
  const parts = native ? NATIVE : BASE + PARTS.filter(([when]) => when.test(plain)).map(p => p[1]).join('') + (waits ? needed(COROUTINES + (/^import kotlinx\.coroutines\.flow\./m.test(plain) ? FLOWS : ''), code + rest + main) : '');
  // A name with its package, like java.io.File("a"), must work without the package as well.
  if (!native) code = code.replace(OWN, m => ' '.repeat(m.length)).replace(/\bjava\.io\.(?=File|IO)|\bjava\.util\.(?=PriorityQueue)/g, m => ' '.repeat(m.length));
  const imports = !native && waits ? 'import kotlin.coroutines.startCoroutine as zzStartCoroutine; ' : '';
  const lines = code.split('\n');
  const at = prefix ? Math.max(0, lines.reduce((n, l, i) => (/^import /.test(l) ? i + 1 : n), 0)) : 0;
  if (at >= lines.length) lines.push('');
  lines[at] = prefix + lines[at];
  lines[0] = imports + lines[0];
  const adds = {};
  if (imports) adds[1] = imports.length;
  if (prefix) adds[at + 1] = (adds[at + 1] || 0) + prefix.length;
  return { file: lines.join('\n') + '\n' + rest + '\n' + parts + '\n' + main, adds };
}
/** The learner's main gets another name, as the program starts with ours. */
const rename = source => {
  const m = MAIN.exec(bare(source));
  return m ? source.slice(0, m.index + m[1].length) + 'zzMn' + source.slice(m.index + m[1].length + 4) : source;
};
const startMain = (source, args, native) => {
  const m = MAIN.exec(bare(source));
  if (!m) return '';
  const call = 'zzMn(' + (m[2].trim() ? 'arrayOf(' + args.map(a => JSON.stringify(a).replace(/\$/g, '\\$')).join(', ') + ')' : '') + ')';
  return /^suspend/.test(m[1]) ? (native ? 'kotlinx.coroutines.runBlocking { ' : 'runBlocking { ') + call + ' }' : call;
};
const HEAD = 'fun main() { val zzWhat = zzAsk(); try { ';
const TAIL = ' } catch (e: Throwable) { zzWarn("Exception in thread \\"main\\" " + zzStack(e)); zzDie(1) } }';

/** An example or an exercise that is started like a program. A short example has no `fun main`. */
export function wholeFile(source, args = [], native = false) {
  const own = MAIN.test(bare(source));
  return build(own ? rename(source) : source, own ? '' : '}', HEAD + (own ? startMain(source, args, native) : 'zzMn()') + TAIL, native, own ? '' : 'fun zzMn() { ');
}

const guard = expr => `try { zzAnswer(zzShow(${expr})) } catch (e: Throwable) { zzAnswer("throws " + zzStack(e).substringBefore("\\nCaused by")) }`;
/** The learner's file and the checks. `more` is Kotlin code of the checks. `io` are the arguments of the checks that start main. */
export function checksFile(source, checks, more = '', io = [], native = false) {
  const own = checks.map((tc, i) => `private fun zzCheck${i}(): Any? = run<Any?> { ${tc.run}\n}`).join('\n');
  const arms = checks.map((tc, i) => `"${i}" -> ${guard(`zzCheck${i}()`)}`).join('\n') + '\n' + io.map((args, i) => `"main${i}" -> { ${startMain(source, args, native)} }`).join('\n');
  return build(rename(source), more + '\n' + own + '\n' + SHOW, HEAD + 'when (zzWhat) {\n' + arms + '\n}' + TAIL, native);
}
const runTest = call => `try { ${call}; zzAnswer("ok") } catch (e: Throwable) { zzAnswer(zzStack(e)) }`;
/** An example with tests. */
export function testRunFile(source, native = false) {
  const tests = testNames(source);
  return { tests, ...build(rename(source), '', HEAD + 'when (zzWhat) {\n' + tests.map((t, k) => `"${k}" -> ${runTest(callTest(t))}`).join('\n') + '\n}' + TAIL, native) };
}
/** The learner's tests, run against each of `impls`. Each gets an object of its own, so one compile is enough. */
export function testsFile(source, impls, native = false) {
  const tests = testNames(source), body = source.replace(/^import .*$/gm, m => ' '.repeat(m.length)), imports = source.match(/^import .*$/gm) || [];
  const [first, ...others] = impls.map((impl, i) => (i ? 'object Zz' + i + ' { ' : '') + (i ? body : source) + '\n' + impl + '\n}');
  const arms = impls.flatMap((impl, i) => tests.map((t, k) => `"${i}.${k}" -> ${runTest(callTest(t, 'Zz' + i + '.'))}`)).join('\n');
  return { tests, imports, ...build(first, others.join('\n'), HEAD + 'when (zzWhat) {\n' + arms + '\n}' + TAIL, native, 'object Zz0 { ') };
}
