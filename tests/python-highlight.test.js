import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { highlightPython } from '../js/utils/pythonHighlight.js';

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const visible = html => html.replace(/<[^>]*>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>')
  .replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');

describe('Python colours in lessons', () => {
  it('does not take # or quotes inside a string for a comment', () => {
    expect(highlightPython('x = "#ff8800"  # colour', escape))
      .toBe('x = <span class="hl-string">&quot;#ff8800&quot;</span>  <span class="hl-comment"># colour</span>');
    expect(highlightPython('"""a (\'b\') for"""', escape)).toBe('<span class="hl-string">&quot;&quot;&quot;a (&#39;b&#39;) for&quot;&quot;&quot;</span>');
  });

  it('shows every Python lesson block exactly as it is written', () => {
    for (const name of ['foundation', 'core', 'extras', 'web-apis']) {
      const lesson = readFileSync(`languages/python/lesson/lessons/${name}.md`, 'utf8');
      const blocks = [...lesson.matchAll(/^```python[^\n]*\n([\s\S]*?)^```/gm)];
      expect(blocks.length, name).toBeGreaterThan(20);
      for (const [, code] of blocks) expect(visible(highlightPython(code, escape))).toBe(code);
    }
  });
});
