import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { SUMMARY_PARTS, SUMMARY_BRIDGE, allSummaryChapters, findSummaryChapter, summaryIds } from '../js/data/lessonSummary.js';
import { LESSONS } from '../js/data/lessons.js';
import { TRACKS } from '../js/data/constants.js';

const heads = path => fs.readFileSync(path, 'utf8').split(/\r?\n/).filter(l => /^## /.test(l));

describe('lesson summary', () => {
  it('has a Frontend, a Backend and a Data part', () => {
    expect(SUMMARY_PARTS.map(p => p.id)).toEqual(['frontend', 'backend', 'data']);
  });

  it('has a note for every chapter of every summarised lesson, at the right heading', () => {
    for (const p of SUMMARY_PARTS) for (const t of p.tracks) {
      const lesson = LESSONS.find(l => l.id === t.lesson);
      expect(lesson, t.lesson).toBeTruthy();
      expect(TRACKS.some(x => x.id === t.track), t.track).toBe(true);
      const h = heads(lesson.path);
      const keys = h.map(l => (/^## Chapter (\w+)\b/.exec(l) || [])[1]).filter(Boolean);
      expect(t.chapters.map(c => c.key), t.lesson).toEqual(keys);
      for (const c of t.chapters) {
        expect(h[c.idx], t.lesson + ' ' + c.key).toMatch(new RegExp('^## Chapter ' + c.key + '\\b'));
        expect(c.note.length, c.key).toBeGreaterThan(60);
        expect(c.watch.length, c.key).toBeGreaterThan(30);
        expect(Array.isArray(c.covers), c.key).toBe(true);
      }
    }
  });

  it('lists Backend by language, every track under one of them', () => {
    const be = SUMMARY_PARTS.find(p => p.id === 'backend');
    expect(be.langs.map(l => l.id)).toEqual(['python', 'node', 'java', 'php', 'go', 'csharp', 'ruby', 'kotlin', 'swift', 'rust', 'sql']);
    for (const t of be.tracks) expect(be.langs.some(l => l.id === t.lang), t.lesson).toBe(true);
  });

  it('gives every part, track and chapter a unique id', () => {
    const ids = SUMMARY_PARTS.map(summaryIds.part)
      .concat(SUMMARY_PARTS.flatMap(p => p.tracks.map(summaryIds.track)))
      .concat(SUMMARY_PARTS.flatMap(p => (p.langs || []).map(summaryIds.lang)))
      .concat(allSummaryChapters().map(x => summaryIds.chapter(x.track, x.chapter)));
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach(id => expect(id).toMatch(/^ls-[a-z0-9-]+$/));
  });

  it('links every bridge row to a real frontend and backend chapter', () => {
    for (const b of SUMMARY_BRIDGE) {
      expect(findSummaryChapter(b.frontend.lesson, b.frontend.key)?.part.id, b.title).toBe('frontend');
      expect(findSummaryChapter(b.backend.lesson, b.backend.key)?.part.id, b.title).toBe('backend');
    }
  });
});
