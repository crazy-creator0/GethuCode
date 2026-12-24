/**
 * Tasks that exist in several languages: the versions share one `alt`, and one solved version counts (no DOM).
 * state.taskLanguage is the language that the learner picked on such a task.
 */
import { isChallengePassed } from './core.js';

/** All versions of a task, or only itself. */
export const versionsOf = (all, c) => (c.alt ? all.filter(x => x.alt === c.alt) : [c]);

/** The version to show: a solved one if there is any, in the picked language or the one of the roadmap if possible. */
export function bestVersion(state, versions, goalLanguage) {
  const solved = versions.filter(c => isChallengePassed(state, c.id));
  const from = solved.length ? solved : versions;
  return from.find(c => c.language === state.taskLanguage) || from.find(c => c.language === goalLanguage) || from[0];
}

/** One version of each task, in the same order. The exercise that is open keeps its place. */
export function oneEach(state, list, goalLanguage, openId) {
  const seen = new Set();
  return list.filter(c => !c.alt || !seen.has(c.alt) && seen.add(c.alt))
    .map(c => { const all = versionsOf(list, c); return all.find(v => v.id === openId) || bestVersion(state, all, goalLanguage); });
}
