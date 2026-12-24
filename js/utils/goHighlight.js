// Go syntax colours. One pass over the raw code, like phpHighlight.js.
const KEYWORDS = 'break|case|chan|const|continue|default|defer|else|fallthrough|for|func|go|goto|if|import|interface|map|package|range|return|select|struct|switch|type|var|true|false|nil|iota';
const BUILTINS = 'any|append|bool|byte|cap|clear|close|comparable|complex64|complex128|copy|delete|error|float32|float64|int|int8|int16|int32|int64|len|make|max|min|new|panic|print|println|recover|rune|string|uint|uint8|uint16|uint32|uint64|uintptr';
const TOKEN = new RegExp('(//.*|/\\*[\\s\\S]*?(?:\\*/|$))|("(?:\\\\.|[^"\\\\\\n])*"|`[^`]*`|\'(?:\\\\.|[^\'\\\\\\n])+\')|(?<![\\w.])(' + KEYWORDS + ')\\b|(?<![\\w.])(' + BUILTINS + ')\\b|(?<![\\w])(\\d[\\w.]*)', 'g');
const CLASSES = ['hl-comment', 'hl-string', 'hl-keyword', 'hl-python-builtin', 'hl-number'];

export function highlightGo(code, escape) {
  let html = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const kind = m.slice(1).findIndex(g => g !== undefined);
    html += escape(code.slice(last, m.index)) + `<span class="${CLASSES[kind]}">${escape(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return html + escape(code.slice(last));
}
