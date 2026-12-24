/** The Rust code around the learner's file: it calls the functions, answers the checks or starts the tests. */

/** First argument of a program that answers one check. Without it the learner's main runs. */
export const ASK = '--answer-the-check';

/** The code without comments and texts, but every line stays where it is. */
const bare = source => source.replace(/\/\/.*|\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\.|[^'\\\n])'/g, m => m.replace(/[^\n]/g, ' '));
const hasMain = source => /^\s*(?:pub )?fn main\s*\(/m.test(bare(source));

/**
 * There are no threads in the browser's WebAssembly without special server settings. So a thread runs here from its first to its last
 * line when it is started. Only `std::thread` in the crate root is replaced. A thread that waits for a later one can't work.
 */
const THREADS = ` #[allow(unused, clippy::all)] mod std { pub use ::std::*; pub mod thread { pub use ::std::thread::*;
pub struct JoinHandle<T>(T); impl<T> JoinHandle<T> { pub fn join(self) -> Result<T> { Ok(self.0) } pub fn is_finished(&self) -> bool { true } }
pub fn spawn<F: FnOnce() -> T + Send + 'static, T: Send + 'static>(f: F) -> JoinHandle<T> { JoinHandle(f()) }
pub struct Scope; pub struct ScopedJoinHandle<T>(T); impl<T> ScopedJoinHandle<T> { pub fn join(self) -> Result<T> { Ok(self.0) } }
impl Scope { pub fn spawn<F: FnOnce() -> T + Send, T: Send>(&self, f: F) -> ScopedJoinHandle<T> { ScopedJoinHandle(f()) } }
pub fn scope<F: FnOnce(&Scope) -> T, T>(f: F) -> T { f(&Scope) } } }`;
const threads = (source, native) => (!native && /\bthread\b/.test(bare(source)) ? THREADS.replace(/\n/g, ' ') : '');

/** Short lesson examples have no `fn main`. Rust allows types, functions and `use` inside of a function, so all of it goes into main. */
export function wholeFile(source, native) {
  if (hasMain(source) || testNames(source).length) return source + '\n' + threads(source, native);
  return 'fn main() {' + source + '\n}\n' + threads(source, native);
}

/** The `#[test]` functions: { path, panics, expected } */
export function testNames(source) {
  const plain = bare(source), found = [];
  let mod = '';
  for (const m of plain.matchAll(/^(?:pub )?mod (\w+)|^\}|^([ \t]*)#\[test\]((?:\s*#\[[^\n]*\])*)\s*fn (\w+)/gm)) {
    if (m[1]) mod = m[1] + '::';
    else if (!m[4]) mod = '';
    else {
      const raw = source.slice(m.index, m.index + m[0].length), panics = /#\[should_panic/.test(m[3]);
      found.push({ path: (m[2] ? mod : '') + m[4], panics, expected: panics ? /expected\s*=\s*"([^"]*)"/.exec(raw)?.[1] || '' : '' });
    }
  }
  return found;
}
/** `#[test]` disappears in a normal build. So the functions lose the word, and everybody may call them. */
const openTests = source => source.replace(/#\[test\]((?:\s*#\[[^\n]*\])*)(\s*)fn /g, (all, more, gap) => '#[allow(unused)]' + more.replace(/#\[should_panic[^\n]*\]/g, '') + gap + 'pub(crate) fn ')
  .replace(/#\[cfg\(test\)\]/g, '').replace(/^mod (\w+)/gm, 'pub(crate) mod $1');

const askMain = (arms, rest) => `
fn main() -> impl ::std::process::Termination { let zz: Vec<String> = ::std::env::args().collect();
if zz.len() == 3 && zz[1] == "${ASK}" { let zz_text: String = match zz[2].as_str() { ${arms} _ => String::new() }; print!("\\u{1}{zz_text}\\u{3}"); ::std::process::exit(0) }
${rest} }
`;

/** The learner's file and the checks. A check's value is what `{:?}` prints. `more` is Rust code of the checks. */
export function checksFile(source, checks, more = '', native = false) {
  const own = hasMain(source) ? source.replace(/^(\s*(?:pub )?fn )main(\s*\()/m, '$1zz_main$2') : source + '\nfn zz_main() {}';
  const arms = checks.map((tc, i) => `${i} => format!("{:?}", { ${tc.run} }),`).join('\n');
  return own + '\n' + threads(source, native) + `
#[allow(unused, clippy::all)] mod zz_checks { use super::*; ${more}
pub fn answer(i: usize) -> String { match i { ${arms} _ => String::new() } } }
` + askMain(checks.map((tc, i) => `"${i}" => zz_checks::answer(${i}),`).join(' '), 'zz_main()');
}

/** The learner's tests, run against each of `impls`. Each gets a module of its own, so one compile is enough. */
export function testsFile(source, impls, native = false) {
  const tests = testNames(source), code = openTests(source);
  const parts = impls.map((impl, i) => `#[allow(unused)] mod zz_${i} { ` + code + '\n' + impl + '\n}').join('\n');
  const arms = impls.flatMap((impl, i) => tests.map((t, k) => `"${i}.${k}" => { zz_${i}::${t.path}(); String::from("ok") }`)).join('\n');
  return { tests, file: parts + '\n' + threads(source, native) + askMain(arms, '') };
}
/** An example with tests, like `cargo test`. */
export function testRunFile(source, native = false) {
  const tests = testNames(source), code = openTests(source);
  const own = hasMain(source) ? code.replace(/^(\s*(?:pub )?fn )main(\s*\()/m, '$1zz_main$2') : code;
  return { tests, file: own + '\n' + threads(source, native) + askMain(tests.map((t, k) => `"${k}" => { ${t.path}(); String::from("ok") }`).join('\n'), '') };
}
