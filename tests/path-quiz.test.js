import { describe, it, expect } from 'vitest';
import { PATH_QUESTIONS, suggestRoad } from '../js/engine/pathQuiz.js';
import { GOAL_INTRO } from '../js/data/roadmap.js';

const pick = (question, key, value) => PATH_QUESTIONS[question].options.findIndex(o => o[key] === value);
const answer = (fun, job, level) => suggestRoad([pick(0, 'road', fun), pick(1, 'road', job), pick(2, 'level', level)]);

describe('the questions that help to pick a road', () => {
  it('offers every road in both questions', () => {
    for (const q of PATH_QUESTIONS.slice(0, 2)) expect(q.options.map(o => o.road).filter(Boolean).sort()).toEqual(Object.keys(GOAL_INTRO).sort());
  });
  it('suggests the road of two equal answers', () => {
    for (const road of Object.keys(GOAL_INTRO)) expect(answer(road, road, 'never')).toMatchObject({ road, also: null, check: false });
  });
  it('names the second road when the answers differ', () => {
    expect(answer('data', 'frontend', 'little')).toMatchObject({ road: 'data', also: 'frontend', check: true });
  });
  it('uses the only clear answer', () => expect(answer(null, 'backend', 'yes')).toMatchObject({ road: 'backend', also: null }));
  it('has a suggestion for someone without a favourite', () => {
    expect(answer(null, null, 'never').road).toBe('data');
    expect(answer(null, null, 'yes').road).toBe('frontend');
  });
});
