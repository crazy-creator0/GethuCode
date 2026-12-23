// Chapter 4: lambdas, streams, comparators, collectors, Optional.
const A = ['java.util.*', 'java.util.function.*', 'java.util.stream.*'];
const P = 'record Parcel(String city, double kg, boolean paid) { }';
const DATA = 'List<Parcel> all = List.of(new Parcel("Salem", 2.5, true), new Parcel("Erode", 1.0, false), new Parcel("Salem", 4.0, false), new Parcel("Ooty", 7.5, true));';
export default [
  {
    id: 'lambda', title: 'Rule on a Slip', diff: 'easy', concepts: ['lambda', 'Predicate'],
    why: 'Passing a rule as a value is how buttons, filters and tests get their behaviour.',
    prompt: 'Return a `Predicate<String>` that says yes to codes that start with `"IN"` **and** have exactly 6 characters.\n\nThe tests call it like this: `codeRule().test("IN1234")` gives `true`',
    imp: A, m: 'static Predicate<String> codeRule()', body: 'return code -> code.startsWith("IN") && code.length() == 6;',
    tests: [['codeRule().test("IN1234")', 'a good code'], ['codeRule().test("IN123")', 'too short'], ['codeRule().test("US1234")', 'wrong start'], ['codeRule().test("")', 'empty']],
    hints: ['A lambda looks like `code -> some true or false expression`.', '`return code -> code.startsWith("IN") && ...;`'],
    expl: 'The method does not check any code itself. It hands back the rule, and the caller runs it later.'
  },
  {
    id: 'apply', title: 'Do It Twice', diff: 'medium', concepts: ['UnaryOperator', 'higher-order'],
    why: 'Methods that take a method are everywhere: retry this, time this, log this.',
    prompt: 'Use the rule on the value, then use the rule again on the result.\n\nExample: `twice(x -> x * 3, 2)` returns `18`',
    imp: A, m: 'static int twice(UnaryOperator<Integer> rule, int value)', body: 'return rule.apply(rule.apply(value));',
    tests: [['twice(x -> x * 3, 2)', 'times three'], ['twice(x -> x + 1, 0)', 'plus one'], ['twice(x -> x * x, 3)', 'squares'], ['twice(x -> x, 7)', 'a rule that does nothing']],
    hints: ['`rule.apply(value)` runs the rule once.', 'Put one call inside the other.'],
    expl: 'The inner call runs first and its answer goes into the outer call.'
  },
  {
    id: 'filter-map', title: 'Paid Cities', diff: 'easy', concepts: ['filter', 'map', 'toList'],
    why: 'filter then map is the most common stream in any code base.',
    prompt: 'Return the cities of all **paid** parcels, in capitals, in the same order.\n\nExample: paid Salem, unpaid Erode, paid Ooty gives `[SALEM, OOTY]`',
    imp: A, pre: P, m: 'static List<String> paidCities(List<Parcel> parcels)', body: 'return parcels.stream()\n    .filter(p -> p.paid())\n    .map(p -> p.city().toUpperCase())\n    .toList();',
    tests: [{ setup: DATA, call: 'paidCities(all)', d: 'four parcels' }, ['paidCities(List.of())', 'no parcels'], ['paidCities(List.of(new Parcel("a", 1, false)))', 'nobody paid']],
    hints: ['Open the belt with `parcels.stream()` and end it with `.toList()`.', '`filter` keeps, `map` changes. Filter first: after map the parcel is only a text.'],
    expl: 'Each step does one job, so the code reads like the sentence in the task.'
  },
  {
    id: 'sum', title: 'Truck Load', diff: 'easy', concepts: ['mapToDouble', 'sum'],
    why: 'Totals from objects (prices, hours, weights) are one line with a number stream.',
    prompt: 'Return the total weight of all parcels for one city.\n\nExample: with Salem 2.5 and Salem 4.0, `load(all, "Salem")` returns `6.5`',
    imp: A, pre: P, m: 'static double load(List<Parcel> parcels, String city)', body: 'return parcels.stream()\n    .filter(p -> p.city().equals(city))\n    .mapToDouble(Parcel::kg)\n    .sum();',
    tests: [{ setup: DATA, call: 'load(all, "Salem")', d: 'two parcels' }, { setup: DATA, call: 'load(all, "Ooty")', d: 'one parcel' }, { setup: DATA, call: 'load(all, "Delhi")', d: 'none' }],
    hints: ['Compare the city with `equals`.', '`mapToDouble(p -> p.kg())` gives a number stream, and that one has `sum()`.'],
    expl: 'A normal stream has no sum. mapToDouble turns it into a DoubleStream, which has.'
  },
  {
    id: 'sort', title: 'Loading Order', diff: 'medium', concepts: ['sorted', 'Comparator', 'thenComparing'],
    why: 'Real lists are sorted by one thing first and another thing second.',
    prompt: 'Sort the parcels from **heavy to light**. For equal weights, sort by city from A to Z. Return the cities.\n\nExample: Salem 2, Erode 5, Ooty 2 gives `[Erode, Ooty, Salem]`',
    imp: A, pre: P, m: 'static List<String> order(List<Parcel> parcels)', body: 'return parcels.stream()\n    .sorted(Comparator.comparingDouble(Parcel::kg).reversed().thenComparing(Parcel::city))\n    .map(Parcel::city)\n    .toList();',
    tests: [['order(List.of(new Parcel("Salem", 2, true), new Parcel("Erode", 5, true), new Parcel("Ooty", 2, true)))', 'the example'], { setup: DATA, call: 'order(all)', d: 'all different' }, ['order(List.of())', 'empty'], ['order(List.of(new Parcel("b", 1, true), new Parcel("c", 1, true), new Parcel("a", 1, true)))', 'all equal weights']],
    hints: ['`Comparator.comparingDouble(Parcel::kg).reversed()` is heavy first.', 'Add `.thenComparing(Parcel::city)` **after** `.reversed()`, or the cities are turned around too.'],
    expl: 'reversed() flips everything before it, so its place in the chain matters.'
  },
  {
    id: 'group', title: 'Weight per City', diff: 'medium', concepts: ['groupingBy', 'summingDouble', 'TreeMap'],
    why: 'This one line is a sales report: group by something, then add up.',
    prompt: 'Return a **sorted** map from city to its total weight.\n\nExample: Salem 2.5, Erode 1.0, Salem 4.0 gives `{Erode=1.0, Salem=6.5}`',
    imp: A, pre: P, m: 'static Map<String, Double> perCity(List<Parcel> parcels)', body: 'return parcels.stream()\n    .collect(Collectors.groupingBy(Parcel::city, TreeMap::new, Collectors.summingDouble(Parcel::kg)));',
    tests: [{ setup: DATA, call: 'perCity(all)', d: 'three cities' }, ['perCity(List.of())', 'empty'], { call: 'perCity(List.of(new Parcel("Theni", 1, true), new Parcel("Salem", 1, true), new Parcel("Ooty", 1, true), new Parcel("Karur", 1, true), new Parcel("Erode", 1, true))).toString()', d: 'the keys are in order' }],
    hints: ['`Collectors.groupingBy` can take three things: the key, the map to use, and what to do with each group.', '`groupingBy(Parcel::city, TreeMap::new, Collectors.summingDouble(Parcel::kg))`'],
    expl: 'The second part chooses a sorted map, and the third turns each group into one number.'
  },
  {
    id: 'join', title: 'Route Text', diff: 'easy', concepts: ['joining', 'distinct'],
    why: 'Joining with a separator without an extra one at the end used to need an ugly loop.',
    prompt: 'Return the route as one text: each city once, in the order it first appears, joined with ` > `.\n\nExample: `route(List.of("Salem", "Erode", "Salem"))` returns `"Salem > Erode"`',
    imp: A, m: 'static String route(List<String> cities)', body: 'return cities.stream().distinct().collect(Collectors.joining(" > "));',
    tests: [['route(List.of("Salem", "Erode", "Salem"))', 'the example'], ['route(List.of("Ooty"))', 'one city has no arrow'], ['route(List.of())', 'no cities']],
    hints: ['`distinct()` drops repeats and keeps the order.', '`Collectors.joining(" > ")` puts the text only between the items.'],
    expl: 'joining never adds the separator at the end, not even for one item.'
  },
  {
    id: 'optional', title: 'Lightest Unpaid', diff: 'medium', concepts: ['min', 'Optional', 'orElse'],
    why: 'Optional forces you to think about "nothing found" before your users find it.',
    prompt: 'Return the city of the **lightest unpaid** parcel, or `"none"` when every parcel is paid.\n\nExample: unpaid Erode 1.0 and unpaid Salem 4.0 gives `"Erode"`',
    imp: A, pre: P, m: 'static String lightestUnpaid(List<Parcel> parcels)', body: 'return parcels.stream()\n    .filter(p -> !p.paid())\n    .min(Comparator.comparingDouble(Parcel::kg))\n    .map(Parcel::city)\n    .orElse("none");',
    tests: [{ setup: DATA, call: 'lightestUnpaid(all)', d: 'two unpaid' }, ['lightestUnpaid(List.of(new Parcel("a", 1, true)))', 'all paid'], ['lightestUnpaid(List.of())', 'no parcels']],
    hints: ['`min` needs a Comparator, and gives an `Optional<Parcel>`.', 'An Optional also has `map`: `.map(Parcel::city).orElse("none")`'],
    expl: 'If nothing was found, map is skipped and orElse gives the backup text. No null check is needed.'
  },
  {
    id: 'range', title: 'Square Tokens', diff: 'easy', concepts: ['IntStream', 'rangeClosed', 'boxed'],
    why: 'A number range is a loop you can chain.',
    prompt: 'Return the squares of all **odd** numbers from 1 to `n`, `n` included.\n\nExample: `oddSquares(6)` returns `[1, 9, 25]`',
    imp: A, m: 'static List<Integer> oddSquares(int n)', body: 'return IntStream.rangeClosed(1, n)\n    .filter(x -> x % 2 == 1)\n    .map(x -> x * x)\n    .boxed()\n    .toList();',
    tests: [['oddSquares(6)', 'the example'], ['oddSquares(7)', 'n itself is odd'], ['oddSquares(0)', 'nothing'], ['oddSquares(1)', 'only one']],
    hints: ['`IntStream.range(1, n)` stops before n. Which one includes n?', 'An IntStream holds int. `.boxed()` turns them into Integer, so `.toList()` works.'],
    expl: 'A List cannot hold int, only Integer. boxed() makes the change.'
  },
  {
    id: 'words', title: 'Top Words', diff: 'hard', concepts: ['groupingBy', 'counting', 'entry sort', 'limit'],
    why: 'Trending topics, best sellers and "most common error" are all this pipeline.',
    prompt: 'Return the `n` most common words of a text. Capitals do not matter. For equal counts, sort from A to Z. Words are separated by one or more spaces.\n\nExample: `top("tea bun tea coffee bun tea", 2)` returns `[tea, bun]`',
    imp: A, m: 'static List<String> top(String text, int n)', body: 'Map<String, Long> counts = Arrays.stream(text.toLowerCase().split("\\\\s+"))\n    .filter(w -> !w.isEmpty())\n    .collect(Collectors.groupingBy(w -> w, Collectors.counting()));\nreturn counts.entrySet().stream()\n    .sorted((a, b) -> {\n        int byCount = Long.compare(b.getValue(), a.getValue());\n        return byCount != 0 ? byCount : a.getKey().compareTo(b.getKey());\n    })\n    .limit(n)\n    .map(e -> e.getKey())\n    .toList();',
    tests: [['top("tea bun tea coffee bun tea", 2)', 'the example'], ['top("b a c", 2)', 'equal counts go A to Z'], ['top("apple tea tea", 1)', 'one more beats A to Z'], ['top("Tea tea  TEA bun", 1)', 'capitals and double spaces'], ['top("a b", 10)', 'fewer words than n'], ['top("", 3)', 'empty text']],
    hints: ['Two pipelines: first text to a map of counts, then the map entries to a sorted list.', 'Sort `counts.entrySet().stream()` with a lambda: compare the values backwards, and when they are equal compare the keys.'],
    expl: 'An empty text splits into one empty word, so the filter is needed. That edge case is the real trap here.'
  },
  {
    id: 'flat', title: 'All Bags Open', diff: 'medium', concepts: ['flatMap', 'distinct', 'sorted'],
    why: 'Orders hold items, posts hold tags: flatMap opens the inner lists into one.',
    prompt: 'Every bag is a list of cities. Return all cities as **one** list without repeats, sorted from A to Z.\n\nExample: `open(List.of(List.of("Salem", "Ooty"), List.of("Ooty", "Erode")))` returns `[Erode, Ooty, Salem]`',
    imp: A, m: 'static List<String> open(List<List<String>> bags)', body: 'return bags.stream()\n    .flatMap(bag -> bag.stream())\n    .distinct()\n    .sorted()\n    .toList();',
    tests: [['open(List.of(List.of("Salem", "Ooty"), List.of("Ooty", "Erode")))', 'the example'], ['open(List.of(List.of(), List.of("a")))', 'an empty bag'], ['open(List.of())', 'no bags']],
    hints: ['`map` would give a stream of streams. `flatMap` puts everything on one belt.', '`.flatMap(bag -> bag.stream())`'],
    expl: 'flatMap turns each bag into its own small stream and joins them end to end.'
  },
  {
    id: 'split', title: 'Two Trucks', diff: 'medium', concepts: ['partitioningBy', 'Map'],
    why: 'Pass or fail, active or not: splitting into exactly two groups has its own collector.',
    prompt: 'Return the number of heavy and light parcels as text. Heavy means **at least** `limit` kg.\n\nExample: with weights 2.5, 1.0, 4.0 and limit 2.5, return `"heavy 2, light 1"`',
    imp: A, m: 'static String trucks(List<Double> weights, double limit)', body: 'Map<Boolean, Long> parts = weights.stream()\n    .collect(Collectors.partitioningBy(w -> w >= limit, Collectors.counting()));\nreturn "heavy " + parts.get(true) + ", light " + parts.get(false);',
    tests: [['trucks(List.of(2.5, 1.0, 4.0), 2.5)', 'the example'], ['trucks(List.of(), 1)', 'no parcels'], ['trucks(List.of(1.0), 5)', 'all light']],
    hints: ['`Collectors.partitioningBy(rule, Collectors.counting())` gives a map with the keys true and false.', 'Both keys always exist, even when a group is empty.'],
    expl: 'groupingBy would leave out an empty group and give null. partitioningBy always has both.'
  },
  {
    id: 'infinite', title: 'Doubling Tokens', diff: 'medium', concepts: ['Stream.iterate', 'limit', 'lazy'],
    why: 'Lazy streams let you describe an endless series and take only what you need.',
    prompt: 'Start at `first` and double each time. Return the first `n` numbers.\n\nExample: `doubling(3, 4)` returns `[3, 6, 12, 24]`',
    imp: A, m: 'static List<Integer> doubling(int first, int n)', body: 'return Stream.iterate(first, x -> x * 2).limit(n).toList();',
    tests: [['doubling(3, 4)', 'the example'], ['doubling(1, 10)', 'ten numbers'], ['doubling(5, 1)', 'only the start'], ['doubling(5, 0)', 'nothing']],
    hints: ['`Stream.iterate(start, x -> next)` never ends by itself.', 'Stop it with `.limit(n)` before `.toList()`.'],
    expl: 'Nothing is worked out until toList asks for values, and limit stops asking after n.'
  },
  {
    id: 'pipeline', title: 'Delivery Dashboard', diff: 'hard', concepts: ['streams', 'text parsing', 'combine'],
    why: 'Raw text in, clean summary out. This is a small version of what data teams do all day.',
    prompt: 'Each line looks like `"Salem,2.5,paid"` or `"Erode,1.0,due"`. Skip lines that do not have exactly 3 parts. For the **paid** ones, return a sorted map from city to the number of parcels.\n\nExample: `dashboard(List.of("Salem,2.5,paid", "Erode,1.0,due", "Salem,4,paid", "oops"))` returns `{Salem=2}`',
    imp: A, m: 'static Map<String, Long> dashboard(List<String> lines)', body: 'return lines.stream()\n    .map(line -> line.split(","))\n    .filter(parts -> parts.length == 3)\n    .filter(parts -> parts[2].strip().equals("paid"))\n    .collect(Collectors.groupingBy(parts -> parts[0].strip(), TreeMap::new, Collectors.counting()));',
    tests: [['dashboard(List.of("Salem,2.5,paid", "Erode,1.0,due", "Salem,4,paid", "oops"))', 'the example'], { call: 'dashboard(List.of("Theni,1,paid", "Salem,1,paid", "Ooty,1,paid", "Karur,1,paid", "Erode,1,paid")).toString()', d: 'sorted' }, ['dashboard(List.of(" Ooty , 1 , paid "))', 'spaces around the parts'], ['dashboard(List.of("", "a,b", "a,b,c,d"))', 'only bad lines']],
    hints: ['Turn each line into its parts first: `.map(line -> line.split(","))`. Then filter on `parts.length`.', 'Use `strip()` on the parts you compare or use as a key.'],
    expl: 'Checking the length before touching parts[2] keeps bad lines from stopping the program.'
  },
  {
    id: 'bug', title: 'Spot the Bug: The Used-Up Belt', diff: 'medium', concepts: ['stream reuse', 'debugging'],
    why: 'Saving a stream in a variable looks tidy and then fails on the second use.',
    prompt: 'This method should return the smallest and the biggest number as text, but it stops with an `IllegalStateException`. **Find and fix the bug.**\n\n`range(List.of(4, 9, 2))` must return `"2 to 9"`.',
    starter: 'import java.util.*;\nimport java.util.stream.*;\n\npublic class Main {\n    static String range(List<Integer> numbers) {\n        IntStream stream = numbers.stream().mapToInt(n -> n);\n        int smallest = stream.min().getAsInt();\n        int biggest = stream.max().getAsInt();\n        return smallest + " to " + biggest;\n    }\n}',
    solution: 'import java.util.*;\nimport java.util.stream.*;\n\npublic class Main {\n    static String range(List<Integer> numbers) {\n        int smallest = numbers.stream().mapToInt(n -> n).min().getAsInt();\n        int biggest = numbers.stream().mapToInt(n -> n).max().getAsInt();\n        return smallest + " to " + biggest;\n    }\n}',
    tests: [['range(List.of(4, 9, 2))', 'the example'], ['range(List.of(5))', 'one number'], ['range(List.of(-3, -8))', 'below zero']],
    hints: ['A stream can be used once. After `min()` the belt is empty and closed.', 'Open a new stream from the list for the second question.'],
    expl: 'The list is the storage and can be read many times. The stream is one trip along the belt.'
  },
  {
    id: 'bug-sorted', title: 'Spot the Bug: The Belt That Goes Nowhere', diff: 'easy', concepts: ['sorted', 'stream result', 'debugging'],
    why: 'A stream never changes the list it came from, and many people expect that it does.',
    prompt: '`inOrder(List.of("Salem", "Erode", "Ooty"))` must return `[Erode, Ooty, Salem]`, but the list comes back in the old order.\n\n**Find and fix the bug.**',
    imp: ['java.util.*', 'java.util.stream.*'],
    m: 'static List<String> inOrder(List<String> cities)',
    bug: 'cities.stream().sorted();\nreturn cities;',
    body: 'return cities.stream().sorted().toList();',
    tests: [['inOrder(List.of("Salem", "Erode", "Ooty"))', 'the example'], ['inOrder(List.of("A", "B"))', 'already sorted'], ['inOrder(List.of("B", "A", "B"))', 'one city twice'], ['inOrder(List.of())', 'empty list']],
    hints: ['Who gets the result of `sorted()`?', 'End the belt with `toList()` and return **that** list.'],
    expl: 'Without an end operation the belt does not even start. And the original list would stay as it is anyway.'
  },
  {
    id: 'bug-top', title: 'Spot the Bug: The Wrong Winners', diff: 'medium', concepts: ['sorted', 'limit', 'debugging'],
    why: 'In a pipeline the order of the steps is part of the logic.',
    prompt: 'This method should return the `n` highest scores, the best first. For `[10, 50, 20, 90]` and 2 it must return `[90, 50]`, but it gives `[50, 10]`.\n\n**Find and fix the bug.**',
    imp: ['java.util.*', 'java.util.stream.*'],
    m: 'static List<Integer> top(List<Integer> scores, int n)',
    bug: 'return scores.stream()\n    .limit(n)\n    .sorted(Comparator.reverseOrder())\n    .toList();',
    body: 'return scores.stream()\n    .sorted(Comparator.reverseOrder())\n    .limit(n)\n    .toList();',
    tests: [['top(List.of(10, 50, 20, 90), 2)', 'the example'], ['top(List.of(3, 1, 2), 5)', 'fewer scores than n'], ['top(List.of(1, 7, 7), 2)', 'two equal ones'], ['top(List.of(4, 5), 0)', 'none wanted']],
    hints: ['Which numbers are still on the belt after `limit(2)`?', 'Sort everything first, then cut.'],
    expl: 'limit took the first two of the list, whatever they were. The best ones were gone before the sorting began.'
  },
  {
    id: 'bug-tie', title: 'Spot the Bug: The Upside-Down Tie', diff: 'hard', concepts: ['Comparator', 'reversed', 'debugging'],
    why: 'With two sorting rules, a small test often looks right although the second rule is wrong.',
    prompt: 'Longer names come first. Names of the **same length** go from A to Z. For `[Raj, Anbu, Mala, Bo]` it must return `[Anbu, Mala, Raj, Bo]`, but it gives `[Mala, Anbu, Raj, Bo]`.\n\n**Find and fix the bug.**',
    imp: ['java.util.*', 'java.util.stream.*'],
    m: 'static List<String> order(List<String> names)',
    bug: 'return names.stream()\n    .sorted(Comparator.comparing(String::length)\n        .thenComparing(Comparator.naturalOrder())\n        .reversed())\n    .toList();',
    body: 'return names.stream()\n    .sorted(Comparator.comparing(String::length)\n        .reversed()\n        .thenComparing(Comparator.naturalOrder()))\n    .toList();',
    tests: [['order(List.of("Raj", "Anbu", "Mala", "Bo"))', 'the example'], ['order(List.of("b", "a", "c"))', 'all the same length'], ['order(List.of("a", "bbb", "cc"))', 'all different lengths'], ['order(List.of())', 'empty list']],
    hints: ['Which rules does `.reversed()` turn around when it stands at the end?', 'Turn only the length around, then add the second rule.'],
    expl: 'reversed() turns around everything written before it. Put it right behind the rule it is meant for.'
  }
];
