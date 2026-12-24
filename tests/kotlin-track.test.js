// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { KOTLIN_EXERCISES } from '../js/data/kotlinExercises.js';
import { WRONG } from './kotlin-track.mistakes.js';
import { explainKotlin, helpFor } from '../js/engine/kotlin/explain.js';
import { kotlinResultDoc } from '../js/engine/kotlin/preview.js';
import { KOTLIN_VERSION, RUNTIME } from '../js/engine/kotlin/version.js';
import { fixed } from '../js/engine/kotlin/core.js';
import { testNames, wholeFile } from '../js/engine/kotlin/harness.js';
import { highlightKotlin } from '../js/utils/kotlinHighlight.js';

const md = fs.readFileSync('languages/kotlin/lesson/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const chapters = md.split(/^## Chapter /m).slice(1);

// scripts/check_kotlin.mjs (its own CI job) runs every solution, starter, mistake and lesson example with the real Kotlin.
describe('Kotlin track', () => {
  it('links every exercise once, from its own chapter, in order', () => {
    expect([...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1])).toEqual(KOTLIN_EXERCISES.map(c => c.title));
    for (const c of KOTLIN_EXERCISES) expect(chapters[/c(\d+)-/.exec(c.id)[1] - 1], c.id).toContain('Challenge: ' + c.title + '**');
    expect(new Set(KOTLIN_EXERCISES.map(c => c.id)).size).toBe(KOTLIN_EXERCISES.length);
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
    const withMistakes = new Set(WRONG.map(w => 'kotlin-' + w[0]));
    for (const c of KOTLIN_EXERCISES) {
      if (c.assessment) expect(c.hints).toEqual([]); else expect(c.hints.length, c.id).toBeGreaterThan(1);
      expect(c.explanation && c.whyMatters, c.id).toBeTruthy();
      if (c.type === 'kotlin-code') {
        expect(withMistakes.has(c.id), c.id).toBe(true);
        expect(c.starterCode + c.solutionCode, c.id).not.toMatch(/\t/); // Kotlin is written with 4 spaces
      }
      if (c.type === 'spot') expect(c.code[c.answerLine], c.id).toBeTruthy();
    }
  });
});

describe('Kotlin engine', () => {
  it('compares with the same version that the page has', () => {
    const workflow = fs.readFileSync('.github/workflows/ci.yml', 'utf8');
    expect(workflow).toContain(`kotlin-compiler-${KOTLIN_VERSION}.0.zip`);
    expect(RUNTIME.startsWith(KOTLIN_VERSION + '.')).toBe(true);
  });

  it('keeps the lines of the learner where they are', () => {
    const { file, adds } = wholeFile('import kotlinx.coroutines.*\n\nfun main() = runBlocking {\n    delay(5)\n}');
    expect(file.split('\n')[3]).toBe('    delay(5)');
    expect(adds[4]).toBeUndefined();
    const short = wholeFile('val a = 1\nprintln(a)');
    expect(short.file.split('\n')[0].slice(short.adds[1] || 0)).toBe('val a = 1');
    expect(short.file.split('\n')[1]).toBe('println(a)');
  });

  it('adds format only where it is called, also inside of a text', () => {
    const has = code => /fun String\.format/.test(wholeFile(code).file);
    expect(has('println("${"%.1f".format(2.0)} min")')).toBe(true);
    expect(has('println("no .format(x) here") // .format(1)')).toBe(false);
  });

  it('finds the tests, and no tests in comments and texts', () => {
    const code = 'import kotlin.test.*\n// @Test fun no() {}\nclass A {\n    @BeforeTest\n    fun before() {}\n\n    @Test\n    fun `two words`() {}\n}\n\n@Test\nfun alone() {}\nval s = "@Test fun no() {}"\n';
    expect(testNames(code).map(t => [t.type, t.name, t.before])).toEqual([['A', 'two words', ['before()']], ['', 'alone', []]]);
  });

  it('rounds like Java', () => {
    expect([fixed(2.345, 2), fixed(0.5, 0), fixed(-1.005, 2), fixed(1e21, 1), fixed(0.00001, 3), fixed(9.999, 2)]).toEqual(['2.35', '1', '-1.01', '1000000000000000000000.0', '0.000', '10.00']);
  });

  it('explains errors in simple words', () => {
    const error = { own: true, line: 3, message: "Only safe (?.) or non-null asserted (!!.) calls are allowed on a nullable receiver of type 'String?'.", text: 'main.kt:3:5: error' };
    expect(explainKotlin([error, error])).toMatchObject({ line: 3, more: 1 });
    expect(explainKotlin([error]).help).toContain('<code>?.</code>');
    expect(explainKotlin([{ own: false, line: 90, message: "Unresolved reference 'fee'.", text: '' }]).help).toContain('<code>fee</code>');
    expect(helpFor('NumberFormatException: x')).toContain('toIntOrNull');
    expect(helpFor('something else')).toBe('');
  });

  it('shows results without running anything that stands in them', () => {
    expect(kotlinResultDoc({ out: '<img src=x>', err: '', code: 0 })).not.toContain('<img');
    expect(kotlinResultDoc({ out: '', err: '', code: 0, tests: [{ name: 'a', ok: true }, { name: 'b', ok: false, error: 'Expected <1>' }] })).toContain('Passed: 1, failed: 1');
  });

  it('colours Kotlin and changes no character of it', () => {
    const escape = s => s.replace(/</g, '&lt;');
    expect(highlightKotlin('val a = "${x("b")}" // <b>', escape)).toBe('<span class="hl-keyword">val</span> a = <span class="hl-string">"${x("b")}"</span> <span class="hl-comment">// &lt;b></span>');
    for (const [, code] of md.matchAll(/^```kotlin.*\n([\s\S]*?)^```/gm)) expect(highlightKotlin(code, s => s).replace(/<span class="hl-[\w-]+">|<\/span>/g, '')).toBe(code);
  });
});
