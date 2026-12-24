// Ruby syntax colours. One pass over the raw code, like goHighlight.js.
const KEYWORDS = 'alias|and|begin|BEGIN|break|case|class|def|defined\\?|do|else|elsif|end|END|ensure|false|for|if|in|module|next|nil|not|or|redo|rescue|retry|return|self|super|then|true|undef|unless|until|when|while|yield|__FILE__|__method__';
const BUILTINS = 'attr_accessor|attr_reader|attr_writer|extend|include|loop|p|pp|prepend|print|printf|private|protected|public|puts|raise|require|require_relative|lambda|proc|gets|format|freeze|catch|throw';
const TOKEN = new RegExp('(#(?!\\{).*|^=begin[\\s\\S]*?^=end)|("(?:\\\\[\\s\\S]|[^"\\\\])*"|\'(?:\\\\[\\s\\S]|[^\'\\\\])*\'|`(?:\\\\.|[^`\\\\\\n])*`|(?<=[(,=~\\s|&!]|^)/(?![\\s=])(?:\\\\.|\\[(?:\\\\.|[^\\]\\\\\\n])*\\]|[^/\\\\\\n])+/[imxo]*|%[wi]\\[[^\\]]*\\]|(?<![:\\w]):[a-zA-Z_]\\w*[?!]?|(?<![:\\w.?])[a-z_]\\w*:(?![:\\w]))|(?<![\\w.:@$])(' + KEYWORDS + ')(?![\\w?!:])|(?<![\\w.:@$])(' + BUILTINS + ')(?![\\w?!:=])|(?<![\\w])(\\d[\\w]*(?:\\.\\d\\w*)?)|(@{1,2}\\w+|\\$\\w+)', 'gm');
const CLASSES = ['hl-comment', 'hl-string', 'hl-keyword', 'hl-python-builtin', 'hl-number', 'hl-python-builtin'];

export function highlightRuby(code, escape) {
  let html = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const kind = m.slice(1).findIndex(g => g !== undefined);
    html += escape(code.slice(last, m.index)) + `<span class="${CLASSES[kind]}">${escape(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return html + escape(code.slice(last));
}
