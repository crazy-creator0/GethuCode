import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { GOALS, itemStats } from '../js/data/roadmap.js';
import { LESSONS } from '../js/data/lessons.js';
import { TRACKS } from '../js/data/constants.js';

describe('roadmap', () => {
  const items = GOALS.flatMap(g => g.stages.flatMap(s => s.items));

  it('gives every goal six stages with DSA as its own stage', () => {
    for (const g of GOALS) {
      expect(g.stages).toHaveLength(6);
      expect(g.stages.filter(s => s.dsa)).toHaveLength(1);
    }
  });

  it('points every item at a real lesson, track and chapter', () => {
    for (const it of items) {
      const lesson = LESSONS.find(l => l.id === it.lesson);
      expect(lesson, it.name).toBeTruthy();
      if (it.track) expect(TRACKS.some(t => t.id === it.track), it.track).toBe(true);
      if (typeof it.chapterIdx === 'number') {
        const heads = fs.readFileSync(lesson.path, 'utf8').split(/\r?\n/).filter(l => /^## /.test(l));
        expect(heads[it.chapterIdx], it.name).toMatch(new RegExp('^## Chapter ' + it.chapterMatch + '\\b'));
      }
    }
  });

  it('has graded exercises behind every real stage item', () => {
    for (const it of items.filter(i => i.track)) expect(itemStats(it).total, it.name).toBeGreaterThan(0);
  });
});
