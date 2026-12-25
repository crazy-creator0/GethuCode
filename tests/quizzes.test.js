import { describe, it, expect } from 'vitest';
import { LESSON_QUIZZES } from '../js/data/lessonQuizzes.js';
import { lessonPoints, quizKey, quizSolved, solveQuiz } from '../js/engine/quizzes.js';
import { optionOrder } from '../js/utils/options.js';
import { defaultState, mergeState } from '../js/engine/state.js';
import { validateStateImport } from '../js/utils/validate.js';

describe('Chapter quizzes', () => {
  it('give their points once, and every lesson counts for itself', () => {
    const state = defaultState(), [first, second] = LESSON_QUIZZES.java;
    expect(solveQuiz(state, 'java', first)).toBe(10);
    expect(solveQuiz(state, 'java', first)).toBe(0);
    solveQuiz(state, 'java', second);
    expect(quizSolved(state, 'java', second)).toBe(true);
    expect([state.lessonXp, lessonPoints(state, 'java'), lessonPoints(state, 'html')]).toEqual([20, 20, 0]);
    expect(validateStateImport(JSON.parse(JSON.stringify(state))).valid).toBe(true);
    // Another tab answered a third one.
    const old = defaultState(), other = defaultState();
    solveQuiz(other, 'java', LESSON_QUIZZES.java[2]);
    expect(lessonPoints(mergeState(old, state, other), 'java')).toBe(30);
  });

  it('have a name of their own and no favourite place for the right answer', () => {
    const all = Object.entries(LESSON_QUIZZES).flatMap(([id, list]) => list.map(q => [id, q]));
    expect(new Set(all.map(([id, q]) => quizKey(id, q))).size).toBe(all.length);
    const places = [0, 0, 0, 0];
    all.forEach(([id, q]) => places[optionOrder({ id: quizKey(id, q), options: q.options }).indexOf(q.answer)]++);
    for (const n of places) expect(n / all.length).toBeGreaterThan(0.15);
  });
});
