import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { recordAttempt, getChallengeById, trackChallenges } from '../js/engine/core.js';
import { defaultState, mergeState, pruneHistory } from '../js/engine/state.js';
import { startRedo } from '../js/engine/drill.js';
import { noteHelp, skillOf, skillName, skillExercises, skillLevel, reviewsToday, stuckOn, countLevel, skillsOf, REVIEW_DAYS } from '../js/engine/learning.js';
import { startQuestions, judge, PER_STAGE } from '../js/engine/startCheck.js';
import { GOALS } from '../js/data/roadmap.js';
import { CHALLENGES } from '../js/data/catalog.js';
import { versionOf } from '../exerciseFiles.js';
import { getAllChallenges } from '../js/data/challengeLoader.js';

const DAY = 86400000, START = new Date(2026, 0, 5, 12).getTime();
let state;
const at = day => vi.setSystemTime(START + day * DAY);
const solve = id => recordAttempt(state, id, true);
const fail = id => recordAttempt(state, id, false);
const key = 'jscore:4';
const code = skillExercises(key).filter(c => c.type === 'code').map(c => c.id);
const question = skillExercises(key).find(c => c.type === 'mcq').id;

beforeEach(() => { vi.useFakeTimers(); at(0); state = defaultState(); });
afterEach(() => vi.useRealTimers());

describe('skills', () => {
  it('gives every exercise a skill with a name', () => {
    for (const c of [...CHALLENGES, ...getAllChallenges()]) {
      expect(skillExercises(skillOf(c)), c.id).toContain(c);
      expect(skillName(skillOf(c)), c.id).toBeTruthy();
    }
    expect(skillName(key)).toBe('Loops');
  });
});

describe('levels', () => {
  it('needs two different exercises without help for "solved alone"', () => {
    expect(skillLevel(state, key)).toBe('new');
    fail(code[0]);
    expect(skillLevel(state, key)).toBe('tried');
    solve(code[0]); // red tests on the way are normal for code
    expect(skillLevel(state, key)).toBe('solved');
    solve(code[0]);
    expect(skillLevel(state, key)).toBe('solved');
    solve(code[1]);
    expect(skillLevel(state, key)).toBe('alone');
  });

  it('does not count a guessed question or a copied solution as solved alone', () => {
    fail(question); solve(question);
    noteHelp(state, code[0], 'solution'); solve(code[0]);
    for (let i = 0; i < 3; i++) noteHelp(state, code[1], 'hints');
    solve(code[1]);
    expect(skillLevel(state, key)).toBe('solved');
    expect(state.progress[question].history.at(-1)).toMatchObject({ ok: true, w: 1 });
    expect(state.progress[code[0]].history.at(-1)).toMatchObject({ s: 1 });
    expect(state.progress[code[1]].history.at(-1)).toMatchObject({ h: 3 });
  });

  it('gives a new chance when the exercise is opened again', () => {
    noteHelp(state, code[0], 'solution'); solve(code[0]);
    solve(code[1]);
    startRedo(state, code[0]);
    solve(code[0]);
    expect(skillLevel(state, key)).toBe('alone');
  });

  it('is "remembered" only after a week and with another exercise', () => {
    solve(code[0]); solve(code[1]);
    at(6); solve(code[1]);
    expect(skillLevel(state, key)).toBe('alone');
    at(8); solve(code[0]);
    expect(skillLevel(state, key)).toBe('alone');
    solve(code[1]);
    expect(skillLevel(state, key)).toBe('kept');
    expect(countLevel(state, skillsOf(trackChallenges('jscore')), 'alone')).toBe(1);
  });

  it('keeps the level when the history of an exercise is cut', () => {
    solve(code[0]); solve(code[1]);
    for (let i = 0; i < 30; i++) fail(code[0]);
    pruneHistory(state);
    expect(state.progress[code[0]].history).toHaveLength(10);
    expect(skillLevel(state, key)).toBe('alone');
  });

  it('keeps old progress as solved', () => {
    state.progress[code[0]] = { pass: true, attempts: 1, history: [{ ok: true, ts: START - DAY }] };
    state.progress[code[1]] = { pass: true };
    expect(skillLevel(state, key)).toBe('solved');
  });

  it('keeps what two open tabs learned', () => {
    const old = structuredClone(state), other = structuredClone(state);
    solve(code[0]);
    recordAttempt(other, code[1], true);
    expect(skillLevel(mergeState(old, state, other), key)).toBe('alone');
  });
});

describe('reviews', () => {
  const due = () => reviewsToday(state, 'javascript').list.map(x => x.key);

  it('brings a JavaScript skill back after 1, 3, 7, 14, 30 and 60 days', () => {
    solve(code[0]); solve(code[1]);
    let day = 0;
    for (const wait of [...REVIEW_DAYS, 60]) {
      at(day + wait - 0.1); expect(due(), 'too early on day ' + (day + wait)).toEqual([]);
      day += wait;
      at(day); expect(due()).toEqual([key]);
      const { exercise } = reviewsToday(state, 'javascript').list[0];
      startRedo(state, exercise.id); solve(exercise.id);
      expect(due()).toEqual([]);
    }
    expect(skillLevel(state, key)).toBe('kept');
  });

  it('asks again tomorrow after a wrong answer, and repeats the step after help', () => {
    solve(code[0]); solve(code[1]);
    at(1); solve(code[0]);
    expect(state._skills[key].step).toBe(1);
    at(4); noteHelp(state, code[1], 'solution'); solve(code[1]);
    expect(state._skills[key]).toMatchObject({ step: 1, due: START + 7 * DAY });
    at(7); fail(question);
    expect(state._skills[key]).toMatchObject({ step: 0, due: START + 8 * DAY });
  });

  it('shows at most five a day, and never a pile', () => {
    for (const k of skillsOf(trackChallenges('jscore')).slice(0, 9)) solve(skillExercises(k)[0].id);
    at(40);
    expect(reviewsToday(state, 'javascript')).toMatchObject({ left: 5, waiting: 4, doneToday: 0 });
    for (const x of reviewsToday(state, 'javascript').list) solve(x.exercise.id);
    expect(reviewsToday(state, 'javascript')).toMatchObject({ left: 0, waiting: 4, doneToday: 5 });
    at(41);
    expect(due()).toHaveLength(4);
  });

  it('includes what was solved before this version, in every language', () => {
    for (const track of ['go', 'react', 'sql', 'python-foundation']) state.progress[trackChallenges(track)[0].id] = { pass: true };
    expect(due()).toHaveLength(4);
  });

  it('prefers another exercise than the first one, and never an assessment', () => {
    solve(code[0]); solve(code[1]);
    at(2);
    expect(reviewsToday(state, 'javascript').list[0].exercise.id).not.toBe(code[0]);
    for (const c of trackChallenges('jscore').filter(x => x.assessment)) solve(c.id);
    at(9);
    for (const x of reviewsToday(state, 'javascript').list) expect(x.exercise.assessment).toBeFalsy();
  });
});

describe('advice', () => {
  it('notices three wrong tries in a row', () => {
    fail(code[0]); fail(code[0]);
    expect(stuckOn(state)).toBe(null);
    fail(code[0]);
    expect(stuckOn(state)).toBe(code[0]);
    solve(code[0]);
    expect(stuckOn(state)).toBe(null);
  });

  it('stores the version of the exercise with every attempt', () => {
    const c = getChallengeById(code[0]);
    expect(versionOf(c)).toMatch(/^[0-9a-f]{6}$/);
    expect(versionOf({ ...c, prompt: c.prompt + '!' })).not.toBe(versionOf(c));
    solve(code[0]);
    expect(state.progress[code[0]].history[0].v).toBe(versionOf(c));
  });
});

describe('start check', () => {
  it('has questions with one right answer for the first stage of every goal, ten at most', () => {
    for (const g of GOALS) {
      const list = startQuestions(g);
      expect(list.length, g.id).toBeGreaterThanOrEqual(PER_STAGE);
      expect(list.length, g.id).toBeLessThanOrEqual(10);
      expect(new Set(list.map(q => q.c.id)).size, g.id).toBe(list.length);
      for (const { c } of list) expect(c.options.filter(o => o.correct), c.id).toHaveLength(1);
    }
  });

  it('suggests a sensible start for a beginner, for some experience and for an expert', () => {
    const list = startQuestions(GOALS.find(g => g.id === 'frontend'));
    expect(judge(list, [])).toEqual({ next: 0 });
    expect(judge(list, [false])).toEqual({ start: 0 });
    expect(judge(list, [true, true, true, false])).toEqual({ start: list[3].stage });
    expect(judge(list, list.map(() => true))).toEqual({ start: list.at(-1).stage + 1 });
  });
});
