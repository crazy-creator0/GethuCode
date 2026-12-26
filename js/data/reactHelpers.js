/**
 * Small builders for the React track exercises (Dec 2026). "react-code" exercises are JSX:
 * the TypeScript worker compiles them, React renders them in a sandbox, and DOM checks run
 * (see executeReact in js/engine/executor.js and executeDOM in js/engine/htmlgrader.js).
 */
export const R = (id, concepts, title, whyMatters, prompt, starterCode, solutionCode, testCases, hints, explanation, extra) => Object.assign({
  id, track: 'react', type: 'react-code', lang: 'JSX', difficulty: 'easy', concepts, title, whyMatters, prompt, starterCode, solutionCode, testCases, hints, explanation
}, extra || {});
export const M = (id, concepts, title, whyMatters, prompt, code, options, hints, explanation, extra) => Object.assign({
  id, track: 'react', type: 'mcq', difficulty: 'medium', concepts, title, whyMatters, prompt, code,
  options: options.map((t, i) => ({ text: t, correct: i === 0 })), hints, explanation
}, extra || {});
export const S = (id, concepts, title, whyMatters, prompt, code, answerLine, hints, explanation, extra) => Object.assign({
  id, track: 'react', type: 'spot', difficulty: 'medium', concepts, title, whyMatters, prompt, code, answerLine, hints, explanation
}, extra || {});
export const X = (id, concepts, title, whyMatters, prompt, functionSignature, starterCode, solutionCode, testCases, hints, explanation, extra) => Object.assign({
  id, track: 'react', type: 'ts-code', lang: 'typescript', difficulty: 'medium', concepts, title, whyMatters, prompt, functionSignature, starterCode, solutionCode, testCases, hints, explanation
}, extra || {});

// A test is a description plus steps; steps run in order and the page carries over to the next test.
export const T = (description, ...checks) => ({ description, checks });
export const txt = (selector, value) => ({ type: 'text', selector, value });
export const notTxt = (selector, value) => ({ type: 'notText', selector, value });
export const click = selector => ({ type: 'click', selector });
export const type = (selector, value) => ({ type: 'type', selector, value: String(value) });
export const key = (selector, value) => ({ type: 'key', selector, value });
export const submit = selector => ({ type: 'submit', selector });
export const wait = ms => ({ type: 'wait', ms });
export const focused = selector => ({ type: 'focused', selector });
export const has = selector => ({ type: 'exists', selector });
export const none = selector => ({ type: 'missing', selector });
export const count = (selector, min, max) => ({ type: 'count', selector, min, max: max == null ? min : max });
export const val = (selector, value) => ({ type: 'value', selector, value });
export const attr = (selector, a, value) => ({ type: 'attr', selector, attr: a, value });
export const uses = (pattern, message) => ({ type: 'match', value: pattern, message });
export const avoid = value => ({ type: 'notSource', value });

export const FINAL = { level: 'mastery', assessment: true, difficulty: 'hard' };
export const PROJECT = { level: 'mastery', difficulty: 'hard' };
