import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { GOALS, GOAL_INTRO, itemStats } from '../js/data/roadmap.js';
import { LESSONS } from '../js/data/lessons.js';
import { TRACKS } from '../js/data/constants.js';

describe('roadmap', () => {
  const items = GOALS.flatMap(g => g.stages.flatMap(s => s.items));

  it('gives every goal seven stages with DSA as its own stage', () => {
    for (const g of GOALS) {
      expect(g.stages).toHaveLength(7);
      expect(g.stages.filter(s => s.dsa)).toHaveLength(1);
    }
  });

  it('points every item at a real lesson, track and chapter', () => {
    for (const it of items.filter(i => i.page)) expect(fs.existsSync(`public/${it.page}`), it.page).toBe(true);
    for (const it of items.filter(i => !i.page)) {
      const lesson = LESSONS.find(l => l.id === it.lesson);
      expect(lesson, it.name).toBeTruthy();
      if (it.track) expect(TRACKS.some(t => t.id === it.track), it.track).toBe(true);
      if (typeof it.chapterIdx === 'number') {
        const heads = fs.readFileSync(lesson.path, 'utf8').split(/\r?\n/).filter(l => /^## /.test(l));
        expect(heads[it.chapterIdx], it.name).toMatch(new RegExp('^## Chapter ' + it.chapterMatch + '\\b'));
      }
    }
  });

  it('explains every road in plain words', () => {
    for (const g of GOALS) expect(Object.values(GOAL_INTRO[g.group || g.id]).every(Boolean), g.id).toBe(true);
  });

  it('has graded exercises behind every real stage item', () => {
    for (const it of items.filter(i => i.track)) expect(itemStats(it).total, it.name).toBeGreaterThan(0);
  });
});

describe('Data analyst route', () => {
  const route = GOALS.find(g => g.id === 'data');
  it('begins with Excel and SQL, teaches files and tests before analysis, and assigns each data exercise once', () => {
    const [first, basics, , data, projects] = route.stages;
    expect(first.items[0]).toMatchObject({ page: './excel/index.html' });
    expect(first.items[1]).toMatchObject({ lesson: 'sql', track: 'sql' });
    expect(basics.items[0].lesson).toBe('python-foundation');
    expect(data.items[0].chapters).toEqual(['8', '9', '10', '11']);
    expect(projects.soon).toBeUndefined();
    expect(projects.items.filter(it => it.lab).map(it => it.lab)).toEqual(['28/28.6', '30/30.6']);
    const challenges = projects.items.filter(it => it.challenge);
    expect(challenges.map(it => it.challenge)).toEqual(data.items[2].exclude);
    for (const item of challenges) expect(itemStats(item).total).toBe(1);
    expect(itemStats(data.items[2]).total).toBe(40);
  });

  it('points manual checkpoints at numbered labs', () => {
    for (const item of route.stages.flatMap(s => s.items).filter(it => it.lab)) {
      const source = fs.readFileSync(LESSONS.find(l => l.id === item.lesson).path, 'utf8');
      const [chapter, lab] = item.lab.split('/');
      const content = source.split('## Chapter ' + chapter + ' ')[1].split('## Chapter ')[0];
      expect(content).toContain('### Lab ' + lab + ' ');
      expect(itemStats(item).total).toBe(1);
    }
  });
});
