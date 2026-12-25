import { describe, it, expect, beforeEach } from 'vitest';
import { chapterKey, labCounts, labStatus, makeLab, markLab, nextLab, saveLabIndex } from '../js/engine/labs.js';
import { defaultState, restoreProgress } from '../js/engine/state.js';
import { validateStateImport } from '../js/utils/validate.js';
import { isReady, nextPythonTracks } from '../js/engine/core.js';

const ch1 = { title: 'Chapter 1: Values', slug: 'ch-chapter-1-values', index: 0 };
const ch4b = { title: 'Chapter 4B — Recursion', slug: 'ch-chapter-4b', index: 1 };
const ex = (id, level) => ({ id, level });
const labs = [
  makeLab(ch1, '1.1', 'Print', [ex('a'), ex('b')]),
  makeLab(ch1, '1.2', 'Read this', []),
  makeLab(ch1, 'capstone', 'Capstone', [ex('cap', 'mastery')]),
  makeLab(ch4b, '4B.1', 'Recursion', [ex('c'), ex('d', 'mastery')])
];

describe('lab progress', () => {
  let state;
  beforeEach(() => { state = defaultState(); saveLabIndex('demo', labs); });

  it('names chapters by their number, or by slug', () => {
    expect([ch1, ch4b, { title: 'Before you start', slug: 'ch-before' }].map(chapterKey)).toEqual(['1', '4B', 'ch-before']);
  });

  it('finishes a lab only when every required exercise passes', () => {
    expect(labStatus(state, 'demo', labs[0])).toEqual({ done: false, solved: 0, total: 2, manual: false });
    state.progress.a = { pass: true };
    expect(labStatus(state, 'demo', labs[0])).toMatchObject({ done: false, solved: 1 });
    markLab(state, 'demo', labs[0].id, true); // a mark cannot replace the exercises
    expect(labStatus(state, 'demo', labs[0]).done).toBe(false);
    state.progress.b = { pass: true };
    expect(labStatus(state, 'demo', labs[0]).done).toBe(true);
    state.progress.c = { pass: true }; // the mastery item in 4B.1 is optional
    expect(labStatus(state, 'demo', labs[3]).done).toBe(true);
  });

  it('lets the learner mark a lab without exercises, and undo it', () => {
    markLab(state, 'demo', labs[1].id, true);
    expect(labStatus(state, 'demo', labs[1])).toMatchObject({ done: true, manual: true });
    markLab(state, 'demo', labs[1].id, false);
    expect(labStatus(state, 'demo', labs[1]).done).toBe(false);
  });

  it('counts labs per lesson and chapter without the optional ones', () => {
    expect(labCounts(state, 'demo')).toEqual({ done: 0, total: 3, pct: 0 });
    markLab(state, 'demo', labs[1].id, true);
    expect(labCounts(state, 'demo', ['1'])).toEqual({ done: 1, total: 2, pct: 50 });
    expect(labCounts(state, 'never-opened')).toBeNull();
  });

  it('continues at the last lab, or the next open one when that is done', () => {
    expect(nextLab(state, 'demo')).toBeNull();
    state.lastLab.demo = labs[1].id;
    expect(nextLab(state, 'demo').id).toBe(labs[1].id);
    markLab(state, 'demo', labs[1].id, true);
    expect(nextLab(state, 'demo').id).toBe(labs[3].id);
    state.progress.c = { pass: true };
    expect(nextLab(state, 'demo').id).toBe(labs[0].id);
    state.lastLab.demo = '4B/start';
    expect(nextLab(state, 'demo')).toMatchObject({ idx: 1, id: '4B/start' });
  });

  it('keeps a lab done that was marked before its exercises moved into it', () => {
    const old = { ...defaultState(), labs: { react: { [labs[0].id]: true } } };
    expect(labStatus(old, 'react', labs[0]).done).toBe(false);
    restoreProgress(state, old);
    expect(labStatus(state, 'react', labs[0])).toMatchObject({ done: true, solved: 0, total: 2 });
  });

  it('keeps labs in progress backups, and accepts older backups without them', () => {
    markLab(state, 'demo', labs[1].id, true);
    const backup = JSON.parse(JSON.stringify(state));
    expect(validateStateImport(backup)).toEqual({ valid: true });
    const other = defaultState();
    expect(restoreProgress(other, backup)).toBe(true);
    expect(labStatus(other, 'demo', labs[1]).done).toBe(true);
    delete backup.labs;
    delete backup.lastLab;
    expect(restoreProgress(other, backup)).toBe(true);
    expect(other.labs).toEqual({});
  });
});

describe('open lessons', () => {
  it('still recommends an order without locking anything', () => {
    const state = { langPref: 'python', progress: {} };
    expect(isReady(state, 'python-core')).toBe(false);
    expect(nextPythonTracks(state).map(t => t.id)).toEqual(['python-foundation']);
  });
});
