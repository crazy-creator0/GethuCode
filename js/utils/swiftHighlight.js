// Swift syntax colours. One pass over the raw code, like kotlinHighlight.js.
const KEYWORDS = 'actor|any|as|associatedtype|async|await|break|case|catch|class|continue|convenience|default|defer|deinit|didSet|do|else|enum|extension|fallthrough|false|fileprivate|final|for|func|get|guard|if|import|in|indirect|init|inout|internal|is|isolated|lazy|let|mutating|nil|nonisolated|open|operator|override|private|protocol|public|repeat|rethrows|return|self|Self|set|some|static|struct|subscript|super|switch|throw|throws|true|try|typealias|unowned|var|weak|where|while|willSet';
const BUILTINS = 'print|debugPrint|dump|readLine|zip|stride|min|max|abs|precondition|assert|fatalError|withTaskGroup|withThrowingTaskGroup|Int|Double|Float|String|Character|Bool|Void|Any|Error|Array|Dictionary|Set|Result|Task|Date|Data|URL';
const INSIDE = '\\\\\\((?:[^()"\\n]|"[^"\\n]*"|\\((?:[^()"\\n]|"[^"\\n]*"|\\([^()\\n]*\\))*\\))*\\)';
const TEXT = '"""[\\s\\S]*?"""|#"[\\s\\S]*?"#|"(?:' + INSIDE + '|\\\\.|[^"\\\\\\n])*"';
const TOKEN = new RegExp('(\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/)|(' + TEXT + ')|(?<![\\w.$`])(' + KEYWORDS + ')(?![\\w`])|(?<![\\w$`.])(' + BUILTINS + ')(?![\\w`])|(?<![\\w])(\\d[\\w]*(?:\\.\\d\\w*)?)|([@#][A-Za-z]\\w*)', 'g');
const CLASSES = ['hl-comment', 'hl-string', 'hl-keyword', 'hl-python-builtin', 'hl-number', 'hl-python-builtin'];

export function highlightSwift(code, escape) {
  let html = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const kind = m.slice(1).findIndex(g => g !== undefined);
    html += escape(code.slice(last, m.index)) + `<span class="${CLASSES[kind]}">${escape(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return html + escape(code.slice(last));
}
