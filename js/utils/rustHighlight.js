// Rust syntax colours. One pass over the raw code, like swiftHighlight.js.
const KEYWORDS = 'as|async|await|break|const|continue|crate|dyn|else|enum|extern|false|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|true|type|unsafe|use|where|while';
const BUILTINS = 'Option|Some|None|Result|Ok|Err|Vec|String|Box|Rc|Arc|Cell|RefCell|Mutex|HashMap|HashSet|BTreeMap|BTreeSet|VecDeque|BinaryHeap|bool|char|str|[iu](?:8|16|32|64|128|size)|f32|f64|\\w+!(?=\\s*[(\\[{])';
const TEXT = 'b?r#"[\\s\\S]*?"#|b?"(?:\\\\[\\s\\S]|[^"\\\\])*"|b?\'(?:\\\\(?:u\\{\\w+\\}|x\\w\\w|.)|[^\\\\\'\\n])\'';
const TOKEN = new RegExp('(\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/)|(' + TEXT + ')|(?<![\\w.])(' + KEYWORDS + ')(?!\\w)|(?<!\\w)(' + BUILTINS + ')(?!\\w)|(?<![\\w])(\\d\\w*(?:\\.\\d\\w*)?)|(#!?\\[[^\\]\\n]*\\]|\'[a-z_]\\w*)', 'gu');
const CLASSES = ['hl-comment', 'hl-string', 'hl-keyword', 'hl-python-builtin', 'hl-number', 'hl-python-builtin'];

export function highlightRust(code, escape) {
  let html = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const kind = m.slice(1).findIndex(g => g !== undefined);
    html += escape(code.slice(last, m.index)) + `<span class="${CLASSES[kind]}">${escape(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return html + escape(code.slice(last));
}
