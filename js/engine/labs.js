/**
 * Progress lab by lab (no DOM, so tests can import it).
 *
 * A lab with exercises is done when its required exercises pass. A lab without exercises
 * is done when the learner marks it. Labs that hold only optional work (practice ladders,
 * capstones, assessments) can be done too, but the lesson does not wait for them.
 *
 * state.labs:    { lessonId: { labId: true } }  labs the learner marked as done
 * state.lastLab: { lessonId: labId }            where to continue
 */
import { isChallengePassed } from './core.js';

// What each opened lesson contains: { lessonId: [{ id, chapter, title, idx, ids, optional }] }.
// It is rebuilt from the lesson text on every visit, so it stays out of the progress backup.
const INDEX_KEY = 'gethucode.labIndex';
let index = null;

function readIndex() {
  if (index) return index;
  try { index = JSON.parse(localStorage.getItem(INDEX_KEY)) || {}; } catch (e) { index = {}; }
  return index;
}

/** Stable chapter key: '4B' for "Chapter 4B — Recursion", '3' for "Day 3 — ...", else the slug. */
export function chapterKey(chapter) {
  const m = /^\W*(?:Chapter|Day)\s+(\d+[A-Z]?)\b/i.exec(chapter.title || '');
  return m ? m[1].toUpperCase() : chapter.slug;
}

/** Ids to solve. Versions of one task in several languages (same `alt`) become one entry, 'id1|id2': any of them is enough. */
function altGroups(exercises) {
  const groups = new Map();
  exercises.forEach(c => groups.set(c.alt || c.id, (groups.get(c.alt || c.id) || []).concat(c.id)));
  return [...groups.values()].map(ids => ids.join('|'));
}

/** One lab record. `exercises` are the challenges linked inside the lab, `extra` those in its "Go deeper" box. */
export function makeLab(chapter, key, title, exercises, extra = []) {
  const required = exercises.filter(c => c.level !== 'mastery');
  // A closing "Summary" or "Key takeaways" section is not a lab; numbered labs always are.
  const optional = exercises.length ? !required.length : !/^\d/.test(key) && /takeaway|summary|further reading|sources/i.test(title);
  return {
    id: chapterKey(chapter) + '/' + key, chapter: chapterKey(chapter), idx: chapter.index, title,
    ids: altGroups(required.length ? required : exercises), optional,
    links: exercises.concat(extra).map(c => c.id)
  };
}

export function saveLabIndex(lessonId, labs) {
  readIndex()[lessonId] = labs.map(({ links, ...lab }) => lab);
  try { localStorage.setItem(INDEX_KEY, JSON.stringify(index)); } catch (e) { /* storage off or full: keep it in memory */ }
}

/** { done, solved, total, manual } for one lab. */
export function labStatus(state, lessonId, lab) {
  const total = lab.ids.length;
  const solved = lab.ids.filter(ids => ids.split('|').some(id => isChallengePassed(state, id))).length;
  const marked = !!(state.labs && state.labs[lessonId] && state.labs[lessonId][lab.id]);
  return { done: total ? solved === total : marked, solved, total, manual: !total };
}

export function markLab(state, lessonId, labId, done) {
  state.labs = state.labs || {};
  const marks = state.labs[lessonId] = state.labs[lessonId] || {};
  if (done) marks[labId] = true;
  else delete marks[labId];
}

/** Count labs, or null when the lesson was never opened. `chapters` limits it, e.g. ['1', '4B']. */
export function labCounts(state, lessonId, chapters) {
  const labs = (readIndex()[lessonId] || []).filter(l => !l.optional && (!chapters || chapters.includes(l.chapter)));
  if (!labs.length) return null;
  const done = labs.filter(l => labStatus(state, lessonId, l).done).length;
  return { done, total: labs.length, pct: Math.round(100 * done / labs.length) };
}

/** Where to continue: the last lab opened, or the next unfinished one when that is done. */
export function nextLab(state, lessonId) {
  const labs = readIndex()[lessonId] || [];
  const last = (state.lastLab || {})[lessonId];
  if (!last) return null;
  const at = labs.findIndex(l => l.id === last);
  if (at === -1) {
    // The "Start" step of a chapter is not a lab, but it is still a place to come back to.
    const first = labs.find(l => l.id.startsWith(last.split('/')[0] + '/'));
    return first ? { chapter: first.chapter, idx: first.idx, id: last } : null;
  }
  if (!labStatus(state, lessonId, labs[at]).done) return labs[at];
  const open = l => !l.optional && !labStatus(state, lessonId, l).done;
  return labs.slice(at + 1).find(open) || labs.find(open) || labs[at];
}
