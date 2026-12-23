// Chapter 3: arrays, lists, records, maps, sets, stacks and queues.
const U = 'java.util.*';
export default [
  {
    id: 'total', title: 'Shelf Total', diff: 'easy', concepts: ['array', 'for-each'],
    why: 'Adding up an array is behind every bill, score and step counter.',
    prompt: 'Return the sum of all weights in the array. An empty array gives 0.\n\nExample: `total(new int[]{4, 9, 2})` returns `15`',
    m: 'static int total(int[] weights)', body: 'int sum = 0;\nfor (int w : weights) {\n    sum += w;\n}\nreturn sum;',
    tests: [['total(new int[]{4, 9, 2})', 'the example'], ['total(new int[]{})', 'empty'], ['total(new int[]{7})', 'one weight'], ['total(new int[]{-1, 1})', 'cancels out']],
    hints: ['`for (int w : weights)` visits every value.', 'Keep the sum in a variable outside the loop.'],
    expl: 'You need the values, not the positions, so for-each is the simplest loop.'
  },
  {
    id: 'max-pos', title: 'Where Is the Heaviest?', diff: 'medium', concepts: ['array', 'index', 'best so far'],
    why: 'Often you need the place of the best value, not the value: the cheapest shop, the fastest server.',
    prompt: 'Return the **position** of the largest value. If it appears more than once, return the first position. For an empty array return `-1`.\n\nExample: `heaviestAt(new int[]{3, 8, 5, 8})` returns `1`',
    m: 'static int heaviestAt(int[] weights)', body: 'if (weights.length == 0) return -1;\nint best = 0;\nfor (int i = 1; i < weights.length; i++) {\n    if (weights[i] > weights[best]) best = i;\n}\nreturn best;',
    tests: [['heaviestAt(new int[]{3, 8, 5, 8})', 'first of two'], ['heaviestAt(new int[]{9, 1})', 'at the start'], ['heaviestAt(new int[]{1, 2, 3})', 'at the end'], ['heaviestAt(new int[]{-5, -2, -9})', 'all below zero'], ['heaviestAt(new int[]{})', 'empty']],
    hints: ['Remember a position, not a value. Start with position 0.', 'Compare `weights[i]` with `weights[best]`. Use > so that a tie keeps the first.'],
    expl: 'Storing the position gives you both: the place, and the value as weights[best].'
  },
  {
    id: 'reverse', title: 'Turn the Shelf Around', diff: 'medium', concepts: ['array', 'two positions', 'new array'],
    why: 'Matching position i with length - 1 - i is used in image flips, palindromes and undo lists.',
    prompt: 'Return a **new** array with the values in reverse order. The original must stay as it was.\n\nExample: `reversed(new int[]{1, 2, 3})` returns `{3, 2, 1}`',
    m: 'static int[] reversed(int[] a)', body: 'int[] out = new int[a.length];\nfor (int i = 0; i < a.length; i++) {\n    out[i] = a[a.length - 1 - i];\n}\nreturn out;',
    tests: [['reversed(new int[]{1, 2, 3})', 'the example'], ['reversed(new int[]{1, 2, 3, 4})', 'even length'], ['reversed(new int[]{})', 'empty'], { setup: 'int[] a = {5, 6}; reversed(a);', call: 'a', d: 'the original did not change' }],
    hints: ['Make the answer array first: `new int[a.length]`.', 'Position 0 of the answer takes the last value, which is at `a.length - 1`.'],
    expl: 'Arrays are shared, not copied, when you pass them. Writing into a new array keeps the caller safe.'
  },
  {
    id: 'grid', title: 'Rack Rows', diff: 'medium', concepts: ['2D array', 'nested loops'],
    why: 'Seats, spreadsheets, game boards and photos are all grids.',
    prompt: 'A rack is a grid of weights. Return an array with the total of **each row**. Rows can have different lengths.\n\nExample: `rowTotals(new int[][]{{1, 2}, {5}, {}})` returns `{3, 5, 0}`',
    m: 'static int[] rowTotals(int[][] rack)', body: 'int[] totals = new int[rack.length];\nfor (int r = 0; r < rack.length; r++) {\n    for (int weight : rack[r]) {\n        totals[r] += weight;\n    }\n}\nreturn totals;',
    tests: [['rowTotals(new int[][]{{1, 2}, {5}, {}})', 'the example'], ['rowTotals(new int[][]{{1, 1}, {2, 2}})', 'a square'], ['rowTotals(new int[][]{})', 'no rows']],
    hints: ['`rack.length` is the number of rows, `rack[r].length` the length of row r.', 'A new int array is already full of zeros, so you can write `totals[r] += weight;`.'],
    expl: 'A 2D array is an array of arrays, so rows may have different lengths.'
  },
  {
    id: 'remove-short', title: 'Keep the Long Names', diff: 'easy', concepts: ['ArrayList', 'add', 'filter'],
    why: 'Search results and filters build a new list from the items that match.',
    prompt: 'Return a new list with only the names that have **more than** `min` letters, in the same order.\n\nExample: `longer(List.of("Anbu", "Selvi", "Raj"), 3)` returns `[Anbu, Selvi]`',
    imp: U, m: 'static List<String> longer(List<String> names, int min)', body: 'List<String> out = new ArrayList<>();\nfor (String name : names) {\n    if (name.length() > min) out.add(name);\n}\nreturn out;',
    tests: [['longer(List.of("Anbu", "Selvi", "Raj"), 3)', 'the example'], ['longer(List.of("Raj"), 3)', 'exactly min is not enough'], ['longer(List.of(), 1)', 'an empty list'], ['longer(List.of("a", "bb"), 0)', 'everything']],
    hints: ['Start with `List<String> out = new ArrayList<>();`.', 'Text uses `length()`, a list uses `size()`.'],
    expl: 'Building a new list is safer than removing from the list you are walking through.'
  },
  {
    id: 'merge', title: 'Two Queues Into One', diff: 'hard', concepts: ['two pointers', 'ArrayList'],
    why: 'Merging two sorted lists is the heart of merge sort, and of joining big files.',
    prompt: 'Both lists are sorted from small to large. Return one sorted list with all values. Do not call a sort method: walk through both lists at once.\n\nExample: `merge(List.of(1, 4, 9), List.of(2, 4))` returns `[1, 2, 4, 4, 9]`',
    imp: U, m: 'static List<Integer> merge(List<Integer> a, List<Integer> b)', body: 'List<Integer> out = new ArrayList<>();\nint i = 0, j = 0;\nwhile (i < a.size() || j < b.size()) {\n    if (j == b.size() || i < a.size() && a.get(i) <= b.get(j)) {\n        out.add(a.get(i));\n        i++;\n    } else {\n        out.add(b.get(j));\n        j++;\n    }\n}\nreturn out;',
    tests: [['merge(List.of(1, 4, 9), List.of(2, 4))', 'the example'], ['merge(List.of(), List.of(1, 2))', 'first empty'], ['merge(List.of(5), List.of())', 'second empty'], ['merge(List.of(1, 2), List.of(3, 4))', 'no overlap'], ['merge(List.of(500, 500), List.of(500))', 'big equal numbers']],
    hints: ['Keep one position per list: `int i = 0, j = 0;`. Take the smaller front value and move only that position.', 'When one list is finished, take from the other. Check that before you call `get`.'],
    expl: 'Every value is looked at once, so the work is a.size() + b.size() steps.'
  },
  {
    id: 'record', title: 'Parcel Card', diff: 'easy', concepts: ['record', 'methods'],
    why: 'Records replace 50 lines of old Java with one. Modern code uses them for every small bundle of data.',
    prompt: 'Write a record `Parcel` with a `String city` and a `double kg`. Inside it, write a method `label()` that returns the city in capitals and the weight, like this:\n\n`new Parcel("Salem", 2.5).label()` returns `"SALEM (2.5 kg)"`',
    starter: 'public class Main {\n    // Write the record Parcel here\n}',
    solution: 'public class Main {\n    record Parcel(String city, double kg) {\n        String label() {\n            return city.toUpperCase() + " (" + kg + " kg)";\n        }\n    }\n}',
    tests: [['new Parcel("Salem", 2.5).label()', 'the label'], ['new Parcel("Erode", 1).city()', 'the city'], ['new Parcel("Erode", 1).equals(new Parcel("Erode", 1.0))', 'equal content is equal'], ['new Parcel("Erode", 1.0)', 'prints itself']],
    hints: ['The first line is `record Parcel(String city, double kg) { }`.', 'Inside the braces write a normal method. It can use `city` and `kg` directly.'],
    expl: 'The record gives you the constructor, city(), kg(), equals and toString for free.'
  },
  {
    id: 'stock', title: 'Stock Lookup', diff: 'easy', concepts: ['Map', 'getOrDefault'],
    why: 'A lookup that meets a missing key happens in every real app. Handle it, or meet a NullPointerException.',
    prompt: 'The map holds how many of each item are on the shelf. Return the number for `item`, or `0` when the shelf does not know it.\n\nExample: `inStock(Map.of("tape", 5), "rope")` returns `0`',
    imp: U, m: 'static int inStock(Map<String, Integer> shelf, String item)', body: 'return shelf.getOrDefault(item, 0);',
    tests: [['inStock(Map.of("tape", 5), "tape")', 'known item'], ['inStock(Map.of("tape", 5), "rope")', 'unknown item'], ['inStock(Map.of(), "tape")', 'empty shelf'], ['inStock(Map.of("Tape", 5), "tape")', 'capitals matter']],
    hints: ['`shelf.get(item)` gives null for an unknown key, and null cannot become an int.', 'There is a method that takes a default value.'],
    expl: 'getOrDefault answers "what if it is not there?" in the same call.'
  },
  {
    id: 'count', title: 'City Counter', diff: 'medium', concepts: ['Map', 'counting', 'TreeMap'],
    why: 'Counting by key gives you top products, error reports and word clouds.',
    prompt: 'Count how many parcels go to each city. Return a map from city to count, **sorted by city name**.\n\nExample: `perCity(List.of("Salem", "Erode", "Salem"))` returns `{Erode=1, Salem=2}`',
    imp: U, m: 'static Map<String, Integer> perCity(List<String> cities)', body: 'Map<String, Integer> counts = new TreeMap<>();\nfor (String city : cities) {\n    counts.merge(city, 1, Integer::sum);\n}\nreturn counts;',
    tests: [['perCity(List.of("Salem", "Erode", "Salem"))', 'the example'], ['perCity(List.of())', 'no parcels'], ['perCity(List.of("b", "a", "c", "a"))', 'sorted by name'], { call: 'perCity(List.of("Theni", "Salem", "Ooty", "Karur", "Erode", "Madurai")).toString()', d: 'the order is right too' }],
    hints: ['A `TreeMap` keeps its keys sorted.', '`counts.put(city, counts.getOrDefault(city, 0) + 1);` or, shorter, `counts.merge(city, 1, Integer::sum);`'],
    expl: 'merge puts 1 for a new key, and for a known key it adds 1 to the old value.'
  },
  {
    id: 'group', title: 'Sort Into Bags', diff: 'medium', concepts: ['Map of lists', 'computeIfAbsent'],
    why: 'Grouping rows by a key is what SQL GROUP BY does, and you need it in code all the time.',
    prompt: 'Put the names into bags by their first letter. Return a sorted map (`TreeMap`) from the letter (as text) to the list of names, in the order they came.\n\nExample: `bags(List.of("Raj", "Anbu", "Ravi"))` returns `{A=[Anbu], R=[Raj, Ravi]}`',
    imp: U, m: 'static Map<String, List<String>> bags(List<String> names)', body: 'Map<String, List<String>> out = new TreeMap<>();\nfor (String name : names) {\n    String key = name.substring(0, 1);\n    out.computeIfAbsent(key, k -> new ArrayList<>()).add(name);\n}\nreturn out;',
    tests: [['bags(List.of("Raj", "Anbu", "Ravi"))', 'the example'], ['bags(List.of())', 'no names'], ['bags(List.of("a", "A"))', 'capitals are different bags'], { call: 'bags(List.of("Zoe", "anu", "Raj", "Mani", "Divya", "ravi")).toString()', d: 'the order is right too' }],
    hints: ['For a new letter you need a new empty list first.', '`out.computeIfAbsent(key, k -> new ArrayList<>())` gives you the list, new or old. Then `.add(name)`.'],
    expl: 'computeIfAbsent makes the list only when the key is new, and always hands back the list in the map.'
  },
  {
    id: 'two-sum', title: 'Perfect Pair', diff: 'hard', concepts: ['HashMap', 'one pass', 'speed'],
    why: 'This is the most asked interview question. The trick, remembering what you saw, works in hundreds of problems.',
    prompt: 'Find two **different positions** whose weights add up to `target`. Return them as an array, smaller position first. Return an empty array if there is no pair. If several pairs exist, return the one that is complete first when reading from left to right.\n\nExample: `pair(new int[]{2, 7, 11, 15}, 9)` returns `{0, 1}`\n\nThe last test has 100,000 weights, so comparing every pair is too slow.',
    imp: U, m: 'static int[] pair(int[] weights, int target)', body: 'Map<Integer, Integer> seen = new HashMap<>();\nfor (int i = 0; i < weights.length; i++) {\n    Integer other = seen.get(target - weights[i]);\n    if (other != null) return new int[]{other, i};\n    seen.putIfAbsent(weights[i], i);\n}\nreturn new int[0];',
    tests: [['pair(new int[]{2, 7, 11, 15}, 9)', 'the example'], ['pair(new int[]{3, 3}, 6)', 'equal weights'], ['pair(new int[]{3, 1}, 6)', 'one weight must not count twice'], ['pair(new int[]{}, 5)', 'empty'], { setup: 'int[] big = new int[100000]; for (int i = 0; i < big.length; i++) big[i] = i;', call: 'pair(big, 199997)', d: '100,000 weights, quickly' }],
    hints: ['Standing at a weight, you know exactly which partner you need: `target - weights[i]`.', 'Keep a map from weight to position. Look for the partner first, then add the current weight.'],
    expl: 'The map answers "did I see the partner?" in one step, so one walk through the array is enough.'
  },
  {
    id: 'unique', title: 'First Visit Only', diff: 'medium', concepts: ['Set', 'LinkedHashSet'],
    why: 'Removing repeats while keeping the order is needed for tags, playlists and history lists.',
    prompt: 'Remove the repeated names. Keep the first one of each, in the original order. Return a list.\n\nExample: `visitors(List.of("Raj", "Anbu", "Raj"))` returns `[Raj, Anbu]`',
    imp: U, m: 'static List<String> visitors(List<String> names)', body: 'return new ArrayList<>(new LinkedHashSet<>(names));',
    tests: [['visitors(List.of("Raj", "Anbu", "Raj"))', 'the example'], ['visitors(List.of())', 'empty'], ['visitors(List.of("z", "y", "x", "z", "x"))', 'the order stays'], ['visitors(List.of("a", "a", "a"))', 'all the same']],
    hints: ['A set drops repeats by itself. Which set remembers the order of arrival?', 'A `LinkedHashSet` does. You can make one from a list, and a list from it.'],
    expl: 'HashSet would lose the order and TreeSet would sort. LinkedHashSet keeps the order of arrival.'
  },
  {
    id: 'common', title: 'Both Counters', diff: 'easy', concepts: ['Set', 'retainAll'],
    why: 'Mutual friends, shared tags and matching skills are all the overlap of two sets.',
    prompt: 'Two counters wrote down which cities they served. Return the cities that are in **both** sets, sorted (`TreeSet`). Do not change the two sets you got.\n\nExample: `both(Set.of("Salem", "Erode"), Set.of("Erode", "Ooty"))` returns `[Erode]`',
    imp: U, m: 'static Set<String> both(Set<String> a, Set<String> b)', body: 'Set<String> out = new TreeSet<>(a);\nout.retainAll(b);\nreturn out;',
    tests: [['both(Set.of("Salem", "Erode"), Set.of("Erode", "Ooty"))', 'the example'], ['both(Set.of("a"), Set.of("b"))', 'nothing shared'], ['both(Set.of(), Set.of("b"))', 'one is empty'], { setup: 'Set<String> a = new HashSet<>(Set.of("x", "y")); both(a, Set.of("x"));', call: 'a', d: 'the first set did not change' }, { setup: 'Set<String> many = Set.of("Theni", "Salem", "Ooty", "Karur", "Erode", "Madurai");', call: 'both(many, many).toString()', d: 'the order is right too' }],
    hints: ['Copy the first set: `new TreeSet<>(a)`.', '`retainAll(b)` keeps only what is also in b.'],
    expl: 'retainAll changes the set it is called on, so it must run on a copy.'
  },
  {
    id: 'brackets', title: 'Matching Brackets', diff: 'hard', concepts: ['stack', 'ArrayDeque', 'Map'],
    why: 'Your code editor does this on every key press to find a missing bracket.',
    prompt: 'Return `true` when every bracket `( [ {` is closed by the right partner in the right order. Other characters do not matter.\n\nCharacters from a map or a deque are objects: compare them with `.equals(...)`, not with `==`.\n\nExamples: `balanced("a(b[c])")` is `true`, `balanced("(]")` is `false`, `balanced("([)]")` is `false`',
    imp: U, m: 'static boolean balanced(String text)', body: 'Map<Character, Character> partner = Map.of(\')\', \'(\', \']\', \'[\', \'}\', \'{\');\nDeque<Character> open = new ArrayDeque<>();\nfor (char c : text.toCharArray()) {\n    if (partner.containsValue(c)) {\n        open.push(c);\n    } else if (partner.containsKey(c)) {\n        if (open.isEmpty() || !open.pop().equals(partner.get(c))) return false;\n    }\n}\nreturn open.isEmpty();',
    tests: [['balanced("a(b[c])")', 'nested'], ['balanced("(]")', 'wrong partner'], ['balanced("([)]")', 'wrong order'], ['balanced("((")', 'never closed'], ['balanced(")")', 'closed before opened'], ['balanced("")', 'empty text'], ['balanced("{[()()]}")', 'deeper']],
    hints: ['The bracket opened **last** must be closed **first**. Which container works like that?', 'Push every opening bracket. For a closing one, pop and compare. Check `isEmpty()` before you pop, and once more at the end.'],
    expl: 'The stack always has the most recent open bracket on top, and that is the only one allowed to close.'
  },
  {
    id: 'queue', title: 'Token Queue', diff: 'medium', concepts: ['queue', 'ArrayDeque'],
    why: 'Printers, call centres and message systems all serve in order of arrival.',
    prompt: 'Work through the commands and return the list of people who were served.\n\n- `"join NAME"`: the person joins the end of the queue\n- `"next"`: the person at the front is served (if nobody waits, nothing happens)\n\nExample: `serve(List.of("join Raj", "join Anbu", "next"))` returns `[Raj]`',
    imp: U, m: 'static List<String> serve(List<String> commands)', body: 'Deque<String> queue = new ArrayDeque<>();\nList<String> served = new ArrayList<>();\nfor (String command : commands) {\n    if (command.equals("next")) {\n        if (!queue.isEmpty()) served.add(queue.poll());\n    } else {\n        queue.offer(command.substring(5));\n    }\n}\nreturn served;',
    tests: [['serve(List.of("join Raj", "join Anbu", "next"))', 'the example'], ['serve(List.of("next", "join Raj", "next", "next"))', 'nobody waits'], ['serve(List.of("join A", "join B", "next", "join C", "next", "next"))', 'mixed'], ['serve(List.of("join Next", "next"))', 'a person named Next'], ['serve(List.of())', 'no commands']],
    hints: ['`offer` puts a person at the end, `poll` takes the one at the front.', '"join " has 5 characters, so the name is `command.substring(5)`.'],
    expl: 'First in, first out. poll gives null on an empty queue, so check isEmpty first.'
  },
  {
    id: 'mosaic', title: 'Parcel Report', diff: 'hard', concepts: ['record', 'Map', 'List', 'combine'],
    why: 'Reading records, grouping them and printing a summary is a real task on any first job.',
    prompt: 'You get a list of parcels. Return one line per city, **sorted by city**, with the number of parcels and the total weight with one decimal.\n\nExample: for Salem 2.5, Erode 1.0, Salem 4.0 return the list\n\n```\n["Erode: 1 parcels, 1.0 kg", "Salem: 2 parcels, 6.5 kg"]\n```',
    imp: U, pre: 'record Parcel(String city, double kg) { }',
    m: 'static List<String> report(List<Parcel> parcels)', body: 'Map<String, List<Parcel>> byCity = new TreeMap<>();\nfor (Parcel p : parcels) {\n    byCity.computeIfAbsent(p.city(), c -> new ArrayList<>()).add(p);\n}\nList<String> lines = new ArrayList<>();\nfor (Map.Entry<String, List<Parcel>> e : byCity.entrySet()) {\n    double total = 0;\n    for (Parcel p : e.getValue()) total += p.kg();\n    lines.add("%s: %d parcels, %.1f kg".formatted(e.getKey(), e.getValue().size(), total));\n}\nreturn lines;',
    tests: [['report(List.of(new Parcel("Salem", 2.5), new Parcel("Erode", 1.0), new Parcel("Salem", 4.0)))', 'the example'], ['report(List.of())', 'no parcels'], ['report(List.of(new Parcel("Ooty", 0.5), new Parcel("Ooty", 0.25)))', 'one city'], ['report(List.of(new Parcel("Theni", 1), new Parcel("Salem", 1), new Parcel("Ooty", 1), new Parcel("Karur", 1), new Parcel("Erode", 1)))', 'sorted by city']],
    hints: ['First group: a `TreeMap` from the city to its list of parcels.', 'Then walk through `byCity.entrySet()`. For each city add up `kg()` and build the line with `formatted`.'],
    expl: 'Group first, summarise second. Two simple loops beat one clever one.'
  },
  {
    id: 'bug', title: 'Spot the Bug: The List That Bites', diff: 'medium', concepts: ['removeIf', 'ConcurrentModificationException'],
    why: 'Everyone writes this bug once. In production it crashes only for some data, which makes it hard to find.',
    prompt: 'This method should remove all empty names. `tidy` stops with a `ConcurrentModificationException`. **Find and fix the bug.**\n\nFor `["Raj", "", "Anbu", ""]` it must return `["Raj", "Anbu"]`.',
    starter: 'import java.util.*;\n\npublic class Main {\n    static List<String> tidy(List<String> names) {\n        List<String> copy = new ArrayList<>(names);\n        for (String name : copy) {\n            if (name.isEmpty()) {\n                copy.remove(name);\n            }\n        }\n        return copy;\n    }\n}',
    solution: 'import java.util.*;\n\npublic class Main {\n    static List<String> tidy(List<String> names) {\n        List<String> copy = new ArrayList<>(names);\n        copy.removeIf(name -> name.isEmpty());\n        return copy;\n    }\n}',
    tests: [['tidy(List.of("Raj", "", "Anbu", ""))', 'the example'], ['tidy(List.of("", "", "a"))', 'two in a row'], ['tidy(List.of("a", "b"))', 'nothing to remove'], ['tidy(List.of())', 'empty list']],
    hints: ['You cannot remove from a list while a for-each loop is walking through it.', 'Use `copy.removeIf(...)`, or build a second list with only the good names.'],
    expl: 'removeIf walks and removes in one safe step.'
  },
  {
    id: 'bug-zero', title: 'Spot the Bug: The Coldest Room', diff: 'easy', concepts: ['minimum', 'debugging'],
    why: 'A bad start value gives a believable wrong answer, and nothing crashes.',
    prompt: 'This method should find the lowest temperature. `coldest(new int[]{21, 18, 25})` must be `18`, but it gives `0`. The array always has at least one value.\n\n**Find and fix the bug.**',
    m: 'static int coldest(int[] rooms)',
    bug: 'int lowest = 0;\nfor (int t : rooms) {\n    if (t < lowest) {\n        lowest = t;\n    }\n}\nreturn lowest;',
    body: 'int lowest = rooms[0];\nfor (int t : rooms) {\n    if (t < lowest) {\n        lowest = t;\n    }\n}\nreturn lowest;',
    tests: [['coldest(new int[]{21, 18, 25})', 'the example'], ['coldest(new int[]{-3, 4})', 'below zero'], ['coldest(new int[]{7})', 'one room'], ['coldest(new int[]{5, 6, 1200})', 'a very hot one']],
    hints: ['Is there a room with 0 degrees? Where does the 0 come from?', 'Start with a value that is really in the array.'],
    expl: 'No room was ever colder than the made-up 0. Start with the first real value.'
  },
  {
    id: 'bug-count', title: 'Spot the Bug: The Counter That Forgets', diff: 'medium', concepts: ['HashMap', 'counting', 'debugging'],
    why: 'Counting with a map is everyday work, and this mistake shows only when something comes twice.',
    prompt: 'This method should count the parcels for each city. For `Salem, Ooty, Salem` it must return `{Ooty=1, Salem=2}`, but every city gets `1`.\n\n**Find and fix the bug.**',
    imp: ['java.util.*'],
    m: 'static Map<String, Integer> perCity(List<String> cities)',
    bug: 'Map<String, Integer> counts = new TreeMap<>();\nfor (String city : cities) {\n    counts.put(city, 1);\n}\nreturn counts;',
    body: 'Map<String, Integer> counts = new TreeMap<>();\nfor (String city : cities) {\n    counts.put(city, counts.getOrDefault(city, 0) + 1);\n}\nreturn counts;',
    tests: [['perCity(List.of("Salem", "Ooty", "Salem"))', 'the example'], ['perCity(List.of("A", "A", "A"))', 'three times'], ['perCity(List.of("A", "B"))', 'each once'], ['perCity(List.of())', 'no parcels']],
    hints: ['What does `put` do when the city is already in the map?', 'First get the old number (or 0), then store it plus 1.'],
    expl: 'put replaces the old value. You have to read the old number before you write the new one.'
  },
  {
    id: 'bug-shared', title: 'Spot the Bug: The Shelf Someone Else Sorted', diff: 'hard', concepts: ['array references', 'copy', 'debugging'],
    why: 'The method gives the right answer and quietly breaks the data of its caller. Such bugs show up far away from their cause.',
    prompt: '`middle` returns the middle price, and its answer is right. But after the call, the **caller\'s** array is in another order. It must stay as it was.\n\nThe array always has an odd number of values.\n\n**Find and fix the bug.**',
    imp: ['java.util.*'],
    m: 'static int middle(int[] prices)',
    bug: 'Arrays.sort(prices);\nreturn prices[prices.length / 2];',
    body: 'int[] copy = Arrays.copyOf(prices, prices.length);\nArrays.sort(copy);\nreturn copy[copy.length / 2];',
    tests: [{ setup: 'int[] a = {30, 10, 20};', call: 'middle(a) + " " + Arrays.toString(a)', d: 'the answer and the array afterwards' }, { setup: 'int[] a = {5, 9, 1, 7, 3};', call: 'middle(a) + " " + Arrays.toString(a)', d: 'five values' }, { setup: 'int[] a = {4};', call: 'middle(a) + " " + Arrays.toString(a)', d: 'one value' }],
    hints: ['Look at Lab 3.1: what is copied when you hand an array to a method?', 'Sort a copy: `Arrays.copyOf(prices, prices.length)`.'],
    expl: 'An array variable holds only the address. Sorting through it changes the one array that everybody shares.'
  }
];
