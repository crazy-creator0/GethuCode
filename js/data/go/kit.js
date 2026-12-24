/** Short helpers for the Go exercises. js/engine/go/core.js explains the test cases, js/engine/go/harness.js how values become text. */
export const P = String.raw; // Go code keeps its backslashes
const ex = (id, type, difficulty, concepts, title, whyMatters, prompt) => ({ id: 'go-' + id, track: 'go', type, difficulty, concepts, title, whyMatters, prompt });
const extras = o => ({ ...(o.assessment && { assessment: true }), ...(o.demoInput && { demoInput: o.demoInput }), ...(o.demo && { demo: o.demo }) });
/** Multiple choice. The first option is the right one. */
export const M = (id, concepts, title, why, prompt, code, options, hints, explanation, o = {}) =>
  ({ ...ex(id, 'mcq', 'medium', concepts, title, why, prompt), code: code ? code.split('\n') : [], options: options.map((text, i) => ({ text, correct: i === 0 })), hints, explanation, ...extras(o) });
/** Find the wrong line. answerLine counts from 0. */
export const S = (id, concepts, title, why, prompt, code, answerLine, hints, explanation, o = {}) =>
  ({ ...ex(id, 'spot', 'medium', concepts, title, why, prompt), code: code.split('\n'), answerLine, hints, explanation, ...extras(o) });
/** o: { difficulty, assessment, demoInput, demo } */
export const C = (id, concepts, title, why, prompt, starter, solution, testCases, hints, explanation, o = {}) =>
  ({ ...ex(id, 'go-code', o.difficulty || 'medium', concepts, title, why, prompt), starterCode: 'package main\n\n' + starter, solutionCode: 'package main\n\n' + solution, testCases, hints, explanation, ...extras(o) });
export const T = (description, run, expected, more) => ({ description, run, expected, ...more });
export const B = (description, body, expected, more) => ({ description, body, expected, ...more });
export const O = (description, stdin, stdout, more) => ({ description, stdin, stdout, ...more });
export const W = (description, handler, web, expected, more) => ({ description, handler, web, expected, ...more });
export const I = (description, impl, fails) => ({ description, impl: 'package main\n\n' + impl, ...(fails && { fails }) });
