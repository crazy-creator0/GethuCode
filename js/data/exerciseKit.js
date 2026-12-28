/** Short helpers to write exercises as data. Used by webPlus.js, craftPlus.js and labs/. */
/** The first word of an id says which track it belongs to. */
const TRACK = { next: 'meta-frameworks', mcss: 'modern-css', pwa: 'pwa-apis', state: 'state-management', build: 'build-tools', perf: 'performance',
  testing: 'testing', ops: 'devops', safe: 'security', ux: 'ui-ux', vue: 'vue', ng: 'angular', html: 'html', css: 'css', js: 'jscore', ts: 'ts', react: 'react' };
const base = (type, id, difficulty, concepts, title, whyMatters, prompt) =>
  ({ id, track: TRACK[id.split('-')[0]], type, difficulty, concepts, title, whyMatters, prompt });
const quiz = id => id.replace('-', '-kc-');
/** The runner calls the code of a test as a normal function, so a test with await gets its own async one. */
const wrap = code => (/\bawait\b/.test(code) ? `return (async () => { ${code} })()` : code);
/** JavaScript: tests are [description, code that returns a value, expected value]. */
export const C = (id, difficulty, concepts, title, why, prompt, signature, starterCode, solutionCode, tests, hints, explanation) =>
  ({ ...base('code', id, difficulty, concepts, title, why, prompt), functionSignature: signature, starterCode, solutionCode,
    testCases: tests.map(([description, code, expected]) => ({ description, runCode: wrap(code), expected })), hints, explanation });
/** A page: the learner fills the <style> block. */
export const H = (id, difficulty, concepts, title, why, prompt, page, css, solution, testCases, hints, explanation) =>
  ({ ...base('html-code', id, difficulty, concepts, title, why, prompt), starterCode: '<style>\n' + css + '\n</style>\n\n' + page, solutionCode: '<style>\n' + solution + '\n</style>\n\n' + page, testCases, hints, explanation });
export const T = (description, ...checks) => ({ description, checks });
/** Multiple choice. The first option is the right one. */
export const M = (id, difficulty, concepts, title, why, prompt, code, options, hints, explanation) =>
  ({ ...base('mcq', quiz(id), difficulty, concepts, title, why, prompt), code: code ? code.split('\n') : [], options: options.map((text, i) => ({ text, correct: i === 0 })), hints, explanation });
/** Find the wrong line. answerLine counts from 0. */
export const S = (id, difficulty, concepts, title, why, prompt, code, answerLine, hints, explanation) =>
  ({ ...base('spot', quiz(id), difficulty, concepts, title, why, prompt), code: code.split('\n'), answerLine, hints, explanation });
/** A page that the learner writes or repairs as a whole. */
export const P = (id, difficulty, concepts, title, why, prompt, starterCode, solutionCode, testCases, hints, explanation) =>
  ({ ...base('html-code', id, difficulty, concepts, title, why, prompt), starterCode, solutionCode, testCases, hints, explanation });
/** JavaScript on a fixed page (html). */
export const D = (id, difficulty, concepts, title, why, prompt, html, starterCode, solutionCode, testCases, hints, explanation) =>
  ({ ...base('dom-code', id, difficulty, concepts, title, why, prompt), html, starterCode, solutionCode, testCases, hints, explanation });
/** A React component. `html` is an optional part of the page outside React. */
export const R = (id, difficulty, concepts, title, why, prompt, starterCode, solutionCode, testCases, hints, explanation, html) =>
  ({ ...base('react-code', id, difficulty, concepts, title, why, prompt), lang: 'JSX', starterCode, solutionCode, testCases, hints, explanation, ...(html && { html }) });
/** TypeScript. Tests are made with ok (must compile), no (must be an error), run (code that returns a value) and lacks (text that must not be there). */
export const X = (id, difficulty, concepts, title, why, prompt, functionSignature, starterCode, solutionCode, testCases, hints, explanation) =>
  ({ ...base('ts-code', id, difficulty, concepts, title, why, prompt), lang: 'typescript', functionSignature, starterCode, solutionCode, testCases, hints, explanation });
export const ok = (types, description) => ({ types, expectError: false, description });
export const no = (types, description) => ({ types, expectError: true, description });
export const run = (runCode, expected, description) => ({ runCode, expected, description });
export const lacks = (source, description, hint) => ({ source, not: true, description, hint });
