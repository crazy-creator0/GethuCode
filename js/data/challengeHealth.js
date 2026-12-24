/**
 * Hidden challenges. Document the reason next to each entry.
 * Verify the solution, starter and negative cases in the real runtime before restoring a broken exercise.
 */
export const DISABLED_CHALLENGES = new Set([
  // exact duplicates of js-code-01 / js-code-02 (same title, same task) in JavaScript Core
  'js-cw-01',
  'js-cw-02',
]);

/** A code challenge is playable only if it has test cases and is not disabled. */
export function isPlayableChallenge(c) {
  if (!c || DISABLED_CHALLENGES.has(c.id)) return false;
  if ((c.type === 'code' || c.type === 'css-code' || c.type === 'html-code' || c.type === 'dom-code' || c.type === 'sql-code' || c.type === 'node-code' || c.type === 'php-code' || c.type === 'go-code') && !(c.testCases && c.testCases.length)) return false;
  return true;
}

const squash = function (code) { return String(code || '').replace(/\s+/g, ' ').trim(); };

/** True when nothing was written yet. "Fix the bug" starters may run as they are: seeing them fail is the first step. */
export function isUntouchedStarter(challenge, code) {
  if (/\b(?:bugs?|fix|repair|debug)\b/i.test(challenge.title + ' ' + challenge.prompt)) return false;
  return squash(code) === squash(challenge.starterCode);
}
