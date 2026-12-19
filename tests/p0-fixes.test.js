import { describe, it, expect } from 'vitest';
import { extractPythonFuncName, isPythonChallenge, makeCodeRunnerHtml } from '../js/engine/executor.js';
import { isPlayableChallenge, DISABLED_CHALLENGES } from '../js/data/challengeHealth.js';
import { TRACKS, LANGUAGES, COMING_SOON } from '../js/data/constants.js';

describe('Python grading helpers', () => {
  it('uses the last top-level def or a class constructor as the entry point', () => {
    expect(extractPythonFuncName('def greet(name: str) -> str:')).toBe('greet');
    expect(extractPythonFuncName('import asyncio\n\nasync def one(x): ...\nasync def run_all(xs): ...')).toBe('run_all');
    expect(extractPythonFuncName('class Book:')).toBe('Book');
    expect(extractPythonFuncName('class Book:\n    def is_long(self): ...'.replace(/\n/g, '\n'))).toBe('Book');
    expect(extractPythonFuncName('class Book:\n    def is_long(self): ...\ndef build_book(): ...'.replace(/\n/g, '\n'))).toBe('build_book');
    expect(extractPythonFuncName('import math')).toBe('solution');
  });

  it('detects Python challenges by signature or track', () => {
    expect(isPythonChallenge({ track: 'python-pt1', functionSignature: 'def f(x):' })).toBe(true);
    expect(isPythonChallenge({ track: 'polyglot', functionSignature: 'async def f(x):' })).toBe(true);
    expect(isPythonChallenge({ track: 'python-pt4', functionSignature: 'function createAuthHeader(token)' })).toBe(false);
    expect(isPythonChallenge({ track: 'jscore', functionSignature: 'function f(x)' })).toBe(false);
  });
});

describe('JS runner', () => {
  it('posts with "*" (a sandboxed iframe has an opaque origin) and loads code with a global eval', () => {
    const html = makeCodeRunnerHtml();
    expect(html).not.toContain('window.origin');
    expect(html).toContain("'*'");
    // runner script must be valid JS
    const js = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('<\/script>'));
    expect(() => new Function(js)).not.toThrow();
  });
});

describe('challenge health', () => {
  it('hides code challenges without tests and disabled ones', () => {
    expect(isPlayableChallenge({ id: 'java-01', type: 'code', tests: [] })).toBe(false);
    expect(isPlayableChallenge({ id: 'x', type: 'mcq' })).toBe(true);
    const anyDisabled = [...DISABLED_CHALLENGES][0];
    expect(isPlayableChallenge({ id: anyDisabled, type: 'code', testCases: [{}] })).toBe(false);
  });
});

describe('unlock chain', () => {
  it('never nests alternative deps two levels deep (that made foundation-exam impossible to unlock)', () => {
    TRACKS.forEach(t => t.deps.forEach(d => {
      if (Array.isArray(d)) d.forEach(x => expect(typeof x).toBe('string'));
    }));
  });

  it('hides placeholder languages', () => {
    COMING_SOON.forEach(id => {
      expect(LANGUAGES.some(l => l.id === id)).toBe(false);
      expect(TRACKS.some(t => t.id === id)).toBe(false);
    });
  });

  it('lets a data-science learner start Python without the web frontend', () => {
    expect(TRACKS.find(t => t.id === 'python-foundation').deps).toEqual([]);
  });
});
