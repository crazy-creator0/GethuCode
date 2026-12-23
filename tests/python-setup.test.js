import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { neededSetup } from '../js/render/pythonSetup.js';
import { LESSONS } from '../js/data/lessons.js';

describe('Setup for Python examples', () => {
  it('finds the nearest definition, and what that example needs itself', () => {
    const codes = ['prices = [1]', 'class Cup:\n    pass', 'prices = [2]', '# uses from above: Cup, prices\nmenu = (Cup, prices)', '# uses from above: menu\nprint(menu)'];
    expect(neededSetup(codes, 3)).toEqual([1, 2]);
    expect(neededSetup(codes, 4)).toEqual([1, 2, 3]);
    expect(neededSetup(codes, 1)).toEqual([]);
  });

  it('does not take a comparison or a missing name for a definition', () => {
    expect(neededSetup(['if x == 1: pass\nprint(x)', '# uses from above: x\nprint(x)'], 1)).toEqual([]);
  });

  it('is found for every name a lesson asks for', () => {
    let used = 0;
    for (const { id, path } of LESSONS.filter(l => l.id.startsWith('python-'))) {
      const md = fs.readFileSync(path, 'utf8').replace(/\r/g, '');
      for (const chapter of md.split(/^(?=## )/m)) {
        const codes = [...chapter.matchAll(/^```python\n([\s\S]*?)^```/gm)].map(m => m[1]);
        codes.forEach((code, i) => {
          for (const name of /^# uses from above: (.+)$/m.exec(code)?.[1].split(', ') || []) {
            used++;
            expect(neededSetup([...codes.slice(0, i), '# uses from above: ' + name], i), `${id}: ${name}`).not.toEqual([]);
          }
        });
      }
    }
    expect(used).toBeGreaterThan(20);
  });
});
