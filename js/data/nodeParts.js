/** Short helpers for the Node.js exercises, used by nodeExercises.js and nodeLabs.js. */
const ex = (id, type, difficulty, concepts, title, whyMatters, prompt) => ({ id: 'node-' + id, track: 'node', type, difficulty, concepts, title, whyMatters, prompt });
export const M = (id, concepts, title, whyMatters, prompt, code, options, hints, explanation) => Object.assign(ex(id, 'mcq', 'medium', concepts, title, whyMatters, prompt),
  { code, options: options.map((text, i) => ({ text, correct: i === 0 })), hints, explanation });
export const S = (id, concepts, title, whyMatters, prompt, code, answerLine, hints, explanation) =>
  Object.assign(ex(id, 'spot', 'medium', concepts, title, whyMatters, prompt), { code, answerLine, hints, explanation });
export const T = (description, run, expected, more) => ({ description, run, expected, ...more });
/** exports: the names the learner's module must export. o: { difficulty, assessment, setup } */
export const N = (id, concepts, title, whyMatters, prompt, exports, starterCode, solutionCode, testCases, hints, explanation, o = {}) =>
  Object.assign(ex(id, 'node-code', o.difficulty || 'medium', concepts, title, whyMatters, prompt), { exports, starterCode, solutionCode, testCases, hints, explanation },
    o.setup ? { setup: o.setup } : {}, o.assessment ? { assessment: true } : {});
