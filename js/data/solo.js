/**
 * The Solo Gym: find bugs and build programs without help, for every roadmap.
 * The coding tasks are in soloTasks.js. The quizzes use plain sentences and simple made-up code, so every learner can read them.
 * Order here = order of the links in lessons/solo/tutorial.md (a test checks it).
 */
import { SOLO_TASKS as T } from './soloTasks.js';

const base = (id, type, concepts, title, whyMatters, prompt, code) =>
  ({ id: 'solo-' + id, track: 'solo', type, difficulty: 'medium', concepts, title, whyMatters, prompt, code: code ? code.split('\n') : [] });
const M = (id, concepts, title, whyMatters, prompt, code, options, hints, explanation) =>
  Object.assign(base(id, 'mcq', concepts, title, whyMatters, prompt, code), { options: options.map((text, i) => ({ text, correct: i === 0 })), hints, explanation });
const S = (id, concepts, title, whyMatters, prompt, code, answerLine, hints, explanation) =>
  Object.assign(base(id, 'spot', concepts, title, whyMatters, prompt, code), { answerLine, hints, explanation });

export const SOLO = [
  // ---------- 1 Think before you type ----------
  M('kc-c1-gap', ['reading a task', 'missing rules'], 'The Question You Must Ask',
    'Half of all "bugs" are rules that nobody decided. A good programmer finds them before typing.',
    'The boss says: "Give 10 percent off for big orders, but never more than 200 rupees off." What is the **most important** question before you write code?',
    '',
    ['From what amount on is an order "big", and does exactly that amount count?', 'Which programming language should I use?', 'Should the function have a short name, or a long one that says what it does with the order?', 'Can I use a loop?'],
    ['Try to write the answer for an order of 1000 rupees. What is missing?', 'Which word in the sentence can two people understand differently?'],
    '"Big" is not a number. You can\'t write a single example until you know the limit, and the exact limit is where the first bug would sit.'),
  ...T['c1-share'],

  // ---------- 2 Read like a computer ----------
  M('kc-c2-trace', ['tracing', 'loops'], 'Play Computer',
    'If you can follow a program on paper, you can find any bug in it. No tool can do this for you.',
    'Make a table with a column for `a` and one for `b`. What does the program show?',
    'a = 1\nb = 10\nwhile a < b:\n    a = a * 2\n    b = b - 1\nshow a, b',
    ['8 7', '8 8', '4 8', '16 6'],
    ['Write a new row after every round.', 'Round 1 ends with a = 2 and b = 9. Is 2 smaller than 9? Then go on.'],
    'The rounds end with 2 and 9, then 4 and 8, then 8 and 7. Now `8 < 7` is false and the loop stops. The check happens before each round, never in the middle.'),
  M('kc-c2-alias', ['tracing', 'references'], 'Two Names, One Box',
    'This one table row explains hundreds of strange bugs.',
    'In this language a list is **not** copied when you give it a second name (as in Python, JavaScript and Java). What does the program show?',
    'monday = [5, 3]\ntuesday = monday\nadd 7 to tuesday\nmonday = [1]\nshow monday, tuesday',
    ['[1] and [5, 3, 7]', '[1] and [1]', '[5, 3] and [5, 3, 7]', '[1, 7] and [5, 3, 7]'],
    ['Draw the list once and two arrows to it.', '`monday = [1]` moves one arrow to a new list. It doesn\'t touch the old list.'],
    'Both names point to one list, so 7 arrives in it. Then `monday` gets a completely new list, and `tuesday` keeps the old one. Changing a list and giving a name a new list are two different things.'),
  S('c2-line', ['tracing', 'conditions'], 'The Line That Never Runs',
    'Code that never runs is easy to miss when you read, and impossible to miss when you trace.',
    'The program should print `free` for children below 5, `half` below 12 and `full` for everybody else. A child of 3 gets `half`. Trace it with age 3 and click the line where it **decides wrongly**.',
    'read age\nif age < 12:\n    show "half"\nelse if age < 5:\n    show "free"\nelse:\n    show "full"',
    1, ['Go line by line with age 3. Which question comes first?', 'After the first true answer the rest is skipped.'],
    '3 is smaller than 12, so the first question already says yes. The question about 5 can never be reached with a small child. Ask the strictest question first.'),

  // ---------- 3 The bug hunt ----------
  M('kc-c3-first', ['reproduce', 'method'], 'What Do You Do First?',
    'People lose hours because they start with step 4.',
    'A customer writes: "The total is wrong sometimes." What is your **first** step?',
    '',
    ['Find an order that shows the wrong total every time', 'Read all the code from the top', 'Change the rounding, because it is often the rounding', 'Rewrite the function in a cleaner way'],
    ['How will you know that you have repaired it?', '"Sometimes" is not a fact yet.'],
    'Without an example that fails every time you can\'t know if your change helped. Ask for the order number, build the same order and watch it fail.'),
  M('kc-c3-half', ['halving', 'method'], 'A Thousand Lines',
    'Cutting in half is the strongest trick in debugging. It works for data, code and versions.',
    'An import crashes, and exactly one of 1000 lines in the file is broken. The error doesn\'t say which. You load the first half, look if it crashes, and go on with the half that has the broken line. About how many tries do you need?',
    '',
    ['10', '500', '100', '32'],
    ['1000, 500, 250, 125 … how often until one line is left?', 'Doubling: 2, 4, 8, 16 … up to about 1000.'],
    'Each try removes half: 500, 250, 125, 63, 32, 16, 8, 4, 2, 1. Ten tries instead of a thousand. For a million lines it is only twenty.'),
  ...T['c3-receipt'],
  M('kc-c3-proof', ['proof', 'method'], 'It Works Now. Does It?',
    'A bug that vanished by itself comes back on a Friday evening.',
    'You changed three things and the error is gone. What do you do **next**?',
    '',
    ['Take the changes back one by one until the error returns, so you know which one was the cause', 'Commit all three changes quickly, with a message that lists them, before something breaks again', 'Add a comment: "don\'t touch"', 'Change a fourth thing to be sure'],
    ['Can you explain why the error is gone?', 'Two of the three changes may be useless, or hide a new bug.'],
    'If you can\'t switch the bug on and off, you haven\'t found it. Change one thing at a time, and keep only the change that you can explain.'),

  // ---------- 4 Read every error ----------
  S('c4-python', ['stack trace', 'Python'], 'Where Did It Crash? (Python)',
    'The answer is nearly always on the screen. Most people don\'t read it.',
    'Click the line that tells you the **file and line** where the program stopped.',
    'Traceback (most recent call last):\n  File "shop.py", line 41, in <module>\n    main()\n  File "shop.py", line 36, in main\n    print(receipt(order))\n  File "shop.py", line 22, in receipt\n    total += price_of(item)\n  File "shop.py", line 9, in price_of\n    return float(item["price"])\nValueError: could not convert string to float: \'\'',
    7, ['Python writes "most recent call last". So where is the newest call?', 'The last line says what happened. The place is just above it.'],
    'Python traces are read from the bottom: first what happened (an empty text can\'t become a number), then where (line 9), then who called it.'),
  S('c4-js', ['stack trace', 'JavaScript'], 'Who Sent the Wrong Value? (JavaScript)',
    'The place where it crashes and the place where the mistake is made are often different.',
    '`priceOf(item)` is correct, but it got `undefined` instead of an item. Click the line of **your own** code that gave it the wrong list.',
    'TypeError: Cannot read properties of undefined (reading \'price\')\n    at priceOf (/shop/cart.js:8:21)\n    at Array.reduce (<anonymous>)\n    at total (/shop/cart.js:14:16)\n    at Layer.handle (/shop/node_modules/express/lib/router/layer.js:95:5)',
    3, ['JavaScript puts the newest call at the top. Each line below called the one above.', '`<anonymous>` and `node_modules` are not your files.'],
    '`total` in line 14 called `reduce` with its list, and `reduce` called `priceOf`. Skip the lines that you didn\'t write, and go down to the first one of yours that could have sent the wrong value.'),
  S('c4-java', ['stack trace', 'Java'], 'The Real Reason (Java)',
    'Long Java traces frighten people. One word in them shows you where to look.',
    'Click the line that names the **first** cause of the crash.',
    'Exception in thread "main" java.lang.IllegalStateException: Cannot load the menu\n    at shop.Menu.load(Menu.java:31)\n    at shop.Main.main(Main.java:12)\nCaused by: java.lang.NumberFormatException: For input string: "15 "\n    at java.base/java.lang.Integer.parseInt(Integer.java:652)\n    at shop.Menu.readPrice(Menu.java:44)\n    at shop.Menu.load(Menu.java:27)\n    ... 1 more',
    3, ['The first line is only the wrapper: "cannot load the menu". Why not?', 'Look for the **last** "Caused by".'],
    'The last `Caused by` is the origin: the text `"15 "` has a space at the end. The first line of your own code below it, `Menu.java:44`, is where you repair it.'),
  M('kc-c4-php', ['error messages', 'PHP'], 'Two Files in One Message (PHP)',
    'A good message names two places: where the rule is, and where it was broken.',
    'The function in `price.php` is right. In which place do you look **first**?',
    'PHP Fatal error:  Uncaught TypeError: price(): Argument #1 ($count)\nmust be of type int, string given,\ncalled in /shop/cart.php on line 19 and defined in /shop/price.php:4',
    ['cart.php, line 19', 'price.php, line 4', 'Line 1 of cart.php', 'The PHP settings'],
    ['Who gave the string?', '"called in" or "defined in"?'],
    '"Defined in" is the rule. "Called in" is the place that broke the rule: line 19 sends a text, probably straight from a form.'),

  // ---------- 5 Look inside ----------
  M('kc-c5-print', ['printing', 'types'], 'A Print That Tells the Truth',
    'A lazy print can hide the bug that you are looking for.',
    'You print a value and see `42`, but the comparison with the number 42 is false. What do you print to **see** the reason?',
    '',
    ['The value together with its type, in a form that shows quotes and spaces', 'The same value once more, further down, to see whether it has changed in the meantime', 'The word "here"', 'The value in capital letters'],
    ['What could look like 42 and not be 42?', 'Python has `repr`, JavaScript `JSON.stringify`, PHP `var_dump`.'],
    'It could be the text `"42"` or `"42 "`. `repr(x)`, `JSON.stringify(x)`, `var_dump($x)`, or in Java the value between two brackets `[" + x + "]`, makes it visible.'),
  M('kc-c5-step', ['debugger', 'stepping'], 'Over or Into?',
    'Three buttons are enough to use any debugger in the world.',
    'The debugger stands on `total = add_tax(sum)`. You **trust** `add_tax`, because it has good tests. You want to see the new `total`. Which button do you press?',
    '',
    ['Step over', 'Step into', 'Step out', 'Continue'],
    ['Do you want to see the lines inside of `add_tax`?', 'One of the buttons runs the whole call and stops on the next line.'],
    '"Step over" runs the call and stops on the next line. "Step into" goes inside the function, "step out" runs to the end of the current function, and "continue" runs to the next breakpoint.'),
  M('kc-c5-when', ['debugger', 'conditional breakpoint'], 'Only Customer 4711',
    'Nobody presses "continue" 4710 times.',
    'A loop runs over 9000 customers. Only customer 4711 gets a wrong bill. What is the quickest way to stop there?',
    '',
    ['A breakpoint with the condition: the id is 4711', 'A breakpoint in the loop and a lot of patience', 'Delete the other customers from the database', 'A print of every customer'],
    ['Right-click a breakpoint in VS Code or IntelliJ.', 'The debugger can ask a question before it stops.'],
    'A conditional breakpoint stops only if its question is true. Without a debugger, an `if` with a print inside does the same job.'),
  M('kc-c5-bisect', ['git bisect', 'halving'], 'It Worked Last Month',
    'If you know a good version, you don\'t have to read the code at all.',
    'The export worked a month ago. Since then there were 200 commits, and today it is broken. You can test the export in one minute. What finds the guilty commit fastest?',
    '',
    ['git bisect: test the commit in the middle, then the middle of the bad half', 'Read all 200 commits', 'Start with the newest commit and go back one by one, because the bug is probably young', 'Ask everybody in the team what they changed'],
    ['This is the trick with the 1000 lines again.', '200, 100, 50, 25 …'],
    '`git bisect` cuts the history in half each time. About 8 tests instead of 200, and at the end you have one small change to read.'),

  // ---------- 6 Bug families ----------
  ...T['c6-warmest'],
  ...T['c6-remove'],
  ...T['c6-scores'],
  ...T['c6-paise'],
  ...T['c6-seats'],
  ...T['c6-memory'],
  M('kc-c6-family', ['bug families', 'symptoms'], 'Name the Family',
    'Doctors know the illness from the signs. You can learn that for bugs.',
    'The sign: the program is right on the first call and wrong on the second call with the same input. Which family do you check first?',
    '',
    ['Something stays alive between the calls: a list, a variable outside, a cache', 'A wrong start value such as 0', 'A text that is compared like a number', 'A limit with < instead of <='],
    ['The input is the same. So what else is different in the second call?', 'A wrong start value would already be wrong the first time.'],
    'Same input, different answer: the function depends on something that isn\'t in its input. Look for a list or a variable that lives longer than the call.'),

  // ---------- 7 Only a symptom ----------
  ...T['c7-parking'],
  ...T['c7-room'],
  M('kc-c7-new', ['regression', 'several bugs'], 'A New Error After Your Fix',
    'This moment makes people throw away a good repair.',
    'You repaired a crash and can explain it. Now a check that was green before is red, with another wrong number. What is the **most likely** story?',
    '',
    ['The first bug stopped the program too early and hid the second one, or your change touched another rule: look at the red check', 'Your repair is wrong for sure, because a green check never turns red after a correct change: take it back and try something else', 'The check is broken: remove it', 'The computer needs a restart'],
    ['Did the program ever reach this place before?', 'You can explain the first repair. So keep it and read the new sign.'],
    'Bugs cover each other. After every repair run **all** checks, read the red one and start the hunt again from step 1. Never remove a check because it is red.'),
  ...T['c7-report'],

  // ---------- 8 Tests that catch ----------
  M('kc-c8-order', ['regression test', 'method'], 'Test First or Repair First?',
    'A bug that has a test never comes back in silence.',
    'You found the reason for a bug. In which order do you work?',
    '',
    ['Write a test that is red because of the bug, repair, see it green, run all tests', 'Repair, look at the screen, commit', 'Repair the bug, then write a test for it, see that the test is green, and commit both', 'Write a test, delete it when it is green'],
    ['How do you know that a green test can also be red?', 'A test that never was red has proved nothing.'],
    'Red first shows that the test really sees the bug. Then green means something. The test stays in the project for ever.'),
  ...T['c8-sort'],
  ...T['c8-shrink'],

  // ---------- 9 From an empty file ----------
  M('kc-c9-slice', ['planning', 'small steps'], 'The First Ten Lines',
    'Beginners write 200 lines and then press Run for the first time. Then they have 200 suspects.',
    'You build a shopping list app: add, delete, tick off, save, search. What do you write **first**?',
    '',
    ['Add one item and show the list, then run it', 'All functions with their names but without a body, so that the plan of the whole app is complete', 'The search, because it is the hardest', 'A beautiful start page'],
    ['What is the smallest thing that you can run and look at?', 'After it works, every next step starts from a program that works.'],
    'Take one thin slice from input to output, run it, and add the next slice. If something breaks, it is in the last ten lines.'),
  ...T['c9-robot'],
  ...T['c9-undo'],
  ...T['c9-room'],
  ...T['c9-order'],
  ...T['c9-calc'],

  // ---------- 10 Stuck, and still moving ----------
  M('kc-c10-stuck', ['being stuck', 'habits'], 'Twenty Minutes Without Progress',
    'Being stuck is a normal part of the job. Good programmers have a plan for it.',
    'You have looked at the same 30 lines for twenty minutes. Which step brings you further?',
    '',
    ['Explain the program aloud, line by line, and make the example smaller', 'Look at the same lines for twenty more minutes', 'Copy a solution and go on', 'Change signs until the test is green'],
    ['Your eyes read what you wanted to write, not what is there.', 'What forces you to look at every line?'],
    'When you explain a line aloud, you notice the one where you say "and this should …". That is where you print the value.'),
  M('kc-c10-ai', ['learning', 'habits'], 'When Is Help Allowed?',
    'Help at the wrong moment takes away the part of the exercise that makes you strong.',
    'You train to code on your own. Which way of using an assistant or a solution keeps the training alive?',
    '',
    ['After your own honest attempt: compare, close it, and write your version again from an empty file', 'Before you start, to see what it should look like', 'Only for the hard part: read it carefully, paste it in, and write everything around it on your own', 'Never look at other code in your life'],
    ['Which of these ends with **you** writing the code?', 'Reading good code is useful. When?'],
    'First try, then look, then close and write it again. If you can\'t write it again, you have only read it. Reading other people\'s code is fine, copying is not training.'),

  // ---------- 11 The exam ----------
  ...T['c11-wallet'],
  ...T['c11-vans'],
  ...T['c11-wrap'],
  ...T['c11-life']
];

/** Tasks for the daily drill (js/engine/drill.js): repair one, build one. The exam stays out of it. */
export const SOLO_PLAN = {
  fix: ['c6-warmest', 'c6-remove', 'c6-scores', 'c3-receipt', 'c6-seats', 'c6-paise', 'c6-memory', 'c7-parking', 'c7-room', 'c7-report'].map(id => 'solo-' + id),
  build: ['c1-share', 'c8-shrink', 'c9-robot', 'c9-room', 'c8-sort', 'c9-undo', 'c9-order', 'c9-calc'].map(id => 'solo-' + id)
};
