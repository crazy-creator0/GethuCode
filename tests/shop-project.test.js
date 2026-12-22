import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { LESSONS } from '../js/data/lessons.js';
import { GOALS, itemStats, stageStates } from '../js/data/roadmap.js';
import { STATE } from '../js/engine/app-context.js';
import { makeLab, markLab, saveLabIndex } from '../js/engine/labs.js';

const read = file => readFileSync(file, 'utf8');
const lesson = LESSONS.find(l => l.id === 'python-shop');
const days = read(lesson.path).split(/\n(?=## )/).slice(1);

/** File name -> text for each entry of a ZIP. */
function unzip(file) {
  const zip = readFileSync(file);
  const files = {};
  for (let at = 0; zip.readUInt32LE(at) === 0x04034b50;) {
    const size = zip.readUInt32LE(at + 18), nameEnd = at + 30 + zip.readUInt16LE(at + 26);
    const start = nameEnd + zip.readUInt16LE(at + 28);
    files[zip.toString('utf8', at + 30, nameEnd)] = inflateRawSync(zip.subarray(start, start + size)).toString('utf8');
    at = start + size;
  }
  return files;
}

describe('the 10-day shop', () => {
  it('has ten days, each one page with a job, three hints and its own check', () => {
    expect(days).toHaveLength(10);
    days.forEach((day, i) => {
      expect(day).toMatch(new RegExp(`^## Day ${i + 1} — `));
      expect(day).not.toMatch(/^### /m); // a second level of headings would split the day into labs
      expect(day.match(/^#### Hint \d — /gm)).toEqual(['#### Hint 1 — ', '#### Hint 2 — ', '#### Hint 3 — ']);
      expect(day).toContain("#### Today's job");
      expect(day).toContain(i === 9 ? 'python check.py\n' : `python check.py ${i + 1}\n`);
    });
  });

  it('ships the kit from scripts/shop/kit (run scripts/build_shop.py after a change)', () => {
    const files = unzip('public/shop/shop.zip');
    const names = readdirSync('scripts/shop/kit');
    expect(Object.keys(files).sort()).toEqual(names.map(n => `kavi-shop/${n}`).sort());
    for (const name of names.filter(n => n !== 'check.py')) expect(files[`kavi-shop/${name}`]).toBe(read(`scripts/shop/kit/${name}`));
    const hash = /PRODUCTS_SHA = "([0-9a-f]{64})"/.exec(files['kavi-shop/check.py'])[1];
    expect(files['kavi-shop/check.py'].replace(hash, '@PRODUCTS_SHA@')).toBe(read('scripts/shop/kit/check.py'));
  });

  it('links every #lab/ address to a lab that exists', () => {
    const links = LESSONS.filter(l => l.id.startsWith('python-')).flatMap(l => [...read(l.path).matchAll(/\(#lab\/([^/)]+)\/([^/)]+)(?:\/([^)]+))?\)/g)]);
    expect(links.length).toBeGreaterThan(20);
    for (const [link, id, chapter, lab] of links) {
      const parts = read(LESSONS.find(l => l.id === id).path).split(/\n(?=## )/);
      const text = parts.find(p => new RegExp(`^## (Chapter|Day) ${chapter}\\b`).test(p));
      expect(text, link).toBeTruthy();
      if (lab) expect(text.split('\n').some(line => line.startsWith(`### Lab ${lab} — `)), link).toBe(true);
    }
  });

  describe('on the roadmap', () => {
    const goal = GOALS.find(g => g.id === 'python');
    const at = goal.stages.findIndex(s => s.items.some(i => i.lesson === 'python-shop'));
    const labs = days.map((_, i) => makeLab({ title: `Day ${i + 1} — x`, slug: `d${i}`, index: i }, 'all', 'x', []));
    beforeEach(() => { STATE.labs = {}; saveLabIndex('python-shop', labs); });

    it('counts the days that are marked as done, and finishes the stage at ten', () => {
      const [item] = goal.stages[at].items;
      expect(labs.map(l => l.id)).toEqual(days.map((_, i) => `${i + 1}/all`));
      expect(itemStats(item)).toEqual({ passed: 0, total: 10 });
      labs.slice(0, 9).forEach(l => markLab(STATE, 'python-shop', l.id, true));
      expect(itemStats(item)).toEqual({ passed: 9, total: 10 });
      expect(stageStates(goal)[at].state).not.toBe('done');
      markLab(STATE, 'python-shop', labs[9].id, true);
      expect(stageStates(goal)[at].state).toBe('done');
    });
  });
});
