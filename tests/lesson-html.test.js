import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const files = fs.readdirSync('languages', { recursive: true }).map(String)
  .filter((f) => f.includes(`lessons${path.sep}`) && f.endsWith('.md'));

describe('lesson text', () => {
  it('has no page code outside a fence, where the reader would show it as text', () => {
    const found = [];
    for (const file of files) {
      let fenced = false;
      fs.readFileSync(path.join('languages', file), 'utf8').split('\n').forEach((line, n) => {
        if (/^```/.test(line)) fenced = !fenced;
        else if (!fenced && /^\s*<\/?(div|style|script|button|iframe|canvas|svg|table)\b/.test(line)) found.push(`${file}:${n + 1}`);
      });
    }
    expect(files).toContain(path.join('python', 'lesson', 'lessons', 'extras.md'));
    expect(found).toEqual([]);
  });
});
