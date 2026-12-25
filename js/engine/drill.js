/**
 * Today's drill (no DOM): one program to repair, one to build, and one solved exercise to write again from an empty editor.
 * The picks stay the same all day, also after they are solved.
 */
import { isCodeType } from '../data/codeTypes.js';
import { SOLO_PLAN } from '../data/soloPlan.js';
import { clearHelp } from './learning.js';

export const DRILL_START = 5;     // solved coding exercises before the drill makes sense
export const REDO_AFTER_DAYS = 3; // long enough to have forgotten the details

const DAY = 86400000;
const GOAL_LANGUAGE = { python: 'python', data: 'python', 'backend-node': 'javascript', frontend: 'javascript', 'backend-java': 'java', 'backend-php': 'php', 'backend-go': 'go', 'backend-csharp': 'csharp', 'backend-ruby': 'ruby', 'backend-kotlin': 'kotlin', 'backend-swift': 'swift', 'backend-rust': 'rust' };
const passes = rec => (rec && rec.pass && rec.history || []).filter(h => h.ok).map(h => h.ts);

/** The language of a goal, for exercises that exist in several languages. */
export const goalLanguage = goalId => GOAL_LANGUAGE[goalId] || 'python';

/**
 * all: every exercise. Gives { solved, fix, build, redo }, each pick as { c, done } or null.
 * `solved` counts the coding exercises that were ever solved.
 */
export function todaysDrill(state, all, language, now = Date.now()) {
  const midnight = new Date(now).setHours(0, 0, 0, 0);
  const doneToday = c => passes(state.progress[c.id]).some(ts => ts >= midnight);
  const code = all.filter(c => isCodeType(c.type));
  const solved = code.filter(c => state.progress[c.id] && state.progress[c.id].pass);

  const pick = plan => {
    const versions = plan.map(alt => code.filter(c => c.alt === alt));
    const isNew = list => !list.some(c => state.progress[c.id] && state.progress[c.id].pass && !passes(state.progress[c.id]).every(ts => ts >= midnight));
    const list = versions.find(isNew) || versions[Math.floor(midnight / DAY) % versions.length];
    return { c: list.find(doneToday) || list.find(c => c.language === language) || list[0], done: list.some(doneToday) };
  };

  // Oldest first, so everything comes back in turn.
  const redo = solved.map(c => ({ c, last: Math.max(...passes(state.progress[c.id]).filter(ts => ts < midnight)) }))
    .filter(x => Number.isFinite(x.last) && x.last <= midnight - (REDO_AFTER_DAYS - 1) * DAY)
    .sort((a, b) => a.last - b.last)[0];

  return { solved: solved.length, fix: pick(SOLO_PLAN.fix), build: pick(SOLO_PLAN.build), redo: redo ? { c: redo.c, done: doneToday(redo.c) } : null };
}

const codeKey = id => id + '_code', oldKey = id => id + '_before';

/** Opens a solved exercise again: the editor is as empty as on the first day, and the old code is kept aside. */
export function startRedo(state, id) {
  state.redo = state.redo || {};
  if (state.redo[id]) return;
  state.redo[id] = true;
  state.testPhase[id] = null;
  if (state.testAnswers[codeKey(id)] !== undefined) state.testAnswers[oldKey(id)] = state.testAnswers[codeKey(id)];
  delete state.testAnswers[codeKey(id)];
  if (state.testFailedQs) state.testFailedQs[id] = false;
  if (state.hintsShown) delete state.hintsShown[id];
  clearHelp(state, id); // help from the first time does not count any more
}

/** Ends it. `bringBack` puts the old code into the editor again. */
export function endRedo(state, id, bringBack) {
  if (!state.redo || !state.redo[id]) return;
  delete state.redo[id];
  if (bringBack && state.testAnswers[oldKey(id)] !== undefined) state.testAnswers[codeKey(id)] = state.testAnswers[oldKey(id)];
  delete state.testAnswers[oldKey(id)];
}
