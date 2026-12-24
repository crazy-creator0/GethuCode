// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { CSHARP_EXERCISES } from '../js/data/csharpExercises.js';
import { WRONG } from './csharp-track.mistakes.js';
import { explainCsharp } from '../js/engine/csharp/explain.js';
import { checksFile, hasTests, isWeb, needsLibraries, tryLines, usingsFile } from '../js/engine/csharp/harness.js';
import { csharpResultDoc } from '../js/engine/csharp/preview.js';
import { DOTNET_VERSION, RUNTIME } from '../js/engine/csharp/version.js';
import { highlightCsharp } from '../js/utils/csharpHighlight.js';

const md = fs.readFileSync('languages/csharp/lesson/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const chapters = md.split(/^## Chapter /m).slice(1);

// scripts/check_csharp.mjs (its own CI job) runs every solution, starter, mistake and lesson example with the real compiler.
describe('C# track', () => {
  it('links every exercise once, from its own chapter, in order', () => {
    expect([...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1])).toEqual(CSHARP_EXERCISES.map(c => c.title));
    for (const c of CSHARP_EXERCISES) expect(chapters[/c(\d+)-/.exec(c.id)[1] - 1], c.id).toContain('Challenge: ' + c.title + '**');
    expect(new Set(CSHARP_EXERCISES.map(c => c.id)).size).toBe(CSHARP_EXERCISES.length);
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
    const withMistakes = new Set(WRONG.map(w => 'csharp-' + w[0]));
    for (const c of CSHARP_EXERCISES) {
      if (c.assessment) expect(c.hints).toEqual([]); else expect(c.hints.length, c.id).toBeGreaterThan(1);
      expect(c.explanation && c.whyMatters, c.id).toBeTruthy();
      if (c.type === 'csharp-code') {
        expect(withMistakes.has(c.id), c.id).toBe(true);
        expect(c.starterCode, c.id).not.toMatch(/\t/); // C# is written with 4 spaces
      }
      if (c.type === 'spot') expect(c.code[c.answerLine], c.id).toBeTruthy();
    }
  });
});

describe('C# engine', () => {
  it('uses the same version of .NET everywhere', () => {
    const workflow = fs.readFileSync('.github/workflows/ci.yml', 'utf8');
    const patch = DOTNET_VERSION.split('.')[2];
    expect(new Set([...workflow.matchAll(/dotnet-version: '([\d.]+)'/g)].map(m => m[1]))).toEqual(new Set(['10.0.1' + patch])); // SDK 10.0.116 brings the runtime 10.0.16
    expect(RUNTIME.startsWith(DOTNET_VERSION + '.')).toBe(true);
    expect(fs.readFileSync('scripts/csharp/web/pagehelpers.csproj', 'utf8')).toContain(`InMemory" Version="${DOTNET_VERSION}"`);
  });

  it('sees which libraries a program needs, but not in its texts', () => {
    expect(isWeb('var app = WebApplication.CreateBuilder(args).Build();')).toBe(true);
    expect(isWeb('Console.WriteLine("WebApplication"); // WebApplication')).toBe(false);
    expect(hasTests('[Fact] public void A() {}')).toBe(true);
    expect(needsLibraries('using Microsoft.EntityFrameworkCore;')).toBe(true);
    expect(needsLibraries('Console.WriteLine(1);')).toBe(false);
    expect(usingsFile('Console.WriteLine(1);').text).not.toContain('AspNetCore');
    expect(usingsFile('[Fact]').text).toContain('global using Xunit;');
  });

  it('writes the file with the checks and reads the requests of an example', () => {
    const file = checksFile([[{ run: 'A.B(1)' }, 0], [{ body: 'return 5;' }, 2]], 'class Extra;');
    expect(file).toContain('case 0: return Show(A.B(1));');
    expect(file).toContain('case 2: return Show(await Check2());');
    expect(file).toContain('class Extra;');
    expect(tryLines('// try: POST /a {"b": 1} with X-Key: 5 and Y: 6\n// try: GET /')).toEqual([{ method: 'POST', url: '/a', body: '{"b": 1}', headers: { 'X-Key': '5', Y: '6' } }, { method: 'GET', url: '/', headers: {} }]);
  });

  it('explains the first error of the learner, and a missing name of the checks', () => {
    const own = { file: 'Program.cs', line: 4, column: 2, id: 'CS0029', text: 'Cannot implicitly convert type' };
    expect(explainCsharp([{ file: 'zz_checks.cs', line: 9, id: 'CS0103', text: "The name 'A' does not exist" }, own])).toMatchObject({ line: 4, text: 'CS0029: Cannot implicitly convert type', more: 0 });
    expect(explainCsharp([{ file: 'zz_checks.cs', line: 9, id: 'CS0103', text: "The name 'A' does not exist" }])).toMatchObject({ line: 0, title: 'Something is missing' });
    expect(explainCsharp([{ ...own, text: '<b>', id: 'CS9999' }]).help).toBe('');
  });

  it('shows results without running anything that stands in them', () => {
    expect(csharpResultDoc({ out: '<img src=x>', err: '', code: 0 })).not.toContain('<img');
    expect(csharpResultDoc({ out: '', err: '', code: 1, tests: [{ name: 'T.A', ok: true }, { name: 'T.B', ok: false, error: 'Expected: <1>' }] })).toContain('Passed: 1, failed: 1');
    const escape = s => s.replace(/</g, '&lt;');
    expect(highlightCsharp('var x = $"if {1}"; // <b>', escape)).toBe('<span class="hl-python-builtin">var</span> x = <span class="hl-string">$"if {1}"</span>; <span class="hl-comment">// &lt;b></span>');
    expect(highlightCsharp('@"a\\" + 1', escape)).toBe('<span class="hl-string">@"a\\"</span> + <span class="hl-number">1</span>');
  });
});
