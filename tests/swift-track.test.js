// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { SWIFT_EXERCISES } from '../js/data/swiftExercises.js';
import { WRONG } from './swift-track.mistakes.js';
import { explainSwift, helpFor } from '../js/engine/swift/explain.js';
import { swiftResultDoc } from '../js/engine/swift/preview.js';
import { SWIFT_VERSION, RUNTIME } from '../js/engine/swift/version.js';
import { testNames } from '../js/engine/swift/harness.js';
import { highlightSwift } from '../js/utils/swiftHighlight.js';

const md = fs.readFileSync('languages/swift/lesson/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const chapters = md.split(/^## Chapter /m).slice(1);

// scripts/check_swift.mjs (its own CI job) runs every solution, starter, mistake and lesson example with the real Swift.
describe('Swift track', () => {
  it('links every exercise once, from its own chapter, in order', () => {
    expect([...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1])).toEqual(SWIFT_EXERCISES.map(c => c.title));
    for (const c of SWIFT_EXERCISES) expect(chapters[/c(\d+)-/.exec(c.id)[1] - 1], c.id).toContain('Challenge: ' + c.title + '**');
    expect(new Set(SWIFT_EXERCISES.map(c => c.id)).size).toBe(SWIFT_EXERCISES.length);
  });

  it('has one story, a lab plan and no empty table cells in each chapter', () => {
    expect(chapters).toHaveLength(12);
    chapters.forEach((ch, i) => {
      expect(ch.match(/> \[!story\]/g), 'story ' + (i + 1)).toHaveLength(1);
      const labs = [...ch.matchAll(/^### Lab ([\d.]+) — (.+)$/gm)].map(m => `| ${m[2]} | ${m[1]} |`);
      expect(labs.length).toBeGreaterThan(2);
      labs.forEach(row => expect(ch).toContain(row));
      // An empty first cell of a head line is fine, an empty cell anywhere else is a mistake.
      expect(ch.replace(/```[\s\S]*?```/g, '')).not.toMatch(/^\|.*\S.*\|[ \t]*\|/m);
    });
  });

  it('gives hints and an explanation, except in the final check, and mistakes that the checks must find', () => {
    const withMistakes = new Set(WRONG.map(w => 'swift-' + w[0]));
    for (const c of SWIFT_EXERCISES) {
      if (c.assessment) expect(c.hints).toEqual([]); else expect(c.hints.length, c.id).toBeGreaterThan(1);
      expect(c.explanation && c.whyMatters, c.id).toBeTruthy();
      if (c.type === 'swift-code') {
        expect(withMistakes.has(c.id), c.id).toBe(true);
        expect(c.starterCode + c.solutionCode, c.id).not.toMatch(/\t/); // Swift is written with 4 spaces
      }
      if (c.type === 'spot') expect(c.code[c.answerLine], c.id).toBeTruthy();
    }
  });
});

describe('Swift engine', () => {
  it('compares with the same version that the page has', () => {
    expect(fs.readFileSync('.github/workflows/ci.yml', 'utf8')).toContain(`container: swift:${SWIFT_VERSION}-`);
    expect(RUNTIME.startsWith(SWIFT_VERSION + '.')).toBe(true);
  });

  it('finds the tests, and no tests in comments and texts', () => {
    const code = 'import Testing\n// @Test func no() {}\n@Test func alone() {}\nlet s = "@Test func no() {}"\n';
    expect(testNames(code)).toHaveLength(1);
  });

  it('explains errors in simple words', () => {
    const error = { own: true, line: 3, message: "value of optional type 'Int?' must be unwrapped to a value of type 'Int'", text: 'main.swift:3:5: error' };
    expect(explainSwift([error, error])).toMatchObject({ line: 3, more: 1 });
    expect(explainSwift([error]).help).toContain('<code>if let</code>');
    expect(explainSwift([{ own: false, line: 90, message: "cannot find 'fee' in scope", text: '' }]).help).toContain('<code>fee</code>');
    expect(helpFor('Fatal error: Index out of range')).toContain('count - 1');
    expect(helpFor('something else')).toBe('');
  });

  it('shows results without running anything that stands in them', () => {
    expect(swiftResultDoc({ out: '<img src=x>', err: '', code: 0 })).not.toContain('<img');
    expect(swiftResultDoc({ out: '', err: '', code: 0, tests: [{ name: 'a', ok: true }, { name: 'b', ok: false, error: 'Expected <1>' }] })).toContain('Passed: 1, failed: 1');
  });

  it('colours Swift and changes no character of it', () => {
    const escape = s => s.replace(/</g, '&lt;');
    expect(highlightSwift('let a = "\\(x("b"))" // <b>', escape)).toBe('<span class="hl-keyword">let</span> a = <span class="hl-string">"\\(x("b"))"</span> <span class="hl-comment">// &lt;b></span>');
    for (const [, code] of md.matchAll(/^```swift.*\n([\s\S]*?)^```/gm)) expect(highlightSwift(code, s => s).replace(/<span class="hl-[\w-]+">|<\/span>/g, '')).toBe(code);
  });
});
