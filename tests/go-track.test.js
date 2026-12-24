// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { GO_EXERCISES } from '../js/data/goExercises.js';
import { WRONG } from './go-track.mistakes.js';
import { cleanTrace, importsOf, readErrors } from '../js/engine/go/core.js';
import { explainGo } from '../js/engine/go/explain.js';
import { checksFile, testMainFile, tryLines, wholeFile } from '../js/engine/go/harness.js';
import { GO_VERSION } from '../js/engine/go/version.js';
import { memfs } from '../js/engine/go/memfs.js';
import { goResultDoc } from '../js/engine/go/preview.js';
import { highlightGo } from '../js/utils/goHighlight.js';

const md = fs.readFileSync('languages/go/lesson/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const chapters = md.split(/^## Chapter /m).slice(1);

// scripts/check_go.mjs (its own CI job) runs every solution, starter, mistake and lesson example with real Go.
describe('Go track', () => {
  it('links every exercise once, from its own chapter, in order', () => {
    expect([...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1])).toEqual(GO_EXERCISES.map(c => c.title));
    for (const c of GO_EXERCISES) expect(chapters[/c(\d+)-/.exec(c.id)[1] - 1], c.id).toContain('Challenge: ' + c.title + '**');
    expect(new Set(GO_EXERCISES.map(c => c.id)).size).toBe(GO_EXERCISES.length);
  });

  it('has one story, a lab plan and no empty table cells in each chapter', () => {
    expect(chapters).toHaveLength(12);
    chapters.forEach((ch, i) => {
      expect(ch.match(/> \[!story\]/g), 'story ' + (i + 1)).toHaveLength(1);
      const labs = [...ch.matchAll(/^### Lab ([\d.]+) — (.+)$/gm)].map(m => `| ${m[2]} | ${m[1]} |`);
      expect(labs.length).toBeGreaterThan(2);
      labs.forEach(row => expect(ch).toContain(row));
      expect(ch.replace(/```[\s\S]*?```/g, '')).not.toMatch(/^\|.*\|[ \t]*\|/m);
    });
  });

  it('gives hints and an explanation, except in the final check, and mistakes that the checks must find', () => {
    const withMistakes = new Set(WRONG.map(w => 'go-' + w[0]));
    for (const c of GO_EXERCISES) {
      if (c.assessment) expect(c.hints).toEqual([]); else expect(c.hints.length, c.id).toBeGreaterThan(1);
      expect(c.explanation && c.whyMatters, c.id).toBeTruthy();
      if (c.type === 'go-code') {
        expect(withMistakes.has(c.id), c.id).toBe(true);
        expect(c.starterCode, c.id).toMatch(/^package main\n/);
        expect(c.starterCode, c.id).not.toMatch(/^ {2,}/m); // Go is written with tabs
      }
      if (c.type === 'spot') expect(c.code[c.answerLine], c.id).toBeTruthy();
    }
  });
});

describe('Go engine', () => {
  it('uses the same version of Go everywhere', () => {
    const workflow = fs.readFileSync('.github/workflows/ci.yml', 'utf8');
    expect(new Set([...workflow.matchAll(/go-version: '([\d.]+)'/g)].map(m => m[1]))).toEqual(new Set([GO_VERSION]));
  });

  it('finds the imports of a file, not the words in its texts', () => {
    expect(importsOf('package main\n\nimport "fmt"\nimport (\n\t"os"\n\tstr "strings"\n)\n// import "x"\nvar a = `\nimport "y"\n`')).toEqual(['fmt', 'os', 'strings']);
  });

  it('completes a short example and keeps its line numbers', () => {
    expect(wholeFile('fmt.Println("os.Exit")')).toBe('package main\n\nimport (\n\t"fmt"\n)\nfunc main() {\n//line /work/main.go:1\nfmt.Println("os.Exit")\n}\n');
    expect(wholeFile('func main() {}')).not.toContain('import');
    expect(wholeFile('rand.Read(b)')).toContain('"crypto/rand"');
    expect(wholeFile('rand.IntN(5)')).toContain('"math/rand/v2"');
    expect(wholeFile('package main')).toBe('package main');
  });

  it('reads compile errors and explains the first real one', () => {
    const errors = readErrors('/work/main.go:3:2: "os" imported and not used\n/work/main.go:7:9: cannot use x (variable of type int) as string value in return statement\n/work/main.go:9:1: missing return\n');
    expect(errors[1]).toEqual({ file: 'main.go', line: 7, column: 9, text: 'cannot use x (variable of type int) as string value in return statement' });
    expect(explainGo(errors)).toMatchObject({ line: 7, more: 2 });
    expect(explainGo(readErrors('/work/zz_check.go:32:15: undefined: Total'))).toMatchObject({ line: 0, title: 'Something is missing' });
    expect(explainGo([{ file: 'main.go', line: 1, text: 'undefined: <b>' }]).help).not.toContain('<b>');
  });

  it('shortens a stack trace to the lines of the learner', () => {
    expect(cleanTrace('panic: x\n\ngoroutine 1 [running]:\nruntime.boom()\n\t/go/src/runtime/panic.go:9 +0x1\nmain.a(0x1, {0x2, 0x3})\n\t/work/main.go:4 +0x5\nmain.main()\n\t/work/main.go:8 +0x7\nexit status 2\n'))
      .toBe('panic: x\n\ngoroutine 1 [running]:\nmain.a(...)\n\tmain.go:4\nmain.main()\n\tmain.go:8');
    const deep = 'panic: nil\n\ngoroutine 1 [running]:\n' + 'main.f(0x1)\n\t/work/main.go:2 +0x5\n'.repeat(80);
    expect(cleanTrace(deep)).toContain('fatal error: stack overflow');
  });

  it('writes the files around the code of the learner', () => {
    const check = checksFile('func Two() int { return 2 }', [[{ run: 'Two()' }, 0], [{ body: 'return strings.ToUpper("a")' }, 1]]);
    expect(check).toContain('func main() {}');
    expect(check).toContain('\t"strings"\n');
    expect(testMainFile('func TestA(t *testing.T) {}\nfunc Testing(t *testing.T) {}\nfunc helper() {}')).toContain('{"TestA", TestA}}');
    expect(testMainFile('func a() {}')).toBe('');
    expect(tryLines('// try: POST /a {"b": 1} with X-Key: 5\n// try: GET /')).toEqual([{ method: 'POST', url: '/a', body: '{"b": 1}', headers: { 'X-Key': '5' } }, { method: 'GET', url: '/', headers: {} }]);
  });

  it('keeps files in memory like a disk', () => {
    const { fs: disk, read } = memfs(new Map([['/work/a.txt', new TextEncoder().encode('hello')]]), { cwd: '/work' });
    const ask = (name, ...args) => { let answer; disk[name](...args, (e, v) => { answer = e ? e.code : v; }); return answer; };
    const fd = ask('open', 'a.txt', 1 | 1024, 0);
    ask('write', fd, new TextEncoder().encode('xx!'), 2, 1, null);
    expect(new TextDecoder().decode(read('/work/a.txt'))).toBe('hello!');
    expect(ask('open', 'b.txt', 0, 0)).toBe('ENOENT');
    expect(ask('mkdir', 'd', 0)).toBeUndefined();
    ask('open', 'd/c.txt', 1 | 64, 0);
    expect(ask('readdir', '/work')).toEqual(['a.txt', 'd']);
    expect(ask('rmdir', 'd')).toBe('ENOTEMPTY');
    ask('rename', 'd', 'e');
    expect(ask('stat', 'e/c.txt').size).toBe(0);
    expect(ask('unlink', 'd/c.txt')).toBe('ENOENT');
  });

  it('shows results without running anything that stands in them', () => {
    expect(goResultDoc({ out: '<img src=x>', err: '', code: 0 })).not.toContain('<img');
    expect(goResultDoc({ out: '', err: '', code: 0 })).toContain('Nothing was printed');
    expect(goResultDoc({ out: '', err: '', code: 0, answers: [{ request: { method: 'GET', url: '/' }, status: 404, headers: { 'Content-Type': 'text/plain' }, out: '<b>' }] })).toContain('&lt;b&gt;');
    expect(highlightGo('x := "func" // <b>', s => s.replace(/</g, '&lt;'))).toBe('x := <span class="hl-string">"func"</span> <span class="hl-comment">// &lt;b></span>');
  });
});
