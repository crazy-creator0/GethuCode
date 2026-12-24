/** The Kotlin code around the learner's file: it adds the missing parts of the library, calls the functions and starts the tests. */
import { COROUTINES, FLOWS } from './coroutines.js';
import { BASE, NATIVE, PARTS, SHOW } from './shims.js';

/** The code without comments and texts, but every letter stays where it is. */
const bare = source => source.replace(/"""[\s\S]*?"""|\/\/.*|\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\.|[^'\\\n])+'/g, m => m.replace(/[^\n]/g, ' '));
const MAIN = /^((?:suspend )?fun )main(?=\s*\(([^)]*)\))/m;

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
  const parts = native ? NATIVE : BASE + PARTS.filter(([when]) => when.test(plain)).map(p => p[1]).join('') + (waits ? COROUTINES : '') + (/^import kotlinx\.coroutines\.flow\./m.test(plain) ? FLOWS : '');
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
