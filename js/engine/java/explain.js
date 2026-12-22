/** javac's messages in plain words. Beginners meet the same dozen again and again. */
const RULES = [
  [/^'(.+)' expected$/, function (m) { return m[1] === ';' ? 'A <b>;</b> is missing. Every Java statement ends with one. Look at the end of this line, or the line above.' : 'Java expected <b>' + m[1] + '</b> here. Check the brackets and commas on this line.'; }],
  [/^class, interface, enum, or record expected|^compact source|^unnamed class/, function () { return 'There is code outside the class. Count your <b>{</b> and <b>}</b>: one <b>}</b> may be extra, or placed too early.'; }],
  [/^reached end of file while parsing/, function () { return 'A closing <b>}</b> is missing. Every <b>{</b> needs its own <b>}</b>.'; }],
  [/^unclosed string literal/, function () { return 'The text has no closing <b>"</b> on this line.'; }],
  [/^unclosed character literal|^empty character literal/, function () { return "Single quotes hold exactly one character, like <b>'a'</b>. For text use double quotes: <b>\"abc\"</b>."; }],
  [/^not a statement/, function () { return 'This line does nothing on its own. Did you forget <b>=</b>, <b>( )</b> or <b>System.out.println</b>?'; }],
  [/possible lossy conversion from (\S+) to (\S+)/, function (m) { return 'A <b>' + m[1] + '</b> does not fit into <b>' + m[2] + '</b> without losing part of it. Use a ' + m[1] + ' variable, or cast on purpose: <b>(' + m[2] + ') value</b>.'; }],
  [/^incompatible types: (.+) cannot be converted to (\S+)/, function (m) {
    const a = short(m[1]), b = short(m[2]);
    if (b === 'boolean') return 'A condition must be <b>true</b> or <b>false</b>, but this is ' + a + '. Did you write <b>=</b> where you meant <b>==</b>?';
    if (a === 'String' && b === 'int') return 'This is text, but the variable or method wants an <b>int</b>. Remove the quotes, or use <b>Integer.parseInt(text)</b>.';
    if (b === 'String') return 'This is ' + a + ', but text is needed. Use <b>String.valueOf(x)</b> or <b>"" + x</b>.';
    return 'This value is <b>' + a + '</b>, but <b>' + b + '</b> is needed here.';
  }],
  [/^incompatible types: unexpected return value/, function () { return 'This method is <b>void</b>, so it cannot give a value back. Change <b>void</b> to the type you return.'; }],
  [/^incompatible types: missing return value/, function () { return 'This <b>return</b> needs a value, because the method promises one.'; }],
  [/^missing return statement/, function () { return 'The method promises a value, but one path ends without <b>return</b>. Check what happens when every <b>if</b> is false.'; }],
  [/^missing return type|^invalid method declaration/, function () { return 'A method needs a return type before its name, like <b>int</b>, <b>String</b> or <b>void</b>.'; }],
  [/^variable (\S+) might not have been initialized/, function (m) { return '<b>' + m[1] + '</b> may have no value yet. Give it one when you declare it, or in every branch.'; }],
  [/^variable (\S+) is already defined/, function (m) { return '<b>' + m[1] + '</b> already exists. To change it, write <b>' + m[1] + ' = ...</b> without the type.'; }],
  [/^cannot assign a value to final variable (\S+)/, function (m) { return '<b>' + m[1] + '</b> is <b>final</b>, so it cannot change after its first value.'; }],
  [/^unreachable statement/, function () { return 'This line can never run. A <b>return</b>, <b>break</b> or endless loop comes before it.'; }],
  [/^non-static (\S+) (\S+) cannot be referenced from a static context/, function (m) { return '<b>' + m[2] + '</b> belongs to an object, but <b>main</b> is static. Make an object first, or add <b>static</b>.'; }],
  [/^bad operand types for binary operator '(.+)'/, function (m) { return '<b>' + m[1] + '</b> does not work with these two types.'; }],
  [/^unreported exception (\S+?);?( |$)/, function (m) { return '<b>' + short(m[1]) + '</b> must be handled: use <b>try / catch</b>, or add <b>throws ' + short(m[1]) + '</b> to the method.'; }],
  [/^local variables referenced from (a lambda expression|an inner class) must be final/, function () { return 'A lambda can only use variables that never change after their first value.'; }],
  [/has private access/, function () { return 'This field is <b>private</b>. Use a getter method of the class.'; }],
  [/^the switch (expression|statement) does not cover all possible input values/, function () { return 'The switch misses some values. Add a <b>default</b>.'; }],
  [/is not abstract and does not override abstract method (\S+)/, function (m) { return 'The class promised to have <b>' + m[1] + '</b> but does not. Write that method.'; }],
  [/^'else' without 'if'|^illegal start of (expression|type)/, function (m) { return m[1] ? 'Java did not expect this here. Usually a bracket or <b>;</b> just before it is wrong.' : 'This <b>else</b> has no <b>if</b> in front of it. Is there a <b>;</b> right after the if?'; }],
  [/^package (system|string|math|integer) does not exist/, function (m) { return 'Capital letters matter: write <b>' + m[1][0].toUpperCase() + m[1].slice(1) + '</b>.'; }],
  [/^unexpected type/, function () { return 'Collections hold objects, not small types. Write <b>Integer</b>, <b>Double</b> or <b>Boolean</b> inside <b>&lt; &gt;</b>, not int, double or boolean.'; }],
  [/^(\S+) cannot be dereferenced/, function (m) { return 'An <b>' + m[1] + '</b> is a plain value. It has no methods or fields.'; }],
  [/^no suitable|cannot be applied to given types/, function () { return 'The values in the <b>( )</b> do not match what this method takes. Check how many there are, their types and their order.'; }],
  [/^incomparable types|^incompatible types: bad type/, function () { return 'These two types can never be equal, so Java refuses to compare them.'; }],
  [/^no main method/, function () { return 'Java starts at <b>public static void main(String[] args)</b>, and this code has none.'; }]
];

const short = function (t) { return String(t).replace(/\b(?:[a-z]\w*\.)+(?=[A-Z])/g, ''); };
const esc = function (s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };

/** The first error, explained. { title, text (javac's own words), help (HTML), line, more } */
export function explain(errors, code) {
  const e = errors[0];
  const msg = short(e.message);
  const res = { title: 'Compile error', text: msg.split('\n')[0], line: e.line, help: '', more: errors.length - 1 };
  if (e.crash) { res.text = 'This code uses something the browser version of Java cannot compile.'; res.help = 'Your code may be right. Try a simpler form, or run it on your PC.'; return res; }
  const sym = /^cannot find symbol\s+symbol:\s+(\w+) ([^\n]+)/.exec(msg) || /^cannot find symbol\n\s*symbol:\s+(\w+)\s+([^\n]+)/.exec(msg);
  if (e.harness) {
    res.title = 'The tests could not start';
    if (sym) { res.text = 'Your code has no ' + sym[1] + ' ' + sym[2] + '.'; res.help = 'Keep the name and the types exactly as the task gives them.'; }
    else res.help = 'Check that the method has the same name, parameters and return type as in the task.';
    return res;
  }
  if (sym) {
    const name = sym[2].replace(/\(.*/, '');
    res.text = 'cannot find symbol: ' + sym[2];
    const near = closest(name, code);
    if (near) res.help = 'Java does not know <b>' + esc(name) + '</b>. Did you mean <b>' + esc(near) + '</b>? Capital letters matter.';
    else if (IMPORTS[name]) res.help = 'Add <b>import ' + IMPORTS[name] + '.' + name + ';</b> at the top of the file.';
    else if (NOT_HERE.has(name)) res.help = '<b>' + name + '</b> is real Java, but the browser version does not have it. Run this one on your PC.';
    else res.help = 'Java does not know <b>' + esc(name) + '</b> here. Check the spelling, or declare it before you use it. A variable made inside <b>{ }</b> is gone after the <b>}</b>.';
    return res;
  }
  for (const [re, f] of RULES) { const m = re.exec(msg); if (m) { res.help = f(m.map(function (x) { return x === undefined ? x : esc(x); })); break; } }
  return res;
}

const IMPORTS = {};
'Scanner ArrayList List Map HashMap TreeMap LinkedHashMap Set HashSet TreeSet LinkedHashSet Arrays Collections Deque ArrayDeque Queue PriorityQueue LinkedList Iterator Optional Random Comparator Objects EnumMap'.split(' ').forEach(function (n) { IMPORTS[n] = 'java.util'; });
'Collectors Stream IntStream'.split(' ').forEach(function (n) { IMPORTS[n] = 'java.util.stream'; });
'Function Predicate Supplier Consumer BiFunction UnaryOperator BinaryOperator'.split(' ').forEach(function (n) { IMPORTS[n] = 'java.util.function'; });
IMPORTS.LocalDate = 'java.time'; IMPORTS.BigDecimal = 'java.math'; IMPORTS.BigInteger = 'java.math';
const NOT_HERE = new Set('ExecutorService Executors CompletableFuture CountDownLatch Future LinkedBlockingQueue HttpClient Connection DriverManager'.split(' '));
const KNOWN = ['System', 'String', 'Integer', 'Double', 'Math', 'println', 'print', 'printf', 'length', 'length()', 'main', 'out', 'equals', 'toUpperCase', 'toLowerCase', 'boolean', 'charAt', 'substring', 'Scanner', 'nextInt', 'nextLine'];

/** A known name that differs only by capitals or one or two letters. */
function closest(name, code) {
  const words = new Set(KNOWN);
  // Names the learner declared: a word after a type, or before ( or =.
  (String(code).match(/[A-Za-z_]\w*(?=\s*(?:=[^=]|\(|;|,|\)|:))/g) || []).forEach(function (w) { words.add(w); });
  const uses = function (w) { return (String(code).match(new RegExp('\\b' + w + '\\b', 'g')) || []).length; };
  let best = null, score = 9;
  words.forEach(function (w) {
    if (w === name || w.endsWith(')')) return;
    const d = w.toLowerCase() === name.toLowerCase() ? 0 : name.length < 4 ? 9 : distance(w, name);
    if (d <= (name.length > 6 ? 2 : 1) && (d < score) && (KNOWN.includes(w) || uses(w) >= 1)) { best = w; score = d; }
  });
  return best;
}
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, function (_, i) { return i; });
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
