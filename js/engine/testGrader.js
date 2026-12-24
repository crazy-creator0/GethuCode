/**
 * Runs examples and grades exercises of a language whose compiler puts the checks and the learner's code into one program (Kotlin, Swift, Rust).
 * The page and the installed compiler share it, so both must give the same.
 *
 * harness: how the code is put together (js/engine/kotlin/harness.js, js/engine/swift/harness.js)
 *   testNames(source), wholeFile(source, args), testRunFile(source), checksFile(source, checks, more, io), testsFiles(source, impls)
 * build(made, source) resolves { program, messages }
 * start(program, { ask, args, stdin, files, onText }) resolves { code, out, err, answer, tooMuch }
 */
export function makeGrader({ harness, build, start }) {
  const { testNames, wholeFile, testRunFile, checksFile, testsFiles } = harness;
  const errorsOf = built => ({ errors: built.messages.filter(m => m.level === 'error') });

  async function runTests(program, tests, name) {
    const done = [];
    for (const [k, t] of tests.entries()) {
      const r = await start(program, { ask: name(k) });
      done.push({ name: t.name, ok: r.answer === 'ok', error: r.answer === 'ok' ? '' : r.answer ?? (r.tooMuch ? 'It printed without an end.' : r.err.trim() || 'It ended early.') });
    }
    return done;
  }

  /** Runs an example. Resolves { out, err, code, warnings } or { tests }, or { errors }. A line `// args: a.csv 5` fills the arguments. */
  async function run(example, stdin = '', files = {}, onText) {
    const withTests = testNames(example).length > 0, args = example.match(/^\/\/ args: (.+)$/m)?.[1].split(' ') || [];
    const made = withTests ? testRunFile(example) : wholeFile(example, args);
    const built = await build(made, example);
    if (!built.program) return errorsOf(built);
    const warnings = built.messages.filter(m => m.level === 'warning' && m.own).map(m => ({ line: m.line, text: m.message }));
    if (withTests) return { out: '', err: '', code: 0, tests: await runTests(built.program, made.tests, String), warnings };
    const r = await start(built.program, { args, stdin, files: { ...files }, onText });
    return { out: r.out, err: r.err.trim(), code: r.code, tooMuch: r.tooMuch, warnings };
  }

  /**
   * Grades an exercise. A test case has one of these:
   *   run       an expression or lines with one at the end; `expected` is its value as the harness shows it, or `throws Type: text`
   *   stdout    what the program prints, with `stdin`, `args` and `files`; `code` is the exit code (default 0)
   *   impl      code that the learner's tests check; `fails: true` when they must find something wrong
   * `more` is code next to the checks. `progress(results, i)` is called before every check.
   */
  async function grade(source, cases, progress = () => {}) {
    const results = cases.map(tc => ({ pass: false, expected: wanted(tc), actual: undefined }));
    const checks = cases.filter(tc => tc.run !== undefined), io = cases.filter(tc => tc.stdout !== undefined), impls = cases.filter(tc => tc.impl !== undefined);
    const finish = (i, actual, notes = '') => { results[i] = { ...results[i], actual, notes: notes.slice(0, 3000), pass: actual === results[i].expected }; };
    const answer = () => ({ ok: results.every(r => r.pass), results: results.map((r, index) => ({ index, ...r })) });
    const tests = testNames(source);
    if (impls.length && !tests.length) { cases.forEach((tc, i) => finish(i, 'There is no function with @Test yet.')); return answer(); }
    const made = impls.length ? testsFiles(source, impls.map(tc => tc.impl)) : [{ made: checksFile(source, checks, cases.map(tc => tc.more || '').join('\n'), io.map(tc => tc.args || [])) }];
    const programs = [];
    for (const { made: file } of made) {
      const built = await build(file, source);
      if (!built.program) return { ok: false, results: [], ...errorsOf(built) };
      programs.push(built.program);
    }
    for (const [i, tc] of cases.entries()) {
      progress(results, i);
      if (tc.impl !== undefined) {
        const n = impls.indexOf(tc), several = programs.length > 1;
        const bad = (await runTests(programs[several ? n : 0], tests, k => (several ? String(k) : n + '.' + k))).filter(t => !t.ok);
        finish(i, bad.length ? 'Your tests fail.' : 'Your tests pass.', bad.map(t => '✗ ' + t.name + '\n' + t.error).join('\n'));
        continue;
      }
      const ask = tc.run !== undefined;
      const r = await start(programs[0], { ask: ask ? String(checks.indexOf(tc)) : 'main' + io.indexOf(tc), args: tc.args, stdin: tc.stdin || '', files: { ...tc.files } });
      if (r.tooMuch) finish(i, 'It printed without an end.');
      else if (ask) finish(i, r.answer ?? (r.err.trim() || 'The program ended before it gave an answer.'), (r.out + r.err).trim());
      else finish(i, tidy(r.out) + (r.code !== (tc.code ?? 0) ? '\n(exit code ' + r.code + ')' + (r.err ? '\n' + r.err.trim() : '') : ''), r.err.trim());
    }
    return answer();
  }
  return { run, grade };
}
const tidy = s => s.trim().split('\n').map(l => l.trimEnd()).join('\n');
const wanted = tc => tc.impl !== undefined ? (tc.fails ? 'Your tests fail.' : 'Your tests pass.') : tc.stdout !== undefined ? tidy(tc.stdout) : tc.expected;
