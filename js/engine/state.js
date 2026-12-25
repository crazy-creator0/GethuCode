import { showToast } from '../utils/toast.js';

export const STORAGE_KEY = 'webdevMastery.v3';
export const HARD_CAP_BYTES = 4 * 1024 * 1024;
export const MAX_ATTEMPT_HISTORY_PER_CHALLENGE = 10;

/** The unreadable save of loadProgress(), kept so nothing is ever thrown away. */
export const DAMAGED_KEY = 'webdevMastery.damaged';
/** A second copy of the progress, at most one day old. */
export const LAST_GOOD_KEY = 'webdevMastery.lastGood';
const LAST_GOOD_MAX = 1.5 * 1024 * 1024; // browsers give a site about 5 million characters
const DAY = 86400000;

let memoryFallback = null;
let storageDegraded = false;

function storageAvailable(){
  try{
    const t = '__wdm_test__';
    localStorage.setItem(t, '1');
    localStorage.removeItem(t);
    return true;
  }catch(e){ return false; }
}

const HAS_LOCAL_STORAGE = storageAvailable();

/** Return a fresh default state object (version 4). */
export function defaultState(){
  return {
    version: 4,
    langPref: 'js',
    langPickerSeen: false,
    unlockedTiers: { 1: true },
    lessonXp: 0,
    progress: {},
    labs: {},               // lessonId → { labId: true } (labs marked as done, see labs.js)
    lastLab: {},            // lessonId → labId (where to continue)
    testPhase: {},
    testAnswers: {},
    redo: {},               // challengeId → true (solved, and being written again from an empty editor, see drill.js)
    testShuffle: {},
    testFailedQs: {},
    testRetries: {},        // challengeId → retry count
    failedTestCount: 0,     // total failed test submissions (resets on track complete)
    knowledgeCheckQueue: [], // [{trackId, challengeId, mcqs: [...]}]
    knowledgeCheckDone: {},  // challengeId → true (knowledge checks resolved)
    skippedChallenges: {},   // challengeId → true (user chose to skip)
    capstone: { submitted:false, selected:[] },
    bookmarks: [],
    notes: {},
    theme: 'light',
    createdAt: Date.now()
  };
}

function migrateV1toV2(state) {
  return {
    ...state,
    version: 2,
    testPhase: state.testPhase || {},
    testAnswers: state.testAnswers || {},
    testShuffle: state.testShuffle || {},
    testFailedQs: state.testFailedQs || {},
    testRetries: state.testRetries || {},
    failedTestCount: state.failedTestCount || 0,
    knowledgeCheckQueue: state.knowledgeCheckQueue || [],
    knowledgeCheckDone: state.knowledgeCheckDone || {},
    skippedChallenges: state.skippedChallenges || {},
    capstone: state.capstone || { submitted: false, selected: [] },
  };
}

function migrateV2toV3(state) {
  return {
    ...state,
    version: 3,
    lessonXp: state.lessonXp || 0,
  };
}

function migrateV3toV4(state) {
  return {
    ...state,
    version: 4,
    createdAt: state.createdAt || Date.now(),
  };
}

const MIGRATIONS = [
  [2, migrateV1toV2],
  [3, migrateV2toV3],
  [4, migrateV3toV4],
];

/** Exercises that moved to another chapter keep their progress under the new id. */
const RENAMED_EXERCISES = { 'html-c7-share': 'html-c8-share', 'html-c8-project': 'html-c12-project', 'html-kc-c8-review': 'html-kc-c12-review', 'css-c8-phone': 'css-c9-phone', 'css-c9-vars': 'css-c11-vars', 'css-c10-project': 'css-c19-project', 'css-c12-project': 'css-c19-project', 'css-c12-focus': 'css-c19-focus', 'css-kc-c12-review': 'css-kc-c19-review', 'css-c12-card': 'css-c19-card', 'css-c12-capstone': 'css-c20-capstone', 'css-c11-anim': 'css-c12-anim', 'css-c12-supports': 'css-c13-supports', 'css-c13-rescue': 'css-c14-rescue', 'css-c13-targets': 'css-c14-targets', 'css-c14-refactor': 'css-c15-refactor', 'css-c15-cls': 'css-c16-cls', 'css-c16-broken': 'css-c19-broken', 'css-c16-capstone': 'css-c20-capstone', 'css-c16-card': 'css-c19-card', 'css-c16-catalogue': 'css-c19-catalogue', 'css-c16-dashboard': 'css-c19-dashboard', 'css-c16-design': 'css-c19-design', 'css-c16-focus': 'css-c19-focus', 'css-c16-library': 'css-c19-library', 'css-c16-news': 'css-c19-news', 'css-c16-portfolio': 'css-c19-portfolio', 'css-c16-project': 'css-c19-project', 'css-c16-register': 'css-c19-register', 'css-c2-hover': 'css-c3-hover', 'css-c2-special': 'css-c3-special', 'css-c2-zebra': 'css-c3-zebra', 'css-c3-fluid': 'css-c4-fluid', 'css-c3-readable': 'css-c4-readable', 'css-c4-bug': 'css-c5-toowide', 'css-c4-card': 'css-c5-card', 'css-c4-flowroot': 'css-c5-flowroot', 'css-c4-inline': 'css-c5-inline', 'css-c5-bug': 'css-c2-bug', 'css-kc-c11-redo': 'css-kc-c12-redo', 'css-kc-c11-snap': 'css-kc-c12-snap', 'css-kc-c12-fallback': 'css-kc-c13-fallback', 'css-kc-c14-bem': 'css-kc-c15-bem', 'css-kc-c15-cheap': 'css-kc-c16-cheap', 'css-kc-c16-review': 'css-kc-c19-review', 'css-kc-c2-child': 'css-kc-c3-child', 'css-kc-c3-rem': 'css-kc-c4-rem', 'css-kc-c4-collapse': 'css-kc-c5-collapse', 'css-kc-c5-is': 'css-kc-c3-is', 'css-kc-c5-layer': 'css-kc-c2-layer', 'css-kc-c5-rank': 'css-kc-c2-rank', 'css-kc-c5-review': 'css-kc-c2-review', 'js-c1-greet': 'js-c2-greet', 'js-c1-bill': 'js-c2-bill', 'js-c2-open': 'js-c3-open', 'js-c3-discount': 'js-c5-discount', 'js-c4-cheap': 'js-c6-cheap', 'js-c5-order': 'js-c7-order', 'js-c6-special': 'js-c9-special', 'js-c6-list': 'js-c9-list', 'js-c7-counter': 'js-c10-counter', 'js-c7-form': 'js-c10-form', 'js-c8-menu': 'js-c11-menu', 'js-c9-cart': 'js-c13-cart', 'js-c10-project': 'js-c20-project' };
function renameExercises(state) {
  if (!state.progress) return;
  Object.keys(RENAMED_EXERCISES).forEach(function (from) {
    const to = RENAMED_EXERCISES[from];
    if (state.progress[from] && !state.progress[to]) state.progress[to] = state.progress[from];
    delete state.progress[from];
  });
}

/**
 * In these lessons the exercises moved from the end of a chapter into the lab they belong to. A lab that the learner had
 * already marked as done, because it had no exercise then, stays done: see labStatus() in labs.js. The page only offers the mark in labs without exercises, so every old mark is a true one.
 */
function keepLabMarks(state) {
  for (const lesson of ['html', 'jscore', 'ts', 'react']) {
    const marks = state.labs?.[lesson];
    for (const lab of Object.keys(marks || {})) if (marks[lab] === true) marks[lab] = 'before';
  }
}

export function upgradeProgress(parsed) {
  let state = parsed;
  for (const [to, migrate] of MIGRATIONS) {
    if ((state.version || 0) < to) state = migrate(state);
  }
  if (state.version !== 4) return defaultState();
  renameExercises(state);
  keepLabMarks(state);
  return { ...defaultState(), ...state };
}

const isRecord = x => x !== null && typeof x === 'object' && !Array.isArray(x);

/** A save as text to a state. Throws when it can't be read, so that nobody saves an empty state over it. */
function readSave(raw) {
  const parsed = JSON.parse(raw);
  if (!isRecord(parsed) || (parsed.progress !== undefined && !isRecord(parsed.progress))) throw new Error('not a save');
  if (parsed.version > 4) throw new Error('a newer save');
  const state = upgradeProgress(parsed);
  if (!isRecord(state.progress)) throw new Error('no progress');
  for (const id of Object.keys(state.progress)) if (!isRecord(state.progress[id])) delete state.progress[id];
  return state;
}

/** What this tab last saw in the storage. Saving compares with it to find what another tab changed. */
let lastSeen = null;

/** Set when the save could not be read: { restored: true or false }. The page shows it, see layout.js. */
export let damagedSave = null;
export function closeDamagedNotice() { damagedSave = null; }

/** Load persisted progress from localStorage, running chained migrations. Falls back to default state. */
export function loadProgress(){
  if (!HAS_LOCAL_STORAGE) return memoryFallback || (memoryFallback = defaultState());
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) { lastSeen = null; return defaultState(); }
  let state;
  try {
    state = readSave(raw);
  } catch (e) {
    return rescue(raw);
  }
  lastSeen = raw;
  keepGoodCopy(raw);
  return state;
}

function keepGoodCopy(raw) {
  if (raw.length > LAST_GOOD_MAX) return;
  try {
    const old = JSON.parse(localStorage.getItem(LAST_GOOD_KEY) || 'null');
    if (old && Date.now() - old.at < DAY) return;
    localStorage.setItem(LAST_GOOD_KEY, JSON.stringify({ at: Date.now(), raw }));
  } catch (e) { /* only a second copy */ }
}

/** The save is damaged: keep its text, then go on with the last good copy. */
function rescue(raw) {
  let state = null;
  try { state = readSave(JSON.parse(localStorage.getItem(LAST_GOOD_KEY)).raw); } catch (e) { /* no copy */ }
  damagedSave = { restored: !!state };
  try {
    localStorage.setItem(DAMAGED_KEY, raw);
    localStorage.removeItem(STORAGE_KEY); // the text is safe under its own key now
    lastSeen = null;
  } catch (e) {
    // No room for a copy: the damaged text stays where it is until the learner saved it, see saveProgress().
    damagedSave.locked = true;
  }
  return state || defaultState();
}

/** The learner has downloaded the damaged text, so its place can be used again. */
export function releaseDamagedSave() {
  if (!damagedSave || !damagedSave.locked) return;
  damagedSave.locked = false;
  lastSeen = null;
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* storage off */ }
}

/** The text of the damaged save, for the download. */
export function damagedText() {
  return localStorage.getItem(damagedSave && damagedSave.locked ? STORAGE_KEY : DAMAGED_KEY) || '';
}

/** Trim per-challenge attempt history to the maximum allowed length. Mutates state in place. */
export function pruneHistory(state){
  Object.keys(state.progress).forEach(id => {
    const rec = state.progress[id];
    if (rec && Array.isArray(rec.history) && rec.history.length > MAX_ATTEMPT_HISTORY_PER_CHALLENGE){
      rec.history = rec.history.slice(-MAX_ATTEMPT_HISTORY_PER_CHALLENGE);
    }
  });
  return state;
}

// ---------- two tabs ----------

const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const clone = x => (x === undefined ? x : JSON.parse(JSON.stringify(x)));

/** Both tabs tried the same exercise: every try counts, and a pass stays a pass. */
function mergeRecord(old, mine, theirs) {
  const before = old || {};
  const tries = new Map();
  for (const h of [...(theirs.history || []), ...(mine.history || [])]) tries.set(h.ts + '|' + h.ok, h);
  return {
    ...theirs, ...mine,
    pass: !!(mine.pass || theirs.pass),
    attempts: Math.max(mine.attempts || 0, (theirs.attempts || 0) + (mine.attempts || 0) - (before.attempts || 0)),
    lastAttemptAt: Math.max(mine.lastAttemptAt || 0, theirs.lastAttemptAt || 0) || undefined,
    history: [...tries.values()].sort((a, b) => a.ts - b.ts).slice(-MAX_ATTEMPT_HISTORY_PER_CHALLENGE)
  };
}

/** Lists such as bookmarks: what the other tab has, plus what was added here, minus what was removed here. */
function mergeList(old, mine, theirs) {
  const has = (list, x) => list.some(y => same(x, y));
  return theirs.filter(x => !has(old, x) || has(mine, x)).concat(mine.filter(x => !has(old, x) && !has(theirs, x)));
}

/**
 * Three-way merge: `old` is what this tab last saw in the storage. A value that changed on one side only
 * takes that side, also when it was deleted. Only when both changed the same value, the newer one here wins.
 */
export function mergeState(old, mine, theirs, path = '') {
  if (same(mine, theirs) || same(old, theirs)) return mine;
  if (same(old, mine)) return clone(theirs);
  if (mine === undefined || theirs === undefined) return mine === undefined ? clone(theirs) : mine; // one side removed what the other changed
  if (/^progress\.[^.]+$/.test(path) && isRecord(mine) && isRecord(theirs)) return mergeRecord(old, mine, theirs);
  if (path === 'createdAt') return Math.min(mine, theirs);
  if (path === 'lessonXp') return theirs + mine - (old || 0);
  if (Array.isArray(mine) && Array.isArray(theirs)) return mergeList(Array.isArray(old) ? old : [], mine, theirs);
  if (!isRecord(mine) || !isRecord(theirs)) return mine;
  const out = {}, before = isRecord(old) ? old : {};
  for (const key of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
    const value = mergeState(before[key], mine[key], theirs[key], path ? path + '.' + key : key);
    if (value !== undefined) out[key] = value;
  }
  return out;
}

/** Changes `target` in place, because the page may hold on to an inner object such as state.progress. */
function applyInto(target, source) {
  for (const key of Object.keys(target)) if (!(key in source)) delete target[key];
  for (const key of Object.keys(source)) {
    if (target[key] === source[key]) continue;
    if (isRecord(target[key]) && isRecord(source[key])) applyInto(target[key], source[key]);
    else target[key] = source[key];
  }
}

/** Takes over what another tab saved since this tab last looked. Returns true when something new came in. */
export function takeOtherTab(state) {
  if (!HAS_LOCAL_STORAGE || (damagedSave && damagedSave.locked)) return false;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === lastSeen || raw === null) return false;
  let theirs, old = defaultState(); // without a first look, both tabs started fresh
  try {
    theirs = readSave(raw);
    if (lastSeen !== null) old = readSave(lastSeen);
  } catch (e) { return false; }
  const merged = mergeState(old, state, theirs);
  const changed = !same(merged, state);
  if (changed) applyInto(state, merged);
  lastSeen = raw;
  return changed;
}

function write(state) {
  const raw = JSON.stringify(state);
  try {
    localStorage.setItem(STORAGE_KEY, raw);
  } catch (e) {
    localStorage.removeItem(LAST_GOOD_KEY); // the second copy makes room first
    localStorage.setItem(STORAGE_KEY, raw);
  }
  lastSeen = raw;
}

// Restore only if the entire backup fits. A failed write leaves the current save intact.
export function restoreProgress(current, backup) {
  const next = upgradeProgress(backup);
  const raw = JSON.stringify(next);
  if (!HAS_LOCAL_STORAGE || new Blob([raw]).size > HARD_CAP_BYTES) return false;
  try { write(next); } catch (e) { return false; }
  for (const key of Object.keys(current)) delete current[key];
  Object.assign(current, next);
  return true;
}

/** Serialize and save state to localStorage with size-limit handling. Returns true on success. */
export function saveProgress(state){
  if (damagedSave && damagedSave.locked) return false; // the only copy of the damaged save is still there
  takeOtherTab(state);
  const serialized = JSON.stringify(state);
  const sizeBytes = new Blob([serialized]).size;

  if (sizeBytes > HARD_CAP_BYTES){
    pruneHistory(state);
    const rePruned = JSON.stringify(state);
    if (new Blob([rePruned]).size > HARD_CAP_BYTES){
      showToast('Progress is too large to save. Export a backup before closing this tab.');
      return false;
    }
  }

  if (!HAS_LOCAL_STORAGE){
    memoryFallback = state;
    if (!storageDegraded){
      storageDegraded = true;
      showToast('Local storage unavailable — progress will persist for this session only.');
    }
    return true;
  }

  try{
    write(state);
    return true;
  }catch(e){
    pruneHistory(state);
    try{
      write(state);
      showToast('Progress trimmed to stay under the storage safety limit.');
      return true;
    }catch(e2){
      memoryFallback = state;
      storageDegraded = true;
      showToast('Storage quota hit — continuing in this session only.');
      return false;
    }
  }
}
