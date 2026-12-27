import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { GLOSSARY, GLOSSARY_CHAPTERS } from '../js/data/glossary.js';
import { findTerms } from '../js/render/glossary.js';

const md = fs.readFileSync('languages/python/lesson/lessons/foundation.md', 'utf8').replace(/\r/g, '');
const entries = Object.entries(GLOSSARY);

describe('Definitions in lessons', () => {
  it('explains every term with a meaning, an example, its output and a deeper part', () => {
    for (const [id, e] of entries) {
      for (const field of ['term', 'means', 'example', 'shows', 'deeper']) expect(e[field]?.length, id + ' ' + field).toBeGreaterThan(0);
      expect(e.means.length, id).toBeLessThan(140);
      expect([...(e.words || []), ...(e.code || [])].length, id).toBeGreaterThan(0);
    }
  });

  it('never gives one word two definitions', () => {
    for (const field of ['words', 'code']) {
      const all = entries.flatMap(([, e]) => e[field] || []);
      expect(new Set(all).size).toBe(all.length);
    }
  });

  it('names a real lab for every term', () => {
    for (const [id, e] of entries) expect(md, id).toContain('### Lab ' + e.lab.split('/')[1] + ' ');
  });

  it('finds whole words only', () => {
    expect(findTerms('Functions take a whole number, not a stringy thing.').map(t => t.id)).toEqual(['function', 'integer']);
    expect(findTerms('An f-string and a sub-string')[0]).toEqual({ id: 'fstring', at: 3, text: 'f-string' });
    expect(findTerms('binary search')).toEqual([]);
  });

  it('is used by the chapters that have it switched on', () => {
    for (const chapter of GLOSSARY_CHAPTERS['python-foundation']) {
      const text = md.split(/^(?=## )/m).find(c => c.startsWith('## Chapter ' + chapter + ' '));
      expect(findTerms(text).length).toBeGreaterThan(50);
    }
  });
});

describe('Exercises that come before their topic', () => {
  it('get a "Before you start" note in the same lab', () => {
    const labs = md.split(/^(?=### )/m);
    for (const title of ['Hex Colour', 'Discount Gate', 'Clean the Phone Number', 'Running Totals', 'ASCII Canvas Builder', 'Loop Weaver', 'Rock Paper Scissors', 'Bracket Checker', 'Mosaic Builder', 'Chained Countdown']) {
      expect(labs.find(l => l.includes('Challenge: ' + title + '**')), title).toContain('> [!need]');
    }
  });
});
