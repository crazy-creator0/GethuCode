/**
 * What a learner can really do (no DOM, so tests can import it).
 *
 * A skill is one chapter of a lesson, for example 'jscore:3'. Four honest levels:
 *   tried   at least one attempt
 *   solved  one exercise passed, maybe with help
 *   alone   two different exercises passed without help
 *   kept    solved alone again, on another exercise, at least 7 days later
 * No level locks anything, and "solved" stays the number that counts for progress.
 *
 * state._skills: { skill: { alone: [exercise ids, at most two], since, kept, step, due, seen } }
 * state._help:   { exercise id: { hints, solution, wrong } }  help used since the exercise was opened as new
 * Both names start with "_", so an older version of the app keeps them. The summary in _skills stays complete
 * when the list of attempts of an exercise is cut to its last ten.
 */
import { CHALLENGES } from '../data/catalog.js';
import { getAllChallenges, trackIdOf } from '../data/challengeLoader.js';
import { chapterOf, chapterTitle, inLessonOrder } from '../data/placement.js';
import { TRACKS } from '../data/constants.js';
import { isCodeType } from '../data/codeTypes.js';

export const REVIEW_DAYS = [1, 3, 7, 14, 30, 60];
export const REVIEWS_PER_DAY = 5;
export const FREE_HINTS = 2;   // the first two hints name the idea and the place, they give nothing away
export const KEPT_AFTER_DAYS = 7;
const DAY = 86400000;

export const LEVELS = {
  new: { rank: 0, name: 'Not started' },
  tried: { rank: 1, name: 'Tried' },
  solved: { rank: 2, name: 'Solved' },
  alone: { rank: 3, name: 'Solved alone' },
  kept: { rank: 4, name: 'Remembered' }
};

export function skillOf(c) {
  const track = trackIdOf(c);
  return track + ':' + (chapterOf(c, track) ?? '');
}

let bySkill = null;
function allSkills() {
  if (!bySkill) {
    bySkill = new Map();
    for (const c of [...CHALLENGES, ...getAllChallenges()]) {
      const key = skillOf(c);
      if (!bySkill.has(key)) bySkill.set(key, []);
      bySkill.get(key).push(c);
    }
    for (const [key, list] of bySkill) bySkill.set(key, inLessonOrder(list, key.split(':')[0]));
  }
  return bySkill;
}

/** The exercises of a skill, in the order of the lesson. */
export const skillExercises = key => allSkills().get(key) || [];

export function skillName(key) {
  const [track, chapter] = key.split(':');
  return chapterTitle(track, chapter) || (chapter ? 'Chapter ' + chapter : '') || TRACKS.find(t => t.id === track)?.name || track;
}

const passed = (state, c) => !!state.progress[c.id]?.pass;
/** Versions of one task in several languages are one task. */
const taskOf = c => c.alt || c.id;

/** 'hints' counts them, 'solution' and 'wrong' are remembered until the exercise is solved. */
export function noteHelp(state, id, kind) {
  const help = (state._help ||= {})[id] ||= {};
  help[kind] = (help[kind] || 0) + 1;
}

export function clearHelp(state, id) {
  if (state._help) delete state._help[id];
}

function withoutHelp(c, help) {
  if (help.solution) return false;
  // A question has few answers, so only the first try shows that somebody knew it.
  return isCodeType(c.type) ? (help.hints || 0) <= FREE_HINTS : !help.hints && !help.wrong;
}

/** The time of the last solution in a skill that has no review plan yet, because it is older than the plan. */
function planOf(state, key) {
  const saved = state._skills?.[key];
  if (saved?.due) return saved;
  const solved = skillExercises(key).filter(c => passed(state, c));
  if (!solved.length) return null;
  return { alone: [], ...saved, step: 0, due: Math.max(...solved.map(c => state.progress[c.id].lastAttemptAt || 0)) + DAY };
}

/**
 * Called for every attempt. Returns what to store with it: v = version of the exercise, h = hints, s = solution seen, w = wrong before.
 * Also moves the level and the next review of the skill.
 */
export function learnFrom(state, c, ok, now = Date.now()) {
  const help = { ...state._help?.[c.id] }, event = {};
  help.hints = Math.max(help.hints || 0, state.hintsShown?.[c.id] || 0);
  if (c.v) event.v = c.v;
  if (help.hints) event.h = help.hints;
  if (help.solution) event.s = 1;
  if (help.wrong && !isCodeType(c.type)) event.w = help.wrong;

  const key = skillOf(c), before = planOf(state, key);
  if (!ok) {
    noteHelp(state, c.id, 'wrong');
    // A red test is a normal step while writing code. A wrong answer to a due question means: ask again tomorrow.
    if (before && before.due <= now && !isCodeType(c.type)) (state._skills ||= {})[key] = { ...before, step: 0, due: now + DAY, seen: now };
    return event;
  }

  clearHelp(state, c.id);
  const skill = { alone: [], step: 0, due: now + DAY, ...before };
  const alone = withoutHelp(c, help), task = taskOf(c);
  if (alone) {
    const first = skill.alone[0];
    const other = first !== task || new Set(skillExercises(key).map(taskOf)).size === 1;
    if (skill.since && other && !skill.kept && now - skill.since >= KEPT_AFTER_DAYS * DAY) skill.kept = now;
    skill.since ||= now;
    if (!skill.alone.includes(task) && skill.alone.length < 2) skill.alone = [...skill.alone, task];
  }
  if (before && before.due <= now) {
    // Solving early never skips a review, and a solution with help repeats the same step.
    if (alone) skill.step = Math.min(skill.step + 1, REVIEW_DAYS.length - 1);
    skill.due = now + REVIEW_DAYS[skill.step] * DAY;
    skill.seen = now;
  }
  (state._skills ||= {})[key] = skill;
  return event;
}

export function skillLevel(state, key) {
  const list = skillExercises(key), saved = state._skills?.[key] || {};
  const tasks = new Set(list.map(taskOf)).size, alone = (saved.alone || []).length;
  if (alone >= Math.min(2, tasks) && alone) return saved.kept ? 'kept' : 'alone';
  if (list.some(c => passed(state, c))) return 'solved';
  return list.some(c => state.progress[c.id]?.attempts) ? 'tried' : 'new';
}

/** How many of these skills reached at least this level. */
export const countLevel = (state, keys, level) => keys.filter(k => LEVELS[skillLevel(state, k)].rank >= LEVELS[level].rank).length;

/** The skills behind a list of exercises, each once. */
export const skillsOf = list => [...new Set(list.map(skillOf))];

/**
 * Which exercise checks a skill: one that the learner can already solve, but best not the very first one again.
 * An exercise that was skipped on the way counts as well, because it is a new task about something known.
 */
function reviewExercise(state, key, language) {
  const list = skillExercises(key).filter(c => !c.assessment && c.level !== 'mastery');
  const last = list.findLastIndex(c => passed(state, c));
  const known = list.filter((c, i) => passed(state, c) || (i < last && !c.alt));
  const step = planOf(state, key)?.step || 0, first = state._skills?.[key]?.alone?.[0];
  const score = c => {
    const rec = state.progress[c.id], old = rec?.history?.findLast(h => h.ok);
    return [
      known.length > 1 && taskOf(c) === first ? 1 : 0,
      step >= 2 && !isCodeType(c.type) ? 1 : 0, // later reviews ask for real work where the chapter has some
      rec?.pass ? 1 : 0,
      c.language && c.language !== language ? 1 : 0,
      old?.ts || 0
    ];
  };
  return known.map(c => [score(c), c]).sort(([a], [b]) => { const i = a.findIndex((x, n) => x !== b[n]); return i === -1 ? 0 : a[i] - b[i]; })[0]?.[1] || null;
}

/** Today's reviews: { left, doneToday, waiting, list: [{ key, name, exercise, days }] }, the oldest first and never more than five a day. */
export function reviewsToday(state, language, now = Date.now()) {
  const midnight = new Date(now).setHours(0, 0, 0, 0);
  const doneToday = Object.values(state._skills || {}).filter(s => s.seen >= midnight).length;
  const due = [...allSkills().keys()].filter(k => skillExercises(k).some(c => state.progress[c.id]))
    .map(key => ({ key, plan: planOf(state, key) })).filter(x => x.plan && x.plan.due <= now)
    .map(x => ({ ...x, exercise: reviewExercise(state, x.key, language) })).filter(x => x.exercise)
    .sort((a, b) => a.plan.due - b.plan.due);
  const left = Math.max(0, Math.min(due.length, REVIEWS_PER_DAY - doneToday));
  return {
    left, doneToday, waiting: due.length - left,
    list: due.slice(0, left).map(({ key, plan, exercise }) => {
      const times = skillExercises(key).map(c => state.progress[c.id]?.lastAttemptAt || 0);
      const last = Math.max(plan.seen || 0, ...times);
      return { key, name: skillName(key), exercise, days: last ? Math.max(1, Math.round((now - last) / DAY)) : null };
    })
  };
}

/** The exercise the learner is stuck on: the last one they tried, not solved, and wrong three times in a row. */
export function stuckOn(state, now = Date.now()) {
  const last = Object.entries(state.progress).filter(([, r]) => r.lastAttemptAt > now - 3 * DAY).sort((a, b) => b[1].lastAttemptAt - a[1].lastAttemptAt)[0];
  if (!last || last[1].pass) return null;
  const tries = (last[1].history || []).slice(-3);
  return tries.length === 3 && tries.every(h => !h.ok) ? last[0] : null;
}
