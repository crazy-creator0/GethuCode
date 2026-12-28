/**
 * One exercise for each lab that had none, by chapter. build_java.mjs adds them behind the others of the chapter.
 * `wrong` holds [old, new] changes of the solution: typical mistakes that the tests must notice.
 * `ready` is code that the learner gets, `todo` is what the learner fills in.
 */
const raw = String.raw;
const BLANK = '// Write your code here';
const indent = s => s.split('\n').map(l => (l ? '    ' + l : l)).join('\n');

export function lab(lesson, id, title, diff, concepts, why, prompt, spec) {
  const { ready = '', todo, sol, imp = ['java.util.*'], tests, wrong, around = x => x, ...rest } = spec;
  const file = part => imp.map(i => `import ${i};\n`).join('') + (imp.length ? '\n' : '') + 'public class Main {\n' +
    (ready ? indent('// Ready to use\n' + ready.trim()) + '\n\n' : '') + indent(part.trim()) + '\n}';
  const mistakes = wrong.map(([from, to]) => {
    if (!sol.includes(from)) throw new Error(`${id}: the solution has no ${from}`);
    return { from, to, code: file(around(sol.replace(from, () => to))) };
  });
  return { lab: lesson, id, title, diff, concepts: concepts.split(', '), why, prompt: prompt.trim(), starter: file(todo), solution: file(around(sol)), tests, mistakes, ...rest };
}
/** A single method: the learner gets its first line. */
export const method = (m, body, spec) => ({ m, todo: `${m} {\n    ${BLANK}\n}`, sol: body.trim(), around: b => `${m} {\n${indent(b)}\n}`, ...spec });

export const LABS = {
  1: [
    lab('1.1', 'board', 'Three Lines on the Board', 'easy', 'println, print, printf', 'Every program talks to somebody. Clean output is the first thing people see of your work.', `
Every morning Selvi writes three lines on the notice board. Print them:

1. \`Good morning!\`
2. \`Anbu carries 3 parcels\`
3. \`Total: 7.50 kg, 25% done\`

The name, the number of parcels, the weight and the percent are the inputs. The weight always has two decimals.`,
    method('static void board(String name, int parcels, double kg, int percent)', raw`
System.out.println("Good morning!");
System.out.println(name + " carries " + parcels + " parcels");
System.out.printf("Total: %.2f kg, %d%% done%n", kg, percent);`, {
      imp: [],
      tests: [{ run: 'board("Anbu", 3, 7.5, 25);', d: 'the example' }, { run: 'board("Meena", 0, 0, 0);', d: 'nothing to carry' }, { run: 'board("Raj", 12, 3.14159, 100);', d: 'two decimals' }],
      hints: ['`println` for the first two lines, `printf` for the third.', 'In a pattern, `%.2f` takes the weight, `%d` takes a whole number, and `%%` prints one percent sign.'],
      expl: '`println` joins text and values with `+`. `printf` keeps the text and the format in one pattern, which is easier when decimals matter.',
      wrong: [['%.2f', '%.1f'], ['println("Good morning!")', 'print("Good morning!")']] })),
    lab('1.3', 'cut', 'Cut or Rounded?', 'easy', 'parseDouble, casting, Math.round', 'Prices, weights and percentages all get turned into whole numbers. Cutting and rounding give different money.', `
The weight of one box comes as **text**, for example \`"2.6"\`. All boxes weigh the same.

Calculate the total weight and return \`<cut> or <rounded>\`: first the total without its decimals, then the total rounded to the nearest whole number.

Example: \`weight("2.6", 3)\` is 7.8 kg together and returns \`7 or 8\`.`,
    method('static String weight(String kgText, int boxes)', raw`
double total = Double.parseDouble(kgText) * boxes;
int cut = (int) total;
return cut + " or " + Math.round(total);`, {
      imp: [],
      tests: [['weight("2.6", 3)', 'the example'], ['weight("2.25", 1)', 'both the same'], ['weight("0.5", 1)', 'half goes up'], ['weight("4", 0)', 'no boxes'], ['weight("1.75", 2)', '3.5 kg']],
      hints: ['`Double.parseDouble(kgText)` turns the text into a number.', 'Multiply first. Cut and round only the total, not each box.', '`(int) total` cuts, `Math.round(total)` rounds.'],
      expl: 'A cast with `(int)` throws the decimals away. `Math.round` goes to the nearest whole number. Do it as late as possible, otherwise small losses add up for every box.',
      wrong: [['(int) total', '(int) Double.parseDouble(kgText) * boxes'], ['Math.round(total)', '(int) total']] })),
  ],
  2: [
    lab('2.3', 'every-other', 'Every Second Letter', 'easy', 'for loop, charAt, step', 'Start, question, step: if you control these three, you can walk through any data in any way.', `
Selvi hides a word in a label: only every second letter counts, beginning with the **first**.

Return these letters with a \`-\` between them. \`secret("teas")\` returns \`t-a\`. An empty text gives an empty text.`,
    method('static String secret(String text)', raw`
String out = "";
for (int i = 0; i < text.length(); i += 2) {
    if (i > 0) out += "-";
    out += text.charAt(i);
}
return out;`, {
      imp: [],
      tests: [['secret("teas")', 'the example'], ['secret("Salem")', 'an odd number of letters'], ['secret("a")', 'one letter'], ['secret("")', 'an empty text'], ['secret("ab")', 'two letters'], ['secret("a b c")', 'only the letters at 0, 2 and 4']],
      hints: ['Positions 0, 2, 4: start at 0 and use `i += 2` as the step.', 'The `-` stands in front of every letter except the first one.'],
      expl: 'The question `i < text.length()` stops in time for even and odd lengths. The step does not have to be `i++`.',
      wrong: [['int i = 0', 'int i = 1'], ['i < text.length()', 'i < text.length() - 1'], ['if (i > 0) out += "-";\n    out += text.charAt(i);', 'out += text.charAt(i) + "-";']] })),
    lab('2.6', 'bug-run', 'Spot the Bug: The Longest Row of Lamps', 'medium', 'debugging, loops, edge cases', 'Most real bugs come in pairs: you fix the crash, and behind it waits a wrong answer.', `
\`longest(text)\` returns how often the same letter stands in a row, at most. For \`"aabbbc"\` that is 3.

The code has **two** bugs: it crashes, and after you repair that, one kind of input still gives a wrong answer. Use the five steps from the lab. An empty text gives 0.`,
    { m: 'static int longest(String text)', imp: [],
      todo: raw`static int longest(String text) {
    int best = 0;
    int run = 1;
    for (int i = 0; i < text.length(); i++) {
        if (text.charAt(i) == text.charAt(i + 1)) {
            run++;
        } else {
            run = 1;
        }
        best = Math.max(best, run);
    }
    return best;
}`,
      sol: raw`static int longest(String text) {
    int best = text.isEmpty() ? 0 : 1;
    int run = 1;
    for (int i = 0; i < text.length() - 1; i++) {
        if (text.charAt(i) == text.charAt(i + 1)) {
            run++;
        } else {
            run = 1;
        }
        best = Math.max(best, run);
    }
    return best;
}`,
      tests: [['longest("aabbbc")', 'the example'], ['longest("abc")', 'all different'], ['longest("a")', 'one letter'], ['longest("")', 'an empty text'], ['longest("abbb")', 'the longest row is at the end'], ['longest("aaab")', 'and at the start']],
      hints: ['The crash: which `i` looks at a letter that does not exist?', 'After the first repair, try the smallest inputs: an empty text and a text with one letter.', 'With one letter the loop never runs. What is in `best` then?'],
      expl: '`charAt(i + 1)` needs one letter behind `i`, so the loop ends one step earlier. With one letter there is no lap at all, so `best` must already be right before the loop.',
      wrong: [['text.isEmpty() ? 0 : 1', '0'], ['text.isEmpty() ? 0 : 1', '1'], ['text.length() - 1', 'text.length() - 2']] }),
  ],
  3: [
    lab('3.7', 'visitors', 'The Visitor Board', 'medium', 'HashSet, TreeSet, choosing a collection', 'Choosing the right collection often makes ten lines of code disappear.', `
All day Selvi writes down who comes in. Some people come twice. Return the board for the evening:

\`3 names [Anbu, Meena, Raj], first Raj, last Anbu\`

- The number of **different** names
- Every name once, sorted
- Who came first and who came last that day

Without visitors return \`nobody\`. Take the collection that does the work for you.`,
    method('static String board(List<String> visits)', raw`
if (visits.isEmpty()) return "nobody";
Set<String> people = new TreeSet<>(visits);
return people.size() + " names " + people + ", first " + visits.get(0) + ", last " + visits.get(visits.size() - 1);`, {
      tests: [['board(List.of("Raj", "Meena", "Raj", "Anbu"))', 'the example'], ['board(List.of())', 'no visitors'], ['board(List.of("Anbu"))', 'one visitor'], ['board(List.of("Raj", "Raj"))', 'the same person twice'], ['board(List.of("b", "c", "a"))', 'first and last are not the sorted ones']],
      hints: ['Two needs: each name once, and sorted. One collection does both.', '`new TreeSet<>(visits)` takes all names from the list.', 'First and last come from the list, because only the list knows the order of the day.'],
      expl: 'A `TreeSet` keeps each name once and always sorted. The list keeps the order of the day. Two questions, two collections.',
      wrong: [['new TreeSet<>', 'new LinkedHashSet<>'], ['people.size()', 'visits.size()'], [' + visits.get(0) + ', ' + people.iterator().next() + ']] })),
  ],
  '4b': [
    lab('4B.0', 'heavy', 'Count the Heavy Ones', 'easy', 'recursion, base case', 'Before you use recursion for trees and folders, practise it on something you can check by hand.', `
Return how many boxes from position \`i\` to the end weigh **more** than \`limit\`.

Do it with recursion and without a loop: answer for the box at \`i\`, and let the next call answer for the rest.

\`heavy(new int[]{2, 5, 9}, 0, 4)\` returns \`2\`.`,
    method('static int heavy(int[] kg, int i, int limit)', raw`
if (i == kg.length) return 0;
int rest = heavy(kg, i + 1, limit);
return kg[i] > limit ? rest + 1 : rest;`, {
      tests: [['heavy(new int[]{2, 5, 9}, 0, 4)', 'the example'], ['heavy(new int[]{}, 0, 4)', 'no boxes'], ['heavy(new int[]{4, 4}, 0, 4)', 'exactly the limit is not more'], ['heavy(new int[]{9, 9, 9}, 1, 4)', 'start in the middle'], ['heavy(new int[]{9}, 1, 4)', 'start behind the last box']],
      hints: ['The stop: when `i` is `kg.length`, there is nothing left. Which number is right then?', 'Otherwise ask `heavy(kg, i + 1, limit)` for the rest and add 1 if this box is heavy.'],
      expl: 'Each call looks at one box and trusts the next call with the rest. The empty rest has 0 heavy boxes, and that is where the calls stop.',
      wrong: [['kg[i] > limit', 'kg[i] >= limit'], ['return kg[i] > limit ? rest + 1 : rest', 'return kg[i] > limit ? 1 : rest']] })),
    lab('4B.1', 'stack', 'In and Out Again', 'medium', 'recursion, call stack', 'If you can say what happens before and after the call, you can read every recursive method.', `
Show the call stack as text. Each call writes \`in\` with its number, calls the next smaller number, and writes \`out\` after that call has come back. The smallest number is 1.

\`trace(3)\` returns \`in 3, in 2, in 1, out 1, out 2, out 3\`. For 0 or less return an empty text.

Use recursion, no loop.`,
    method('static String trace(int n)', raw`
if (n <= 0) return "";
String inside = trace(n - 1);
return "in " + n + ", " + (inside.isEmpty() ? "" : inside + ", ") + "out " + n;`, {
      tests: [['trace(3)', 'the example'], ['trace(1)', 'one call'], ['trace(0)', 'nothing'], ['trace(-2)', 'below zero must stop too'], ['trace(5)', 'five calls']],
      hints: ['The text of the smaller call stands in the middle, between your `in` and your `out`.', 'For `n = 1` the middle is empty. Then there must not be an extra comma.'],
      expl: 'The last one in is the first one out. Everything in front of the inner call happens on the way down, everything behind it on the way back.',
      wrong: [['n <= 0', 'n == 1'], ['inside.isEmpty() ? "" : inside + ", "', 'inside + ", "']] })),
    lab('4B.2', 'combos', 'How Many Ways to Fill It?', 'medium', 'recursion, choose or skip', 'Discounts, menus and team plans: "in how many ways does it fit?" is always the same small tree.', `
A van must carry **exactly** \`left\` kilograms. Return in how many ways you can choose boxes from position \`i\` on. Every box can be used once, and every weight is at least 1. Two boxes with the same weight are different boxes.

\`ways(new int[]{6, 4, 3, 1}, 0, 7)\` returns \`2\`: 6 + 1, and 4 + 3.

Loading nothing is one way to reach 0.`,
    method('static int ways(int[] kg, int i, int left)', raw`
if (left == 0) return 1;
if (left < 0 || i == kg.length) return 0;
return ways(kg, i + 1, left - kg[i]) + ways(kg, i + 1, left);`, {
      tests: [['ways(new int[]{6, 4, 3, 1}, 0, 7)', 'the example'], ['ways(new int[]{2, 2}, 0, 2)', 'two boxes with the same weight'], ['ways(new int[]{5}, 0, 0)', 'loading nothing'], ['ways(new int[]{}, 0, 3)', 'no boxes'], ['ways(new int[]{4}, 0, 8)', 'a box cannot be used twice'], ['ways(new int[]{1, 2, 3, 4, 5}, 0, 5)', '5, 1+4 and 2+3']],
      hints: ['Two stops: the weight fits exactly (one way found), or it can no longer work (no way).', 'Otherwise add the ways **with** this box and the ways **without** it.', 'Both branches go on at `i + 1`.'],
      expl: 'The lab asked "is it possible?" with `||`. Counting asks both branches and adds them with `+`. The tree of choices is the same.',
      wrong: [['left - kg[i]) + ways(kg, i + 1, left)', 'left - kg[i]) + ways(kg, i + 1, left - 1)'], ['ways(kg, i + 1, left - kg[i])', 'ways(kg, i, left - kg[i])'], ['if (left == 0) return 1;\n', '']] })),
    lab('4B.3', 'cheapest', 'The Cheapest Way Along the Road', 'hard', 'dynamic programming, tabulation', 'Navigation, text comparison and pricing all save small answers and build the big one from them.', `
On the road there is a toll booth at every kilometre. You pay \`toll[i]\` when you stop at booth \`i\`. From each booth you drive 1 or 2 booths further. You may start at booth 0 or at booth 1. The trip ends **behind** the last booth.

Return the lowest price for the whole trip.

\`cheapest(new int[]{10, 15, 20})\` returns \`15\`: start at booth 1 and jump behind the last one. With less than two booths the trip is free.`,
    method('static int cheapest(int[] toll)', raw`
int[] cost = new int[toll.length + 1];
for (int i = 2; i <= toll.length; i++) {
    cost[i] = Math.min(cost[i - 1] + toll[i - 1], cost[i - 2] + toll[i - 2]);
}
return cost[toll.length];`, {
      tests: [['cheapest(new int[]{10, 15, 20})', 'the example'], ['cheapest(new int[]{1, 100, 1, 1, 1, 100, 1, 1, 100, 1})', 'jump over every expensive booth'], ['cheapest(new int[]{})', 'no booths'], ['cheapest(new int[]{7})', 'one booth: start behind it'], ['cheapest(new int[]{3, 2})', 'two booths'], { setup: 'int[] t = new int[60]; Arrays.fill(t, 1);', call: 'cheapest(t)', d: '60 booths: too many for plain recursion' }],
      hints: ['Let `cost[i]` be the lowest price to **arrive** at place `i`. Places 0 and 1 are free, because you may start there.', 'You reach place `i` from `i - 1` or from `i - 2`, and you pay at the booth you come from.', 'The answer is `cost[toll.length]`, the place behind the last booth.'],
      expl: 'Every place needs only the two answers before it. The table turns billions of repeated calls into one walk from left to right.',
      wrong: [['return cost[toll.length]', 'return cost[Math.max(0, toll.length - 1)]'], ['cost[i - 1] + toll[i - 1]', 'cost[i - 1] + toll[i - 2]']] })),
  ],
  '4c': [
    lab('4C.0', 'last-cheap', 'The Last One You Can Pay', 'medium', 'binary search, boundaries', 'Lists of prices, dates and versions are sorted. The border between "yes" and "no" is found in a few steps.', `
The prices are sorted. Return the **position** of the last price that is not higher than \`money\`, or \`-1\` if everything is too expensive.

\`last(new Prices(10, 30, 30, 60), 30)\` returns \`2\`.

Use binary search. \`Prices\` is ready and counts how often you look: \`prices.get(i)\` reads one price, \`prices.size()\` gives the number. You may read at most 12 prices for 1,000.`,
    { ready: raw`static class Prices {
    private final int[] all;
    int reads = 0;

    Prices(int... all) {
        this.all = all;
    }

    int size() {
        return all.length;
    }

    int get(int i) {
        reads++;
        return all[i];
    }
}

static String many(int n, int money) {
    int[] all = new int[n];
    for (int i = 0; i < n; i++) all[i] = i;
    Prices p = new Prices(all);
    return last(p, money) + (p.reads <= 12 ? " quickly" : " but " + p.reads + " reads");
}`, ...method('static int last(Prices prices, int money)', raw`
int lo = 0;
int hi = prices.size();
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (prices.get(mid) <= money) lo = mid + 1;
    else hi = mid;
}
return lo - 1;`, {
      tests: [['last(new Prices(10, 30, 30, 60), 30)', 'the example'], ['last(new Prices(10, 30), 5)', 'everything is too expensive'], ['last(new Prices(10, 30), 99)', 'everything is possible'], ['last(new Prices(), 5)', 'no prices'], ['last(new Prices(10, 30, 60), 45)', 'the price itself is not in the list'], ['many(1000, 700)', '1,000 prices with few reads'], ['many(1000, 0)', 'the border is at the start']],
      hints: ['Search for the first price that is **too high**. The answer stands directly in front of it.', 'If the middle price is all right, everything before it is too: `lo = mid + 1`.', 'At the end `lo` is the first price that is too high, so return `lo - 1`.'],
      expl: 'The loop looks for the border, not for a value. With "nothing fits" the border is 0, and `lo - 1` gives -1 without a special case.',
      wrong: [['<= money', '< money'], ['return lo - 1', 'return lo'], ['lo = mid + 1', 'lo = lo + 1']] }) }),
    lab('4C.1', 'looks', 'Count the Looks', 'easy', 'Big-O, logarithms, loops', '"It was fast with ten rows" is how slow software is born. Count the steps before you have a million.', `
In a sorted list you can search in two ways. Return how many looks each way needs **in the worst case**, as \`<one by one> or <halving>\`.

- One by one: one look for every entry.
- Halving: each look throws away half of the rest. Count how often you can halve \`n\` (without decimals) until 0 is left.

\`looks(8)\` returns \`8 or 4\`, because 8, 4, 2, 1 are four looks.`,
    method('static String looks(int n)', raw`
int halving = 0;
for (int rest = n; rest > 0; rest /= 2) halving++;
return n + " or " + halving;`, {
      imp: [],
      tests: [['looks(8)', 'the example'], ['looks(0)', 'an empty list'], ['looks(1)', 'one entry'], ['looks(1000)', 'a thousand'], ['looks(1000000000)', 'a billion'], ['looks(7)', 'not a power of two']],
      hints: ['Start with `rest = n` and divide by 2 on every lap.', 'The loop goes on while `rest` is bigger than 0, and counts its laps.'],
      expl: 'One by one is O(n), halving is O(log n). For a billion entries that is a billion looks or 30.',
      wrong: [['rest > 0', 'rest > 1'], ['rest /= 2', 'rest -= 2']] })),
    lab('4C.2', 'pairs', 'Two on One Scooter', 'medium', 'two pointers, sorted arrays', 'Two pointers replace a loop in a loop. With 100,000 entries that is the difference between a blink and a coffee break.', `
A scooter carries two parcels with \`limit\` kilograms together at most. The weights are sorted from light to heavy.

Return how many different **pairs of positions** fit. \`pairs(new int[]{1, 3, 5, 9}, 8)\` returns \`3\`: 1+3, 1+5 and 3+5.

Use two pointers. A loop in a loop is too slow for the last test.`,
    method('static long pairs(int[] kg, int limit)', raw`
int left = 0;
int right = kg.length - 1;
long count = 0;
while (left < right) {
    if (kg[left] + kg[right] <= limit) {
        count += right - left;
        left++;
    } else {
        right--;
    }
}
return count;`, {
      tests: [['pairs(new int[]{1, 3, 5, 9}, 8)', 'the example'], ['pairs(new int[]{4, 4, 4}, 8)', 'equal weights are different parcels'], ['pairs(new int[]{4}, 8)', 'one parcel has no partner'], ['pairs(new int[]{}, 8)', 'nothing'], ['pairs(new int[]{5, 6}, 10)', 'too heavy together'], { setup: 'int[] all = new int[100000]; Arrays.fill(all, 1);', call: 'pairs(all, 2)', d: '100,000 parcels: nearly five billion pairs' }],
      hints: ['Start with the lightest and the heaviest. Too heavy together? Then the heaviest fits with nobody: `right--`.', 'If they fit, the light one also fits with **everything between** the two pointers. How many are that?', 'That is `right - left` pairs at once. Then go on with `left++`.'],
      expl: 'Every step finishes one parcel, so there are at most n steps. Counting `right - left` pairs at once is what makes it fast. The result needs a `long`.',
      wrong: [['count += right - left;\n        left++', 'count++;\n        left++'], ['<= limit', '< limit']] })),
    lab('4C.3', 'busiest', 'The Busiest Hours', 'medium', 'sliding window, arrays', 'Shops plan their staff with this question: which three hours in a row are the busiest?', `
\`visitors[i]\` is the number of visitors in hour \`i\`. Return the hour in which the busiest stretch of \`hours\` hours **begins**. If two are equal, take the earlier one.

\`busiest(new int[]{4, 1, 2, 8, 3}, 2)\` returns \`3\`, because 8 + 3 is the most.

If the day is shorter than \`hours\`, or \`hours\` is below 1, return \`-1\`. Slide the window: do not add up every stretch from the start.`,
    method('static int busiest(int[] visitors, int hours)', raw`
if (hours < 1 || visitors.length < hours) return -1;
long sum = 0;
for (int i = 0; i < hours; i++) sum += visitors[i];
long best = sum;
int start = 0;
for (int i = hours; i < visitors.length; i++) {
    sum += visitors[i] - visitors[i - hours];
    if (sum > best) {
        best = sum;
        start = i - hours + 1;
    }
}
return start;`, {
      tests: [['busiest(new int[]{4, 1, 2, 8, 3}, 2)', 'the example'], ['busiest(new int[]{5, 5, 5}, 1)', 'all equal: the first'], ['busiest(new int[]{1, 2}, 3)', 'the day is too short'], ['busiest(new int[]{1, 2, 3}, 3)', 'the whole day'], ['busiest(new int[]{0, 0, 0}, 2)', 'no visitors'], ['busiest(new int[]{1, 2}, 0)', 'zero hours'], { setup: 'int[] v = new int[100000]; v[70000] = 1; v[90000] = 5;', call: 'busiest(v, 40000)', d: 'a very long window' }],
      hints: ['Add up the first window once.', 'One hour further: add `visitors[i]` and subtract `visitors[i - hours]`.', 'The window that ends at `i` begins at `i - hours + 1`.'],
      expl: 'Each step costs one plus and one minus, no matter how long the window is. `>` and not `>=` keeps the earlier one.',
      wrong: [['sum > best', 'sum >= best'], ['i - hours + 1', 'i - hours'], ['visitors.length < hours', 'visitors.length <= hours']] })),
    lab('4C.4', 'regions', 'Cut Off by the Flood', 'hard', 'graphs, breadth-first search, connected components', 'Friend groups, broken networks and islands on a map: they are all the same question.', `
After a flood some roads are gone. \`roads\` holds pairs of depots, and every road works in **both** directions. The depots have the numbers 0 to \`depots - 1\`.

Return how many groups of depots there are. Inside a group you can reach everybody. A depot without a road is a group of its own.

\`groups(5, new int[][]{{0, 1}, {1, 2}, {3, 4}})\` returns \`2\`.`,
    method('static int groups(int depots, int[][] roads)', raw`
List<List<Integer>> next = new ArrayList<>();
for (int i = 0; i < depots; i++) next.add(new ArrayList<>());
for (int[] road : roads) {
    next.get(road[0]).add(road[1]);
    next.get(road[1]).add(road[0]);
}
boolean[] seen = new boolean[depots];
int groups = 0;
for (int start = 0; start < depots; start++) {
    if (seen[start]) continue;
    groups++;
    seen[start] = true;
    Queue<Integer> queue = new ArrayDeque<>(List.of(start));
    while (!queue.isEmpty()) {
        for (int other : next.get(queue.remove())) {
            if (!seen[other]) {
                seen[other] = true;
                queue.add(other);
            }
        }
    }
}
return groups;`, {
      tests: [['groups(5, new int[][]{{0, 1}, {1, 2}, {3, 4}})', 'the example'], ['groups(3, new int[][]{})', 'no roads at all'], ['groups(0, new int[][]{})', 'no depots'], ['groups(3, new int[][]{{2, 1}, {1, 0}})', 'the roads are written backwards'], ['groups(4, new int[][]{{0, 1}, {1, 2}, {2, 0}})', 'a circle, and one depot alone'], ['groups(2, new int[][]{{0, 1}, {0, 1}, {1, 1}})', 'a road twice, and a road to itself']],
      hints: ['First make a list of neighbours for every depot. Enter each road at **both** ends.', 'Go through all depots. If one has not been seen, a new group begins: count it and visit everybody you can reach from there.', 'Mark a depot when you put it into the queue, not when you take it out.'],
      expl: 'One search finds one group completely. So the number of searches you have to start is the number of groups. Every depot and every road is looked at only a few times.',
      wrong: [['    next.get(road[1]).add(road[0]);\n', ''], ['groups++;', 'if (!next.get(start).isEmpty()) groups++;']] })),
  ],
  5: [
    lab('5.2', 'fees', 'One Name, Three Fees', 'medium', 'overloading, default values', 'Good libraries feel simple because the short call and the exact call have the same name.', `
Write the method \`fee\` **three times**. Java picks the right one by the inputs.

- \`fee(int kg, int km)\`: Rs 10 for each kg, plus Rs 2 for each km
- \`fee(int kg)\`: inside the town. That is a trip of 5 km
- \`fee(String kg)\`: the weight as text, such as \`" 3 "\`, with spaces around it. Also inside the town

Write the rule only once. The short versions call the long one. All three return an \`int\`.`,
    { m: 'static int fee(...)', todo: BLANK,
      sol: raw`static int fee(int kg, int km) {
    return kg * 10 + km * 2;
}

static int fee(int kg) {
    return fee(kg, 5);
}

static int fee(String kg) {
    return fee(Integer.parseInt(kg.strip()));
}`, imp: [],
      tests: [['fee(3, 20)', 'weight and distance'], ['fee(3)', 'inside the town'], ['fee(" 3 ")', 'the weight as text'], ['fee(0, 0)', 'nothing'], ['fee("12") + " " + fee(12) + " " + fee(12, 5)', 'all three agree']],
      hints: ['Start with `static int fee(int kg, int km)`. It holds the whole rule.', '`fee(int kg)` only needs `return fee(kg, 5);`', '`Integer.parseInt(kg.strip())` gives the number, and then `fee(...)` picks the version for one `int`.'],
      expl: 'If the price per kilometre changes, you change one line. Three copies of the rule would soon give three different prices.',
      wrong: [['fee(kg, 5)', 'fee(kg, 0)'], ['kg.strip()', 'kg']] }),
  ],
  6: [
    lab('6.5', 'cheapest-ride', 'Every Vehicle Has Its Price', 'medium', 'interfaces, polymorphism', 'When the next vehicle comes, you add one class and change nothing else. That is why companies like interfaces.', `
\`Transport\` and \`Bike\` are ready. Write

1. the class \`Van\`: Rs 100 for the start, then Rs 3 for each km
2. the class \`Drone\`: Rs 20 for each km, but it flies 10 km at most. For a longer way it returns \`-1\`, which means "cannot do it"
3. \`cheapest(List<Transport> fleet, int km)\`: returns the **name** of the cheapest vehicle that can do it. If two are equal, the first one wins. If nobody can, return \`nobody\`

\`cheapest\` must not ask which class it has. It only uses \`cost\` and \`name\`.`,
    { m: 'static String cheapest(List<Transport> fleet, int km)',
      ready: raw`interface Transport {
    int cost(int km);

    default String name() {
        return getClass().getSimpleName();
    }
}

static class Bike implements Transport {
    public int cost(int km) {
        return km * 4;
    }
}

static class Rocket implements Transport {
    public int cost(int km) {
        return km < 500 ? -1 : 1;
    }
}`,
      todo: raw`static class Van implements Transport {
    ${BLANK}
    public int cost(int km) {
        return 0;
    }
}

// Write the class Drone here

static String cheapest(List<Transport> fleet, int km) {
    return "nobody";
}`.replace('${BLANK}', BLANK),
      sol: raw`static class Van implements Transport {
    public int cost(int km) {
        return 100 + km * 3;
    }
}

static class Drone implements Transport {
    public int cost(int km) {
        return km > 10 ? -1 : km * 20;
    }
}

static String cheapest(List<Transport> fleet, int km) {
    Transport best = null;
    for (Transport t : fleet) {
        int cost = t.cost(km);
        if (cost >= 0 && (best == null || cost < best.cost(km))) best = t;
    }
    return best == null ? "nobody" : best.name();
}`,
      tests: [['cheapest(List.of(new Van(), new Bike()), 10)', 'a short way'], ['cheapest(List.of(new Bike(), new Van(), new Drone()), 200)', 'a long way'], ['new Drone().cost(10) + " " + new Drone().cost(11) + " " + new Van().cost(0)', 'the prices of the new classes'], ['cheapest(List.of(new Drone()), 11)', 'too far for the drone'], ['cheapest(List.of(new Van(), new Bike()), 100)', 'equal prices: the first one'], ['cheapest(List.of(new Bike(), new Rocket()), 600)', 'a vehicle you do not know'], ['cheapest(List.of(), 5)', 'no vehicles']],
      hints: ['Copy the form of `Bike`: `static class Drone implements Transport`, with a `public` method.', 'Keep the best vehicle so far in a variable. It starts with `null`.', 'Skip every cost below 0 before you compare.'],
      expl: 'The `Rocket` in the tests is a class you never thought of, and `cheapest` handles it. The method depends on the promise of the interface, not on the classes.',
      wrong: [['cost >= 0 && ', ''], ['cost < best.cost(km)', 'cost <= best.cost(km)'], ['km > 10 ? -1', 'km >= 10 ? -1']] }),
  ],
  7: [
    lab('7.3', 'pour', 'From Any Box Into Any Box', 'hard', 'generics, wildcards, PECS', 'The Java library is full of `? super` and `? extends`. After this you can read those signatures.', `
Write the method \`pour(from, to)\`. It takes every number out of the list \`from\`, turns it into a \`Double\` with \`doubleValue()\` and adds it to the list \`to\`. It returns how many it moved. The list \`from\` stays as it is.

It must work for

- \`from\`: a \`List<Integer>\`, a \`List<Double>\` or any other list of numbers
- \`to\`: a \`List<Double>\`, a \`List<Number>\` or even a \`List<Object>\`

Choose the types of the two inputs yourself. With \`List<Number>\` for both, the tests do not compile.`,
    { m: 'static int pour(... from, ... to)', todo: raw`${'$'}{BLANK}`.replace('${BLANK}', BLANK),
      sol: raw`static int pour(List<? extends Number> from, List<? super Double> to) {
    for (Number n : from) to.add(n.doubleValue());
    return from.size();
}`,
      tests: [{ setup: 'List<Object> to = new ArrayList<>(List.of("start")); int n = pour(List.of(1, 2), to);', call: 'n + " " + to', d: 'whole numbers into a list of anything' },
        { setup: 'List<Double> to = new ArrayList<>(); int n = pour(List.of(0.5), to);', call: 'n + " " + to', d: 'decimals into a list of decimals' },
        { setup: 'List<Number> to = new ArrayList<>(List.of(7)); int n = pour(List.of(3), to);', call: 'n + " " + to', d: 'into a list of numbers' },
        { setup: 'List<Double> to = new ArrayList<>(); int n = pour(new ArrayList<Integer>(), to);', call: 'n + " " + to', d: 'an empty list' },
        { setup: 'List<Integer> from = new ArrayList<>(List.of(4, 5)); List<Object> to = new ArrayList<>(); pour(from, to);', call: 'from + " " + to', d: 'the first list stays as it is' }],
      hints: ['You only **take out** of `from`: it is a producer, so `? extends Number`.', 'You only **put into** `to`: it is a consumer of `Double`, so `? super Double`.', '`static int pour(List<? extends Number> from, List<? super Double> to)`'],
      expl: 'Producer extends, consumer super. `? extends Number` says "some kind of number comes out". `? super Double` says "a Double fits in here". Both together make the method useful for many more lists.',
      wrong: [['List<? extends Number> from', 'List<Number> from'], ['List<? super Double> to', 'List<Double> to'], ['return from.size()', 'return to.size()']] }),
  ],
  8: [
    lab('8.2', 'doors', 'Every Door Gets Locked', 'medium', 'try-with-resources, exceptions, closing', 'Forgotten connections are why servers stop after three days. `try ( ... )` makes forgetting impossible.', `
\`Door\` is ready. It writes \`open\` and \`close\` into the list \`log\`.

Write \`shift(boolean powerCut)\`:

1. Open the doors \`front\` and \`back\`, in this order, with \`try ( ... )\`.
2. If there is a power cut, throw an \`IllegalStateException\` with the text \`power cut\`. Otherwise add \`work\` to the log.
3. Catch this exception and add \`stopped: power cut\` to the log.
4. In **every** case the last entry is \`go home\`.

Never call \`close()\` yourself. The method returns nothing. The tests look at the log.`,
    { m: 'static void shift(boolean powerCut)',
      ready: raw`static final List<String> log = new ArrayList<>();

static class Door implements AutoCloseable {
    private final String name;

    Door(String name) {
        this.name = name;
        log.add("open " + name);
    }

    public void close() {
        log.add("close " + name);
    }
}

static String day(boolean... shifts) {
    log.clear();
    for (boolean powerCut : shifts) shift(powerCut);
    return String.join(", ", log);
}`,
      todo: `static void shift(boolean powerCut) {\n    ${BLANK}\n}`,
      sol: raw`static void shift(boolean powerCut) {
    try (Door front = new Door("front"); Door back = new Door("back")) {
        if (powerCut) throw new IllegalStateException("power cut");
        log.add("work");
    } catch (IllegalStateException e) {
        log.add("stopped: " + e.getMessage());
    } finally {
        log.add("go home");
    }
}`,
      tests: [['day(false)', 'a normal day'], ['day(true)', 'a power cut'], ['day(true, false)', 'the next day is normal again'], ['day(false, false)', 'two normal days'], ['day()', 'a holiday']],
      hints: ['Both doors stand in the same round brackets, with a `;` between them.', '`catch` and `finally` can follow directly after `try ( ... ) { ... }`.', 'Look at the order: the doors are closed **before** `catch` begins.'],
      expl: 'Java closes in reverse order, last opened, first closed. It does so before `catch` and `finally` run, so the doors are already locked when you write the message.',
      wrong: [['Door front = new Door("front"); Door back = new Door("back")', 'Door back = new Door("back"); Door front = new Door("front")'], [' finally {\n        log.add("go home");\n    }', ''], ['        log.add("work");\n', '        log.add("work");\n        front.close();\n']] }),
  ],
  9: [
    lab('9.1', 'logbook', 'The Log Book Keeps Growing', 'medium', 'Files, append, missing file', 'Log files, notes and exports: adding to the end without losing the old lines is daily work.', `
Write \`note(String name, String line)\`.

- It adds the line at the **end** of the file \`name\`. The file is created if it is not there. Old lines stay.
- It returns how many lines are in the file now.

Then write \`lastNote(String name)\`. It returns the last line. If the file does not exist, it returns \`no book\`.`,
    { m: 'static int note(String name, String line) throws IOException', imp: ['java.io.*', 'java.nio.file.*', 'java.util.*'],
      ready: raw`static String firstNote(String name) throws IOException {
    return Files.readAllLines(Path.of(name)).get(0);
}`,
      todo: `static int note(String name, String line) throws IOException {\n    ${BLANK}\n    return 0;\n}\n\nstatic String lastNote(String name) throws IOException {\n    return "";\n}`,
      sol: raw`static int note(String name, String line) throws IOException {
    Path book = Path.of(name);
    Files.writeString(book, line + "\n", StandardOpenOption.CREATE, StandardOpenOption.APPEND);
    return Files.readAllLines(book).size();
}

static String lastNote(String name) throws IOException {
    try {
        List<String> lines = Files.readAllLines(Path.of(name));
        return lines.get(lines.size() - 1);
    } catch (NoSuchFileException e) {
        return "no book";
    }
}`,
      tests: [['note("a.txt", "open") + " " + note("a.txt", "close") + " " + lastNote("a.txt")', 'two lines'], ['lastNote("nothing.txt")', 'the file does not exist'], ['note("b.txt", "only one") + " " + lastNote("b.txt")', 'a new file'], { setup: 'note("c.txt", "one"); note("d.txt", "two");', call: 'lastNote("c.txt") + " " + lastNote("d.txt")', d: 'two books' }, { setup: 'for (int i = 1; i <= 20; i++) note("e.txt", "line " + i);', call: 'firstNote("e.txt") + " " + lastNote("e.txt")', d: 'the first line is still there' }],
      hints: ['`Files.writeString(path, line + "\\n", StandardOpenOption.CREATE, StandardOpenOption.APPEND)`', 'Without `APPEND` the old text is gone.', 'Catch `NoSuchFileException` in `lastNote`. Do not ask `exists` first.'],
      expl: '`CREATE` makes the file if it is missing, `APPEND` writes behind the old text. Catching the exception is safer than asking first, because the file can disappear between the two steps.',
      wrong: [[', StandardOpenOption.CREATE, StandardOpenOption.APPEND', ''], ['line + "\\n"', 'line'], ['lines.get(lines.size() - 1)', 'lines.get(0)']] }),
    lab('9.5', 'codes', 'Find the Tracking Codes', 'medium', 'regular expressions, Matcher, groups', 'Pulling codes, dates and amounts out of messy text is one of the most wanted small jobs in any office.', `
Customers write mails such as \`Where is TN-123? And KL-9 came broken.\`

A tracking code is **two capital letters**, a \`-\`, and **1 to 4 digits**. Find all codes in the text and return them as \`<digits> from <letters>\`, with a comma and a space between them:

\`123 from TN, 9 from KL\`

Without a code return \`no codes\`. A code does not stand inside a longer word: \`XTN-123\` and \`TN-12345\` are not codes.`,
    method('static String codes(String mail)', raw`
Matcher m = Pattern.compile("\\b([A-Z]{2})-(\\d{1,4})\\b").matcher(mail);
List<String> found = new ArrayList<>();
while (m.find()) found.add(m.group(2) + " from " + m.group(1));
return found.isEmpty() ? "no codes" : String.join(", ", found);`, {
      imp: ['java.util.*', 'java.util.regex.*'],
      tests: [['codes("Where is TN-123? And KL-9 came broken.")', 'the example'], ['codes("Good morning")', 'no code'], ['codes("XTN-123 and TN-12345")', 'too many letters, too many digits'], ['codes("tn-12, T-12, TN 12")', 'almost codes'], ['codes("TN-1234")', 'the longest code, and nothing else'], ['codes("")', 'an empty mail']],
      hints: ['Letters: `[A-Z]{2}`. Digits: `\\d{1,4}`. Put each into round brackets to get it later with `group`.', '`\\b` means "here a word begins or ends". Put it in front and behind.', 'In Java text every backslash is written twice: `"\\\\b"`.'],
      expl: '`find` goes from one place to the next, and the groups give you the parts. `\\b` at both ends keeps pieces of longer words out.',
      wrong: [['\\\\d{1,4})\\\\b', '\\\\d{1,4})'], ['"\\\\b([A-Z]', '"([A-Z]'], ['{1,4}', '+'], ['m.group(2) + " from " + m.group(1)', 'm.group(1) + " from " + m.group(2)']] })),
  ],
  10: [
    lab('10.2', 'rows', 'Walk Through the Rows', 'medium', 'JDBC, ResultSet, try-with-resources', 'Every Java program with a database has this loop somewhere, even if a library hides it.', `
\`Rows\` behaves like a \`ResultSet\` of JDBC: at the start you stand **in front of** the first row. \`next()\` goes one row further and says whether there is one. Then \`getString("city")\` and \`getInt("kg")\` read the row.

Write \`report(Rows rows)\`. It returns the cities and the total weight: \`Salem, Ooty: 7 kg\`. Without rows it returns \`no parcels\`.

The rows must be **closed** at the end, in every case. \`check\` is ready. It says so if you forget it.`,
    { m: 'static String report(Rows rows)',
      ready: raw`static class Rows implements AutoCloseable {
    private final Object[][] data;
    private int at = -1;
    boolean closed = false;

    Rows(Object[]... data) {
        this.data = data;
    }

    boolean next() {
        return ++at < data.length;
    }

    String getString(String column) {
        return (String) row()[0];
    }

    int getInt(String column) {
        return (Integer) row()[1];
    }

    private Object[] row() {
        if (at < 0) throw new IllegalStateException("call next() first");
        return data[at];
    }

    public void close() {
        closed = true;
    }
}

static Object[] row(String city, int kg) {
    return new Object[]{city, kg};
}

static String check(Rows rows) {
    String answer = report(rows);
    return answer + (rows.closed ? "" : " (rows are still open!)");
}`,
      todo: `static String report(Rows rows) {\n    ${BLANK}\n    return "";\n}`,
      sol: raw`static String report(Rows rows) {
    try (rows) {
        List<String> cities = new ArrayList<>();
        int kg = 0;
        while (rows.next()) {
            cities.add(rows.getString("city"));
            kg += rows.getInt("kg");
        }
        return cities.isEmpty() ? "no parcels" : String.join(", ", cities) + ": " + kg + " kg";
    }
}`,
      tests: [['check(new Rows(row("Salem", 2), row("Ooty", 5)))', 'the example'], ['check(new Rows())', 'no rows'], ['check(new Rows(row("Erode", 1)))', 'one row'], ['check(new Rows(row("Salem", 1), row("Salem", 1)))', 'the same city twice'], ['check(new Rows(row("Goa", 0)))', 'a parcel without weight']],
      hints: ['`while (rows.next()) { ... }` is right for zero, one and many rows.', '`try (rows) { ... }` closes something that is already open.', 'Decide with the list whether there were rows. The weight can be 0.'],
      expl: '`next()` does two jobs: it moves and it asks. So the loop needs no counter. In real JDBC the connection and the statement go into `try ( ... )` as well.',
      wrong: [['try (rows) {', '{'], ['cities.isEmpty()', 'kg == 0'], ['while (rows.next())', 'if (rows.next())']] }),
    lab('10.6', 'n-plus-one', 'Two Queries, Not a Hundred', 'hard', 'N+1 problem, grouping, queries', 'This is the most common reason why a Java backend gets slow. In interviews they ask for it by name.', `
\`Db\` counts its queries. It can do three things:

- \`customers()\`: all customers, one query
- \`parcelsOf(int customer)\`: the parcels of one customer, one query
- \`parcelsOf(List<Integer> customers)\`: the parcels of many customers, also **one** query

Write \`totals(Db db)\`. It returns one entry for every customer, in the order of \`customers()\`: \`Anbu 3 kg, Raj 0 kg\`. Without customers return an empty text.

You may send **2 queries** at most, no matter how many customers there are. Without customers one is enough. \`check\` is ready and shows the number.`,
    { m: 'static String totals(Db db)',
      ready: raw`record Customer(int id, String name) { }

record Parcel(int customer, int kg) { }

static class Db {
    private final List<Customer> customers = new ArrayList<>();
    private final List<Parcel> parcels = new ArrayList<>();
    int queries = 0;

    Db customer(String name, int... kgs) {
        int id = 10 + customers.size();
        customers.add(new Customer(id, name));
        for (int kg : kgs) parcels.add(0, new Parcel(id, kg));
        return this;
    }

    List<Customer> customers() {
        queries++;
        return customers;
    }

    List<Parcel> parcelsOf(int customer) {
        return parcelsOf(List.of(customer));
    }

    List<Parcel> parcelsOf(List<Integer> ids) {
        queries++;
        return parcels.stream().filter(p -> ids.contains(p.customer())).toList();
    }
}

static String check(Db db) {
    String answer = totals(db);
    return answer + " | queries: " + db.queries;
}`,
      todo: `static String totals(Db db) {\n    ${BLANK}\n    return "";\n}`,
      sol: raw`static String totals(Db db) {
    List<Customer> customers = db.customers();
    if (customers.isEmpty()) return "";
    Map<Integer, Integer> kg = new HashMap<>();
    for (Parcel p : db.parcelsOf(customers.stream().map(Customer::id).toList())) {
        kg.merge(p.customer(), p.kg(), Integer::sum);
    }
    List<String> out = new ArrayList<>();
    for (Customer c : customers) out.add(c.name() + " " + kg.getOrDefault(c.id(), 0) + " kg");
    return String.join(", ", out);
}`,
      tests: [['check(new Db().customer("Anbu", 1, 2).customer("Raj"))', 'the example'], ['check(new Db())', 'no customers, one query'], ['check(new Db().customer("Meena", 5))', 'one customer'], ['check(new Db().customer("Anbu", 1).customer("Raj", 2).customer("Selvi", 3, 4).customer("Devi", 9))', 'four customers, still two queries'], ['check(new Db().customer("Anbu", 1).customer("Anbu", 7))', 'two customers with the same name']],
      hints: ['First ask for all customers and collect their ids in a list.', 'Then ask **once** for all parcels, and add up the weights in a `Map<Integer, Integer>` by customer id.', 'Walk through the customers at the end. `getOrDefault(id, 0)` helps the ones without parcels.'],
      expl: 'One query per customer means 1 + N queries, and each one travels over the network. With a map the work happens in memory. In JPA `join fetch` does the same for you.',
      wrong: [['if (customers.isEmpty()) return "";\n', ''], ['kg.getOrDefault(c.id(), 0)', 'kg.get(c.id())'], ['db.parcelsOf(customers.stream().map(Customer::id).toList())', 'customers.stream().flatMap(c -> db.parcelsOf(c.id()).stream()).toList()'], ['Integer::sum', '(a, b) -> b']] }),
  ],
  11: [
    lab('11.4', 'complains', 'Build Your Own assertThrows', 'medium', 'testing, exceptions, functional interfaces', 'A test that stays green when nothing is thrown protects nobody. Building the tool shows you why.', `
Write \`expect(Class<?> kind, Runnable code)\`. It runs the code and returns

- \`ok: <message>\` if the code throws an exception of this kind. A subclass counts too
- \`nothing was thrown\` if the code simply ends
- \`wrong kind: <name>\` if it throws something else, for example \`wrong kind: ArithmeticException\`

\`kind.isInstance(e)\` tells you whether \`e\` is of this kind. \`e.getClass().getSimpleName()\` is the short name.`,
    method('static String expect(Class<?> kind, Runnable code)', raw`
try {
    code.run();
} catch (Exception e) {
    if (kind.isInstance(e)) return "ok: " + e.getMessage();
    return "wrong kind: " + e.getClass().getSimpleName();
}
return "nothing was thrown";`, {
      ready: raw`static void fee(int kg) {
    if (kg <= 0) throw new IllegalArgumentException("kg must be above 0");
}`,
      tests: [['expect(IllegalArgumentException.class, () -> fee(0))', 'it says no'], ['expect(IllegalArgumentException.class, () -> fee(3))', 'it does not complain'], ['expect(IllegalStateException.class, () -> fee(-1))', 'another kind'], ['expect(RuntimeException.class, () -> fee(-1))', 'a subclass counts'], ['expect(IllegalArgumentException.class, () -> { throw new UnsupportedOperationException("later"); })', 'something else is thrown']],
      hints: ['Only `code.run()` belongs into the `try`.', 'The line after the `try` is only reached if nothing was thrown.', 'Catch `Exception`, then ask `kind.isInstance(e)`.'],
      expl: 'The code comes as a lambda, so your method decides when it runs and can catch the exception. JUnit\'s `assertThrows` works the same way.',
      wrong: [['return "nothing was thrown"', 'return "ok: null"'], ['kind.isInstance(e)', 'e.getClass() == kind'], ['if (kind.isInstance(e)) return', 'if (true) return']] })),
  ],
  12: [
    lab('12.2', 'phone', 'Who Answers the Phone?', 'medium', 'HTTP, status codes, routing', 'Behind `@GetMapping` is a simple table. If you know it, you know at once whether a 404 or a 405 is your mistake.', `
Spring looks for the right method for every request. Do the same by hand. \`routes\` holds the known addresses, such as \`GET /health\` with the answer \`ok\`.

Write \`answer(routes, method, path)\`:

- The method and the path are known: \`200 \` and then the answer
- The path is known, but only with another method: \`405\`
- The path is unknown: \`404\`

Everything behind a \`?\` does not belong to the path: \`/health?full=1\` is \`/health\`.`,
    method('static String answer(Map<String, String> routes, String method, String path)', raw`
String clean = path.split("\\?", 2)[0];
String found = routes.get(method + " " + clean);
if (found != null) return "200 " + found;
for (String route : routes.keySet()) {
    if (route.substring(route.indexOf(' ') + 1).equals(clean)) return "405";
}
return "404";`, {
      ready: raw`static final Map<String, String> OFFICE = Map.of("GET /health", "ok", "GET /parcels", "all parcels", "POST /parcels", "booked");`,
      tests: [['answer(OFFICE, "GET", "/health")', 'known'], ['answer(OFFICE, "POST", "/parcels")', 'the same path with another method'], ['answer(OFFICE, "DELETE", "/parcels")', 'the path exists, the method does not'], ['answer(OFFICE, "GET", "/parcel")', 'almost the right path'], ['answer(OFFICE, "GET", "/health?full=1")', 'with a question behind it'], ['answer(OFFICE, "GET", "/")', 'the start page is unknown'], ['answer(Map.of(), "GET", "/health")', 'no routes at all']],
      hints: ['Cut the path first: `path.split("\\\\?", 2)[0]`. The question mark has a special meaning in a pattern.', 'Look up `method + " " + path` in the map.', 'If it is not there, check whether some route ends with a space and exactly this path.'],
      expl: '404 means "I do not know this address". 405 means "the address is right, but not like this", for example when you open a `@PostMapping` in the browser.',
      wrong: [['.equals(clean)', '.startsWith(clean)'], ['String clean = path.split("\\\\?", 2)[0];', 'String clean = path;'], ['return "405"', 'return "404"']] })),
    lab('12.4', 'desk', 'Give the Desk Its Store', 'medium', 'dependency injection, service, layers', 'A class that builds its own database cannot be tested. A class that gets it can be tested in milliseconds.', `
\`Store\` is ready, with one version for tests. Write the class \`ParcelDesk\`. It holds the rules, the store holds the data.

- The constructor **gets** the \`Store\`. The desk never builds one itself.
- \`book(String city)\`: removes spaces at both ends, saves the city and returns the number from \`store.save(city)\`. For an empty city or \`null\` throw \`IllegalArgumentException\` and save nothing.
- \`find(int id)\`: returns the city. If \`store.load(id)\` gives \`null\`, throw \`NoSuchElementException\`.`,
    { m: 'static class ParcelDesk',
      ready: raw`interface Store {
    int save(String city);

    String load(int id);
}

static class ListStore implements Store {
    final List<String> all = new ArrayList<>();

    public int save(String city) {
        all.add(city);
        return all.size();
    }

    public String load(int id) {
        return id >= 1 && id <= all.size() ? all.get(id - 1) : null;
    }
}`,
      todo: `static class ParcelDesk {\n    ${BLANK}\n}`,
      sol: raw`static class ParcelDesk {
    private final Store store;

    ParcelDesk(Store store) {
        this.store = store;
    }

    int book(String city) {
        if (city == null || city.isBlank()) throw new IllegalArgumentException("city is missing");
        return store.save(city.strip());
    }

    String find(int id) {
        String city = store.load(id);
        if (city == null) throw new NoSuchElementException("no parcel " + id);
        return city;
    }
}`,
      tests: [{ setup: 'ParcelDesk desk = new ParcelDesk(new ListStore());', call: 'desk.book(" Salem ") + " " + desk.book("Ooty") + " " + desk.find(1)', d: 'book and find' },
        { setup: 'ListStore s = new ListStore(); ParcelDesk desk = new ParcelDesk(s); desk.book("Erode");', call: 's.all', d: 'the data is in the store you gave' },
        { call: 'new ParcelDesk(new ListStore()).find(7)', d: 'an unknown number', throws: true },
        { call: 'new ParcelDesk(new ListStore()).book(null)', d: 'no city', throws: true },
        { setup: 'ListStore s = new ListStore(); ParcelDesk desk = new ParcelDesk(s); try { desk.book("  "); } catch (IllegalArgumentException e) { }', call: 's.all.size()', d: 'a blank city is not saved' },
        { setup: 'ParcelDesk a = new ParcelDesk(new ListStore()), b = new ParcelDesk(new ListStore()); a.book("Salem");', call: 'b.book("Goa")', d: 'two desks with two stores' }],
      hints: ['A `private final Store store;` and a constructor that fills it.', 'Check first, save afterwards.', '`isBlank()` is true for an empty text and for spaces. Ask for `null` before that.'],
      expl: 'Spring does exactly this: it builds the store, sees the constructor of your `@Service` and passes the store in. In a test you pass in a list instead of a database.',
      wrong: [['city.strip()', 'city'], ['this.store = store', 'this.store = new ListStore()'], ['city == null || ', ''], ['        if (city == null) throw new NoSuchElementException("no parcel " + id);\n', '']] }),
  ],
  13: [
    lab('13.3', 'lost-update', 'Replay the Lost Update', 'medium', 'race conditions, threads, locks', 'Races happen once in a thousand runs. Replaying one slowly is the best way to understand it.', `
Two workers count in the same book. \`+1\` is really two steps: **read** the number, then **write** the number you read plus 1.

\`steps\` shows what happened: \`"A reads, B reads, A writes, B writes"\`. Replay it and return the number in the book at the end. It starts with \`start\`.

\`replay(0, "A reads, B reads, A writes, B writes")\` returns \`1\`, not 2: one count is lost. There can be more than two workers. Everybody reads before they write. An empty text means that nothing happens.`,
    method('static int replay(int start, String steps)', raw`
int book = start;
Map<String, Integer> seen = new HashMap<>();
for (String step : steps.split(", ")) {
    if (step.isEmpty()) continue;
    String[] words = step.split(" ");
    if (words[1].equals("reads")) seen.put(words[0], book);
    else book = seen.get(words[0]) + 1;
}
return book;`, {
      tests: [['replay(0, "A reads, B reads, A writes, B writes")', 'the example: one count is lost'], ['replay(0, "A reads, A writes, B reads, B writes")', 'one after the other'], ['replay(5, "")', 'nothing happens'], ['replay(10, "A reads, B reads, B writes, B reads, B writes, A writes")', 'A destroys two counts of B'], ['replay(0, "A reads, B reads, C reads, C writes, A writes, B writes")', 'three workers']],
      hints: ['Every worker keeps their own number in the head: a `Map<String, Integer>` by name.', '`reads` copies the book into the map. `writes` puts that number plus 1 into the book.', '`"".split(", ")` gives one empty text. Skip it.'],
      expl: 'The writer does not add 1 to the book, but to an old number. That is the race. `AtomicInteger` and `synchronized` make reading and writing one step that nobody can get in between.',
      wrong: [['book = seen.get(words[0]) + 1', 'book++'], ['if (step.isEmpty()) continue;\n', '']] })),
    lab('13.4', 'later', 'Build a Tiny Future', 'hard', 'CompletableFuture, generics, error handling', '`thenApply` and `exceptionally` look like magic until you have written them once.', `
\`Later<T>\` is a small \`CompletableFuture\` without threads. It holds either a value or an error. Write the three methods.

- \`thenApply(f)\`: with a value, returns a new \`Later\` with \`f\` of the value. If \`f\` throws a \`RuntimeException\`, the new \`Later\` holds this error. With an error, \`f\` is **not** called and the error goes on.
- \`exceptionally(f)\`: with an error, returns a \`Later\` with the value \`f\` of the error. With a value, nothing changes.
- \`join()\`: returns the value, or throws the error.

A value can also be \`null\`.`,
    { m: 'static class Later<T>', imp: ['java.util.*', 'java.util.function.*'],
      todo: raw`static class Later<T> {
    private final T value;
    private final RuntimeException error;

    private Later(T value, RuntimeException error) {
        this.value = value;
        this.error = error;
    }

    static <T> Later<T> of(T value) {
        return new Later<>(value, null);
    }

    static <T> Later<T> failed(String message) {
        return new Later<>(null, new IllegalStateException(message));
    }

    ${'$'}{BLANK}
    <R> Later<R> thenApply(Function<T, R> f) {
        return null;
    }

    Later<T> exceptionally(Function<RuntimeException, T> f) {
        return null;
    }

    T join() {
        return null;
    }
}`.replace('${BLANK}', BLANK),
      sol: raw`static class Later<T> {
    private final T value;
    private final RuntimeException error;

    private Later(T value, RuntimeException error) {
        this.value = value;
        this.error = error;
    }

    static <T> Later<T> of(T value) {
        return new Later<>(value, null);
    }

    static <T> Later<T> failed(String message) {
        return new Later<>(null, new IllegalStateException(message));
    }

    <R> Later<R> thenApply(Function<T, R> f) {
        if (error != null) return new Later<>(null, error);
        try {
            return new Later<>(f.apply(value), null);
        } catch (RuntimeException e) {
            return new Later<>(null, e);
        }
    }

    Later<T> exceptionally(Function<RuntimeException, T> f) {
        return error == null ? this : new Later<>(f.apply(error), null);
    }

    T join() {
        if (error != null) throw error;
        return value;
    }
}`,
      tests: [['Later.of(40).thenApply(p -> p * 2).join()', 'change the value'], ['Later.<Integer>failed("closed").exceptionally(e -> 0).join()', 'a value instead of the error'], ['Later.<Integer>failed("closed").thenApply(p -> p * 2).exceptionally(e -> -1).join()', 'the error passes thenApply'], ['Later.of("12a").thenApply(Integer::parseInt).exceptionally(e -> -7).join()', 'the function itself fails'], ['Later.of(5).exceptionally(e -> 0).thenApply(p -> "Rs " + p).join()', 'no error: nothing to repair'], ['Later.failed("closed").join()', 'nobody repaired it', true], ['Later.of((String) null).thenApply(x -> x == null ? "empty" : x).join()', 'null is a value too']].map(([call, d, t]) => ({ call, d, ...(t ? { throws: true } : {}) })),
      hints: ['Decide with `error != null`. Do not use the value, because it can be `null`.', 'In `thenApply` the call `f.apply(value)` belongs into a `try`.', 'For an error that goes on: `new Later<>(null, error)`.'],
      expl: 'Every step gives back a new `Later`, so the calls form a chain. An error runs along the chain until somebody catches it with `exceptionally`. If nobody does, only `join` shows it.',
      wrong: [['if (error != null) return new Later<>(null, error);', 'if (value == null) return new Later<>(null, error);'], ['if (error != null) throw error;\n', ''], ['            return new Later<>(null, e);', '            throw e;']] }),
  ],
  '13b': [
    lab('13B.1', 'line', 'Ask Again or Stay on the Line', 'easy', 'polling, SSE, WebSocket, estimating', 'Before you build something live, one small calculation tells you whether you need it at all.', `
\`customers\` people wait for news for \`minutes\` minutes. During this time there are \`news\` messages, and **each** message goes to every customer.

- Polling: every customer asks once per minute.
- Open line: every customer connects once, and gets every message.

Return the way with fewer transfers, and their number: \`polling 100\` or \`open line 60\`. If both are equal, take \`polling\`, because it is simpler. The numbers can be large, so calculate with \`long\`.`,
    method('static String lighter(int customers, int minutes, int news)', raw`
long polling = (long) customers * minutes;
long open = (long) customers * (1 + (long) news);
return open < polling ? "open line " + open : "polling " + polling;`, {
      imp: [],
      tests: [['lighter(10, 60, 5)', 'little news in an hour'], ['lighter(10, 10, 50)', 'much news in ten minutes'], ['lighter(10, 6, 5)', 'equal: the simpler one'], ['lighter(0, 60, 5)', 'nobody waits'], ['lighter(100000, 100000, 3)', 'very many customers'], ['lighter(100000, 50000, 60000)', 'more than an int can hold']],
      hints: ['Polling: customers times minutes.', 'Open line: one connection and all messages, for every customer.', '`(long) customers * minutes` calculates with `long`. `(long) (customers * minutes)` is too late.'],
      expl: 'The open line wins when there are many minutes with little news. In real life you also count how long the news may take: polling once a minute is up to a minute late.',
      wrong: [['open < polling', 'open <= polling'], ['(1 + (long) news)', '(long) news'], ['(long) customers * minutes', 'customers * minutes']] })),
  ],
  14: [
    lab('14.2', 'salt', 'A Grain of Salt for Everyone', 'medium', 'password hashing, salt, comparing', 'When a database is stolen, only good hashes protect the customers. The shape `salt:hash` is used by nearly all systems.', `
Selvi stores no passwords, only \`salt:hash\`. \`hash(text)\` is ready. It is a toy, but it shows how it works.

- \`store(salt, password)\` returns the salt, a \`:\`, and the hash of salt and password joined together.
- \`check(saved, password)\` returns whether the password is right. It takes the salt out of \`saved\` and calculates the hash again.

The salt never contains a \`:\`. The password can. If \`saved\` has no \`:\` at all, it is broken: return \`false\`.`,
    { m: 'static boolean check(String saved, String password)', imp: [],
      ready: raw`static String hash(String text) {
    long h = 7;
    for (int round = 0; round < 1000; round++) {
        for (char c : text.toCharArray()) h = h * 31 + c + round;
    }
    return Long.toHexString(h);
}`,
      todo: `static String store(String salt, String password) {\n    ${BLANK}\n    return "";\n}\n\nstatic boolean check(String saved, String password) {\n    return false;\n}`,
      sol: raw`static String store(String salt, String password) {
    return salt + ":" + hash(salt + password);
}

static boolean check(String saved, String password) {
    int colon = saved.indexOf(':');
    if (colon < 0) return false;
    return store(saved.substring(0, colon), password).equals(saved);
}`,
      tests: [['check(store("s7", "tea"), "tea")', 'the right password'], ['check(store("s7", "tea"), "Tea")', 'a wrong password'], ['store("s7", "tea").equals(store("s9", "tea"))', 'the same password looks different for two people'], ['store("s7", "tea").startsWith("s7:") + " " + store("s7", "tea").contains("tea")', 'the salt is there, the password is not'], ['check(store("s7", "a:b"), "a:b")', 'a password with a colon'], ['check("broken", "tea")', 'no colon'], ['store("s7", "tea")', 'the exact text']],
      hints: ['`store` is one line: `salt + ":" + hash(salt + password)`.', '`check` takes the text in front of the first `:` as the salt, calls `store` with it and compares.', 'Compare texts with `equals`, not with `==`.'],
      expl: 'The salt is not a secret. It only makes sure that two people with the same password have different hashes, so ready-made lists are useless. In real projects use BCrypt: it is slow on purpose and keeps the salt in its result.',
      wrong: [['hash(salt + password)', 'hash(password)'], ['if (colon < 0) return false;', 'if (colon < 0) return true;'], ['.equals(saved)', ' == saved']] }),
    lab('14.3', 'ticket', 'Check the Day Ticket', 'hard', 'JWT, signature, expiry, Base64', 'With one forgotten check anybody can write themselves an admin ticket. This has happened to big companies.', `
A ticket is \`<payload>.<stamp>\`. The payload is \`name|exp\` in Base64, for example \`anbu|500\`: valid **before** second 500. \`stamp(payload, secret)\` is ready and calculates the stamp of the Base64 text.

Write \`open(ticket, secret, now)\`:

1. The ticket has two parts, and the stamp is right. Otherwise return \`401 bad ticket\`.
2. \`now\` is before \`exp\`. Otherwise return \`401 expired\`.
3. Return the name.

Check the stamp **before** you read the payload. Never trust a text that has not been checked. \`Base64.getUrlDecoder()\` decodes it.`,
    { m: 'static String open(String ticket, String secret, long now)',
      ready: raw`static String stamp(String payload, String secret) {
    long h = 7;
    for (char c : (secret + payload + secret).toCharArray()) h = h * 31 + c;
    return Long.toHexString(h);
}

static String write(String text) {
    return Base64.getUrlEncoder().withoutPadding().encodeToString(text.getBytes());
}

static String ticket(String name, long exp, String secret) {
    String payload = write(name + "|" + exp);
    return payload + "." + stamp(payload, secret);
}`,
      todo: `static String open(String ticket, String secret, long now) {\n    ${BLANK}\n    return "";\n}`,
      sol: raw`static String open(String ticket, String secret, long now) {
    String[] parts = ticket.split("\\.", -1);
    if (parts.length != 2 || !stamp(parts[0], secret).equals(parts[1])) return "401 bad ticket";
    String[] claims = new String(Base64.getUrlDecoder().decode(parts[0])).split("\\|");
    return now < Long.parseLong(claims[1]) ? claims[0] : "401 expired";
}`,
      tests: [['open(ticket("anbu", 500, "key"), "key", 100)', 'a good ticket'], ['open(ticket("anbu", 500, "key"), "key", 500)', 'exactly at the end it is over'], ['open(ticket("selvi", 500, "other"), "key", 100)', 'stamped with another secret'], ['open(write("selvi|9999") + "." + ticket("anbu", 500, "key").split("\\\\.")[1], "key", 100)', 'the payload was changed'], ['open(write("selvi|9999"), "key", 100)', 'no stamp at all'], ['open("", "key", 100)', 'an empty ticket'], ['open("%%%.abc", "key", 100)', 'nonsense'], ['open(ticket("anbu", 5, "old"), "key", 100)', 'wrong stamp and expired: say only bad ticket']],
      hints: ['`ticket.split("\\\\.", -1)`: the dot has a special meaning in a pattern, so it needs the backslashes.', 'Calculate `stamp(parts[0], secret)` yourself and compare it with `parts[1]`.', 'Only then decode: `new String(Base64.getUrlDecoder().decode(parts[0]))`, and cut it at `"\\\\|"`.'],
      expl: 'Everybody can read and change the payload. Only somebody with the secret can make the right stamp. In Spring the `JwtDecoder` does all three checks. Never build it yourself for real users.',
      wrong: [['now < Long', 'now <= Long'], [' || !stamp(parts[0], secret).equals(parts[1])', ''], ['parts.length != 2 || ', '']] }),
  ],
  15: [
    lab('15.4', 'merge', 'Red Means Nobody Merges', 'medium', 'continuous integration, required checks', 'The rule is simple, the exceptions are not: a check that never ran is not green.', `
Before a change goes in, all **required** checks must be green. \`results\` holds what the machine reported, such as \`build\` → \`green\`. Other values are \`red\` and \`running\`.

Write \`verdict(required, results)\`:

- Every required check is green: \`merge\`
- Otherwise: \`wait for \` and all required checks that are not green, in the order of \`required\`, with their state: \`wait for test (red), scan (missing)\`

A required check without a result is \`missing\`. Checks that are not required do not matter.`,
    method('static String verdict(List<String> required, Map<String, String> results)', raw`
List<String> open = new ArrayList<>();
for (String check : required) {
    String state = results.getOrDefault(check, "missing");
    if (!state.equals("green")) open.add(check + " (" + state + ")");
}
return open.isEmpty() ? "merge" : "wait for " + String.join(", ", open);`, {
      tests: [['verdict(List.of("build", "test"), Map.of("build", "green", "test", "green"))', 'all green'], ['verdict(List.of("build", "test", "scan"), Map.of("build", "green", "test", "red"))', 'one red, one never ran'], ['verdict(List.of("build"), Map.of("build", "green", "style", "red"))', 'a red check that is not required'], ['verdict(List.of("test"), Map.of("test", "running"))', 'still running is not green'], ['verdict(List.of(), Map.of())', 'nothing is required'], ['verdict(List.of("b", "a"), Map.of())', 'the order of the list']],
      hints: ['Go through `required`, not through `results`. Otherwise you never notice a missing one.', '`results.getOrDefault(check, "missing")`', 'Ask for "not green", not for "red".'],
      expl: 'Asking "is anything red?" lets checks through that are running or never started. Asking "is everything green?" is the safe question. GitHub calls this branch protection.',
      wrong: [['!state.equals("green")', 'state.equals("red")'], ['results.getOrDefault(check, "missing")', 'results.getOrDefault(check, "green")'], ['String check : required', 'String check : new TreeSet<>(required)']] })),
  ],
  16: [
    lab('16.1', 'list', 'Text, Not Tags', 'medium', 'HTML, escaping, XSS', 'One city called `<script>` is enough to steal logins. A small method stops it.', `
In the browser \`textContent\` protects you. When Java builds the page, you have to do it yourself. Write \`list(cities)\`:

- Without cities: \`<p>No parcels yet</p>\`
- Otherwise: \`<ul><li>Salem</li><li>Ooty</li></ul>\`, without spaces between the tags

In every city replace \`&\` with \`&amp;\`, \`<\` with \`&lt;\`, \`>\` with \`&gt;\` and \`"\` with \`&quot;\`.

Example: \`A&B\` becomes \`A&amp;B\`, and not \`A&amp;amp;B\`.`,
    method('static String list(List<String> cities)', raw`
if (cities.isEmpty()) return "<p>No parcels yet</p>";
StringBuilder html = new StringBuilder("<ul>");
for (String city : cities) {
    String safe = city.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    html.append("<li>").append(safe).append("</li>");
}
return html.append("</ul>").toString();`, {
      tests: [['list(List.of("Salem", "Ooty"))', 'two cities'], ['list(List.of())', 'no parcels'], ['list(List.of("<script>steal()</script>"))', 'an attack is only text'], ['list(List.of("A&B"))', 'the & sign'], ['list(List.of("Say \\"hi\\" & <go>"))', 'all four signs'], ['list(List.of(""))', 'an empty name is still an entry']],
      hints: ['`replace(old, new)` replaces every place, without patterns.', 'Which sign must be replaced **first**? The other replacements all contain a `&`.'],
      expl: 'If `<` becomes `&lt;` first and then `&` is replaced, you get `&amp;lt;`. So `&` goes first. Template tools such as Thymeleaf do all this for you with `th:text`.',
      wrong: [['.replace("&", "&amp;").replace("<", "&lt;")', '.replace("<", "&lt;").replace("&", "&amp;")'], ['.replace(">", "&gt;")', ''], ['if (cities.isEmpty()) return "<p>No parcels yet</p>";\n', '']] })),
    lab('16.2', 'preflight', 'The Browser Asks First', 'medium', 'CORS, preflight, headers', 'When the console says "blocked by CORS policy", you will know which of three questions got a "no".', `
Before a request with a token, the browser asks the server: may this page do that? Answer like the server in the lab:

- Allowed page: \`http://localhost:5173\`
- Allowed methods: \`GET\`, \`POST\`, \`PUT\`, \`DELETE\`
- Allowed headers: \`Authorization\`, \`Content-Type\`

Write \`preflight(origin, method, headers)\`. \`headers\` is a text such as \`authorization, content-type\`, and it can be empty. Return the **first** problem, in this order: \`origin blocked\`, \`method blocked\`, \`header blocked: <name>\`. If there is none, return \`ok\`.

The origin must be exactly the same. For the names of headers, capital letters do not matter.`,
    method('static String preflight(String origin, String method, String headers)', raw`
if (!origin.equals("http://localhost:5173")) return "origin blocked";
if (!List.of("GET", "POST", "PUT", "DELETE").contains(method)) return "method blocked";
for (String header : headers.split(",")) {
    String name = header.strip();
    if (!name.isEmpty() && !List.of("authorization", "content-type").contains(name.toLowerCase())) return "header blocked: " + name;
}
return "ok";`, {
      tests: [['preflight("http://localhost:5173", "DELETE", "authorization, content-type")', 'everything is allowed'], ['preflight("http://localhost:8080", "GET", "")', 'another port is another origin'], ['preflight("https://localhost:5173", "GET", "")', 'https is another origin'], ['preflight("http://localhost:5173", "PATCH", "x-debug")', 'only the first problem'], ['preflight("http://localhost:5173", "GET", "Authorization,X-Debug")', 'an unknown header'], ['preflight("http://localhost:5173", "GET", "")', 'no headers'], ['preflight("http://localhost:5173.evil.test", "GET", "")', 'a similar address']],
      hints: ['Three checks, one after the other, each with its own `return`.', 'Cut the headers at the comma, then `strip()` each one.', 'Compare `name.toLowerCase()` with names in small letters, but return the name as it came.'],
      expl: 'If the answer is no, the browser does not even send the real request. That is why you find nothing in the log of your controller, only an `OPTIONS` request.',
      wrong: [['!origin.equals("http://localhost:5173")', '!origin.startsWith("http://localhost:5173")'], ['name.toLowerCase()', 'name'], ['!name.isEmpty() && ', ''], ['header.strip()', 'header']] })),
  ],
  17: [
    lab('17.1', 'slip', 'Look at the Slip First', 'medium', 'cache-aside, invalidation', 'Everybody can write into a cache. The art is to throw the slip away at the right moment.', `
Asking the price book is slow. Write the class \`PriceDesk\`. It gets the \`Book\` in the constructor and keeps slips in memory.

- \`price(city)\`: look for a slip first. Only without a slip ask \`book.read(city)\`, and write a slip. The price can also be 0.
- \`change(city, price)\`: write the new price with \`book.write(city, price)\`, and throw the old slip away. Do **not** ask the book now.

\`Book\` is ready and counts how often somebody reads.`,
    { m: 'static class PriceDesk',
      ready: raw`static class Book {
    private final Map<String, Integer> prices = new HashMap<>(Map.of("Salem", 40, "Chennai", 90, "Gift", 0));
    int reads = 0;

    int read(String city) {
        reads++;
        return prices.getOrDefault(city, 100);
    }

    void write(String city, int price) {
        prices.put(city, price);
    }
}`,
      todo: raw`static class PriceDesk {
    PriceDesk(Book book) {
        ${'$'}{BLANK}
    }

    int price(String city) {
        return -1;
    }

    void change(String city, int price) {
    }
}`.replace('${BLANK}', BLANK),
      sol: raw`static class PriceDesk {
    private final Book book;
    private final Map<String, Integer> slips = new HashMap<>();

    PriceDesk(Book book) {
        this.book = book;
    }

    int price(String city) {
        Integer slip = slips.get(city);
        if (slip == null) {
            slip = book.read(city);
            slips.put(city, slip);
        }
        return slip;
    }

    void change(String city, int price) {
        book.write(city, price);
        slips.remove(city);
    }
}`,
      tests: [{ setup: 'Book b = new Book(); PriceDesk d = new PriceDesk(b);', call: 'd.price("Salem") + " " + d.price("Salem") + " " + d.price("Chennai") + " | reads " + b.reads', d: 'the second time there is a slip' },
        { setup: 'Book b = new Book(); PriceDesk d = new PriceDesk(b); d.price("Salem"); d.change("Salem", 55);', call: 'd.price("Salem") + " | reads " + b.reads', d: 'a new price is seen at once' },
        { setup: 'Book b = new Book(); PriceDesk d = new PriceDesk(b); d.price("Gift");', call: 'd.price("Gift") + " | reads " + b.reads', d: 'a price of 0 is a price' },
        { setup: 'Book b = new Book(); PriceDesk d = new PriceDesk(b); d.price("Salem"); d.price("Chennai"); d.change("Salem", 1); d.price("Chennai");', call: '"reads " + b.reads', d: 'the other slips stay' },
        { setup: 'Book b = new Book(); PriceDesk d = new PriceDesk(b); d.change("Ooty", 7);', call: '"reads " + b.reads + ", price " + d.price("Ooty")', d: 'a change alone reads nothing' }],
      hints: ['A `Map<String, Integer>` for the slips and the book both belong into fields.', 'Keep the slip in an `Integer`, not in an `int`. Then `null` means "no slip", and 0 stays a price.', 'In `change`, first the book, then `slips.remove(city)`.'],
      expl: 'This is cache-aside: look, read, write a slip. After a change the slip is removed, not updated. The next reader gets the truth from the book.',
      wrong: [['        slips.remove(city);\n', ''], ['slips.remove(city)', 'slips.clear()'], ['slip == null', 'slip == null || slip == 0'], ['            slips.put(city, slip);\n', '']] }),
    lab('17.4', 'cacheable', 'Build Your Own @Cacheable', 'hard', 'higher-order functions, caching, proxies', 'Annotations are not magic. `@Cacheable` is a small guard in front of your method, and you can write it.', `
Write \`cached(real)\`. It gets a function and returns a **new** function that gives the same answers, but asks \`real\` only once for every input.

- The answer can be \`null\`, for example "this city does not exist". Remember this too.
- If \`real\` throws an exception, let it through and remember nothing. The next call tries again.
- Every function that \`cached\` returns has its **own** memory.

\`Shop\` is ready. It counts the calls, and its first call for \`Goa\` fails.`,
    { m: 'static <K, V> Function<K, V> cached(Function<K, V> real)', imp: ['java.util.*', 'java.util.function.*'],
      ready: raw`static class Shop {
    int calls = 0;

    Integer price(String city) {
        calls++;
        if (city.equals("Goa") && calls == 1) throw new IllegalStateException("no line to Goa");
        return city.equals("Atlantis") ? null : city.length() * 10;
    }
}`,
      todo: `static <K, V> Function<K, V> cached(Function<K, V> real) {\n    ${BLANK}\n    return null;\n}`,
      sol: raw`static <K, V> Function<K, V> cached(Function<K, V> real) {
    Map<K, V> slips = new HashMap<>();
    return key -> {
        if (!slips.containsKey(key)) slips.put(key, real.apply(key));
        return slips.get(key);
    };
}`,
      tests: [{ setup: 'Shop s = new Shop(); Function<String, Integer> f = cached(s::price);', call: 'f.apply("Salem") + " " + f.apply("Salem") + " " + f.apply("Ooty") + " | calls " + s.calls', d: 'one call for each city' },
        { setup: 'Shop s = new Shop(); Function<String, Integer> f = cached(s::price); f.apply("Atlantis");', call: 'f.apply("Atlantis") + " | calls " + s.calls', d: 'null is remembered too' },
        { setup: 'Shop s = new Shop(); Function<String, Integer> f = cached(s::price); String first; try { first = "" + f.apply("Goa"); } catch (IllegalStateException e) { first = e.getMessage(); }', call: 'first + ", then " + f.apply("Goa") + " | calls " + s.calls', d: 'an error is not remembered' },
        { setup: 'Shop s = new Shop(); Function<String, Integer> f = cached(s::price), g = cached(s::price); f.apply("Salem"); g.apply("Salem");', call: '"calls " + s.calls', d: 'two guards, two memories' },
        { setup: 'Shop s = new Shop(); cached(s::price);', call: '"calls " + s.calls', d: 'nobody asked yet' }],
      hints: ['Create the map inside `cached`, but **outside** the lambda. The lambda keeps it.', 'Ask `containsKey`. With `get(key) == null` a remembered `null` looks like "not there".', 'If `real.apply(key)` throws, the line ends there and `put` does not happen.'],
      expl: 'Spring puts such a guard around your object. That is also why a call from inside the same class is not cached: it goes to the real method and never meets the guard.',
      wrong: [['!slips.containsKey(key)', 'slips.get(key) == null'], ['    Map<K, V> slips = new HashMap<>();\n    return key -> {\n', '    return key -> {\n        Map<K, V> slips = new HashMap<>();\n']] }),
  ],
  20: [
    lab('20.10', 'quantity', 'One to Twenty', 'easy', 'validation, regular expressions', 'Everything that comes over the network is text, and some of it is nonsense. Strict checks at the door keep the rest simple.', `
In the lab an order could have one digit. Now the shop allows **1 to 20** pieces. Write \`quantity(text)\`. It returns the number, or \`0\` if the text is not allowed.

Allowed are only the texts \`1\`, \`2\` and so on up to \`20\`. Not allowed: spaces, signs such as \`+5\`, zeros at the front such as \`05\`, letters, an empty text and \`null\`. The method never throws an exception, also not for very long texts.`,
    method('static int quantity(String text)', raw`
if (text == null || !text.matches("[1-9]|1[0-9]|20")) return 0;
return Integer.parseInt(text);`, {
      imp: [],
      tests: [['quantity("7") + " " + quantity("20") + " " + quantity("1") + " " + quantity("10")', 'allowed'], ['quantity("21") + " " + quantity("0")', 'just outside'], ['quantity("05") + " " + quantity("+5") + " " + quantity("-5")', 'zeros and signs'], ['quantity(" 5") + " " + quantity("5 ") + " " + quantity("")', 'spaces and nothing'], ['quantity(null)', 'null'], ['quantity("99999999999999999999")', 'far too long'], ['quantity("5a") + " " + quantity("2.0")', 'letters and decimals']],
      hints: ['`matches` checks the whole text. Think of three groups: 1 to 9, 10 to 19, and 20.', '`|` means "or": `[1-9]|1[0-9]|20`.', 'Ask for `null` first.'],
      expl: 'The pattern lists what is allowed. Everything else is refused, also things you did not think of. That is safer than a list of forbidden things.',
      wrong: [['1[0-9]|20', '1[0-9]|2[0-9]'], ['text == null || ', ''], ['[1-9]|1[0-9]|20', '0?[1-9]|1[0-9]|20']] })),
    lab('20.11', 'reserve', 'The Whole Order or Nothing', 'medium', 'transactions, maps, validation', 'Half an order is worse than none. Databases have transactions for this, and you can build the idea with a map.', `
An order has several items. Write \`reserve(stock, order)\`. Both are maps from name to number.

- \`400\`: the order is empty, or a number in it is below 1
- \`409\`: an item has too little stock or does not exist
- \`201\`: everything is there. Subtract all numbers from \`stock\`

If the answer is not 201, \`stock\` must be **exactly as before**. If both problems occur, answer \`400\`. An item with nothing left stays in the map with 0.`,
    method('static int reserve(Map<String, Integer> stock, Map<String, Integer> order)', raw`
if (order.isEmpty()) return 400;
for (int n : order.values()) {
    if (n < 1) return 400;
}
for (String item : order.keySet()) {
    if (stock.getOrDefault(item, 0) < order.get(item)) return 409;
}
for (String item : order.keySet()) stock.merge(item, -order.get(item), Integer::sum);
return 201;`, {
      ready: raw`static Map<String, Integer> shelf() {
    return new TreeMap<>(Map.of("box", 3, "tape", 5));
}

static Map<String, Integer> order(Object... pairs) {
    Map<String, Integer> order = new LinkedHashMap<>();
    for (int i = 0; i < pairs.length; i += 2) order.put((String) pairs[i], (Integer) pairs[i + 1]);
    return order;
}

static String check(Map<String, Integer> order) {
    Map<String, Integer> stock = shelf();
    return reserve(stock, order) + " " + stock;
}`,
      tests: [['check(order("box", 1, "tape", 2))', 'everything is there'], ['check(order("box", 3))', 'exactly the last ones'], ['check(order("tape", 1, "box", 4))', 'the second item is missing: nothing changes'], ['check(order("pen", 1))', 'an unknown item'], ['check(order())', 'an empty order'], ['check(order("box", 9, "tape", 0))', 'both problems: 400'], ['check(order("tape", 1, "box", -1))', 'a negative number']],
      hints: ['Three loops: check the numbers, check the stock, subtract.', 'Subtract only when **all** checks are done.', '`stock.getOrDefault(item, 0)` also works for unknown items.'],
      expl: 'First check everything, then change everything. If two orders can come at the same moment, the whole method must also be `synchronized`, or run in a database transaction.',
      wrong: [['    if (stock.getOrDefault(item, 0) < order.get(item)) return 409;\n}\nfor (String item : order.keySet()) stock.merge(item, -order.get(item), Integer::sum);', '    if (stock.getOrDefault(item, 0) < order.get(item)) return 409;\n    stock.merge(item, -order.get(item), Integer::sum);\n}'], ['< order.get(item)', '<= order.get(item)'], ['n < 1', 'n < 0'], ['stock.getOrDefault(item, 0)', 'stock.get(item)']] })),
    lab('20.12', 'retry', 'The Reply That Got Lost', 'hard', 'idempotency, retries, state', 'Phones lose the connection all the time. Without this rule the customer pays twice.', `
A customer sends an order again because the reply got lost. The **key** shows that it is the same order. Write the class \`Shop\` with a stock of 5.

\`checkout(key, n)\` returns \`<status> stock=<left>\`:

- \`400\`: no key (\`null\` or blank), or \`n\` below 1
- \`200\`: the key already has a **successful** order with the same \`n\`. Nothing is taken again
- \`409\`: the key already has a successful order with another \`n\`, or there is too little stock
- \`201\`: a new order. Take \`n\` from the stock

A refused order does not use up its key.`,
    { m: 'static class Shop',
      todo: raw`static class Shop {
    private int stock = 5;

    synchronized String checkout(String key, int n) {
        ${'$'}{BLANK}
        return "";
    }
}`.replace('${BLANK}', BLANK),
      sol: raw`static class Shop {
    private int stock = 5;
    private final Map<String, Integer> orders = new HashMap<>();

    synchronized String checkout(String key, int n) {
        return status(key, n) + " stock=" + stock;
    }

    private int status(String key, int n) {
        if (key == null || key.isBlank() || n < 1) return 400;
        Integer before = orders.get(key);
        if (before != null) return before == n ? 200 : 409;
        if (n > stock) return 409;
        stock -= n;
        orders.put(key, n);
        return 201;
    }
}`,
      tests: [{ setup: 'Shop s = new Shop();', call: 's.checkout("a", 2) + ", " + s.checkout("a", 2)', d: 'sent twice, taken once' },
        { setup: 'Shop s = new Shop();', call: 's.checkout("a", 5) + ", " + s.checkout("a", 5)', d: 'the shelf is empty, the retry still works' },
        { setup: 'Shop s = new Shop();', call: 's.checkout("a", 2) + ", " + s.checkout("a", 3)', d: 'the same key for another number' },
        { setup: 'Shop s = new Shop();', call: 's.checkout("a", 9) + ", " + s.checkout("a", 1)', d: 'a refused order leaves the key free' },
        { setup: 'Shop s = new Shop();', call: 's.checkout(null, 1) + ", " + s.checkout(" ", 1) + ", " + s.checkout("a", 0)', d: 'wrong orders' },
        { setup: 'Shop s = new Shop();', call: 's.checkout("a", 2) + ", " + s.checkout("b", 2) + ", " + s.checkout("c", 2)', d: 'three customers' },
        { setup: 'Shop s = new Shop(), t = new Shop(); s.checkout("a", 5);', call: 't.checkout("a", 5)', d: 'two shops do not share anything' }],
      hints: ['A `Map<String, Integer>` remembers the number for every successful key.', 'Ask the map **before** you look at the stock. Otherwise a retry fails when the shelf is empty.', 'Write the key into the map only after the stock was changed.'],
      expl: 'The order of the checks is the whole secret: valid, seen before, enough stock. In a real shop the stock and the key are saved in one database transaction, so that a crash cannot come between them.',
      wrong: [['        if (before != null) return before == n ? 200 : 409;\n        if (n > stock) return 409;', '        if (n > stock) return 409;\n        if (before != null) return before == n ? 200 : 409;'], ['before == n ? 200 : 409', '200'], ['if (n > stock) return 409;\n        stock -= n;\n        orders.put(key, n);', 'orders.put(key, n);\n        if (n > stock) return 409;\n        stock -= n;'], ['key.isBlank()', 'key.isEmpty()'], ['private final Map<String, Integer> orders', 'private static final Map<String, Integer> orders']] }),
  ],
};
