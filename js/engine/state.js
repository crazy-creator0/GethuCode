import { showToast } from '../utils/toast.js';

export const STORAGE_KEY = 'webdevMastery.v3';
export const HARD_CAP_BYTES = 4 * 1024 * 1024;
export const MAX_ATTEMPT_HISTORY_PER_CHALLENGE = 10;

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

export function upgradeProgress(parsed) {
  let state = parsed;
  for (const [to, migrate] of MIGRATIONS) {
    if ((state.version || 0) < to) state = migrate(state);
  }
  if (state.version !== 4) return defaultState();
  renameExercises(state);
  return { ...defaultState(), ...state };
}

/** Load persisted progress from localStorage, running chained migrations. Falls back to default state. */
export function loadProgress(){
  if (HAS_LOCAL_STORAGE){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return defaultState();
      return upgradeProgress(parsed);
    }catch(e){
      return defaultState();
    }
  } else {
    return memoryFallback || (memoryFallback = defaultState());
  }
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

// Restore only if the entire backup fits. A failed write leaves the current save intact.
export function restoreProgress(current, backup) {
  const next = upgradeProgress(backup);
  const raw = JSON.stringify(next);
  if (!HAS_LOCAL_STORAGE || new Blob([raw]).size > HARD_CAP_BYTES) return false;
  localStorage.setItem(STORAGE_KEY, raw);
  for (const key of Object.keys(current)) delete current[key];
  Object.assign(current, next);
  return true;
}

/** Serialize and save state to localStorage with size-limit handling. Returns true on success. */
export function saveProgress(state){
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  }catch(e){
    pruneHistory(state);
    try{
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      showToast('Progress trimmed to stay under the storage safety limit.');
      return true;
    }catch(e2){
      memoryFallback = state;
      storageDegraded = true;
      showToast('Storage quota hit — continuing in this session only.');
      return true;
    }
  }
}
