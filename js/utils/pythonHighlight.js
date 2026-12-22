// Python syntax colours for lesson code. One pass over the raw code, so a # or a quote inside
// a string is never taken for a comment, and a word inside a string is never a keyword.
const KEYWORDS = 'def|class|if|elif|else|for|while|return|import|from|as|try|except|finally|with|pass|break|continue|and|or|not|in|is|None|True|False|lambda|yield|async|await|raise|global|nonlocal|del|assert';
const BUILTINS = 'print|len|range|int|str|float|bool|list|dict|set|tuple|type|open|input|map|filter|zip|enumerate|sorted|reversed|any|all|sum|min|max|abs|round|super|isinstance|hasattr|getattr|setattr';
const STRING = [
  '"""(?:\\\\[\\s\\S]|[^\\\\])*?(?:"""|$)',
  "'''(?:\\\\[\\s\\S]|[^\\\\])*?(?:'''|$)",
  '"(?:\\\\[\\s\\S]|[^"\\\\\\n])*"',
  "'(?:\\\\[\\s\\S]|[^'\\\\\\n])*'"
].join('|');
const TOKEN = new RegExp(`(#.*)|((?:\\b[rbfuRBFU]{1,2})?(?:${STRING}))|\\b(${KEYWORDS})\\b|\\b(${BUILTINS})\\b`, 'g');
const CLASSES = ['hl-comment', 'hl-string', 'hl-keyword', 'hl-python-builtin'];

export function highlightPython(code, escape) {
  let html = '';
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    const kind = match.slice(1).findIndex(group => group !== undefined);
    html += escape(code.slice(last, match.index));
    html += `<span class="${CLASSES[kind]}">${escape(match[0])}</span>`;
    last = match.index + match[0].length;
  }
  return html + escape(code.slice(last));
}
