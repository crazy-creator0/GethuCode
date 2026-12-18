# Java Lab

## Chapter 1 — First Light

Welcome to the Java Lab. Every tool you learn here produces something you can see, touch, and remix. This isn't a lecture — it's a workshop. Throughout, you'll see **🐍 Python vs Java** notes that map what you already know onto Java's syntax.

---

### Lab 1.1 — First Signal: `System.out.println()`

Your first tool is `System.out.println()`. It sends text to the output window — your window into what Java is doing. Unlike Python, every line of Java code lives inside a **class**, and execution starts at a `main` method.

```java
public class Lab1 {
    public static void main(String[] args) {
        System.out.println("Hello, Java Lab!");
    }
}
```

`print()` (no newline) and `printf()` (formatted) round out the toolkit:

```java
System.out.print("Loading");
System.out.print("...");
System.out.println("Done");
// Loading...Done

System.out.printf("%s | %s | %s%n", "Hello", "Java", "Lab");
// Hello | Java | Lab
```

**🐍 Python vs Java:** Python's `print("a", "b", sep=" | ")` becomes Java's `printf` with explicit format specifiers — Java doesn't have `sep`/`end` keyword arguments. Also notice: no top-level script. Everything is a method inside a class.

**Mini-Lab:** Print a row of 5 symbols using `print()` calls (no newline) to build one line, then `println()` to finish it.

```
# > # > #
```

**→ Challenge: First Light**

---

### Lab 1.2 — Variables: Your Lab Notebook

Variables store values so you can reuse and transform them. Java is **statically typed** — you declare the type up front, and it can never change.

```java
String name = "Java";
int age = 30;
double version = 21.0;
```

Java uses `camelCase` for variable names. Once declared, a variable's type is fixed:

```java
String message = "hello";
message = message.toUpperCase();  // still a String, now "HELLO"
```

Swap two variables (needs a temp — Java has no tuple unpacking):

```java
int temp = a;
a = b;
b = temp;
```

**🐍 Python vs Java:** Python's `name = "Python"` needs no type; Java's `String name = "Java"` always does. Python's one-liner swap `a, b = b, a` has no Java equivalent — you need a temp variable (or `Collections.swap` for lists). Python's `snake_case` becomes Java's `camelCase`.

**Mini-Lab:** Declare 3 variables (`String`, `int`, `double`) and print them with `printf`.

```
Language: Java | Age: 30 | Version: 21.0
```

**→ Challenge: Variable Canvas**

---

### Lab 1.3 — Types: The Material Palette

Java has two kinds of types: **primitives** (fast, fixed-size) and **reference types** (objects, can be `null`).

| Type | Example | Kind |
|------|---------|------|
| `int` | `42` | primitive |
| `double` | `3.14` | primitive |
| `boolean` | `true` | primitive |
| `String` | `"hello"` | reference |
| `Integer` | `Integer.valueOf(42)` | reference (boxed `int`) |

Convert between types:

```java
String.valueOf(42);      // "42"
Integer.parseInt("42");  // 42
(double) 3;               // 3.0
Boolean.parseBoolean("true"); // true
```

**🐍 Python vs Java:** Python has one unified `int`/`float`/`bool`/`str`/`None` for everything. Java splits into **primitives** (`int`, `double`, `boolean` — cannot be `null`, live on the stack) and **reference types** (`String`, `Integer` — can be `null`, live on the heap). This distinction doesn't exist in Python and trips up almost everyone at first.

| Python | Java equivalent |
|--------|------------------|
| `int` | `int` (primitive) or `Integer` (object) |
| `float` | `double` |
| `str` | `String` |
| `bool` | `boolean` |
| `None` | `null` |

**Mini-Lab:** Create 5 variables of different types, then print each one's runtime class using `.getClass().getSimpleName()` (works only on reference types — note which ones fail to compile).

**→ Challenge: Type Lab**

---

### Lab 1.4 — Arithmetic: The Transformation Engine

Java's arithmetic operators turn numbers into new numbers.

| Op | Meaning | Example |
|----|---------|---------|
| `+` | add | `5 + 3` → `8` |
| `-` | subtract | `5 - 3` → `2` |
| `*` | multiply | `5 * 3` → `15` |
| `/` | divide | `5 / 2` → `2` (int!) or `2.5` (double) |
| `%` | modulo | `5 % 2` → `1` |

```java
int result = (5 + 3) * (int) Math.pow(2, 3) / 4 % 6;
//            (8)   *      8               / 4 % 6
//            64 / 4 % 6
//            16 % 6
//            4
```

**🐍 Python vs Java:** Python's `**` power operator doesn't exist in Java — use `Math.pow(base, exp)` (returns `double`, so cast if you need an `int`). Python's `//` floor division is just Java's `/` **when both operands are `int`** — Java integer division truncates automatically; there's no separate floor operator. Watch out: `5 / 2` in Java is `2`, not `2.5`, unless at least one operand is a `double`.

**Mini-Lab:** Write an expression using at least 4 different operators that produces exactly `7`.

**→ Challenge: Arithmetic Engine**

---

### Lab 1.5 — Strings: Your Creative Medium

Strings are the most versatile material in the lab. You can combine, repeat, and transform them.

**Combine and repeat:**

```java
"Ja" + "va";              // "Java"
"Ha".repeat(3);           // "HaHaHa"
"Java".length();          // 4
```

**Built-in methods transform strings:**

```java
"  hello world  ".strip();          // "hello world"
"hello".toUpperCase();               // "HELLO"
"HELLO".toLowerCase();               // "hello"
"a,b,c".replace(",", " | ");        // "a | b | c"
"hello".chars().filter(c -> c == 'l').count();  // 2
```

**Chain them — the real power:**

```java
String result = "  messy input  ".strip().toUpperCase().replace(" ", "_");
// "MESSY_INPUT"
```

**Text blocks and formatted strings:**

```java
String name = "Java";
double version = 21.0;
String greeting = "Welcome to %s v%.1f".formatted(name, version);
// "Welcome to Java v21.0"
```

**🐍 Python vs Java:** Python's f-strings `f"Welcome to {name}"` become Java's `"...".formatted(args)` or `String.format(...)`. Python's `str.count()` has no direct Java method — you reach for `.chars().filter(...).count()` or a loop. Everything else — `.strip()`, `.replace()`, chaining — maps almost 1:1, just `camelCase` instead of `snake_case`.

**Mini-Lab:** Take `"  java is fun  "` and chain at least 3 methods to produce `"JAVA_IS_FUN"`.

**→ Challenge: String Alchemist**

---

### Lab 1.6 — Methods: Your Own Tools

A method packages a reusable transformation. Unlike Python, a method must live inside a class and declare its return type and parameter types up front.

```java
static int doubleIt(int n) {
    return n * 2;
}
```

Call it like any built-in:

```java
doubleIt(5);  // 10
```

**Methods call other methods — this is method chaining:**

```java
static String shout(String text) {
    return text.toUpperCase() + "!";
}

static String frame(String text) {
    return "*** " + text + " ***";
}

// Chain them:
String result = frame(shout("java"));
// "*** JAVA! ***"
```

**Parameters and returns are the glue:**

```java
static String addPrefix(String word, String prefix) {
    return prefix + word;
}

static String repeat(String word, int times) {
    return (word + " ").repeat(times);
}

// Chain:
repeat(addPrefix("cat", "super-"), 3);
// "super-cat super-cat super-cat "
```

**🐍 Python vs Java:** Python's `def double(n): return n * 2` needs no types and no enclosing class. Java's `static int doubleIt(int n)` requires: a return type (`int`), parameter types (`int n`), and the `static` keyword (meaning "belongs to the class, not an instance" — more on this in Chapter 6). The logic — chaining, composition — is identical.

**Mini-Lab:** Write two methods — one that capitalizes and adds `!`, one that wraps in a decorative line. Chain them.

**→ Challenge: Method Composer**

---

### Lab 1.7 — Input: The Conversation Starts

`Scanner` reads text from the user. It's Java's equivalent of Python's `input()`, but you must specify what type you expect back.

```java
Scanner scanner = new Scanner(System.in);
System.out.print("Enter your name: ");
String name = scanner.nextLine();
System.out.println("Hello, " + name + "!");
```

Read numbers directly — no manual conversion needed:

```java
System.out.print("How old are you? ");
int age = scanner.nextInt();
System.out.println("Next year you'll be " + (age + 1));
```

**🐍 Python vs Java:** Python's `input()` always returns a `str`, so you manually wrap it: `int(input(...))`. Java's `Scanner` has type-specific methods — `nextLine()`, `nextInt()`, `nextDouble()` — so the conversion happens for you, but mixing `nextInt()` and `nextLine()` calls can leave a stray newline in the buffer; a common gotcha.

**Mini-Lab:** Ask for a word and a number, then print the word repeated that many times inside a frame.

```
Word: Java
Count: 3

*** Java Java Java ***
```

**→ Challenge: ASCII Canvas Builder**

---

### Synthesis Project — ASCII Canvas Builder

Combine everything: variables, types, string methods, methods, chaining, and input. Build a method that transforms a word into a multi-line ASCII art display.

```java
static String asciiCanvas(String word) {
```

**Requirements (hard+):**
- Declare at least 4 variables
- Chain at least 3 string methods on the word (e.g., `.strip().toUpperCase().repeat(...)`)
- Build and chain at least 2 helper methods of your own
- Produce a multi-line string with a decorative border, a transformed word, and a visual pattern above/below
- The result must change meaningfully based on the input word

**Example output for `"Java"`:**

```
╔════════════════════╗
║  ★ JAVA ★          ║
║  JAVA JAVA          ║
║  ★ JAVA ★          ║
╚════════════════════╝
```

Your canvas can look different — be creative. The tests check the structure, not the exact art style.

**→ Challenge: ASCII Canvas Builder**

---

## Chapter 2 — Control Flow: The Decision Engine

Concepts in this chapter: `if`/`else if`/`else`, the ternary operator, `for`/`while`/`do-while` loops, `break`/`continue`, modern `switch` expressions

### Lab 2.1 — Conditionals: Branching Reality

`if`/`else if`/`else` branches based on boolean conditions. Java requires `{}` braces for multi-line blocks (optional for single statements, but almost always used).

```java
int score = 85;
String grade;
if (score >= 90) {
    grade = "A";
} else if (score >= 80) {
    grade = "B";
} else {
    grade = "C";
}
```

The ternary operator handles simple two-way branches in one line:

```java
String parity = (n % 2 == 0) ? "even" : "odd";
```

**🐍 Python vs Java:** Python's `"even" if n % 2 == 0 else "odd"` reverses to Java's `condition ? ifTrue : ifFalse` — same idea, different word order. Python's `elif` becomes Java's `else if` (two words). Java's conditions must be `boolean` — `if (n)` doesn't compile like Python's truthy-check does.

**Mini-Lab:** Write code that takes a number and returns `"positive"`, `"negative"`, or `"zero"`.

**→ Challenge: Grade Classifier**

### Lab 2.2 — Loops: Repetition Creates Pattern

The classic `for` loop tracks an index explicitly; the enhanced `for` (`for-each`) iterates over any collection.

```java
for (int i = 0; i < 5; i++) {
    System.out.println("#".repeat(i));   // pyramid of hashes
}
```

`while` loops until a condition fails:

```java
int count = 0;
while (count < 5) {
    System.out.println(".".repeat(count));
    count++;
}
```

`break` exits early, `continue` skips to the next iteration — Java has no loop `else` clause:

```java
outer:
for (int n = 2; n < 10; n++) {
    boolean isPrime = true;
    for (int x = 2; x < n; x++) {
        if (n % x == 0) {
            isPrime = false;
            break;
        }
    }
    if (isPrime) System.out.println(n + " is prime");
}
```

**🐍 Python vs Java:** Python's `for i in range(5)` becomes Java's classic `for (int i = 0; i < 5; i++)` — more verbose, but exactly as flexible. Python's `for x in some_list` becomes Java's for-each: `for (String x : someList)`. Python's `for...else` (runs if no `break`) has **no Java equivalent** — you simulate it with a boolean flag, as shown above. Java also supports labeled `break`/`continue` (like `outer:`) for breaking out of nested loops, which Python lacks entirely.

**Mini-Lab:** Use a loop to print a diamond pattern where the height is given by a variable.

**→ Challenge: Loop Weaver**

### Lab 2.3 — Switch Expressions: Structural Branching (Java 21)

Modern `switch` **expressions** (not the old statement form) branch on value or pattern and return a result directly — Java's closest cousin to Python's `match`.

```java
static String describe(Object value) {
    return switch (value) {
        case 0 -> "zero";
        case Integer n when n > 0 -> "positive int " + n;
        case int[] arr when arr.length == 2 -> "array with two items";
        default -> "something else";
    };
}
```

**🐍 Python vs Java:** Python's `match`/`case` (3.10+) and Java's `switch` expression (Java 21+) arrived around the same time and solve the same problem: branching on the *shape* of data. Python's `case int() as n if n > 0` maps to Java's `case Integer n when n > 0`. Java's arrow syntax (`->`) means "no fallthrough" by default — the classic C-style `switch` (colon syntax, needs `break`) still exists in Java but is considered legacy style now.

**Mini-Lab:** Write a `switch` expression that handles a string `"on"` or `"off"`, an int between 1-10, and a default.

**→ Challenge: Switch Master**

### Animlab: Pattern Forge

Synthesize everything: use nested loops and conditionals to generate complex ASCII patterns. The method takes a pattern type and size, then produces a geometric ASCII art piece.

```java
static String patternForge(String pattern, int size) {
```

**Possible patterns:** `"checkerboard"`, `"diamond"`, `"pyramid"`, `"spiral"`

Each pattern requires creative use of loops and conditionals — calculating row/column values, deciding when to print which character, building the output line by line with a `StringBuilder`.

**→ Challenge: Pattern Forge**

---

## Chapter 3 — Collections: Arrays, Lists, Maps, Sets

Concepts in this chapter: arrays (fixed-size), `ArrayList` (index, add, sort), `Map`/`HashMap` (get, getOrDefault, keySet/values/entrySet), `Set`/`HashSet` (union/intersection via `retainAll`/`removeAll`), records for tuple-like data

### Lab 3.1 — Arrays & ArrayList: Ordered Palettes

Arrays are fixed-size and typed; `ArrayList` grows and shrinks like Python's `list`.

```java
List<String> colors = new ArrayList<>(List.of("red", "green", "blue"));
colors.add("yellow");
Collections.sort(colors);
String second = colors.get(1);              // "green"
List<String> subset = colors.subList(1, 3); // ["green", "yellow"]
```

**🐍 Python vs Java:** Python's `list` is Java's `ArrayList` — but Java's `List<String>` needs an explicit **generic type parameter**: it can only ever hold `String`s. Python's `colors[1]` indexing becomes Java's `colors.get(1)` (no `[]` operator for `ArrayList`, only for raw arrays like `String[]`). Python's slicing `colors[1:3]` becomes `.subList(1, 3)`.

**Mini-Lab:** Take a list of numbers, sort them descending, and return every second element.

**→ Challenge: List Crafter**

### Lab 3.2 — Records: Immutable Anchors

Records (Java 16+) are immutable data carriers — Java's answer to Python's tuples and `NamedTuple` combined.

```java
record MinMax(int min, int max) {}

static MinMax minMax(List<Integer> nums) {
    return new MinMax(Collections.min(nums), Collections.max(nums));
}

MinMax result = minMax(List.of(3, 1, 7, 2));
int low = result.min();
int high = result.max();
```

**🐍 Python vs Java:** Python's tuple unpacking `low, high = min_max(...)` has no direct Java equivalent (Java can't destructure a record into separate variables in one line) — you call the accessor methods (`result.min()`, `result.max()`) instead. A `record` auto-generates a constructor, accessors, `equals()`, `hashCode()`, and `toString()` — much like Python's `@dataclass` or `NamedTuple`.

**Mini-Lab:** Write a method that returns a record `Stats(int sum, int count, double average)` for a list of numbers.

**→ Challenge: Record Reporter**

### Lab 3.3 — Maps: Key-Value Stores

`Map`/`HashMap` maps keys to values — fast lookups, flexible structures.

```java
Map<String, Integer> counts = new HashMap<>();
for (String word : words) {
    counts.merge(word, 1, Integer::sum);
}

// Or with getOrDefault:
for (String word : words) {
    counts.put(word, counts.getOrDefault(word, 0) + 1);
}
```

**🐍 Python vs Java:** Python's `dict.get(key, 0)` becomes Java's `map.getOrDefault(key, 0)`. Python's `collections.defaultdict(int)` has a rough parallel in `map.merge(key, 1, Integer::sum)`, which is more compact but takes getting used to. Iterating: Python's `for k, v in d.items()` becomes Java's `for (var entry : map.entrySet())` with `entry.getKey()`/`entry.getValue()`.

**Mini-Lab:** Count character frequencies in a string using a `Map`, then return the top 3.

**→ Challenge: Frequency Map**

### Lab 3.4 — Sets: Unique Collections

`Set`/`HashSet` stores unique elements; set operations need explicit methods rather than operators.

```java
Set<Integer> a = new HashSet<>(Set.of(1, 2, 3, 4));
Set<Integer> b = new HashSet<>(Set.of(3, 4, 5, 6));

Set<Integer> intersection = new HashSet<>(a);
intersection.retainAll(b);   // {3, 4}

Set<Integer> union = new HashSet<>(a);
union.addAll(b);              // {1, 2, 3, 4, 5, 6}

Set<Integer> difference = new HashSet<>(a);
difference.removeAll(b);      // {1, 2}
```

**🐍 Python vs Java:** Python's elegant `a & b`, `a | b`, `a - b` operators become Java method calls: `retainAll` (intersection), `addAll` (union), `removeAll` (difference) — and each **mutates the set in place**, so you copy first if you want to keep the originals, as shown above.

**Mini-Lab:** Given two lists, return the elements that appear in both, uniquely.

**→ Challenge: Set Alchemist**

### Animlab: Mosaic Builder

Build a color-mosaic text grid. Take a palette (`Map<Character, String>` of char→color), a template grid (`List<List<Character>>`), and render it as a colored ASCII mosaic.

```java
static String mosaicBuilder(Map<Character, String> palette, List<List<Character>> grid) {
```

Uses lists for the grid, maps for palette mapping, sets for unique color validation, and streams for transformation.

**→ Challenge: Mosaic Builder**

---

## Chapter 4 — Streams & Lambdas: Java's Functional Side

Concepts in this chapter: `Stream` API (`map`/`filter`/`reduce`/`collect`), lambda expressions, `Optional`, method references, lazy stream pipelines

### Lab 4.1 — Streams: Expressive Data Transformation

Streams replace manual loops with a chained pipeline — Java's closest match to Python's comprehensions.

```java
List<Integer> squares = IntStream.range(0, 10)
    .filter(x -> x % 2 == 0)
    .map(x -> x * x)
    .boxed()
    .collect(Collectors.toList());
// [0, 4, 16, 36, 64]

List<int[]> pairs = IntStream.range(0, 3)
    .boxed()
    .flatMap(a -> IntStream.range(0, 3).mapToObj(b -> new int[]{a, b}))
    .collect(Collectors.toList());
```

Collecting into a `Map` or `Set` follows the same pattern:

```java
Map<Integer, Integer> squareMap = IntStream.range(0, 5)
    .boxed()
    .collect(Collectors.toMap(x -> x, x -> x * x));

Set<Integer> evens = IntStream.range(0, 10)
    .filter(x -> x % 2 == 0)
    .boxed()
    .collect(Collectors.toSet());
```

**🐍 Python vs Java:** Python's `[x**2 for x in range(10) if x % 2 == 0]` is one expression; Java's stream version is a **chain of method calls** (`.filter().map().collect()`) that reads top-to-bottom instead of right-to-left. Both are lazy in the same spirit: nothing runs until a "terminal" operation (`.collect()`, `.sum()`, `.forEach()`) is called — same idea as Python's generator expressions vs list comprehensions, just less visually distinct in Java since streams are *always* built this way.

**Mini-Lab:** Use a single stream `.collect(Collectors.toMap(...))` to swap keys and values of a `Map` (assume values are unique).

**→ Challenge: Stream Studio**

### Lab 4.2 — Lazy Streams & Infinite Sequences

`Stream.iterate` and `Stream.generate` produce values lazily, on demand — like Python generators.

```java
Stream.iterate(0, n -> n + 1)
    .limit(1_000_000)
    .mapToInt(Integer::intValue)
    .sum();  // no intermediate list created until limit() is applied
```

For truly custom generator logic, `Stream.iterate` with a stopping predicate mirrors a Python generator function:

```java
static Stream<Long> fibonacci(long limit) {
    return Stream.iterate(new long[]{0, 1}, f -> new long[]{f[1], f[0] + f[1]})
        .map(f -> f[0])
        .takeWhile(n -> n < limit);
}
```

**🐍 Python vs Java:** Python's `yield`-based generator functions have no exact syntactic equivalent in Java — there's no `yield` keyword for custom lazy sequences. Instead, you compose `Stream.iterate`/`Stream.generate` with `.takeWhile()`/`.limit()`, which achieves the same laziness but requires thinking in terms of a "next state" function rather than pausing/resuming execution.

**Mini-Lab:** Write a stream that yields every nth element of a `List<String>` (simulated file lines).

**→ Challenge: Stream Pipeline**

### Lab 4.3 — Optional & Method References

`Optional<T>` represents "a value that might be absent" — an explicit alternative to `null`, roughly like Python's `X | None`.

```java
Optional<String> find(List<String> items, String target) {
    return items.stream()
        .filter(item -> item.equals(target))
        .findFirst();
}

find(items, "x").orElse("not found");
find(items, "x").ifPresent(System.out::println);
```

Method references (`ClassName::methodName`) are shorthand for simple lambdas:

```java
names.stream().map(String::toUpperCase).forEach(System.out::println);
// same as: names.stream().map(s -> s.toUpperCase()).forEach(s -> System.out.println(s));
```

**🐍 Python vs Java:** Python typically returns `None` for "not found" and checks `if result is not None`. Java's `Optional` makes that absence a first-class type you must explicitly unwrap (`.orElse()`, `.get()`, `.ifPresent()`) — the compiler nudges you to handle the missing case rather than risk a `NullPointerException`. Method references (`String::toUpperCase`) have no Python equivalent — Python always writes out the lambda (`lambda s: s.upper()`) or uses `operator`/`str.upper` directly as a callable, which is actually closer in spirit.

**Mini-Lab:** Use `itertools`-style chaining — combine `Stream.concat` and `Stream.generate` to create a repeating pattern of symbols of length n.

**→ Challenge: Stream Artist**

### Animlab: Infinite Pattern Stream

Build a stream pipeline that produces a bounded stream of visual patterns. Chain stream operations to transform the sequence step by step — no intermediate lists until the final `.collect()`.

```java
static Stream<String> patternStream(String kind) {
```

Streams for wave patterns, noise patterns, or fractal-inspired sequences. The pipeline: `base stream → map → filter → limit`.

**→ Challenge: Infinite Pattern Stream**

---

## Chapter 5 — Methods: Advanced Techniques

Concepts in this chapter: varargs, method overloading, functional interfaces, lambda closures (effectively final), `@FunctionalInterface`, default methods

### Lab 5.1 — Lambdas Capture (Effectively Final)

A lambda can read variables from the enclosing scope — but Java requires them to be **effectively final** (never reassigned after initialization), unlike Python's mutable closures.

```java
static IntUnaryOperator makeMultiplier(int factor) {
    return x -> x * factor;
}

IntUnaryOperator doubleIt = makeMultiplier(2);
doubleIt.applyAsInt(5);  // 10
```

To simulate a mutable counter closure (which Python does trivially), wrap the state in an object:

```java
static IntSupplier makeCounter(int start) {
    int[] count = {start};       // array as a mutable box
    return () -> count[0]++;
}
```

**🐍 Python vs Java:** Python's closures can freely read *and mutate* enclosing variables via `nonlocal`. Java's lambdas can only **read** effectively-final variables — you cannot reassign `count` after the lambda is created. The common workaround is wrapping the mutable state in a single-element array or an `AtomicInteger`, as shown above — a distinctly Java idiom with no Python parallel needed.

**Mini-Lab:** Write a method `makeCounter(start)` that returns a counter — each call increments and returns the value.

**→ Challenge: Closure Counter**

### Lab 5.2 — Varargs & Overloading

Varargs (`...`) capture a variable number of arguments as an array — Java's `*args` equivalent, minus keyword arguments.

```java
static void log(String format, Object... values) {
    System.out.printf(format, values);
}

log("Score: %d, Level: %s%n", 95, "Pro");
```

Java has no `**kwargs`; instead, **method overloading** lets you define multiple versions of a method with different parameter lists:

```java
static String describe(int n) { return "int: " + n; }
static String describe(String s) { return "string: " + s; }
static String describe(int n, String label) { return label + ": " + n; }
```

**🐍 Python vs Java:** Java's varargs (`Object... values`) mirror Python's `*args`. But Python's `**kwargs` (arbitrary named arguments) has **no direct Java equivalent** — Java achieves similar flexibility through method overloading (multiple method signatures) or by passing a `Map<String, Object>` explicitly. Function calls in Java are resolved at compile time based on argument types, unlike Python's fully dynamic dispatch.

**Mini-Lab:** Write an overloaded `flexiblePrinter` method that accepts different argument combinations and formats them into a string.

**→ Challenge: Flex Args**

### Lab 5.3 — Functional Interfaces: Java's Decorator Substitute

Java has no `@decorator` syntax, but functional interfaces + lambdas achieve similar "wrap a function" behavior.

```java
@FunctionalInterface
interface Logged {
    int apply(int x);
}

static Logged logCalls(Logged func) {
    return x -> {
        System.out.println("Calling with " + x);
        return func.apply(x);
    };
}

Logged add10 = logCalls(x -> x + 10);
add10.apply(5);  // prints "Calling with 5", returns 15
```

Composing several wrappers manually simulates decorator stacking:

```java
static Logged repeat(int n, Logged func) {
    return x -> {
        int result = x;
        for (int i = 0; i < n; i++) result = func.apply(result);
        return result;
    };
}
```

**🐍 Python vs Java:** Python's `@decorator` syntax sugar (`@log_calls def add(a, b): ...`) has no equivalent in Java. The *pattern* — wrapping one function's behavior around another — is achievable via functional interfaces and manual composition, as shown above, but it's noticeably more verbose and far less common in everyday Java code. Java developers reach for this pattern rarely; Spring's annotations (`@Transactional`, `@Cacheable` in Chapter 17) fill a similar niche using bytecode magic (proxies) instead of language syntax.

**Mini-Lab:** Write a `timed` wrapper that prints how long a functional call took to run.

**→ Challenge: Wrapper Chain**

### Animlab: Decorator Studio

Build a collection of visual "wrapper" functional interfaces that each transform a function's string output. Stack them to compose effects.

```java
Function<String, String> canvas = frame(doubled(emphasized(word -> word)));
```

Each wrapper transforms the output differently — one adds a border, one repeats it, one adds symbols. Composing them (via `Function.andThen`/`compose`) stacks the effects.

**→ Challenge: Decorator Studio**

---

## Chapter 6 — OOP: Classes & Objects

Concepts in this chapter: `class`, constructors, `this`, encapsulation (getters/setters), `equals`/`hashCode`/`toString`, inheritance, `super`, records, interfaces

### Lab 6.1 — Classes: Blueprints for Objects

A class bundles data and behavior. Java requires explicit access modifiers and a constructor — there's no auto-generated `__init__`.

```java
class Player {
    private String name;
    private int health;

    Player(String name, int health) {
        this.name = name;
        this.health = health;
    }

    void attack(Player other) {
        other.health -= 10;
    }
}
```

**🐍 Python vs Java:** Python's `__init__(self, name, health=100)` becomes Java's constructor `Player(String name, int health)` — no default parameter values are allowed directly (you overload the constructor instead). Python's implicit `self` becomes Java's explicit `this`, only needed to disambiguate a field from a parameter of the same name.

**Mini-Lab:** Define a `Book` class with title, author, and a method that returns a formatted string.

**→ Challenge: Class Architect**

### Lab 6.2 — Encapsulation & Object Methods

Getters/setters replace Python's `@property`. Overriding `toString()`, `equals()`, and `hashCode()` replaces Python's dunder methods.

```java
class Circle {
    private final double radius;

    Circle(double radius) { this.radius = radius; }

    double getArea() {
        return 3.14159 * radius * radius;
    }

    @Override
    public String toString() {
        return "Circle(" + radius + ")";
    }

    @Override
    public boolean equals(Object o) {
        if (!(o instanceof Circle other)) return false;
        return this.radius == other.radius;
    }

    @Override
    public int hashCode() {
        return Double.hashCode(radius);
    }
}
```

**🐍 Python vs Java:** Python's `@property def area(self): ...` becomes a plain Java method `getArea()` (by convention, not enforced) — Java has no property syntax that lets you call `circle.area` without parentheses. Python's `__repr__` maps to `toString()`; `__eq__` maps to `equals()`; there's no dunder for `__lt__`/`__add__` — instead you implement `Comparable<T>` (a `compareTo` method) for ordering, and operator overloading (`+`) doesn't exist in Java at all.

**Mini-Lab:** Extend `Circle` to implement `Comparable<Circle>`, and add a `getCircumference()` method.

**→ Challenge: Object Builder**

### Lab 6.3 — Inheritance & Records

Inheritance shares behavior; `super` calls the parent — same concept as Python, different keyword.

```java
class Enemy extends Player {
    private final int damage;

    Enemy(String name, int health, int damage) {
        super(name, health);
        this.damage = damage;
    }

    @Override
    void attack(Player other) {
        other.health -= this.damage;
    }
}
```

`record` auto-generates the constructor, accessors, `equals`, `hashCode`, and `toString` — Java's answer to `@dataclass`:

```java
record Config(int width, int height, String bgChar) {
    Config() { this(80, 24, "."); }   // custom "default" constructor
}
```

**🐍 Python vs Java:** Python's `class Enemy(Player):` becomes Java's `class Enemy extends Player` — single inheritance only, exactly like Python restricted to one base class (Java has no multiple inheritance of classes, only of interfaces). Python's `@dataclass class Config: width: int = 80` becomes Java's `record Config(int width, int height, String bgChar)`, but Java records can't give per-field default values directly in the declaration — you add an overloaded constructor instead, as shown above.

**Mini-Lab:** Use a `record` to define an `Inventory` with items (`List<String>`), capacity (`int`), and a method to check if full.

**→ Challenge: Record Designer**

### Animlab: Character Builder

Build a class hierarchy of game characters. Base class `Character` with getters for health/alive status, `Comparable` for comparison, a `record` for stats. Subclasses `Warrior`, `Mage`, `Archer` each with unique attack styles. Render stats as ASCII art.

```java
abstract class Character implements Comparable<Character> {
    boolean isAlive() { ... }
    public int compareTo(Character other) { ... }
}

record Stats(int strength, int agility, int intellect) {}
```

**→ Challenge: Character Builder**

---

## Chapter 7 — Type System

Concepts in this chapter: generics (`<T>`), bounded type parameters, wildcards (`? extends`/`? super`), sealed interfaces, `var` inference, `Optional` as a type

### Lab 7.1 — Java Was Always Statically Typed

Unlike Python (gradual typing added later via hints), Java has required types from day one — but `var` (Java 10+) reduces the verbosity for local variables.

```java
static double total(List<Double> items) {
    return items.stream().mapToDouble(Double::doubleValue).sum();
}

static Optional<String> find(String name, String defaultValue) { ... }

var scores = new ArrayList<Integer>();  // type inferred from the right side
```

**🐍 Python vs Java:** Python's optional type hints (`def total(items: list[float]) -> float:`) are advisory only — nothing stops you from passing the wrong type at runtime. Java's types (`List<Double> items`) are **enforced by the compiler** — passing a `List<String>` simply won't compile. `var` narrows the *typing gap* somewhat (you don't repeat the type on both sides), but the type is still fixed at compile time, just inferred rather than written twice.

**Mini-Lab:** Write a method that takes a `List<String>` and returns a `Map<String, Integer>` of each string's length.

**→ Challenge: Type Annotator**

### Lab 7.2 — Generics & Bounded Types

Generic methods work with any type; bounded type parameters restrict what that type must support.

```java
static <T> T first(List<T> items) {
    return items.get(0);
}

static <T extends Comparable<T>> T maxItem(List<T> items) {
    return items.stream().max(Comparable::compareTo).orElseThrow();
}
```

Interfaces define structural contracts — Java's `Protocol`-equivalent, but it must be declared explicitly (no structural typing):

```java
interface Drawable {
    String render();
}

static void display(Drawable art) {
    System.out.println(art.render());
}
```

**🐍 Python vs Java:** Python's `TypeVar('T')` and `def first(items: list[T]) -> T` map closely to Java's `<T> T first(List<T> items)`. Python's `Protocol` (structural typing — "quacks like a duck, so it fits") has **no equivalent** in Java: Java's `interface` requires **explicit** implementation (`class Foo implements Drawable`) — a class must declare it implements the interface, even if it happens to have the right methods. This is a real philosophical difference: Python trusts shape, Java trusts declared contracts.

**Mini-Lab:** Define a `Comparable`-bounded generic `maxItem` function, and a `Drawable` interface with two implementing classes.

**→ Challenge: Protocol Craft**

### Lab 7.3 — Sealed Interfaces & Advanced Patterns

`sealed` (Java 17+) restricts which classes may implement an interface — a closed, exhaustive alternative to Python's `Literal`.

```java
sealed interface Shape permits Circle, Square, Triangle {}

record Circle(double radius) implements Shape {}
record Square(double side) implements Shape {}
record Triangle(double base, double height) implements Shape {}

static double area(Shape shape) {
    return switch (shape) {
        case Circle c -> Math.PI * c.radius() * c.radius();
        case Square s -> s.side() * s.side();
        case Triangle t -> 0.5 * t.base() * t.height();
    };
}
```

Because `Shape` is `sealed`, the compiler knows these are the *only* three cases — the `switch` above needs no `default` branch.

**🐍 Python vs Java:** Python's `Literal["box", "line", "dots"]` restricts a *value*; Java's `sealed interface ... permits A, B, C` restricts *which classes can exist* — a stronger, structural guarantee the compiler actually checks (exhaustiveness in `switch`). There's no precise Python equivalent; the closest conceptual cousin is a tagged union enforced by a type checker, which Python's dynamic runtime can't fully replicate.

**Mini-Lab:** Define a sealed interface `PlayerProfile` for a player's level tier (Bronze, Silver, Gold), each with different bonus fields.

**→ Challenge: Sealed Config**

### Animlab: Type Safe Engine

Build a fully typed configuration engine. `Drawable` interface for renderable objects, a `record` for config schemas, generics for collections, `sealed` for constrained values.

```java
interface Renderable {
    String render();
}

sealed interface ConfigStyle permits Minimal, Detailed, Full {}
record Minimal() implements ConfigStyle {}
record Detailed() implements ConfigStyle {}
record Full() implements ConfigStyle {}
```

**→ Challenge: Type Safe Engine**

---

## Chapter 8 — Error Handling & Logging

Concepts in this chapter: `try`/`catch`/`finally`, checked vs unchecked exceptions, custom exceptions, try-with-resources, SLF4J logging, MDC (correlation IDs)

### Lab 8.1 — Exceptions: Graceful Failure

Handle errors where they happen, let others propagate.

```java
int result;
try {
    result = riskyOperation();
} catch (IllegalArgumentException e) {
    result = defaultValue();
} finally {
    cleanup();
}
```

**🐍 Python vs Java:** Java splits exceptions into two families Python doesn't distinguish: **checked** exceptions (like `IOException`) that the compiler *forces* you to either catch or declare with `throws`, and **unchecked** exceptions (like `IllegalArgumentException`, extending `RuntimeException`) that behave like Python's exceptions — no obligation to catch them. Python's `except...else` clause (runs only if no exception) has no Java equivalent; you simulate it with a boolean flag or restructure the code.

**Mini-Lab:** Write a safe division method that returns an `Optional<Integer>` (empty on division by zero) instead of crashing.

**→ Challenge: Safe Executor**

### Lab 8.2 — Custom Exceptions & Chaining

Domain-specific exceptions clarify intent — extend `RuntimeException` for unchecked, `Exception` for checked.

```java
class CanvasException extends RuntimeException {
    CanvasException(String message) { super(message); }
    CanvasException(String message, Throwable cause) { super(message, cause); }
}

class InvalidDimensionException extends CanvasException {
    InvalidDimensionException(String message) { super(message); }
}

throw new InvalidDimensionException("width must be positive");
```

Chain exceptions to preserve the original cause:

```java
try {
    parseConfig();
} catch (IOException e) {
    throw new CanvasException("Failed to load config", e);
}
```

**🐍 Python vs Java:** Python's `raise InvalidDimension("...") from cause` maps to Java's `throw new CanvasException("...", cause)` — the second constructor argument is the chained cause, retrievable later via `.getCause()`. Python's exception hierarchy is entirely dynamic; Java's is fixed at compile time by which class you `extends`.

**Mini-Lab:** Create an exception hierarchy for a data validation system: `ValidationException` → `TypeValidationException`, `RangeValidationException`, `FormatValidationException`.

**→ Challenge: Exception Hierarchy**

### Lab 8.3 — Logging & Correlation IDs

SLF4J (with Logback underneath) is Java's standard logging facade — the equivalent of Python's `logging` module.

```java
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;

Logger logger = LoggerFactory.getLogger(MyClass.class);

MDC.put("requestId", requestId);
logger.info("Processing canvas");
```

**🐍 Python vs Java:** Python's `logging.getLogger(__name__)` becomes Java's `LoggerFactory.getLogger(MyClass.class)` — Java loggers are typically named after the class, not the module. Python's `contextvars.ContextVar` for correlation IDs maps to Java's `MDC` (Mapped Diagnostic Context) — both attach request-scoped metadata that automatically appears in every subsequent log line.

**Mini-Lab:** Configure a Logback logger with a custom pattern that includes timestamp, level, and message. Log 3 events.

**→ Challenge: Log Builder**

### Animlab: Robust Pipeline

Build a data processing pipeline with error handling at every stage. Custom exceptions for different failure types, a collected list of errors for batch processing, structured logging with correlation IDs, graceful fallbacks.

```java
static List<Result> processBatch(List<Item> items) {
    List<Result> results = new ArrayList<>();
    List<Exception> errors = new ArrayList<>();
    for (Item item : items) {
        try {
            results.add(processOne(item));
        } catch (IllegalArgumentException e) {
            errors.add(e);
        }
    }
    if (!errors.isEmpty()) {
        throw new BatchProcessingException("Batch errors", errors);
    }
    return results;
}
```

**→ Challenge: Robust Pipeline**

---

## Chapter 9 — I/O, Files & CLI

Concepts in this chapter: `java.nio.file.Path`/`Files`, `Scanner`, Jackson (CSV/JSON), `java.util.regex`, `picocli` (CLI args)

### Lab 9.1 — Paths & File I/O with `java.nio.file`

`java.nio.file` is the modern Java way to handle files — parallel to Python's `pathlib`.

```java
Path dataDir = Path.of("data");
Files.createDirectories(dataDir);
Path file = dataDir.resolve("notes.txt");
Files.writeString(file, "Hello from Java Lab");
String content = Files.readString(file);
```

**🐍 Python vs Java:** Python's `Path("data") / "notes.txt"` becomes Java's `Path.of("data").resolve("notes.txt")` — same idea (path composition), but `/` operator overloading doesn't exist in Java. Python's `file.write_text(...)`/`file.read_text()` map almost verbatim to `Files.writeString(...)`/`Files.readString(...)`.

**Mini-Lab:** Write a method that takes a directory path, lists all `.txt` files, and returns their sizes.

**→ Challenge: File Explorer**

### Lab 9.2 — CSV, JSON & Regex

Jackson handles JSON (CSV needs a small library like `commons-csv`, since Java has no built-in CSV reader):

```java
ObjectMapper mapper = new ObjectMapper();
List<Map<String, Object>> rows = mapper.readValue(
    new File("data.json"), new TypeReference<>() {}
);
mapper.writerWithDefaultPrettyPrinter().writeValue(new File("out.json"), rows);
```

Regex for pattern matching:

```java
import java.util.regex.*;

Matcher matcher = Pattern.compile("error: (\\w+)").matcher(logLine);
if (matcher.find()) {
    String code = matcher.group(1);
}
```

**🐍 Python vs Java:** Python's built-in `csv`/`json` modules become external Jackson/`commons-csv` dependencies in Java — nothing this common ships in the JDK itself. Python's `re.search(r"error: (\w+)", line)` becomes Java's `Pattern.compile(...).matcher(line)` — note the doubled backslash (`\\w`) since Java string literals need escaping that Python's raw strings (`r"..."`) avoid.

**Mini-Lab:** Read a CSV of scores, compute averages, write results as JSON.

**→ Challenge: Data Converter**

### Lab 9.3 — CLI with picocli

`picocli` builds command-line tools with annotations — parallel to Python's `argparse`.

```java
@Command(name = "canvastool")
class CanvasTool implements Runnable {
    @Parameters(index = "0", description = "Input file")
    String input;

    @Option(names = "--format", defaultValue = "json")
    String format;

    public void run() { ... }
}
```

**🐍 Python vs Java:** Python's `argparse.ArgumentParser()` + `add_argument(...)` is imperative (build a parser object step by step); `picocli` is declarative (annotate fields, and the library builds the parser for you). Both produce `--help` text automatically and validate types.

**Mini-Lab:** Build a CLI tool that takes a file path and optional `--uppercase` flag, reads the file, and prints its content (optionally uppercased).

**→ Challenge: CLI Builder**

### Animlab: File Explorer

Build a CLI tool that explores a directory tree, analyzes CSV/JSON data files, generates a visual ASCII report, and writes the results. Uses `java.nio.file` for walking, Jackson/`commons-csv` for parsing, regex for pattern matching, `picocli` for CLI.

```java
static String explore(String path, String pattern) {
    // Walk directory, analyze files, return ASCII report
}
```

**→ Challenge: File Explorer**

---

## Chapter 10 — SQL & Databases

Concepts in this chapter: JDBC, `PreparedStatement`, transactions, Spring Data JPA / Hibernate, Flyway migrations

### Lab 10.1 — JDBC: The Raw Connection

JDBC is Java's lowest-level database API — parallel to Python's `sqlite3` module.

```java
try (Connection conn = DriverManager.getConnection("jdbc:sqlite:gallery.db")) {
    conn.createStatement().execute(
        "CREATE TABLE IF NOT EXISTS canvases (id INTEGER PRIMARY KEY, title TEXT, content TEXT)");

    PreparedStatement stmt = conn.prepareStatement(
        "INSERT INTO canvases (title, content) VALUES (?, ?)");
    stmt.setString(1, "My Art");
    stmt.setString(2, "*** Java ***");
    stmt.executeUpdate();
}
```

**🐍 Python vs Java:** Python's `sqlite3.connect(...)` with `?` placeholders maps almost exactly to JDBC's `DriverManager.getConnection(...)` with `PreparedStatement` — both use parameterized queries to avoid SQL injection. Java's try-with-resources (`try (Connection conn = ...)`) auto-closes the connection, similar to Python's `with sqlite3.connect(...) as conn:`.

**Mini-Lab:** Create a table, insert 3 rows, query them back, format as an ASCII table.

**→ Challenge: JDBC Studio**

### Lab 10.2 — Spring Data JPA: The ORM Way

Spring Data JPA (built on Hibernate) is Java's SQLAlchemy-equivalent — annotated entities, repository interfaces.

```java
@Entity
@Table(name = "canvases")
class Canvas {
    @Id @GeneratedValue
    Long id;
    String title;
    String content;
}

interface CanvasRepository extends JpaRepository<Canvas, Long> {
    List<Canvas> findByTitleContaining(String keyword);
}

// Usage:
canvasRepository.save(new Canvas("Hello", "World"));
```

**🐍 Python vs Java:** Python's SQLAlchemy `class Canvas(Base): __tablename__ = ...` with `Column(...)` becomes Java's `@Entity` annotated class with `@Id`/`@GeneratedValue`. The biggest difference: Spring Data JPA lets you **derive queries from method names** — `findByTitleContaining(keyword)` auto-generates the SQL, no query-writing needed, a level of "magic" SQLAlchemy doesn't offer out of the box.

**Mini-Lab:** Define a `User` entity with name and email, write a repository method that finds users by email domain.

**→ Challenge: ORM Designer**

### Animlab: Canvas Gallery DB

Build a database-backed gallery for ASCII art. JPA entity for artworks, Spring Data repository for queries, parameterized search, `@Transactional` for batch operations.

```java
interface CanvasRepository extends JpaRepository<Canvas, Long> {
    List<Canvas> findByTitleContainingIgnoreCase(String keyword);
}
```

**→ Challenge: Canvas Gallery**

### Lab 10.4 — Flyway Migrations

Schema evolution is version-controlled with SQL migration files — Java's Alembic-equivalent.

```bash
mkdir -p src/main/resources/db/migration
```

Migrations are plain SQL files named by version:

```sql
-- V1__create_canvases.sql
CREATE TABLE canvases (id BIGINT PRIMARY KEY, title TEXT, content TEXT);

-- V2__add_canvas_color.sql
ALTER TABLE canvases ADD COLUMN color TEXT;
```

Flyway runs automatically on Spring Boot startup, or manually:

```bash
mvn flyway:migrate
mvn flyway:info
```

**🐍 Python vs Java:** Alembic auto-generates migration scripts from model diffs (`alembic revision --autogenerate`); Flyway takes the opposite approach — you write **plain versioned SQL files** yourself (`V1__...sql`, `V2__...sql`), and Flyway just tracks which have run. Less "magic", more explicit control over the exact SQL executed.

**Mini-Lab:** Write a Flyway migration that adds a `color` column to the Canvas table, and run it.

**→ Challenge: Migration Manager**

---

## Chapter 11 — Testing

Concepts in this chapter: JUnit 5, `@Test`, `@ParameterizedTest`, Mockito mocks, AssertJ assertions, JaCoCo coverage

### Lab 11.1 — JUnit 5 Basics

JUnit discovers and runs `@Test`-annotated methods — Java's pytest-equivalent.

```java
// CanvasTest.java
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class CanvasTest {
    @Test
    void canvasCreatesBox() {
        String result = asciiCanvas("Hi");
        assertTrue(result.contains("Hi"));
        assertTrue(result.startsWith("╔"));
        assertTrue(result.endsWith("╝"));
    }
}
```

Run: `mvn test`

**🐍 Python vs Java:** pytest discovers any function named `test_*`; JUnit requires the explicit `@Test` annotation. Both frameworks auto-discover test *classes*/*files*, but JUnit's annotation-driven style is more explicit about what is and isn't a test.

**Mini-Lab:** Write 3 test methods for `asciiCanvas` from Chapter 1.

**→ Challenge: Test Basics**

### Lab 11.2 — Parameterized Tests

`@ParameterizedTest` runs the same test body across multiple inputs.

```java
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

@ParameterizedTest
@CsvSource({"A,11", "Hello,15", "'',0"})
void canvasWidth(String word, int expectedLen) {
    String result = asciiCanvas(word);
    if (!word.isEmpty()) {
        String[] lines = result.split("\n");
        assertEquals(expectedLen, lines[0].length());
    }
}
```

**🐍 Python vs Java:** pytest's `@pytest.mark.parametrize("word,expected_len", [...])` maps closely to JUnit's `@ParameterizedTest` with `@CsvSource` (or `@MethodSource` for complex objects) — same goal, slightly more ceremony to wire up the data source.

**Mini-Lab:** Write a parameterized test for `mathChain` with 5 cases.

**→ Challenge: Parameterized Forge**

### Lab 11.3 — Mockito & Property Tests

Mockito mocks dependencies; jqwik brings property-based testing to the JVM.

```java
import static org.mockito.Mockito.*;

@Test
void testLoadCanvas() {
    FileReader mockReader = mock(FileReader.class);
    when(mockReader.read()).thenReturn("test data");
    String result = loadCanvas(mockReader);
    assertEquals("test data", result);
}
```

```java
import net.jqwik.api.*;

@Property
void canvasAlwaysHasBorder(@ForAll @StringLength(min = 1, max = 20) String word) {
    String result = asciiCanvas(word);
    assertTrue(result.startsWith("╔"));
}
```

**🐍 Python vs Java:** Python's `unittest.mock.patch` decorator and Java's `Mockito.mock(...)` do the same job with different mechanics — Java mocks are explicit objects you pass in (favoring constructor/dependency injection), while Python patches modules/attributes directly. Python's `hypothesis` and Java's `jqwik` are near-identical in philosophy: both generate random inputs to test invariants (`@given` vs `@Property`/`@ForAll`).

**Mini-Lab:** Mock a database connection and test that a method handles DB errors gracefully.

**→ Challenge: Mock Test**

### Animlab: Test the Canvas

Write a comprehensive test suite for the entire canvas system. `@BeforeEach` fixtures for reusable test data, parameterized edge cases, Mockito mocks for file I/O, jqwik property tests for rendering invariants.

```java
@Property
void canvasInvariant(@ForAll @StringLength(min = 1, max = 30) String word) {
    String result = asciiCanvas(word);
    String[] lines = result.split("\n");
    assertEquals(3, lines.length);
    assertEquals(lines[0].length(), lines[1].length());
}
```

**→ Challenge: Test the Canvas**

---

## Chapter 12 — Web APIs with Spring Boot

Concepts in this chapter: `@RestController`, `@RequestBody`, dependency injection (`@Autowired`/constructor injection), `@Async`, filters/interceptors, embedded Tomcat

### Lab 12.1 — First API Endpoint

Spring Boot makes building APIs fast — Java's FastAPI-equivalent.

```java
@RestController
class CanvasController {

    record CanvasRequest(String word, String style) {}

    @PostMapping("/canvas")
    CanvasResponse createCanvas(@RequestBody CanvasRequest req) {
        return new CanvasResponse(asciiCanvas(req.word()));
    }
}
```

Run: `mvn spring-boot:run`

**🐍 Python vs Java:** FastAPI's `class CanvasRequest(BaseModel)` becomes a Spring `record CanvasRequest(String word, String style)` — both auto-validate and auto-deserialize the request body. FastAPI's `@app.post("/canvas")` becomes Spring's `@PostMapping("/canvas")`. FastAPI runs on `uvicorn`; Spring Boot embeds Tomcat directly in the JAR — no separate server process to configure.

**Mini-Lab:** Create a GET endpoint `/health` that returns `{"status": "ok"}`.

**→ Challenge: API Basics**

### Lab 12.2 — Dependency Injection & Validation

Constructor injection is Spring's idiomatic DI style — Java's `Depends()` equivalent.

```java
@RestController
class CanvasController {
    private final CanvasService canvasService;

    CanvasController(CanvasService canvasService) {   // Spring injects this automatically
        this.canvasService = canvasService;
    }

    @PostMapping("/canvas")
    ResponseEntity<CanvasResponse> createCanvas(@Valid @RequestBody CanvasRequest req) {
        return ResponseEntity.status(201).body(canvasService.create(req));
    }
}

record CanvasRequest(
    @NotBlank @Size(min = 1, max = 50) String word,
    String style
) {}
```

**🐍 Python vs Java:** FastAPI's `Depends(get_db)` (explicit, per-endpoint) becomes Spring's constructor injection (implicit, wired once per class by the framework) — Spring's IoC container resolves dependencies application-wide, rather than per-route. FastAPI's Pydantic `Field(min_length=1)` becomes Java's Bean Validation annotations (`@NotBlank`, `@Size`) directly on the record fields.

**Mini-Lab:** Add a `CanvasService` with constructor-injected dependencies, and validate that `word` is 1-50 characters.

**→ Challenge: Dependency Chain**

### Lab 12.3 — Testing the API

Spring's `TestRestTemplate`/`MockMvc` wraps HTTP calls so you can test endpoints without a running server — Java's `TestClient`-equivalent.

```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class CanvasApiTest {
    @Autowired TestRestTemplate restTemplate;

    @Test
    void canvasEndpoint() {
        var response = restTemplate.postForEntity("/canvas",
            new CanvasRequest("Test", "box"), CanvasResponse.class);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(response.getBody().canvas().contains("Test"));
    }

    @Test
    void healthEndpoint() {
        var response = restTemplate.getForEntity("/health", Map.class);
        assertEquals(HttpStatus.OK, response.getStatusCode());
    }

    @Test
    void validationError() {
        var response = restTemplate.postForEntity("/canvas",
            new CanvasRequest("", "box"), String.class);
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
    }

    @Test
    void notFound() {
        var response = restTemplate.getForEntity("/canvases/999", String.class);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }
}
```

**🐍 Python vs Java:** FastAPI's `TestClient` wraps `httpx` and runs entirely in-process without a network call. Spring's `TestRestTemplate` (with `RANDOM_PORT`) actually **starts a real embedded server** on a random port for the test — slightly heavier, but tests the full HTTP stack end to end. `MockMvc` is Spring's lighter, in-process alternative closer to FastAPI's `TestClient`.

**Mini-Lab:** Write `TestRestTemplate` tests for all CRUD endpoints in the Canvas API — test 201 on create, 200 on read, 404 on missing, 400 on invalid input.

**→ Challenge: API Test Suite**

---

## Chapter 13 — Concurrency

Concepts in this chapter: `Thread`, `ExecutorService`, `CompletableFuture`, `Future.get(timeout)`, virtual threads (Java 21), `Semaphore`

### Lab 13.1 — Threads & CompletableFuture Basics

Threads run concurrently and, unlike Python's GIL-bound threads, can run **in true parallel** on multiple CPU cores.

```java
CompletableFuture<String> fetchData(String url) {
    return CompletableFuture.supplyAsync(() -> {
        sleep(1000);  // simulate IO
        return "data from " + url;
    });
}

void main() throws Exception {
    String result = fetchData("https://example.com").get();
    System.out.println(result);
}
```

**🐍 Python vs Java:** Python's `async def`/`await` (cooperative, single-threaded concurrency due to the GIL) is philosophically different from Java's `Thread`/`CompletableFuture` (genuine OS-level parallelism, no GIL). Python's `asyncio.run(main())` starts an event loop; Java's `CompletableFuture` schedules work onto a thread pool. The mental model shift: Python concurrency is about *not blocking a single thread*; Java concurrency is about *actually running things in parallel*.

**Mini-Lab:** Write 3 methods that each simulate a delay and return a message. Run them sequentially vs via `CompletableFuture` to see the time difference.

**→ Challenge: Async Basics**

### Lab 13.2 — Concurrency: `allOf` & Virtual Threads

Run multiple tasks concurrently with `CompletableFuture.allOf`, or use Java 21's lightweight virtual threads:

```java
CompletableFuture<String> f1 = fetchData("url1");
CompletableFuture<String> f2 = fetchData("url2");
CompletableFuture<String> f3 = fetchData("url3");
CompletableFuture.allOf(f1, f2, f3).join();

// Virtual threads (Java 21+) — cheap, can spawn millions:
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    executor.submit(() -> fetchData("url1").join());
    executor.submit(() -> fetchData("url2").join());
}
```

**🐍 Python vs Java:** Python's `asyncio.gather(...)` maps to Java's `CompletableFuture.allOf(...)`. Python's `asyncio.TaskGroup` (3.11+, structured concurrency) has a close cousin in Java's virtual threads with `StructuredTaskScope` (preview API) — both aim to make concurrent code read like sequential code while auto-cancelling siblings on failure.

**Mini-Lab:** Use `CompletableFuture.allOf` to render 5 canvases concurrently, each with a simulated delay.

**→ Challenge: Concurrent Renderer**

### Lab 13.3 — Advanced Patterns

`Semaphore` for rate limiting; `CompletableFuture.supplyAsync` with a custom executor for CPU-bound work:

```java
Semaphore sem = new Semaphore(3);

CompletableFuture<String> limitedFetch(String url) {
    return CompletableFuture.supplyAsync(() -> {
        try {
            sem.acquire();
            return fetchData(url).join();
        } catch (InterruptedException e) {
            throw new RuntimeException(e);
        } finally {
            sem.release();
        }
    });
}
```

**🐍 Python vs Java:** `asyncio.Semaphore` and Java's `java.util.concurrent.Semaphore` work almost identically — both cap how many concurrent operations run at once. Python's `asyncio.to_thread(...)` (escape the event loop for CPU-bound work) has a rough Java parallel in submitting to a dedicated `ExecutorService` with a fixed thread pool sized to your CPU count.

**Mini-Lab:** Write a method that processes 10 items with a `Semaphore(2)` to limit concurrency, timing each batch.

**→ Challenge: Semaphore Limiter**

### Animlab: Async Canvas Renderer

Render multiple canvases concurrently using `CompletableFuture` and virtual threads. `allOf` for waiting on all results, `Semaphore` for rate limiting, a dedicated executor for CPU-bound rendering, `.get(timeout, unit)` for slow operations.

```java
List<String> renderGallery(List<String> words) {
    Semaphore sem = new Semaphore(3);
    var futures = words.stream()
        .map(word -> renderOne(word, sem))
        .toList();
    return futures.stream().map(CompletableFuture::join).toList();
}
```

**→ Challenge: Async Canvas Renderer**

---

## Chapter 13B — WebSockets & Real-Time

Concepts in this chapter: Spring `WebSocketHandler`, session management, broadcast pattern, connection lifecycle

### Lab 13B.1 — WebSocket Server

Spring's `WebSocketHandler` provides server-side WebSocket support.

```java
class EchoHandler extends TextWebSocketHandler {
    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        session.sendMessage(new TextMessage("Echo: " + message.getPayload()));
    }
}

@Configuration
@EnableWebSocket
class WebSocketConfig implements WebSocketConfigurer {
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(new EchoHandler(), "/ws/echo");
    }
}
```

**🐍 Python vs Java:** Python's `websockets` library uses a single `async def handler(websocket)` function with `async for message in websocket`. Spring's approach is class-based — you extend `TextWebSocketHandler` and override lifecycle methods (`handleTextMessage`, `afterConnectionEstablished`, `afterConnectionClosed`), then register the handler with a path via `@Configuration`.

**Mini-Lab:** Create a WebSocket echo server. Connect with a WebSocket client, send a message, verify the echo response.

### Lab 13B.2 — Broadcast Pattern

Real-time apps need to broadcast messages to all connected clients — track sessions in a thread-safe collection.

```java
class ChatHandler extends TextWebSocketHandler {
    private final Set<WebSocketSession> sessions = ConcurrentHashMap.newKeySet();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        sessions.add(session);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        for (WebSocketSession s : sessions) {
            if (!s.equals(session) && s.isOpen()) {
                s.sendMessage(message);
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        sessions.remove(session);
    }
}
```

**🐍 Python vs Java:** Python's `websockets.broadcast(connected - {websocket}, message)` is one line; Java's version needs an explicit loop over a thread-safe `Set` (`ConcurrentHashMap.newKeySet()`, since multiple client threads mutate it concurrently) — a reminder that Java's true multithreading requires you to think about thread safety even in "simple" broadcast logic, where Python's single-threaded event loop sidesteps the issue entirely.

**Mini-Lab:** Build a chat room where every connected client receives messages from all other clients.

**→ Challenge: Real-Time Chat**

---

## Chapter 14 — Security

Concepts in this chapter: SQL injection prevention, Bean Validation, path traversal prevention, secret management, dependency auditing, Spring Security + JWT

### Lab 14.1 — Injection Prevention

Never build SQL with string concatenation — always use `PreparedStatement` parameters.

```java
// BAD — SQL injection vulnerability:
String query = "SELECT * FROM users WHERE name = '" + name + "'";

// GOOD — parameterized:
PreparedStatement stmt = conn.prepareStatement("SELECT * FROM users WHERE name = ?");
stmt.setString(1, name);
```

**🐍 Python vs Java:** Identical principle, identical fix — Python's `cursor.execute(query, (name,))` and Java's `stmt.setString(1, name)` both separate the query structure from user data so it can never be interpreted as SQL. If you're using Spring Data JPA, this is handled for you automatically by the framework.

**Mini-Lab:** Fix a vulnerable query method that concatenates user input directly into SQL.

**→ Challenge: Injection Guard**

### Lab 14.2 — Input Validation & Secrets

Bean Validation annotations validate inputs; secrets come from environment variables or a config server.

```java
record CanvasRequest(
    @NotBlank @Size(min = 1, max = 50) @Pattern(regexp = "^[a-zA-Z ]+$") String word
) {}

// Secrets from environment (application.yml or System.getenv):
String databaseUrl = System.getenv("DATABASE_URL");
if (databaseUrl == null) {
    throw new IllegalStateException("DATABASE_URL not set");
}
```

**🐍 Python vs Java:** Pydantic's `Field(min_length=1, max_length=50, pattern=r"...")` maps directly to Java's `@Size`/`@Pattern` annotations. Python's `os.getenv(...)` becomes Java's `System.getenv(...)` — same idea, same discipline of never hardcoding secrets.

**Mini-Lab:** Add validation to a method that takes a filename — reject paths with `..` or `/` to prevent path traversal.

**→ Challenge: Validation Shield**

### Lab 14.3 — Dependency Auditing

Scan dependencies for known vulnerabilities with OWASP Dependency-Check.

```bash
mvn org.owasp:dependency-check-maven:check
```

Integrate into CI/CD:

```yaml
- name: Security audit
  run: mvn org.owasp:dependency-check-maven:check
```

**🐍 Python vs Java:** Python's `pip-audit`/`safety` and Java's OWASP Dependency-Check plugin serve the same purpose — scanning your dependency tree against known CVE databases — just wired in via Maven/Gradle rather than pip.

**Mini-Lab:** Run OWASP Dependency-Check on a project and interpret the report (or simulate the audit check in code).

**→ Challenge: Security Audit**

### Animlab: Secure Gallery

Harden the Canvas API: parameterized queries everywhere, Bean Validation on every input, secrets via environment variables (never hardcoded), CORS whitelist, dependency audit as a CI step.

```java
record SearchRequest(@NotBlank @Size(min = 1, max = 100) String q) {}
```

**→ Challenge: Secure Gallery**

### Lab 14.4 — JWT Authentication

Add token-based auth to the Canvas API using Spring Security and the `jjwt` library.

```java
@Service
class TokenService {
    private final SecretKey key = Keys.hmacShaKeyFor(
        System.getenv("JWT_SECRET").getBytes());

    String createAccessToken(String userId) {
        return Jwts.builder()
            .subject(userId)
            .expiration(new Date(System.currentTimeMillis() + 30 * 60 * 1000))
            .signWith(key)
            .compact();
    }

    String validateAndGetUserId(String token) {
        Claims claims = Jwts.parser().verifyWith(key).build()
            .parseSignedClaims(token).getPayload();
        return claims.getSubject();
    }
}

@Service
class PasswordService {
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    String hash(String password) { return encoder.encode(password); }
    boolean verify(String plain, String hashed) { return encoder.matches(plain, hashed); }
}
```

**🐍 Python vs Java:** `python-jose`'s `jwt.encode(data, secret, algorithm="HS256")` maps to Java's `Jwts.builder()...signWith(key).compact()`, and `passlib`'s `CryptContext(schemes=["bcrypt"])` maps to Spring Security's `BCryptPasswordEncoder`. The concepts — sign, verify, expire, hash-and-check — are identical; only the library API shape differs.

**Mini-Lab:** Add `TokenService` and `PasswordService` to the Canvas API, protecting the create-canvas endpoint behind a valid JWT.

**→ Challenge: JWT Gatekeeper**

---

## Chapter 15 — Production & DevOps

Concepts in this chapter: Maven/Gradle build lifecycle, Docker multi-stage builds, GitHub Actions CI/CD, `application.yml` profiles, JVM tuning

### Lab 15.1 — Build Lifecycle

Maven (or Gradle) compiles, tests, and packages your app into a runnable JAR.

```bash
mvn clean package        # compile, test, produce target/app.jar
mvn spring-boot:run       # run directly without packaging
java -jar target/app.jar  # run the packaged JAR
```

**🐍 Python vs Java:** Python ships as source and needs an interpreter + dependencies installed on the target machine (`pip install -r requirements.txt`). Java compiles to a single self-contained JAR (with Spring Boot's "fat JAR" packaging, dependencies included) — you only need a JVM on the target, nothing else installed.

**Mini-Lab:** Package the Canvas API into a runnable JAR and start it with `java -jar`.

**→ Challenge: Build Pipeline**

### Lab 15.2 — Docker & Multi-Stage Builds

Multi-stage builds keep the final image small by separating the build environment from the runtime.

```dockerfile
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY . .
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
```

**🐍 Python vs Java:** Both ecosystems use multi-stage Docker builds for the same reason — keep build tools (Maven, pip, compilers) out of the final runtime image. Java's final image only needs a JRE (not a full JDK); Python's final image only needs the interpreter plus installed packages, not build tooling like `gcc`.

**Mini-Lab:** Write a multi-stage Dockerfile for the Canvas API and build/run the image locally.

**→ Challenge: Container Builder**

### Lab 15.3 — CI/CD & Profiles

GitHub Actions runs your build/test pipeline; `application.yml` profiles separate dev/staging/prod config.

```yaml
# .github/workflows/ci.yml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { java-version: '21', distribution: 'temurin' }
      - run: mvn clean verify
```

```yaml
# application-prod.yml
spring:
  datasource:
    url: ${DATABASE_URL}
logging:
  level:
    root: WARN
```

**🐍 Python vs Java:** Python typically manages environments with `pydantic-settings` reading `.env` files per environment. Spring Boot's profile system (`application-{profile}.yml`, activated via `SPRING_PROFILES_ACTIVE=prod`) achieves the same environment-specific config, just with YAML instead of `.env` key-value pairs.

**Mini-Lab:** Set up GitHub Actions to run `mvn clean verify` on every push, and create `application-dev.yml`/`application-prod.yml` profiles.

**→ Challenge: CI/CD Pipeline**

### Animlab: Full Deployment Pipeline

Combine everything: multi-stage Docker build, GitHub Actions CI that runs tests and builds the image, environment-specific profiles, and a `docker-compose.yml` that runs the app plus its database together.

```yaml
services:
  app:
    build: .
    ports: ["8080:8080"]
    environment:
      SPRING_PROFILES_ACTIVE: prod
    depends_on: [db]
  db:
    image: postgres:16
```

**→ Challenge: Full Deployment Pipeline**

---

## Chapter 16 — Fullstack Bridge: Frontend Meets Backend

Concepts in this chapter: CORS configuration, serving static frontend assets, `fetch`-to-Spring-Boot communication, structured error responses

### Lab 16.1 — CORS Configuration

Browsers block cross-origin requests by default — configure Spring to allow your frontend's origin.

```java
@Configuration
class CorsConfig implements WebMvcConfigurer {
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("http://localhost:3000")
            .allowedMethods("GET", "POST", "PUT", "DELETE");
    }
}
```

**🐍 Python vs Java:** FastAPI's `CORSMiddleware` (add once at app creation) and Spring's `WebMvcConfigurer.addCorsMappings` do the same job — whitelist origins/methods for cross-origin requests. Both need explicit configuration; neither allows cross-origin requests by default.

**Mini-Lab:** Configure CORS so a frontend running on `localhost:3000` can call the Canvas API.

**→ Challenge: CORS Bridge**

### Lab 16.2 — Structured Error Responses

Consistent JSON error shapes make frontend error handling predictable — use `@ExceptionHandler` / `@ControllerAdvice`.

```java
@ControllerAdvice
class GlobalExceptionHandler {
    @ExceptionHandler(ValidationException.class)
    ResponseEntity<Map<String, String>> handleValidation(ValidationException e) {
        return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }
}
```

```javascript
// Frontend fetch + error handling:
const response = await fetch("/api/canvas", { method: "POST", body: JSON.stringify(data) });
if (!response.ok) {
    const { error } = await response.json();
    showError(error);
}
```

**🐍 Python vs Java:** FastAPI's global exception handlers (`@app.exception_handler(...)`) map to Spring's `@ControllerAdvice` + `@ExceptionHandler` — both centralize error formatting so every endpoint returns the same JSON error shape, instead of leaking stack traces to the client.

**Mini-Lab:** Add a global exception handler that converts every `ValidationException` into a consistent `{"error": "..."}` JSON response.

**→ Challenge: Error Bridge**

### Animlab: Fullstack Checklist

| Layer | Java Tool | Purpose |
|-------|-----------|---------|
| Backend | Spring Boot + Spring Data JPA | REST API + ORM models + migrations |
| Frontend | HTML/CSS/JS (or Vue/React) | UI that consumes the API |
| Bridge | `fetch` + CORS config | HTTP communication + security |
| Errors | `@ControllerAdvice` + structured JSON | Consistent error UX |
| Deploy | Docker Compose | One command: everything runs |

---

## Chapter 17 — Caching & Background Jobs

Concepts in this chapter: Spring's `@Cacheable`, Caffeine (in-process cache), Redis (distributed cache), `@Async`, Spring's `TaskExecutor`, idempotency

### Lab 17.1 — In-Process Caching with Caffeine

`@Cacheable` memoizes method results in memory, backed by Caffeine — Java's `lru_cache`-equivalent, but framework-managed.

```java
@Service
class RenderService {
    @Cacheable("canvasRenders")
    String expensiveRender(String word, String style) {
        return asciiCanvas(word);  // only computed once per (word, style)
    }
}
```

Configure Caffeine's size/expiry in `application.yml`:

```yaml
spring:
  cache:
    caffeine:
      spec: maximumSize=128,expireAfterWrite=10m
```

**🐍 Python vs Java:** Python's `@lru_cache(maxsize=128)` is a decorator you apply directly to a function. Java's `@Cacheable("canvasRenders")` requires Spring's caching abstraction to be enabled (`@EnableCaching`) and the method to be called through a Spring-managed bean (proxy-based — calling the method from *within the same class* bypasses the cache, a common gotcha with no Python parallel).

**Mini-Lab:** Add `@Cacheable` to a method that computes canvas dimensions from a word, and verify with repeated calls that the underlying logic only runs once.

**→ Challenge: Cache Layer**

### Lab 17.2 — Redis: The Distributed Cache

Redis shares a cache across every server instance — essential once you scale beyond one process.

```java
@Service
class GalleryService {
    private final RedisTemplate<String, String> redis;
    private final ObjectMapper mapper = new ObjectMapper();

    List<Canvas> getGallery(Long userId) throws Exception {
        String key = "gallery:" + userId;
        String cached = redis.opsForValue().get(key);
        if (cached != null) {
            return mapper.readValue(cached, new TypeReference<>() {});
        }
        List<Canvas> data = queryGalleryFromDb(userId);
        redis.opsForValue().set(key, mapper.writeValueAsString(data), Duration.ofSeconds(60));
        return data;
    }

    void invalidateGallery(Long userId) {
        redis.delete("gallery:" + userId);
    }
}
```

**🐍 Python vs Java:** The cache-aside pattern — check cache, miss, load, write back, invalidate on write — is identical in both languages. Python's `redis-py` (`r.get`/`r.setex`) and Java's `RedisTemplate` (`opsForValue().get`/`.set(key, value, ttl)`) are near 1:1 translations of the same API shape.

**Mini-Lab:** Wrap `getGallery` in a Redis cache-aside pattern with a 60-second TTL, and call `invalidateGallery` whenever a canvas is created or deleted.

**→ Challenge: Redis Cache**

### Lab 17.3 — Background Jobs: `@Async`

`@Async` runs a method on a separate thread pool, returning immediately — Java's `BackgroundTasks`-equivalent.

```java
@Service
class NotificationService {
    @Async
    void sendConfirmationEmail(String email, Long canvasId) {
        System.out.println("Emailing " + email + ": canvas " + canvasId + " created");
    }
}

@RestController
class CanvasController {
    private final NotificationService notifications;

    @PostMapping("/api/canvases")
    Canvas createCanvas(@RequestBody CanvasRequest req) {
        Canvas canvas = save(req);
        notifications.sendConfirmationEmail(currentUserEmail, canvas.getId());  // fires and returns immediately
        return canvas;
    }
}
```

For heavier, distributed, retryable jobs, Spring Batch or a message queue (RabbitMQ/Kafka) plays the role Python's Celery does.

**🐍 Python vs Java:** FastAPI's `BackgroundTasks.add_task(...)` and Spring's `@Async` both fire-and-forget work after the response is sent. For Celery's role (distributed task queues with retries across multiple workers), Java reaches for Spring Batch, RabbitMQ listeners, or Kafka consumers — heavier infrastructure with no single 1:1 library match.

**Mini-Lab:** Use `@Async` to log every canvas creation to a file without blocking the response.

**→ Challenge: Job Queue**

### Animlab: Async Gallery Pipeline

Combine everything: cache the gallery listing in Redis with a short TTL, invalidate it on every write, and fire background notifications via `@Async` so the API responds instantly while extra work happens off the request thread.

```java
@PostMapping("/api/canvases")
ResponseEntity<Canvas> createCanvas(@RequestBody CanvasRequest req) {
    Canvas canvas = save(req);
    galleryService.invalidateGallery(currentUser.getId());
    notifications.sendConfirmationEmail(currentUser.getEmail(), canvas.getId());
    return ResponseEntity.status(201).body(canvas);
}
```

**→ Challenge: Async Gallery Pipeline**

---

## Chapter 18 — API Design at Scale

Concepts in this chapter: `Pageable`/pagination, API versioning, rate limiting (Bucket4j), idempotency keys

### Lab 18.1 — Pagination

Spring Data's `Pageable` handles offset-based pagination out of the box; cursor pagination needs a manual query.

```java
// Offset-based, built into Spring Data:
@GetMapping("/api/canvases")
Page<Canvas> listCanvases(Pageable pageable) {
    return canvasRepository.findAll(pageable);
    // returns {content, totalElements, totalPages, number, size}
}

// Cursor-based (stable under concurrent writes):
@GetMapping("/api/canvases/feed")
Map<String, Object> feed(@RequestParam(required = false) Long cursor, @RequestParam(defaultValue = "20") int limit) {
    List<Canvas> items = cursor == null
        ? canvasRepository.findTop20ByOrderByIdDesc()
        : canvasRepository.findTop20ByIdLessThanOrderByIdDesc(cursor);
    Long nextCursor = items.isEmpty() ? null : items.get(items.size() - 1).getId();
    return Map.of("items", items, "nextCursor", nextCursor);
}
```

**🐍 Python vs Java:** FastAPI/SQLAlchemy pagination is hand-rolled with `.offset()`/`.limit()`; Spring Data's `Pageable` parameter is **auto-bound from query params** (`?page=0&size=20`) and returns a rich `Page<T>` object with metadata (total count, total pages) built in — less boilerplate for the offset case, though cursor pagination still needs a manual query in both.

**Mini-Lab:** Add cursor-based pagination to `/api/canvases/feed`, returning a `nextCursor` the client can pass back for the following page.

**→ Challenge: Pager**

### Lab 18.2 — Versioning & OpenAPI Docs

URL-path versioning keeps old clients working while you evolve the API; springdoc generates OpenAPI docs automatically.

```java
@RestController
@RequestMapping("/api/v1")
class CanvasControllerV1 {
    @GetMapping("/canvases/{id}")
    Map<String, Object> getCanvas(@PathVariable Long id) {
        return Map.of("id", id, "title", "...");
    }
}

@RestController
@RequestMapping("/api/v2")
class CanvasControllerV2 {
    @GetMapping("/canvases/{id}")
    Map<String, Object> getCanvas(@PathVariable Long id) {
        return Map.of("id", id, "title", "...", "createdAt", "...", "tags", List.of());
    }
}
```

**🐍 Python vs Java:** FastAPI's `APIRouter(prefix="/api/v1")` and Spring's `@RequestMapping("/api/v1")` on separate controller classes solve versioning identically. `springdoc-openapi` auto-generates the same interactive Swagger UI that FastAPI ships with by default — in Spring it's an added dependency, not built in.

**Mini-Lab:** Version the canvas API to `v2` by adding a new optional `tags` field, while keeping `v1` responses unchanged for existing clients.

**→ Challenge: Version Control**

### Lab 18.3 — Rate Limiting & Idempotency

Bucket4j implements token-bucket rate limiting, backed by Redis so limits hold across multiple instances.

```java
@Service
class RateLimiterService {
    private final ProxyManager<String> buckets;  // backed by Redis

    boolean tryConsume(String userId) {
        Bucket bucket = buckets.builder().build(userId, () ->
            BucketConfiguration.builder()
                .addLimit(Bandwidth.simple(10, Duration.ofMinutes(1)))
                .build());
        return bucket.tryConsume(1);
    }
}

@PostMapping("/api/canvases")
ResponseEntity<?> createCanvas(@RequestBody CanvasRequest req, @AuthenticationPrincipal User user) {
    if (!rateLimiter.tryConsume(user.getId().toString())) {
        return ResponseEntity.status(429).body(Map.of("error", "Rate limit exceeded"));
    }
    return ResponseEntity.status(201).body(save(req));
}
```

Idempotency keys prevent duplicate work on retried requests — same Redis-backed pattern in both languages:

```java
@PostMapping("/api/canvases")
ResponseEntity<?> createCanvas(@RequestBody CanvasRequest req, @RequestHeader("Idempotency-Key") String key) {
    String existing = redis.opsForValue().get("idem:" + key);
    if (existing != null) {
        return ResponseEntity.ok(mapper.readValue(existing, Canvas.class));
    }
    Canvas result = save(req);
    redis.opsForValue().set("idem:" + key, mapper.writeValueAsString(result), Duration.ofHours(1));
    return ResponseEntity.status(201).body(result);
}
```

**🐍 Python vs Java:** Both languages solve rate limiting the same way at scale — a token bucket counter in Redis, shared across instances. Python often hand-rolls this with `INCR`/`EXPIRE`; Java's Bucket4j wraps the same idea in a dedicated library with configurable bandwidth strategies.

**Mini-Lab:** Add per-user rate limiting (10 requests/minute) to canvas creation, and support an `Idempotency-Key` header so retried POSTs don't create duplicates.

**→ Challenge: Rate Limiter**

### Animlab: Public API Gateway

Combine pagination, versioning, rate limiting, and idempotency into a public-facing canvas API ready for external developers.

```java
@GetMapping("/api/v2/canvases")
Page<Canvas> listCanvasesV2(Pageable pageable, @AuthenticationPrincipal User user) {
    if (!rateLimiter.tryConsume(user.getId().toString())) {
        throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
    }
    return canvasRepository.findAll(pageable);
}
```

**→ Challenge: Public API Gateway**

---

## Chapter 19 — Observability & Monitoring

Concepts in this chapter: Spring Boot Actuator (`/health`, `/ready`), Micrometer + Prometheus metrics, distributed tracing (Micrometer Tracing)

### Lab 19.1 — Health & Readiness Probes

Spring Boot Actuator ships `/actuator/health` with liveness/readiness groups out of the box.

```yaml
management:
  endpoint:
    health:
      probes:
        enabled: true
  health:
    readinessstate:
      enabled: true
```

```java
@Component
class RedisHealthIndicator implements HealthIndicator {
    public Health health() {
        try {
            redisTemplate.getConnectionFactory().getConnection().ping();
            return Health.up().build();
        } catch (Exception e) {
            return Health.down(e).build();
        }
    }
}
```

**🐍 Python vs Java:** FastAPI requires you to hand-write both `/health` and `/ready` endpoints. Spring Boot Actuator gives you `/actuator/health/liveness` and `/actuator/health/readiness` **for free**, and you only add custom `HealthIndicator` beans (like the Redis check above) for dependency-specific checks — noticeably less boilerplate than the Python version.

**Mini-Lab:** Add a custom `HealthIndicator` that checks Redis connectivity and contributes to the overall readiness status.

**→ Challenge: Probe Builder**

### Lab 19.2 — Metrics with Micrometer & Prometheus

Micrometer is Java's metrics facade; the Prometheus registry exposes `/actuator/prometheus` for scraping.

```yaml
management:
  endpoints:
    web:
      exposure:
        include: prometheus
```

Custom application metrics:

```java
@Service
class RenderService {
    private final Counter canvasesCreated;

    RenderService(MeterRegistry registry) {
        this.canvasesCreated = Counter.builder("canvases_created_total").register(registry);
    }

    Canvas createCanvas(CanvasRequest req) {
        Canvas canvas = save(req);
        canvasesCreated.increment();
        return canvas;
    }
}
```

**🐍 Python vs Java:** `prometheus-fastapi-instrumentator` auto-instruments request count/latency in Python; Spring Boot Actuator + Micrometer does the same automatically once the Prometheus dependency is on the classpath — both expose a `/metrics`-style endpoint. Custom counters (`prometheus_client.Counter` vs Micrometer's `Counter.builder(...).register(registry)`) are near-identical in usage.

**Mini-Lab:** Expose request-count and latency metrics at `/actuator/prometheus`, plus a custom counter for canvases created.

**→ Challenge: Metrics Exporter**

### Lab 19.3 — Distributed Tracing

Micrometer Tracing (with a Zipkin/OTLP exporter) traces a request across method and service boundaries.

```java
@Service
class RenderService {
    private final Tracer tracer;

    String renderCanvas(String word) {
        Span span = tracer.nextSpan().name("render_canvas").start();
        try (Tracer.SpanInScope ws = tracer.withSpan(span)) {
            span.tag("word", word);
            String result = asciiCanvas(word);
            span.tag("outputLength", String.valueOf(result.length()));
            return result;
        } finally {
            span.end();
        }
    }
}
```

**🐍 Python vs Java:** Python's OpenTelemetry SDK and Java's Micrometer Tracing solve the same problem — both are built on the OpenTelemetry standard under the hood, so traces from a Java Spring service and a Python FastAPI service can appear in the *same* trace view if they're part of one request chain, which is genuinely useful in mixed-language microservice systems.

**Mini-Lab:** Add a trace span around the canvas render method and export spans to the console (or Zipkin) to see the timing breakdown.

**→ Challenge: Trace It**

### Animlab: Observable Canvas Service

Combine Actuator health probes, Micrometer/Prometheus metrics, and tracing so the canvas service is fully visible to an operator watching it in production.

```java
@Component
class ReadinessCheck implements HealthIndicator {
    public Health health() {
        Span span = tracer.nextSpan().name("readiness_check").start();
        // check db + redis, increment health-check counter
        span.end();
        return Health.up().build();
    }
}
```

**→ Challenge: Observable Service**

---

## Chapter 20 — Environments, Packaging & Tooling

Concepts in this chapter: Maven/Gradle, SDKMAN (JDK version management), Checkstyle/SpotBugs, `pre-commit`/Git hooks, dependency management (`dependencyManagement`/BOMs)

### Lab 20.1 — Build Tools & JDK Versions

Maven (`pom.xml`) or Gradle (`build.gradle`) declare dependencies and drive the build — Java's equivalent of `requirements.txt`/`pyproject.toml`. SDKMAN manages multiple JDK versions on one machine.

```bash
sdk install java 21.0.2-tem
sdk use java 21.0.2-tem

mvn clean install     # or: ./gradlew build
```

```xml
<!-- pom.xml -->
<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
  </dependency>
</dependencies>
```

**🐍 Python vs Java:** Python's `venv` isolates *dependencies* per project, but the interpreter version is usually managed separately (`pyenv`). Java's Maven/Gradle isolate dependencies **per project by design** (no shared global install directory to pollute), while SDKMAN plays `pyenv`'s role for switching JDK versions. There's no Java equivalent of accidentally installing a package "globally" the way `pip install` without a venv can.

**Mini-Lab:** Set up a Maven project for the canvas project, declare its dependencies in `pom.xml`, and build it with `mvn clean package`.

**→ Challenge: Env Isolation**

### Lab 20.2 — Modern Tooling: Checkstyle, SpotBugs, Spotless

`Checkstyle` enforces style rules, `SpotBugs` finds bugs statically, `Spotless` auto-formats — Java's `ruff`/`mypy` equivalents.

```xml
<!-- pom.xml plugin config -->
<plugin>
  <groupId>com.diffplug.spotless</groupId>
  <artifactId>spotless-maven-plugin</artifactId>
</plugin>
<plugin>
  <groupId>com.github.spotbugs</groupId>
  <artifactId>spotbugs-maven-plugin</artifactId>
</plugin>
```

```bash
mvn spotless:apply     # auto-format, like `ruff format`
mvn spotbugs:check      # static analysis, like `mypy`
mvn checkstyle:check     # style rules
```

**🐍 Python vs Java:** `ruff` combines linting + formatting in one fast tool; Java typically splits this across three plugins (`Spotless` for formatting, `Checkstyle` for style, `SpotBugs` for bug-pattern detection) since no single dominant all-in-one tool has emerged yet in the JVM ecosystem the way `ruff` has for Python.

**Mini-Lab:** Set up Spotless and SpotBugs for the canvas project and fix every issue they report.

**→ Challenge: Tooling Setup**

### Lab 20.3 — Git Hooks

Java has no native `pre-commit` framework, but the same pattern works via Maven plugins bound to a Git hook script.

```bash
# .git/hooks/pre-commit
#!/bin/sh
mvn -q spotless:check spotbugs:check test
```

```bash
chmod +x .git/hooks/pre-commit
```

**🐍 Python vs Java:** Python's `pre-commit` framework (`.pre-commit-config.yaml`, `pre-commit install`) is a dedicated, shareable hook manager. Java has no equally popular direct equivalent — teams typically wire a plain shell script into `.git/hooks/pre-commit` that runs the same Maven/Gradle checks, which is more manual but achieves the same "block bad commits" outcome.

**Mini-Lab:** Add a Git pre-commit hook that blocks a commit if Spotless, SpotBugs, or any test fails.

**→ Challenge: Guard the Gate**

### Animlab: Developer Experience Kit

Package a complete setup so any new contributor can clone the repo and be productive in minutes — SDKMAN-pinned JDK version, Maven wrapper (`./mvnw`, no local Maven install needed), formatting/linting, and Git hooks all wired together.

```bash
# One command to set up everything:
./mvnw clean install
# → downloads the exact Maven version, builds, runs Spotless + SpotBugs + tests
```

**→ Challenge: Developer Experience Kit**