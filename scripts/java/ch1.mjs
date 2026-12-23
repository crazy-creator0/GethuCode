// Chapter 1: printing, variables, types, arithmetic, strings, methods, input.
export default [
  {
    id: 'hello', title: 'Open the Counter', diff: 'easy', concepts: ['println', 'main'],
    why: 'Every Java program, from a homework file to a bank server, starts in main and tells the world something.',
    prompt: 'Selvi opens the parcel office. Print exactly these two lines:\n\n```\nSelvi Parcels\nOpen now!\n```',
    main: true, sol: 'System.out.println("Selvi Parcels");\nSystem.out.println("Open now!");',
    tests: [{ stdout: 'Selvi Parcels\nOpen now!', d: 'prints the two lines' }],
    hints: ['You need two print statements, one per line.', 'Start with `System.out.println("Selvi Parcels");`'],
    expl: 'println prints the text and then moves to a new line, so two calls make two lines.'
  },
  {
    id: 'price-row', title: 'Price Board Row', diff: 'easy', concepts: ['print', 'printf'],
    why: 'Bills, reports and logs all need neat columns with two decimals.',
    prompt: 'Print one line with `printf`: the item, a colon and a space, then the price with two decimals.\n\nWrite `priceRow(item, price)`. It **prints**, it does not return.\n\nExample: `priceRow("Small box", 40.5)` prints `Small box: Rs 40.50`',
    m: 'static void priceRow(String item, double price)', body: 'System.out.printf("%s: Rs %.2f%n", item, price);',
    tests: [{ run: 'priceRow("Small box", 40.5);', d: 'the example' }, { run: 'priceRow("Letter", 5);', d: 'a whole price' }, { run: 'priceRow("Crate", 1249.999);', d: 'rounds to two decimals' }],
    hints: ['`%s` is a place for text, `%.2f` for a number with two decimals.', '`System.out.printf("%s: Rs %.2f%n", ...)` with the two values after the text.'],
    expl: '%.2f rounds to two decimals and always shows both of them. %n ends the line.'
  },
  {
    id: 'swap', title: 'Swap the Shelves', diff: 'easy', concepts: ['variables', 'temp variable'],
    why: 'Sorting is nothing more than many swaps, so this three-line move is inside every sort.',
    prompt: 'Two parcels are on the wrong shelves. The program reads two words. Put the first into `a`, the second into `b`, **swap the two variables**, then print `a` and `b` with a space between.\n\nWith the input `tea` and `rice`, print `rice tea`.',
    starter: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        String a = in.next();\n        String b = in.next();\n        // Swap a and b here\n\n        System.out.println(a + " " + b);\n    }\n}',
    solution: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        String a = in.next();\n        String b = in.next();\n        String temp = a;\n        a = b;\n        b = temp;\n        System.out.println(a + " " + b);\n    }\n}',
    tests: [{ stdin: 'tea\nrice\n', d: 'two words' }, { stdin: 'one\ntwo\n', d: 'two other words' }, { stdin: 'same\nsame\n', d: 'equal words' }],
    hints: ['If you write `a = b` first, the old value of a is lost. Keep it somewhere.', 'Make a third variable: `String temp = a;`'],
    expl: 'The third variable keeps the old value of a while b is copied into a.'
  },
  {
    id: 'parcels', title: 'Boxes and Leftovers', diff: 'easy', concepts: ['integer division', 'remainder'],
    why: 'Pages of results, seats in a bus, minutes and seconds: all use / and % together.',
    prompt: 'A crate holds `size` parcels. Return a text that says how many crates are **full** and how many parcels are left over.\n\nExample: `pack(17, 5)` returns `"3 full, 2 left"`',
    m: 'static String pack(int parcels, int size)', body: 'return parcels / size + " full, " + parcels % size + " left";',
    tests: [['pack(17, 5)', 'the example'], ['pack(20, 5)', 'nothing left'], ['pack(3, 10)', 'less than one crate'], ['pack(0, 4)', 'no parcels']],
    hints: ['Whole number division drops the rest: 17 / 5 is 3.', 'The rest is `parcels % size`.'],
    expl: 'With two ints, / keeps only the whole part and % gives what remains.'
  },
  {
    id: 'average', title: 'Honest Average', diff: 'easy', concepts: ['int division', 'double'],
    why: 'An average that silently drops its decimals is one of the most common beginner bugs in real reports.',
    prompt: 'Return the average weight of three parcel readings as a `double`, with its decimals. Accept the full int range including signed adjustments.\n\nExample: `average(1, 2, 2)` returns `1.6666666666666667`',
    m: 'static double average(int a, int b, int c)', body: 'return ((long) a + b + c) / 3.0;',
    tests: [['average(1, 2, 2)', 'keeps the decimals'], ['average(3, 3, 3)', 'a whole average'], ['average(0, 0, 1)', 'below one'], ['average(10, 11, 13)', 'bigger numbers'],
      ['average(Integer.MAX_VALUE, Integer.MAX_VALUE, Integer.MAX_VALUE)', 'largest weights'],
      ['average(Integer.MIN_VALUE, Integer.MIN_VALUE, Integer.MIN_VALUE)', 'negative extreme'],
      ['average(Integer.MAX_VALUE, Integer.MAX_VALUE, Integer.MIN_VALUE)', 'mixed signs, the first two already overflow']],
    hints: ['int / int gives an int, even when the method returns a double.', 'Widen the first operand before adding. Divide the long sum by `3.0`.'],
    expl: 'Java evaluates the sum first. Casting a to long makes both additions wide enough for any three ints. A cast around the completed sum comes too late. Dividing by 3.0 preserves the fractional part.'
  },
  {
    id: 'seconds', title: 'Clock Maker', diff: 'medium', concepts: ['remainder', 'formatted'],
    why: 'Video players, timers and delivery apps all turn plain seconds into a clock.',
    prompt: 'Turn a number of seconds into `H:MM:SS`. Minutes and seconds always have two digits.\n\nExample: `clock(3725)` returns `"1:02:05"`',
    m: 'static String clock(int total)', body: 'int hours = total / 3600;\nint minutes = total % 3600 / 60;\nint seconds = total % 60;\nreturn "%d:%02d:%02d".formatted(hours, minutes, seconds);',
    tests: [['clock(3725)', 'the example'], ['clock(59)', 'under a minute'], ['clock(3600)', 'exactly one hour'], ['clock(0)', 'zero'], ['clock(86399)', 'one second before a day']],
    hints: ['One hour is 3600 seconds. What is left after the hours is `total % 3600`.', '`%02d` prints a number with two digits, adding a 0 in front.'],
    expl: 'Each step takes the whole part with / and passes the rest on with %. %02d pads with a zero.'
  },
  {
    id: 'label', title: 'Clean Label', diff: 'easy', concepts: ['strip', 'toUpperCase', 'replace'],
    why: 'People type names with extra spaces and mixed capitals. Every form cleans its text before saving.',
    prompt: 'Clean a label: remove the spaces at both ends, make it all capitals, and turn every space inside into `_`.\n\nExample: `clean("  java is fun ")` returns `"JAVA_IS_FUN"`',
    m: 'static String clean(String text)', body: 'return text.strip().toUpperCase().replace(" ", "_");',
    tests: [['clean("  java is fun ")', 'the example'], ['clean("tea")', 'one word'], ['clean(" Chennai Central ")', 'mixed capitals'], ['clean("")', 'empty text']],
    hints: ['Each method gives back a new text, so you can chain them with dots.', '`text.strip()` first, then `.toUpperCase()`, then `.replace(" ", "_")`.'],
    expl: 'strip must come before replace, otherwise the outer spaces would become underscores.'
  },
  {
    id: 'initials', title: 'Name Tag', diff: 'medium', concepts: ['charAt', 'indexOf', 'substring'],
    why: 'Chat apps show two letters when a person has no photo.',
    prompt: 'The text is a first and a last name with one space between. Return the two first letters as capitals, with dots.\n\nExample: `initials("selvi kumar")` returns `"S.K."`',
    m: 'static String initials(String name)', body: 'int space = name.indexOf(" ");\nString letters = name.substring(0, 1) + "." + name.substring(space + 1, space + 2) + ".";\nreturn letters.toUpperCase();',
    tests: [['initials("selvi kumar")', 'the example'], ['initials("Anbu Raj")', 'capitals already'], ['initials("a b")', 'very short names']],
    hints: ['`name.indexOf(" ")` tells you where the space is. The last name starts one step after it.', '`name.substring(0, 1)` is the first letter as text.'],
    expl: 'substring gives text, so joining with + is safe. charAt gives a char, and char + char would add their numbers.'
  },
  {
    id: 'same-code', title: 'Same Pickup Code', diff: 'easy', concepts: ['equals', 'equalsIgnoreCase'],
    why: 'Comparing text with == is the most famous Java bug. It often works in a test and fails for real users.',
    prompt: 'Return `true` when the typed code matches the parcel code. Capitals do not matter, and spaces at the ends of the typed code do not matter.\n\nExample: `matches(" ab12 ", "AB12")` returns `true`',
    m: 'static boolean matches(String typed, String code)', body: 'return typed.strip().equalsIgnoreCase(code);',
    tests: [['matches(" ab12 ", "AB12")', 'the example'], ['matches("AB12", "AB12")', 'exactly equal'], ['matches("AB13", "AB12")', 'a wrong code'], ['matches("", "AB12")', 'nothing typed']],
    hints: ['Never compare text with ==.', 'There is a method for this: `equalsIgnoreCase`.'],
    expl: '== asks "is it the same object?". equalsIgnoreCase compares the letters.'
  },
  {
    id: 'fare', title: 'Delivery Fare', diff: 'easy', concepts: ['methods', 'parameters', 'return'],
    why: 'Pricing rules live in small methods, so they can be tested and changed in one place.',
    prompt: 'A delivery costs Rs 30, plus Rs 8 for every kilometre. Return the fare.\n\nExample: `fare(5)` returns `70`',
    m: 'static int fare(int km)', body: 'return 30 + 8 * km;',
    tests: [['fare(5)', 'the example'], ['fare(0)', 'pickup at the counter'], ['fare(100)', 'a long trip']],
    hints: ['Use `return`, not println. The tests look at what the method gives back.', 'Java multiplies before it adds, so no brackets are needed.'],
    expl: 'The method takes a value in, works out the answer and hands it back with return.'
  },
  {
    id: 'compose', title: 'Two Helpers', diff: 'medium', concepts: ['methods', 'reuse'],
    why: 'Big programs are small methods calling other small methods.',
    prompt: 'Write **two** methods.\n\n- `shout(text)` returns the text in capitals with `!` at the end.\n- `frame(text)` returns the text **shouted** (use your first method) between `*** ` and ` ***`.\n\nExample: `frame("java")` returns `"*** JAVA! ***"`',
    starter: 'public class Main {\n    static String shout(String text) {\n        // Write your code here\n    }\n\n    static String frame(String text) {\n        // Write your code here\n    }\n}',
    solution: 'public class Main {\n    static String shout(String text) {\n        return text.toUpperCase() + "!";\n    }\n\n    static String frame(String text) {\n        return "*** " + shout(text) + " ***";\n    }\n}',
    tests: [['shout("java")', 'shout alone'], ['frame("java")', 'frame uses shout'], ['frame("open now")', 'two words'], ['shout("")', 'empty text']],
    hints: ['Write `shout` first and test it in your head.', 'Inside `frame`, call `shout(text)` where the text should go.'],
    expl: 'frame does not repeat the capital and ! logic. If the shout rule changes, only one method changes.'
  },
  {
    id: 'input-sum', title: 'Weighing Machine', diff: 'easy', concepts: ['Scanner', 'nextInt'],
    why: 'Reading input is how a program meets its user.',
    prompt: 'Read two whole numbers from the keyboard and print their total like this:\n\n```\nTotal: 12 kg\n```\n\n(for the input `5` and `7`)',
    starter: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}',
    solution: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        int a = in.nextInt();\n        int b = in.nextInt();\n        System.out.println("Total: " + (a + b) + " kg");\n    }\n}',
    tests: [{ stdin: '5\n7\n', d: 'the example' }, { stdin: '0\n0\n', d: 'zeros' }, { stdin: '120\n35\n', d: 'bigger numbers' }],
    hints: ['Make one Scanner: `Scanner in = new Scanner(System.in);`, then use `in.nextInt()` twice.', 'Put brackets around the sum, or + will join the digits: "Total: " + (a + b).'],
    expl: 'Without the brackets, "Total: " + 5 + 7 becomes "Total: 57", because + with text joins.'
  },
  {
    id: 'small-change', title: 'Paise, Not Rupees', diff: 'medium', concepts: ['casting', 'Math.round'],
    why: 'Shops store money as whole paise, because decimals like 0.1 are not exact in any computer.',
    prompt: 'Turn an amount in rupees into whole paise. Round to the nearest paisa.\n\nExample: `toPaise(19.99)` returns `1999`',
    m: 'static long toPaise(double rupees)', body: 'return Math.round(rupees * 100);',
    tests: [['toPaise(19.99)', 'the example'], ['toPaise(0.29)', 'a value that a cast gets wrong'], ['toPaise(5)', 'whole rupees'], ['toPaise(1.15)', 'another tricky decimal']],
    hints: ['Try `(long) (0.29 * 100)`. It gives 28! A cast cuts, it does not round.', '`Math.round` gives a long.'],
    expl: '0.29 * 100 is 28.999999999999996 in every language. A cast would cut that to 28, Math.round gives 29.'
  },
  {
    id: 'spell', title: 'Middle Letters', diff: 'hard', concepts: ['length', 'substring', 'integer division'],
    why: 'Finding the middle is the first step of binary search and of many text tricks.',
    prompt: 'Return the middle of a word: **one** letter when the length is odd, **two** letters when it is even. The word has at least one letter.\n\nExamples: `middle("rice")` returns `"ic"`, `middle("bread")` returns `"e"`\n\nTry to do it without `if`.',
    m: 'static String middle(String word)', body: 'int n = word.length();\nreturn word.substring((n - 1) / 2, n / 2 + 1);',
    tests: [['middle("rice")', 'even length'], ['middle("bread")', 'odd length'], ['middle("a")', 'one letter'], ['middle("ab")', 'two letters'], ['middle("Chennai")', 'seven letters']],
    hints: ['Write the start and end positions for lengths 1, 2, 3, 4 on paper.', 'The start is `(n - 1) / 2`. The end (not included) is `n / 2 + 1`.'],
    expl: 'Whole number division does the work: (n - 1) / 2 and n / 2 are the same for odd lengths and one apart for even ones.'
  },
  {
    id: 'canvas', title: 'Parcel Sticker', diff: 'hard', concepts: ['repeat', 'methods', 'strings'],
    why: 'Receipts and stickers are printed exactly like this: text built to a fixed width.',
    prompt: 'Return a sticker as **three lines** joined with `\\n`. The word is shown in capitals with one space on both sides, and the border fits its length.\n\n`sticker("tea")` returns:\n\n```\n+-----+\n| TEA |\n+-----+\n```',
    m: 'static String sticker(String word)', body: 'String line = "+" + "-".repeat(word.length() + 2) + "+";\nreturn line + "\\n| " + word.toUpperCase() + " |\\n" + line;',
    tests: [['sticker("tea")', 'the example'], ['sticker("coffee powder")', 'a longer text'], ['sticker("")', 'an empty word']],
    hints: ['The top and bottom lines are the same, so build that line once.', '`"-".repeat(n)` gives n dashes. The word needs two extra for the spaces.'],
    expl: 'The border length depends on the word, so repeat works it out instead of counting by hand.'
  },
  {
    id: 'bug', title: 'Spot the Bug: The Free Discount', diff: 'medium', concepts: ['int division', 'debugging'],
    why: 'This exact bug has shipped in real shops: the discount is always zero and nobody sees an error.',
    prompt: 'This method should return the price after a discount in percent. `afterDiscount(200, 10)` must be `180.0`, but it gives `200.0`. **Find and fix the bug.**',
    starter: 'public class Main {\n    static double afterDiscount(int price, int percent) {\n        double part = percent / 100;\n        return price - price * part;\n    }\n}',
    solution: 'public class Main {\n    static double afterDiscount(int price, int percent) {\n        double part = percent / 100.0;\n        return price - price * part;\n    }\n}',
    tests: [['afterDiscount(200, 10)', 'ten percent'], ['afterDiscount(200, 0)', 'no discount'], ['afterDiscount(80, 50)', 'half price'], ['afterDiscount(99, 100)', 'free']],
    hints: ['Watch the step view: what is `part` after its line?', 'What is `10 / 100` when both are int?'],
    expl: '10 / 100 is 0 with ints. The double on the left does not help, because the division happens first.'
  },
  {
    id: 'bug-red', title: 'Spot the Bug: Three Red Lines', diff: 'easy', concepts: ['compiler errors', 'debugging'],
    why: 'A program that does not compile is the friendliest kind of broken: Java tells you the line.',
    prompt: 'A parcel costs 30 rupees plus 12 for each kilogram, so `fee(2)` must be `54`. This program does not even start.\n\n**Fix all three mistakes.** Repair the first one the compiler names, then run it again.',
    m: 'static int fee(int kg)',
    starter: 'public class Main {\n    static int fee(int kg) {\n        int base = "30";\n        int total = base + kg * 12\n        return totl;\n    }\n}',
    solution: 'public class Main {\n    static int fee(int kg) {\n        int base = 30;\n        int total = base + kg * 12;\n        return total;\n    }\n}',
    tests: [['fee(2)', 'the example'], ['fee(0)', 'an empty box'], ['fee(10)', 'a heavy box']],
    hints: ['Read only the first message. The compiler sometimes gets confused after it.', 'One line gives text to an int, one line has no end, and one name is spelled in two ways.'],
    expl: 'A wrong type, a missing semicolon and a spelling mistake. Compiler errors look bad, but nothing wrong was ever calculated.'
  },
  {
    id: 'bug-order', title: 'Spot the Bug: The Cheap Gift Wrap', diff: 'easy', concepts: ['operator order', 'debugging'],
    why: 'A formula that looks right and gives a slightly wrong bill can cost a shop money for months.',
    prompt: 'Each item costs `price` plus `wrap` for the gift paper. For 3 items, `bill(100, 20, 3)` must be `360`, but it gives `160`.\n\n**Find and fix the bug.**',
    m: 'static int bill(int price, int wrap, int count)',
    bug: 'return price + wrap * count;',
    body: 'return (price + wrap) * count;',
    tests: [['bill(100, 20, 3)', 'the example'], ['bill(100, 0, 3)', 'no wrapping'], ['bill(50, 5, 1)', 'one item'], ['bill(50, 5, 0)', 'no items']],
    hints: ['Work out the wrong answer by hand. Which part happened first?', '`*` comes before `+`. Brackets change that.'],
    expl: 'Without brackets, only the wrapping was multiplied. One item gives the right answer either way, so testing with 1 would hide this bug.'
  },
  {
    id: 'bug-lost', title: 'Spot the Bug: The Label That Never Changes', diff: 'medium', concepts: ['immutable strings', 'debugging'],
    why: 'Java throws the new text away without a warning, and even experienced people miss it.',
    prompt: '`label("  salem ")` must return `"SALEM"`, but the text comes back exactly as it went in.\n\n**Find and fix the bug.**',
    m: 'static String label(String city)',
    bug: 'city.strip();\ncity.toUpperCase();\nreturn city;',
    body: 'return city.strip().toUpperCase();',
    tests: [['label("  salem ")', 'the example'], ['label("Ooty")', 'no spaces'], ['label("")', 'empty text'], ['label(" new delhi")', 'a space in the middle stays']],
    hints: ['Watch `city` in the step view. Does it ever change?', 'A String never changes. `strip()` gives you a **new** text, and somebody has to keep it.'],
    expl: 'Methods of String return a new text. If you do not store or return it, it is lost.'
  }
];
