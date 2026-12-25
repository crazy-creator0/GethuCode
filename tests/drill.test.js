import { describe, it, expect } from 'vitest';
import { todaysDrill, startRedo, endRedo, goalLanguage, DRILL_START } from '../js/engine/drill.js';
import { SOLO } from '../js/data/solo.js';
import { SOLO_PLAN } from '../js/data/soloPlan.js';
import { defaultState } from '../js/engine/state.js';
import { GOALS } from '../js/data/roadmap.js';

const NOW = new Date(2026, 11, 24, 12).getTime();
const day = n => NOW - n * 86400000;
const passed = (state, id, ...times) => { state.progress[id] = { pass: true, history: times.map(ts => ({ ok: true, ts })) }; };
const drill = (state, language = 'python', now = NOW) => todaysDrill(state, SOLO, language, now);

describe("today's drill", () => {
  it('starts with the first tasks in the language of the goal', () => {
    const state = defaultState();
    expect(drill(state, 'php').fix.c.id).toBe('solo-c6-warmest-php');
    expect(drill(state, 'java').build.c.id).toBe('solo-c1-share-java');
    expect(drill(state)).toMatchObject({ solved: 0, redo: null });
    expect(DRILL_START).toBeGreaterThan(0);
    for (const g of GOALS) expect(['python', 'javascript', 'java', 'php', 'go', 'csharp', 'ruby', 'kotlin', 'swift', 'rust']).toContain(goalLanguage(g.id));
  });

  it('keeps a pick for the whole day and moves on tomorrow, whatever language solved it', () => {
    const state = defaultState();
    passed(state, 'solo-c6-warmest-js', NOW - 1000);
    expect(drill(state).fix).toMatchObject({ c: { id: 'solo-c6-warmest-js' }, done: true });
    expect(drill(state, 'python', NOW + 86400000).fix).toMatchObject({ c: { id: 'solo-c6-remove-py' }, done: false });
  });

  it('goes round again when everything is solved', () => {
    const state = defaultState();
    for (const alt of SOLO_PLAN.fix) passed(state, alt + '-py', day(20));
    const two = [drill(state).fix, drill(state, 'python', NOW + 86400000).fix];
    expect(two.map(x => x.done)).toEqual([false, false]);
    expect(two[0].c.id).not.toBe(two[1].c.id);
  });

  it('brings back the oldest exercise after three days, once a day', () => {
    const state = defaultState();
    passed(state, 'solo-c9-calc-py', day(2));
    expect(drill(state).redo).toBe(null);
    passed(state, 'solo-c9-robot-py', day(3));
    passed(state, 'solo-c1-share-py', day(8));
    expect(drill(state).redo).toMatchObject({ c: { id: 'solo-c1-share-py' }, done: false });
    passed(state, 'solo-c1-share-py', day(8), NOW - 1000);
    expect(drill(state).redo).toMatchObject({ c: { id: 'solo-c1-share-py' }, done: true });
    expect(drill(state, 'python', NOW + 86400000).redo.c.id).toBe('solo-c9-robot-py');
  });

  it('empties the editor for a redo and keeps the old code', () => {
    const state = defaultState();
    state.testAnswers.x_code = 'mine';
    startRedo(state, 'x');
    startRedo(state, 'x');
    expect(state.testAnswers).toEqual({ x_before: 'mine' });
    state.testAnswers.x_code = 'new';
    endRedo(state, 'x', true);
    expect(state).toMatchObject({ redo: {}, testAnswers: { x_code: 'mine' } });
    startRedo(state, 'x');
    state.testAnswers.x_code = 'better';
    endRedo(state, 'x');
    expect(state.testAnswers).toEqual({ x_code: 'better' });
  });
});
