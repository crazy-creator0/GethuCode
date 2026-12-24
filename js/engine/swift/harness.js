/** The Swift code around the learner's file. main.swift is the learner's own file, Checks.swift has the checks and what they need. */

/** The code without comments and texts, but every letter stays where it is. Code in a `\(…)` stays. */
export function bare(source) {
  let out = '', i = 0;
  const hide = n => { out += source.slice(i, i + n).replace(/[^\n]/g, ' '); i += n; };
  const code = end => {
    let depth = 0;
    while (i < source.length) {
      const c = source[i];
      if (end && c === ')' && !depth) return;
      if (c === '(') depth++;
      else if (c === ')') depth--;
      if (source.startsWith('//', i)) { const at = source.indexOf('\n', i); hide((at < 0 ? source.length : at) - i); }
      else if (source.startsWith('/*', i)) { const at = source.indexOf('*/', i + 2); hide((at < 0 ? source.length : at + 2) - i); }
      else if (/^#*"/.test(source.slice(i, i + 4))) { const marks = /^#*/.exec(source.slice(i, i + 4))[0]; text(marks, source.startsWith('"""', i + marks.length) ? '"""' : '"'); }
      else { out += c; i++; }
    }
  };
  const text = (marks, quote) => {
    hide(marks.length + quote.length);
    while (i < source.length) {
      if (source.startsWith(quote + marks, i)) { hide(quote.length + marks.length); return; }
      if (quote === '"' && source[i] === '\n') return;
      if (source.startsWith('\\' + marks + '(', i)) { hide(marks.length + 2); code(true); hide(1); } else if (source.startsWith('\\' + marks, i)) hide(marks.length + 2); else hide(1);
    }
  };
  code(false);
  return out;
}

/** The end of the bracket that opens at `from`. */
function closing(plain, from) {
  let depth = 0;
  for (let i = from; i < plain.length; i++) { if (/[([{]/.test(plain[i])) depth++; else if (/[)\]}]/.test(plain[i]) && --depth === 0) return i; }
  return plain.length;
}
/** `x; y; z` or lines: the last statement of a check gives its value. */
function withReturn(code) {
  const plain = bare(code);
  let depth = 0, last = 0;
  for (let i = 0; i < plain.length; i++) {
    if (/[([{]/.test(plain[i])) depth++; else if (/[)\]}]/.test(plain[i])) depth--;
    else if (!depth && (plain[i] === ';' || plain[i] === '\n') && plain.slice(i + 1).trim() && !/^\s*\./.test(plain.slice(i + 1))) last = i + 1;
  }
  const value = code.slice(last).trim();
  return code.slice(0, last) + (/^return\b/.test(value) ? ' ' : ' return ') + value;
}

/** The `@Test` functions: { name, call }. `@Test(arguments: list)` becomes one test for all values. */
export function testNames(source) {
  const plain = bare(source), found = [], types = [];
  for (const m of plain.matchAll(/\b(?:struct|class|actor|enum)\s+(\w+)[^{]*\{/g)) { const open = m.index + m[0].length - 1; types.push({ name: m[1], from: open, to: closing(plain, open) }); }
  for (const m of plain.matchAll(/@Test\b[ \t]*(\()?/g)) {
    const end = m[1] ? closing(plain, m.index + m[0].length - 1) + 1 : m.index + m[0].length, options = m[1] ? source.slice(m.index + m[0].length, end - 1) : '';
    const f = /^\s*(?:@\w+\s+)*(?:static\s+)?func\s+(`[^`\n]+`|\w+)\s*\(([^)]*)\)/.exec(plain.slice(end));
    if (!f) continue;
    const type = types.filter(t => t.from < m.index && m.index < t.to).at(-1), list = /arguments:\s*([\s\S]+)$/.exec(options)?.[1], label = f[2].trim().split(/[\s:]/)[0];
    const target = (type ? type.name + '().' : '') + f[1];
    found.push({ name: /^\s*"([^"]*)"/.exec(options)?.[1] || f[1].replace(/`/g, ''), call: list ? `for value in ${list} { zzCase = "with \\(zzShow(value)): "; try await ${target}(${label === '_' ? '' : label + ': '}value) }` : `try await ${target}()` });
  }
  return found;
}

/**
 * Swift Testing needs a macro of 40 MB, so its words become functions of TESTING below. Each new word is as long as the old one:
 * the messages of the compiler still point to the right place.
 */
function ownTesting(source) {
  let code = source;
  const plain = bare(source), blank = (from, to) => { code = code.slice(0, from) + code.slice(from, to).replace(/[^\n]/g, ' ') + code.slice(to); };
  for (const m of plain.matchAll(/^import Testing\b/gm)) blank(m.index, m.index + m[0].length);
  for (const m of plain.matchAll(/@(?:Test|Suite)\b[ \t]*(\()?/g)) blank(m.index, m[1] ? closing(plain, m.index + m[0].length - 1) + 1 : m.index + m[0].length);
  for (const m of plain.matchAll(/#(expect|require)\(/g)) {
    const open = m.index + m[0].length - 1, end = closing(plain, open);
    let depth = 0;
    code = code.slice(0, m.index) + (m[1] === 'expect' ? 'zzExpct' : 'zzRequir') + code.slice(open);
    for (let i = open + 1; i < end; i++) {
      if (/[([{]/.test(plain[i])) depth++; else if (/[)\]}]/.test(plain[i])) depth--;
      else if (!depth && /^ (?:==|!=) /.test(plain.slice(i, i + 4))) { code = code.slice(0, i + 1) + (plain[i + 1] === '=' ? '~~' : '!~') + code.slice(i + 3); break; }
    }
  }
  return code;
}

const START = String.raw`
#if canImport(Glibc)
import Glibc
#else
import WASILibc
#endif
nonisolated(unsafe) var zzFound: [String] = []
nonisolated(unsafe) var zzCase = ""
func zzAnswer(_ text: String) { print("\u{1}" + text + "\u{3}", terminator: ""); fflush(nil); exit(0) }
func zzNameOf(_ e: any Error) -> String { let t = String(describing: type(of: e)), s = zzShow(e); return s == t || s.hasPrefix(t + "(") ? s : s.hasPrefix("\"") ? t + ": " + s : t + "." + s }
`;
/** A value as the checks show it: like Swift's own text, but dictionaries and sets are sorted, and texts have quotes. */
const SHOW = String.raw`
func zzShow(_ x: Any) -> String {
    let m = Mirror(reflecting: x)
    if m.displayStyle == .optional { return m.children.first.map { zzShow($0.value) } ?? "nil" }
    if let s = x as? String { return "\"" + s.map { $0 == "\\" ? "\\\\" : $0 == "\n" ? "\\n" : $0 == "\"" ? "\\\"" : String($0) }.joined() + "\"" }
    if let s = x as? Substring { return zzShow(String(s)) }
    if let c = x as? Character { return "\"" + String(c) + "\"" }
    if x is Void { return "()" }
    let parts = m.children.map { ($0.label, $0.value) }
    switch m.displayStyle {
    case .dictionary: return parts.isEmpty ? "[:]" : "[" + parts.map { p in Mirror(reflecting: p.1).children.map { zzShow($0.value) }.joined(separator: ": ") }.sorted().joined(separator: ", ") + "]"
    case .set: return "[" + parts.map { zzShow($0.1) }.sorted().joined(separator: ", ") + "]"
    case .collection: return "[" + parts.map { zzShow($0.1) }.joined(separator: ", ") + "]"
    case .tuple: return "(" + parts.map { ($0.0.map { $0.hasPrefix(".") ? "" : $0 + ": " } ?? "") + zzShow($0.1) }.joined(separator: ", ") + ")"
    case .struct, .enum, .class:
        if let d = x as? any CustomStringConvertible { return d.description }
        if m.displayStyle == .class { return String(describing: type(of: x)) }
        if m.displayStyle == .struct { return String(describing: type(of: x)) + "(" + parts.map { $0.0! + ": " + zzShow($0.1) }.joined(separator: ", ") + ")" }
        guard let (label, value) = parts.first else { return "\(x)" }
        let inner = zzShow(value), many = Mirror(reflecting: value).displayStyle == .tuple
        return label! + (many ? inner : "(" + inner + ")")
    default: return "\(x)"
    }
}
`;
const TESTING = String.raw`
infix operator ~~ : ComparisonPrecedence
infix operator !~ : ComparisonPrecedence
struct ZzTwo { let ok: Bool; let text: String }
struct ZzStop: Error {}
func ~~ <T: Equatable>(a: T, b: T) -> ZzTwo { ZzTwo(ok: a == b, text: zzShow(a) + " == " + zzShow(b)) }
func !~ <T: Equatable>(a: T, b: T) -> ZzTwo { ZzTwo(ok: a != b, text: zzShow(a) + " != " + zzShow(b)) }
func zzMiss(_ text: String, _ line: Int, _ note: String?) { zzFound.append("line \(line): " + zzCase + text + (note.map { " (" + $0 + ")" } ?? "")) }
func zzExpct(_ x: ZzTwo, _ note: String? = nil, line: Int = #line) { if !x.ok { zzMiss("Expectation failed: " + x.text, line, note) } }
func zzExpct(_ x: Bool, _ note: String? = nil, line: Int = #line) { if !x { zzMiss("Expectation failed: this is false", line, note) } }
func zzRequir(_ x: ZzTwo, _ note: String? = nil, line: Int = #line) throws { if !x.ok { zzMiss("Expectation failed: " + x.text, line, note); throw ZzStop() } }
func zzRequir(_ x: Bool, _ note: String? = nil, line: Int = #line) throws { if !x { zzMiss("Expectation failed: this is false", line, note); throw ZzStop() } }
func zzRequir<T>(_ x: T?, _ note: String? = nil, line: Int = #line) throws -> T { if let x { return x }; zzMiss("Expectation failed: this is nil", line, note); throw ZzStop() }
@discardableResult func zzExpct<E: Error, R>(throws kind: E.Type, _ note: String? = nil, line: Int = #line, _ body: () async throws -> R) async -> E? {
    do { _ = try await body(); zzMiss("Expectation failed: expected an error of type \(kind), but no error was thrown", line, note) }
    catch let e as E { return e } catch { zzMiss("Expectation failed: expected an error of type \(kind), but " + zzNameOf(error) + " was thrown", line, note) }
    return nil
}
func zzExpct<E: Error & Equatable, R>(throws wanted: E, _ note: String? = nil, line: Int = #line, _ body: () async throws -> R) async {
    do { _ = try await body(); zzMiss("Expectation failed: expected the error " + zzNameOf(wanted) + ", but no error was thrown", line, note) }
    catch let e as E where e == wanted {} catch { zzMiss("Expectation failed: expected the error " + zzNameOf(wanted) + ", but " + zzNameOf(error) + " was thrown", line, note) }
}
@discardableResult func zzExpct<E: Error, R>(throws kind: E.Type, _ note: String? = nil, line: Int = #line, _ body: () throws -> R) -> E? {
    do { _ = try body(); zzMiss("Expectation failed: expected an error of type \(kind), but no error was thrown", line, note) }
    catch let e as E { return e } catch { zzMiss("Expectation failed: expected an error of type \(kind), but " + zzNameOf(error) + " was thrown", line, note) }
    return nil
}
func zzExpct<E: Error & Equatable, R>(throws wanted: E, _ note: String? = nil, line: Int = #line, _ body: () throws -> R) {
    do { _ = try body(); zzMiss("Expectation failed: expected the error " + zzNameOf(wanted) + ", but no error was thrown", line, note) }
    catch let e as E where e == wanted {} catch { zzMiss("Expectation failed: expected the error " + zzNameOf(wanted) + ", but " + zzNameOf(error) + " was thrown", line, note) }
}
enum Issue { static func record(_ note: String? = nil, line: Int = #line) { zzMiss("Issue recorded", line, note) } }
`;
const importsOf = source => (source.match(/^import (?:Foundation|RegexBuilder|Synchronization)\b.*$/gm) || []).join('\n') + '\n';
/** The question comes as `--zz 3`. The learner's own lines have run before, so their constants have values. */
const ask = arms => `@MainActor func zzStart() async {
    let given = CommandLine.arguments
    guard given.count > 2, given[1] == "--zz" else { return }
    print("\\u{2}", terminator: "")
    switch given[2] {
${arms.join('\n')}
    default: break
    }
}
`;
const end = '\nawait zzStart()\n';

/** An example or a program. It is the file itself. */
export const wholeFile = source => ({ files: { 'main.swift': source } });

export function checksFile(source, checks, more = '') {
  if (!checks.length) return wholeFile(source);
  const own = checks.map((tc, i) => `@MainActor func zzCheck${i}() async throws -> Any {\n${withReturn(tc.run)}\n}`).join('\n');
  const arms = checks.map((tc, i) => `    case "${i}": do { zzAnswer(zzShow(try await zzCheck${i}())) } catch { zzAnswer("throws " + zzNameOf(error)) }`);
  return { files: { 'main.swift': source + end, 'Checks.swift': importsOf(source + '\n' + more) + START + SHOW + more.replace(/^import .*$/gm, '') + '\n' + own + '\n' + ask(arms) } };
}
const runTest = call => `do { ${call} } catch is ZzStop {} catch { zzFound.append(zzCase + "It threw " + zzNameOf(error)) }; zzAnswer(zzFound.isEmpty ? "ok" : zzFound.joined(separator: "\\n"))`;
/** An example with tests, `impl` is code that they check. */
export function testRunFile(source, impl = '') {
  const tests = testNames(source);
  return { tests, files: { 'main.swift': ownTesting(source) + end, ...(impl && { 'Code.swift': impl }), 'Checks.swift': importsOf(source + '\n' + impl) + START + SHOW + TESTING + ask(tests.map((t, k) => `    case "${k}": ${runTest(t.call)}`)) } };
}
export const testsFiles = (source, impls) => impls.map(impl => ({ made: testRunFile(source, impl) }));
