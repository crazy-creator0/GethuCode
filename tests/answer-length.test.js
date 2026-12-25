import { describe, expect, it } from 'vitest';
import { CHALLENGES } from '../js/data/challenges.js';
import { getAllChallenges } from '../js/data/challengeLoader.js';
import { LESSON_QUIZZES } from '../js/data/lessonQuizzes.js';

// A question where the right answer is always the longest one can be solved without reading it.
const LIMIT = 0.35;
const MIN = 8; // a share says nothing about fewer questions

const groups = new Map();
function add(group, id, options, right) {
  const longest = Math.max(...options.filter((_, i) => i !== right).map(o => o.length));
  if (!groups.has(group)) groups.set(group, []);
  groups.get(group).push({ id, options, right, giveaway: options[right].length > longest });
}
new Map([...CHALLENGES, ...getAllChallenges()].map(c => [c.id, c])).forEach(c => {
  if (Array.isArray(c.options)) add(c.track, c.id, c.options.map(o => o.text), c.options.findIndex(o => o.correct));
});
for (const [lesson, list] of Object.entries(LESSON_QUIZZES)) list.forEach((q, i) => add('quiz ' + lesson, lesson + ' ' + i, q.options, q.answer));
const share = list => list.filter(q => q.giveaway).length / list.length;

describe('the length of an answer does not give it away', () => {
  it('in all questions together', () => {
    expect(share([...groups.values()].flat())).toBeLessThanOrEqual(LIMIT);
  });

  it.each([...groups].filter(([, list]) => list.length >= MIN))('%s', (_, list) => {
    expect(list.filter(q => q.giveaway).map(q => q.id).slice(Math.floor(list.length * LIMIT)), 'make another option longer, or this answer shorter').toEqual([]);
  });

  it('has one right answer and no option twice', () => {
    for (const q of [...groups.values()].flat()) {
      expect(q.right, q.id).toBeGreaterThanOrEqual(0);
      expect(new Set(q.options).size, q.id).toBe(q.options.length);
    }
  });
});
