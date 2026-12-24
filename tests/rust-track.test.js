// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { RUST_EXERCISES } from '../js/data/rustExercises.js';
import { WRONG } from './rust-track.mistakes.js';
import { explainRust } from '../js/engine/rust/explain.js';
import { rustResultDoc } from '../js/engine/rust/preview.js';
import { RUST_VERSION, RUNTIME } from '../js/engine/rust/version.js';
import { highlightRust } from '../js/utils/rustHighlight.js';

const md = fs.readFileSync('languages/rust/lesson/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const chapters = md.split(/^## Chapter /m).slice(1);

// scripts/check_rust.mjs (its own CI job) runs every solution, starter, mistake and lesson example with the real Rust.
describe('Rust track', () => {
  it('links every exercise once, from its own chapter, in order', () => {
    expect([...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1])).toEqual(RUST_EXERCISES.map(c => c.title));
    for (const c of RUST_EXERCISES) expect(chapters[/c(\d+)-/.exec(c.id)[1] - 1], c.id).toContain('Challenge: ' + c.title + '**');
    expect(new Set(RUST_EXERCISES.map(c => c.id)).size).toBe(RUST_EXERCISES.length);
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
    const withMistakes = new Set(WRONG.map(w => 'rust-' + w[0]));
    for (const c of RUST_EXERCISES) {
      if (c.assessment) expect(c.hints).toEqual([]); else expect(c.hints.length, c.id).toBeGreaterThan(1);
      expect(c.explanation && c.whyMatters, c.id).toBeTruthy();
      if (c.type === 'rust-code') {
        expect(withMistakes.has(c.id), c.id).toBe(true);
        expect(c.starterCode + c.solutionCode, c.id).not.toMatch(/\t/); // Rust is written with 4 spaces
      }
      if (c.type === 'spot') expect(c.code[c.answerLine], c.id).toBeTruthy();
    }
  });
});

describe('Rust engine', () => {
  it('names the folder after the version of the compiler', () => {
    expect(RUNTIME.startsWith(RUST_VERSION + '.')).toBe(true);
  });

  it('explains errors in simple words', () => {
    const error = { own: true, line: 4, code: 'E0382', message: 'borrow of moved value: `hook`', text: 'error[E0382]: borrow of moved value' };
    expect(explainRust([error, error])).toMatchObject({ line: 4, more: 1 });
    expect(explainRust([error]).help).toContain('<code>&amp;</code>');
    expect(explainRust([{ own: false, line: 90, message: 'cannot find function `fee` in this scope', text: '' }]).help).toContain('<code>fee</code>');
  });

  it('shows results without running anything that stands in them', () => {
    expect(rustResultDoc({ out: '<img src=x>', err: '', code: 0 })).not.toContain('<img');
    expect(rustResultDoc({ out: '', err: '', code: 0, tests: [{ name: 'a', ok: true }, { name: 'b', ok: false, error: 'left: 1' }] })).toContain('Passed: 1, failed: 1');
  });

  it('colours Rust and changes no character of it', () => {
    const escape = s => s.replace(/</g, '&lt;');
    expect(highlightRust("let c = 'x'; // <b>", escape)).toBe('<span class="hl-keyword">let</span> c = <span class="hl-string">\'x\'</span>; <span class="hl-comment">// &lt;b></span>');
    expect(highlightRust("&'a str", escape)).toBe('&<span class="hl-python-builtin">\'a</span> <span class="hl-python-builtin">str</span>');
    for (const [, code] of md.matchAll(/^```rust.*\n([\s\S]*?)^```/gm)) expect(highlightRust(code, s => s).replace(/<span class="hl-[\w-]+">|<\/span>/g, '')).toBe(code);
  });
});
