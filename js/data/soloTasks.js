/**
 * Coding tasks of the Solo Gym. Every task exists in ten languages with the same test cases (Python, JavaScript, Java and PHP here, the others in solo/),
 * and one solved version counts (same `alt`, see countUnits in js/engine/core.js).
 *
 * A debugging task has `bug` (the broken program) and `fix`: one entry per bug, [from, to, from, to, …].
 * The solution is the broken program with every fix, so tests/solo.test.js can also check that no bug may stay.
 * A building task has `good`, and `start` or nothing at all (the learner gets an empty file).
 */
import { RUN_LANGUAGES, specialTests } from './solo/languages.js';

const P = String.raw;
export const NAMES = { py: 'Python', js: 'JavaScript', java: 'Java', php: 'PHP' };
const LANGS = { py: 'python', js: 'javascript', java: 'java', php: 'php' };
const EMPTY = {
  py: '# An empty file. Write everything yourself.\n',
  js: '// An empty file. Write everything yourself.\n',
  java: 'import java.util.*;\n\npublic class Main {\n    // An empty class. Write everything yourself.\n\n}\n',
  php: '<?php\n// An empty file. Write everything yourself.\n'
};
const wrapJava = body => 'import java.util.*;\nimport java.util.function.*;\n\npublic class Main {\n' + body.replace(/^(?=.)/gm, '    ') + '\n}\n';
const wrap = (key, code) => key === 'java' ? wrapJava(code) : key === 'php' ? '<?php\n' + code + '\n' : code + '\n';

/** The version of a task in Go, C#, Ruby, Kotlin, Swift or Rust. */
function runVersion(o, key) {
  const lang = RUN_LANGUAGES[key], c = lang.code[o.id], result = o.java[0], own = lang.snake ? o.name[0] : o.name[1];
  const f = lang.method ? lang.method(own) : own, types = o.java.slice(1).map(p => p.slice(0, p.lastIndexOf(' ')));
  const call = args => (lang.prefix || '') + f + '(' + args + ')';
  const source = c.fix ? repaired(c) : c.good;
  const line = source.split('\n').find(l => new RegExp('^(?:public static|def|fun|func|fn)\\b.*\\b' + f + '\\(').test(l));
  const sig = line.replace(/^public /, '').replace(/ (?:\{|=)$/, '');
  const special = specialTests(lang, call)[o.id];
  const tests = (o.cases || []).map(([input, expected, description]) => ({ run: call(input.map((v, i) => lang.value(types[i], v)).join(', ')), expected: lang.text(result, expected), description })).concat(special ? special() : []);
  const wrap = code => lang.wrap(code, tests[0].run, result);
  const open = lang.language === 'csharp' ? line + '\n{\n' : key === 'rb' ? line + '\n' : line.replace(/ (?:\{|=)$/, '') + ' {\n';
  const start = c.bug || c.start || (o.code.py.start && open + lang.body[0] + lang.todo(result) + lang.body[1]);
  return {
    ...common(o, key, lang.name), type: lang.language + '-code', language: lang.language, prompt: promptFor(o, f, sig), functionSignature: sig,
    starterCode: start ? wrap(start) : lang.wrap(lang.empty || (key === 'rb' ? '#' : '//') + ' An empty file. Write everything yourself.', ''),
    solutionCode: wrap(source), testCases: tests
  };
}

/** A JSON value as Java code of the given type, and as the text that the Java grader shows for it. */
const javaValue = (type, v) => {
  if (type.endsWith('[]')) return 'new ' + type + '{' + v.map(x => type === 'int[][]' ? '{' + x.join(', ') + '}' : JSON.stringify(x)).join(', ') + '}';
  if (type.startsWith('List')) return 'new ArrayList<>(List.of(' + v.map(x => JSON.stringify(x)).join(', ') + '))';
  return JSON.stringify(v);
};
const javaText = (type, v) => type.endsWith('[]') ? '{' + v.map(x => JSON.stringify(x)).join(', ') + '}'
  : type.startsWith('List') ? '[' + v.map(x => JSON.stringify(x)).join(', ') + ']' : JSON.stringify(v);
const phpValue = v => Array.isArray(v) ? '[' + v.map(phpValue).join(', ') + ']' : typeof v === 'string' ? "'" + v.replace(/[\\']/g, '\\$&') + "'" : String(v);

/**
 * o: { id, concepts, title, why, prompt, hints, explanation, difficulty, assessment,
 *      name: [snake_case, camelCase], args: 'text, size' (Python and JavaScript), java: [result, 'int[] a', …],
 *      cases: [[args, expected, description], …], more: { py|js|java|php: [test cases of that language] }, code: { py: { good, start } | { bug, fix } } }
 * In the prompt `{f}` is the name of the function and `{sig}` how it is written in the language.
 */
const repaired = c => c.fix.flat().reduce((src, part, i, all) => i % 2 ? src.replace(all[i - 1], () => part) : src, c.bug);
const promptFor = (o, f, sig) => o.prompt.replaceAll('{f}', f).replaceAll('{sig}', sig.replace(/:$/, ''));
const common = (o, key, name) => ({
  id: 'solo-' + o.id + '-' + key, alt: 'solo-' + o.id, track: 'solo', difficulty: o.difficulty || 'medium', concepts: o.concepts, title: o.title + ' (' + name + ')', whyMatters: o.why,
  hints: o.assessment ? [] : o.hints, explanation: o.explanation, ...(o.assessment ? { assessment: true } : {})
});

export function task(o) {
  return Object.keys(NAMES).map(key => {
    const f = key === 'py' ? o.name[0] : o.name[1];
    const types = o.java.slice(1).map(p => p.slice(0, p.lastIndexOf(' ')));
    const names = o.args.split(', ').filter(Boolean);
    const sig = {
      py: `def ${f}(${o.args}):`,
      js: `function ${f}(${o.args.replace(/_(\w)/g, (m, c) => c.toUpperCase())})`,
      java: `static ${o.java[0]} ${f}(${o.java.slice(1).join(', ')})`,
      php: `function ${f}(${names.map(n => '$' + n.replace(/_(\w)/g, (m, c) => c.toUpperCase())).join(', ')})`
    }[key];
    const c = o.code[key];
    const fixed = c.fix ? repaired(c) : c.good;
    const tests = (o.cases || []).map(([input, expected, description]) => key === 'java'
      ? { call: f + '(' + input.map((v, i) => javaValue(types[i], v)).join(', ') + ')', expected: javaText(o.java[0], expected), description }
      : key === 'php' ? { run: 'return ' + f + '(' + input.map(phpValue).join(', ') + ');', expected, description }
        : { input, expected, description }).concat(o.more ? o.more[key] : []);
    return {
      ...common(o, key, NAMES[key]), type: key === 'php' ? 'php-code' : 'code', language: LANGS[key], prompt: promptFor(o, f, sig),
      functionSignature: key === 'java' ? 'public static void main(String[] args)' : sig,
      starterCode: c.bug ? wrap(key, c.bug) : c.start ? wrap(key, c.start) : EMPTY[key],
      solutionCode: wrap(key, fixed), testCases: tests,
      // ▶ Run my code shows the first example.
      ...(key === 'php' && o.cases ? { demo: 'echo json_encode(' + tests[0].run.replace(/^return |;$/g, '') + ');' } : {})
    };
  }).concat(Object.keys(RUN_LANGUAGES).map(key => runVersion(o, key)));
}
/** The broken programs, for the tests: { id, key, bug, fix }. */
export const BROKEN = [];
const T = o => {
  for (const key in o.code) if (o.code[key].fix) BROKEN.push({ id: 'solo-' + o.id + '-' + key, key, bug: o.code[key].bug, fix: o.code[key].fix, wrap: code => wrap(key, code) });
  for (const [key, { code }] of Object.entries(RUN_LANGUAGES)) {
    const c = code[o.id];
    if (c.fix) BROKEN.push({ id: 'solo-' + o.id + '-' + key, key, bug: c.bug, fix: c.fix, wrap: src => RUN_LANGUAGES[key].wrap(src, '') });
  }
  return task(o);
};
/** Every debugging program with all bugs repaired but one: { id, left, src }. The checks must find each of them. */
export const leftBugs = () => BROKEN.filter(b => b.fix.length > 1).flatMap(b => b.fix.map((_, left) => ({
  id: b.id, left: left + 1, src: b.wrap(b.fix.flatMap((pairs, n) => n === left ? [] : pairs).reduce((src, part, i, all) => i % 2 ? src.replace(all[i - 1], () => part) : src, b.bug))
})));

export const SOLO_TASKS = {
  // ---------- 1 Think before you type ----------
  'c1-share': T({
    id: 'c1-share', difficulty: 'easy', concepts: ['examples first', 'planning', 'remainder'], title: 'Split the Bill',
    why: 'Money that disappears while splitting is a classic bug. Four examples on paper prevent it.',
    prompt: 'Friends split a bill. Everybody pays whole rupees, and the payments must add up to **exactly** the bill.\n\nNobody pays more than 1 rupee more than somebody else. If it doesn\'t divide evenly, the people at the **start** of the list pay the extra rupee.\n\nWrite `{sig}`. It gives back a list with one payment for each person. With `0` people the list is empty.\n\n**First write the answers for 100 and 3 people, 7 and 7 people, and 2 and 5 people on paper.** Then type.',
    name: ['fair_share', 'fairShare'], args: 'amount, people', java: ['int[]', 'int amount', 'int people'],
    cases: [[[100, 3], [34, 33, 33], '100 rupees, 3 people'], [[90, 3], [30, 30, 30], 'it divides evenly'], [[2, 5], [1, 1, 0, 0, 0], 'more people than rupees'], [[101, 3], [34, 34, 33], 'two extra rupees'], [[50, 1], [50], 'one person'], [[50, 0], [], 'nobody']],
    hints: ['For 100 and 3: what does everybody pay for sure? How many rupees are left over?', 'The left-over number says how many people pay 1 more.'],
    explanation: 'The remainder of the division is the number of people who pay one rupee more. If you wrote `34 33 33` on paper first, you saw this rule before you typed a line.',
    code: {
      py: { start: 'def fair_share(amount, people):\n    # your code here\n    pass', good: P`def fair_share(amount, people):
    if people == 0:
        return []
    each = amount // people
    extra = amount % people
    return [each + 1 if i < extra else each for i in range(people)]` },
      js: { start: 'function fairShare(amount, people) {\n  // your code here\n}', good: P`function fairShare(amount, people) {
  const payments = [];
  for (let i = 0; i < people; i++) {
    const extra = i < amount % people ? 1 : 0;
    payments.push(Math.floor(amount / people) + extra);
  }
  return payments;
}` },
      java: { start: 'static int[] fairShare(int amount, int people) {\n    // your code here\n    return new int[0];\n}', good: P`static int[] fairShare(int amount, int people) {
    int[] payments = new int[people];
    for (int i = 0; i < people; i++) {
        payments[i] = amount / people + (i < amount % people ? 1 : 0);
    }
    return payments;
}` },
      php: { start: 'function fairShare($amount, $people)\n{\n    // your code here\n}', good: P`function fairShare($amount, $people)
{
    $payments = [];
    for ($i = 0; $i < $people; $i++) {
        $extra = $i < $amount % $people ? 1 : 0;
        $payments[] = intdiv($amount, $people) + $extra;
    }
    return $payments;
}` }
    }
  }),

  // ---------- 3 The bug hunt ----------
  'c3-receipt': T({
    id: 'c3-receipt', concepts: ['halving', 'middle values', 'debugging'], title: 'The Bill That Is Too Small',
    why: 'Real bugs hide in a chain of small functions. You don\'t read them all, you measure in the middle.',
    prompt: 'The shop loses money. A customer sent this order:\n\n```\ntea:2:15\nbun:1:10\ntea:3:15\n```\n\nTwo teas, a bun, and later three more teas. That is 85 rupees, but `{f}` said **55**.\n\n- A line is `name:count:price`.\n- The coupon `TEN` gives 10 percent off (rounded down), from a total of 100 rupees on.\n\nThree helpers do the work, and **one line** is wrong. Print the value after each helper, find the first wrong one, and fix only that line.',
    name: ['receipt', 'receipt'], args: 'lines, coupon', java: ['int', 'String[] lines', 'String coupon'],
    cases: [[[['tea:2:15', 'bun:1:10', 'tea:3:15'], ''], 85, 'the order of the customer'], [[['tea:2:15', 'bun:1:10'], ''], 40, 'every product once'], [[['tea:4:15', 'tea:4:15'], 'TEN'], 108, 'the same line twice, with a coupon'], [[['cake:1:99'], 'TEN'], 99, 'below 100 the coupon does nothing'], [[[], ''], 0, 'an empty order']],
    hints: ['Call the helpers one by one with the order of the customer. Which one gives the first wrong value?', 'The reader is right and the discount is right. What happens to the first tea when the second tea arrives?'],
    explanation: 'The second `tea` line replaced the first one instead of adding to it. Every product once worked, so the shop\'s own test never saw it. You found it by checking the value in the middle, not by reading everything.',
    code: {
      py: { bug: P`def read_line(line):
    name, count, price = line.split(":")
    return name, int(count), int(price)


def subtotal(lines):
    costs = {}
    for line in lines:
        name, count, price = read_line(line)
        costs[name] = count * price
    return sum(costs.values())


def discount(total, coupon):
    if coupon == "TEN" and total >= 100:
        return total * 10 // 100
    return 0


def receipt(lines, coupon):
    total = subtotal(lines)
    return total - discount(total, coupon)`, fix: [['costs[name] = count * price', 'costs[name] = costs.get(name, 0) + count * price']] },
      js: { bug: P`function readLine(line) {
  const [name, count, price] = line.split(":");
  return { name, count: Number(count), price: Number(price) };
}

function subtotal(lines) {
  const costs = {};
  for (const line of lines) {
    const { name, count, price } = readLine(line);
    costs[name] = count * price;
  }
  return Object.values(costs).reduce((a, b) => a + b, 0);
}

function discount(total, coupon) {
  if (coupon === "TEN" && total >= 100) {
    return Math.floor(total * 10 / 100);
  }
  return 0;
}

function receipt(lines, coupon) {
  const total = subtotal(lines);
  return total - discount(total, coupon);
}`, fix: [['costs[name] = count * price', 'costs[name] = (costs[name] ?? 0) + count * price']] },
      java: { bug: P`static int cost(String line) {
    String[] parts = line.split(":");
    return Integer.parseInt(parts[1]) * Integer.parseInt(parts[2]);
}

static int subtotal(String[] lines) {
    Map<String, Integer> costs = new HashMap<>();
    for (String line : lines) {
        String name = line.split(":")[0];
        costs.put(name, cost(line));
    }
    int total = 0;
    for (int value : costs.values()) {
        total += value;
    }
    return total;
}

static int discount(int total, String coupon) {
    if (coupon.equals("TEN") && total >= 100) {
        return total * 10 / 100;
    }
    return 0;
}

static int receipt(String[] lines, String coupon) {
    int total = subtotal(lines);
    return total - discount(total, coupon);
}`, fix: [['costs.put(name, cost(line));', 'costs.put(name, costs.getOrDefault(name, 0) + cost(line));']] },
      php: { bug: P`function parseLine($line)
{
    [$name, $count, $price] = explode(':', $line);
    return [$name, (int) $count, (int) $price];
}

function subtotal($lines)
{
    $costs = [];
    foreach ($lines as $line) {
        [$name, $count, $price] = parseLine($line);
        $costs[$name] = $count * $price;
    }
    return array_sum($costs);
}

function discount($total, $coupon)
{
    if ($coupon === 'TEN' && $total >= 100) {
        return intdiv($total * 10, 100);
    }
    return 0;
}

function receipt($lines, $coupon)
{
    $total = subtotal($lines);
    return $total - discount($total, $coupon);
}`, fix: [['$costs[$name] = $count * $price', '$costs[$name] = ($costs[$name] ?? 0) + $count * $price']] }
    }
  }),

  // ---------- 6 The bug families ----------
  'c6-warmest': T({
    id: 'c6-warmest', difficulty: 'easy', concepts: ['start value', 'ties', 'debugging'], title: 'The Warmest Day in Winter',
    why: 'A start value of 0 is right in summer and wrong in winter. Tests with only friendly numbers never see it.',
    prompt: '`{f}` gives the number of the warmest day. Day 1 is the first number. If two days are equally warm, the **first** one wins.\n\nIn May it worked. In January the hill station reports `day 0`, and a day 0 doesn\'t exist. Another station says that it always names the last of two equal days.\n\n**Find and fix both bugs.** There is always at least one day.',
    name: ['warmest_day', 'warmestDay'], args: 'temps', java: ['int', 'int[] temps'],
    cases: [[[[21, 30, 25]], 2, 'three days in May'], [[[-5, -2, -9]], 2, 'every day below zero'], [[[30, 18, 30]], 1, 'two equal days: the first wins'], [[[-7]], 1, 'one cold day'], [[[0, -1, 0]], 1, 'exactly zero degrees']],
    hints: ['Play computer with `-5, -2, -9`. What is in `best` before the first day?', 'Start with the first day as the best one. And what does `>=` do with an equal day?'],
    explanation: 'Take the first real value as the start, never a number you made up. And `>=` replaces an equal winner, `>` keeps the first one.',
    code: {
      py: { bug: P`def warmest_day(temps):
    best = 0
    day = 0
    for i in range(len(temps)):
        if temps[i] >= best:
            best = temps[i]
            day = i + 1
    return day`, fix: [['best = 0\n    day = 0', 'best = temps[0]\n    day = 1'], ['>= best', '> best']] },
      js: { bug: P`function warmestDay(temps) {
  let best = 0;
  let day = 0;
  for (let i = 0; i < temps.length; i++) {
    if (temps[i] >= best) {
      best = temps[i];
      day = i + 1;
    }
  }
  return day;
}`, fix: [['let best = 0;\n  let day = 0;', 'let best = temps[0];\n  let day = 1;'], ['>= best', '> best']] },
      java: { bug: P`static int warmestDay(int[] temps) {
    int best = 0;
    int day = 0;
    for (int i = 0; i < temps.length; i++) {
        if (temps[i] >= best) {
            best = temps[i];
            day = i + 1;
        }
    }
    return day;
}`, fix: [['int best = 0;\n    int day = 0;', 'int best = temps[0];\n    int day = 1;'], ['>= best', '> best']] },
      php: { bug: P`function warmestDay($temps)
{
    $best = 0;
    $day = 0;
    foreach ($temps as $i => $temp) {
        if ($temp >= $best) {
            $best = $temp;
            $day = $i + 1;
        }
    }
    return $day;
}`, fix: [['$best = 0;\n    $day = 0;', '$best = $temps[0];\n    $day = 1;'], ['>= $best', '> $best']] }
    }
  }),
  'c6-remove': T({
    id: 'c6-remove', concepts: ['changing while looping', 'indexes', 'debugging'], title: 'One Sold-Out Item Stays',
    why: 'Removing from a list while you walk through it skips items. It works in every demo with only one hit.',
    prompt: '`{f}` removes the products with stock `0`. With `3, 0, 5` it works. With `3, 0, 0, 5` one zero stays in the list.\n\nTrace the loop with `3, 0, 0, 5`: write down the position and the list after each round. **Then fix it.**',
    name: ['in_stock', 'inStock'], args: 'stock', java: ['List<Integer>', 'List<Integer> stock'],
    cases: [[[[3, 0, 5]], [3, 5], 'one zero'], [[[3, 0, 0, 5]], [3, 5], 'two zeros side by side'], [[[0, 0, 0]], [], 'everything is sold out'], [[[4, 2]], [4, 2], 'nothing to remove'], [[[]], [], 'an empty shop']],
    hints: ['When position 1 is removed, which item moves to position 1? And which position does the loop look at next?', 'Don\'t remove anything. Collect the items that stay in a new list.'],
    explanation: 'After a removal every later item moves one place forward, but the loop also goes one step forward, so one item is never looked at. A new list with the items to keep has no such trap.',
    code: {
      py: { bug: P`def in_stock(stock):
    for count in stock:
        if count == 0:
            stock.remove(count)
    return stock`, fix: [['    for count in stock:\n        if count == 0:\n            stock.remove(count)\n    return stock', '    return [count for count in stock if count != 0]']] },
      js: { bug: P`function inStock(stock) {
  for (let i = 0; i < stock.length; i++) {
    if (stock[i] === 0) {
      stock.splice(i, 1);
    }
  }
  return stock;
}`, fix: [['  for (let i = 0; i < stock.length; i++) {\n    if (stock[i] === 0) {\n      stock.splice(i, 1);\n    }\n  }\n  return stock;', '  return stock.filter(count => count !== 0);']] },
      java: { bug: P`static List<Integer> inStock(List<Integer> stock) {
    for (int i = 0; i < stock.size(); i++) {
        if (stock.get(i) == 0) {
            stock.remove(i);
        }
    }
    return stock;
}`, fix: [['    for (int i = 0; i < stock.size(); i++) {\n        if (stock.get(i) == 0) {\n            stock.remove(i);\n        }\n    }\n    return stock;', '    List<Integer> kept = new ArrayList<>();\n    for (int count : stock) {\n        if (count != 0) {\n            kept.add(count);\n        }\n    }\n    return kept;']] },
      php: { bug: P`function inStock($stock)
{
    for ($i = 0; $i < count($stock); $i++) {
        if ($stock[$i] === 0) {
            array_splice($stock, $i, 1);
        }
    }
    return $stock;
}`, fix: [['    for ($i = 0; $i < count($stock); $i++) {\n        if ($stock[$i] === 0) {\n            array_splice($stock, $i, 1);\n        }\n    }\n    return $stock;', '    $kept = [];\n    foreach ($stock as $count) {\n        if ($count !== 0) {\n            $kept[] = $count;\n        }\n    }\n    return $kept;']] }
    }
  }),
  'c6-scores': T({
    id: 'c6-scores', concepts: ['types', 'sorting', 'debugging'], title: 'Why Is 9 Better Than 100?',
    why: 'Values from files, forms and web pages arrive as text. Text sorts like a dictionary, not like numbers.',
    prompt: 'The scores of a game come from a file, so they are **text**: `"9"`, `"100"`, `"25"`.\n\n`{f}` should give the same texts back, highest score first. Now the player with 9 points stands above the one with 100.\n\nCheck the type of the values, then **fix the sort**. The result still holds texts.',
    name: ['ranking', 'ranking'], args: 'scores', java: ['List<String>', 'List<String> scores'],
    cases: [[[['9', '100', '25']], ['100', '25', '9'], 'one, two and three digits'], [[['30', '20', '10']], ['30', '20', '10'], 'the same number of digits'], [[['5', '-1', '0']], ['5', '0', '-1'], 'a negative score'], [[['7', '70', '7']], ['70', '7', '7'], 'the same score twice'], [[[]], [], 'nobody has played']],
    hints: ['In a dictionary "b" comes after "aaa". Which text comes first: "9" or "100"?', 'Compare the numbers, but keep the texts: tell the sort to turn each text into a number for the comparison.'],
    explanation: 'Texts are compared letter by letter, so "9" beats "100" because 9 is larger than 1. Print the type of a value as well as the value: `9` and `"9"` look the same on the screen.',
    code: {
      py: { bug: P`def ranking(scores):
    return sorted(scores, reverse=True)`, fix: [['sorted(scores, reverse=True)', 'sorted(scores, key=int, reverse=True)']] },
      js: { bug: P`function ranking(scores) {
  return [...scores].sort().reverse();
}`, fix: [['.sort().reverse()', '.sort((a, b) => Number(b) - Number(a))']] },
      java: { bug: P`static List<String> ranking(List<String> scores) {
    List<String> sorted = new ArrayList<>(scores);
    sorted.sort(Comparator.reverseOrder());
    return sorted;
}`, fix: [['Comparator.reverseOrder()', '(a, b) -> Integer.parseInt(b) - Integer.parseInt(a)']] },
      php: { bug: P`function ranking($scores)
{
    rsort($scores, SORT_STRING);
    return $scores;
}`, fix: [['rsort($scores, SORT_STRING)', 'rsort($scores, SORT_NUMERIC)']] }
    }
  }),
  'c6-seats': T({
    id: 'c6-seats', concepts: ['shared reference', 'grid', 'debugging'], title: 'One Booking Fills the Whole Hall',
    why: 'Two names for the same list is the bug that makes people doubt their computer.',
    prompt: '`{f}` draws a hall. `.` is a free seat and `X` is taken. `taken` holds pairs of row and seat, both counted from 0.\n\nFor 2 rows with 3 seats and one booking in row 0, seat 1 we want `.X.` and `...`. We get `.X.` **twice**: one booking fills that seat in every row.\n\nHow many rows does the program really create? **Fix it.**',
    name: ['seat_map', 'seatMap'], args: 'rows, seats, taken', java: ['List<String>', 'int rows', 'int seats', 'int[][] taken'],
    cases: [[[2, 3, [[0, 1]]], ['.X.', '...'], 'one booking'], [[3, 2, [[0, 0], [2, 1]]], ['X.', '..', '.X'], 'two bookings in different rows'], [[2, 2, []], ['..', '..'], 'an empty hall'], [[1, 3, [[0, 0], [0, 2]]], ['X.X'], 'one row']],
    hints: ['Change one row and print all of them. If all change, there is only one row with many names.', 'Create a **new** row inside the loop, once for each row of the hall.'],
    explanation: 'The program made one row and put it into the hall several times. Every place showed the same row, so a change was visible everywhere. Make a new row for each place.',
    code: {
      py: { bug: P`def seat_map(rows, seats, taken):
    hall = [["."] * seats] * rows
    for row, seat in taken:
        hall[row][seat] = "X"
    return ["".join(row) for row in hall]`, fix: [['[["."] * seats] * rows', '[["."] * seats for _ in range(rows)]']] },
      js: { bug: P`function seatMap(rows, seats, taken) {
  const hall = Array(rows).fill(Array(seats).fill("."));
  for (const [row, seat] of taken) {
    hall[row][seat] = "X";
  }
  return hall.map(row => row.join(""));
}`, fix: [['Array(rows).fill(Array(seats).fill("."))', 'Array.from({ length: rows }, () => Array(seats).fill("."))']] },
      java: { bug: P`static List<String> seatMap(int rows, int seats, int[][] taken) {
    char[][] hall = new char[rows][];
    char[] empty = new char[seats];
    Arrays.fill(empty, '.');
    for (int i = 0; i < rows; i++) {
        hall[i] = empty;
    }
    for (int[] place : taken) {
        hall[place[0]][place[1]] = 'X';
    }
    List<String> lines = new ArrayList<>();
    for (char[] row : hall) {
        lines.add(new String(row));
    }
    return lines;
}`, fix: [['hall[i] = empty;', 'hall[i] = empty.clone();']] },
      php: { bug: P`function seatMap($rows, $seats, $taken)
{
    $hall = [];
    $empty = array_fill(0, $seats, '.');
    for ($i = 0; $i < $rows; $i++) {
        $hall[] = &$empty;
    }
    foreach ($taken as [$row, $seat]) {
        $hall[$row][$seat] = 'X';
    }
    return array_map(fn($row) => implode('', $row), $hall);
}`, fix: [['$hall[] = &$empty;', '$hall[] = $empty;']] }
    }
  }),
  'c6-paise': T({
    id: 'c6-paise', concepts: ['rounding', 'money', 'debugging'], title: 'The Missing Paisa',
    why: 'Computers store most decimal numbers as "almost" that number. Cutting off an "almost" loses a coin.',
    prompt: '`{f}` turns a price like `"19.99"` into paise, so `1999`. The bookkeeper complains: some prices are one paisa too low, for example `"19.99"` gives **1998**. Most prices are fine.\n\nPrint the value **before** it is cut to a whole number. **Then fix it.** Prices have at most two digits after the point.',
    name: ['to_paise', 'toPaise'], args: 'price', java: ['int', 'String price'],
    cases: [[['19.99'], 1999, 'the price from the complaint'], [['0.29'], 29, 'less than one rupee'], [['5'], 500, 'no point at all'], [['4.35'], 435, 'another almost-number'], [['1.50'], 150, 'a price that always worked'], [['0'], 0, 'free']],
    hints: ['The result before the cut is something like 1998.9999999999998.', 'Your language has a function that goes to the **nearest** whole number.'],
    explanation: '19.99 can\'t be stored exactly, so times 100 gives 1998.9999999999998. Cutting off the end gives 1998, rounding gives 1999. For amounts you add up all day, keep whole paise from the start.',
    code: {
      py: { bug: 'def to_paise(price):\n    return int(float(price) * 100)', fix: [['int(float(price) * 100)', 'round(float(price) * 100)']] },
      js: { bug: 'function toPaise(price) {\n  return Math.floor(Number(price) * 100);\n}', fix: [['Math.floor', 'Math.round']] },
      java: { bug: 'static int toPaise(String price) {\n    return (int) (Double.parseDouble(price) * 100);\n}', fix: [['(int) (Double.parseDouble(price) * 100)', '(int) Math.round(Double.parseDouble(price) * 100)']] },
      php: { bug: 'function toPaise($price)\n{\n    return (int) ((float) $price * 100);\n}', fix: [['(int) ((float) $price * 100)', '(int) round((float) $price * 100)']] }
    }
  }),
  'c6-memory': T({
    id: 'c6-memory', concepts: ['state between calls', 'scope', 'debugging'], title: 'It Works Only Once',
    why: 'A function that remembers the last call passes its first test and fails in the real program, where it runs a thousand times.',
    prompt: '`{f}` reads tags from a text like `"Tea, hot , tea"`. It gives each tag once, in small letters, in the order of the text: `tea`, `hot`.\n\nThe first call is always right. In the running shop the second product suddenly has the tags of the first one missing or mixed in.\n\nWhat stays alive between two calls? **Fix it.**',
    name: ['read_tags', 'readTags'], args: 'text', java: ['List<String>', 'String text'],
    cases: [[['Tea, hot , tea'], ['tea', 'hot'], 'one call'], [[''], [], 'no text, no tags'], [[' , sweet'], ['sweet'], 'an empty tag is ignored']],
    more: {
      py: [{ call: '[read_tags("tea, hot"), read_tags("tea, cold")]', expected: [['tea', 'hot'], ['tea', 'cold']], description: 'two calls, one after the other' }],
      js: [{ runCode: 'const a = readTags("tea, hot").slice(); return [a, readTags("tea, cold")];', expected: [['tea', 'hot'], ['tea', 'cold']], description: 'two calls, one after the other' }],
      java: [{ setup: 'var first = new ArrayList<>(readTags("tea, hot"));', call: 'first + " " + readTags("tea, cold")', expected: '"[tea, hot] [tea, cold]"', description: 'two calls, one after the other' }],
      php: [{ run: 'return [readTags("tea, hot"), readTags("tea, cold")];', expected: [['tea', 'hot'], ['tea', 'cold']], description: 'two calls, one after the other' }]
    },
    hints: ['Call the function twice with the same text and compare the two results.', 'The list is created once, outside of the work of one call. Create it new in every call.'],
    explanation: 'The list lived longer than the call. In Python it was a default value, in PHP a `static` variable, in the other languages a variable outside of the function. Always test a function twice in a row.',
    code: {
      py: { bug: P`def read_tags(text, tags=[]):
    for part in text.split(","):
        tag = part.strip().lower()
        if tag != "" and tag not in tags:
            tags.append(tag)
    return tags`, fix: [['text, tags=[]):', 'text):\n    tags = []']] },
      js: { bug: P`const tags = [];

function readTags(text) {
  for (const part of text.split(",")) {
    const tag = part.trim().toLowerCase();
    if (tag !== "" && !tags.includes(tag)) {
      tags.push(tag);
    }
  }
  return tags;
}`, fix: [['const tags = [];\n\n', '', 'function readTags(text) {', 'function readTags(text) {\n  const tags = [];']] },
      java: { bug: P`static List<String> tags = new ArrayList<>();

static List<String> readTags(String text) {
    for (String part : text.split(",")) {
        String tag = part.trim().toLowerCase();
        if (!tag.isEmpty() && !tags.contains(tag)) {
            tags.add(tag);
        }
    }
    return tags;
}`, fix: [['static List<String> tags = new ArrayList<>();\n\n', '', 'readTags(String text) {', 'readTags(String text) {\n    List<String> tags = new ArrayList<>();']] },
      php: { bug: P`function readTags($text)
{
    static $tags = [];
    foreach (explode(',', $text) as $part) {
        $tag = strtolower(trim($part));
        if ($tag !== '' && !in_array($tag, $tags, true)) {
            $tags[] = $tag;
        }
    }
    return $tags;
}`, fix: [['static $tags = [];', '$tags = [];']] }
    }
  }),

  // ---------- 7 Only a symptom ----------
  'c7-parking': T({
    id: 'c7-parking', difficulty: 'hard', concepts: ['several bugs', 'boundaries', 'order of rules'], title: 'The Angry Drivers',
    why: 'This is how bugs really arrive: three angry messages, no line number, and more bugs than messages.',
    prompt: 'The parking house has these rules:\n\n- Times look like `"09:15"`. If the exit is earlier than the entry, the car left on the **next day**.\n- Up to 30 minutes is free. Exactly 30 is still free.\n- After that it costs 20 rupees for every **started** hour, counted from the entry.\n- The price is never more than 120 rupees.\n- Members pay half of **that** price.\n\nThree messages came in:\n\n1. "I came at 23:00, left at 01:00 and paid nothing. Is that right?"\n2. The manager: "A car stood here for 90 minutes and paid only 20."\n3. "I\'m a member. Ten hours cost me 100 rupees. My friend, who isn\'t a member, paid 120."\n\n**Repair `{f}`.** Follow the rules, not only the messages: there is one more bug that nobody has reported.',
    name: ['parking_fee', 'parkingFee'], args: 'entry, leave, member', java: ['int', 'String entry', 'String leave', 'boolean member'],
    cases: [[['09:00', '09:20', false], 0, '20 minutes'], [['23:00', '01:00', false], 40, 'over midnight'], [['10:00', '11:30', false], 40, '90 minutes are two started hours'], [['08:00', '18:00', true], 60, 'a member for ten hours'], [['08:00', '18:00', false], 120, 'ten hours without a card'], [['12:00', '12:30', false], 0, 'exactly 30 minutes'], [['12:00', '12:31', false], 20, '31 minutes'], [['12:00', '13:00', true], 10, 'a member for exactly one hour']],
    hints: ['Take one message at a time. Write down the minutes, the hours and the price for it, and compare them with the printed values.', 'Bugs live here: the minutes after midnight, the number of hours, the order of "at most 120" and "half".', 'Now test the edges of every rule: 29, 30 and 31 minutes.'],
    explanation: 'Four bugs: minutes below zero after midnight, hours rounded down, the member\'s half taken before the limit, and `<` instead of `<=` at 30 minutes. The last one was hidden by the wrong rounding and appeared only after you repaired that. So run all checks again after every fix.',
    code: {
      py: { bug: P`def minutes_of(time):
    hours, minutes = time.split(":")
    return int(hours) * 60 + int(minutes)


def stay(entry, leave):
    return minutes_of(leave) - minutes_of(entry)


def price(minutes, member):
    if minutes < 30:
        return 0
    amount = minutes // 60 * 20
    if member:
        amount = amount // 2
    return min(amount, 120)


def parking_fee(entry, leave, member):
    return price(stay(entry, leave), member)`, fix: [
        ['return minutes_of(leave) - minutes_of(entry)', 'return (minutes_of(leave) - minutes_of(entry)) % (24 * 60)'],
        ['minutes < 30', 'minutes <= 30'],
        ['minutes // 60 * 20', '(minutes + 59) // 60 * 20'],
        ['    if member:\n        amount = amount // 2\n    return min(amount, 120)', '    amount = min(amount, 120)\n    return amount // 2 if member else amount']] },
      js: { bug: P`function minutesOf(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function stay(entry, leave) {
  return minutesOf(leave) - minutesOf(entry);
}

function price(minutes, member) {
  if (minutes < 30) return 0;
  let amount = Math.floor(minutes / 60) * 20;
  if (member) amount = amount / 2;
  return Math.min(amount, 120);
}

function parkingFee(entry, leave, member) {
  return price(stay(entry, leave), member);
}`, fix: [
        ['return minutesOf(leave) - minutesOf(entry);', 'const minutes = minutesOf(leave) - minutesOf(entry);\n  return minutes < 0 ? minutes + 24 * 60 : minutes;'],
        ['minutes < 30', 'minutes <= 30'],
        ['Math.floor(minutes / 60)', 'Math.ceil(minutes / 60)'],
        ['  if (member) amount = amount / 2;\n  return Math.min(amount, 120);', '  amount = Math.min(amount, 120);\n  return member ? amount / 2 : amount;']] },
      java: { bug: P`static int minutesOf(String time) {
    String[] parts = time.split(":");
    return Integer.parseInt(parts[0]) * 60 + Integer.parseInt(parts[1]);
}

static int stay(String entry, String leave) {
    return minutesOf(leave) - minutesOf(entry);
}

static int price(int minutes, boolean member) {
    if (minutes < 30) return 0;
    int amount = minutes / 60 * 20;
    if (member) amount = amount / 2;
    return Math.min(amount, 120);
}

static int parkingFee(String entry, String leave, boolean member) {
    return price(stay(entry, leave), member);
}`, fix: [
        ['return minutesOf(leave) - minutesOf(entry);', 'int minutes = minutesOf(leave) - minutesOf(entry);\n    return minutes < 0 ? minutes + 24 * 60 : minutes;'],
        ['minutes < 30', 'minutes <= 30'],
        ['minutes / 60 * 20', '(minutes + 59) / 60 * 20'],
        ['    if (member) amount = amount / 2;\n    return Math.min(amount, 120);', '    amount = Math.min(amount, 120);\n    return member ? amount / 2 : amount;']] },
      php: { bug: P`function minutesOf($time)
{
    [$hours, $minutes] = explode(':', $time);
    return (int) $hours * 60 + (int) $minutes;
}

function stay($entry, $leave)
{
    return minutesOf($leave) - minutesOf($entry);
}

function price($minutes, $member)
{
    if ($minutes < 30) {
        return 0;
    }
    $amount = intdiv($minutes, 60) * 20;
    if ($member) {
        $amount = intdiv($amount, 2);
    }
    return min($amount, 120);
}

function parkingFee($entry, $leave, $member)
{
    return price(stay($entry, $leave), $member);
}`, fix: [
        ['return minutesOf($leave) - minutesOf($entry);', '$minutes = minutesOf($leave) - minutesOf($entry);\n    return $minutes < 0 ? $minutes + 24 * 60 : $minutes;'],
        ['$minutes < 30', '$minutes <= 30'],
        ['intdiv($minutes, 60)', 'intdiv($minutes + 59, 60)'],
        ['    if ($member) {\n        $amount = intdiv($amount, 2);\n    }\n    return min($amount, 120);', '    $amount = min($amount, 120);\n    return $member ? intdiv($amount, 2) : $amount;']] }
    }
  }),
  'c7-room': T({
    id: 'c7-room', difficulty: 'hard', concepts: ['several bugs', 'intervals', 'hidden assumptions'], title: 'The Room That Is Never Free',
    why: 'Code often relies on something nobody wrote down, such as "the list is sorted". One day it isn\'t.',
    prompt: 'A clinic has one treatment room. `{f}` gives the first hour at which a treatment of `length` hours fits, or `-1`.\n\n- `bookings` holds pairs of start and end. `[9, 11]` means: busy from 9, free again at 11. **They come in any order and may overlap.**\n- The clinic opens at `opens` and closes at `closes`. A treatment may end exactly at closing time.\n\nThe front desk writes:\n\n1. "The whole afternoon is empty, but the program says there is no place."\n2. "There is a gap of exactly 2 hours, I need 2 hours, and it skips the gap."\n3. "It gave me a time in the middle of a long booking."\n\n**Repair the program** until every rule holds.',
    name: ['first_free', 'firstFree'], args: 'bookings, length, opens, closes', java: ['int', 'int[][] bookings', 'int length', 'int opens', 'int closes'],
    cases: [[[[[9, 11]], 2, 9, 17], 11, 'the empty afternoon'], [[[[9, 10], [12, 17]], 2, 9, 17], 10, 'a gap of exactly the right size'], [[[[9, 15], [10, 11]], 2, 9, 17], 15, 'a short booking inside a long one'], [[[[14, 17], [9, 12]], 2, 9, 17], 12, 'bookings in any order'], [[[[9, 16]], 2, 9, 17], -1, 'only one hour is left'], [[[], 8, 9, 17], 9, 'no bookings, a whole day'], [[[[10, 12]], 1, 9, 17], 9, 'free before the first booking'], [[[[9, 17]], 1, 9, 17], -1, 'fully booked']],
    hints: ['Draw the day as a line and mark the bookings. What is the value of `time` after each booking?', 'What does the program do after the **last** booking?', 'For the long booking: after `[9, 15]` and `[10, 11]`, can the room be free at 11?', 'Does the program work if the first booking in the list is the latest one of the day?'],
    explanation: 'Four bugs: the gap after the last booking was forgotten, `>` instead of `>=`, the time went backwards after a short booking inside a long one, and the program silently expected a sorted list. Hidden expectations are bugs that wait. Sort the list, or say so loudly.',
    code: {
      py: { bug: P`def first_free(bookings, length, opens, closes):
    time = opens
    for start, end in bookings:
        if start - time > length:
            return time
        time = end
    return -1`, fix: [['in bookings:', 'in sorted(bookings):'], ['> length', '>= length'], ['time = end', 'time = max(time, end)'], ['return -1', 'return time if closes - time >= length else -1']] },
      js: { bug: P`function firstFree(bookings, length, opens, closes) {
  let time = opens;
  for (const [start, end] of bookings) {
    if (start - time > length) return time;
    time = end;
  }
  return -1;
}`, fix: [['of bookings)', 'of [...bookings].sort((a, b) => a[0] - b[0]))'], ['> length', '>= length'], ['time = end', 'time = Math.max(time, end)'], ['return -1', 'return closes - time >= length ? time : -1']] },
      java: { bug: P`static int firstFree(int[][] bookings, int length, int opens, int closes) {
    int time = opens;
    for (int[] booking : bookings) {
        if (booking[0] - time > length) return time;
        time = booking[1];
    }
    return -1;
}`, fix: [['int time = opens;', 'Arrays.sort(bookings, (a, b) -> a[0] - b[0]);\n    int time = opens;'], ['> length', '>= length'], ['time = booking[1]', 'time = Math.max(time, booking[1])'], ['return -1', 'return closes - time >= length ? time : -1']] },
      php: { bug: P`function firstFree($bookings, $length, $opens, $closes)
{
    $time = $opens;
    foreach ($bookings as [$start, $end]) {
        if ($start - $time > $length) {
            return $time;
        }
        $time = $end;
    }
    return -1;
}`, fix: [['$time = $opens;', 'sort($bookings);\n    $time = $opens;'], ['> $length', '>= $length'], ['$time = $end', '$time = max($time, $end)'], ['return -1', 'return $closes - $time >= $length ? $time : -1']] }
    }
  }),
  'c7-report': T({
    id: 'c7-report', difficulty: 'hard', concepts: ['several bugs', 'dirty data', 'sorting'], title: 'The Report With Two Teas',
    why: 'Half of all bugs in reports come from the data: spaces, capital letters, empty lines.',
    prompt: 'Each line of a sales file is `name, count, price`. `{f}` gives one text for each product with its total, like `"tea: 75"`.\n\n- `Tea`, `tea` and ` TEA ` are the same product. The report shows small letters.\n- Empty lines are ignored, also lines with only spaces.\n- The highest total comes first. Equal totals are in the order of the alphabet.\n\nThe owner says: "Yesterday it crashed. Today tea is in there twice. And bun and cake sold equally well, but cake is first."\n\n**Repair the program.**',
    name: ['sales_report', 'salesReport'], args: 'lines', java: ['List<String>', 'String[] lines'],
    cases: [[[['tea, 3, 15', 'bun, 1, 10']], ['tea: 45', 'bun: 10'], 'a clean file'], [[['tea, 1, 15', 'Tea, 2, 15', ' TEA , 2, 15']], ['tea: 75'], 'three ways to write tea'], [[['tea, 1, 15', '', '   ']], ['tea: 15'], 'empty lines'], [[['cake, 1, 30', 'bun, 3, 10']], ['bun: 30', 'cake: 30'], 'equal totals'], [[['rusk, 1, 20', 'bun, 1, 20', 'milk, 1, 20', 'apple, 1, 20', 'puff, 1, 20', 'cake, 1, 20', 'egg, 1, 20']], ['apple: 20', 'bun: 20', 'cake: 20', 'egg: 20', 'milk: 20', 'puff: 20', 'rusk: 20'], 'seven equal totals'], [[['bun, 1, 9', 'tea, 1, 100']], ['tea: 100', 'bun: 9'], 'the highest total first'], [[[]], [], 'an empty file']],
    hints: ['Give the program one dirty line at a time: only spaces, then only capital letters.', 'Clean a value at the place where it enters the program, once.', 'Compare the total first. Only if it is equal, compare the names, and in the other direction.'],
    explanation: 'Clean data at the door: cut the spaces, then make the letters small, then check if anything is left. And a sort with two rules needs a direction for each of them.',
    code: {
      py: { bug: P`def sales_report(lines):
    totals = {}
    for line in lines:
        if line == "":
            continue
        name, count, price = line.split(",")
        name = name.strip()
        totals[name] = totals.get(name, 0) + int(count) * int(price)
    rows = sorted(totals.items(), key=lambda row: (row[1], row[0]), reverse=True)
    return [f"{name}: {total}" for name, total in rows]`, fix: [['line == ""', 'line.strip() == ""'], ['name.strip()', 'name.strip().lower()'], ['(row[1], row[0]), reverse=True', '(-row[1], row[0])']] },
      js: { bug: P`function salesReport(lines) {
  const totals = new Map();
  for (const line of lines) {
    if (line === "") continue;
    const parts = line.split(",").map(part => part.trim());
    const name = parts[0];
    const cost = Number(parts[1]) * Number(parts[2]);
    totals.set(name, (totals.get(name) ?? 0) + cost);
  }
  return [...totals]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1))
    .map(([name, total]) => name + ": " + total);
}`, fix: [['line === ""', 'line.trim() === ""'], ['name = parts[0]', 'name = parts[0].toLowerCase()'], ['? 1 : -1', '? -1 : 1']] },
      java: { bug: P`static List<String> salesReport(String[] lines) {
    Map<String, Integer> totals = new HashMap<>();
    for (String line : lines) {
        if (line.isEmpty()) continue;
        String[] parts = line.split(",");
        String name = parts[0].trim();
        int cost = Integer.parseInt(parts[1].trim()) * Integer.parseInt(parts[2].trim());
        totals.put(name, totals.getOrDefault(name, 0) + cost);
    }
    List<String> names = new ArrayList<>(totals.keySet());
    names.sort((a, b) -> {
        int difference = totals.get(b) - totals.get(a);
        return difference != 0 ? difference : b.compareTo(a);
    });
    List<String> report = new ArrayList<>();
    for (String name : names) {
        report.add(name + ": " + totals.get(name));
    }
    return report;
}`, fix: [['line.isEmpty()', 'line.trim().isEmpty()'], ['parts[0].trim()', 'parts[0].trim().toLowerCase()'], ['b.compareTo(a)', 'a.compareTo(b)']] },
      php: { bug: P`function salesReport($lines)
{
    $totals = [];
    foreach ($lines as $line) {
        if ($line === '') {
            continue;
        }
        [$name, $count, $price] = explode(',', $line);
        $name = trim($name);
        $totals[$name] = ($totals[$name] ?? 0) + (int) $count * (int) $price;
    }
    uksort($totals, fn($a, $b) => $totals[$b] <=> $totals[$a] ?: strcmp($b, $a));
    $report = [];
    foreach ($totals as $name => $total) {
        $report[] = "$name: $total";
    }
    return $report;
}`, fix: [["$line === ''", "trim($line) === ''"], ['$name = trim($name)', '$name = strtolower(trim($name))'], ['strcmp($b, $a)', 'strcmp($a, $b)']] }
    }
  }),

  // ---------- 8 Tests that catch ----------
  'c8-sort': T({
    id: 'c8-sort', difficulty: 'hard', concepts: ['writing tests', 'edge cases', 'functions as values'], title: 'Trust No Sort',
    why: 'If you can write a check that catches every wrong version, you no longer need anybody to tell you that your code is right.',
    prompt: 'Your program gets a **sort function from somebody else**. Write `{sig}`. It says true if that function really works, and false if not.\n\nA good sort gives a list with the same numbers in rising order and **doesn\'t change** the list that you gave it.\n\nThink of the lists that you try it with. Eight wrong versions are waiting, and each one makes a different mistake. You may use the sort of your language to know the right answer.',
    name: ['good_sort', 'goodSort'], args: 'sort', java: ['boolean', 'UnaryOperator<int[]> sort'],
    more: {
      py: [['sorted', true, 'a sort that works'], ['lambda n: n', false, 'gives the list back as it is'], ['lambda n: sorted(n, reverse=True)', false, 'sorts the wrong way round'], ['lambda n: sorted(set(n))', false, 'loses numbers that appear twice'], ['lambda n: sorted(n, key=str)', false, 'sorts like text: 10 before 9'], ['lambda n: sorted(n, key=abs)', false, 'ignores the minus sign'], ['lambda n: n.sort() or n', false, 'changes your list'], ['lambda n: sorted(n) or [0]', false, 'gives a zero for an empty list'], ['lambda n: sorted(n)[:5]', false, 'forgets everything after five numbers']]
        .map(([fn, expected, description]) => ({ call: 'good_sort(' + fn + ')', expected, description })),
      js: [['n => [...n].sort((a, b) => a - b)', true, 'a sort that works'], ['n => n', false, 'gives the list back as it is'], ['n => [...n].sort((a, b) => b - a)', false, 'sorts the wrong way round'], ['n => [...new Set(n)].sort((a, b) => a - b)', false, 'loses numbers that appear twice'], ['n => [...n].sort()', false, 'sorts like text: 10 before 9'], ['n => [...n].sort((a, b) => Math.abs(a) - Math.abs(b))', false, 'ignores the minus sign'], ['n => n.sort((a, b) => a - b)', false, 'changes your list'], ['n => n.length ? [...n].sort((a, b) => a - b) : [0]', false, 'gives a zero for an empty list'], ['n => [...n].sort((a, b) => a - b).slice(0, 5)', false, 'forgets everything after five numbers']]
        .map(([fn, expected, description]) => ({ runCode: 'return goodSort(' + fn + ');', expected, description })),
      java: [['n -> { int[] c = n.clone(); Arrays.sort(c); return c; }', true, 'a sort that works'], ['n -> n', false, 'gives the list back as it is'], ['n -> { int[] c = n.clone(); Arrays.sort(c); int[] r = new int[c.length]; for (int i = 0; i < c.length; i++) r[i] = c[c.length - 1 - i]; return r; }', false, 'sorts the wrong way round'], ['n -> { int[] c = n.clone(); Arrays.sort(c); int k = 0; for (int i = 0; i < c.length; i++) if (i == 0 || c[i] != c[i - 1]) c[k++] = c[i]; return Arrays.copyOf(c, k); }', false, 'loses numbers that appear twice'], ['n -> { List<String> t = new ArrayList<>(); for (int x : n) t.add("" + x); Collections.sort(t); int[] c = new int[n.length]; for (int i = 0; i < c.length; i++) c[i] = Integer.parseInt(t.get(i)); return c; }', false, 'sorts like text: 10 before 9'], ['n -> { List<Integer> t = new ArrayList<>(); for (int x : n) t.add(x); t.sort((a, b) -> Math.abs(a) - Math.abs(b)); int[] c = new int[n.length]; for (int i = 0; i < c.length; i++) c[i] = t.get(i); return c; }', false, 'ignores the minus sign'], ['n -> { Arrays.sort(n); return n; }', false, 'changes your list'], ['n -> { int[] c = n.length == 0 ? new int[1] : n.clone(); Arrays.sort(c); return c; }', false, 'gives a zero for an empty list'], ['n -> { int[] c = n.clone(); Arrays.sort(c); return Arrays.copyOf(c, Math.min(5, c.length)); }', false, 'forgets everything after five numbers']]
        .map(([fn, expected, description]) => ({ call: 'goodSort(' + fn + ')', expected: String(expected), description })),
      php: [['function ($n) { sort($n); return $n; }', true, 'a sort that works'], ['fn($n) => $n', false, 'gives the list back as it is'], ['function ($n) { rsort($n); return $n; }', false, 'sorts the wrong way round'], ['function ($n) { $n = array_unique($n); sort($n); return $n; }', false, 'loses numbers that appear twice'], ['function ($n) { sort($n, SORT_STRING); return $n; }', false, 'sorts like text: 10 before 9'], ['function ($n) { usort($n, fn($a, $b) => abs($a) <=> abs($b)); return $n; }', false, 'ignores the minus sign'], ['function (&$n) { sort($n); return $n; }', false, 'changes your list'], ['function ($n) { sort($n); return $n ?: [0]; }', false, 'gives a zero for an empty list'], ['function ($n) { sort($n); return array_slice($n, 0, 5); }', false, 'forgets everything after five numbers']]
        .map(([fn, expected, description]) => ({ run: 'return goodSort(' + fn + ');', expected, description }))
    },
    hints: ['One list is not enough. Try: numbers that appear twice, negative numbers, 9 next to 10, an empty list, more than five numbers.', 'Keep a copy of your list. After the call compare the original with the copy.', 'The answer is false as soon as one list goes wrong, and true only at the very end.'],
    explanation: 'Each list in your check catches another family of mistakes. Two questions made it strong: is the result right, and did the function touch something it shouldn\'t?',
    code: {
      py: { start: 'def good_sort(sort):\n    return sort([3, 1, 2]) == [1, 2, 3]', good: P`def good_sort(sort):
    for numbers in [[3, 1, 2], [2, 2, 1], [10, 9, 100], [-5, 3, -1], [], [7, 6, 5, 4, 3, 2, 1]]:
        copy = list(numbers)
        result = sort(numbers)
        if result != sorted(copy) or numbers != copy:
            return False
    return True` },
      js: { start: 'function goodSort(sort) {\n  return String(sort([3, 1, 2])) === "1,2,3";\n}', good: P`function goodSort(sort) {
  const lists = [[3, 1, 2], [2, 2, 1], [10, 9, 100], [-5, 3, -1], [], [7, 6, 5, 4, 3, 2, 1]];
  for (const numbers of lists) {
    const copy = [...numbers];
    const right = [...numbers].sort((a, b) => a - b);
    const result = sort(numbers);
    if (JSON.stringify(result) !== JSON.stringify(right)) return false;
    if (JSON.stringify(numbers) !== JSON.stringify(copy)) return false;
  }
  return true;
}` },
      java: { start: 'static boolean goodSort(UnaryOperator<int[]> sort) {\n    int[] result = sort.apply(new int[]{3, 1, 2});\n    return Arrays.equals(result, new int[]{1, 2, 3});\n}', good: P`static boolean goodSort(UnaryOperator<int[]> sort) {
    int[][] lists = {{3, 1, 2}, {2, 2, 1}, {10, 9, 100}, {-5, 3, -1}, {}, {7, 6, 5, 4, 3, 2, 1}};
    for (int[] numbers : lists) {
        int[] copy = numbers.clone();
        int[] right = numbers.clone();
        Arrays.sort(right);
        int[] result = sort.apply(numbers);
        if (!Arrays.equals(result, right) || !Arrays.equals(numbers, copy)) return false;
    }
    return true;
}` },
      php: { start: 'function goodSort($sort)\n{\n    $numbers = [3, 1, 2];\n    return $sort($numbers) === [1, 2, 3];\n}', good: P`function goodSort($sort)
{
    $lists = [[3, 1, 2], [2, 2, 1], [10, 9, 100], [-5, 3, -1], [], [7, 6, 5, 4, 3, 2, 1]];
    foreach ($lists as $numbers) {
        $copy = $numbers;
        $right = $numbers;
        sort($right);
        $result = $sort($numbers);
        if ($result !== $right || $numbers !== $copy) {
            return false;
        }
    }
    return true;
}` }
    }
  }),
  'c8-shrink': T({
    id: 'c8-shrink', concepts: ['comparing two versions', 'smallest example', 'functions as values'], title: 'The Machine That Finds the Smallest Bug',
    why: 'Professionals let the computer search for the failing example. You only need a slow version that is surely right.',
    prompt: 'You have a fast function that may be wrong and a slow one that is surely right. Both take a whole number.\n\nWrite `{sig}`. Try the numbers `0, 1, 2 …` up to **1000** (1000 included) and give back the **first** number for which the two answers are different. If there is none, give back `-1`.',
    name: ['first_difference', 'firstDifference'], args: 'fast, slow', java: ['int', 'IntUnaryOperator fast', 'IntUnaryOperator slow'],
    more: Object.fromEntries([['py', 'call', 'first_difference(', 'lambda n: ', 'n // 2'], ['js', 'runCode', 'return firstDifference(', 'n => ', 'Math.floor(n / 2)'], ['java', 'call', 'firstDifference(', 'n -> ', 'n / 2'], ['php', 'run', 'return firstDifference(', 'fn($n) => ', 'intdiv($n, 2)']].map(([key, kind, start, fn, half]) => {
      const n = key === 'php' ? '$n' : 'n';
      const when = a => key === 'py' ? '(1 if ' + a + ' else 0)' : '(' + a + ' ? 1 : 0)';
      const pair = (a, b, expected, description) => ({ [kind]: start + fn + a + ', ' + fn + b + ')' + (kind === 'call' ? '' : ';'), expected: key === 'java' ? String(expected) : expected, description });
      return [key, [
        pair(when(n + ' % 4 == 0'), when(n + ' % 4 == 0 ' + (key === 'py' ? 'and' : '&&') + ' ' + n + ' % 100 != 0'), 0, 'different right at zero'),
        pair(n + ' * ' + n, n + ' * 2', 1, 'the square and the double'),
        pair(half, when(n + ' > 700') + ' + ' + half, 701, 'only large numbers are wrong'),
        pair(n + ' + ' + n, '2 * ' + n, -1, 'no difference'),
        pair(when(n + ' >= 1000'), '0', 1000, 'the very last number'),
        pair(when(n + ' >= 1001'), '0', -1, 'numbers after 1000 don\'t count')
      ]];
    })),
    hints: ['Go through the numbers from small to large and stop at the first difference.', 'The `-1` belongs after the loop, not into it.'],
    explanation: 'The smallest failing number is easy to follow by hand. This idea, a simple slow version as the judge, finds bugs that you would never think of.',
    code: {
      py: { start: 'def first_difference(fast, slow):\n    # your code here\n    pass', good: P`def first_difference(fast, slow):
    for n in range(1001):
        if fast(n) != slow(n):
            return n
    return -1` },
      js: { start: 'function firstDifference(fast, slow) {\n  // your code here\n}', good: P`function firstDifference(fast, slow) {
  for (let n = 0; n <= 1000; n++) {
    if (fast(n) !== slow(n)) return n;
  }
  return -1;
}` },
      java: { start: 'static int firstDifference(IntUnaryOperator fast, IntUnaryOperator slow) {\n    // fast.applyAsInt(5) calls the function with 5\n    return 0;\n}', good: P`static int firstDifference(IntUnaryOperator fast, IntUnaryOperator slow) {
    for (int n = 0; n <= 1000; n++) {
        if (fast.applyAsInt(n) != slow.applyAsInt(n)) return n;
    }
    return -1;
}` },
      php: { start: 'function firstDifference($fast, $slow)\n{\n    // your code here\n}', good: P`function firstDifference($fast, $slow)
{
    for ($n = 0; $n <= 1000; $n++) {
        if ($fast($n) !== $slow($n)) {
            return $n;
        }
    }
    return -1;
}` }
    }
  }),

  // ---------- 9 From an empty file ----------
  'c9-robot': T({
    id: 'c9-robot', concepts: ['empty file', 'state', 'reading commands'], title: 'The Delivery Robot',
    why: 'A thing with a state that follows commands: games, printers, lifts and text editors all work like this.',
    prompt: 'The editor is empty. Write `{sig}` and every helper that you want.\n\nA robot starts at `0, 0` and looks **north**. `commands` is one text like `"F3 R F2"`, with one space between the commands:\n\n- `F3` go 3 steps forward, `B2` go 2 steps back (the robot doesn\'t turn)\n- `L` turn left, `R` turn right\n\nNorth makes `y` larger, east makes `x` larger. Give back a list with `x` and `y` at the end. An empty text means that the robot stays.\n\n**Plan first: what must the robot remember between two commands?**',
    name: ['robot', 'robot'], args: 'commands', java: ['int[]', 'String commands'],
    cases: [[['F3 R F2'], [2, 3], 'forward, right, forward'], [['L F4'], [-4, 0], 'left is west'], [['B2'], [0, -2], 'back without turning'], [['R R F1'], [0, -1], 'half a turn'], [['L L L L F5'], [0, 5], 'a full turn'], [['F12 R F10'], [10, 12], 'numbers with two digits'], [['R B3 L B1'], [-3, -1], 'back in two directions'], [[''], [0, 0], 'no commands']],
    hints: ['The robot remembers three things: x, y and the direction.', 'Number the directions 0 north, 1 east, 2 south, 3 west. Right is +1, left is +3, and then the remainder of a division by 4.', 'Two small tables tell how x and y change: `0, 1, 0, -1` and `1, 0, -1, 0`.'],
    explanation: 'State plus commands: remember x, y and the direction, then change them step by step. With numbers for the directions you need no long chain of ifs.',
    code: {
      py: { good: P`def robot(commands):
    x, y, facing = 0, 0, 0
    for command in commands.split():
        if command == "R":
            facing = (facing + 1) % 4
        elif command == "L":
            facing = (facing + 3) % 4
        else:
            steps = int(command[1:])
            if command[0] == "B":
                steps = -steps
            x += [0, 1, 0, -1][facing] * steps
            y += [1, 0, -1, 0][facing] * steps
    return [x, y]` },
      js: { good: P`function robot(commands) {
  let x = 0;
  let y = 0;
  let facing = 0;
  for (const command of commands.split(" ")) {
    if (command === "") continue;
    if (command === "R") facing = (facing + 1) % 4;
    else if (command === "L") facing = (facing + 3) % 4;
    else {
      const steps = Number(command.slice(1)) * (command[0] === "B" ? -1 : 1);
      if (facing === 0) y += steps;
      if (facing === 1) x += steps;
      if (facing === 2) y -= steps;
      if (facing === 3) x -= steps;
    }
  }
  return [x, y];
}` },
      java: { good: P`static int[] robot(String commands) {
    int x = 0, y = 0, facing = 0;
    int[] east = {0, 1, 0, -1};
    int[] north = {1, 0, -1, 0};
    for (String command : commands.split(" ")) {
        if (command.isEmpty()) continue;
        if (command.equals("R")) {
            facing = (facing + 1) % 4;
        } else if (command.equals("L")) {
            facing = (facing + 3) % 4;
        } else {
            int steps = Integer.parseInt(command.substring(1));
            if (command.startsWith("B")) steps = -steps;
            x += east[facing] * steps;
            y += north[facing] * steps;
        }
    }
    return new int[]{x, y};
}` },
      php: { good: P`function robot($commands)
{
    $x = 0;
    $y = 0;
    $facing = 0;
    foreach (explode(' ', $commands) as $command) {
        if ($command === '') {
            continue;
        }
        if ($command === 'R') {
            $facing = ($facing + 1) % 4;
        } elseif ($command === 'L') {
            $facing = ($facing + 3) % 4;
        } else {
            $steps = (int) substr($command, 1);
            if ($command[0] === 'B') {
                $steps = -$steps;
            }
            $x += [0, 1, 0, -1][$facing] * $steps;
            $y += [1, 0, -1, 0][$facing] * $steps;
        }
    }
    return [$x, $y];
}` }
    }
  }),
  'c9-room': T({
    id: 'c9-room', difficulty: 'hard', concepts: ['change request', 'state', 'reusing code'], title: 'The Customer Calls Again',
    why: 'Real programs change. If a small wish needs a complete rewrite, the first version was too tangled.',
    prompt: 'The robot now works in a square room. Write `{sig}`. Start from **your own** robot code.\n\n- `size` 5 means that `x` and `y` can be 0 to 4. The robot starts in the corner `0, 0` and looks north.\n- The commands are the same as before.\n- At a wall the robot stops. **Every single step** that hits a wall counts as one bump.\n\nGive back a list with `x`, `y` and the number of bumps.\n\nWhich part of your old code can stay as it is, and which line has to change?',
    name: ['robot_in_room', 'robotInRoom'], args: 'commands, size', java: ['int[]', 'String commands', 'int size'],
    cases: [[['F3 R F2', 5], [2, 3, 0], 'no wall in the way'], [['F6', 5], [0, 4, 2], 'two steps too many'], [['L F2 R F1', 5], [0, 1, 2], 'a wall on the left'], [['B1 F1', 5], [0, 1, 1], 'back into the wall'], [['F3 B9', 4], [0, 0, 6], 'back until the wall'], [['F1 R F1', 1], [0, 0, 2], 'a very small room'], [['', 3], [0, 0, 0], 'no commands']],
    hints: ['Ten steps are ten times one step. Move one step at a time.', 'Calculate the new place first. If it is outside, count a bump and stay.'],
    explanation: 'Turning stayed the same. Only "move" changed: from one big jump to single steps, each with a check. Code in small parts makes such a wish cheap.',
    code: {
      py: { good: P`def robot_in_room(commands, size):
    x, y, facing, bumps = 0, 0, 0, 0
    for command in commands.split():
        if command == "R":
            facing = (facing + 1) % 4
        elif command == "L":
            facing = (facing + 3) % 4
        else:
            step = -1 if command[0] == "B" else 1
            for _ in range(int(command[1:])):
                new_x = x + [0, 1, 0, -1][facing] * step
                new_y = y + [1, 0, -1, 0][facing] * step
                if 0 <= new_x < size and 0 <= new_y < size:
                    x, y = new_x, new_y
                else:
                    bumps += 1
    return [x, y, bumps]` },
      js: { good: P`function robotInRoom(commands, size) {
  let x = 0;
  let y = 0;
  let facing = 0;
  let bumps = 0;
  for (const command of commands.split(" ")) {
    if (command === "") continue;
    if (command === "R") facing = (facing + 1) % 4;
    else if (command === "L") facing = (facing + 3) % 4;
    else {
      const step = command[0] === "B" ? -1 : 1;
      for (let i = 0; i < Number(command.slice(1)); i++) {
        const newX = x + [0, 1, 0, -1][facing] * step;
        const newY = y + [1, 0, -1, 0][facing] * step;
        if (newX >= 0 && newX < size && newY >= 0 && newY < size) {
          x = newX;
          y = newY;
        } else {
          bumps++;
        }
      }
    }
  }
  return [x, y, bumps];
}` },
      java: { good: P`static int[] robotInRoom(String commands, int size) {
    int x = 0, y = 0, facing = 0, bumps = 0;
    int[] east = {0, 1, 0, -1};
    int[] north = {1, 0, -1, 0};
    for (String command : commands.split(" ")) {
        if (command.isEmpty()) continue;
        if (command.equals("R")) {
            facing = (facing + 1) % 4;
        } else if (command.equals("L")) {
            facing = (facing + 3) % 4;
        } else {
            int step = command.startsWith("B") ? -1 : 1;
            int count = Integer.parseInt(command.substring(1));
            for (int i = 0; i < count; i++) {
                int newX = x + east[facing] * step;
                int newY = y + north[facing] * step;
                if (newX >= 0 && newX < size && newY >= 0 && newY < size) {
                    x = newX;
                    y = newY;
                } else {
                    bumps++;
                }
            }
        }
    }
    return new int[]{x, y, bumps};
}` },
      php: { good: P`function robotInRoom($commands, $size)
{
    $x = $y = $facing = $bumps = 0;
    foreach (explode(' ', $commands) as $command) {
        if ($command === '') {
            continue;
        }
        if ($command === 'R') {
            $facing = ($facing + 1) % 4;
        } elseif ($command === 'L') {
            $facing = ($facing + 3) % 4;
        } else {
            $step = $command[0] === 'B' ? -1 : 1;
            $count = (int) substr($command, 1);
            for ($i = 0; $i < $count; $i++) {
                $newX = $x + [0, 1, 0, -1][$facing] * $step;
                $newY = $y + [1, 0, -1, 0][$facing] * $step;
                if ($newX >= 0 && $newX < $size && $newY >= 0 && $newY < $size) {
                    $x = $newX;
                    $y = $newY;
                } else {
                    $bumps++;
                }
            }
        }
    }
    return [$x, $y, $bumps];
}` }
    }
  }),
  'c9-undo': T({
    id: 'c9-undo', difficulty: 'hard', concepts: ['empty file', 'stack', 'history'], title: 'A Text Editor With Undo',
    why: 'You press Ctrl+Z every day. Two small stacks are all that is behind it.',
    prompt: 'The editor is empty. Write `{sig}`. It starts with an empty text, follows the commands one by one and gives back the text at the end.\n\n- `"type hello you"` adds `hello you` at the end\n- `"delete 3"` removes the last 3 letters (if there are fewer, everything)\n- `"undo"` takes back the last `type` or `delete`. You can press it several times\n- `"redo"` brings back what the last `undo` took away\n- After a new `type` or `delete` there is nothing left to redo\n\n`undo` or `redo` with nothing to do changes nothing.',
    name: ['edit', 'edit'], args: 'commands', java: ['String', 'String[] commands'],
    cases: [[[['type hello', 'type  you']], 'hello you', 'typing with spaces'], [[['type hello', 'delete 2']], 'hel', 'delete'], [[['type ab', 'delete 9']], '', 'delete more than there is'], [[['type a', 'type b', 'undo', 'undo', 'undo']], '', 'undo more often than possible'], [[['type a', 'type b', 'undo', 'undo', 'redo']], 'a', 'undo twice, redo once'], [[['type a', 'undo', 'type b', 'redo']], 'b', 'a new change ends the redo'], [[['type tea', 'delete 1', 'undo']], 'tea', 'undo a delete'], [[['redo', 'undo']], '', 'nothing happened yet'], [[['type a', 'type b', 'undo', 'redo', 'undo']], 'a', 'undo after a redo']],
    hints: ['You don\'t have to calculate backwards. Remember the old texts.', 'Two lists: `past` and `future`. Before a change, put the current text into `past` and empty `future`.', 'Undo: put the current text into `future` and take the last one from `past`. Redo is the same in the other direction.'],
    explanation: 'Keep whole old texts in two stacks. Undo and redo only move the current text from one stack to the other. A new change empties the redo stack.',
    code: {
      py: { good: P`def edit(commands):
    text = ""
    past = []
    future = []
    for command in commands:
        action, _, value = command.partition(" ")
        if action == "undo":
            if past:
                future.append(text)
                text = past.pop()
        elif action == "redo":
            if future:
                past.append(text)
                text = future.pop()
        else:
            past.append(text)
            future = []
            if action == "type":
                text += value
            else:
                text = text[:max(0, len(text) - int(value))]
    return text` },
      js: { good: P`function edit(commands) {
  let text = "";
  const past = [];
  let future = [];
  for (const command of commands) {
    if (command === "undo") {
      if (past.length > 0) {
        future.push(text);
        text = past.pop();
      }
    } else if (command === "redo") {
      if (future.length > 0) {
        past.push(text);
        text = future.pop();
      }
    } else {
      past.push(text);
      future = [];
      if (command.startsWith("type ")) text += command.slice(5);
      else text = text.slice(0, Math.max(0, text.length - Number(command.slice(7))));
    }
  }
  return text;
}` },
      java: { good: P`static String edit(String[] commands) {
    String text = "";
    Deque<String> past = new ArrayDeque<>();
    Deque<String> future = new ArrayDeque<>();
    for (String command : commands) {
        if (command.equals("undo")) {
            if (!past.isEmpty()) {
                future.push(text);
                text = past.pop();
            }
        } else if (command.equals("redo")) {
            if (!future.isEmpty()) {
                past.push(text);
                text = future.pop();
            }
        } else {
            past.push(text);
            future.clear();
            if (command.startsWith("type ")) {
                text += command.substring(5);
            } else {
                int count = Integer.parseInt(command.substring(7));
                text = text.substring(0, Math.max(0, text.length() - count));
            }
        }
    }
    return text;
}` },
      php: { good: P`function edit($commands)
{
    $text = '';
    $past = [];
    $future = [];
    foreach ($commands as $command) {
        if ($command === 'undo') {
            if ($past) {
                $future[] = $text;
                $text = array_pop($past);
            }
        } elseif ($command === 'redo') {
            if ($future) {
                $past[] = $text;
                $text = array_pop($future);
            }
        } else {
            $past[] = $text;
            $future = [];
            [$action, $value] = explode(' ', $command, 2);
            if ($action === 'type') {
                $text .= $value;
            } else {
                $text = substr($text, 0, max(0, strlen($text) - (int) $value));
            }
        }
    }
    return $text;
}` }
    }
  }),
  'c9-order': T({
    id: 'c9-order', difficulty: 'hard', concepts: ['empty file', 'dependencies', 'graphs'], title: 'What Comes First?',
    why: 'Package managers, build tools and project plans all answer this question.',
    prompt: 'The editor is empty. Write `{sig}`. Every text is a job and what must be done **before** it:\n\n```\nserve: cook, table\ncook: shop\nshop:\ntable:\n```\n\nGive back the names in an order in which every job comes after everything it needs. If several jobs are possible at the same moment, take the one that comes first in the alphabet. Here: `shop`, `cook`, `table`, `serve`.\n\nIf jobs wait for each other in a circle, give back an **empty list**. Everything that a job needs is also in the list as a job.',
    name: ['work_order', 'workOrder'], args: 'jobs', java: ['List<String>', 'String[] jobs'],
    cases: [[[['serve: cook, table', 'cook: shop', 'shop:', 'table:']], ['shop', 'cook', 'table', 'serve'], 'the kitchen'], [[['b:', 'a:', 'c:']], ['a', 'b', 'c'], 'no rules: the alphabet'], [[['a: b', 'b: c', 'c:']], ['c', 'b', 'a'], 'a chain'], [[['a: b', 'b: a', 'c:']], [], 'a circle'], [[['a: z', 'b:', 'z:']], ['b', 'z', 'a'], 'the alphabet again after every step'], [[['a: a']], [], 'a job that waits for itself'], [[[]], [], 'nothing to do']],
    hints: ['Do it by hand: which jobs can start now? Take one and cross it out everywhere.', 'Repeat: look for the first job in the alphabet that isn\'t done and has all its needs done.', 'If you find none and jobs are left, it is a circle.'],
    explanation: 'You turned the way you do it by hand into a loop: find a job that is ready, do it, look again. If nothing is ready but work is left, there is a circle.',
    code: {
      py: { good: P`def work_order(jobs):
    needs = {}
    for job in jobs:
        name, _, rest = job.partition(":")
        needs[name] = [need.strip() for need in rest.split(",") if need.strip()]
    done = []
    while len(done) < len(needs):
        ready = [name for name in sorted(needs)
                 if name not in done and all(need in done for need in needs[name])]
        if not ready:
            return []
        done.append(ready[0])
    return done` },
      js: { good: P`function workOrder(jobs) {
  const needs = new Map();
  for (const job of jobs) {
    const [name, rest] = job.split(":");
    needs.set(name, rest.split(",").map(need => need.trim()).filter(need => need !== ""));
  }
  const names = [...needs.keys()].sort();
  const done = [];
  while (done.length < names.length) {
    const next = names.find(name => !done.includes(name) && needs.get(name).every(need => done.includes(need)));
    if (next === undefined) return [];
    done.push(next);
  }
  return done;
}` },
      java: { good: P`static List<String> workOrder(String[] jobs) {
    Map<String, List<String>> needs = new TreeMap<>();
    for (String job : jobs) {
        int colon = job.indexOf(':');
        List<String> list = new ArrayList<>();
        for (String need : job.substring(colon + 1).split(",")) {
            if (!need.trim().isEmpty()) list.add(need.trim());
        }
        needs.put(job.substring(0, colon), list);
    }
    List<String> done = new ArrayList<>();
    while (done.size() < needs.size()) {
        String next = null;
        for (String name : needs.keySet()) {
            if (next == null && !done.contains(name) && done.containsAll(needs.get(name))) next = name;
        }
        if (next == null) return new ArrayList<>();
        done.add(next);
    }
    return done;
}` },
      php: { good: P`function workOrder($jobs)
{
    $needs = [];
    foreach ($jobs as $job) {
        [$name, $rest] = explode(':', $job);
        $needs[$name] = array_filter(array_map('trim', explode(',', $rest)), fn($need) => $need !== '');
    }
    ksort($needs);
    $done = [];
    while (count($done) < count($needs)) {
        $next = null;
        foreach ($needs as $name => $list) {
            if ($next === null && !in_array($name, $done, true) && !array_diff($list, $done)) {
                $next = $name;
            }
        }
        if ($next === null) {
            return [];
        }
        $done[] = $next;
    }
    return $done;
}` }
    }
  }),
  'c9-calc': T({
    id: 'c9-calc', difficulty: 'hard', concepts: ['empty file', 'parsing', 'recursion'], title: 'A Calculator That Knows the Rules',
    why: 'Whoever has written this once understands how every programming language reads your code.',
    prompt: 'The editor is empty. Write `{sig}`. The text is a calculation with whole numbers, `+`, `-`, `*` and brackets, and spaces anywhere. Give back the result.\n\n- `*` comes before `+` and `-`\n- Otherwise from left to right: `10 - 2 - 3` is `5`\n- Brackets first, also brackets in brackets\n\nEvery text is correct, and no number has a minus sign in front.\n\nDon\'t use `eval` or anything like it: you\'re here to build the machine. **Plan three helpers on paper: a number or a bracket, a product, a sum.**',
    name: ['calculate', 'calculate'], args: 'text', java: ['int', 'String text'],
    cases: [[['2 + 3 * 4'], 14, 'the product first'], [['10 - 2 - 3'], 5, 'from left to right'], [['(2 + 3) * 4'], 20, 'brackets first'], [['7'], 7, 'only a number'], [['2*(3+(4-1))*2'], 24, 'brackets in brackets, no spaces'], [[' 12 * 12 - 100 '], 44, 'numbers with several digits'], [['2 * 3 * 4 - 5 * 2'], 14, 'two products'], [['100 - (20 - 5) - 5'], 80, 'minus in front of a bracket']],
    hints: ['Remove the spaces and remember a position in the text. Every helper reads from there and moves the position forward.', 'A **sum** reads a product, then as long as `+` or `-` follows, another product.', 'A **product** reads a part, then as long as `*` follows, another part. A **part** is a number, or `(`, a sum, `)`.'],
    explanation: 'The order of the rules is in the order of the helpers: a sum is made of products, and a product is made of parts. A part in brackets calls the sum again. This is called a recursive descent parser.',
    code: {
      py: { good: P`def calculate(text):
    text = text.replace(" ", "")
    at = 0

    def part():
        nonlocal at
        if text[at] == "(":
            at += 1
            value = total()
            at += 1
            return value
        start = at
        while at < len(text) and text[at].isdigit():
            at += 1
        return int(text[start:at])

    def product():
        nonlocal at
        value = part()
        while at < len(text) and text[at] == "*":
            at += 1
            value *= part()
        return value

    def total():
        nonlocal at
        value = product()
        while at < len(text) and text[at] in "+-":
            sign = text[at]
            at += 1
            value = value + product() if sign == "+" else value - product()
        return value

    return total()` },
      js: { good: P`function calculate(text) {
  const chars = text.replaceAll(" ", "");
  let at = 0;

  function part() {
    if (chars[at] === "(") {
      at++;
      const value = sum();
      at++;
      return value;
    }
    let digits = "";
    while (chars[at] >= "0" && chars[at] <= "9") digits += chars[at++];
    return Number(digits);
  }

  function product() {
    let value = part();
    while (chars[at] === "*") {
      at++;
      value *= part();
    }
    return value;
  }

  function sum() {
    let value = product();
    while (chars[at] === "+" || chars[at] === "-") {
      const sign = chars[at++];
      value = sign === "+" ? value + product() : value - product();
    }
    return value;
  }

  return sum();
}` },
      java: { good: P`static String chars;
static int at;

static int calculate(String text) {
    chars = text.replace(" ", "");
    at = 0;
    return sum();
}

static boolean next(char c) {
    return at < chars.length() && chars.charAt(at) == c;
}

static int part() {
    if (next('(')) {
        at++;
        int value = sum();
        at++;
        return value;
    }
    int start = at;
    while (at < chars.length() && Character.isDigit(chars.charAt(at))) at++;
    return Integer.parseInt(chars.substring(start, at));
}

static int product() {
    int value = part();
    while (next('*')) {
        at++;
        value *= part();
    }
    return value;
}

static int sum() {
    int value = product();
    while (next('+') || next('-')) {
        boolean plus = next('+');
        at++;
        value = plus ? value + product() : value - product();
    }
    return value;
}` },
      php: { good: P`function calculate($text)
{
    $chars = str_replace(' ', '', $text);
    $at = 0;
    return total($chars, $at);
}

function part($chars, &$at)
{
    if ($chars[$at] === '(') {
        $at++;
        $value = total($chars, $at);
        $at++;
        return $value;
    }
    $digits = '';
    while ($at < strlen($chars) && ctype_digit($chars[$at])) {
        $digits .= $chars[$at++];
    }
    return (int) $digits;
}

function product($chars, &$at)
{
    $value = part($chars, $at);
    while ($at < strlen($chars) && $chars[$at] === '*') {
        $at++;
        $value *= part($chars, $at);
    }
    return $value;
}

function total($chars, &$at)
{
    $value = product($chars, $at);
    while ($at < strlen($chars) && in_array($chars[$at], ['+', '-'], true)) {
        $sign = $chars[$at++];
        $next = product($chars, $at);
        $value = $sign === '+' ? $value + $next : $value - $next;
    }
    return $value;
}` }
    }
  }),

  // ---------- 11 The solo exam: no hints ----------
  'c11-wallet': T({
    id: 'c11-wallet', difficulty: 'hard', assessment: true, concepts: ['debugging', 'several bugs', 'exam'], title: 'Exam 1: The Wallet',
    why: 'Nobody tells you how many bugs there are. You decide when you are done.',
    prompt: 'A wallet follows a list of events and `{f}` gives back the balance at the end.\n\n- `"add 100"` puts money in\n- `"pay 30"` takes money out. If there isn\'t enough money, the payment is refused and nothing happens. Spending exactly everything is allowed\n- `"refund 1"` gives payment number 1 back. **Only payments that were not refused are counted**, from 1\n- Every payment can be given back only once. A number that doesn\'t exist is ignored\n\nCustomers say that the balance is wrong. That is all you know. **Repair the program.**',
    name: ['wallet', 'wallet'], args: 'events', java: ['int', 'String[] events'],
    cases: [[[['add 100', 'pay 30']], 70, 'add and pay'], [[['add 50', 'pay 50']], 0, 'spend everything'], [[['add 50', 'pay 80', 'pay 20', 'refund 1']], 50, 'a refused payment has no number'], [[['add 100', 'pay 40', 'refund 1', 'refund 1']], 100, 'the same refund twice'], [[['add 10', 'refund 3']], 10, 'a payment that doesn\'t exist'], [[['add 100', 'pay 10', 'pay 20', 'refund 2']], 90, 'the second payment comes back'], [[[]], 0, 'an empty wallet']],
    explanation: 'Three bugs: `<` refused the last rupee, refused payments got a number, and a refund could be repeated. Did you write a test for each rule before you looked for the bugs? That is the fastest way.',
    code: {
      py: { bug: P`def wallet(events):
    balance = 0
    payments = []
    for event in events:
        action, number = event.split(" ")
        value = int(number)
        if action == "add":
            balance += value
        elif action == "pay":
            payments.append(value)
            if value < balance:
                balance -= value
        elif action == "refund":
            if value <= len(payments):
                balance += payments[value - 1]
    return balance`, fix: [
        ['            payments.append(value)\n', '', '                balance -= value', '                balance -= value\n                payments.append(value)'],
        ['value < balance', 'value <= balance'],
        ['balance += payments[value - 1]', 'balance += payments[value - 1]\n                payments[value - 1] = 0']] },
      js: { bug: P`function wallet(events) {
  let balance = 0;
  const payments = [];
  for (const event of events) {
    const [action, number] = event.split(" ");
    const value = Number(number);
    if (action === "add") {
      balance += value;
    } else if (action === "pay") {
      payments.push(value);
      if (value < balance) {
        balance -= value;
      }
    } else if (action === "refund") {
      if (value <= payments.length) {
        balance += payments[value - 1];
      }
    }
  }
  return balance;
}`, fix: [
        ['      payments.push(value);\n', '', '        balance -= value;', '        balance -= value;\n        payments.push(value);'],
        ['value < balance', 'value <= balance'],
        ['balance += payments[value - 1];', 'balance += payments[value - 1];\n        payments[value - 1] = 0;']] },
      java: { bug: P`static int wallet(String[] events) {
    int balance = 0;
    List<Integer> payments = new ArrayList<>();
    for (String event : events) {
        String action = event.split(" ")[0];
        int value = Integer.parseInt(event.split(" ")[1]);
        if (action.equals("add")) {
            balance += value;
        } else if (action.equals("pay")) {
            payments.add(value);
            if (value < balance) {
                balance -= value;
            }
        } else if (action.equals("refund")) {
            if (value <= payments.size()) {
                balance += payments.get(value - 1);
            }
        }
    }
    return balance;
}`, fix: [
        ['            payments.add(value);\n', '', '                balance -= value;', '                balance -= value;\n                payments.add(value);'],
        ['value < balance', 'value <= balance'],
        ['balance += payments.get(value - 1);', 'balance += payments.get(value - 1);\n                payments.set(value - 1, 0);']] },
      php: { bug: P`function wallet($events)
{
    $balance = 0;
    $payments = [];
    foreach ($events as $event) {
        [$action, $number] = explode(' ', $event);
        $value = (int) $number;
        if ($action === 'add') {
            $balance += $value;
        } elseif ($action === 'pay') {
            $payments[] = $value;
            if ($value < $balance) {
                $balance -= $value;
            }
        } elseif ($action === 'refund') {
            if ($value <= count($payments)) {
                $balance += $payments[$value - 1];
            }
        }
    }
    return $balance;
}`, fix: [
        ['            $payments[] = $value;\n', '', '                $balance -= $value;', '                $balance -= $value;\n                $payments[] = $value;'],
        ['$value < $balance', '$value <= $balance'],
        ['$balance += $payments[$value - 1];', '$balance += $payments[$value - 1];\n                $payments[$value - 1] = 0;']] }
    }
  }),
  'c11-vans': T({
    id: 'c11-vans', difficulty: 'hard', assessment: true, concepts: ['debugging', 'boundaries', 'exam'], title: 'Exam 2: The Lost Van',
    why: 'Loops that collect groups have the same weak places in every language.',
    prompt: 'Boxes are loaded into vans **in the given order**. A box goes into the current van if the van then weighs at most `limit`. Otherwise that van drives off and the box goes into the next one.\n\nA box that is heavier than `limit` on its own stays at home and changes nothing.\n\n`{f}` gives back the weight in each van. Example: the boxes 5, 5, 3 with limit 10 fill the vans `10` and `3`.\n\nThe driver reports missing vans, vans with nothing in them, and one that was too heavy. **Repair the program.**',
    name: ['load_vans', 'loadVans'], args: 'boxes, limit', java: ['List<Integer>', 'int[] boxes', 'int limit'],
    cases: [[[[5, 5, 3], 10], [10, 3], 'the example'], [[[4, 4, 4], 10], [8, 4], 'the last van counts'], [[[10, 10], 10], [10, 10], 'a box that fills a van'], [[[3, 25, 4], 10], [7], 'a box that stays at home'], [[[25], 10], [], 'only a box that is too heavy'], [[[], 10], [], 'no boxes'], [[[25, 6, 6], 10], [6, 6], 'the heavy box comes first']],
    explanation: 'Three bugs: `<` at the exact limit, no answer for a box that never fits, and the last group that is only finished after the loop. That last one is so common that you should look for it in every loop that collects groups.',
    code: {
      py: { bug: P`def load_vans(boxes, limit):
    vans = []
    weight = 0
    for box in boxes:
        if weight + box < limit:
            weight += box
        else:
            vans.append(weight)
            weight = box
    return vans`, fix: [['+ box < limit', '+ box <= limit'], ['    for box in boxes:\n', '    for box in boxes:\n        if box > limit:\n            continue\n'], ['    return vans', '    if weight > 0:\n        vans.append(weight)\n    return vans']] },
      js: { bug: P`function loadVans(boxes, limit) {
  const vans = [];
  let weight = 0;
  for (const box of boxes) {
    if (weight + box < limit) {
      weight += box;
    } else {
      vans.push(weight);
      weight = box;
    }
  }
  return vans;
}`, fix: [['+ box < limit', '+ box <= limit'], ['of boxes) {\n', 'of boxes) {\n    if (box > limit) continue;\n'], ['  return vans;', '  if (weight > 0) vans.push(weight);\n  return vans;']] },
      java: { bug: P`static List<Integer> loadVans(int[] boxes, int limit) {
    List<Integer> vans = new ArrayList<>();
    int weight = 0;
    for (int box : boxes) {
        if (weight + box < limit) {
            weight += box;
        } else {
            vans.add(weight);
            weight = box;
        }
    }
    return vans;
}`, fix: [['+ box < limit', '+ box <= limit'], [': boxes) {\n', ': boxes) {\n        if (box > limit) continue;\n'], ['    return vans;', '    if (weight > 0) vans.add(weight);\n    return vans;']] },
      php: { bug: P`function loadVans($boxes, $limit)
{
    $vans = [];
    $weight = 0;
    foreach ($boxes as $box) {
        if ($weight + $box < $limit) {
            $weight += $box;
        } else {
            $vans[] = $weight;
            $weight = $box;
        }
    }
    return $vans;
}`, fix: [['+ $box < $limit', '+ $box <= $limit'], ['as $box) {\n', 'as $box) {\n        if ($box > $limit) {\n            continue;\n        }\n'], ['    return $vans;', '    if ($weight > 0) {\n        $vans[] = $weight;\n    }\n    return $vans;']] }
    }
  }),
  'c11-wrap': T({
    id: 'c11-wrap', difficulty: 'hard', assessment: true, concepts: ['empty file', 'text', 'exam'], title: 'Exam 3: Lines That Fit',
    why: 'Every phone, receipt printer and web page breaks text into lines. Now you write that part.',
    prompt: 'The editor is empty. Write `{sig}`. It cuts a text into lines of at most `width` letters and gives back the list of lines.\n\n- Words are separated by one or more spaces. In the result, words on one line have exactly one space between them\n- Put as many words on a line as fit\n- A word that is longer than `width` starts on a **new line** and is cut into pieces of `width` letters. The next word may follow after the last piece if it fits\n- A text without words gives an empty list\n\nExample: `"the tea is hot"` with width 7 gives `the tea` and `is hot`.',
    name: ['wrap_text', 'wrapText'], args: 'text, width', java: ['List<String>', 'String text', 'int width'],
    cases: [[['the tea is hot', 7], ['the tea', 'is hot'], 'the example'], [['a bb ccc', 20], ['a bb ccc'], 'everything fits on one line'], [['one two', 3], ['one', 'two'], 'one word on each line'], [['  hot   tea  ', 10], ['hot tea'], 'too many spaces'], [['go abcdefgh x', 3], ['go', 'abc', 'def', 'gh', 'x'], 'a long word is cut'], [['abcdefg hi', 5], ['abcde', 'fg hi'], 'a word after the last piece'], [['   ', 5], [], 'only spaces'], [['abcd ef', 4], ['abcd', 'ef'], 'a word exactly as long as the line']],
    explanation: 'The program remembers one thing: the current line. Each word either fits or starts a new line, and at the end the last line must be saved too. Did you think of the exact width, the long word and the empty text before you started?',
    code: {
      py: { good: P`def wrap_text(text, width):
    lines = []
    line = ""
    for word in text.split():
        if line and len(line) + 1 + len(word) <= width:
            line += " " + word
            continue
        if line:
            lines.append(line)
        while len(word) > width:
            lines.append(word[:width])
            word = word[width:]
        line = word
    if line:
        lines.append(line)
    return lines` },
      js: { good: P`function wrapText(text, width) {
  const lines = [];
  let line = "";
  for (let word of text.split(" ")) {
    if (word === "") continue;
    if (line !== "" && line.length + 1 + word.length <= width) {
      line += " " + word;
      continue;
    }
    if (line !== "") lines.push(line);
    while (word.length > width) {
      lines.push(word.slice(0, width));
      word = word.slice(width);
    }
    line = word;
  }
  if (line !== "") lines.push(line);
  return lines;
}` },
      java: { good: P`static List<String> wrapText(String text, int width) {
    List<String> lines = new ArrayList<>();
    String line = "";
    for (String word : text.split(" ")) {
        if (word.isEmpty()) continue;
        if (!line.isEmpty() && line.length() + 1 + word.length() <= width) {
            line += " " + word;
            continue;
        }
        if (!line.isEmpty()) lines.add(line);
        while (word.length() > width) {
            lines.add(word.substring(0, width));
            word = word.substring(width);
        }
        line = word;
    }
    if (!line.isEmpty()) lines.add(line);
    return lines;
}` },
      php: { good: P`function wrapText($text, $width)
{
    $lines = [];
    $line = '';
    foreach (explode(' ', $text) as $word) {
        if ($word === '') {
            continue;
        }
        if ($line !== '' && strlen($line) + 1 + strlen($word) <= $width) {
            $line .= ' ' . $word;
            continue;
        }
        if ($line !== '') {
            $lines[] = $line;
        }
        while (strlen($word) > $width) {
            $lines[] = substr($word, 0, $width);
            $word = substr($word, $width);
        }
        $line = $word;
    }
    if ($line !== '') {
        $lines[] = $line;
    }
    return $lines;
}` }
    }
  }),
  'c11-life': T({
    id: 'c11-life', difficulty: 'hard', assessment: true, concepts: ['empty file', 'grid', 'exam'], title: 'Exam 4: The Garden That Grows',
    why: 'A grid with neighbours is behind games, maps, pictures and spreadsheets.',
    prompt: 'The editor is empty. A garden is a list of texts with the same length. `#` is a plant and `.` is earth. Every place has up to 8 neighbours, also diagonally.\n\nWrite `{sig}`. It gives back the garden of the next day:\n\n- A plant with 2 or 3 neighbour plants lives. Every other plant dies\n- On earth with exactly 3 neighbour plants a new plant grows\n- All places change **at the same moment**\n\nExample: a row of three plants, `...`, `###`, `...` turns into `.#.`, `.#.`, `.#.`.',
    name: ['next_day', 'nextDay'], args: 'garden', java: ['List<String>', 'String[] garden'],
    cases: [[[['...', '###', '...']], ['.#.', '.#.', '.#.'], 'the example'], [[['##', '##']], ['##', '##'], 'four plants in a square stay'], [[['#..', '...', '..#']], ['...', '...', '...'], 'lonely plants die'], [[['###', '###', '###']], ['#.#', '...', '#.#'], 'too full in the middle'], [[['##.', '#..', '...']], ['##.', '##.', '...'], 'a new plant in the corner'], [[['####']], ['.##.'], 'only one row'], [[[]], [], 'no garden']],
    explanation: 'Two traps: neighbours outside the garden, and changing the old garden while you still count in it. Read from the old one and write into a new one.',
    code: {
      py: { good: P`def next_day(garden):
    def plants_around(row, col):
        count = 0
        for r in range(row - 1, row + 2):
            for c in range(col - 1, col + 2):
                inside = 0 <= r < len(garden) and 0 <= c < len(garden[0])
                if inside and (r, c) != (row, col) and garden[r][c] == "#":
                    count += 1
        return count

    result = []
    for row in range(len(garden)):
        line = ""
        for col in range(len(garden[row])):
            around = plants_around(row, col)
            alive = around == 3 or (around == 2 and garden[row][col] == "#")
            line += "#" if alive else "."
        result.append(line)
    return result` },
      js: { good: P`function nextDay(garden) {
  function plantsAround(row, col) {
    let count = 0;
    for (let r = row - 1; r <= row + 1; r++) {
      for (let c = col - 1; c <= col + 1; c++) {
        const here = r === row && c === col;
        if (!here && garden[r]?.[c] === "#") count++;
      }
    }
    return count;
  }
  return garden.map((line, row) => [...line].map((place, col) => {
    const around = plantsAround(row, col);
    return around === 3 || (around === 2 && place === "#") ? "#" : ".";
  }).join(""));
}` },
      java: { good: P`static int plantsAround(String[] garden, int row, int col) {
    int count = 0;
    for (int r = Math.max(0, row - 1); r <= Math.min(garden.length - 1, row + 1); r++) {
        for (int c = Math.max(0, col - 1); c <= Math.min(garden[r].length() - 1, col + 1); c++) {
            boolean here = r == row && c == col;
            if (!here && garden[r].charAt(c) == '#') count++;
        }
    }
    return count;
}

static List<String> nextDay(String[] garden) {
    List<String> result = new ArrayList<>();
    for (int row = 0; row < garden.length; row++) {
        StringBuilder line = new StringBuilder();
        for (int col = 0; col < garden[row].length(); col++) {
            int around = plantsAround(garden, row, col);
            boolean alive = around == 3 || around == 2 && garden[row].charAt(col) == '#';
            line.append(alive ? '#' : '.');
        }
        result.add(line.toString());
    }
    return result;
}` },
      php: { good: P`function plantsAround($garden, $row, $col)
{
    $count = 0;
    for ($r = $row - 1; $r <= $row + 1; $r++) {
        for ($c = $col - 1; $c <= $col + 1; $c++) {
            $inside = $r >= 0 && $r < count($garden) && $c >= 0 && $c < strlen($garden[$r]);
            $here = $r === $row && $c === $col;
            if ($inside && !$here && $garden[$r][$c] === '#') {
                $count++;
            }
        }
    }
    return $count;
}

function nextDay($garden)
{
    $result = [];
    foreach ($garden as $row => $text) {
        $line = '';
        for ($col = 0; $col < strlen($text); $col++) {
            $around = plantsAround($garden, $row, $col);
            $alive = $around === 3 || ($around === 2 && $text[$col] === '#');
            $line .= $alive ? '#' : '.';
        }
        $result[] = $line;
    }
    return $result;
}` }
    }
  })
};
