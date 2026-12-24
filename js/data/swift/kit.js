/** Short helpers for the Swift exercises. js/engine/testGrader.js explains the test cases, SHOW in swift/harness.js how values become text. */
const ex = (id, type, difficulty, concepts, title, whyMatters, prompt) => ({ id: 'swift-' + id, track: 'swift', type, difficulty, concepts, title, whyMatters, prompt });
const extras = o => ({ ...(o.assessment && { assessment: true }), ...(o.demoInput && { demoInput: o.demoInput }), ...(o.demoFiles && { demoFiles: o.demoFiles }), ...(o.demo && { demo: o.demo }) });
/** Swift text without escapes: sw`...` starts on the next line, and \(name) stays as it is. */
export const sw = (parts, ...values) => String.raw(parts, ...values).replace(/^\n/, '');
/** Multiple choice. The first option is the right one. */
export const M = (id, concepts, title, why, prompt, code, options, hints, explanation, o = {}) =>
  ({ ...ex(id, 'mcq', 'medium', concepts, title, why, prompt), code: code ? code.replace(/\n$/, '').split('\n') : [], options: options.map((text, i) => ({ text, correct: i === 0 })), hints, explanation, ...extras(o) });
/** Find the wrong line. answerLine counts from 0. */
export const S = (id, concepts, title, why, prompt, code, answerLine, hints, explanation, o = {}) =>
  ({ ...ex(id, 'spot', 'medium', concepts, title, why, prompt), code: code.replace(/\n$/, '').split('\n'), answerLine, hints, explanation, ...extras(o) });
/** o: { difficulty, assessment, demoInput, demoFiles, demo } */
export const C = (id, concepts, title, why, prompt, starterCode, solutionCode, testCases, hints, explanation, o = {}) =>
  ({ ...ex(id, 'swift-code', o.difficulty || 'medium', concepts, title, why, prompt), starterCode, solutionCode, testCases, hints, explanation, ...extras(o) });
export const T = (description, run, expected, more) => ({ description, run, expected, ...more });
export const O = (description, stdin, stdout, more) => ({ description, stdin, stdout, ...more });
export const I = (description, impl, fails) => ({ description, impl, ...(fails && { fails }) });
