import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { GOALS, itemStats } from '../js/data/roadmap.js';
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

  it('has graded exercises behind every real stage item', () => {
    for (const it of items.filter(i => i.track)) expect(itemStats(it).total, it.name).toBeGreaterThan(0);
  });
});

describe('Data analyst route', () => {
  const route = GOALS.find(g => g.id === 'data');
  it('teaches Excel, SQL, files and tests before analysis and assigns each data exercise once', () => {
    const [core, data, projects] = route.stages.slice(2, 5);
    expect(core.items[0]).toMatchObject({ page: './excel/index.html' });
    expect(core.items[1]).toMatchObject({ lesson: 'sql', track: 'sql' });
    expect(core.items[2].chapters).toEqual(['8', '9', '10', '11']);
    expect(projects.soon).toBeUndefined();
    expect(projects.items.filter(it => it.lab).map(it => it.lab)).toEqual(['28/28.6', '30/30.6']);
    const challenges = projects.items.filter(it => it.challenge);
    expect(challenges.map(it => it.challenge)).toEqual(data.items[0].exclude);
    for (const item of challenges) expect(itemStats(item).total).toBe(1);
    expect(itemStats(data.items[0]).total).toBe(40);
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
