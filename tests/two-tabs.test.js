import { describe, it, expect, beforeEach } from 'vitest';
import { mergeState, saveProgress, loadProgress, restoreProgress, defaultState, STORAGE_KEY, DAMAGED_KEY } from '../js/engine/state.js';
import { validateStateImport } from '../js/utils/validate.js';
import { makeBackup, restoreBackup, RECALL_KEY } from '../js/engine/backup.js';

/** Another tab changes the save behind our back. */
function otherTab(change) {
  const state = JSON.parse(localStorage.getItem(STORAGE_KEY));
  change(state);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
const read = () => JSON.parse(localStorage.getItem(STORAGE_KEY));

describe('two tabs', () => {
  let mine;
  beforeEach(() => {
    localStorage.clear();
    mine = { ...defaultState(), progress: { a: { pass: false, attempts: 1, history: [{ ok: false, ts: 1 }] } }, bookmarks: ['x', 'y'], lessonXp: 10 };
    restoreProgress(mine, mine);
  });

  it('adds up what both tabs did', () => {
    otherTab(s => { s.progress.b = { pass: true }; s.bookmarks = ['x', 'y', 'z']; s.lessonXp = 15; s.notes._global = 'theirs'; });
    const held = mine.progress; // the page may hold on to an inner object
    mine.progress.c = { pass: true };
    mine.bookmarks = ['y'];
    mine.lessonXp = 12;
    expect(saveProgress(mine)).toBe(true);
    expect(Object.keys(read().progress).sort()).toEqual(['a', 'b', 'c']);
    expect(read()).toMatchObject({ bookmarks: ['y', 'z'], lessonXp: 17, notes: { _global: 'theirs' } });
    expect(mine.progress).toBe(held);
    expect(mine).toEqual(read());
  });
  it('keeps the pass and every try of the same exercise', () => {
    otherTab(s => { s.progress.a = { pass: true, attempts: 2, history: [{ ok: false, ts: 1 }, { ok: true, ts: 5 }] }; });
    mine.progress.a.attempts = 2;
    mine.progress.a.history.push({ ok: false, ts: 3 });
    saveProgress(mine);
    expect(read().progress.a).toMatchObject({ pass: true, attempts: 3 });
    expect(read().progress.a.history.map(h => h.ts)).toEqual([1, 3, 5]);
  });
  it('a removed value stays removed, unless the other tab worked on it', () => {
    delete mine.progress.a;
    otherTab(s => { s.progress.b = { pass: true }; });
    saveProgress(mine);
    expect(Object.keys(read().progress)).toEqual(['b']);
    expect(mergeState({ a: { n: 1 } }, {}, { a: { n: 2 } })).toEqual({ a: { n: 2 } });
  });
  it('a restored backup replaces everything', () => {
    otherTab(s => { s.progress.b = { pass: true }; });
    restoreProgress(mine, { version: 4, progress: { z: { pass: true } } });
    saveProgress(mine);
    expect(Object.keys(read().progress)).toEqual(['z']);
  });
});

describe('damaged saves and backups', () => {
  beforeEach(() => localStorage.clear());

  it('keeps the text of a save it cannot read', () => {
    for (const text of ['{"version":4,"progress":{', 'null', '[]', '{"version":4,"progress":[]}', '{"version":99}']) {
      localStorage.clear();
      localStorage.setItem(STORAGE_KEY, text);
      saveProgress(loadProgress());
      expect(localStorage.getItem(DAMAGED_KEY)).toBe(text);
    }
  });
  it('a backup with cards and goal passes the check of this version and restores both', () => {
    localStorage.setItem(RECALL_KEY, JSON.stringify({ a: { level: 1, due: 5 }, bad: { level: 'x' } }));
    localStorage.setItem('gethucode.goal', 'data');
    const file = JSON.parse(JSON.stringify(makeBackup({ ...defaultState(), progress: { a: { pass: true } } })));
    expect(validateStateImport(file).valid).toBe(true);
    localStorage.clear();
    const state = defaultState();
    expect(restoreBackup(state, file)).toBe(true);
    expect(JSON.parse(localStorage.getItem(RECALL_KEY))).toEqual({ a: { level: 1, due: 5 } });
    expect(localStorage.getItem('gethucode.goal')).toBe('data');
    expect(Object.keys(state).filter(key => key.startsWith('_'))).toEqual([]);
  });
});
