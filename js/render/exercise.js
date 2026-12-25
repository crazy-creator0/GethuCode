import { isCodeType } from '../data/codeTypes.js';

// W3Schools-style exercise cards: one short question per card, click to open the challenge.
function escHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

/** HTML and CSS chapter names, used as group headings on the track page. */
/** The question in one short line: the prompt's first sentence, without markdown. */
export function questionLine(c) {
  let t = String(c.prompt || c.question || '').split('```')[0];
  t = t.replace(/`/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  // Cut after the first sentence, but never inside a quoted string.
  const re = /[.?!](\s|$)/g;
  let m;
  while ((m = re.exec(t))) {
    const before = t.slice(0, m.index + 1);
    if (m.index > 20 && (before.split('"').length - 1) % 2 === 0) { t = before; break; }
  }
  if (t.length > 150) t = t.slice(0, 147).replace(/\s+\S*$/, '') + '…';
  return t;
}

/** Inner HTML of an exercise card. */
export function exerciseCardHtml(c, label, passed) {
  const isQuiz = c.type && !isCodeType(c.type);
  return '<span class="ex-top"><span class="ex-label">' + escHtml(label) + (isQuiz ? ' · Quiz' : '') + '</span>' +
      '<span class="ex-diff">' + escHtml(c.difficulty || '') + '</span></span>' +
    '<span class="ex-title">' + escHtml(c.title) + '</span>' +
    '<span class="ex-q">' + escHtml(questionLine(c)) + '</span>' +
    '<span class="ex-go' + (passed ? ' ex-done' : '') + '">' + (passed ? '✓ Solved · try again' : 'Try it yourself →') + '</span>';
}
