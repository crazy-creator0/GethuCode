/**
 * Challenges hidden from learners because their official solution does not pass
 * their own tests (wrong expected values, tests that need packages the browser
 * can't load, or tests that call the wrong function). Found on 2026-12-18 by running
 * every solutionCode through the real grader (Pyodide for Python).
 *
 * To bring one back: fix its JSON so its solutionCode passes, then remove its id here.
 */
export const DISABLED_CHALLENGES = new Set([
  // exact duplicates of js-code-01 / js-code-02 (same title, same task) in JavaScript Core
  'js-cw-01',
  'js-cw-02',
  // official solution fails its own tests
  'python-c1-functions',
  'python-c1-math',
  'python-c1-project',
  'python-c1-string-methods',
  'python-c1-vars',
  'python-c10-project',
  'python-c10-sqlite',
  'python-c11-project',
  'python-c11-test',
  'python-c12-api',
  'python-c12-project',
  'python-c13-project',
  'python-c14-project',
  'python-c15-project',
  'python-c2-project',
  'python-c3-freq',
  'python-c3-project',
  'python-c4-gen',
  'python-c4-project',
  'python-c5-closure',
  'python-c5-decorator',
  'python-c6-class',
  'python-c6-project',
  'python-c7-project',
  'python-c8-project',
  'python-c9-convert',
  'python-c9-explorer',
  'python-c9-project',
  'python-univ-devops-02',
  'python-univ-devops-03',
  'python-univ-poly-03',
  'python-univ-sec-01',
  'python-univ-sec-02',
  'python-univ-sql-01',
  'python-univ-sql-02',
  'python-univ-sql-03',
  'python-univ-test-01',
  'python-univ-test-02',
  'python-univ-test-03',
]);

/** A code challenge is playable only if it has test cases and is not disabled. */
export function isPlayableChallenge(c) {
  if (!c || DISABLED_CHALLENGES.has(c.id)) return false;
  if ((c.type === 'code' || c.type === 'css-code') && !(c.testCases && c.testCases.length)) return false;
  return true;
}
