import { describe, it, expect } from 'vitest';
import { extractFuncName, makeCodeRunnerHtml, makeCSSRunnerHtml, executeChallenge, MAX_CODE_LENGTH } from '../js/engine/executor.js';

describe('extractFuncName()', () => {
  it('extracts function name from signature', () => {
    expect(extractFuncName('function reverseStr(s)')).toBe('reverseStr');
  });

  it('returns "solution" as default when no match', () => {
    expect(extractFuncName('not a function')).toBe('solution');
  });
});

describe('makeCodeRunnerHtml()', () => {
  it('generates runner HTML with deepEq and ready signal', () => {
    const html = makeCodeRunnerHtml();
    expect(html).toContain('__deepEq');
    expect(html).toContain('runCode');
    expect(html).toContain('postMessage');
    expect(html).toContain('<!DOCTYPE html>');
  });

  it('includes timeout and event handling', () => {
    const html = makeCodeRunnerHtml();
    expect(html).toContain('timed out');
    expect(html).toContain('addEventListener');
  });
});

describe('MAX_CODE_LENGTH', () => {
  it('is a positive number', () => {
    expect(MAX_CODE_LENGTH).toBeGreaterThan(0);
  });
});

describe('executeChallenge()', () => {
  it('rejects code exceeding MAX_CODE_LENGTH', async () => {
    const largeCode = 'x'.repeat(MAX_CODE_LENGTH + 1);
    const challenge = { testCases: [{}], type: 'code' };
    const result = await executeChallenge(challenge, largeCode);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('exceeds maximum length');
  });

  it('returns empty result when no test cases', async () => {
    const result = await executeChallenge({ testCases: [] }, 'code');
    expect(result.ok).toBe(false);
    expect(result.results).toEqual([]);
  });
});
