// Chapter 2: decisions, loops and switch.
export default [
  {
    id: 'sign', title: 'Hot, Cold or Zero', diff: 'easy', concepts: ['if', 'else if', 'else'],
    why: 'Most rules in software are a small ladder of if and else.',
    prompt: 'Return `"positive"`, `"negative"` or `"zero"` for a temperature.\n\nExample: `sign(-3)` returns `"negative"`',
    m: 'static String sign(int n)', body: 'if (n > 0) {\n    return "positive";\n} else if (n < 0) {\n    return "negative";\n} else {\n    return "zero";\n}',
    tests: [['sign(-3)', 'below zero'], ['sign(12)', 'above zero'], ['sign(0)', 'exactly zero'], ['sign(1)', 'just above zero']],
    hints: ['There are three answers, so you need two questions and an else.', '`if (n > 0) { return "positive"; }`, then ask about `n < 0`.'],
    expl: 'The else catches everything the first two questions did not: only zero is left.'
  },
  {
    id: 'grade', title: 'Weight Class', diff: 'easy', concepts: ['else if', 'order of checks'],
    why: 'Price bands, tax slabs and exam grades are the same ladder with other numbers.',
    prompt: 'Give a parcel its class by weight in kg:\n\n| Weight | Class |\n|---|---|\n| up to 1 | `"letter"` |\n| up to 10 | `"small"` |\n| up to 30 | `"large"` |\n| more | `"freight"` |\n\nThe limits belong to the smaller class: `weightClass(10)` returns `"small"`.',
    m: 'static String weightClass(double kg)', body: 'if (kg <= 1) return "letter";\nif (kg <= 10) return "small";\nif (kg <= 30) return "large";\nreturn "freight";',
    tests: [['weightClass(0.4)', 'light'], ['weightClass(1)', 'exactly 1'], ['weightClass(1.1)', 'just over 1'], ['weightClass(10)', 'exactly 10'], ['weightClass(30)', 'exactly 30'], ['weightClass(30.5)', 'heavy']],
    hints: ['Check the smallest limit first. Then the next question already knows the weight is bigger.', 'Use `<=`, because the limit itself belongs to the smaller class.'],
    expl: 'Going from small to large means each check needs only its upper limit.'
  },
  {
    id: 'leap', title: 'Leap Year', diff: 'medium', concepts: ['&&', '||', '%'],
    why: 'Calendars and pay slips break once every four years when this rule is wrong.',
    prompt: 'A year is a leap year when it divides by 4, but **not** when it divides by 100, **unless** it also divides by 400.\n\nExamples: `isLeap(2024)` is `true`, `isLeap(1900)` is `false`, `isLeap(2000)` is `true`',
    m: 'static boolean isLeap(int year)', body: 'return year % 4 == 0 && year % 100 != 0 || year % 400 == 0;',
    tests: [['isLeap(2024)', 'a normal leap year'], ['isLeap(2023)', 'a normal year'], ['isLeap(1900)', 'a century'], ['isLeap(2000)', 'a 400 century'], ['isLeap(2100)', 'the next trap']],
    hints: ['"Divides by 4" is `year % 4 == 0`.', 'Two ways to be a leap year: (by 4 and not by 100), or by 400.'],
    expl: 'The condition is already true or false, so return it directly. No if is needed.'
  },
  {
    id: 'gate', title: 'Pickup Gate', diff: 'medium', concepts: ['nested if', 'boolean logic'],
    why: 'Login pages use the same shape: check the blockers first, then say yes.',
    prompt: 'Can the parcel be handed over? Return the **first** message that fits, in this order:\n\n1. no id card: `"Bring your ID"`\n2. amount still due is more than 0: `"Pay Rs X"` with the amount\n3. otherwise: `"Here you go"`\n\nExample: `pickup(true, 40)` returns `"Pay Rs 40"`',
    m: 'static String pickup(boolean hasId, int due)', body: 'if (!hasId) return "Bring your ID";\nif (due > 0) return "Pay Rs " + due;\nreturn "Here you go";',
    tests: [['pickup(true, 40)', 'must pay'], ['pickup(false, 40)', 'the id comes first'], ['pickup(true, 0)', 'all fine'], ['pickup(true, 1)', 'one rupee due'], ['pickup(false, 0)', 'no id']],
    hints: ['`!hasId` means "has no id".', 'A `return` ends the method, so later lines run only when the earlier checks did not fit.'],
    expl: 'Guard checks first, the happy path last. No deep nesting is needed.'
  },
  {
    id: 'max3', title: 'Heaviest of Three', diff: 'easy', concepts: ['if', 'comparison'],
    why: 'Finding the largest value is the seed of every ranking and leaderboard.',
    prompt: 'Return the heaviest of three weights **without** `Math.max`.\n\nExample: `heaviest(4, 9, 7)` returns `9`',
    m: 'static int heaviest(int a, int b, int c)', body: 'int best = a;\nif (b > best) best = b;\nif (c > best) best = c;\nreturn best;',
    tests: [['heaviest(4, 9, 7)', 'in the middle'], ['heaviest(9, 4, 7)', 'first'], ['heaviest(4, 7, 9)', 'last'], ['heaviest(5, 5, 5)', 'all equal'], ['heaviest(-4, -9, -7)', 'below zero']],
    hints: ['Take the first as the best so far.', 'Then ask each other one: are you bigger than the best so far?'],
    expl: 'The "best so far" idea works for three values and for three million.'
  },
  {
    id: 'sum-to', title: 'Token Total', diff: 'easy', concepts: ['for', 'accumulator'],
    why: 'Adding things up in a loop is the most used loop in the world.',
    prompt: 'Add all whole numbers from 1 to `n`. For `n` below 1 the total is 0.\n\nExample: `sumTo(4)` returns `10`, because 1 + 2 + 3 + 4 = 10',
    m: 'static int sumTo(int n)', body: 'int total = 0;\nfor (int i = 1; i <= n; i++) {\n    total += i;\n}\nreturn total;',
    tests: [['sumTo(4)', 'the example'], ['sumTo(1)', 'one round'], ['sumTo(0)', 'no rounds'], ['sumTo(100)', 'a hundred']],
    hints: ['Start with `int total = 0;` before the loop.', 'The last number belongs to the sum, so use `<=`.'],
    expl: 'total lives outside the loop, so it keeps its value between rounds.'
  },
  {
    id: 'count-even', title: 'Even Tokens', diff: 'easy', concepts: ['for', 'if', 'counter'],
    why: 'Counting only what matches is how dashboards get their numbers.',
    prompt: 'Count the even numbers from `from` to `to`, both included.\n\nExample: `evens(3, 8)` returns `3` (4, 6 and 8)',
    m: 'static int evens(int from, int to)', body: 'int count = 0;\nfor (int i = from; i <= to; i++) {\n    if (i % 2 == 0) count++;\n}\nreturn count;',
    tests: [['evens(3, 8)', 'the example'], ['evens(2, 2)', 'one even number'], ['evens(3, 3)', 'one odd number'], ['evens(8, 3)', 'nothing to count'], ['evens(-4, 1)', 'below zero']],
    hints: ['Even means `i % 2 == 0`.', 'Put the `if` inside the loop and raise a counter.'],
    expl: 'The loop visits every number, the if decides which ones count.'
  },
  {
    id: 'reverse', title: 'Mirror Text', diff: 'easy', concepts: ['for', 'charAt', 'counting down'],
    why: 'Walking backwards by index is a move you need for palindromes, stacks and undo.',
    prompt: 'Return the text backwards. Use a loop, not `StringBuilder.reverse()`.\n\nExample: `mirror("bus")` returns `"sub"`',
    m: 'static String mirror(String text)', body: 'String out = "";\nfor (int i = text.length() - 1; i >= 0; i--) {\n    out += text.charAt(i);\n}\nreturn out;',
    tests: [['mirror("bus")', 'the example'], ['mirror("a")', 'one letter'], ['mirror("")', 'empty text'], ['mirror("no lemon")', 'with a space']],
    hints: ['The last position is `text.length() - 1`.', '`for (int i = text.length() - 1; i >= 0; i--)`'],
    expl: 'Positions go from 0 to length - 1, so a backwards loop starts at length - 1 and stops after 0.'
  },
  {
    id: 'vowels', title: 'Vowel Counter', diff: 'medium', concepts: ['for', 'charAt', 'indexOf'],
    why: 'Checking each letter against a small set is the core of password rules and spam filters.',
    prompt: 'Count the vowels (a, e, i, o, u) in a text. Capitals count too.\n\nExample: `vowels("Idli Vada")` returns `4`',
    m: 'static int vowels(String text)', body: 'int count = 0;\nfor (char c : text.toLowerCase().toCharArray()) {\n    if ("aeiou".indexOf(c) >= 0) count++;\n}\nreturn count;',
    tests: [['vowels("Idli Vada")', 'the example'], ['vowels("rhythm")', 'none'], ['vowels("AEIOU")', 'capitals'], ['vowels("")', 'empty text']],
    hints: ['Make the text lower case first, then you have only five letters to check.', '`"aeiou".indexOf(c) >= 0` is true when c is one of them.'],
    expl: 'indexOf gives -1 when the letter is not there, so >= 0 means "found".'
  },
  {
    id: 'triangle', title: 'Stacked Boxes', diff: 'medium', concepts: ['nested loops', 'print'],
    why: 'Rows and columns, tables and images are all one loop inside another.',
    prompt: 'Print a stack with `n` rows: row 1 has one `#`, row 2 has two, and so on.\n\n`stack(3)` prints:\n\n```\n#\n##\n###\n```',
    m: 'static void stack(int n)', body: 'for (int row = 1; row <= n; row++) {\n    for (int i = 0; i < row; i++) {\n        System.out.print("#");\n    }\n    System.out.println();\n}',
    tests: [{ run: 'stack(3);', d: 'three rows' }, { run: 'stack(1);', d: 'one row' }, { run: 'stack(5);', d: 'five rows' }, { run: 'stack(0);', d: 'nothing' }],
    hints: ['The outer loop makes the rows. The inner loop prints the # of one row.', 'The inner loop runs `row` times. After it, `System.out.println();` ends the line.'],
    expl: 'The inner limit is the outer variable, so each row is one longer.'
  },
  {
    id: 'digits', title: 'Digit Sum', diff: 'medium', concepts: ['while', '% 10', '/ 10'],
    why: 'Card numbers, Aadhaar and barcodes use digit sums to catch typing mistakes.',
    prompt: 'Add the digits of a number that is 0 or more.\n\nExample: `digitSum(2405)` returns `11`',
    m: 'static int digitSum(int n)', body: 'int sum = 0;\nwhile (n > 0) {\n    sum += n % 10;\n    n /= 10;\n}\nreturn sum;',
    tests: [['digitSum(2405)', 'the example'], ['digitSum(7)', 'one digit'], ['digitSum(0)', 'zero'], ['digitSum(999999)', 'many nines']],
    hints: ['`n % 10` is the last digit. `n / 10` removes it.', 'Keep going while `n > 0`.'],
    expl: 'We do not know the number of digits, so a while loop fits better than a for loop.'
  },
  {
    id: 'savings', title: 'How Many Days?', diff: 'medium', concepts: ['while', 'counter'],
    why: '"How long until we reach X?" is a while loop in every finance app.',
    prompt: 'You save Rs 10 on day 1, and each day Rs 5 more than the day before (10, 15, 20, ...). On which day do you have **at least** the target?\n\nExample: `daysToSave(45)` returns `3`, because 10 + 15 + 20 = 45. A target of 0 needs 0 days.',
    m: 'static int daysToSave(int target)', body: 'int saved = 0;\nint today = 10;\nint days = 0;\nwhile (saved < target) {\n    saved += today;\n    today += 5;\n    days++;\n}\nreturn days;',
    tests: [['daysToSave(45)', 'exactly reached'], ['daysToSave(46)', 'one rupee more'], ['daysToSave(10)', 'the first day'], ['daysToSave(0)', 'nothing to save'], ['daysToSave(1000)', 'a big target']],
    hints: ['Three things change every day: the savings, the next amount and the day count.', 'Loop `while (saved < target)`.'],
    expl: 'The condition is checked before every round, so a target of 0 gives 0 rounds.'
  },
  {
    id: 'prime', title: 'Prime Check', diff: 'hard', concepts: ['for', 'early return', 'efficiency'],
    why: 'Prime numbers protect every https page you open.',
    prompt: 'Return `true` when `n` is prime: bigger than 1, and divisible only by 1 and itself. It must be quick for a number like 2147483647.\n\nExamples: `isPrime(7)` is `true`, `isPrime(9)` is `false`',
    m: 'static boolean isPrime(int n)', body: 'if (n < 2) return false;\nfor (long i = 2; i * i <= n; i++) {\n    if (n % i == 0) return false;\n}\nreturn true;',
    tests: [['isPrime(7)', 'a prime'], ['isPrime(9)', 'a square'], ['isPrime(1)', 'one is not prime'], ['isPrime(2)', 'the smallest prime'], ['isPrime(25)', 'five times five'], ['isPrime(2147483647)', 'a huge prime, quickly'], ['isPrime(-7)', 'below zero']],
    hints: ['The first divider you find ends the search: `return false` inside the loop.', 'If nothing up to the square root divides n, nothing will. Loop while `i * i <= n`, with a `long i` so i * i cannot overflow.'],
    expl: 'Stopping at the square root means 46,341 rounds instead of two billion.'
  },
  {
    id: 'days', title: 'Shift Planner', diff: 'easy', concepts: ['switch', 'arrow case'],
    why: 'A switch reads like a table, so everyone can check the rule at a glance.',
    prompt: 'Return the opening hours for a day. Use a `switch`.\n\n| Day | Hours |\n|---|---|\n| `"Sun"` | `"closed"` |\n| `"Sat"` | `"9-13"` |\n| `"Mon"` to `"Fri"` | `"9-18"` |\n| anything else | `"unknown day"` |',
    m: 'static String hours(String day)', body: 'return switch (day) {\n    case "Sun" -> "closed";\n    case "Sat" -> "9-13";\n    case "Mon", "Tue", "Wed", "Thu", "Fri" -> "9-18";\n    default -> "unknown day";\n};',
    tests: [['hours("Sun")', 'Sunday'], ['hours("Sat")', 'Saturday'], ['hours("Mon")', 'Monday'], ['hours("Fri")', 'Friday'], ['hours("Holiday")', 'not a day']],
    hints: ['One case can hold many values: `case "Mon", "Tue" -> ...`', '`return switch (day) { ... };` with a `default` at the end, and a `;` after the closing brace.'],
    expl: 'The arrow form gives back a value and never falls into the next case.'
  },
  {
    id: 'calc', title: 'Pocket Calculator', diff: 'medium', concepts: ['switch', 'char', 'edge case'],
    why: 'Every command, menu and chat bot starts with "which one did the user pick?".',
    prompt: 'Work out `a op b` for `+`, `-`, `*` and `/`. The answer is a whole number. Return `0` when dividing by zero, and also for an operator you do not know.\n\nExample: `calc(7, \'*\', 6)` returns `42`',
    m: 'static int calc(int a, char op, int b)', body: 'return switch (op) {\n    case \'+\' -> a + b;\n    case \'-\' -> a - b;\n    case \'*\' -> a * b;\n    case \'/\' -> b == 0 ? 0 : a / b;\n    default -> 0;\n};',
    tests: [["calc(7, '*', 6)", 'times'], ["calc(7, '+', 6)", 'plus'], ["calc(7, '-', 9)", 'minus'], ["calc(7, '/', 2)", 'whole division'], ["calc(7, '/', 0)", 'divide by zero'], ["calc(7, '?', 6)", 'unknown operator']],
    hints: ["A char is written with single quotes: `case '+' -> ...`", 'For the division use the ternary: `b == 0 ? 0 : a / b`.'],
    expl: 'The switch picks the rule and the ternary handles the one dangerous case.'
  },
  {
    id: 'fizz', title: 'Stamp Pattern', diff: 'medium', concepts: ['for', 'if order', '%'],
    why: 'It looks like a game, but it tests one real skill: putting the special case first.',
    prompt: 'Return the stamps for parcels 1 to `n`, joined with one space:\n\n- divisible by 3 **and** 5: `FastSafe`\n- divisible by 3: `Fast`\n- divisible by 5: `Safe`\n- otherwise the number\n\nExample: `stamps(5)` returns `"1 2 Fast 4 Safe"`',
    m: 'static String stamps(int n)', body: 'String out = "";\nfor (int i = 1; i <= n; i++) {\n    if (i > 1) out += " ";\n    if (i % 15 == 0) out += "FastSafe";\n    else if (i % 3 == 0) out += "Fast";\n    else if (i % 5 == 0) out += "Safe";\n    else out += i;\n}\nreturn out;',
    tests: [['stamps(5)', 'the example'], ['stamps(15)', 'reaches FastSafe'], ['stamps(1)', 'one parcel'], ['stamps(0)', 'no parcels']],
    hints: ['Check "both" first. If you check 3 first, 15 never gets there.', 'Add the space before every item except the first.'],
    expl: '15 also divides by 3, so the most special question must be asked first.'
  },
  {
    id: 'pattern', title: 'Pattern Forge', diff: 'hard', concepts: ['nested loops', 'repeat', 'conditions'],
    why: 'Drawing a shape from rules is how charts and game boards are made.',
    prompt: 'Return a diamond of `*` as text. `size` is the number of rows, and it is odd. Lines are joined with `\\n`, with no spaces at the line ends.\n\n`diamond(5)` returns:\n\n```\n  *\n ***\n*****\n ***\n  *\n```',
    m: 'static String diamond(int size)', body: 'String out = "";\nint middle = size / 2;\nfor (int row = 0; row < size; row++) {\n    int gap = Math.abs(middle - row);\n    if (row > 0) out += "\\n";\n    out += " ".repeat(gap) + "*".repeat(size - 2 * gap);\n}\nreturn out;',
    tests: [['diamond(5)', 'the example'], ['diamond(1)', 'one star'], ['diamond(3)', 'three rows'], ['diamond(7)', 'seven rows']],
    hints: ['For each row, how far is it from the middle row? That is the number of spaces.', 'With `gap = Math.abs(size / 2 - row)`, the row has `size - 2 * gap` stars.'],
    expl: 'One formula for the distance from the middle replaces separate loops for the upper and lower half.'
  },
  {
    id: 'bug', title: 'Spot the Bug: The Loop That Counts Wrong', diff: 'medium', concepts: ['off by one', 'debugging'],
    why: 'Off-by-one mistakes are the most common loop bug at every level.',
    prompt: 'This method should count how often a letter appears in a text. `count("banana", \'a\')` must be `3`, but the program stops with an error. **Find and fix the bug.**',
    starter: 'public class Main {\n    static int count(String text, char letter) {\n        int found = 0;\n        for (int i = 0; i <= text.length(); i++) {\n            if (text.charAt(i) == letter) {\n                found++;\n            }\n        }\n        return found;\n    }\n}',
    solution: 'public class Main {\n    static int count(String text, char letter) {\n        int found = 0;\n        for (int i = 0; i < text.length(); i++) {\n            if (text.charAt(i) == letter) {\n                found++;\n            }\n        }\n        return found;\n    }\n}',
    tests: [["count(\"banana\", 'a')", 'the example'], ["count(\"tea\", 'z')", 'not there'], ["count(\"\", 'a')", 'empty text'], ["count(\"aaa\", 'a')", 'every letter']],
    hints: ['Run it in the step view. What is `i` when it stops?', 'The last position of "banana" is 5, but its length is 6.'],
    expl: 'With <= the loop asks for position 6, which does not exist. Loops over positions use < length().'
  },
  {
    id: 'bug-open', title: 'Spot the Bug: The Shop That Never Closes', diff: 'easy', concepts: ['&& and ||', 'debugging'],
    why: 'Mixing up "and" and "or" is behind many doors that let everyone in.',
    prompt: 'The office is open from 9 until before 17. `open(20)` must be `false`, but this method says `true` for every hour.\n\n**Find and fix the bug.**',
    m: 'static boolean open(int hour)',
    bug: 'return hour >= 9 || hour < 17;',
    body: 'return hour >= 9 && hour < 17;',
    tests: [['open(20)', 'late evening'], ['open(12)', 'noon'], ['open(9)', 'opening time'], ['open(17)', 'closing time'], ['open(3)', 'night']],
    hints: ['Read the condition aloud for 20: is it at least 9? Is it below 17?', 'With `||` one true side is enough. Here both must be true.'],
    expl: 'Every number is at least 9 or below 17, so the "or" was always true.'
  },
  {
    id: 'bug-early', title: 'Spot the Bug: The Guard Who Looks Once', diff: 'medium', concepts: ['return in a loop', 'debugging'],
    why: 'A check that stops too early looks fine in a quick test and lets bad data through.',
    prompt: 'A code is fine if **all** its characters are digits. `allDigits("12a4")` must be `false`, but it gives `true`.\n\n**Find and fix the bug.**',
    m: 'static boolean allDigits(String code)',
    bug: 'for (int i = 0; i < code.length(); i++) {\n    if (Character.isDigit(code.charAt(i))) {\n        return true;\n    } else {\n        return false;\n    }\n}\nreturn true;',
    body: 'for (int i = 0; i < code.length(); i++) {\n    if (!Character.isDigit(code.charAt(i))) {\n        return false;\n    }\n}\nreturn true;',
    tests: [['allDigits("12a4")', 'a letter inside'], ['allDigits("1234")', 'only digits'], ['allDigits("x1")', 'a letter in front'], ['allDigits("123x")', 'a letter at the end'], ['allDigits("")', 'empty text']],
    hints: ['How many laps does the loop make for "12a4"?', 'One bad character is enough for `false`. When can you be sure of `true`?'],
    expl: '"No" can be said at the first bad character. "Yes" can be said only after the last one, so it belongs behind the loop.'
  },
  {
    id: 'bug-fall', title: 'Spot the Bug: The Price That Falls Through', diff: 'medium', concepts: ['switch', 'break', 'debugging'],
    why: 'Old Java code is full of this kind of switch, and you will have to read it.',
    prompt: 'A small box costs 40, a medium one 60 and a large one 90. Anything else costs 0. `price("small")` must be `40`, but it gives `0`.\n\n**Find and fix the bug.**',
    m: 'static int price(String size)',
    bug: 'int cost = 0;\nswitch (size) {\n    case "small":\n        cost = 40;\n    case "medium":\n        cost = 60;\n    case "large":\n        cost = 90;\n    default:\n        cost = 0;\n}\nreturn cost;',
    body: 'return switch (size) {\n    case "small" -> 40;\n    case "medium" -> 60;\n    case "large" -> 90;\n    default -> 0;\n};',
    tests: [['price("small")', 'the example'], ['price("medium")', 'medium'], ['price("large")', 'large'], ['price("huge")', 'unknown size']],
    hints: ['Step through it. Where does the program go after `cost = 40`?', 'Add `break;` after each case, or use the arrow form from Lab 2.5.'],
    expl: 'Without break, the old switch runs on into all the cases below. The arrow form never does that.'
  }
];
