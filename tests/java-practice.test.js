import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { javaRecall } from '../js/data/javaRecall.js';
import { javaReview } from '../js/render/javaPractice.js';
import { dueCards, schedule } from '../js/render/recall.js';
import { getLanguageChallenges } from '../js/data/challengeLoader.js';
import { GOALS, itemStats } from '../js/data/roadmap.js';

const md = fs.readFileSync('languages/java/lesson/tutorial.md', 'utf8');
const chapters = [...md.matchAll(/^## Chapter (\w+) /gm)].map(m => m[1]);

describe('Java practice and review', () => {
  it('has a recall prompt attached to a real lab in every chapter', () => {
    const keys = Object.keys(javaRecall);
    expect(keys.map(k => k.split('.')[0]).sort()).toEqual(chapters.sort());
    for (const [id, [prompt, answer]] of Object.entries(javaRecall)) {
      expect(md).toContain('### Lab ' + id + ' ');
      expect(prompt.length).toBeGreaterThan(20);
      expect(answer.length).toBeGreaterThan(30);
    }
  });

  it('schedules only cards belonging to the requested course', () => {
    const item = schedule(null, true, 0);
    const history = { '9B.1': item, 'book-1.2': item };
    expect(dueCards(history, item.due - 1, javaRecall)).toEqual([]);
    expect(dueCards(history, item.due, javaRecall)).toEqual(['9B.1']);
    expect(dueCards(history, item.due)).not.toContain('9B.1');
  });

  it('prioritizes repeated failures and keeps hint counts separate from grading', () => {
    const challenges = ['a','b','c','d'].map(id => ({ id, type: 'code', title: 'Spot the Bug: ' + id }));
    const stats = javaReview(challenges, {
      progress: { a: { pass: true }, b: { attempts: 1 }, c: { attempts: 3 }, d: { pass: true } },
      hintsShown: { a: 2 }
    });
    expect(stats).toMatchObject({ repairs: 4, solved: 2, hints: 1, unaided: 1 });
    expect(stats.review.map(r => r.id)).toEqual(['c','b']);
  });

  it('counts every graded item once across Java stages', () => {
    const route = GOALS.find(g => g.id === 'backend-java');
    const items = route.stages.flatMap(s => s.items).filter(it => it.track === 'java');
    const challenges = getLanguageChallenges('java');
    expect(items.reduce((n, item) => n + itemStats(item).total, 0)).toBe(challenges.length);
    for (const c of challenges) {
      const chapter = /^java-(?:kc-)?c(\d+[bc]?)/.exec(c.id)[1].toUpperCase();
      expect(items.filter(i => i.chapters.includes(chapter) &&
        (i.assessments === undefined || i.assessments === Boolean(c.assessment))), c.id).toHaveLength(1);
    }
  });
});
