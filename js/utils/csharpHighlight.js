// C# syntax colours. One pass over the raw code, like goHighlight.js.
const KEYWORDS = 'abstract|and|as|async|await|base|break|case|catch|checked|class|const|continue|default|delegate|do|else|enum|event|explicit|extension|false|field|finally|fixed|for|foreach|get|global|goto|if|implicit|in|init|interface|internal|is|lock|namespace|new|not|null|operator|or|out|override|params|partial|private|protected|public|readonly|record|ref|required|return|sealed|set|sizeof|static|struct|switch|this|throw|true|try|typeof|using|value|virtual|volatile|when|where|while|with|yield';
const TYPES = 'bool|byte|char|decimal|double|dynamic|float|int|long|nint|object|sbyte|short|string|uint|ulong|ushort|var|void';
const TOKEN = new RegExp('(//.*|/\\*[\\s\\S]*?(?:\\*/|$)|^[ \\t]*#.*)|(\\$*"""[\\s\\S]*?"""|\\$?@"(?:""|[^"])*"|@?\\$?"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])+\')|(?<![\\w.])(' + KEYWORDS + ')\\b|(?<![\\w.])(' + TYPES + ')\\b|(?<![\\w])(\\d[\\w.]*)', 'gm');
const CLASSES = ['hl-comment', 'hl-string', 'hl-keyword', 'hl-python-builtin', 'hl-number'];

export function highlightCsharp(code, escape) {
  let html = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const kind = m.slice(1).findIndex(g => g !== undefined);
    html += escape(code.slice(last, m.index)) + `<span class="${CLASSES[kind]}">${escape(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return html + escape(code.slice(last));
}
