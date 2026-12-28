import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { syntaxHighlight } from '../js/utils/syntaxHighlight.js';

// The learner edits and runs the coloured text, so the colours must never change a single character.
// Each piece between two tags is decoded alone, like a browser does it: a tag inside of &#39; breaks the sign.
const SIGNS = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
const shown = html => html.split(/<[^>]*>/).map(part => part.replace(/&(?:amp|lt|gt|quot|#39);/g, sign => SIGNS[sign])).join('');
const lessons = ['languages', 'lessons']
  .flatMap(dir => fs.readdirSync(dir, { recursive: true }).map(f => path.join(dir, f))).filter(f => f.endsWith('.md'));
const blocks = lessons.flatMap(file => [...fs.readFileSync(file, 'utf8').replace(/\r/g, '').matchAll(/^```(\w+)[^\n]*\n([\s\S]*?)^```/gm)]
  .map(([, lang, code]) => ({ file, lang: lang.toLowerCase(), code })));

describe('Coloured code', () => {
  it('shows exactly the code of every lesson', () => {
    expect(blocks.filter(b => b.lang === 'sql').length).toBeGreaterThan(50);
    expect(blocks.filter(b => shown(syntaxHighlight(b.code, b.lang)) !== b.code).map(b => b.file + ': ' + b.lang + ': ' + b.code.slice(0, 80))).toEqual([]);
  });

  it.each(['sql', 'html', 'css', 'js', 'jsx', 'ts', 'vue', 'java', 'python', 'php', 'go', 'csharp', 'ruby', 'kotlin', 'swift', 'rust', 'bash'])('keeps quotes, signs and numbers in %s', lang => {
    const code = `a = 'it''s 39' + "x & y < 5" -- 'one' 2\nb: '&#39;' // "39" /* 'c' */ :39 :lt &amp; <b x="1">\n'open`;
    expect(shown(syntaxHighlight(code, lang))).toBe(code);
  });

  it('colours a text in SQL as one piece and leaves the words in it alone', () => {
    const html = syntaxHighlight("SELECT name || ' (' || 'not in 2024' FROM products; -- 'x' FROM y", 'sql');
    expect(html).toContain('<span class="hl-sql-string">&#39;not in 2024&#39;</span>');
    expect(html).toContain('<span class="hl-sql-table">products</span>');
    expect(html).toContain('<span class="hl-comment">-- &#39;x&#39; FROM y</span>');
  });
});
