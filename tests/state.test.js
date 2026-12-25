import { describe, it, expect } from 'vitest';
import { defaultState, pruneHistory, loadProgress, saveProgress, MAX_ATTEMPT_HISTORY_PER_CHALLENGE, HARD_CAP_BYTES } from '../js/engine/state.js';

const STORAGE_KEY = 'webdevMastery.v3';

function fakeV1() {
  return { version: 1, langPref: 'js', unlockedTiers: { 1: true }, progress: { 'html-01': { pass: true, attempts: 1 } } };
}

function fakeV2() {
  return { version: 2, langPref: 'js', unlockedTiers: { 1: true }, progress: { 'html-01': { pass: true, attempts: 1 } }, testPhase: {}, testAnswers: {}, testShuffle: {}, testFailedQs: {}, testRetries: {}, failedTestCount: 0, knowledgeCheckQueue: [], knowledgeCheckDone: {}, skippedChallenges: {}, capstone: { submitted: false, selected: [] } };
}

function fakeV3() {
  return { version: 3, langPref: 'js', unlockedTiers: { 1: true }, lessonXp: 50, progress: { 'html-01': { pass: true, attempts: 1 } }, testPhase: {}, testAnswers: {}, testShuffle: {}, testFailedQs: {}, testRetries: {}, failedTestCount: 0, knowledgeCheckQueue: [], knowledgeCheckDone: {}, skippedChallenges: {}, capstone: { submitted: false, selected: [] }, bookmarks: [], notes: {}, theme: 'dark' };
}

describe('defaultState()', () => {
  it('returns a valid default state object', () => {
    const state = defaultState();
    expect(state.version).toBe(4);
    expect(state.unlockedTiers).toEqual({ 1: true });
    expect(state.progress).toEqual({});
    expect(state.bookmarks).toEqual([]);
    expect(state.theme).toBe('light');
  });
});

describe('pruneHistory()', () => {
  it('trims history exceeding MAX_ATTEMPT_HISTORY_PER_CHALLENGE', () => {
    const longHistory = Array.from({ length: 20 }, (_, i) => ({ ok: true, ts: Date.now() + i }));
    const state = { progress: { 'ch-1': { pass: true, history: longHistory } } };
    const result = pruneHistory(state);
    expect(result.progress['ch-1'].history.length).toBeLessThanOrEqual(MAX_ATTEMPT_HISTORY_PER_CHALLENGE);
  });

  it('does nothing for empty progress', () => {
    const state = { progress: {} };
    const result = pruneHistory(state);
    expect(result).toEqual(state);
  });
});

describe('loadProgress()', () => {
  it('returns default state when no stored data', () => {
    const state = loadProgress();
    expect(state.version).toBe(4);
    expect(state.theme).toBe('light');
  });

  it('merges stored data with defaults', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 4, progress: { 'x': { pass: true } }, theme: 'light' }));
    const state = loadProgress();
    expect(state.version).toBe(4);
    expect(state.progress['x'].pass).toBe(true);
    expect(state.theme).toBe('light');
    localStorage.removeItem(STORAGE_KEY);
  });

  it('handles corrupt JSON gracefully', () => {
    localStorage.setItem(STORAGE_KEY, 'not-json');
    const state = loadProgress();
    expect(state.version).toBe(4);
    localStorage.removeItem(STORAGE_KEY);
  });

  it('migrates v1 state through v2, v3 to v4 preserving progress', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fakeV1()));
    const state = loadProgress();
    expect(state.version).toBe(4);
    expect(state.progress['html-01'].pass).toBe(true);
    expect(state.unlockedTiers).toEqual({ 1: true });
    expect(typeof state.capstone).toBe('object');
    expect(typeof state.testPhase).toBe('object');
    expect(typeof state.knowledgeCheckDone).toBe('object');
    expect(typeof state.skippedChallenges).toBe('object');
    expect(Array.isArray(state.knowledgeCheckQueue)).toBe(true);
    localStorage.removeItem(STORAGE_KEY);
  });

  it('migrates v2 state to v4 preserving progress and v2 fields', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fakeV2()));
    const state = loadProgress();
    expect(state.version).toBe(4);
    expect(state.progress['html-01'].pass).toBe(true);
    expect(state.capstone.submitted).toBe(false);
    expect(state.failedTestCount).toBe(0);
    expect(Array.isArray(state.knowledgeCheckQueue)).toBe(true);
    localStorage.removeItem(STORAGE_KEY);
  });

  it('migrates v3 state to v4 preserving lessonXp', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fakeV3()));
    const state = loadProgress();
    expect(state.version).toBe(4);
    expect(state.lessonXp).toBe(50);
    expect(state.progress['html-01'].pass).toBe(true);
    localStorage.removeItem(STORAGE_KEY);
  });

  it('returns default state when stored version is invalid', () => {
    localStorage.clear();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 99, progress: {} }));
    const state = loadProgress();
    expect(state.version).toBe(4);
    expect(state.progress).toEqual({});
    localStorage.removeItem(STORAGE_KEY);
  });
});

describe('saveProgress()', () => {
  it('saves and retrieves state', () => {
    const state = defaultState();
    state.progress['test-1'] = { pass: true, attempts: 1, history: [] };
    const ok = saveProgress(state);
    expect(ok).toBe(true);

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(saved.progress['test-1'].pass).toBe(true);
    localStorage.removeItem(STORAGE_KEY);
  });

  it('handles large state exceeding HARD_CAP_BYTES', () => {
    const state = defaultState();
    state.progress['big'] = { pass: true, attempts: 1, history: Array.from({ length: 10000 }, (_, i) => ({ ok: true, ts: Date.now() + i })) };
    const ok = saveProgress(state);
    expect(ok).toBe(true);
    localStorage.removeItem(STORAGE_KEY);
  });
});
