/**
 * Exercises for the labs about the JVM, thread safety, reliable data and the three final projects.
 * Written like labs.mjs: `wrong` holds typical mistakes that the tests must notice.
 */
import { lab, method } from './labs.mjs';
const raw = String.raw;

export const DEEP = {
  1: [
    lab('1.0', 'launch', 'Where Does the Class File Go?', 'easy', 'javac, java, packages, classpath', 'The error "Could not find or load main class" costs beginners hours. It is almost always this small rule.', `
\`javac -d out\` puts each class file into folders with the same names as its package. \`java -cp out\` then needs the **full** class name, with dots.

Return the path of the class file and the start command, with \` | \` between them:

- \`launch("Main", "office")\` returns \`out/office/Main.class | java -cp out office.Main\`
- \`launch("Main", "")\` (no package) returns \`out/Main.class | java -cp out Main\``,
    method('static String launch(String name, String pack)', raw`
String full = pack.isEmpty() ? name : pack + "." + name;
return "out/" + full.replace('.', '/') + ".class | java -cp out " + full;`, {
      imp: [],
      tests: [['launch("Main", "office")', 'the example'], ['launch("Main", "")', 'no package'], ['launch("Shop", "in.selvi.office")', 'a package with three parts'], ['launch("App", "a.b")', 'two parts']],
      hints: ['Build the full name first: package, dot, class. Without a package there is no dot.', 'The path is the full name with `/` in place of every dot. `replace` changes all of them.'],
      expl: 'A package is a folder on the disk and a prefix in the name. The JVM turns `office.Main` into `office/Main.class` and looks for it in every classpath folder.',
      wrong: [['pack.isEmpty() ? name : pack + "." + name', 'pack + "." + name'], ["replace('.', '/')", 'replaceFirst("[.]", "/")']] })),
    lab('1.4B', 'fits', 'Does It Still Fit?', 'easy', 'int, long, overflow', 'An overflow gives no error message. A shop simply shows a negative total, and nobody knows since when.', `
Add two \`int\` values without losing anything. Return the right sum, and whether it would still fit into an \`int\`:

- \`total(30, 5)\` returns \`35 fits\`
- \`total(2_000_000_000, 2_000_000_000)\` returns \`4000000000 too big\`
- A sum below the smallest \`int\` returns \`... too small\``,
    method('static String total(int a, int b)', raw`
long sum = (long) a + b;
if (sum > Integer.MAX_VALUE) return sum + " too big";
if (sum < Integer.MIN_VALUE) return sum + " too small";
return sum + " fits";`, {
      imp: [],
      tests: [['total(30, 5)', 'the first example'], ['total(2_000_000_000, 2_000_000_000)', 'far too big'], ['total(Integer.MAX_VALUE, 1)', 'one too many'], ['total(Integer.MAX_VALUE, 0)', 'exactly the biggest int'], ['total(Integer.MIN_VALUE, -1)', 'one too few'], ['total(Integer.MIN_VALUE, 0)', 'exactly the smallest int']],
      hints: ['`long sum = a + b` is too late: the right side is calculated as `int` first.', 'Make one of the two numbers a `long` **before** the plus: `(long) a + b`.'],
      expl: 'Java picks the type of an addition from the two numbers, not from the variable on the left. One `long` on the right is enough to calculate the whole sum as `long`.',
      wrong: [['(long) a + b', 'a + b'], ['(long) a + b', '(long) (a + b)'], ['sum > Integer', 'sum >= Integer']] })),
  ],
  2: [
    lab('2.5B', 'day', 'When the Day Ends Early', 'medium', 'labels, break, continue, null checks', 'Real input has gaps: missing lists, empty lists and stop signs in the middle.', `
\`routes\` holds the stops of each route. Count the visited stops:

- \`0\` in a route: the van turns back. Skip the rest of **this route**
- \`-1\`: the whole day ends. Count nothing after it
- A route can be missing (\`null\`) or empty. The whole table can be \`null\` too: then return 0

\`visited(new int[][]{{5, 6}, {7, 0, 8}, {9}})\` returns \`4\`.`,
    method('static int visited(int[][] routes)', raw`
if (routes == null) return 0;
int count = 0;
day:
for (int[] route : routes) {
    if (route == null) continue;
    for (int stop : route) {
        if (stop == 0) continue day;
        if (stop == -1) break day;
        count++;
    }
}
return count;`, {
      imp: [],
      tests: [['visited(new int[][]{{5, 6}, {7, 0, 8}, {9}})', 'the example'], ['visited(new int[][]{{5, -1, 6}, {7}})', 'the day ends early'], ['visited(null)', 'no table'], ['visited(new int[][]{null, {4}, {}})', 'a missing and an empty route'], ['visited(new int[][]{{0, 1}, {2}})', 'the van turns back at once'], ['visited(new int[][]{{-1}, {2}})', 'no work today']],
      hints: ['Check for `null` before you touch a table or a route.', 'A plain `break` leaves only the inner loop. Write a name such as `day:` in front of the outer loop and use `break day;`.', 'For 0 the next **route** should start: `continue day;`.'],
      expl: 'A label names a loop. `continue day` goes to the next route, `break day` ends all of them. A small method with `return` often reads even better.',
      wrong: [['continue day', 'continue'], ['break day', 'break'], ['if (route == null) continue;', 'if (route == null) break;']] })),
  ],
  3: [
    lab('3.6B', 'damaged', 'Throw Out the Damaged Slips', 'medium', 'Iterator, removeIf, ArrayList', 'Removing while walking is a classic: with two damaged slips side by side, one stays in the list.', `
A slip below 0 is damaged. Remove all damaged slips from **the list you get** (do not build a new one) and return how many you removed.

For \`[5, -1, -1, 7]\` the method returns \`2\`, and the list is \`[5, 7]\` afterwards.`,
    method('static int clean(List<Integer> slips)', raw`
int before = slips.size();
slips.removeIf(s -> s < 0);
return before - slips.size();`, {
      tests: [{ setup: 'var a = new ArrayList<>(List.of(5, -1, -1, 7));', call: 'clean(a) + " " + a', d: 'two damaged slips side by side' }, { setup: 'var b = new ArrayList<>(List.of(1, 2));', call: 'clean(b) + " " + b', d: 'nothing to remove' }, { setup: 'var c = new ArrayList<Integer>();', call: 'clean(c) + " " + c', d: 'an empty list' }, { setup: 'var d = new ArrayList<>(List.of(-1, -2, -3));', call: 'clean(d) + " " + d', d: 'all damaged' }, { setup: 'var e = new ArrayList<>(List.of(0, 3, -4));', call: 'clean(e) + " " + e', d: '0 is a good slip, and the last one is damaged' }],
      hints: ['With an index loop, every `remove(i)` moves the rest one place to the left. The next slip is then skipped.', 'Use `iterator.remove()`, or `removeIf` with the rule in one line.', 'The number removed is the size before minus the size after.'],
      expl: '`removeIf` checks every slip exactly once and moves the rest in one go. With an index loop you would have to walk from the back to the front.',
      wrong: [['slips.removeIf(s -> s < 0);', 'for (int i = 0; i < slips.size(); i++) if (slips.get(i) < 0) slips.remove(i);'], ['s < 0', 's <= 0'], ['slips.removeIf(s -> s < 0);', 'slips = slips.stream().filter(s -> s >= 0).toList();']] })),
  ],
  '4c': [
    lab('4C.5', 'top', 'The Best k Prices', 'medium', 'PriorityQueue, heap, top k', 'The ten best sellers out of a million orders: you never need to sort the whole million.', `
Return the \`k\` highest prices, the highest first. \`top(new int[]{9, 1, 4}, 2)\` returns \`[9, 4]\`.

Never keep more than \`k\` prices in the queue. If there are fewer prices than \`k\`, return all of them. Equal prices count separately.`,
    method('static List<Integer> top(int[] prices, int k)', raw`
PriorityQueue<Integer> best = new PriorityQueue<>();
for (int p : prices) {
    best.add(p);
    if (best.size() > k) best.poll();
}
List<Integer> out = new ArrayList<>();
while (!best.isEmpty()) out.add(0, best.poll());
return out;`, {
      tests: [['top(new int[]{9, 1, 4}, 2)', 'the example'], ['top(new int[]{9, 1, 4}, 0)', 'k is 0'], ['top(new int[]{3, 8}, 5)', 'fewer prices than k'], ['top(new int[]{7, 7, 2, 7}, 3)', 'equal prices'], ['top(new int[]{}, 3)', 'no prices'], ['top(new int[]{-5, -1, -9}, 1)', 'below zero']],
      hints: ['A `PriorityQueue` gives the **smallest** first. That is the one that has to go when there are too many.', 'Add each price. If the queue is bigger than `k`, call `poll()`.', 'At the end `poll()` gives small to big. Put each one in front: `out.add(0, ...)`.'],
      expl: 'The queue always holds the best `k` so far, and the weakest of them waits at the front. That is O(n log k) work and memory for `k` numbers.',
      wrong: [['best.size() > k', 'best.size() >= k'], ['new PriorityQueue<>()', 'new PriorityQueue<>(Comparator.reverseOrder())'], ['out.add(0, best.poll())', 'out.add(best.poll())']] })),
  ],
  6: [
    lab('6.1B', 'cold-label', 'Spot the Bug: The Cold Box Says 0', 'medium', 'constructor order, fields, override', 'Frameworks and big class trees are full of this bug: a method runs before its object is finished.', `
The label of a cold box should show its temperature. \`new Cold(4).label()\` should return \`Box at 4\`, but it returns \`Box at 0\`.

Find out **when** each line runs, then repair the classes. A normal \`Box\` still says \`Box at 20\`.`,
    { m: 'String label()', imp: [],
      todo: raw`static class Box {
    private final String text;

    Box() {
        text = "Box at " + degrees();
    }

    int degrees() {
        return 20;
    }

    String label() {
        return text;
    }
}

static class Cold extends Box {
    private int degrees;

    Cold(int degrees) {
        this.degrees = degrees;
    }

    @Override
    int degrees() {
        return degrees;
    }

    void warmUp(int by) {
        degrees += by;
    }
}`,
      sol: raw`static class Box {
    int degrees() {
        return 20;
    }

    String label() {
        return "Box at " + degrees();
    }
}

static class Cold extends Box {
    private int degrees;

    Cold(int degrees) {
        this.degrees = degrees;
    }

    @Override
    int degrees() {
        return degrees;
    }

    void warmUp(int by) {
        degrees += by;
    }
}`,
      tests: [['new Cold(4).label()', 'the example'], ['new Cold(-18).label()', 'a frozen box'], ['new Box().label()', 'a normal box'], ['new Cold(0).label()', 'really 0 degrees'], { setup: 'Cold c = new Cold(2); c.warmUp(3);', call: 'c.label()', d: 'the label follows the temperature' }],
      hints: ['`new Cold(4)` runs the constructor of `Box` first. Which value does the field of `Cold` have at that moment?', 'Do not call `degrees()` in the constructor of `Box`. Build the text later, when somebody asks for it.'],
      expl: 'The parent is built first. Its constructor already calls the `degrees()` of `Cold`, but the field there still has its start value 0. So a constructor should not call methods that a child class can replace.',
      wrong: [['return "Box at " + degrees();', 'return "Box at " + 20;'], ['degrees += by;', 'degrees = by;']] }),
    lab('6.6B', 'swap-rule', 'Swap the Rule, Keep the Ticket', 'medium', 'composition, interface, immutability', 'Holiday price, member price, night price: with inheritance you need a class for each mix. With a rule object you need none.', `
Write the class \`Ticket\` with the constructor \`Ticket(int kg, PriceRule rule)\` and two methods:

- \`price()\` asks the rule for the price of these kilograms
- \`with(PriceRule other)\` returns a **new** ticket with the same weight and the other rule. The old ticket stays as it is

\`new Ticket(3, kg -> kg * 10).price()\` returns \`30\`.`,
    { m: 'static class Ticket', imp: [], ready: raw`interface PriceRule {
    int price(int kg);
}`,
      todo: raw`static class Ticket {
    // Write your code here
}`,
      sol: raw`static class Ticket {
    private final int kg;
    private final PriceRule rule;

    Ticket(int kg, PriceRule rule) {
        this.kg = kg;
        this.rule = rule;
    }

    int price() {
        return rule.price(kg);
    }

    Ticket with(PriceRule other) {
        return new Ticket(kg, other);
    }
}`,
      tests: [['new Ticket(3, kg -> kg * 10).price()', 'the example'], ['new Ticket(3, kg -> kg * 10).with(kg -> 50).price()', 'another rule'], { setup: 'var t = new Ticket(4, kg -> kg * 10); t.with(kg -> 0);', call: 't.price()', d: 'the old ticket stays' }, ['new Ticket(6, kg -> kg < 5 ? 30 : 50).price()', 'a rule with two steps'], ['new Ticket(2, kg -> 1).with(kg -> 2).with(kg -> kg * 7).price()', 'swap twice']],
      hints: ['Two private final fields: the weight and the rule.', '`price()` calculates nothing itself. It calls `rule.price(kg)`.', '`with` returns `new Ticket(kg, other)` and changes no field.'],
      expl: 'The ticket **has** a rule, it **is** not a rule. New prices need only a new lambda. Because `with` makes a new ticket, nobody else is surprised by a changed price.',
      wrong: [['new Ticket(kg, other)', 'this'], ['return rule.price(kg);', 'return rule.price(1) * kg;']] }),
    lab('6.6C', 'seal', 'Seal the Receipt', 'medium', 'record, defensive copy, List.copyOf', 'A receipt that changes after printing is worse than no receipt.', `
Write the record \`Receipt(String id, List<String> lines)\` so that nobody can change it afterwards:

- Later changes of the list that was handed in must not change the receipt
- \`receipt.lines().add(...)\` must fail with an error
- An \`id\` that is \`null\` or blank throws an \`IllegalArgumentException\``,
    { m: 'record Receipt(String id, List<String> lines)',
      todo: raw`record Receipt(String id, List<String> lines) {
    // Write your code here
}`,
      sol: raw`record Receipt(String id, List<String> lines) {
    Receipt {
        if (id == null || id.isBlank()) throw new IllegalArgumentException("id is missing");
        lines = List.copyOf(lines);
    }
}`,
      tests: [{ setup: 'var l = new ArrayList<>(List.of("tea", "bun")); var r = new Receipt("7", l); l.clear();', call: 'r.lines()', d: 'the original list is cleared' }, { call: 'new Receipt("7", new ArrayList<>(List.of("tea"))).lines().add("bun")', throws: true, d: 'nobody can add a line' }, { call: 'new Receipt(" ", List.of())', throws: true, d: 'a blank id' }, { call: 'new Receipt(null, List.of())', throws: true, d: 'no id' }, ['new Receipt("7", List.of("tea")).equals(new Receipt("7", new ArrayList<>(List.of("tea"))))', 'same id and lines are equal'], ['new Receipt("8", List.of()).id()', 'a receipt without lines']],
      hints: ['A record can have a compact constructor: `Receipt { ... }` without round brackets. It runs before the fields are set.', '`lines = List.copyOf(lines);` makes a copy that nobody can change.'],
      expl: '`final` only fixes the arrow to the list, not the list behind it. `List.copyOf` gives the receipt its own, closed list.',
      wrong: [['List.copyOf(lines)', 'new ArrayList<>(lines)'], ['List.copyOf(lines)', 'Collections.unmodifiableList(lines)'], ['id == null || id.isBlank()', 'id == null']] }),
  ],
  7: [
    lab('7.4B', 'shelves', 'From One Shelf to Another', 'hard', 'wildcards, extends, super', 'Library methods such as `Collections.copy` look scary only because of these two words. Write one yourself once.', `
Repair the first line of \`move\` and write the body. The method copies every item that passes the rule from one list to the end of the other, and returns how many it copied.

The first line only accepts \`List<Number>\`. It must also work for:

- whole numbers (\`List<Integer>\`) going to a \`List<Number>\`
- texts going to a \`List<Object>\`
- a rule for any \`Object\`

Use a type \`T\`, \`? extends T\` for the list you read from, and \`? super T\` for the list you write to.`,
    { m: 'static <T> int move(List<? extends T> from, List<? super T> to, Predicate<? super T> rule)', imp: ['java.util.*', 'java.util.function.*'],
      todo: raw`static int move(List<Number> from, List<Number> to, Predicate<Number> rule) {
    // Write your code here
}`,
      sol: raw`static <T> int move(List<? extends T> from, List<? super T> to, Predicate<? super T> rule) {
    int count = 0;
    for (T item : from) {
        if (rule.test(item)) {
            to.add(item);
            count++;
        }
    }
    return count;
}`,
      tests: [{ setup: 'List<Integer> a = List.of(3, 7, 9); List<Number> b = new ArrayList<>(List.of(1.5));', call: 'move(a, b, n -> n > 5) + " " + b', d: 'whole numbers to a list of numbers' }, { setup: 'List<Object> all = new ArrayList<>();', call: 'move(List.of("tea", "bun"), all, s -> s.startsWith("t")) + " " + all', d: 'texts to a list of objects' }, { setup: 'Predicate<Object> any = x -> true; List<Number> c = new ArrayList<>();', call: 'move(List.of(1, 2), c, any) + " " + c', d: 'a rule for any object' }, { setup: 'List<String> none = new ArrayList<>();', call: 'move(new ArrayList<String>(), none, s -> true) + " " + none', d: 'an empty shelf' }, { setup: 'List<Integer> from = new ArrayList<>(List.of(4, 5)); List<Integer> to = new ArrayList<>();', call: 'move(from, to, n -> n == 5) + " " + from + " " + to', d: 'the first list keeps its items' }],
      hints: ['`static <T> int move(...)`: the `<T>` in front of the result type invents the type for this method.', 'You only **read** from the first list: `List<? extends T>`. You only **write** to the second one: `List<? super T>`.', 'The rule receives an item: `Predicate<? super T>`.'],
      expl: 'Producer extends, consumer super. A list that hands out items may be more special than `T`, a list that takes items may be more general.',
      wrong: [['rule.test(item)', 'true'], ['to.add(item)', 'to.add(0, item)']] }),
  ],
  8: [
    lab('8.5B', 'both-errors', 'Two Things Go Wrong', 'medium', 'try-with-resources, suppressed exceptions', 'When reading and closing both fail, a bad `finally` shows you the wrong error, and you repair the wrong thing.', `
\`Handle\` is ready. It writes nothing, but it can fail when you read it or when it closes.

Open \`new Handle("in", fails)\` and \`new Handle("out", fails)\` in **one** try-with-resources, then call \`read()\` on the first one. Return:

- \`ok\` if nothing fails
- otherwise the message of the first error, and for every suppressed error \`, also \` with its message

\`copy("read out")\` returns \`read in, also close out\`.`,
    method('static String copy(String fails)', raw`
try (Handle in = new Handle("in", fails); Handle out = new Handle("out", fails)) {
    in.read();
    return "ok";
} catch (IllegalStateException e) {
    String text = e.getMessage();
    for (Throwable t : e.getSuppressed()) text += ", also " + t.getMessage();
    return text;
}`, {
      imp: [], ready: raw`record Handle(String name, String fails) implements AutoCloseable {
    void read() {
        if (fails.contains("read")) throw new IllegalStateException("read " + name);
    }

    @Override
    public void close() {
        if (fails.contains(name)) throw new IllegalStateException("close " + name);
    }
}`,
      tests: [['copy("read out")', 'the example'], ['copy("")', 'nothing fails'], ['copy("read")', 'only the reading'], ['copy("in")', 'only closing the first one'], ['copy("read in out")', 'everything fails'], ['copy("in out")', 'both fail while closing']],
      hints: ['`try (Handle in = ...; Handle out = ...) { ... }` closes both by itself, the last one first.', 'In the `catch`, `e` is the first error. `e.getSuppressed()` holds the errors from closing.'],
      expl: 'Java keeps the first error as the main one and hangs the errors from closing on it. The handles close in the opposite order, so `out` comes before `in`.',
      wrong: [['for (Throwable t : e.getSuppressed()) text += ", also " + t.getMessage();', ''], ['Handle in = new Handle("in", fails); Handle out = new Handle("out", fails)', 'Handle out = new Handle("out", fails); Handle in = new Handle("in", fails)']] })),
  ],
  '9b': [
    lab('9B.2', 'label-id', 'A Label Is Not a Number', 'easy', 'regular expressions, validation, text', 'Phone numbers, pin codes and parcel labels look like numbers. Whoever saves them as numbers loses the zeros at the front.', `
A valid label has exactly two capital letters A to Z, a \`-\` and four digits 0 to 9, for example \`TN-0007\`.

Return the state and the digits: \`read("TN-0007")\` returns \`TN 0007\`. The zeros stay. Everything else, also \`null\`, returns \`rejected\`.`,
    method('static String read(String label)', raw`
if (label == null) return "rejected";
Matcher m = Pattern.compile("([A-Z]{2})-([0-9]{4})").matcher(label);
return m.matches() ? m.group(1) + " " + m.group(2) : "rejected";`, {
      imp: ['java.util.regex.*'],
      tests: [['read("TN-0007")', 'the example'], ['read("TN-7")', 'too few digits'], ['read("tn-0007")', 'small letters'], ['read("TN-00071")', 'one digit too many'], ['read(" TN-0007")', 'a space in front'], ['read(null)', 'no label'], ['read("KL-9000")', 'another state']],
      hints: ['Two groups in round brackets: `([A-Z]{2})-([0-9]{4})`.', '`matches()` checks the whole text. `find()` would also be happy with a part of it.'],
      expl: '`matches()` wants the whole text to fit. The groups give you the two parts as text, so `0007` stays `0007`.',
      wrong: [['m.matches()', 'm.find()'], ['m.group(2) :', 'Integer.parseInt(m.group(2)) :'], ['{4}', '+']] })),
    lab('9B.3', 'fit-bytes', 'Bytes Are Not Letters', 'medium', 'UTF-8, bytes, code points', 'Databases and SMS count bytes. Whoever cuts Tamil text at a byte gets broken letters.', `
A label printer has room for \`max\` **bytes** of UTF-8. Return the longest beginning of the text that fits.

Never cut a character in half: a code point goes in completely or not at all.

An English letter needs 1 byte, a Tamil letter 3, the truck 🚚 4. \`fit("a🚚b", 5)\` returns \`a🚚\`, \`fit("a🚚b", 4)\` returns \`a\`.`,
    method('static String fit(String text, int max)', raw`
String out = "";
int used = 0;
for (int i = 0; i < text.length(); ) {
    String one = new String(Character.toChars(text.codePointAt(i)));
    used += one.getBytes(StandardCharsets.UTF_8).length;
    if (used > max) break;
    out += one;
    i += one.length();
}
return out;`, {
      imp: ['java.nio.charset.StandardCharsets'],
      tests: [['fit("a🚚b", 5)', 'the truck just fits'], ['fit("a🚚b", 4)', 'half a truck does not count'], ['fit("tea", 2)', 'English letters'], ['fit("தமிழ்", 7)', 'two Tamil letters need 6 bytes'], ['fit("tea", 10)', 'plenty of room'], ['fit("", 3)', 'an empty text'], ['fit("🚚", 0)', 'no room at all'], ['fit("🚚ab", 2)', 'stop at the first one that does not fit']],
      hints: ['`text.codePointAt(i)` gives the whole character, even if it needs two `char`.', 'Turn it back into text with `new String(Character.toChars(codePoint))` and ask `getBytes(UTF_8).length`.', 'The next position is `i += one.length()`, because the truck uses two `char`.'],
      expl: 'A `String` counts `char` units, a file counts bytes. Only the encoding knows how many bytes a character needs. (Some Tamil letters consist of several code points. This printer may cut between them.)',
      wrong: [['used += one.getBytes(StandardCharsets.UTF_8).length', 'used += one.length()'], ['if (used > max) break;', 'if (used >= max) break;'], ['if (used > max) break;\n    out += one;', 'if (used <= max) out += one;\n    else used -= one.getBytes(StandardCharsets.UTF_8).length;']] })),
  ],
  '9c': [
    lab('9C.1', 'required', 'One Rule for Every Form', 'easy', 'validation, metadata, Map', 'Spring and Hibernate check `@NotBlank` exactly like this: a list of rules, and one loop that knows no form by name.', `
The annotation reader of the lab has already found the names of all required fields. Now check a form: return the names that are missing, \`null\` or blank, in the order of \`required\`.

\`errors({city: "Salem", name: " "}, [name, city, phone])\` returns \`[name, phone]\`.`,
    method('static List<String> errors(Map<String, String> form, List<String> required)', raw`
List<String> out = new ArrayList<>();
for (String field : required) {
    String value = form.get(field);
    if (value == null || value.isBlank()) out.add(field);
}
return out;`, {
      tests: [['errors(Map.of("city", "Salem", "name", " "), List.of("name", "city", "phone"))', 'the example'], ['errors(Map.of("city", "Salem"), List.of("city"))', 'all fine'], ['errors(Map.of(), List.of("b", "a"))', 'an empty form keeps the order of the rules'], ['errors(Map.of("note", ""), List.of())', 'nothing is required'], { setup: 'Map<String, String> f = new HashMap<>(); f.put("city", null);', call: 'errors(f, List.of("city"))', d: 'the field is there, but null' }],
      hints: ['Walk through `required`, not through the form. Otherwise you never notice a field that is missing completely.', '`form.get(field)` returns `null` for a missing field and for a `null` value. One check covers both.'],
      expl: 'The loop knows only the rules. A new form needs no new code, and that is the whole idea behind annotations.',
      wrong: [['value == null || value.isBlank()', 'value == null'], ['value.isBlank()', 'value.equals("")'], ['value == null || value.isBlank()', 'form.containsKey(field) && value.isBlank()']] })),
    lab('9C.2', 'plugin', 'The Plug-in Shelf', 'medium', 'interface, plug-ins, records', 'Payment methods, printers, databases: big programs find a part by its contract and never by its class name.', `
\`found\` holds all printers that were found at the start. Print the label with the printer whose \`name()\` is \`wanted\`.

If two printers have the same name, the first one wins. Without a match return \`no printer named <wanted>, found <names>\`, with the names in the order of the list.`,
    method('static String print(List<Printer> found, String wanted, String id)', raw`
for (Printer p : found) {
    if (p.name().equals(wanted)) return p.label(id);
}
return "no printer named " + wanted + ", found " + found.stream().map(Printer::name).toList();`, {
      ready: raw`interface Printer {
    String name();
    String label(String id);
}

record Plain(String name) implements Printer {
    public String label(String id) { return id; }
}

record Framed(String name) implements Printer {
    public String label(String id) { return "[" + id + "]"; }
}`,
      tests: [['print(List.of(new Plain("ink"), new Framed("laser")), "laser", "007")', 'the second printer'], ['print(List.of(new Plain("ink"), new Framed("laser")), "ink", "007")', 'the first printer'], ['print(List.of(new Plain("ink")), "3d", "007")', 'nobody has this name'], ['print(List.of(), "ink", "007")', 'no printer at all'], ['print(List.of(new Plain("ink"), new Framed("ink")), "ink", "8")', 'the first one wins'], ['print(List.of(new Framed("inkjet"), new Plain("ink")), "ink", "8")', 'the whole name must fit'], ['print(List.of(new Plain("ink"), new Framed("laser")), "x", "8")', 'all names in the message']],
      hints: ['Your method only uses `Printer`. It must not mention `Plain` or `Framed`.', 'Return inside the loop as soon as the name fits.', 'A good error message says what was wanted **and** what was there.'],
      expl: 'The method depends only on the contract. A new printer needs no change here. `ServiceLoader` does the finding for you.',
      wrong: [['return p.label(id)', 'return "[" + id + "]"'], [', found " + found.stream().map(Printer::name).toList()', '"'], ['p.name().equals(wanted)', 'p.name().contains(wanted)']] })),
  ],
  '10b': [
    lab('10B.2', 'enough', 'Only If Enough Is Left', 'medium', 'transactions, conditional update, validation', 'This is the line that decides whether a shop sells the last ticket once or twice.', `
Work through the orders one after the other, like \`UPDATE ... WHERE available >= ?\` does:

- An order of 0 or less is **invalid**
- An order that is bigger than the stock is **refused**. Nothing of it is taken
- Otherwise take it from the stock

\`sell(5, new int[]{3, 3, 2, 0})\` returns \`left 0, sold 2, refused 1, invalid 1\`.`,
    method('static String sell(int available, int[] orders)', raw`
int sold = 0, refused = 0, invalid = 0;
for (int wanted : orders) {
    if (wanted <= 0) {
        invalid++;
    } else if (available >= wanted) {
        available -= wanted;
        sold++;
    } else {
        refused++;
    }
}
return "left " + available + ", sold " + sold + ", refused " + refused + ", invalid " + invalid;`, {
      imp: [],
      tests: [['sell(5, new int[]{3, 3, 2, 0})', 'the example'], ['sell(1, new int[]{1, 1})', 'two buyers, one box'], ['sell(5, new int[]{-2, 5})', 'a minus order must not fill the shelf'], ['sell(0, new int[]{1})', 'an empty shelf'], ['sell(4, new int[]{})', 'no orders'], ['sell(4, new int[]{9, 4})', 'a refused order takes nothing']],
      hints: ['Check the order itself first. An order of -2 would otherwise **add** two boxes.', '`>=`, not `>`: the last box may be sold.'],
      expl: 'Check and take belong together. In the database one `UPDATE` with a condition does both, and the number of changed rows tells you who got the box.',
      wrong: [['available >= wanted', 'available > wanted'], ['wanted <= 0', 'wanted == 0'], ['refused++', 'refused++;\n        available = 0']] })),
    lab('10B.3', 'anomaly', 'Dirty, Changed or Phantom?', 'medium', 'isolation levels, SQL', 'This question comes in almost every backend interview. After this exercise you can answer it with an example.', `
Session A reads twice. In between, session B does something. Name what A noticed:

- B did **not** commit, and A sees another value or another number of rows: \`dirty read\`
- B committed, and A finds another **number of rows**: \`phantom\`
- B committed, the number of rows is the same, but the **value** is another one: \`non-repeatable read\`
- A sees no difference: \`nothing\``,
    method('static String seen(boolean committed, int rows1, int rows2, int value1, int value2)', raw`
if (rows1 == rows2 && value1 == value2) return "nothing";
if (!committed) return "dirty read";
return rows1 != rows2 ? "phantom" : "non-repeatable read";`, {
      imp: [],
      tests: [['seen(true, 3, 3, 10, 12)', 'the value changed'], ['seen(true, 3, 4, 10, 10)', 'one row more'], ['seen(false, 3, 3, 10, 12)', 'B has not committed'], ['seen(false, 3, 3, 10, 10)', 'B has not committed, and A sees nothing of it'], ['seen(true, 1, 1, 5, 5)', 'no difference'], ['seen(false, 1, 2, 5, 5)', 'a row that is not committed'], ['seen(true, 4, 3, 10, 9)', 'a row is gone']],
      hints: ['First ask: is there any difference at all?', 'Then ask: was it committed? Only after that the kind of difference matters.'],
      expl: 'Dirty means: not committed yet, it may still disappear. Non-repeatable: the same row has a new value. Phantom: the same question finds other rows.',
      wrong: [['if (rows1 == rows2 && value1 == value2) return "nothing";\n', ''], ['rows1 != rows2', 'rows1 < rows2'], ['if (!committed) return "dirty read";\n', '']] })),
  ],
  11: [
    lab('11.5C', 'property', 'A Test Nobody Can Fool', 'hard', 'property test, IntBinaryOperator, test quality', 'A test that stays green for wrong code is worse than no test, because you trust it.', `
\`shop\` is somebody's code: it gets the stock and the wanted number, and returns the new stock. Right code takes everything or nothing.

Return \`true\` only if these rules hold for **every** stock from 0 to 20 and every wanted number from 0 to 25:

- The new stock is never below 0
- If enough is there, exactly the wanted number is gone
- If not enough is there, nothing is gone`,
    method('static boolean holds(IntBinaryOperator shop)', raw`
for (int stock = 0; stock <= 20; stock++) {
    for (int wanted = 0; wanted <= 25; wanted++) {
        int after = shop.applyAsInt(stock, wanted);
        int gone = stock - after;
        if (after < 0) return false;
        if (gone != (wanted <= stock ? wanted : 0)) return false;
    }
}
return true;`, {
      imp: ['java.util.function.IntBinaryOperator'],
      tests: [['holds((stock, wanted) -> stock < wanted ? stock : stock - wanted)', 'right code'], ['holds((stock, wanted) -> stock)', 'code that never sells anything'], ['holds((stock, wanted) -> stock - wanted)', 'code that sells more than it has'], ['holds((stock, wanted) -> stock <= wanted ? stock : stock - wanted)', 'code that never sells the last box'], ['holds((stock, wanted) -> Math.max(0, stock - wanted))', 'code that sells a part of the order'], ['holds((stock, wanted) -> stock == 20 && wanted == 20 ? 1 : stock < wanted ? stock : stock - wanted)', 'wrong for one single case']],
      hints: ['Two loops, one inside the other. Stop with `return false` at the first broken rule.', 'Calculate `gone = stock - after`. That is the number that left the shelf.', 'Only after **all** cases you may return `true`.'],
      expl: 'Each rule catches another mistake. "Never below 0" alone is happy with a shop that sells nothing. The rule about the missing boxes is the strong one.',
      wrong: [['if (gone != (wanted <= stock ? wanted : 0)) return false;', ''], ['wanted <= stock ? wanted : 0', 'gone == 0 ? 0 : wanted'], ['stock <= 20', 'stock < 20']] })),
    lab('11.5D', 'festival', 'Festival Price Without Touching Checkout', 'medium', 'refactoring, open/closed, lambdas', 'Every new `if` inside checkout can break yesterday\'s prices. A new rule beside it cannot.', `
Write two methods:

- \`checkout(int kg, FeeRule rule)\` throws an \`IllegalArgumentException\` for a weight below 0. Otherwise it returns the fee of the rule
- \`festival(FeeRule normal, int percent)\` returns a **new rule**: the normal fee minus so many percent, in whole rupees (cut the rest)

\`checkout(4, festival(kg -> kg < 5 ? 30 : 50, 10))\` returns \`27\`.`,
    { m: 'static int checkout(int kg, FeeRule rule)', imp: [], ready: raw`interface FeeRule {
    int fee(int kg);
}`,
      todo: raw`static int checkout(int kg, FeeRule rule) {
    // Write your code here
}

static FeeRule festival(FeeRule normal, int percent) {
    // Write your code here
}`,
      sol: raw`static int checkout(int kg, FeeRule rule) {
    if (kg < 0) throw new IllegalArgumentException("weight below 0");
    return rule.fee(kg);
}

static FeeRule festival(FeeRule normal, int percent) {
    return kg -> normal.fee(kg) * (100 - percent) / 100;
}`,
      tests: [['checkout(4, festival(kg -> kg < 5 ? 30 : 50, 10))', 'the example'], ['checkout(5, kg -> kg < 5 ? 30 : 50)', 'the old rule works as before'], { call: 'checkout(-1, kg -> 30)', throws: true, d: 'a weight below 0' }, { call: 'checkout(-1, festival(kg -> 30, 50))', throws: true, d: 'below 0 with a festival rule too' }, ['checkout(0, kg -> 30)', '0 kg is allowed'], ['checkout(9, festival(festival(kg -> 100, 10), 10))', 'a festival on top of a festival'], ['checkout(5, festival(kg -> kg < 5 ? 30 : 33, 10))', 'cut to whole rupees']],
      hints: ['`festival` returns a lambda: `return kg -> ...;`. Inside it, ask `normal.fee(kg)`.', 'Multiply first, divide last. `percent / 100` would be 0 with whole numbers.'],
      expl: 'Checkout was written once and did not change for the festival. The new rule wraps the old one. This pattern has a name: decorator.',
      wrong: [['* (100 - percent) / 100', '* (1 - percent / 100)'], ['kg < 0', 'kg <= 0'], ['normal.fee(kg) * (100 - percent) / 100', 'normal.fee(1) * (100 - percent) / 100']] }),
  ],
  '11b': [
    lab('11B.1', 'be-jvm', 'Be the JVM', 'hard', 'bytecode, operand stack, local variables', 'After this you can read `javap -c`, and the word "stack machine" is no longer a mystery.', `
Run a small piece of bytecode by hand. \`locals\` are the numbered slots of the method. The instructions are separated by \`; \`:

- \`iload 1\` puts the value of slot 1 on the stack
- \`bipush 5\` puts the number 5 on the stack
- \`istore 0\` takes the top value and saves it in slot 0
- \`iadd\`, \`isub\`, \`imul\` take **two** values and put the result back
- \`ireturn\` takes the top value and returns it. Everything after it is ignored

\`run("iload 0; iload 1; iadd; ireturn", 30, 5)\` returns \`35\`. For \`isub\`, the value that was put on **first** stands on the left.`,
    method('static int run(String code, int... locals)', raw`
Deque<Integer> stack = new ArrayDeque<>();
for (String line : code.split("; ")) {
    String[] w = line.split(" ");
    switch (w[0]) {
        case "iload" -> stack.push(locals[Integer.parseInt(w[1])]);
        case "bipush" -> stack.push(Integer.parseInt(w[1]));
        case "istore" -> locals[Integer.parseInt(w[1])] = stack.pop();
        case "ireturn" -> { return stack.pop(); }
        default -> {
            int right = stack.pop();
            int left = stack.pop();
            stack.push(w[0].equals("iadd") ? left + right : w[0].equals("isub") ? left - right : left * right);
        }
    }
}
throw new IllegalStateException("no ireturn");`, {
      tests: [['run("iload 0; iload 1; iadd; ireturn", 30, 5)', 'the bill of Lab 1.0'], ['run("iload 0; iload 1; isub; ireturn", 30, 5)', 'left minus right'], ['run("bipush 2; bipush 3; bipush 4; imul; iadd; ireturn")', '2 + 3 * 4'], ['run("iload 0; bipush 1; iadd; istore 0; iload 0; iload 0; imul; ireturn", 4)', 'save it in a slot, then use it twice'], ['run("bipush 7; ireturn; bipush 9; ireturn")', 'nothing after ireturn counts'], ['run("bipush 9; bipush -4; isub; ireturn")', 'a number below 0']],
      hints: ['An `ArrayDeque<Integer>` with `push` and `pop` is your stack.', 'The first `pop` gives the **right** number, the second one the left number.', 'Split each instruction at the space: the first word is the command, the second one its number.'],
      expl: 'The JVM has no names and no brackets. `2 + 3 * 4` becomes an order of small steps, and the stack holds the values in between. `javac` finds this order, the JVM only follows it.',
      wrong: [['left - right', 'right - left'], ['case "ireturn" -> { return stack.pop(); }', 'case "ireturn" -> { }'], [' = stack.pop();\n        case "ireturn"', ' = stack.peek() + 1;\n        case "ireturn"']] })),
    lab('11B.2', 'arrows', 'Two Arrows, One Box', 'medium', 'heap, references, aliasing', 'Half of all "who changed my list?" bugs are two names for one object.', `
Play the memory. Three commands exist:

- \`new a 5\`: make a new box with 5 in it, and let \`a\` point to it
- \`copy b a\`: let \`b\` point to **the same** box as \`a\`
- \`write b 7\`: put 7 into the box that \`b\` points to

Return what each name shows at the end, sorted by name: \`memory("new a 5", "copy b a", "write b 7")\` returns \`a=7 b=7\`.`,
    method('static String memory(String... commands)', raw`
Map<String, int[]> names = new TreeMap<>();
for (String c : commands) {
    String[] w = c.split(" ");
    switch (w[0]) {
        case "new" -> names.put(w[1], new int[]{Integer.parseInt(w[2])});
        case "copy" -> names.put(w[1], names.get(w[2]));
        case "write" -> names.get(w[1])[0] = Integer.parseInt(w[2]);
    }
}
List<String> out = new ArrayList<>();
names.forEach((name, box) -> out.add(name + "=" + box[0]));
return String.join(" ", out);`, {
      tests: [['memory("new a 5", "copy b a", "write b 7")', 'the example'], ['memory("new a 5", "copy b a", "new b 7")', 'a new box does not change the old one'], ['memory("new a 1", "copy b a", "copy c b", "write a 9")', 'three names, one box'], ['memory("new a 5", "new b 5", "write a 6")', 'the same number, but two boxes'], ['memory("new a 1", "copy b a", "new a 2", "write b 3")', 'a moves away, then b writes'], ['memory("new z 4", "new m 2")', 'sorted by name']],
      hints: ['A box must be something you can share and change. A list or an `int[]` with one place works, a plain number does not.', '`copy` puts **the same** array into the map again. Do not make a new one.', 'A `TreeMap` keeps the names sorted.'],
      expl: 'Names live in the frame, boxes live on the heap. `b = a` copies the arrow, never the box. Only `new` makes a second box.',
      wrong: [['names.put(w[1], names.get(w[2]))', 'names.put(w[1], names.get(w[2]).clone())'], ['names.put(w[1], new int[]{Integer.parseInt(w[2])});', '{ if (names.containsKey(w[1])) names.get(w[1])[0] = Integer.parseInt(w[2]); else names.put(w[1], new int[]{Integer.parseInt(w[2])}); }']] })),
    lab('11B.3', 'collector', 'What Can the Collector Take?', 'hard', 'garbage collection, GC roots, graph search', 'Then you also know what a memory leak in Java is: an arrow that somebody forgot.', `
\`refs\` says which object points to which others. \`roots\` are the starting points: running methods and static fields.

An object is garbage if you can **not** reach it from any root by following the arrows. Return the garbage as a sorted set.

Two objects that only point to each other are garbage too.`,
    method('static Set<String> garbage(List<String> roots, Map<String, List<String>> refs)', raw`
Set<String> alive = new HashSet<>();
Deque<String> todo = new ArrayDeque<>(roots);
while (!todo.isEmpty()) {
    String next = todo.pop();
    if (alive.add(next)) todo.addAll(refs.getOrDefault(next, List.of()));
}
Set<String> out = new TreeSet<>(refs.keySet());
out.removeAll(alive);
return out;`, {
      tests: [['garbage(List.of("main"), Map.of("main", List.of("shop"), "shop", List.of(), "old", List.of()))', 'nobody points to old'], ['garbage(List.of("main"), Map.of("main", List.of(), "a", List.of("b"), "b", List.of("a")))', 'two that only know each other'], ['garbage(List.of("main"), Map.of("main", List.of("a"), "a", List.of("b"), "b", List.of("a")))', 'a circle that is still in use'], ['garbage(List.of("main", "cache"), Map.of("main", List.of(), "cache", List.of("slip"), "slip", List.of()))', 'a static cache keeps its slip alive'], ['garbage(List.of(), Map.of("b", List.of("a"), "a", List.of()))', 'no roots at all'], ['garbage(List.of("main"), Map.of("main", List.of("a"), "a", List.of("b"), "b", List.of("c"), "c", List.of()))', 'a long chain is alive to the end']],
      hints: ['Turn it around: find everything that is **alive**. The rest is garbage.', 'Start with the roots in a queue. Take one out, mark it, and put everything it points to into the queue.', '`alive.add(x)` returns `false` if x was there already. Skip it then, otherwise a circle never ends.'],
      expl: 'That is the mark phase of a real collector. It does not count arrows, it walks from the roots. That is why circles are no problem, and why one forgotten static list is.',
      wrong: [['if (alive.add(next)) todo.addAll(refs.getOrDefault(next, List.of()));', 'if (alive.add(next) && roots.contains(next)) todo.addAll(refs.getOrDefault(next, List.of()));'], ['out.removeAll(alive);', 'for (List<String> to : refs.values()) out.removeAll(to);\nout.removeAll(roots);']] })),
    lab('11B.3B', 'gc-log', 'Leak or Just Busy?', 'medium', 'profiling, GC log, live set', 'A full heap **before** a collection is normal. The number **after** it tells you the truth.', `
\`before\` and \`after\` hold the used memory in MB, before and after each garbage collection. Return a first verdict:

- fewer than 3 collections: \`not enough data\`
- \`after\` is higher than the last time, **every** time: \`something is kept\`
- otherwise: \`normal, <n> MB freed\` with everything freed together`,
    method('static String verdict(int[] before, int[] after)', raw`
if (after.length < 3) return "not enough data";
boolean rising = true;
int freed = 0;
for (int i = 0; i < after.length; i++) {
    freed += before[i] - after[i];
    if (i > 0 && after[i] <= after[i - 1]) rising = false;
}
return rising ? "something is kept" : "normal, " + freed + " MB freed";`, {
      imp: [],
      tests: [['verdict(new int[]{90, 90, 90}, new int[]{20, 21, 20})', 'the live memory stays the same'], ['verdict(new int[]{90, 90, 90, 90}, new int[]{20, 35, 50, 65})', 'it grows each time'], ['verdict(new int[]{90, 90}, new int[]{20, 50})', 'only two collections'], ['verdict(new int[]{60, 70, 80}, new int[]{30, 30, 30})', 'before grows, after does not'], ['verdict(new int[]{90, 90, 90}, new int[]{20, 20, 40})', 'one jump is no trend'], ['verdict(new int[]{90, 90, 90}, new int[]{60, 40, 20})', 'it falls']],
      hints: ['Compare each value of `after` with the one before it. Start at `i = 1`.', 'One time without growth is enough to say: not rising.'],
      expl: 'What is left after a collection is what somebody still points to. If this number keeps growing under the same load, look for the list, the cache or the listener that never lets go.',
      wrong: [['after[i] <= after[i - 1]', 'after[i] < after[i - 1]'], ['after[i] <= after[i - 1]', 'before[i] <= before[i - 1]'], ['after.length < 3', 'after.length < 2']] })),
  ],
  '12b': [
    lab('12B.1', 'startup', 'Start the Beans in Order', 'hard', 'dependency injection, graph, startup order', 'When Spring says "required a bean that could not be found", you know after this exercise what it was doing.', `
\`needs\` holds each bean with the beans its constructor wants. Build them like Spring does and return the order:

- A bean can start when everything it needs has started
- If several can start, take the first one in the alphabet
- If a needed bean does not exist at all, return \`missing <name>\` (the first one in the alphabet)
- If the rest waits for each other, return \`cycle\`

\`start({Desk: [Bookings], Bookings: [Db], Db: []})\` returns \`Db, Bookings, Desk\`.`,
    method('static String start(Map<String, List<String>> needs)', raw`
Set<String> missing = new TreeSet<>();
needs.values().forEach(missing::addAll);
missing.removeAll(needs.keySet());
if (!missing.isEmpty()) return "missing " + missing.iterator().next();
Map<String, List<String>> waiting = new TreeMap<>(needs);
List<String> started = new ArrayList<>();
while (!waiting.isEmpty()) {
    String next = null;
    for (String bean : waiting.keySet()) {
        if (started.containsAll(waiting.get(bean))) {
            next = bean;
            break;
        }
    }
    if (next == null) return "cycle";
    started.add(next);
    waiting.remove(next);
}
return String.join(", ", started);`, {
      tests: [['start(Map.of("Desk", List.of("Bookings"), "Bookings", List.of("Db"), "Db", List.of()))', 'the example'], ['start(Map.of("Desk", List.of("Mail")))', 'a bean without @Service'], ['start(Map.of("A", List.of("B"), "B", List.of("A"), "C", List.of()))', 'two wait for each other'], ['start(Map.of("C", List.of(), "B", List.of(), "A", List.of("C")))', 'the alphabet decides, but only among those that can start'], ['start(Map.of())', 'no beans'], ['start(Map.of("A", List.of("Z", "Y")))', 'two are missing'], ['start(Map.of("A", List.of("A")))', 'a bean that needs itself']],
      hints: ['Look for missing names first: all needed names minus all names that exist.', 'Repeat: find the first waiting bean whose needs have all started. Start it and take it off the list.', 'If a round finds nobody and some are still waiting, they wait for each other.'],
      expl: 'This is a topological sort. Spring builds the same graph from your constructors. A missing `@Service` gives a missing name, and two services that need each other give a cycle.',
      wrong: [['if (next == null) return "cycle";', 'if (next == null) break;'], ['new TreeMap<>(needs)', 'new TreeMap<String, List<String>>(Comparator.reverseOrder());\nwaiting.putAll(needs)'], ['return "missing " + missing.iterator().next()', 'return "missing " + missing']] })),
    lab('12B.3', 'mini-proxy', 'Build Your Own @Transactional', 'hard', 'transactions, proxy, checked and unchecked exceptions', 'A checked exception commits by default. Many teams learn that from a wrong bill in production.', `
Write what the Spring proxy does around your method. \`rows\` is the database. Run the work on it and return:

- the work ends normally: \`commit\`
- an unchecked error (\`RuntimeException\`) flies out: put \`rows\` back exactly as they were and return \`rollback\`
- a checked exception flies out: the changes **stay** (that is the default of Spring), return \`commit with error\``,
    method('static String inTransaction(List<String> rows, Work work)', raw`
List<String> before = new ArrayList<>(rows);
try {
    work.run(rows);
    return "commit";
} catch (RuntimeException e) {
    rows.clear();
    rows.addAll(before);
    return "rollback";
} catch (Exception e) {
    return "commit with error";
}`, {
      ready: raw`interface Work {
    void run(List<String> rows) throws Exception;
}`,
      tests: [{ setup: 'var a = new ArrayList<>(List.of("stock 1"));', call: 'inTransaction(a, r -> r.add("receipt")) + " " + a', d: 'all went well' }, { setup: 'var b = new ArrayList<>(List.of("stock 1"));', call: 'inTransaction(b, r -> { r.add("receipt"); throw new IllegalStateException("sold out"); }) + " " + b', d: 'an unchecked error' }, { setup: 'var c = new ArrayList<>(List.of("stock 1"));', call: 'inTransaction(c, r -> { r.add("receipt"); throw new Exception("mail"); }) + " " + c', d: 'a checked exception' }, { setup: 'var d = new ArrayList<>(List.of("stock 1"));', call: 'inTransaction(d, r -> { r.clear(); throw new IllegalStateException(); }) + " " + d', d: 'the work deleted a row' }, { setup: 'var e = new ArrayList<>(List.of("stock 1"));', call: 'inTransaction(e, r -> { try { r.add("half"); throw new IllegalStateException(); } catch (IllegalStateException x) { } }) + " " + e', d: 'the work swallows its own error' }],
      hints: ['Copy the rows **before** the work starts.', 'Two `catch` blocks: `RuntimeException` first, then `Exception`. The other way round does not compile.', 'To put the rows back, `clear()` the same list and add the copy. `rows = before` changes only your own name.'],
      expl: 'The proxy only sees what flies **out** of the method. An error that you catch inside looks like success, and it commits. With `rollbackFor` you can change the rule for checked exceptions.',
      wrong: [['rows.clear();\n    rows.addAll(before);', 'rows = before;'], ['new ArrayList<>(rows)', 'rows'], ['return "commit with error";', 'rows.clear();\n    rows.addAll(before);\n    return "commit with error";']] })),
  ],
  '13c': [
    lab('13C.1', 'life', 'The Life of a Worker', 'medium', 'thread states, thread dump', 'A thread dump is only a list of these six words. If you know them, you can read it.', `
A thread starts in the state \`NEW\`. Follow the events and return the state at the end:

- \`start\` → \`RUNNABLE\` (allowed only once, from \`NEW\`)
- \`await\` → \`WAITING\`, \`sleep\` → \`TIMED_WAITING\`, \`lock busy\` → \`BLOCKED\`
- \`go\` → \`RUNNABLE\` again
- \`end\` → \`TERMINATED\`

A second \`start\`, also after the end, returns \`already started\`.`,
    method('static String state(String... events)', raw`
String now = "NEW";
for (String e : events) {
    if (e.equals("start") && !now.equals("NEW")) return "already started";
    now = switch (e) {
        case "await" -> "WAITING";
        case "sleep" -> "TIMED_WAITING";
        case "lock busy" -> "BLOCKED";
        case "end" -> "TERMINATED";
        default -> "RUNNABLE";
    };
}
return now;`, {
      imp: [],
      tests: [['state()', 'nothing happened yet'], ['state("start")', 'it may run'], ['state("start", "await")', 'waits for a colleague'], ['state("start", "sleep", "go", "lock busy")', 'somebody else holds the lock'], ['state("start", "end")', 'done'], ['state("start", "end", "start")', 'a finished thread never starts again'], ['state("start", "start")', 'twice in a row'], ['state("start", "sleep")', 'a short nap']],
      hints: ['Keep the state in a variable and change it for each event.', 'Check `start` before you change the state: it is only fine while the state is `NEW`.'],
      expl: '`BLOCKED` waits for a lock, `WAITING` waits for another thread, `TIMED_WAITING` waits at most a certain time. A real thread throws an `IllegalThreadStateException` when you start it twice.',
      wrong: [['!now.equals("NEW")', 'now.equals("TERMINATED")'], ['case "sleep" -> "TIMED_WAITING"', 'case "sleep" -> "WAITING"']] })),
    lab('13C.2', 'half-ticket', 'The Half-Finished Ticket', 'medium', 'visibility, volatile, publication', 'First write the data, then raise the flag. One swapped line, and the kitchen cooks order 0.', `
A sender does its steps in the given order: \`payload\` writes the number 42, \`ready\` raises the flag. Any other step changes nothing here.

A reader looks once before the first step and once after **each** step. It sees \`-1\` while the flag is down, otherwise the payload (0 if it was not written yet).

Return all looks, with \`, \` between them:

- \`looks("payload", "ready")\` returns \`-1, -1, 42\`
- \`looks("ready", "payload")\` returns \`-1, 0, 42\`: the reader took a half-finished ticket`,
    method('static String looks(String... steps)', raw`
int payload = 0;
boolean ready = false;
String out = "-1";
for (String step : steps) {
    if (step.equals("payload")) payload = 42;
    if (step.equals("ready")) ready = true;
    out += ", " + (ready ? payload : -1);
}
return out;`, {
      imp: [],
      tests: [['looks("payload", "ready")', 'data first, then the flag'], ['looks("ready", "payload")', 'the flag too early'], ['looks()', 'the sender has not begun'], ['looks("payload")', 'the flag was forgotten'], ['looks("payload", "log", "ready")', 'a step in between'], ['looks("ready", "log", "payload")', 'half finished for two looks']],
      hints: ['Two variables: the payload starts at 0, the flag at `false`.', 'After each step add one look: `ready ? payload : -1`.'],
      expl: 'With `volatile` on the flag, a reader that sees `true` also sees everything written before it. Without `volatile`, the reader may see the second order even if you wrote the first one.',
      wrong: [['ready ? payload : -1', 'payload == 42 ? payload : -1'], ['String out = "-1";', 'String out = "-1";\nif (steps.length == 0) return "";']] })),
    lab('13C.3', 'every-total', 'Every Possible Total', 'hard', 'race condition, interleaving, recursion', 'A test that runs once shows you one order. This program shows you all of them, and so all the wrong results.', `
Two clerks share one counter that starts at 0. For each parcel a clerk does **two** steps: \`read\` the counter, then \`write\` the number read plus 1. Between any two steps the other clerk can act.

Clerk A has \`a\` parcels, clerk B has \`b\`. Return all totals that are possible at the end, sorted. \`totals(1, 1)\` returns \`[1, 2]\`.

A recursive helper method is allowed.`,
    { m: 'static Set<Integer> totals(int a, int b)',
      todo: raw`static Set<Integer> totals(int a, int b) {
    // Write your code here
}`,
      sol: raw`static Set<Integer> totals(int a, int b) {
    Set<Integer> out = new TreeSet<>();
    go(2 * a, 2 * b, 0, 0, 0, out);
    return out;
}

/** left: steps still to do. An even number means: the next step is a read. */
static void go(int leftA, int leftB, int readA, int readB, int count, Set<Integer> out) {
    if (leftA == 0 && leftB == 0) out.add(count);
    if (leftA > 0) {
        if (leftA % 2 == 0) go(leftA - 1, leftB, count, readB, count, out);
        else go(leftA - 1, leftB, readA, readB, readA + 1, out);
    }
    if (leftB > 0) {
        if (leftB % 2 == 0) go(leftA, leftB - 1, readA, count, count, out);
        else go(leftA, leftB - 1, readA, readB, readB + 1, out);
    }
}`,
      tests: [['totals(1, 1)', 'the example'], ['totals(2, 0)', 'one clerk alone is always right'], ['totals(0, 0)', 'no parcels'], ['totals(2, 1)', 'a slow clerk can wipe out two parcels'], ['totals(2, 2)', 'two and two'], ['totals(3, 3)', 'the worst case stays at 2']],
      hints: ['The state is: steps left for A, steps left for B, the number each one has read, and the counter.', 'In every state try both: A does its next step, or B does its next step. Call the helper for each.', 'When nobody has steps left, add the counter to a `TreeSet`.'],
      expl: 'Even with 3 parcels each, the total can be 2 instead of 6. An `AtomicInteger` makes read and write one step, and then only one total is left.',
      wrong: [['readB + 1, out', 'count + 1, out'], ['go(2 * a, 2 * b, 0, 0, 0, out)', 'go(2 * a, 2 * b, 0, 0, 0, out);\n    out.removeIf(n -> n < Math.max(a, b))']] }),
    lab('13C.4', 'wait-circle', 'Who Waits for Whom?', 'medium', 'deadlock, locks, graph', 'This is what `jstack` does when it prints "Found one Java-level deadlock".', `
\`holds\` says which clerk holds each lock. \`wants\` says which lock each clerk waits for. A clerk that is not in \`wants\` is working.

Return \`true\` if some clerks wait for each other in a circle, so that none of them can ever go on. A long queue behind one working clerk is **not** a deadlock.`,
    method('static boolean deadlock(Map<String, String> holds, Map<String, String> wants)', raw`
for (String start : wants.keySet()) {
    Set<String> seen = new HashSet<>();
    String clerk = start;
    while (clerk != null && wants.containsKey(clerk)) {
        if (!seen.add(clerk)) return true;
        clerk = holds.get(wants.get(clerk));
    }
}
return false;`, {
      tests: [['deadlock(Map.of("stamp", "Anbu", "roll", "Meena"), Map.of("Anbu", "roll", "Meena", "stamp"))', 'two wait for each other'], ['deadlock(Map.of("stamp", "Anbu", "roll", "Meena"), Map.of("Meena", "stamp"))', 'one is still working'], ['deadlock(Map.of("a", "A", "b", "B", "c", "C"), Map.of("A", "b", "B", "c", "C", "a"))', 'a circle of three'], ['deadlock(Map.of("a", "A"), Map.of("B", "a", "C", "a", "D", "a"))', 'three in a queue'], ['deadlock(Map.of(), Map.of("A", "a"))', 'the lock is free'], ['deadlock(Map.of("a", "A", "b", "B"), Map.of("A", "b", "B", "a", "Z", "a"))', 'one stands outside of the circle'], ['deadlock(Map.of("b", "B", "c", "C", "d", "D"), Map.of("A", "b", "B", "c", "C", "d"))', 'a long chain, but D is working']],
      hints: ['Follow the chain: the clerk wants a lock, the lock has a holder, and what does the holder want?', 'The chain ends when somebody is working or when the lock is free. If you meet a clerk twice, it is a circle.'],
      expl: 'If everybody takes the locks in the same order, such a circle cannot appear. That is the cheapest cure for deadlocks.',
      wrong: [['if (!seen.add(clerk)) return true;', 'if (!seen.add(clerk) || seen.size() > 2) return true;'], ['if (!seen.add(clerk)) return true;', 'if (!seen.add(clerk)) return seen.size() == 2;']] })),
    lab('13C.5', 'fourth', 'The Fourth Request', 'medium', 'ThreadPoolExecutor, queue, backpressure', 'Everybody thinks a pool grows first and queues later. It is the other way round.', `
A pool has \`core\` normal workers, a queue with \`queue\` places, and at most \`max\` workers. All requests come at the same moment, and no job finishes.

A new request

1. gets a new worker while there are fewer than \`core\`
2. otherwise waits in the queue if a place is free
3. otherwise gets an extra worker while there are fewer than \`max\`
4. otherwise is rejected

\`pool(2, 1, 2, 4)\` returns \`running 2, waiting 1, rejected 1\`.`,
    method('static String pool(int core, int queue, int max, int requests)', raw`
int running = 0, waiting = 0, rejected = 0;
for (int i = 0; i < requests; i++) {
    if (running < core) running++;
    else if (waiting < queue) waiting++;
    else if (running < max) running++;
    else rejected++;
}
return "running " + running + ", waiting " + waiting + ", rejected " + rejected;`, {
      imp: [],
      tests: [['pool(2, 1, 2, 4)', 'the pool of the lab'], ['pool(2, 10, 8, 9)', 'max helps nobody while the queue has room'], ['pool(2, 3, 5, 12)', 'all four steps'], ['pool(4, 5, 4, 0)', 'no requests'], ['pool(2, 0, 3, 5)', 'no queue'], ['pool(3, 2, 6, 6)', 'the first extra worker']],
      hints: ['Go through the requests one by one and use the four rules as `if`, `else if`, `else if`, `else`.', 'The queue comes **before** the extra workers.'],
      expl: 'With a very long queue, `max` never matters and the waiting time grows quietly. A short queue says early: too much work.',
      wrong: [['else if (waiting < queue) waiting++;\n    else if (running < max) running++;', 'else if (running < max) running++;\n    else if (waiting < queue) waiting++;'], ['else rejected++;', 'else waiting++;']] })),
  ],
  '20b': [
    lab('20B.1', 'same-java', 'Works on My Laptop', 'easy', 'Java versions, IDE, terminal', 'Half of all "it works for me" cases end with these two version numbers.', `
Compare the Java version of the IDE with that of the terminal. Only the **main** version counts:

- \`21.0.4\` is Java 21, \`17\` is Java 17
- Old versions begin with \`1.\`: \`1.8.0_392\` is Java **8**

Return \`both 21\`, or \`IDE 21, terminal 8\` if they differ.`,
    { m: 'static String compare(String ide, String terminal)', imp: [],
      todo: raw`static String compare(String ide, String terminal) {
    // Write your code here
}`,
      sol: raw`static String compare(String ide, String terminal) {
    int a = mainVersion(ide);
    int b = mainVersion(terminal);
    return a == b ? "both " + a : "IDE " + a + ", terminal " + b;
}

static int mainVersion(String version) {
    String[] parts = version.split("[.]");
    return Integer.parseInt(parts[0].equals("1") ? parts[1] : parts[0]);
}`,
      tests: [['compare("21.0.4", "21.0.1")', 'only the main version counts'], ['compare("21.0.4", "1.8.0_392")', 'an old Java in the terminal'], ['compare("17", "17.0.9")', 'without dots'], ['compare("11.0.2", "17.0.2")', 'two new ones'], ['compare("1.8.0_392", "1.7.0_80")', 'two old ones']],
      hints: ['Write a small method that turns one version text into its main number, and call it twice.', 'A dot means "any character" for `split`. Use `split("[.]")`.', 'If the first part is `1`, the second part is the main version.'],
      expl: 'One small method for one version, and the comparison becomes a single line. Until Java 8 the versions were written as 1.x.',
      wrong: [['parts[0].equals("1") ? parts[1] : parts[0]', 'parts[0]'], ['return a == b', 'return ide.equals(terminal)']] }),
    lab('20B.3', 'which-version', 'Which Version Wins?', 'hard', 'Maven, Gradle, transitive dependencies', 'A `NoSuchMethodError` after an update is mostly this: another version of a library won.', `
The same library comes in on several paths, for example \`app > web > json 2.15\`. The version is the last word.

Return the winner for each tool, as \`Maven <version>, Gradle <version>\`:

- **Maven** takes the shortest path. With equal length, the first one in the list wins
- **Gradle** takes the highest version. \`2.15\` is higher than \`2.9\``,
    { m: 'static String winners(List<String> paths)',
      todo: raw`static String winners(List<String> paths) {
    // Write your code here
}`,
      sol: raw`static String winners(List<String> paths) {
    String maven = null, gradle = null;
    int shortest = Integer.MAX_VALUE;
    for (String path : paths) {
        String version = path.substring(path.lastIndexOf(' ') + 1);
        int steps = path.split(" > ").length;
        if (steps < shortest) {
            shortest = steps;
            maven = version;
        }
        if (gradle == null || higher(version, gradle)) gradle = version;
    }
    return "Maven " + maven + ", Gradle " + gradle;
}

static boolean higher(String a, String b) {
    String[] x = a.split("[.]"), y = b.split("[.]");
    for (int i = 0; i < Math.max(x.length, y.length); i++) {
        int m = i < x.length ? Integer.parseInt(x[i]) : 0;
        int n = i < y.length ? Integer.parseInt(y[i]) : 0;
        if (m != n) return m > n;
    }
    return false;
}`,
      tests: [['winners(List.of("app > web > json 2.15", "app > json 2.9"))', 'the shorter path has the older version'], ['winners(List.of("app > a > json 2.1", "app > b > json 2.3"))', 'equal length: the first one'], ['winners(List.of("app > json 1.0"))', 'only one path'], ['winners(List.of("app > a > b > json 3", "app > a > json 2.9.9"))', 'versions with different length'], ['winners(List.of("app > a > json 2.10.1", "app > b > c > json 2.10"))', '2.10.1 is higher than 2.10'], ['winners(List.of("app > x > json 10.0", "app > json 9.9"))', '10 is higher than 9']],
      hints: ['The version stands behind the last space. The length of the path is the number of parts between ` > `.', 'As text, `2.9` is bigger than `2.15`. Compare the parts as numbers, from left to right.', 'A missing part counts as 0: `2.10` is `2.10.0`.'],
      expl: 'With Maven a new library near the top can bring an **older** version back. That is why you look at `dependency:tree` and set the version yourself when it matters.',
      wrong: [['steps < shortest', 'steps <= shortest'], ['higher(version, gradle)', 'version.compareTo(gradle) > 0']] }),
  ],
  21: [
    lab('21.1', 'owners', 'Who Owns the Table?', 'medium', 'modules, ownership, architecture', 'The first step to a service you can split off later: every table has exactly one owner.', `
\`owner\` says which module owns each table. \`writes\` is a log of write accesses, each one \`<module> <table>\`.

Return each access that breaks the rule "only the owner writes", in the order of the log and only once. A table that nobody owns breaks the rule as well.`,
    method('static List<String> intruders(Map<String, String> owner, List<String> writes)', raw`
Set<String> out = new LinkedHashSet<>();
for (String write : writes) {
    String[] w = write.split(" ");
    if (!w[0].equals(owner.get(w[1]))) out.add(write);
}
return new ArrayList<>(out);`, {
      tests: [['intruders(Map.of("receipts", "booking", "stock", "inventory"), List.of("booking receipts", "mail receipts", "inventory stock"))', 'the mail module writes a receipt'], ['intruders(Map.of("receipts", "booking"), List.of("booking receipts"))', 'all fine'], ['intruders(Map.of("receipts", "booking"), List.of("mail receipts", "web receipts", "mail receipts"))', 'each one only once'], ['intruders(Map.of(), List.of("booking notes"))', 'nobody owns the table'], ['intruders(Map.of("a", "x"), List.of())', 'an empty log'], ['intruders(Map.of("a", "z", "b", "z"), List.of("y b", "x a"))', 'the order of the log stays']],
      hints: ['`owner.get(table)` can be `null`. Write the comparison so that this is no problem: `module.equals(...)`.', 'A `LinkedHashSet` keeps each access once and in order.'],
      expl: 'If only one module writes a table, you can change the table without asking anybody. Such a check can even run as a test in your build.',
      wrong: [['new LinkedHashSet<>()', 'new TreeSet<>()'], ['if (!w[0].equals(owner.get(w[1])))', 'if (owner.containsKey(w[1]) && !w[0].equals(owner.get(w[1])))']] })),
    lab('21.3', 'offset', 'Lost or Twice?', 'hard', 'Kafka, offsets, delivery guarantees', '"At most once" and "at least once" sound like theory, until a crash sends a customer two bills.', `
A worker reads the messages 1 to \`n\`. For each one it does two steps: the **work** and **saving the position** (\`saveFirst\` says which one comes first).

At message \`crash\` the worker dies **between** the two steps. Then it starts again behind the last saved position and does not crash a second time. With \`crash\` 0 nothing happens.

Return the numbers of all work that was done, with spaces:

- \`work(3, 2, false)\` returns \`1 2 2 3\`: done twice
- \`work(3, 2, true)\` returns \`1 3\`: lost`,
    method('static String work(int n, int crash, boolean saveFirst)', raw`
List<String> done = new ArrayList<>();
int saved = 0;
boolean crashed = false;
while (saved < n) {
    int message = saved + 1;
    boolean dies = message == crash && !crashed;
    if (dies) crashed = true;
    if (saveFirst) {
        saved = message;
        if (dies) continue;
        done.add("" + message);
    } else {
        done.add("" + message);
        if (dies) continue;
        saved = message;
    }
}
return String.join(" ", done);`, {
      tests: [['work(3, 2, false)', 'work first: message 2 comes twice'], ['work(3, 2, true)', 'position first: message 2 is lost'], ['work(3, 0, true)', 'no crash'], ['work(3, 0, false)', 'no crash, the other order'], ['work(3, 3, true)', 'the last message is lost'], ['work(1, 1, false)', 'only one message, done twice'], ['work(0, 0, false)', 'no messages']],
      hints: ['Keep `saved`, the last saved position. The next message is always `saved + 1`.', 'A crash means: skip the second step and go on with the next round. Remember that the crash is over.'],
      expl: 'No order gives you "exactly once". Work first can repeat, position first can lose. So most systems choose work first and make the work safe to repeat, with an ID that is stored together with the result.',
      wrong: [['if (dies) continue;\n        done.add("" + message);', 'done.add("" + message);'], ['if (dies) continue;\n        saved = message;', 'saved = message;']] })),
  ],
  22: [
    lab('22.1', 'first-reason', 'The First Reason Wins', 'medium', 'validation, specification, Set', 'Two people read the same rules and write two different parsers. The order of the checks is where they differ.', `
Check one row with the rules of the lab. Return the **first** reason that fits, or \`OK\`:

1. \`SHAPE\`: not exactly three fields between \`|\`
2. \`ID\`: not 1 to 12 digits (0 to 9)
3. \`ZONE\`: not \`N\` or \`S\`
4. \`GRAMS\`: not 1 to 5 digits, or not between 1 and 50000
5. \`DUP\`: the ID is already in \`accepted\`

Only an accepted ID goes into \`accepted\`.`,
    method('static String check(String row, Set<String> accepted)', raw`
String[] f = row.split("[|]", -1);
if (f.length != 3) return "SHAPE";
if (!f[0].matches("[0-9]{1,12}")) return "ID";
if (!f[1].equals("N") && !f[1].equals("S")) return "ZONE";
if (!f[2].matches("[0-9]{1,5}")) return "GRAMS";
int grams = Integer.parseInt(f[2]);
if (grams < 1 || grams > 50000) return "GRAMS";
return accepted.add(f[0]) ? "OK" : "DUP";`, {
      tests: [{ setup: 'var s = new TreeSet<String>();', call: 'check("007|N|120", s) + " " + check("7|S|80", s) + " " + check("007|N|120", s) + " " + s', d: '007 and 7 are two different IDs' }, { setup: 'var s = new TreeSet<String>();', call: 'check("03|N|0", s) + " " + check("03|N|40", s) + " " + s', d: 'a rejected row must not block the ID' }, ['check("10|S|", new HashSet<>())', 'an empty weight is a weight problem'], ['check("bad", new HashSet<>()) + " " + check("", new HashSet<>()) + " " + check("1|N|5|", new HashSet<>())', 'wrong shape'], ['check("x|W|0", new HashSet<>()) + " " + check("1|W|0", new HashSet<>())', 'the first reason wins'], ['check("1|N|50000", new HashSet<>()) + " " + check("1|N|50001", new HashSet<>()) + " " + check("1|N|-5", new HashSet<>())', 'the limits'], ['check("||", new HashSet<>()) + " " + check("1234567890123|N|5", new HashSet<>())', 'an ID that is empty or too long']],
      hints: ['`row.split("[|]", -1)`: the -1 keeps empty fields at the end.', 'Write one `if ... return` for each rule, in the order of the list.', '`accepted.add(id)` returns `false` if the ID was there already. Call it only at the very end.'],
      expl: 'The code has the same order as the rules, so you can check one against the other line by line. The set changes only when everything else is right.',
      wrong: [['split("[|]", -1)', 'split("[|]")'], ['return accepted.add(f[0]) ? "OK" : "DUP";', 'return accepted.add("" + Long.parseLong(f[0])) ? "OK" : "DUP";'], ['if (!f[2].matches("[0-9]{1,5}")) return "GRAMS";', 'if (!accepted.add(f[0])) return "DUP";\nif (!f[2].matches("[0-9]{1,5}")) return "GRAMS";'], ['grams > 50000', 'grams >= 50000']] })),
    lab('22.3', 'same-report', 'The Same Report, Byte for Byte', 'medium', 'deterministic output, long, StringBuilder', 'If two runs give two different files, nobody can compare them. Then nobody can check them either.', `
Build the report text. \`accepted\` holds \`<zone> <grams>\`, \`rejected\` holds the finished lines such as \`3|DUP\`.

- First \`N|<count>|<total grams>\`, then \`S|...\`. **Both** lines always, also with zeros
- Then the rejected lines in their order
- Every line ends with \`\\n\`, also the last one. The total can be bigger than an \`int\``,
    { m: 'static String report(List<String> accepted, List<String> rejected)',
      todo: raw`static String report(List<String> accepted, List<String> rejected) {
    // Write your code here
}`,
      sol: raw`static String report(List<String> accepted, List<String> rejected) {
    StringBuilder out = new StringBuilder();
    for (String zone : List.of("N", "S")) {
        int count = 0;
        long total = 0;
        for (String a : accepted) {
            if (!a.startsWith(zone)) continue;
            count++;
            total += Integer.parseInt(a.substring(2));
        }
        out.append(zone).append('|').append(count).append('|').append(total).append('\n');
    }
    for (String r : rejected) out.append(r).append('\n');
    return out.toString();
}`,
      tests: [['report(List.of("N 120", "S 80", "N 40"), List.of("3|DUP", "4|GRAMS"))', 'both parts'], ['report(List.of(), List.of())', 'an empty shift still has two lines'], ['report(List.of("S 5"), List.of())', 'only the south'], ['report(Collections.nCopies(50000, "N 50000"), List.of())', 'more than an int can hold'], ['report(List.of(), List.of("9|SHAPE", "2|ID"))', 'the order of the rejected lines stays']],
      hints: ['Walk through a fixed list: `List.of("N", "S")`. Then the order never depends on the data.', 'Use `long` for the total.', 'Append `\\n` yourself. `println` uses other line ends on Windows.'],
      expl: 'A fixed order, fixed line ends, no date in the file: the same input gives the same bytes on every computer.',
      wrong: [['long total', 'int total'], ['for (String r : rejected) out.append(r).append(\'\\n\');', 'out.append(String.join("\\n", rejected));'], ['out.append(zone)', 'if (count > 0) out.append(zone)']] }),
    lab('22.4', 'first-difference', 'Where Do They Differ?', 'medium', 'comparing files, evidence', '"The files are different" helps nobody. "Line 3 is different" repairs the bug.', `
Compare two reports line by line. Return \`same\`, or the first difference as

\`line 3: S|1|80 <> S|1|90\`

If one report ends earlier, write \`(end)\` for its missing line. Every line ends with \`\\n\`. An empty text has no lines.`,
    method('static String compare(String a, String b)', raw`
List<String> x = a.lines().toList(), y = b.lines().toList();
for (int i = 0; i < Math.max(x.size(), y.size()); i++) {
    String left = i < x.size() ? x.get(i) : "(end)";
    String right = i < y.size() ? y.get(i) : "(end)";
    if (!left.equals(right)) return "line " + (i + 1) + ": " + left + " <> " + right;
}
return "same";`, {
      tests: [[raw`compare("N|1|5\nS|0|0\n", "N|1|5\nS|0|0\n")`, 'equal'], [raw`compare("N|2|9\nS|1|80\n", "N|2|9\nS|1|90\n")`, 'the second line'], [raw`compare("a\nb\n", "a\n")`, 'the second report is shorter'], [raw`compare("", "a\n")`, 'the first report is empty'], ['compare("", "")', 'both empty'], [raw`compare("a\n\nb\n", "a\nb\n")`, 'a blank line is a line']],
      hints: ['`text.lines().toList()` gives the lines without `\\n`.', 'Walk to the **longer** size, otherwise you miss lines at the end.', 'People count lines from 1.'],
      expl: 'Report one exact place, not a yes or no. The tool `diff` and the messages of JUnit work in the same way.',
      wrong: [['Math.max', 'Math.min'], ['(i + 1)', 'i']] })),
  ],
  23: [
    lab('23.2', 'audit', 'Left Plus Sold', 'medium', 'invariant, stock, audit', 'The stock alone can look perfect while two customers own the same box. Always check it against the receipts.', `
Nobody refills the shelf. Then this must always be true: \`left\` + all sold boxes = \`opening\`.

\`receipts\` holds the number of boxes on each receipt. Return

- \`negative stock\` if \`left\` is below 0
- \`ok\` if the sum is right
- \`oversold by <n>\` if more was sold than was there
- \`lost <n>\` if boxes are gone without a receipt`,
    method('static String audit(int opening, int left, List<Integer> receipts)', raw`
if (left < 0) return "negative stock";
int sold = 0;
for (int r : receipts) sold += r;
int extra = left + sold - opening;
if (extra == 0) return "ok";
return extra > 0 ? "oversold by " + extra : "lost " + -extra;`, {
      tests: [['audit(1, 0, List.of(1, 1))', 'one box, two buyers'], ['audit(5, 2, List.of(1, 2))', 'all fine'], ['audit(5, 0, List.of(2, 2))', 'the stock went down, but the receipt is missing'], ['audit(3, 3, List.of())', 'a quiet day'], ['audit(1, -1, List.of(1, 1))', 'below zero'], ['audit(4, 4, List.of(3))', 'a receipt, but the stock did not change']],
      hints: ['Add up the receipts, then compare `left + sold` with `opening`.', 'More than the opening stock: oversold. Less: something got lost.'],
      expl: 'Such a sentence that is always true is called an invariant. Check it after every test with several buyers, and once a night in the real shop.',
      wrong: [['if (left < 0) return "negative stock";\n', ''], ['left + sold - opening', 'sold - opening'], ['sold += r', 'sold++']] })),
    lab('23.3', 'migrations', 'Run Each Change Once', 'medium', 'migrations, Flyway, sorting', 'Tools such as Flyway do exactly this at every start. A wrong order can destroy a table.', `
The files of the project are named like \`V2__add_note.sql\`: a version number, two underscores, a description. \`done\` holds the versions that the database already has.

Return the files that still have to run, in the order of their **numbers**. \`V10\` comes after \`V9\`.`,
    { m: 'static List<String> pending(List<String> files, Set<Integer> done)',
      todo: raw`static List<String> pending(List<String> files, Set<Integer> done) {
    // Write your code here
}`,
      sol: raw`static List<String> pending(List<String> files, Set<Integer> done) {
    List<String> out = new ArrayList<>();
    for (String f : files) {
        if (!done.contains(version(f))) out.add(f);
    }
    out.sort(Comparator.comparingInt(f -> version(f)));
    return out;
}

static int version(String file) {
    return Integer.parseInt(file.substring(1, file.indexOf("__")));
}`,
      tests: [['pending(List.of("V2__add_note.sql", "V1__start.sql"), Set.of(1))', 'one is done'], ['pending(List.of("V10__ten.sql", "V9__nine.sql", "V2__two.sql"), Set.of())', '10 comes after 9'], ['pending(List.of("V1__start.sql"), Set.of(1))', 'nothing to do'], ['pending(List.of(), Set.of())', 'no files'], ['pending(List.of("V12__a.sql", "V1__b.sql", "V2__c.sql"), Set.of(2))', '12 is not 2'], ['pending(List.of("V3__use_v2__names.sql", "V4__x.sql"), Set.of(4))', 'two underscores in the description']],
      hints: ['The number stands between the `V` and the first `__`.', 'Sort by the number, not by the text. As text, `V10` comes before `V9`.'],
      expl: 'Each change runs once, in the same order, on every computer. A file that already ran must never be edited. Write a new one.',
      wrong: [['out.sort(Comparator.comparingInt(f -> version(f)));', 'Collections.sort(out);'], ['file.indexOf("__")', 'file.lastIndexOf("__")'], ['if (!done.contains(version(f)))', 'if (version(f) > done.size())']] }),
    lab('23.4', 'read-log', 'Read Your Own Log', 'medium', 'logs, HTTP status, counting', 'A customer calls: "I have no confirmation!" With this summary you know in ten seconds whether it is your fault.', `
Each log line is \`<key> <status> <time>ms\`, for example \`A 201 12ms\`. Count:

- 201: \`new\`, 200: \`repeated\`
- 400 to 499: \`refused\` (the request was the problem)
- 500 and higher: \`failed\` (**we** were the problem)

Return \`new 1, repeated 1, refused 2, failed 0, slowest 40ms\`. Without lines the slowest is \`0ms\`.`,
    method('static String summary(List<String> log)', raw`
int fresh = 0, repeated = 0, refused = 0, failed = 0, slowest = 0;
for (String line : log) {
    String[] w = line.split(" ");
    int status = Integer.parseInt(w[1]);
    if (status == 201) fresh++;
    else if (status == 200) repeated++;
    else if (status >= 500) failed++;
    else if (status >= 400) refused++;
    slowest = Math.max(slowest, Integer.parseInt(w[2].replace("ms", "")));
}
return "new " + fresh + ", repeated " + repeated + ", refused " + refused + ", failed " + failed + ", slowest " + slowest + "ms";`, {
      tests: [['summary(List.of("A 201 12ms", "A 200 3ms", "A 409 4ms", "B 409 40ms"))', 'the client of the workshop'], ['summary(List.of())', 'an empty log'], ['summary(List.of("A 500 9ms", "A 201 9ms"))', 'failed once, then it worked'], ['summary(List.of("A 503 2000ms", "B 499 1ms"))', '503 is ours, 499 is not'], ['summary(List.of("A 400 9ms", "B 201 10ms"))', '10 is slower than 9']],
      hints: ['Split the line at the spaces and turn the status into a number.', 'Check the exact numbers 201 and 200 first, then the groups from the top: 500, then 400.', 'Remove `ms` before you compare the times as numbers.'],
      expl: '4xx: the client should change the request. 5xx: the client can try again later, and you should look into it. Never mix the two in one alarm.',
      wrong: [['status >= 500', 'status > 500'], ['refused++', 'failed++'], ['else if (status == 200) repeated++;', 'else if (status == 200) fresh++;']] })),
  ],
  24: [
    lab('24.1', 'theories', 'Which Theory Survives?', 'medium', 'incident response, evidence', 'In an incident the loudest theory often wins. Numbers are quieter, but they are right more often.', `
Three measurements, three theories. Return all theories that the numbers support, in this order and joined with \` + \`:

- \`memory is kept\`: \`liveMb\` (memory after each collection) has at least 3 values and rises **every** time
- \`too much work\`: the processor is at 80 percent or more
- \`waiting\`: the processor is below 30 percent **and** at least one thread is blocked

If none fits, return \`measure more\`.`,
    method('static String theories(int cpu, int blocked, int[] liveMb)', raw`
List<String> out = new ArrayList<>();
boolean rising = liveMb.length >= 3;
for (int i = 1; i < liveMb.length; i++) {
    if (liveMb[i] <= liveMb[i - 1]) rising = false;
}
if (rising) out.add("memory is kept");
if (cpu >= 80) out.add("too much work");
if (cpu < 30 && blocked > 0) out.add("waiting");
return out.isEmpty() ? "measure more" : String.join(" + ", out);`, {
      tests: [['theories(95, 0, new int[]{100, 180, 260})', 'the incident of this chapter'], ['theories(5, 12, new int[]{100, 99, 101})', 'everybody waits'], ['theories(50, 3, new int[]{100, 100, 100})', 'no clear picture'], ['theories(80, 0, new int[]{1, 2})', 'two values are not a trend'], ['theories(10, 0, new int[]{1, 2, 3})', 'a quiet machine that keeps memory'], ['theories(29, 1, new int[]{5, 6, 7})', 'two theories'], ['theories(30, 1, new int[]{})', 'exactly 30 is not below 30']],
      hints: ['Collect the theories in a list. More than one can be true.', 'Start with `rising = liveMb.length >= 3` and set it to `false` at the first step that does not rise.'],
      expl: 'Write down **before** you measure which number would kill each theory. Otherwise every number seems to fit your favourite one.',
      wrong: [['if (cpu >= 80) out.add', 'else if (cpu >= 80) out.add'], ['liveMb.length >= 3', 'true'], ['cpu < 30 && blocked > 0', 'blocked > 0']] })),
    lab('24.2', 'count-work', 'Count, Do Not Guess', 'hard', 'complexity, counting operations', 'A stopwatch gives another number each time. A counter gives the same one, on every computer.', `
Take the program of the lab, without the printing: in each batch come \`scans\` scans, scan \`i\` has the label \`i % labels\`. Every scan is compared with the history from the front until it is found. A new one (new batch or new label) goes to the end of the history. The history is **never** cleared.

Return how many comparisons the **last** batch needs. \`lastBatch(1, 4, 2)\` returns \`4\`: 0 + 1 for the two new labels, then 1 + 2 for the repeated ones.`,
    method('static long lastBatch(int batches, int scans, int labels)', raw`
List<Integer> history = new ArrayList<>();
long probes = 0;
for (int b = 0; b < batches; b++) {
    probes = 0;
    for (int i = 0; i < scans; i++) {
        int scan = b * labels + i % labels;
        boolean found = false;
        for (int old : history) {
            probes++;
            if (old == scan) {
                found = true;
                break;
            }
        }
        if (!found) history.add(scan);
    }
}
return probes;`, {
      tests: [['lastBatch(1, 4, 2)', 'the example'], ['lastBatch(2, 4, 2)', 'the second batch walks past the first one'], ['lastBatch(1, 200, 100)', 'one batch'], ['lastBatch(8, 200, 100)', 'the same work, 15 times as many comparisons'], ['lastBatch(3, 0, 5)', 'no scans'], ['lastBatch(1, 3, 3)', 'every label once']],
      hints: ['The label alone is not enough: the same label in another batch is a new scan. Use for example `b * labels + label`.', 'Set the counter back to 0 at the start of each batch, but keep the history.', 'Count **before** you compare. The comparison that finds it counts too.'],
      expl: 'The useful work per batch stays the same, the comparisons grow with every batch. That is the proof: not a slow computer, but a history that nobody clears.',
      wrong: [['    probes = 0;\n    for (int i', '    for (int i'], ['b * labels + i % labels', 'i % labels'], ['    probes = 0;\n    for (int i', '    probes = 0;\n    history.clear();\n    for (int i']] })),
    lab('24.4', 'rollout', 'Side by Side Before the Switch', 'medium', 'rollout, comparison, evidence', 'The repair is only finished when you can show that it counts exactly like the old code.', `
Old and new code run side by side. Compare their counts, batch by batch (batches count from 1):

- no batch at all: \`no evidence\`
- a difference: \`stop at batch 2: old 1000, new 999\` (the first one)
- one side has fewer batches: \`stop at batch 3: one side is missing\`
- everything equal: \`switch after 3 batches\``,
    method('static String decide(int[] before, int[] after)', raw`
if (before.length == 0 && after.length == 0) return "no evidence";
int both = Math.min(before.length, after.length);
for (int i = 0; i < both; i++) {
    if (before[i] != after[i]) return "stop at batch " + (i + 1) + ": old " + before[i] + ", new " + after[i];
}
if (before.length != after.length) return "stop at batch " + (both + 1) + ": one side is missing";
return "switch after " + both + " batches";`, {
      imp: [],
      tests: [['decide(new int[]{1000, 1000}, new int[]{1000, 999})', 'the second batch differs'], ['decide(new int[]{5, 6, 7}, new int[]{5, 6, 7})', 'all equal'], ['decide(new int[]{}, new int[]{})', 'nothing to compare'], ['decide(new int[]{5, 6, 7}, new int[]{5, 6})', 'the new side stopped early'], ['decide(new int[]{}, new int[]{4})', 'the old side has nothing'], ['decide(new int[]{1, 2, 3}, new int[]{9, 2, 9})', 'only the first difference'], ['decide(new int[]{1, 2, 3}, new int[]{1, 9})', 'a difference comes before the missing batch']],
      hints: ['Walk only as far as both sides have values.', 'After the loop, check whether one side was longer.', 'No data is not the same as "all equal".'],
      expl: 'Zero differences in zero batches prove nothing. So say how much you compared, every time.',
      wrong: [['if (before.length == 0 && after.length == 0) return "no evidence";\n', ''], ['if (before.length != after.length) return "stop at batch " + (both + 1) + ": one side is missing";\n', ''], ['(i + 1)', 'i']] })),
  ],
};
