import { describe, it, expect } from 'vitest';
import fs from 'fs';
import { TRACKS, PYTHON_SUB_TRACKS } from '../js/data/constants.js';
import { DISABLED_CHALLENGES } from '../js/data/challengeHealth.js';
import { pyVizDoc, pyVizPlaceholderDoc } from '../js/render/pyviz.js';

const track = id => TRACKS.find(t => t.id === id);

describe('Python roadmap order', () => {
  it('goes Foundations, Core, then Data Science or Web', () => {
    expect(PYTHON_SUB_TRACKS.slice(0, 4)).toEqual(['python-foundation', 'python-core', 'python-extras', 'python-web']);
    expect(track('python-extras').deps).toEqual(['python-core']);
    expect(track('python-extras').name).toBe('Python: Data Science');
  });

  it('keeps data science and backend polyglot content in separate files', () => {
    const extras = fs.readFileSync('languages/python/lesson/lessons/extras.md', 'utf8');
    const poly = fs.readFileSync('languages/python/lesson/tutorial-polyglot.md', 'utf8');
    expect(extras).toMatch(/NumPy/);
    expect(extras).not.toMatch(/Backend Edition/);
    expect(poly.length).toBeGreaterThan(1000);
  });
});

describe('Chapter 1 challenges', () => {
  it('are all playable again', () => {
    ['python-c1-vars', 'python-c1-math', 'python-c1-string-methods', 'python-c1-functions', 'python-c1-project']
      .forEach(id => expect(DISABLED_CHALLENGES.has ? DISABLED_CHALLENGES.has(id) : DISABLED_CHALLENGES.includes(id)).toBe(false));
  });
});

describe('Python step visualiser', () => {
  it('builds a page with code, steps and friendly error help', () => {
    const html = pyVizDoc('x = 1\nprint(y)', {
      steps: [{ line: 1, ev: 'line', stack: [{ name: 'main program', vars: [] }], olen: 0 }],
      output: '',
      error: { type: 'NameError', msg: "name 'y' is not defined", line: 2 }
    });
    expect(html).toMatch(/^<!DOCTYPE html>/i);
    expect(html).toContain('NameError');
    expect(pyVizPlaceholderDoc()).toContain('Run');
  });
});

import { chapterOf, questionLine } from '../js/render/exercise.js';
describe('Exercise cards', () => {
  it('finds the chapter and keeps the question to one sentence', () => {
    expect(chapterOf({ id: 'python-c12-project' })).toBe(12);
    expect(chapterOf({ id: 'python-kc-c3' })).toBe(3);
    expect(chapterOf({ id: 'js-cw-01' })).toBe(null);
    expect(questionLine({ prompt: 'Write `greet(name)` that returns "Hello, {name}! Welcome." using an f-string. More text here.' }))
      .toBe('Write greet(name) that returns "Hello, {name}! Welcome." using an f-string.');
  });
});
