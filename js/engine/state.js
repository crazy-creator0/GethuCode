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
    testPhase: {},
    testAnswers: {},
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
const RENAMED_EXERCISES = { 'html-c7-share': 'html-c8-share', 'html-c8-project': 'html-c12-project', 'html-kc-c8-review': 'html-kc-c12-review', 'css-c8-phone': 'css-c9-phone', 'css-c9-vars': 'css-c11-vars', 'css-c10-project': 'css-c16-project', 'css-c12-project': 'css-c16-project', 'css-c12-focus': 'css-c16-focus', 'css-kc-c12-review': 'css-kc-c16-review', 'css-c12-card': 'css-c16-card', 'css-c12-capstone': 'css-c16-capstone' };
function renameExercises(state) {
  if (!state.progress) return;
  Object.keys(RENAMED_EXERCISES).forEach(function (from) {
    const to = RENAMED_EXERCISES[from];
    if (state.progress[from] && !state.progress[to]) state.progress[to] = state.progress[from];
    delete state.progress[from];
  });
}

/** Load persisted progress from localStorage, running chained migrations. Falls back to default state. */
export function loadProgress(){
  if (HAS_LOCAL_STORAGE){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return defaultState();
      let state = parsed;
      for (const [to, fn] of MIGRATIONS) {
        if ((state.version || 0) < to) {
          state = fn(state);
        }
      }
      if (state.version !== 4) return defaultState();
      renameExercises(state);
      return state;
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

/** Serialize and save state to localStorage with size-limit handling. Returns true on success. */
export function saveProgress(state){
  const serialized = JSON.stringify(state);
  const sizeBytes = new Blob([serialized]).size;

  if (sizeBytes > HARD_CAP_BYTES){
    pruneHistory(state);
    const rePruned = JSON.stringify(state);
    if (new Blob([rePruned]).size > HARD_CAP_BYTES){
      showToast('Progress trimmed to stay under the storage safety limit.');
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
