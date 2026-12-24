// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { whatDiffers } from '../js/utils/resultDiff.js';

describe('what a failed check shows', () => {
  it('puts short values side by side', () => {
    expect(whatDiffers(3, 4)).toEqual({ long: false, text: 'expected 3, got 4' });
    expect(whatDiffers('a', undefined).text).toBe('expected "a", got nothing');
    expect(whatDiffers([1], 'boom', true).text).toBe('expected [1], error: boom');
  });

  it('shows the first line that differs, not the start of both', () => {
    expect(whatDiffers('200 a\n200 b\n400 x', '200 a\n200 c\n400 y')).toEqual({ long: true, text: 'line 2 differs\nexpected: 200 b\ngot:      200 c' });
    expect(whatDiffers('a\nb', 'a').text).toBe('line 2 differs\nexpected: b\ngot:      (no more lines)');
    expect(whatDiffers('a\nb', 'a\nc', false, n => 'request ' + n).text).toMatch(/^request 2\nexpected: b/);
    expect(whatDiffers('a', 'a\n').text).toContain('got:      (an empty line)');
  });

  it('cuts long values around the difference', () => {
    const same = 'x'.repeat(500);
    const { long, text } = whatDiffers(same + 'A' + same, same + 'B' + same);
    expect(long).toBe(true);
    expect(text).toMatch(/expected: …x+Ax+…\ngot: {6}…x+Bx+…$/);
    expect(whatDiffers([same, 1], [same, 2]).text).toMatch(/x",1\]\ngot: .*x",2\]$/);
  });

  it('makes spaces visible when only they differ', () => {
    expect(whatDiffers('a  b\nc', 'a b\nc').text).toBe('line 1 differs\nexpected: a··b\ngot:      a·b\nOnly the spaces differ. Each · is one space.');
  });
});
