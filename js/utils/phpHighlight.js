// PHP syntax colours. One pass over the raw code, like javaHighlight.js.
const KEYWORDS = 'abstract|and|array|as|break|callable|case|catch|class|clone|const|continue|declare|default|die|do|echo|else|elseif|empty|enum|exit|extends|final|finally|fn|for|foreach|function|global|if|implements|include|include_once|instanceof|interface|isset|list|match|namespace|never|new|null|or|print|private|protected|public|readonly|require|require_once|return|static|switch|throw|trait|true|false|try|unset|use|while|yield|int|float|string|bool|void|mixed|iterable|self|parent';
const TOKEN = new RegExp('(//.*|#(?!\\[).*|/\\*[\\s\\S]*?(?:\\*/|$))|("(?:\\\\[\\s\\S]|[^"\\\\])*"|\'(?:\\\\[\\s\\S]|[^\'\\\\])*\'|<<<([\'"]?)(\\w+)\\3\\n[\\s\\S]*?\\n\\s*\\4\\b)|(<\\?php|<\\?=|\\?>|(?<![\\w$>])(?:' + KEYWORDS + ')\\b)|(\\$\\w+)|(?<![\\w$])([A-Z]\\w*)\\b|(#\\[)', 'g');
// The groups of the pattern: comment, string, (quote), (heredoc name), keyword, variable, class name, attribute
const CLASSES = ['hl-comment', 'hl-string', '', '', 'hl-keyword', 'hl-attr', 'hl-python-builtin', 'hl-keyword'];

export function highlightPhp(code, escape) {
  let html = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const kind = m.slice(1).findIndex(g => g !== undefined);
    html += escape(code.slice(last, m.index)) + `<span class="${CLASSES[kind]}">${escape(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return html + escape(code.slice(last));
}
