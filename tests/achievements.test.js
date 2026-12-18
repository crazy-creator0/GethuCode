import { describe, it, expect } from 'vitest';
import {
  checkAchievements, getEarnedAchievements, getLockedAchievements,
  recordAttempt,
} from '../js/engine/core.js';

function makeState(overrides) {
  return {
    version: 4, langPref: 'js', langPickerSeen: false,
    unlockedTiers: { 1: true }, lessonXp: 0,
    progress: {}, testPhase: {}, testAnswers: {}, testShuffle: {},
    testFailedQs: {}, testRetries: {}, failedTestCount: 0,
    knowledgeCheckQueue: [], knowledgeCheckDone: {},
    skippedChallenges: {}, capstone: { submitted: false, selected: [] },
    bookmarks: [], notes: {}, theme: 'dark', createdAt: Date.now(),
    achievements: [],
    ...overrides,
  };
}

function passChallenge(state, id) {
  state.progress[id] = { pass: true, attempts: 1, history: [{ ok: true, ts: Date.now() }] };
}

describe('checkAchievements() — first_blood', () => {
  it('unlocks when first challenge passed', () => {
    const state = makeState();
    passChallenge(state, 'html-01');
    const earned = checkAchievements(state);
    expect(earned.some(function(a){ return a.id === 'first_blood'; })).toBe(true);
  });
  it('does not unlock when no challenges passed', () => {
    const state = makeState();
    const earned = checkAchievements(state);
    expect(earned.some(function(a){ return a.id === 'first_blood'; })).toBe(false);
  });
});

describe('checkAchievements() — first_try', () => {
  it('unlocks when 5 challenges passed on first try', () => {
    const state = makeState();
    for (var i = 1; i <= 5; i++) {
      state.progress['ch-' + i] = { pass: true, attempts: 1, history: [{ ok: true, ts: Date.now() + i }] };
    }
    const earned = checkAchievements(state);
    expect(earned.some(function(a){ return a.id === 'first_try'; })).toBe(true);
  });
  it('does not unlock with only 4 first-try passes', () => {
    const state = makeState();
    for (var i = 1; i <= 4; i++) {
      state.progress['ch-' + i] = { pass: true, attempts: 1, history: [{ ok: true, ts: Date.now() + i }] };
    }
    const earned = checkAchievements(state);
    expect(earned.some(function(a){ return a.id === 'first_try'; })).toBe(false);
  });
});

describe('checkAchievements() — comeback_kid', () => {
  it('unlocks when a challenge was failed 3+ times then passed', () => {
    const state = makeState();
    state.progress['hard-ch'] = { pass: true, attempts: 3, history: [
      { ok: false, ts: 1 }, { ok: false, ts: 2 }, { ok: false, ts: 3 }, { ok: true, ts: 4 }
    ]};
    const earned = checkAchievements(state);
    expect(earned.some(function(a){ return a.id === 'comeback_kid'; })).toBe(true);
  });
  it('does not unlock when no challenge had 3+ attempts', () => {
    const state = makeState();
    passChallenge(state, 'ch-1');
    const earned = checkAchievements(state);
    expect(earned.some(function(a){ return a.id === 'comeback_kid'; })).toBe(false);
  });
});

describe('checkAchievements() — bug_hunter', () => {
  it('unlocks when capstone submitted', () => {
    const state = makeState({ capstone: { submitted: true, selected: [] } });
    const earned = checkAchievements(state);
    expect(earned.some(function(a){ return a.id === 'bug_hunter'; })).toBe(true);
  });
  it('does not unlock when capstone not submitted', () => {
    const state = makeState();
    const earned = checkAchievements(state);
    expect(earned.some(function(a){ return a.id === 'bug_hunter'; })).toBe(false);
  });
});

describe('checkAchievements() — duplicate detection', () => {
  it('does not return already-earned achievements', () => {
    const state = makeState({
      achievements: ['first_blood'],
      progress: { 'html-01': { pass: true, attempts: 1, history: [{ ok: true, ts: 1 }] } }
    });
    const earned = checkAchievements(state);
    expect(earned.some(function(a){ return a.id === 'first_blood'; })).toBe(false);
  });
});

describe('getEarnedAchievements()', () => {
  it('returns empty array when none earned', () => {
    expect(getEarnedAchievements(makeState())).toEqual([]);
  });
  it('returns earned achievement objects', () => {
    const state = makeState({ achievements: ['first_blood'] });
    passChallenge(state, 'html-01');
    const earned = getEarnedAchievements(state);
    expect(earned.length).toBe(1);
    expect(earned[0].id).toBe('first_blood');
  });
});

describe('getLockedAchievements()', () => {
  it('returns all when none earned', () => {
    const locked = getLockedAchievements(makeState());
    expect(locked.length).toBeGreaterThan(0);
  });
  it('excludes earned achievements', () => {
    const state = makeState({ achievements: ['first_blood'] });
    const locked = getLockedAchievements(state);
    expect(locked.some(function(a){ return a.id === 'first_blood'; })).toBe(false);
  });
});
