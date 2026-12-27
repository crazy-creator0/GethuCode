/** Tap a word in a lesson to read its definition right below the sentence. The words are in js/data/glossary.js. */
import { GLOSSARY, GLOSSARY_CHAPTERS } from '../data/glossary.js';
import { chapterKey } from '../data/chapterKey.js';

const HOME = 'python-foundation';
const index = {}; // lesson id → its words, because one word can mean something else in another lesson
for (const [id, entry] of Object.entries(GLOSSARY)) {
  const own = index[entry.lesson || HOME] ||= { byWord: new Map(), byCode: new Map() };
  (entry.words || []).forEach(w => own.byWord.set(w, id));
  (entry.code || []).forEach(c => own.byCode.set(c, id));
}
// "binary search" is a way to search and has nothing to do with binary numbers, so no word counts right before "search".
// Longer words first, so "whole number" wins over a shorter word at the same place.
for (const own of Object.values(index)) {
  own.pattern = new RegExp('(?<![\\w-])(?:' + [...own.byWord.keys()].sort((a, b) => b.length - a.length).join('|') + ')(?![\\w-]| search)', 'gi');
}

/** The glossary words of a lesson in a text: [{ id, at, text }]. */
export function findTerms(text, lessonId = HOME) {
  const { byWord, pattern } = index[lessonId];
  return [...text.matchAll(pattern)].map(m => ({ id: byWord.get(m[0].toLowerCase()), at: m.index, text: m[0] }));
}

const SKIP = 'pre, a, button, summary, textarea, h1, h2, h3, h4, th, svg, .callout-head, .callout-story, .code-block, .ex-card, .recall-card, .lab-foot, .lab-status, .learn-tiles';
let count = 0;

function termButton(id, child, panel) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'term';
  b.title = 'What does this mean?';
  b.setAttribute('aria-expanded', 'false');
  b.append(child);
  b.onclick = () => toggle(b, id, panel);
  return b;
}

function toggle(b, id, panel) {
  const wasOpen = b.getAttribute('aria-expanded') === 'true';
  panel.querySelectorAll('.term-box').forEach(n => n.remove());
  panel.querySelectorAll('.term[aria-expanded="true"]').forEach(n => { n.setAttribute('aria-expanded', 'false'); n.removeAttribute('aria-controls'); });
  if (wasOpen) return;
  const box = definition(GLOSSARY[id], () => { toggle(b, id, panel); b.focus(); });
  box.id = 'term-' + (++count);
  const li = b.closest('li'), table = b.closest('table');
  if (table) (table.closest('.reader-table-wrap, .table-wrap') || table).after(box);
  else if (li) li.append(box);
  else (b.closest('p') || b.parentElement).after(box);
  b.setAttribute('aria-expanded', 'true');
  b.setAttribute('aria-controls', box.id);
  box.scrollIntoView({ block: 'nearest' });
}

function part(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  n.textContent = text;
  return n;
}

function definition(entry, close) {
  const box = part('div', 'term-box', '');
  box.setAttribute('role', 'note');
  const x = part('button', 'term-close', '✕');
  x.type = 'button';
  x.setAttribute('aria-label', 'Close the definition');
  x.onclick = close;
  const code = part('div', 'term-example', '');
  code.append(part('code', '', entry.example), part('span', 'term-shows-label', 'Shows'), part('code', 'term-shows', entry.shows));
  const deeper = part('div', 'term-text', '');
  deeper.append(part('strong', '', 'Deeper: '), entry.deeper);
  box.append(x, part('strong', 'term-name', entry.term), part('div', 'term-text', entry.means), code, deeper);
  return box;
}

/** Marks the first use of every known word in each lab of the chapter. */
export function mountGlossary(root, lessonId, chapter) {
  if (!GLOSSARY_CHAPTERS[lessonId]?.includes(chapterKey(chapter))) return;
  const panels = root.querySelectorAll('.lab-panel');
  (panels.length ? panels : [root]).forEach(panel => {
    const seen = new Set();
    const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (!walker.currentNode.parentElement.closest(SKIP)) nodes.push(walker.currentNode);
    for (const start of nodes) {
      const code = start.parentElement.closest('code');
      if (code) {
        const id = index[lessonId].byCode.get(code.textContent.trim());
        if (!id || seen.has(id)) continue;
        seen.add(id);
        const place = document.createComment('');
        code.replaceWith(place);
        place.replaceWith(termButton(id, code, panel));
        continue;
      }
      let node = start, from = 0;
      for (const { id, at, text } of findTerms(start.data, lessonId)) {
        if (seen.has(id)) continue;
        seen.add(id);
        const word = node.splitText(at - from);
        node = word.splitText(text.length);
        from = at + text.length;
        const place = document.createComment('');
        word.replaceWith(place);
        place.replaceWith(termButton(id, word, panel));
      }
    }
  });
}
