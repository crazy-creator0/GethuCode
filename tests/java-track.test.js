import { models } from '../js/render/javaModels.js';
import { challengeBadge } from '../js/render/challengeBadge.js';
import { languageStats } from '../js/engine/core.js';
import { describe, it, expect } from 'vitest';
import { getLanguageChallenges } from '../js/data/challengeLoader.js';
import { trackMastery, masteryConfig } from '../js/render/mastery.js';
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
const chapters = md.split(/^## Chapter /m).slice(1);
const byNumber = Object.fromEntries(chapters.map(ch => [ch.split(' ')[0].toLowerCase(), ch]));

describe('Java exercises', () => {
  it('shows only Java progress and keeps activity counts in sync with the loader', () => {
    const meta = JSON.parse(fs.readFileSync('languages/java/meta.json', 'utf8'));
    expect(meta.readerEntries).toBe(chapters.length);
    expect(meta.lessonChapters).toBe(chapters.filter(ch => /^\d+ /.test(ch)).length);
    expect(meta.challengeCount).toBe(getLanguageChallenges('java').length);
    expect(meta.codingExercises).toBe(code.length);
    const state = { progress: { [code[0].id]: { pass: true }, 'node-example': { pass: true } } };
    expect(languageStats(state, 'java')).toMatchObject({ passed: 1, total: all.length });
    const checks = all.filter(c => c.type === 'mcq');
    expect(meta.knowledgeChecks).toBe(checks.length);
    for (const c of checks) {
      expect(c.options.filter(o => o.correct), c.id).toHaveLength(1);
      expect(c.explanation.trim().length).toBeGreaterThan(15);
      expect(challengeBadge(c)).toContain('Knowledge check');
      expect(challengeBadge(c)).not.toContain('undefined');
    }
    expect(challengeBadge({ type: 'mcq' })).not.toContain('undefined');
  });

  it('protects the average against intermediate overflow', () => {
    const c = code.find(item => item.id === 'java-c1-average');
    for (const value of ['MAX_VALUE', 'MIN_VALUE']) {
      expect(c.testCases.some(t => t.call.split(value).length === 4)).toBe(true);
    }
    expect(c.solutionCode).toContain('(long) a + b + c');
  });

  it('are all playable, with unique ids and titles', () => {
    expect(code.length).toBe(194);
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
      if (c.assessment) expect(c.hints, c.id).toEqual([]);
      else expect(c.hints.length, c.id).toBeGreaterThanOrEqual(1);
      if (!/^java-c[1-4]-/.test(c.id)) expect(c.testCases.length, c.id).toBeGreaterThanOrEqual(c.assessment ? 8 : 5);
      expect(c.explanation, c.id).toBeTruthy();
    }
  });
});

describe('Java lessons', () => {
  const links = [...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1]);

  it('link only to exercises that exist, and to every coding exercise once', () => {
    expect(getLanguageChallenges('java').map(c => c.title)).toEqual(links);
    const titles = new Set(all.map(c => c.title));
    expect(links.filter(t => !titles.has(t))).toEqual([]);
    for (const c of code) expect(links.filter(t => t === c.title).length, c.title).toBe(1);
  });

  it('put each exercise into its own chapter', () => {
    expect(chapters).toHaveLength(34);
    expect(all).toHaveLength(228);
    for (const c of all) {
      const n = /^java-(?:kc-)?c(\d+[bc]?)/.exec(c.id)[1];
      expect(byNumber[n].includes(`Challenge: ${c.title}**`), c.title).toBe(true);
    }
  });

  it('tell the story once per chapter and have no empty table cells', () => {
    for (const ch of chapters) expect(ch.match(/^> \[!story\]/gm).length).toBe(1);
    const prose = md.replace(/^```[\s\S]*?^```/gm, '');
    expect(prose.split('\n').filter(l => /^\|.*\|\s*\|/.test(l.replace(/\\\|/g, '')))).toEqual([]);
  });

  it('have a demo for each rebuilt chapter', () => {
    expect(Object.keys(JAVA_DEMOS).sort()).toEqual(Object.keys(byNumber).sort());
  });

  it('requires all three projects and balanced practice for mastery', () => {
    const cfg = masteryConfig('java');
    for (const c of all) expect(cfg.skills.filter(skill => skill.test(c)), c.id).toHaveLength(1);
    const score = passed => trackMastery(all, passed, cfg.capstone, 'java');
    expect(score(() => true)).toMatchObject({ overall: 100, mastered: true });
    expect(score(id => !id.includes('-mastery'))).toMatchObject({ overall: 85, mastered: false });
    expect(score(id => !/^java-c4[bc]-/.test(id)).mastered).toBe(false);
    expect(all.filter(c => c.assessment)).toHaveLength(3);
    for (const c of all.filter(c => c.assessment)) expect(score(id => id !== c.id).next.id).toBe(c.id);
  });
});

describe('Java chapters', () => {
  const chapters = new Map(fs.readFileSync('languages/java/lesson/tutorial.md', 'utf8').split(/^## Chapter /m).slice(1)
    .map(text => [text.match(/^\w+/)[0], text]));

  it.each(["1","2","3","4","4B","4C","5","6","7","8","9","9B","9C","10","10B","11","11B","12","12B","13","13B","13C","14","15","16","17","18","19","20","20B","21","22","23","24"])('chapter %s has one story, a chapter plan and labs in order', key => {
    const text = chapters.get(key);
    expect(text.match(/\[!story\]/g)).toHaveLength(1);
    expect(text).toContain('**What you will learn in this chapter:**');
    expect(text).not.toContain('Python vs Java');
    const plan = [...text.split('\n---\n')[0].matchAll(/\| (\d+[BC]?\.\d+[A-Z]?) \|$/gm)].map(m => m[1]);
    const labs = [...text.matchAll(/^### Lab (\S+) /gm)].map(m => m[1]);
    expect(labs.length).toBeGreaterThanOrEqual(4);
    expect(plan.filter(lab => !labs.includes(lab))).toEqual([]);
  });
});

describe('Java simulations', () => {
  it('links every model once, with a prediction, an answer and a trace', () => {
    const ids = [...md.matchAll(/^\[java-sim:([a-z]+)\]$/gm)].map(m => m[1]);
    expect(ids.sort()).toEqual(Object.keys(models).sort());
    for (const model of Object.values(models)) {
      expect(model.choices[model.answer]).toBeTruthy();
      expect(model.explain.length).toBeGreaterThan(25);
      expect(model.steps.length).toBeGreaterThanOrEqual(3);
      for (const step of model.steps) {
        expect(step).toHaveLength(4);
        expect(step.every(item => item.trim())).toBe(true);
      }
    }
  });

  it('keeps a distinct stable lab key for each practice step', () => {
    const keys = [...md.matchAll(/^### Lab (\S+) /gm)].map(m => m[1]);
    expect(new Set(keys).size).toBe(keys.length);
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
