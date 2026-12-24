// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { RUBY_EXERCISES } from '../js/data/rubyExercises.js';
import { WRONG } from './ruby-track.mistakes.js';
import { explainSyntax, helpFor, isSyntaxError } from '../js/engine/ruby/explain.js';
import { rubyResultDoc } from '../js/engine/ruby/preview.js';
import { RUBY_VERSION, RUNTIME, PACKAGES, GEMS } from '../js/engine/ruby/version.js';
import { grader, tryLines } from '../js/engine/ruby/core.js';
import { highlightRuby } from '../js/utils/rubyHighlight.js';

const md = fs.readFileSync('languages/ruby/lesson/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const chapters = md.split(/^## Chapter /m).slice(1);

// scripts/check_ruby.mjs (its own CI job) runs every solution, starter, mistake and lesson example with the real Ruby.
describe('Ruby track', () => {
  it('links every exercise once, from its own chapter, in order', () => {
    expect([...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1])).toEqual(RUBY_EXERCISES.map(c => c.title));
    for (const c of RUBY_EXERCISES) expect(chapters[/c(\d+)-/.exec(c.id)[1] - 1], c.id).toContain('Challenge: ' + c.title + '**');
    expect(new Set(RUBY_EXERCISES.map(c => c.id)).size).toBe(RUBY_EXERCISES.length);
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
    const withMistakes = new Set(WRONG.map(w => 'ruby-' + w[0]));
    for (const c of RUBY_EXERCISES) {
      if (c.assessment) expect(c.hints).toEqual([]); else expect(c.hints.length, c.id).toBeGreaterThan(1);
      expect(c.explanation && c.whyMatters, c.id).toBeTruthy();
      if (c.type === 'ruby-code') {
        expect(withMistakes.has(c.id), c.id).toBe(true);
        expect(c.starterCode + c.solutionCode, c.id).not.toMatch(/\t/); // Ruby is written with 2 spaces
      }
      if (c.type === 'spot') expect(c.code[c.answerLine], c.id).toBeTruthy();
    }
  });
});

describe('Ruby engine', () => {
  it('uses the same versions everywhere', () => {
    const workflow = fs.readFileSync('.github/workflows/ci.yml', 'utf8');
    expect(workflow).toContain(`ruby-version: '${RUBY_VERSION}.`);
    expect(workflow).toContain(`sinatra:${GEMS.sinatra} rack:${GEMS.rack} `);
    expect(PACKAGES).toHaveProperty(`@ruby/${RUBY_VERSION}-wasm-wasi`);
    expect(RUNTIME.startsWith(RUBY_VERSION + '.')).toBe(true);
  });

  it('reads the requests and the arguments of an example', async () => {
    expect(tryLines('# try: POST /a {"b": 1} with X-Key: 5 and Y: 6\n# try: GET /')).toEqual([{ method: 'POST', url: '/a', body: '{"b": 1}', headers: { 'X-Key': '5', Y: '6' } }, { method: 'GET', url: '/', headers: {} }]);
    const jobs = [];
    const { run } = grader(async (source, job) => { jobs.push(job); return { out: '', code: 0 }; });
    await run('# args: a.csv 5\np ARGV');
    await run('p 1');
    expect(jobs.map(j => j.args)).toEqual([['a.csv', '5'], undefined]);
  });

  it('explains errors in simple words', () => {
    const message = 'main.rb:2: syntax errors found (SyntaxError)\n  1 | def a\n> 2 |   puts 1\n    |         ^ unexpected end-of-input; expected an `end`';
    expect(isSyntaxError(message)).toBe(true);
    expect(explainSyntax(message)).toMatchObject({ line: 2 });
    expect(explainSyntax(message).help).toContain('<code>end</code> is missing');
    expect(isSyntaxError('main.rb:2: undefined method')).toBe(false);
    expect(helpFor("undefined method 'name' for nil (NoMethodError)")).toContain('nil');
    expect(helpFor('something else')).toBe('');
  });

  it('shows results without running anything that stands in them', () => {
    expect(rubyResultDoc({ out: '<img src=x>', err: '', code: 0 })).not.toContain('<img');
    expect(rubyResultDoc({ out: '', err: '', code: 1, tests: [{ name: 'T#a', ok: true }, { name: 'T#b', ok: false, error: 'Expected: <1>' }] })).toContain('Passed: 1, failed: 1');
  });

  it('colours Ruby and changes no character of it', () => {
    const escape = s => s.replace(/</g, '&lt;');
    expect(highlightRuby('puts "#{1}" # <b>', escape)).toBe('<span class="hl-python-builtin">puts</span> <span class="hl-string">"#{1}"</span> <span class="hl-comment"># &lt;b></span>');
    expect(highlightRuby('a / b / c', escape)).toBe('a / b / c');
    expect(highlightRuby('x.class; end', escape)).toBe('x.class; <span class="hl-keyword">end</span>');
    for (const [, code] of md.matchAll(/^```ruby.*\n([\s\S]*?)^```/gm)) expect(highlightRuby(code, s => s).replace(/<span class="hl-[\w-]+">|<\/span>/g, '')).toBe(code);
  });
});
