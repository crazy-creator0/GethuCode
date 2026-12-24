/**
 * What soloTasks.js must know about the languages whose exercises run as whole programs (`<language>-code`):
 * how values look, what stands around the code of a task, and the checks that call a function with a function.
 * `value(type, v)` takes the Java type of a parameter, `text(type, v)` is the way the grader prints a result.
 */
import go from './go.js';
import csharp from './csharp.js';
import ruby from './ruby.js';
import kotlin from './kotlin.js';
import swift from './swift.js';
import rust from './rust.js';

const q = JSON.stringify;
const isList = type => type.endsWith('[]') || type.startsWith('List');
const isText = type => type.includes('String');
const listText = (open, close, comma) => (type, v) => isList(type) ? open + v.map(x => q(x)).join(comma) + close : q(v);
const TRY = 'Try your functions here: ';
const indent = (code, by = '    ') => code.replace(/^(?=.)/gm, by);
const ORDER = ['a sort that works', 'gives the list back as it is', 'sorts the wrong way round', 'loses numbers that appear twice', 'sorts like text: 10 before 9', 'ignores the minus sign', 'changes your list', 'gives a zero for an empty list', 'forgets everything after five numbers'];

const GO_PACKAGES = ['fmt', 'maps', 'math', 'slices', 'strconv', 'strings'];

export const RUN_LANGUAGES = {
  go: {
    name: 'Go', language: 'go', code: go, todo: type => (isList(type) ? 'return nil' : type === 'boolean' ? 'return false' : 'return 0'), body: ['\t// your code here\n\t', '\n}'],
    value(type, v) {
      if (type === 'int[][]') return '[][2]int{' + v.map(x => '{' + x.join(', ') + '}').join(', ') + '}';
      return isList(type) ? (isText(type) ? '[]string{' : '[]int{') + v.map(x => q(x)).join(', ') + '}' : q(v);
    },
    text: listText('[', ']', ' '),
    wrap(code, call) {
      const all = code + '\n\nfunc main() {\n\t' + (call ? 'fmt.Println(' + call + ')' : '// ' + TRY + 'fmt.Println(...)') + '\n}\n';
      const used = GO_PACKAGES.filter(p => new RegExp('(?<![\\w.])' + p + '\\.\\w').test(all.replace(/\/\/.*/g, '')));
      const imports = used.length > 1 ? 'import (\n' + used.map(p => '\t"' + p + '"\n').join('') + ')\n\n' : used.map(p => 'import "' + p + '"\n\n').join('');
      return 'package main\n\n' + imports + all;
    },
    memory: '[][]string{slices.Clone(readTags("tea, hot")), readTags("tea, cold")}', memoryText: '[["tea" "hot"] ["tea" "cold"]]',
    fn: (when, a, b) => 'func(n int) int { ' + (when ? 'if ' + when + ' { return ' + a + ' }; return ' + b : 'return ' + a) + ' }',
    sorts: ['c := slices.Clone(n); slices.Sort(c); return c', 'return n', 'c := slices.Clone(n); slices.Sort(c); slices.Reverse(c); return c', 'c := slices.Clone(n); slices.Sort(c); return slices.Compact(c)',
      'c := slices.Clone(n); slices.SortFunc(c, func(a, b int) int { return strings.Compare(strconv.Itoa(a), strconv.Itoa(b)) }); return c', 'c := slices.Clone(n); slices.SortFunc(c, func(a, b int) int { return a*a - b*b }); return c',
      'slices.Sort(n); return n', 'if len(n) == 0 { return []int{0} }; c := slices.Clone(n); slices.Sort(c); return c', 'c := slices.Clone(n); slices.Sort(c); return c[:min(5, len(c))]'].map(b => 'func(n []int) []int { ' + b + ' }')
  },
  cs: {
    name: 'C#', language: 'csharp', code: csharp, todo: () => 'throw new NotImplementedException();', body: ['    // your code here\n    ', '\n}'], prefix: 'Solo.', method: f => f[0].toUpperCase() + f.slice(1),
    value: (type, v) => type === 'int[][]' ? '[' + v.map(x => '(' + x.join(', ') + ')').join(', ') + ']' : isList(type) ? '[' + v.map(x => q(x)).join(', ') + ']' : q(v),
    text: listText('[', ']', ', '),
    wrap: (code, call, type) => (call ? 'Console.WriteLine(' + (isList(type) ? 'string.Join(", ", ' + call + ')' : call) + ');' : '// ' + TRY + 'Console.WriteLine(...);') + '\n\nstatic class Solo\n{\n' + indent(code) + '\n}\n',
    empty: '// An empty class. Write everything yourself.',
    memory: 'new[] { Solo.ReadTags("tea, hot").ToList(), Solo.ReadTags("tea, cold") }', memoryText: '[["tea", "hot"], ["tea", "cold"]]',
    fn: (when, a, b) => 'n => ' + (when ? when + ' ? ' + a + ' : ' + b : a),
    sorts: ['n => n.Order().ToArray()', 'n => n', 'n => n.OrderDescending().ToArray()', 'n => n.Distinct().Order().ToArray()', 'n => n.OrderBy(x => x.ToString(), StringComparer.Ordinal).ToArray()', 'n => n.OrderBy(x => Math.Abs(x)).ToArray()',
      'n => { Array.Sort(n); return n; }', 'n => n.Length == 0 ? [0] : n.Order().ToArray()', 'n => n.Order().Take(5).ToArray()']
  },
  rb: {
    name: 'Ruby', language: 'ruby', code: ruby, snake: true, todo: () => '', body: ['  # your code here', '\nend'],
    value: function value(type, v) { return Array.isArray(v) ? '[' + v.map(x => value('', x)).join(', ') + ']' : q(v); }, text: listText('[', ']', ', '),
    wrap: (code, call) => code + '\n\n' + (call ? 'p ' + call : '# ' + TRY + 'p ...') + '\n',
    memory: '[read_tags("tea, hot").dup, read_tags("tea, cold")]', memoryText: '[["tea", "hot"], ["tea", "cold"]]',
    fn: (when, a, b) => '->(n) { ' + (when ? when + ' ? ' + a + ' : ' + b : a) + ' }',
    sorts: ['n.sort', 'n', 'n.sort.reverse', 'n.uniq.sort', 'n.sort_by(&:to_s)', 'n.sort_by(&:abs)', 'n.sort!', 'n.empty? ? [0] : n.sort', 'n.sort.first(5)'].map(b => '->(n) { ' + b + ' }')
  },
  kt: {
    name: 'Kotlin', language: 'kotlin', code: kotlin, todo: () => 'TODO()', body: ['    // your code here\n    ', '\n}'],
    value: (type, v) => type === 'int[][]' ? 'listOf(' + v.map(x => x.join(' to ')).join(', ') + ')' : isList(type) ? (type === 'List<Integer>' ? 'mutableListOf(' : 'listOf(') + v.map(x => q(x)).join(', ') + ')' : q(v),
    text: listText('[', ']', ', '),
    wrap: (code, call) => (/roundToInt/.test(code) ? 'import kotlin.math.roundToInt\n\n' : '') + code + '\n\nfun main() {\n    ' + (call ? 'println(' + call + ')' : '// ' + TRY + 'println(...)') + '\n}\n',
    memory: 'listOf(readTags("tea, hot").toList(), readTags("tea, cold"))', memoryText: '[["tea", "hot"], ["tea", "cold"]]',
    fn: (when, a, b) => '{ n -> ' + (when ? 'if (' + when + ') ' + a + ' else ' + b : a) + ' }',
    sorts: ['n.sorted()', 'n', 'n.sortedDescending()', 'n.distinct().sorted()', 'n.sortedBy { it.toString() }', 'n.sortedBy { it * it }', 'n.sort(); n', 'if (n.isEmpty()) listOf(0) else n.sorted()', 'n.sorted().take(5)'].map(b => '{ n -> ' + b + ' }')
  },
  sw: {
    name: 'Swift', language: 'swift', code: swift, todo: () => 'fatalError("not written yet")', body: ['    // your code here\n    ', '\n}'],
    value: (type, v) => type === 'int[][]' ? '[' + v.map(x => '(' + x.join(', ') + ')').join(', ') + ']' : isList(type) ? '[' + v.map(x => q(x)).join(', ') + ']' : q(v),
    text: listText('[', ']', ', '),
    wrap: (code, call) => code + '\n\n' + (call ? 'print(' + call + ')' : '// ' + TRY + 'print(...)') + '\n',
    memory: '[readTags("tea, hot"), readTags("tea, cold")]', memoryText: '[["tea", "hot"], ["tea", "cold"]]',
    fn: (when, a, b) => '{ n in ' + (when ? when + ' ? ' + a + ' : ' + b : a) + ' }',
    sorts: ['n.sorted()', 'n', 'n.sorted(by: >)', 'Set(n).sorted()', 'n.sorted { String($0) < String($1) }', 'n.sorted { abs($0) < abs($1) }', 'n.sort(); return n', 'n.isEmpty ? [0] : n.sorted()', 'Array(n.sorted().prefix(5))'].map(b => '{ (n: inout [Int]) -> [Int] in ' + b + ' }')
  },
  rs: {
    name: 'Rust', language: 'rust', code: rust, snake: true, todo: () => 'todo!()', body: ['    // your code here\n    ', '\n}'],
    value(type, v) {
      if (type === 'int[][]') return '&[' + v.map(x => '(' + x.join(', ') + ')').join(', ') + ']';
      if (type.startsWith('List')) return 'vec![' + v.map(x => q(x) + (isText(type) ? '.to_string()' : '')).join(', ') + ']';
      return isList(type) ? '&[' + v.map(x => q(x)).join(', ') + ']' : q(v);
    },
    text: listText('[', ']', ', '),
    wrap: (code, call) => code + '\n\nfn main() {\n    ' + (call ? 'println!("{:?}", ' + call + ');' : '// ' + TRY + 'println!("{:?}", ...);') + '\n}\n',
    memory: '[read_tags("tea, hot"), read_tags("tea, cold")]', memoryText: '[["tea", "hot"], ["tea", "cold"]]',
    fn: (when, a, b) => '|n| ' + (when ? 'if ' + when + ' { ' + a + ' } else { ' + b + ' }' : a),
    sorts: ['let mut c = n.clone(); c.sort(); c', 'n.clone()', 'let mut c = n.clone(); c.sort(); c.reverse(); c', 'let mut c = n.clone(); c.sort(); c.dedup(); c', 'let mut c = n.clone(); c.sort_by_key(|x| x.to_string()); c', 'let mut c = n.clone(); c.sort_by_key(|x| x.abs()); c',
      'n.sort(); n.clone()', 'let mut c = n.clone(); if c.is_empty() { c.push(0); } c.sort(); c', 'let mut c = n.clone(); c.sort(); c.truncate(5); c'].map(b => '|n| { ' + b + ' }')
  }
};

/** The checks that are no simple call with values: { task: [test cases] }. */
export function specialTests(lang, call) {
  const pair = (a, b, expected, description) => ({ run: call(lang.fn(...a) + ', ' + lang.fn(...b)), expected: String(expected), description });
  const half = [null, 'n / 2'];
  return {
    'c6-memory': () => [{ run: lang.memory, expected: lang.memoryText, description: 'two calls, one after the other' }],
    'c8-sort': () => lang.sorts.map((fn, i) => ({ run: call(fn), expected: String(i === 0), description: ORDER[i] })),
    'c8-shrink': () => [
      pair(['n % 4 == 0', '1', '0'], ['n % 4 == 0 && n % 100 != 0', '1', '0'], 0, 'different right at zero'),
      pair([null, 'n * n'], [null, 'n * 2'], 1, 'the square and the double'),
      pair(half, ['n > 700', '1 + n / 2', 'n / 2'], 701, 'only large numbers are wrong'),
      pair([null, 'n + n'], [null, '2 * n'], -1, 'no difference'),
      pair(['n >= 1000', '1', '0'], [null, '0'], 1000, 'the very last number'),
      pair(['n >= 1001', '1', '0'], [null, '0'], -1, 'numbers after 1000 don\'t count')
    ]
  };
}
