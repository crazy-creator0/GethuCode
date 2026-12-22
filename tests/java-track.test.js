import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { wrapProgram, instrument, tokenize } from '../js/engine/java/instrument.js';
import { explain } from '../js/engine/java/explain.js';
import { JAVA_DEMOS } from '../js/render/javademo.js';
import { isPlayableChallenge } from '../js/data/challengeHealth.js';

// The real compiler runs in scripts/check_java.mjs (needs Node 22). These tests cover everything around it.
const root = 'languages/java/challenges';
const all = fs.readdirSync(root, { recursive: true }).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')));
const code = all.filter(c => c.type === 'code');
const md = fs.readFileSync('languages/java/lesson/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const rebuilt = md.slice(0, md.indexOf('## Chapter 5 '));

describe('Java exercises', () => {
  it('are all playable, with unique ids and titles', () => {
    expect(code.length).toBe(66);
    expect(new Set(all.map(c => c.id)).size).toBe(all.length);
    expect(new Set(all.map(c => c.title)).size).toBe(all.length);
    for (const c of all) expect(isPlayableChallenge(c), c.id).toBe(true);
  });

  it('start blank, except the ones where you fix a bug', () => {
    for (const c of code) {
      if (c.title.startsWith('Spot the Bug')) expect(c.starterCode, c.id).not.toContain('Write your code here');
      else expect(c.starterCode, c.id).toMatch(/\/\/ (Write your code|Swap a and b|Write the record Parcel) here/);
    }
  });

  it('have tests with an expected answer, hints and an explanation', () => {
    for (const c of code) {
      expect(c.testCases.length, c.id).toBeGreaterThanOrEqual(c.functionSignature.includes(' main(') ? 1 : 2);
      for (const t of c.testCases) {
        expect(typeof (t.expected ?? t.stdout), `${c.id} ${t.description}`).toBe('string');
        expect(t.description, c.id).toBeTruthy();
      }
      expect(c.hints.length, c.id).toBeGreaterThanOrEqual(1);
      expect(c.explanation, c.id).toBeTruthy();
    }
  });
});

describe('Java lessons', () => {
  const links = [...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1]);

  it('link only to exercises that exist, and to every coding exercise once', () => {
    const titles = new Set(all.map(c => c.title));
    expect(links.filter(t => !titles.has(t))).toEqual([]);
    for (const c of code) expect(links.filter(t => t === c.title).length, c.title).toBe(1);
  });

  it('put each exercise into its own chapter', () => {
    const chapters = rebuilt.split(/^## Chapter /m).slice(1);
    for (const c of code) {
      const n = Number(/^java-c(\d+)-/.exec(c.id)[1]);
      expect(chapters[n - 1].includes(`Challenge: ${c.title}**`), c.title).toBe(true);
    }
  });

  it('tell the story once per chapter and have no empty table cells', () => {
    expect(rebuilt.match(/^> \[!story\]/gm).length).toBe(4);
    const prose = rebuilt.replace(/^```[\s\S]*?^```/gm, '');
    expect(prose.split('\n').filter(l => /^\|.*\|\s*\|/.test(l.replace(/\\\|/g, '')))).toEqual([]);
  });

  it('have a demo for each rebuilt chapter', () => {
    expect(Object.keys(JAVA_DEMOS)).toEqual(['1', '2', '3', '4']);
  });
});

describe('Java engine', () => {
  it('puts a class and main around a snippet and keeps methods outside main', () => {
    const p = wrapProgram('static int twice(int n) {\n    return n * 2;\n}\n\nSystem.out.println(twice(4));');
    expect(p.snippet).toBe(true);
    expect(p.source).toMatch(/class Main/);
    expect(p.source.indexOf('static int twice')).toBeLessThan(p.source.indexOf('twice(4)'));
    expect(p.source).toMatch(/main\(String\[\] args\)[\s\S]*twice\(4\)/);
  });

  it('leaves a full program as it is', () => {
    const src = 'public class Main {\n    public static void main(String[] args) {\n        System.out.println(1);\n    }\n}';
    const p = wrapProgram(src);
    expect(p.source).toBe(src);
    expect(p.main).toBe('Main');
  });

  it('adds checks without moving any line', () => {
    const p = wrapProgram('int[] a = {1, 2};\nfor (int i = 0; i < a.length; i++) {\n    System.out.println(a[i]);\n}');
    const out = instrument(p.source, p.lines, { trace: true });
    expect(out.split('\n').length).toBe(p.source.split('\n').length);
    expect(out).toContain('GC.ix(a');
    expect(out).toContain('GC.at(3');
  });

  it('removes repeats itself after flatMap, where the engine forgets to', () => {
    const p = wrapProgram('var x = bags.stream().flatMap(b -> b.stream()).distinct().toList();');
    const out = instrument(p.source, p.lines, { trace: false });
    expect(out).toContain('filter(GC.first())');
    expect(out).not.toContain('distinct()');
  });

  it('does not read code inside text and comments', () => {
    const words = tokenize('String s = "a[0]"; // b[1]\n').map(t => t.v);
    expect(words).not.toContain('b');
    expect(words.filter(w => w === '[')).toEqual([]);
  });

  it('explains a wrong type and a wrong name in plain words', () => {
    const type = explain([{ line: 1, message: 'incompatible types: String cannot be converted to int' }], 'int n = "x";');
    expect(JSON.stringify(type)).toMatch(/int/);
    const name = explain([{ line: 2, message: 'cannot find symbol\n  symbol:   variable totl\n  location: class Main' }], 'int total = 1;\nSystem.out.println(totl);');
    expect(JSON.stringify(name)).toMatch(/total/);
  });
});
