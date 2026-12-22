// Java syntax colours. One pass over the raw code, like pythonHighlight.js.
const KEYWORDS = 'abstract|assert|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|package|permits|private|protected|public|record|return|sealed|short|static|super|switch|synchronized|this|throw|throws|try|var|void|volatile|while|yield|true|false|null';
const TOKEN = new RegExp('(//.*|/\\*[\\s\\S]*?(?:\\*/|$))|("""[\\s\\S]*?(?:"""|$)|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\')|\\b(' + KEYWORDS + ')\\b|\\b([A-Z]\\w*)\\b|(@\\w+)', 'g');
const CLASSES = ['hl-comment', 'hl-string', 'hl-keyword', 'hl-python-builtin', 'hl-keyword'];

export function highlightJava(code, escape) {
  let html = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const kind = m.slice(1).findIndex(g => g !== undefined);
    html += escape(code.slice(last, m.index)) + `<span class="${CLASSES[kind]}">${escape(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return html + escape(code.slice(last));
}
