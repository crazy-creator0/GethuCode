import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { LESSONS } from '../js/data/lessons.js';
import { GOALS, itemStats, stageStates } from '../js/data/roadmap.js';
import { STATE } from '../js/engine/app-context.js';
import { makeLab, markLab, saveLabIndex } from '../js/engine/labs.js';

const read = file => readFileSync(file, 'utf8');
const daysOf = id => read(LESSONS.find(l => l.id === id).path).split(/\n(?=## )/).slice(1);
const SHARED = ['check.py', 'products.json', 'PLAN.md', '.env.example'];
const SHOPS = [
  { id: 'python-shop', goal: 'python', language: 'python', folder: 'kit', zip: 'shop.zip', reference: 'reference' },
  { id: 'node-shop', goal: 'backend-node', language: 'node', folder: 'kit-node', zip: 'shop-node.zip', reference: 'reference-node' },
  { id: 'php-shop', goal: 'backend-php', language: 'php', folder: 'kit-php', zip: 'shop-php.zip', reference: 'reference-php' }
];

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

describe.each(SHOPS)('the 10-day shop: $id', ({ id, goal: goalId, language, folder, zip, reference }) => {
  const days = daysOf(id);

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

  it('makes the same promises as the Python shop, so that one checker fits all', () => {
    const contract = day => /#### Today's job\n([\s\S]*?)\n#### Think/.exec(day)[1].replace(/pay\.\w+/, 'pay');
    const original = daysOf('python-shop');
    days.slice(0, 9).forEach((day, i) => expect(contract(day)).toBe(contract(original[i])));
  });

  it('links its own kit and its own finished version', () => {
    expect(days[0]).toContain(`(./shop/${zip})`);
    expect(days[9]).toContain(`/scripts/shop/${reference})`);
  });

  it('ships the kit (run scripts/build_shop.py after a change)', () => {
    const files = unzip(`public/shop/${zip}`);
    const names = [...new Set([...readdirSync(`scripts/shop/${folder}`), ...SHARED])];
    expect(Object.keys(files).sort()).toEqual(names.map(n => `kavi-shop/${n}`).sort());
    for (const name of names.filter(n => n !== 'check.py')) {
      expect(files[`kavi-shop/${name}`]).toBe(read(`scripts/shop/${SHARED.includes(name) ? 'kit' : folder}/${name}`));
    }
    const checker = files['kavi-shop/check.py'];
    expect(checker).toMatch(/PRODUCTS_SHA = "[0-9a-f]{64}"/);
    expect(checker).toContain(`LANGUAGE = "${language}"`);
    expect(checker).not.toMatch(/@[A-Z_]+@/);
  });

  it('links every #lab/ address to a lab that exists', () => {
    const links = LESSONS.filter(l => l.id.startsWith('python-') || l.id === id).flatMap(l => [...read(l.path).matchAll(/\(#lab\/([^/)]+)\/([^/)]+)(?:\/([^)]+))?\)/g)]);
    expect(links.length).toBeGreaterThan(20);
    for (const [link, id, chapter, lab] of links) {
      const parts = read(LESSONS.find(l => l.id === id).path).split(/\n(?=## )/);
      const text = parts.find(p => new RegExp(`^## (Chapter|Day) ${chapter}\\b`).test(p));
      expect(text, link).toBeTruthy();
      if (lab) expect(text.split('\n').some(line => line.startsWith(`### Lab ${lab} — `)), link).toBe(true);
    }
  });

  describe('on the roadmap', () => {
    const goal = GOALS.find(g => g.id === goalId);
    const at = goal.stages.findIndex(s => s.items.some(i => i.lesson === id));
    const labs = days.map((_, i) => makeLab({ title: `Day ${i + 1} — x`, slug: `d${i}`, index: i }, 'all', 'x', []));
    beforeEach(() => { STATE.labs = {}; saveLabIndex(id, labs); });

    it('counts the days that are marked as done, and finishes the stage at ten', () => {
      const [item] = goal.stages[at].items;
      expect(labs.map(l => l.id)).toEqual(days.map((_, i) => `${i + 1}/all`));
      expect(itemStats(item)).toEqual({ passed: 0, total: 10 });
      labs.slice(0, 9).forEach(l => markLab(STATE, id, l.id, true));
      expect(itemStats(item)).toEqual({ passed: 9, total: 10 });
      expect(stageStates(goal)[at].state).not.toBe('done');
      markLab(STATE, id, labs[9].id, true);
      expect(stageStates(goal)[at].state).toBe('done');
    });
  });
});
