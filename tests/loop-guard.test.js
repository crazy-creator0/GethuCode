import { describe, it, expect } from 'vitest';
import { guardLoops, guardHtml, LOOP_MESSAGE } from '../js/engine/loopGuard.js';

const run = code => new Function(guardLoops(code, { limitMs: 100 }))();

describe('loop guard', () => {
  it('stops every kind of endless loop', () => {
    for (const code of ['while (true) {}', 'for (;;);', 'do {} while (1)', 'let a = [1]; for (const x of a) a.push(x)',
      'while (true) { try { while (true) {} } catch (e) { throw e } }', 'const f = () => { while (true); }; f()', 'out: while (1) for (;;) continue out;']) {
      expect(() => run(code), code).toThrow(LOOP_MESSAGE);
    }
  });
  it('tells the grader, also when the code catches the error', () => {
    globalThis.__loopStopped = false;
    run('try { while (true) {} } catch (e) {}');
    expect(globalThis.__loopStopped).toBe(true);
  });
  it('keeps the result of normal loops', () => {
    expect(run('let n = 0; for (let i = 0; i < 1e5; i++) if (i % 2) n++; else continue; return n')).toBe(50000);
    expect(run('let s = ""; outer: for (const a of "abc") for (const b in [1, 2]) { if (a === "b") continue outer; s += a + b } return s')).toBe('a0a1c0c1');
    expect(run('"use strict"; let i = 3; do i--; while (i); return [i, this === undefined]')[0]).toBe(0);
  });
  it('gives loops that wait a new start', async () => {
    const Async = (async () => {}).constructor;
    const code = guardLoops('let n = 0; while (n < 300) { n++; if (n % 60 === 0) await new Promise(r => setTimeout(r, 60)); } return n', { limitMs: 100 });
    expect(await new Async(code)()).toBe(300);
  });
  it('leaves text, line numbers and broken code alone', () => {
    const text = 'const s = "while (true) {}"; // for (;;)';
    expect(guardLoops(text)).toBe(text);
    expect(guardLoops('for (let i = 0; i <')).toBe('for (let i = 0; i <');
    expect(guardLoops('// a\n\nfor (;;) {\n  x()\n}\ny()').split('\n').length).toBe(6);
  });
  it('covers the scripts of a page, but not linked ones', () => {
    const page = guardHtml('<p>while</p><script src="a.js"></script><script>while(1){}</script>');
    expect(page.match(/__loop\(\);/g)).toHaveLength(1);
    expect(page).toContain('<script src="a.js"></script>');
  });
});
