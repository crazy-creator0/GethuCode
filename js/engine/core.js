import { CHALLENGES } from '../data/challenges.js';
import { getLanguageChallenges, getAllChallenges, getTrackChallenges } from '../data/challengeLoader.js';
import { TRACKS } from '../data/constants.js';
import { saveProgress } from './state.js';
import { showToast } from '../utils/toast.js';
import { BYPASS } from './bypass.js';
import { STATE } from './app-context.js';
import { VIEW } from './view-state.js';
import { KNOWLEDGE_CHECK_MCQ_COUNT, MIN_CHALLENGES_BEFORE_ADVANCE } from './executor.js';

var challengeById = null;

function buildChallengeIndex() {
  challengeById = new Map();
  var all = CHALLENGES.concat(getAllChallenges());
  for (var i = 0; i < all.length; i++) {
    challengeById.set(all[i].id, all[i]);
  }
}

/** Look up a challenge object by its ID string. Returns null if not found. */
export function getChallengeById(id) {
  if (!challengeById) buildChallengeIndex();
  return challengeById.get(id) || null;
}

/** Check whether a specific challenge has been passed in the given state. */
export function isChallengePassed(state, challengeId) {
  const rec = state.progress[challengeId];
  return !!(rec && rec.pass);
}

const LANGUAGE_TRACK_IDS = ['python', 'python-foundation', 'python-core', 'python-web', 'python-extras', 'python-polyglot', 'java', 'go', 'rust', 'php', 'ruby', 'csharp', 'kotlin', 'swift', 'jscore'];
var trackCache = null;
var trackCacheLangPref = null;

function getTrackChallengesCached(trackId) {
  var langPref = STATE && STATE.langPref;
  if (trackCache && trackCacheLangPref === langPref && trackCache.has(trackId)) {
    return trackCache.get(trackId);
  }
  if (!trackCache || trackCacheLangPref !== langPref) {
    trackCache = new Map();
    trackCacheLangPref = langPref;
  }
  var result;
  if (LANGUAGE_TRACK_IDS.indexOf(trackId) !== -1) {
    result = getLanguageChallenges(trackId);
    if (trackId === 'jscore') {
      // The chapter exercises of the JavaScript lessons (js-c<N>-*) come first, then the older JSON set.
      var lessonSet = CHALLENGES.filter(function (c) { return c.track === 'jscore' && /^js-(?:kc-)?c\d/.test(c.id); });
      var ids = new Set(lessonSet.map(function (c) { return c.id; }));
      result = lessonSet.concat(result.filter(function (c) { return !ids.has(c.id); }));
    }
  } else {
    if (langPref) {
      var langSpecific = getTrackChallenges(trackId, langPref);
      var common = CHALLENGES.filter(function (c) { return c.track === trackId; });
      // Exercises that belong to a chapter are for everybody. Only the older mixed sets are swapped per language.
      var byChapter = common.filter(function (c) { return /^[a-z]+-(?:kc-)?c\d/.test(c.id); });
      result = langSpecific.length > 0 ? byChapter.concat(langSpecific) : common;
    } else {
      result = CHALLENGES.filter(function (c) { return c.track === trackId; });
    }
  }
  trackCache.set(trackId, result);
  return result;
}

/** Return the ordered array of challenge IDs for a given track. */
export function trackChallenges(trackId) {
  return getTrackChallengesCached(trackId);
}

/** Return { passed, total } counts for challenges in a track. */
export function trackStats(state, trackId) {
  const { passed, total } = countUnits(state, trackChallenges(trackId));
  return { total, passed, pct: total ? Math.round(100 * passed / total) : 0 };
}

/** Count exercises. Versions of one task in several languages (same `alt`) count once, and one solved version is enough. */
export function countUnits(state, chs) {
  const units = new Map();
  chs.forEach(c => {
    const key = c.alt || c.id;
    units.set(key, units.get(key) || isChallengePassed(state, c.id));
  });
  return { passed: [...units.values()].filter(Boolean).length, total: units.size };
}

/** Returns true when every challenge in the track has been passed. */
export function isTrackComplete(state, trackId) {
  const { passed, total } = trackStats(state, trackId);
  return total > 0 && passed === total;
}

/** Every non-optional challenge passed (items with level 'mastery' are optional). */
export function isTrackCoreComplete(state, trackId) {
  const { passed, total } = countUnits(state, trackChallenges(trackId).filter(c => c.level !== 'mastery'));
  return total > 0 && passed === total;
}

const _seen = new Set();
function guard(id, fn) {
  if (_seen.has(id)) return false;
  _seen.add(id);
  try { return fn(); } finally { _seen.delete(id); }
}

// A Python learner can reach the shared labs without taking the frontend exam.
// Retain the existing route for learners who already completed it.
export function trackDependencies(state, track) {
  if (state.langPref === 'python') {
    if (track.id === 'polyglot-survey') return [['foundation-exam', 'python-web']];
  }
  return track.deps;
}

// Direct continuations first in the reader. On the map, prefer unfinished work
// with saved attempts, then the backend sequence. Data Science stays independent.
export function nextPythonTracks(state, fromId) {
  const rank = t => {
    if (fromId && t.deps.includes(fromId)) return 0;
    if (trackChallenges(t.id).some(c => state.progress[c.id])) return 1;
    return t.id === 'python-extras' ? 3 : 2;
  };
  return TRACKS.filter(t => t.parent === 'python' && t.id !== fromId &&
    trackChallenges(t.id).length && isReady(state, t.id) && !isTrackCoreComplete(state, t.id))
    .sort((a, b) => rank(a) - rank(b));
}

/**
 * Every track is open to everyone. This says whether the learner has finished what comes before it,
 * so the app can recommend an order and show a "do this first" note. It never blocks anything.
 */
export function isReady(state, trackId) {
  if (BYPASS) return true;
  const track = TRACKS.find(t => t.id === trackId);
  if (!track) return false;
  const deps = trackDependencies(state, track);
  if (deps.length === 0) return true;
  // A track with no exercises can never be "complete", so it must not block the path:
  // it counts as passed once the learner is ready for it.
  // Optional "mastery" projects and capstones are not needed for the next track.
  const passed = d => isTrackCoreComplete(state, d) || (trackChallenges(d).length === 0 && guard(d, () => isReady(state, d)));
  return deps.every(dep => Array.isArray(dep) ? dep.some(passed) : passed(dep));
}

/** Return { passed, total, tracked } counts for the entire app. */
export function overallStats(state) {
  const allChs = CHALLENGES.concat(getAllChallenges());
  const total = allChs.length;
  const passed = allChs.filter(c => isChallengePassed(state, c.id)).length;
  return { total, passed, pct: total ? Math.round(100 * passed / total) : 0 };
}

/** Return language-specific statistics for a backend language. */
export function languageStats(state, langId) {
  const chs = langId === 'python' ? getAllChallenges().filter(c => c.id.startsWith('python-'))
    : CHALLENGES.filter(c => (c.track === 'polyglot-survey' && c.lang === langId) || (langId === 'js' && c.track === 'node'));
  const passed = chs.filter(c => isChallengePassed(state, c.id)).length;
  return { total: chs.length, passed, pct: chs.length ? Math.round(100 * passed / chs.length) : 0 };
}

// Count each shared Python exercise once. Historical passes without timestamps
// still count toward course completion but cannot be assigned to a week.
export function pythonActivity(state, now = Date.now()) {
  const week = 7 * 86400000;
  const periods = [{ attempts: 0, passed: 0 }, { attempts: 0, passed: 0 }];
  const review = [];
  let tried = 0;
  for (const c of getAllChallenges()) {
    if (!c.id.startsWith('python-')) continue;
    const rec = state.progress[c.id];
    if (!rec) continue;
    if (rec.pass || rec.attempts || rec.history?.length) tried++;
    for (const attempt of Array.isArray(rec.history) ? rec.history : []) {
      if (!Number.isFinite(attempt?.ts) || typeof attempt.ok !== 'boolean') continue;
      const period = periods[Math.floor((now - attempt.ts) / week)];
      if (!period) continue;
      period.attempts++;
      if (attempt.ok) period.passed++;
    }
    if (rec.pass || !rec.attempts) continue;
    const track = TRACKS.find(t => t.parent === 'python' && trackChallenges(t.id).some(item => item.id === c.id))?.id || c.track;
    review.push({ track, id: c.id, title: c.title, attempts: rec.attempts, time: rec.lastAttemptAt || 0 });
  }
  review.sort((a, b) => b.attempts - a.attempts || b.time - a.time);
  return { tried, periods, review: review.slice(0, 3) };
}

/** Grade a challenge response (MCQ or spot-the-bug). Returns boolean. */
export function grade(challenge, response) {
  if (challenge.type === 'mcq' || challenge.type === 'fix') {
    const opt = challenge.options[response.optionIndex];
    return !!(opt && opt.correct);
  }
  if (challenge.type === 'spot') {
    return response.lineIndex === challenge.answerLine;
  }
  return false;
}

/** Check and unlock tiers based on completed tracks. Mutates state. */
export function checkTierUnlocks(state) {
  state.unlockedTiers = state.unlockedTiers || { 1: true };
  // First run: record tiers that are open from the start (e.g. Python) without a
  // "Tier unlocked" toast. Before this, the first correct answer announced a false unlock.
  const silent = !state.tierUnlocksSeeded;
  state.tierUnlocksSeeded = true;
  [2, 3, 4].forEach(tier => {
    if (!state.unlockedTiers[tier]) {
      const tierTracks = TRACKS.filter(t => t.tier === tier);
      const anyUnlocked = tierTracks.some(t => isReady(state, t.id));
      if (anyUnlocked) {
        state.unlockedTiers[tier] = true;
        if (!silent && typeof showToast === 'function') {
          showToast('🎉 You are ready for tier ' + tier + '!');
        }
      }
    }
  });
}

/** Returns true when all four foundation tracks are fully completed. */
export function isCoreComplete(state) {
  const foundationsDone = ['html', 'css', 'jscore', 'ts'].every(t => isTrackComplete(state, t));
  const frameworkDone = isTrackComplete(state, 'react') ||
    isTrackComplete(state, 'vue') ||
    isTrackComplete(state, 'angular');
  return foundationsDone && frameworkDone;
}

/** Returns true when the foundation exam track is complete with >= 60% passed. */
export function isFoundationExamComplete(state) {
  const examChs = CHALLENGES.filter(function (c) { return c.track === 'foundation-exam' && c.id.indexOf('refresher') === -1; });
  if (examChs.length === 0) return false;
  const passed = examChs.filter(function (c) { return isChallengePassed(state, c.id); }).length;
  return (passed / examChs.length) >= 0.60;
}

/** Returns true when it is mathematically impossible for the learner to reach 60% pass rate. */
export function isFoundationExamFailed(state) {
  const examChs = CHALLENGES.filter(function (c) { return c.track === 'foundation-exam' && c.id.indexOf('refresher') === -1; });
  if (examChs.length === 0) return false;
  const total = examChs.length;
  const passed = examChs.filter(function (c) { return isChallengePassed(state, c.id); }).length;
  const unattempted = examChs.filter(function (c) {
    const rec = state.progress[c.id];
    return !rec || rec.attempts === 0;
  }).length;
  return (passed + unattempted) < Math.ceil(total * 0.60);
}

/** Return a shuffled array of all challenges from foundation tracks for exam refresher. */
export function getFoundationRefresherChallenges(state) {
  return CHALLENGES.filter(function (c) { return c.track === 'foundation-exam' && c.id.indexOf('refresher') !== -1; });
}

// ===== RETRY / VARIANT / KNOWLEDGE CHECK SYSTEM =====

/** Get the current retry count for a challenge. */
export function getRetryCount(state, challengeId) {
  return state.testRetries[challengeId] || 0;
}

/** Increment retry counter for a challenge. */
export function incrementRetry(state, challengeId) {
  state.testRetries[challengeId] = (state.testRetries[challengeId] || 0) + 1;
  saveProgress(state);
}

/** Reset retry counter for a challenge (e.g. on pass). */
export function resetRetries(state, challengeId) {
  delete state.testRetries[challengeId];
  saveProgress(state);
}

/** Select random MCQs for a knowledge check, optionally excluding a failed challenge. */
export function getKnowledgeCheckMcqs(state, trackId, count, failedChallengeId) {
  count = count || KNOWLEDGE_CHECK_MCQ_COUNT;

  // If a specific challenge failed, find its concept tags and filter by them
  let targetConcepts = [];
  if (failedChallengeId) {
    const failedCh = getChallengeById(failedChallengeId);
    if (failedCh && failedCh.concepts) {
      targetConcepts = failedCh.concepts;
    }
  }

  let trackChs = trackChallenges(trackId).filter(function (c) {
    return c.type === 'mcq';
  });

  // Prefer MCQs that share concepts with the failed challenge
  if (targetConcepts.length > 0) {
    const matching = trackChs.filter(function (c) {
      return c.concepts && c.concepts.some(function (con) { return targetConcepts.indexOf(con) !== -1; });
    });
    if (matching.length >= count) {
      const shuffled = matching.slice().sort(function () { return Math.random() - 0.5; });
      return shuffled.slice(0, Math.min(count, shuffled.length));
    }
  }

  const shuffled = trackChs.slice().sort(function () { return Math.random() - 0.5; });
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/** Returns true if the user can advance past a challenge (passed, skipped, or bypass enabled). */
export function canAdvance(state, trackId, challengeId) {
  if (BYPASS) return true;
  const ch = getChallengeById(challengeId);
  if (!ch) return true;
  if (isChallengePassed(state, challengeId)) return true;
  if (state.skippedChallenges && state.skippedChallenges[challengeId]) return true;
  const trackChs = trackChallenges(trackId);
  const passed = trackChs.filter(function (c) { return isChallengePassed(state, c.id); }).length;
  return passed >= MIN_CHALLENGES_BEFORE_ADVANCE;
}

/** Returns true if there are pending knowledge checks for the given track. */
export function needsKnowledgeCheck(state, trackId) {
  return (state.failedTestCount || 0) >= 3;
}

/** Mark a challenge's knowledge checks as resolved. */
export function markKnowledgeCheckDone(state, challengeId) {
  if (!state.knowledgeCheckDone) state.knowledgeCheckDone = {};
  state.knowledgeCheckDone[challengeId] = true;
}

/** Return the number of completed knowledge checks for a track. */
export function getKnowledgeCheckStats(state, trackId) {
  var done = state.knowledgeCheckDone || {};
  var trackChs = trackChallenges(trackId).filter(function (c) {
    return c.type === 'mcq' || c.type === 'fix';
  });
  var passed = trackChs.filter(function (c) { return done[c.id]; }).length;
  return { total: trackChs.length, passed: passed };
}

/** Schedule a knowledge check queue for the given track, optionally focused on a failed challenge. */
export function scheduleKnowledgeCheck(state, trackId, failedChallengeId) {
  var mcqs = getKnowledgeCheckMcqs(state, trackId, null, failedChallengeId);
  if (mcqs.length === 0) return;
  if (!state.knowledgeCheckQueue) state.knowledgeCheckQueue = [];
  mcqs.forEach(function (m) {
    state.knowledgeCheckQueue.push({
      challengeId: m.id,
      prompt: m.prompt,
      options: m.options,
      explanation: m.explanation
    });
  });
  saveProgress(state);
}

/** Returns true when all MCQs in a track have been passed as knowledge checks. */
export function isKnowledgeCheckComplete(state, trackId) {
  var stats = getKnowledgeCheckStats(state, trackId);
  return stats.total > 0 && stats.passed >= stats.total;
}

export const EXAM_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function getExamCooldown(state) {
  var examChs = CHALLENGES.filter(function (c) { return c.track === 'foundation-exam' && c.id.indexOf('refresher') === -1; });
  var latestFail = 0;
  examChs.forEach(function (c) {
    var rec = state.progress[c.id];
    if (rec && !rec.pass && rec.lastAttemptAt > latestFail) {
      latestFail = rec.lastAttemptAt;
    }
  });
  if (latestFail === 0) return 0;
  var elapsed = Date.now() - latestFail;
  return Math.max(0, EXAM_COOLDOWN_MS - elapsed);
}

export function isExamOnCooldown(state) {
  return getExamCooldown(state) > 0;
}

export function getFocusPracticeChallenges(state) {
  if (!state.failedTestQs) return [];
  var failedIds = Object.keys(state.failedTestQs).filter(function (k) { return state.failedTestQs[k]; });
  var allChs = CHALLENGES.concat(getAllChallenges());
  var failedConcepts = [];
  failedIds.forEach(function (id) {
    var ch = allChs.find(function (c) { return c.id === id; });
    if (ch && ch.concepts) {
      ch.concepts.forEach(function (c) { if (failedConcepts.indexOf(c) === -1) failedConcepts.push(c); });
    }
  });
  if (failedConcepts.length === 0) return [];
  var practice = allChs.filter(function (c) {
    return c.concepts && c.concepts.some(function (con) { return failedConcepts.indexOf(con) !== -1; });
  });
  return practice.slice(0, 5);
}

export function recordAttempt(state, challengeId, ok) {
  const rec = state.progress[challengeId] || { pass: false, attempts: 0, history: [] };
  rec.attempts = (rec.attempts || 0) + 1;
  rec.lastAttemptAt = Date.now();
  rec.history = rec.history || [];
  rec.history.push({ ok, ts: Date.now() });

  const wasCoreComplete = isCoreComplete(state);
  const wasExamComplete = isFoundationExamComplete(state);

  if (ok) {
    rec.pass = true;
    state.progress[challengeId] = rec;
    checkTierUnlocks(state);
    resetRetries(state, challengeId);
    state.failedTestCount = Math.max(0, (state.failedTestCount || 0) - 1);

    if (state.failedTestQs) {
      delete state.failedTestQs[challengeId];
    }

    // Show victory path selection the FIRST time foundation exam is passed
    if (!wasExamComplete && isFoundationExamComplete(state)) {
      if (typeof VIEW !== 'undefined') VIEW.showingPathSelection = true;
    }
    // Show lang picker the FIRST time the full core path is completed (only after exam)
    if (!wasCoreComplete && isCoreComplete(state) && isFoundationExamComplete(state)) {
      if (typeof VIEW !== 'undefined') VIEW.showingLangSettings = true;
    }
  } else {
    state.failedTestCount = (state.failedTestCount || 0) + 1;
    if (!state.failedTestQs) state.failedTestQs = {};
    state.failedTestQs[challengeId] = (state.failedTestQs[challengeId] || 0) + 1;
  }
  state.progress[challengeId] = rec;
  saveProgress(state);
  return rec;
}

// ===== BOOKMARKS =====
/** Returns true if a challenge is bookmarked. */
export function isBookmarked(state, challengeId) {
  return state.bookmarks && state.bookmarks.indexOf(challengeId) !== -1;
}

/** Toggle a challenge's bookmark state. Returns the new state. */
export function toggleBookmark(state, challengeId) {
  if (!state.bookmarks) state.bookmarks = [];
  const idx = state.bookmarks.indexOf(challengeId);
  if (idx === -1) {
    state.bookmarks.push(challengeId);
  } else {
    state.bookmarks.splice(idx, 1);
  }
  saveProgress(state);
}

/** Return an array of all bookmarked challenge IDs. */
export function getBookmarkedChallenges(state) {
  if (!state.bookmarks) return [];
  const allChs = CHALLENGES.concat(getAllChallenges());
  return allChs.filter(c => state.bookmarks.indexOf(c.id) !== -1);
}

// ===== EFFICIENCY RATING =====
/** Calculate efficiency (pass ratio / attempt count) for a challenge. */
export function getEfficiency(state, challengeId) {
  const rec = state.progress[challengeId];
  if (!rec || !rec.pass) return null;
  const attempts = rec.attempts || 1;
  if (attempts === 1) return { grade: 'S', label: 'Perfect', icon: '⭐' };
  if (attempts === 2) return { grade: 'A', label: 'Efficient', icon: '👍' };
  if (attempts <= 4) return { grade: 'B', label: 'Persistent', icon: '💪' };
  return { grade: 'C', label: 'Struggled', icon: '🧗' };
}

// ===== ACHIEVEMENTS =====
const ACHIEVEMENTS = [
  { id: 'first_blood', name: 'First Blood', desc: 'Pass your first challenge', icon: '🥇', check: function (s) { return Object.keys(s.progress).length > 0 && Object.values(s.progress).some(v => v.pass); } },
  { id: 'streak_7', name: 'Streak Master', desc: 'Visit on 7 different days', icon: '🔥', check: function (s) { const days = new Set(Object.values(s.progress).map(v => v.lastAttemptAt ? new Date(v.lastAttemptAt).toDateString() : '').filter(Boolean)); return days.size >= 7; } },
  { id: 'bug_hunter', name: 'Bug Hunter', desc: 'Complete the capstone audit', icon: '🧹', check: function (s) { return s.capstone && s.capstone.submitted; } },
  { id: 'language_lord', name: 'Language Lord', desc: 'Complete a full language path', icon: '🏆', check: function (s) { return isTrackComplete(s, 'node') || isTrackComplete(s, 'polyglot-survey'); } },
  { id: 'reviewer', name: 'Reviewer', desc: 'Complete all tracks in any tier', icon: '💪', check: function (s) { return [1, 2, 3, 4].some(t => TRACKS.filter(tr => tr.tier === t).every(tr => isTrackComplete(s, tr.id))); } },
  { id: 'first_try', name: 'First Try', desc: 'Pass 5 challenges on first try', icon: '🎯', check: function (s) { return Object.values(s.progress).filter(v => v.pass && v.attempts === 1).length >= 5; } },
  { id: 'comeback_kid', name: 'Comeback Kid', desc: 'Fail 3 times then pass', icon: '🔄', check: function (s) { return Object.values(s.progress).some(v => v.pass && v.attempts >= 3); } },
];

/** Check and return newly earned achievements. Mutates state. */
export function checkAchievements(state) {
  if (!state.achievements) state.achievements = [];
  let newOnes = [];
  ACHIEVEMENTS.forEach(a => {
    if (state.achievements.indexOf(a.id) === -1 && a.check(state)) {
      state.achievements.push(a.id);
      newOnes.push(a);
    }
  });
  if (newOnes.length > 0 && typeof showToast === 'function') {
    newOnes.forEach(a => showToast(a.icon + ' Achievement unlocked: ' + a.name + '!'));
  }
  if (newOnes.length > 0) saveProgress(state);
  return newOnes;
}

/** Return array of achievement IDs the user has earned. */
export function getEarnedAchievements(state) {
  if (!state.achievements) return [];
  return ACHIEVEMENTS.filter(a => state.achievements.indexOf(a.id) !== -1);
}

/** Return array of achievement IDs the user has NOT yet earned. */
export function getLockedAchievements(state) {
  if (!state.achievements) return ACHIEVEMENTS;
  return ACHIEVEMENTS.filter(a => state.achievements.indexOf(a.id) === -1);
}

// ===== PREREQUISITE / SKILL TREE =====
/** Get the prerequisite chain (ordered list of challenge IDs) for a given challenge in a track. */
export function getPrerequisiteChain(trackId, state = STATE) {
  const track = TRACKS.find(t => t.id === trackId);
  if (!track) return [];
  const chain = [];
  function walk(t) {
    if (chain.indexOf(t.id) !== -1) return;
    chain.unshift(t.id);
    trackDependencies(state, t).forEach(dep => {
      const depIds = Array.isArray(dep) ? dep : [dep];
      depIds.forEach(d => {
        const depTrack = TRACKS.find(x => x.id === d);
        if (depTrack) walk(depTrack);
      });
    });
  }
  walk(track);
  return chain;
}

/** Return the next tracks available after completing current state. */
export function getNextTracks(state) {
  if (state.langPref === 'python') return nextPythonTracks(state);
  const langId = state.langPref || 'js';
  const ADVANCED_COMMON = ['polyglot-survey', 'sql', 'testing', 'devops', 'security'];
  const langTrack = langId === 'js' ? 'node' : langId;
  const next = TRACKS.filter(t => {
    if (t.branch === 'advanced') {
      if (ADVANCED_COMMON.indexOf(t.id) === -1 && t.id !== langTrack) return false;
    }
    if (isTrackComplete(state, t.id)) return false;
    return t.deps.every(dep => {
      if (Array.isArray(dep)) {
        return dep.some(d => isTrackComplete(state, d));
      }
      return isTrackComplete(state, dep);
    });
  }).filter(t => trackChallenges(t.id).length > 0);
  return next;
}
