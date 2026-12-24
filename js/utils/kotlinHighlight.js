// Kotlin syntax colours. One pass over the raw code, like goHighlight.js.
const KEYWORDS = 'abstract|actual|annotation|as|break|by|catch|class|companion|const|continue|crossinline|data|do|else|enum|false|final|finally|for|fun|if|import|in|infix|init|inline|inner|interface|internal|is|it|lateinit|noinline|null|object|open|operator|out|override|package|private|protected|public|reified|return|sealed|super|suspend|tailrec|this|throw|true|try|typealias|val|value|var|vararg|when|where|while';
const BUILTINS = 'println|print|readln|readlnOrNull|listOf|mutableListOf|setOf|mutableSetOf|mapOf|mutableMapOf|sequenceOf|arrayOf|require|requireNotNull|check|checkNotNull|error|maxOf|minOf|repeat|runBlocking|launch|async|delay|coroutineScope|flow|to|until|downTo|step|Int|Long|Double|Float|String|Boolean|Char|Unit|Any|Nothing|List|MutableList|Set|MutableSet|Map|MutableMap|Pair|Exception';
const TEXT = '"""[\\s\\S]*?"""|"(?:\\\\.|\\$\\{(?:[^{}"]|"[^"\\n]*"|\\{[^{}]*\\})*\\}|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])+\'';
const TOKEN = new RegExp('(\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/)|(' + TEXT + ')|(?<![\\w.$`])(' + KEYWORDS + ')(?![\\w`])|(?<![\\w$`.])(' + BUILTINS + ')(?![\\w`])|(?<![\\w])(\\d[\\w]*(?:\\.\\d\\w*)?)|(@[\\w:]+)', 'g');
const CLASSES = ['hl-comment', 'hl-string', 'hl-keyword', 'hl-python-builtin', 'hl-number', 'hl-python-builtin'];

export function highlightKotlin(code, escape) {
  let html = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const kind = m.slice(1).findIndex(g => g !== undefined);
    html += escape(code.slice(last, m.index)) + `<span class="${CLASSES[kind]}">${escape(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return html + escape(code.slice(last));
}
