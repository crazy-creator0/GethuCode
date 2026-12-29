/** Short helpers for the PHP exercises. js/engine/php/core.js explains the test cases: run, stdout, web. */
export const P = String.raw; // PHP code keeps its backslashes
const ex = (id, type, difficulty, concepts, title, whyMatters, prompt) => ({ id: 'php-' + id, track: 'php', type, difficulty, concepts, title, whyMatters, prompt });
export const M = (id, concepts, title, whyMatters, prompt, code, options, hints, explanation, o = {}) => Object.assign(ex(id, 'mcq', 'medium', concepts, title, whyMatters, prompt),
  { code: code.split('\n'), options: options.map((text, i) => ({ text, correct: i === 0 })), hints, explanation }, o.assessment ? { assessment: true } : {});
export const S = (id, concepts, title, whyMatters, prompt, code, answerLine, hints, explanation, o = {}) =>
  Object.assign(ex(id, 'spot', 'medium', concepts, title, whyMatters, prompt), { code: code.split('\n'), answerLine, hints, explanation }, o.assessment ? { assessment: true } : {});
/** o: { difficulty, assessment, demo, demoInput, demoFiles } */
export const C = (id, concepts, title, whyMatters, prompt, starter, solution, testCases, hints, explanation, o = {}) =>
  Object.assign(ex(id, 'php-code', o.difficulty || 'medium', concepts, title, whyMatters, prompt), { starterCode: '<?php\n' + starter, solutionCode: '<?php\n' + solution, testCases, hints, explanation },
    o.assessment ? { assessment: true } : {}, o.demo ? { demo: o.demo } : {}, o.demoInput ? { demoInput: o.demoInput } : {}, o.demoFiles ? { demoFiles: o.demoFiles } : {});
export const T = (description, run, expected, more) => ({ description, run, expected, ...more });
export const E = (description, run, expected) => ({ description, run, expected, error: true });
export const O = (description, stdin, stdout) => ({ description, stdin, stdout });
export const W = (description, web, expected, more) => ({ description, web, expected, ...more });
