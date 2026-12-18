# PHP Lab

## Chapter 1 — First Light

Welcome to the PHP Lab. Every tool you learn here produces something you can see, touch, and remix. This isn't a lecture — it's a workshop. By the end you'll have built a real PHP backend that a JavaScript frontend talks to over the wire.

---

### Lab 1.1 — First Signal: `echo`

Your first tool is `echo`. It sends text to the output — your window into what PHP is doing.

```php
<?php
echo "Hello, PHP Lab!";
```

`echo` can take multiple comma-separated arguments, and `print_r`/`var_dump` reveal structure:

```php
<?php
echo "Hello", " ", "PHP", " ", "Lab";
// Hello PHP Lab

echo "Loading...";
echo "Done";
// Loading...Done
```

**Mini-Lab:** Echo a row of 5 symbols using string concatenation to create a pattern.

```
# > # > #
```

**→ Challenge: First Light**

---

### Lab 1.2 — Variables: Your Lab Notebook

Variables store values so you can reuse and transform them. Every PHP variable starts with `$`.

```php
<?php
$name = "PHP";
$age = 30;
$version = 8.3;
```

PHP uses `$camelCase` or `$snake_case` for variable names (community leans `$camelCase` in OOP code, `$snake_case` in procedural). A variable holds whatever you assign — no type declaration required.

```php
<?php
$message = "hello";
$message = strtoupper($message); // now "HELLO"
```

Swap two variables using a temporary or list assignment:

```php
<?php
[$a, $b] = [$b, $a];
```

**Mini-Lab:** Declare 3 variables (string, int, float) and echo them inside a double-quoted string with interpolation.

```
Language: PHP | Age: 30 | Version: 8.3
```

**→ Challenge: Variable Canvas**

---

### Lab 1.3 — Types: The Material Palette

Every value in PHP has a type. `gettype()` and `var_dump()` reveal what you're working with.

| Type | Example | `gettype()` says |
|------|---------|-------------------|
| `int` | `42` | `integer` |
| `float` | `3.14` | `double` |
| `string` | `"hello"` | `string` |
| `bool` | `true` | `boolean` |
| `null` | `null` | `NULL` |
| `array` | `[1,2,3]` | `array` |

Convert between types with casts or functions:

```php
<?php
(string) 42;     // "42"
(int) "42";      // 42
(float) 3;        // 3.0
(bool) 1;         // true
settype($x, "integer");
```

**Mini-Lab:** Create 5 variables of different types, then echo the type name of each using `gettype()`.

**→ Challenge: Type Lab**

---

### Lab 1.4 — Arithmetic: The Transformation Engine

PHP's arithmetic operators turn numbers into new numbers.

| Op | Meaning | Example |
|----|---------|---------|
| `+` | add | `5 + 3` → `8` |
| `-` | subtract | `5 - 3` → `2` |
| `*` | multiply | `5 * 3` → `15` |
| `/` | divide | `5 / 2` → `2.5` |
| `intdiv()` | int divide | `intdiv(5, 2)` → `2` |
| `%` | modulo | `5 % 2` → `1` |
| `**` | power | `5 ** 2` → `25` |

Precedence follows math rules — `**` before `*` before `+`. Use `()` to control order.

```php
<?php
$result = (5 + 3) * 2 ** 3 % 6;
//         (8)   * 8       % 6
//         64 % 6
//         4
```

**Mini-Lab:** Write an expression using at least 4 different operators that produces exactly `7`.

**→ Challenge: Arithmetic Engine**

---

### Lab 1.5 — Strings: Your Creative Medium

Strings are the most versatile material in the lab. You can combine, repeat, and transform them.

**Combine and repeat:**

```php
<?php
"Ph" . "p";           // "Php"
str_repeat("Ha", 3);   // "HaHaHa"
strlen("PHP");         // 3
```

**Built-in functions transform strings:**

```php
<?php
trim("  hello world  ");            // "hello world"
strtoupper("hello");                 // "HELLO"
strtolower("HELLO");                 // "hello"
str_replace(",", " | ", "a,b,c");   // "a | b | c"
substr_count("hello", "l");          // 2
str_pad("hi", 11, "=", STR_PAD_BOTH); // "====hi====="
```

**Chain them via nested calls — the real power:**

```php
<?php
$result = str_replace(" ", "_", strtoupper(trim("  messy input  ")));
// "MESSY_INPUT"
```

Each function returns a new string; wrap the next function around that result — PHP doesn't have method-chaining on plain strings, so nesting (or a small pipeline helper) plays the same role.

**String interpolation embeds variables directly:**

```php
<?php
$name = "PHP";
$version = 8.3;
echo "Welcome to {$name} v{$version}";
// "Welcome to PHP v8.3"
```

**Mini-Lab:** Take `"  php is fun  "` and nest at least 3 functions to produce `"PHP_IS_FUN"`.

**→ Challenge: String Alchemist**

---

### Lab 1.6 — Functions: Your Own Tools

A function packages a reusable transformation. `function` defines it, `return` sends back the result.

```php
<?php
function double(int $n): int {
    return $n * 2;
}
```

Call it like any built-in:

```php
<?php
double(5); // 10
```

**Functions call other functions — this is function chaining:**

```php
<?php
function shout(string $text): string {
    return strtoupper($text) . "!";
}

function frame(string $text): string {
    return "*** {$text} ***";
}

// Chain them:
$result = frame(shout("php"));
// "*** PHP! ***"
```

Each function does one thing. Combined, they produce something neither could alone.

**Parameters, default values, and returns are the glue:**

```php
<?php
function addPrefix(string $word, string $prefix): string {
    return $prefix . $word;
}

function repeatWord(string $word, int $times): string {
    return str_repeat($word . " ", $times);
}

// Chain:
repeatWord(addPrefix("cat", "super-"), 3);
// "super-cat super-cat super-cat "
```

**Mini-Lab:** Write two functions — one that capitalizes and adds `!`, one that wraps in a decorative line. Chain them.

**→ Challenge: Function Composer**

---

### Lab 1.7 — Input: The Conversation Starts

On the command line, PHP reads input with `readline()` or `fgets(STDIN)`. On the web, input arrives via `$_GET`, `$_POST`, or the request body — you'll meet those properly in Chapter 12.

```php
<?php
echo "Enter your name: ";
$name = trim(fgets(STDIN));
echo "Hello, {$name}!\n";
```

Convert input to work with numbers:

```php
<?php
echo "How old are you? ";
$age = (int) trim(fgets(STDIN));
echo "Next year you'll be " . ($age + 1) . "\n";
```

**Mini-Lab:** Ask for a word and a number, then print the word repeated that many times inside a frame.

```
Word: PHP
Count: 3

*** PHP PHP PHP ***
```

**→ Challenge: ASCII Canvas Builder**

---

### Synthesis Project — ASCII Canvas Builder

Combine everything: variables, types, string functions, functions, chaining, and input. Build a function that transforms a word into a multi-line ASCII art display.

```php
<?php
function asciiCanvas(string $word): string {
    // ...
}
```

**Requirements (hard+):**
- Declare at least 4 variables
- Nest at least 3 string functions on the word (e.g., `strtoupper(trim(str_pad(...)))`)
- Build and chain at least 2 helper functions of your own
- Produce a multi-line string with a decorative border, a transformed and centered word, and a visual pattern above/below
- The result must change meaningfully based on the input word

**Example output for `"Php"`:**

```
╔════════════════════╗
║  ★ PHP ★           ║
║  PHP PHP           ║
║  ★ PHP ★           ║
╚════════════════════╝
```

Your canvas can look different — be creative. The tests check the structure, not the exact art style.

**→ Challenge: ASCII Canvas Builder**

---

## Chapter 2 — Control Flow: The Decision Engine

Concepts in this chapter: `if`/`elseif`/`else`, comparison operators, truthiness, `for` loops, `foreach`, `while`/`do-while`, `break`/`continue`, `match`, ternary/null-coalescing operators

### Lab 2.1 — Branching: The Crossroads

`if`/`elseif`/`else` lets code choose different paths based on conditions.

```php
<?php
$score = 85;
if ($score >= 90) {
    $grade = "A";
} elseif ($score >= 80) {
    $grade = "B";
} else {
    $grade = "C";
}
```

Truthiness: values are falsy in boolean context if they are `0`, `0.0`, `""`, `"0"`, `[]`, `null`, or `false`. Everything else is truthy.

```php
<?php
if ($name) { // works for any non-empty, non-"0" string
    echo "Hello, {$name}";
}
```

The ternary and null-coalescing operators shorten simple branches:

```php
<?php
$label = $score >= 60 ? "pass" : "fail";
$username = $_GET['user'] ?? "guest"; // null coalescing
```

**Mini-Lab:** Write code that takes a number and returns `"positive"`, `"negative"`, or `"zero"`.

**→ Challenge: Grade Classifier**

### Lab 2.2 — Loops: Repetition Creates Pattern

`for` counts through a range. `foreach` iterates over any array.

```php
<?php
for ($i = 0; $i < 5; $i++) {
    echo str_repeat("#", $i) . "\n"; // pyramid of hashes
}
```

`while` and `do-while` loop until a condition fails:

```php
<?php
$count = 0;
while ($count < 5) {
    echo str_repeat(".", $count) . "\n";
    $count++;
}
```

`break` exits early, `continue` skips to the next iteration:

```php
<?php
for ($n = 2; $n < 10; $n++) {
    $isPrime = true;
    for ($x = 2; $x < $n; $x++) {
        if ($n % $x === 0) {
            $isPrime = false;
            break;
        }
    }
    if ($isPrime) {
        echo "{$n} is prime\n";
    }
}
```

**Mini-Lab:** Use a loop to print a diamond pattern where the height is given by a variable.

**→ Challenge: Loop Weaver**

### Lab 2.3 — Match: Structural Branching (PHP 8+)

`match` branches on strict value equality and returns an expression — more concise than an `if` chain, and it throws if nothing matches.

```php
<?php
function describe(mixed $value): string {
    return match (true) {
        $value === 0 => "zero",
        is_int($value) && $value > 0 => "positive int {$value}",
        is_array($value) && count($value) === 2 => "list with two items",
        default => "something else",
    };
}
```

**Mini-Lab:** Write a `match` that handles the string `"on"` or `"off"`, an int between 1-10, and a default.

**→ Challenge: Match Master**

### Animlab: Pattern Forge

Synthesize everything: use nested loops and conditionals to generate complex ASCII patterns. The function takes a pattern type and size, then produces a geometric ASCII art piece.

```php
<?php
function patternForge(string $pattern, int $size): string {
    // ...
}
```

**Possible patterns:** `"checkerboard"`, `"diamond"`, `"pyramid"`, `"spiral"`

Each pattern requires creative use of loops and conditionals — calculating row/column values, deciding when to print which character, building the output line by line.

**→ Challenge: Pattern Forge**

---

## Chapter 3 — Collections: Indexed, Associative & Nested Arrays

Concepts in this chapter: indexed arrays, associative arrays, `array_push`/`array_merge`/`sort`, slicing with `array_slice`, `array_key_exists`, `foreach` with keys, nested structures, set-like operations with `array_unique`/`array_intersect`/`array_diff`

### Lab 3.1 — Indexed Arrays: Ordered Palettes

Arrays hold sequences you can modify — push, insert, remove, sort. In PHP, a single `array` type covers both lists and maps.

```php
<?php
$colors = ["red", "green", "blue"];
$colors[] = "yellow";       // append
sort($colors);
$second = $colors[1];        // "green"
$subset = array_slice($colors, 1, 2); // ["green", "yellow"]
```

**Mini-Lab:** Take an array of numbers, sort them descending with `rsort()`, and return every second element.

**→ Challenge: List Crafter**

### Lab 3.2 — Fixed-Shape Data & Multiple Returns

PHP has no true immutable tuple, but you can return a small array (or a `readonly` class, see Ch. 7) to carry fixed grouped data and destructure it on return.

```php
<?php
function minMax(array $nums): array {
    return [min($nums), max($nums)];
}

[$low, $high] = minMax([3, 1, 7, 2]); // array destructuring
```

**Mini-Lab:** Write a function that returns `[sum, count, average]` for an array of numbers.

**→ Challenge: Tuple Reporter**

### Lab 3.3 — Associative Arrays: Key-Value Maps

Associative arrays map keys to values — fast lookups, flexible structures.

```php
<?php
$counts = [];
foreach ($words as $word) {
    $counts[$word] = ($counts[$word] ?? 0) + 1;
}

// keys(), values(), and iteration:
foreach ($counts as $word => $count) {
    echo "{$word}: {$count}\n";
}
```

**Mini-Lab:** Count character frequencies in a string using an associative array, then return the top 3 with `arsort()`.

**→ Challenge: Frequency Map**

### Lab 3.4 — Set-Like Operations

PHP has no native `Set` type, but array functions cover the same ground on arrays of unique values.

```php
<?php
$a = [1, 2, 3, 4];
$b = [3, 4, 5, 6];
array_intersect($a, $b); // [3, 4]
array_unique(array_merge($a, $b)); // union, deduplicated
array_diff($a, $b);       // [1, 2]
```

**Mini-Lab:** Given two arrays, return the elements that appear in both, uniquely.

**→ Challenge: Set Alchemist**

### Animlab: Mosaic Builder

Build a color-mosaic text grid. Take a palette (associative array of char→color), a template grid (array of arrays), and render it as a colored ASCII mosaic.

```php
<?php
function mosaicBuilder(array $palette, array $grid): string {
    // ...
}
```

Uses indexed arrays for the grid, associative arrays for palette mapping, `array_unique` for color validation, and `array_map`/`array_filter` for transformation.

**→ Challenge: Mosaic Builder**

---

## Chapter 4 — Functional Transforms & Generators

Concepts in this chapter: `array_map`, `array_filter`, `array_reduce`, arrow functions (`fn`), nested transforms, generator functions with `yield`, lazy iteration

### Lab 4.1 — array_map/filter/reduce: Expressive Data Transformation

`array_map` and `array_filter` replace manual loops with a single expression:

```php
<?php
$squares = array_map(fn($x) => $x ** 2, array_filter(range(0, 9), fn($x) => $x % 2 === 0));
// [0, 4, 16, 36, 64]
```

`array_reduce` folds a list down to one value:

```php
<?php
$total = array_reduce([1, 2, 3, 4], fn($carry, $x) => $carry + $x, 0);
// 10
```

Build associative arrays from a loop when a comprehension doesn't exist directly:

```php
<?php
$squareMap = array_combine(range(0, 4), array_map(fn($x) => $x ** 2, range(0, 4)));
$evens = array_values(array_filter(range(0, 9), fn($x) => $x % 2 === 0));
```

**Mini-Lab:** Use `array_combine` and `array_flip` to swap keys and values of an associative array (assume values are unique).

**→ Challenge: Comprehension Studio**

### Lab 4.2 — Generators: Lazy Power

Generator functions use `yield` — they produce values on demand, not all at once, saving memory on large sequences.

```php
<?php
function bigSquaresSum(): int {
    $sum = 0;
    foreach (range(1, 1000000) as $x) {
        $sum += $x ** 2; // no intermediate array created
    }
    return $sum;
}

function fibonacci(int $limit): Generator {
    [$a, $b] = [0, 1];
    while ($a < $limit) {
        yield $a;
        [$a, $b] = [$b, $a + $b];
    }
}

foreach (fibonacci(50) as $n) {
    echo $n . " ";
}
```

**Mini-Lab:** Write a generator that yields every nth line of an array of strings (simulating a file).

**→ Challenge: Generator Pipeline**

### Lab 4.3 — SPL Iterators: Composable Iteration

The Standard PHP Library ships iterator building blocks similar to `itertools`:

```php
<?php
$combined = new AppendIterator();
$combined->append(new ArrayIterator([1, 2]));
$combined->append(new ArrayIterator([3, 4]));
// 1, 2, 3, 4

function cycle(array $items): Generator {
    while (true) {
        foreach ($items as $item) {
            yield $item;
        }
    }
}
```

**Mini-Lab:** Use your `cycle()` generator with a `break` after N items to create a repeating pattern of symbols of length n.

**→ Challenge: itertools Artist**

### Animlab: Infinite Pattern Stream

Build a generator pipeline that produces an infinite stream of visual patterns. Chain generator functions to transform the stream step by step — no intermediate arrays.

```php
<?php
function patternStream(string $kind): Generator {
    // ...
}
```

Generators for wave patterns, noise patterns, or fractal-inspired sequences. The pipeline: `baseGenerator() -> transform() -> format() -> limit()`.

**→ Challenge: Infinite Pattern Stream**

---

## Chapter 5 — Functions: Advanced Techniques

Concepts in this chapter: closures & `use`, arrow functions, variadics (`...$args`), named arguments, first-class callable syntax, higher-order "decorator" functions, static closures

### Lab 5.1 — Closures: Functions Remember

A closure captures variables from the enclosing scope via `use`.

```php
<?php
function makeMultiplier(float $factor): Closure {
    return function (float $x) use ($factor): float {
        return $x * $factor;
    };
}

$double = makeMultiplier(2);
$double(5); // 10
```

Capture by reference with `use (&$var)` when the closure needs to mutate the outer variable.

**Mini-Lab:** Write a function `makeCounter(int $start)` that returns a closure — each call increments and returns the counter (hint: capture by reference).

**→ Challenge: Closure Counter**

### Lab 5.2 — Variadics, Named Args & Arrow Functions

`...$args` captures any number of extra arguments as an array.

```php
<?php
function logLine(string $format, ...$values): void {
    echo vsprintf($format, $values);
}

logLine("Score: %d, Level: %s\n", 95, "Pro");
```

Named arguments let callers skip positional order; `fn` creates single-expression arrow functions that auto-capture outer variables:

```php
<?php
function createCanvas(string $word, string $style = "box", int $width = 20) { /* ... */ }
createCanvas(word: "Hi", width: 30);

$multiplier = 3;
$triple = fn($x) => $x * $multiplier; // auto-captures $multiplier
```

**Mini-Lab:** Write a function `flexiblePrinter` that takes any number of positional arguments plus named options, and formats them into a string.

**→ Challenge: Flex Args**

### Lab 5.3 — Higher-Order "Decorators": Wrapping Power

PHP has no `@decorator` syntax, but a higher-order function achieves the same wrapping behavior around a callable.

```php
<?php
function logCalls(callable $func): Closure {
    return function (...$args) use ($func) {
        echo "Calling function\n";
        return $func(...$args);
    };
}

$add = logCalls(fn($a, $b) => $a + $b);
$add(2, 3);
```

Parametrized wrappers add another layer:

```php
<?php
function repeatCall(int $n): Closure {
    return function (callable $func) use ($n): Closure {
        return function (...$args) use ($func, $n) {
            $results = [];
            for ($i = 0; $i < $n; $i++) {
                $results[] = $func(...$args);
            }
            return $results;
        };
    };
}
```

**Mini-Lab:** Write a `timerWrap(callable $func)` higher-order function that prints how long the wrapped function took to run.

**→ Challenge: Decorator Chain**

### Animlab: Decorator Studio

Build a collection of visual wrapper functions that each transform a callable's string output. Stack them to compose effects.

```php
<?php
$canvas = frame(doubleUp(emphasize(fn($word) => $word)));
echo $canvas("php");
```

Each wrapper transforms the output differently — one adds a border, one repeats it, one adds symbols. Composing them stacks the effects, just like stacked decorators.

**→ Challenge: Decorator Studio**

---

## Chapter 6 — OOP: Classes & Objects

Concepts in this chapter: `class`, `__construct`, `$this`, visibility (`public`/`protected`/`private`), constructor promotion, magic methods, inheritance, `parent::`, interfaces, traits, `readonly` properties, enums

### Lab 6.1 — Classes: Blueprints for Objects

A class bundles data and behavior. Constructor promotion is PHP's shorthand for assigning constructor args straight to properties.

```php
<?php
class Player {
    public function __construct(
        public string $name,
        public int $health = 100,
    ) {}

    public function attack(Player $other): void {
        $other->health -= 10;
    }
}
```

**Mini-Lab:** Define a `Book` class with title, author, and a method that returns a formatted string.

**→ Challenge: Class Architect**

### Lab 6.2 — Properties & Magic Methods

PHP's "dunder"-equivalents are magic methods: `__toString`, `__get`, `__set`, and comparison is handled by implementing interfaces like `Stringable` or writing explicit compare methods.

```php
<?php
class Circle {
    public function __construct(private float $radius) {}

    public function area(): float {
        return 3.14159 * $this->radius ** 2;
    }

    public function __toString(): string {
        return "Circle({$this->radius})";
    }

    public function equals(Circle $other): bool {
        return $this->radius === $other->radius;
    }
}
```

**Mini-Lab:** Extend `Circle` with a `lessThan()` comparison method, an `add()` method that returns a new merged `Circle`, and a `circumference()` method.

**→ Challenge: Dunder Builder**

### Lab 6.3 — Inheritance, Interfaces & Readonly

Inheritance shares behavior; `parent::` calls the parent. `readonly` properties can only be set once (great for value objects).

```php
<?php
class Enemy extends Player {
    public function __construct(
        string $name,
        int $health,
        public int $damage,
    ) {
        parent::__construct($name, $health);
    }

    public function attack(Player $other): void {
        $other->health -= $this->damage;
    }
}

final class Config {
    public function __construct(
        public readonly int $width = 80,
        public readonly int $height = 24,
        public readonly string $bgChar = ".",
    ) {}
}
```

**Mini-Lab:** Define a readonly `Inventory` class with items (array), capacity (int), and a method to check if it's full.

**→ Challenge: Dataclass Designer**

### Animlab: Character Builder

Build a class hierarchy of game characters. Base class `Character` with a `alive` getter, comparison methods, a readonly `Stats` value object. Subclasses `Warrior`, `Mage`, `Archer` each with unique attack styles. Render stats as ASCII art.

```php
<?php
abstract class Character {
    public function isAlive(): bool { /* ... */ }
    abstract public function attack(Character $other): void;
}

final class Stats {
    public function __construct(
        public readonly int $strength,
        public readonly int $agility,
    ) {}
}
```

**→ Challenge: Character Builder**

---

## Chapter 7 — Type System

Concepts in this chapter: scalar type declarations, `?Type` nullable, union types (`|`), `never`, interfaces as contracts (structural via `instanceof`), `enum` (backed & pure), generics via PHPDoc templates, `declare(strict_types=1)`

### Lab 7.1 — Gradual, Strict Typing

Type declarations document intent and are enforced at runtime when `strict_types` is on.

```php
<?php
declare(strict_types=1);

function total(array $items): float {
    return array_sum($items);
}

function find(string $name, ?string $default = null): ?string {
    // ...
    return $default;
}
```

**Mini-Lab:** Add type declarations to an existing function that takes an array of strings and returns an associative array of lengths.

**→ Challenge: Type Annotator**

### Lab 7.2 — Interfaces & Generics via PHPDoc

Interfaces define a contract any implementer must satisfy. PHP doesn't have native generics, so tools like PHPStan/Psalm read `@template` PHPDoc tags for generic-like checking.

```php
<?php
interface Drawable {
    public function render(): string;
}

function display(Drawable $art): void {
    echo $art->render();
}

/**
 * @template T
 * @param T[] $items
 * @return T
 */
function first(array $items): mixed {
    return $items[0];
}
```

**Mini-Lab:** Define a `Comparable` interface with a `compareTo()` method, and write a generic-style `maxItem(array $items): mixed` function.

**→ Challenge: Protocol Craft**

### Lab 7.3 — Enums & Union Types

`enum` gives you a fixed set of named cases; backed enums attach a scalar value. Union types (`|`) constrain a parameter to one of several types.

```php
<?php
enum CanvasStyle: string {
    case Box = "box";
    case Line = "line";
    case Dots = "dots";
}

function resize(int|float $value): int|float {
    return $value * 2;
}

final class CanvasConfig {
    public function __construct(
        public readonly int $width,
        public readonly int $height,
        public readonly CanvasStyle $style,
    ) {}
}
```

**Mini-Lab:** Define a `Level` backed enum (Bronze/Silver/Gold) for a player profile with name and skills array.

**→ Challenge: Typed Config**

### Animlab: Type Safe Engine

Build a fully typed configuration engine. `Drawable` interface for renderable objects, a config value object with typed/readonly properties, an `enum` for constrained style values, `strict_types` everywhere.

```php
<?php
interface Renderable {
    public function render(): string;
}

enum ConfigStyle {
    case Minimal;
    case Detailed;
    case Full;
}
```

**→ Challenge: Type Safe Engine**

---

## Chapter 8 — Error Handling & Logging

Concepts in this chapter: `try`/`catch`/`finally`, `throw`, custom exception hierarchies, catching multiple types (`catch (A|B $e)`), PSR-3 logging, correlation IDs

### Lab 8.1 — Exceptions: Graceful Failure

Handle errors where they happen, let others propagate.

```php
<?php
try {
    $result = riskyOperation();
} catch (ValueError $e) {
    $result = defaultValue();
} finally {
    cleanup();
}
```

**Mini-Lab:** Write a safe division function that returns `null` on division by zero instead of throwing.

**→ Challenge: Safe Executor**

### Lab 8.2 — Custom Exceptions & Chaining

Domain-specific exceptions clarify intent. The second constructor argument of `Exception` lets you chain a previous exception as the cause.

```php
<?php
class CanvasError extends Exception {}
class InvalidDimension extends CanvasError {}
class RenderError extends CanvasError {}

throw new InvalidDimension("width must be positive", previous: $cause);
```

**Mini-Lab:** Create an exception hierarchy for a data validation system: `ValidationError` as a base, with `TypeMismatchError`, `RangeError`, `FormatError` subclasses.

**→ Challenge: Exception Hierarchy**

### Lab 8.3 — Logging & Correlation

PSR-3 (`Psr\Log\LoggerInterface`) is PHP's standard logging contract — libraries like Monolog implement it. Attach a correlation/request ID to every log line for tracing.

```php
<?php
use Monolog\Logger;
use Monolog\Handler\StreamHandler;

$logger = new Logger('canvas');
$logger->pushHandler(new StreamHandler('php://stdout', Logger::INFO));

$requestId = bin2hex(random_bytes(8));
$logger->info("Processing canvas", ['request_id' => $requestId]);
```

**Mini-Lab:** Configure a logger with a formatter that includes timestamp, level, and message. Log 3 events.

**→ Challenge: Log Builder**

### Animlab: Robust Pipeline

Build a data processing pipeline with error handling at every stage. Custom exceptions for different failure types, an aggregate exception for batch processing, structured logging with correlation IDs, graceful fallbacks.

```php
<?php
function processBatch(array $items): array {
    $results = [];
    $errors = [];
    foreach ($items as $item) {
        try {
            $results[] = processOne($item);
        } catch (ValueError $e) {
            $errors[] = $e;
        }
    }
    if ($errors) {
        throw new BatchError("Batch errors", $errors);
    }
    return $results;
}
```

**→ Challenge: Robust Pipeline**

---

## Chapter 9 — I/O, Files & CLI

Concepts in this chapter: `fopen`/`file_get_contents`/`file_put_contents`, `SplFileInfo`/`glob`, `fgetcsv`/CSV writing, `json_encode`/`json_decode`, `preg_match`, temp files, CLI `$argv`/`getopt`

### Lab 9.1 — Paths & File I/O

PHP's file functions are simple and direct; `glob()` and `SplFileInfo` handle directory walking.

```php
<?php
$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) {
    mkdir($dataDir);
}
$file = $dataDir . '/notes.txt';
file_put_contents($file, "Hello from PHP Lab");
$content = file_get_contents($file);
```

**Mini-Lab:** Write a function that takes a directory path, lists all `.txt` files with `glob()`, and returns their sizes.

**→ Challenge: File Explorer**

### Lab 9.2 — CSV, JSON & Regex

Read/write structured data:

```php
<?php
$rows = [];
if (($handle = fopen("data.csv", "r")) !== false) {
    $header = fgetcsv($handle);
    while (($row = fgetcsv($handle)) !== false) {
        $rows[] = array_combine($header, $row);
    }
    fclose($handle);
}

file_put_contents("data.json", json_encode($rows, JSON_PRETTY_PRINT));
```

Regex for pattern matching:

```php
<?php
if (preg_match('/error: (\w+)/', $logLine, $matches)) {
    $code = $matches[1];
}
```

**Mini-Lab:** Read a CSV of scores, compute averages, write results as JSON.

**→ Challenge: Data Converter**

### Lab 9.3 — CLI Scripts

Build command-line tools with `$argv` or the friendlier `getopt()`.

```php
<?php
// usage: php tool.php input.txt --uppercase
$options = getopt("", ["uppercase"]);
$inputFile = $argv[1] ?? null;

if (!$inputFile) {
    fwrite(STDERR, "Usage: php tool.php <file> [--uppercase]\n");
    exit(1);
}

$content = file_get_contents($inputFile);
echo isset($options['uppercase']) ? strtoupper($content) : $content;
```

**Mini-Lab:** Build a CLI tool that takes a file path and optional `--uppercase` flag, reads the file, and prints its content (optionally uppercased).

**→ Challenge: CLI Builder**

### Animlab: File Explorer

Build a CLI tool that explores a directory tree, analyzes CSV/JSON data files, generates a visual ASCII report, and writes the results. Uses `glob`/`SplFileInfo` for walking, `fgetcsv`/`json_decode` for parsing, `preg_match` for pattern matching, `getopt` for CLI.

```php
<?php
function explore(string $path, string $pattern = "*"): string {
    // Walk directory, analyze files, return ASCII report
}
```

**→ Challenge: File Explorer**

---

## Chapter 10 — SQL & Databases

Concepts in this chapter: `PDO`, prepared statements, transactions, fetch modes, a lightweight query-builder pattern, migration scripts

### Lab 10.1 — PDO & SQLite: Embedded Database

SQLite requires no server — perfect for learning, and PDO is PHP's uniform database interface.

```php
<?php
$pdo = new PDO('sqlite:gallery.db');
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

$pdo->exec("CREATE TABLE IF NOT EXISTS canvases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    content TEXT
)");

$stmt = $pdo->prepare("INSERT INTO canvases (title, content) VALUES (?, ?)");
$stmt->execute(["My Art", "*** PHP ***"]);
```

**Mini-Lab:** Create a table, insert 3 rows, query them back, format as ASCII table.

**→ Challenge: SQLite Studio**

### Lab 10.2 — A Repository Pattern

PHP doesn't ship a built-in ORM, but the community standard (Doctrine, or a hand-rolled repository) wraps PDO behind typed model classes:

```php
<?php
final class User {
    public function __construct(
        public readonly int $id,
        public readonly string $name,
        public readonly string $email,
    ) {}
}

final class UserRepository {
    public function __construct(private PDO $pdo) {}

    public function findByEmailDomain(string $domain): array {
        $stmt = $this->pdo->prepare("SELECT * FROM users WHERE email LIKE ?");
        $stmt->execute(["%@{$domain}"]);
        return array_map(
            fn($row) => new User((int) $row['id'], $row['name'], $row['email']),
            $stmt->fetchAll(PDO::FETCH_ASSOC)
        );
    }
}
```

**Mini-Lab:** Define a `User` repository with a method that finds users by email domain, using a parameterized `LIKE` query.

**→ Challenge: ORM Designer**

### Animlab: Canvas Gallery DB

Build a database-backed gallery for ASCII art. SQLite schema for artworks, a repository class for queries, parameterized search, transaction management for batch operations.

```php
<?php
function searchGallery(PDO $pdo, string $keyword): array {
    $stmt = $pdo->prepare("SELECT id, title FROM canvases WHERE title LIKE ?");
    $stmt->execute(["%{$keyword}%"]);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}
```

**→ Challenge: Canvas Gallery**

### Lab 10.4 — Migrations

Schema evolution is version-controlled with migration scripts. Frameworks like Laravel/Doctrine ship migration tooling; in plain PHP you write small numbered SQL/PHP files and a tiny runner.

```php
<?php
// migrations/0002_add_canvas_color.php
return [
    'up' => fn(PDO $pdo) => $pdo->exec("ALTER TABLE canvases ADD COLUMN color TEXT DEFAULT 'white'"),
    'down' => fn(PDO $pdo) => $pdo->exec("ALTER TABLE canvases DROP COLUMN color"),
];
```

```php
<?php
// migrate.php — runner
$applied = $pdo->query("SELECT name FROM migrations")->fetchAll(PDO::FETCH_COLUMN);
foreach (glob(__DIR__ . '/migrations/*.php') as $file) {
    $name = basename($file);
    if (!in_array($name, $applied, true)) {
        (require $file)['up']($pdo);
        $pdo->prepare("INSERT INTO migrations (name) VALUES (?)")->execute([$name]);
    }
}
```

**Mini-Lab:** Write a migration that adds a `color` column to the Canvas table, run it with the mini runner above, and confirm it's tracked as applied.

**→ Challenge: Migration Manager**

---

## Chapter 11 — Testing

Concepts in this chapter: PHPUnit basics, data providers (parametrize), mocking with PHPUnit's `createMock`, code coverage, property-style testing

### Lab 11.1 — PHPUnit Basics

PHPUnit discovers and runs `test*` methods inside classes extending `TestCase`.

```php
<?php
use PHPUnit\Framework\TestCase;

final class CanvasTest extends TestCase {
    public function testCanvasCreatesBox(): void {
        $result = asciiCanvas("Hi");
        $this->assertStringContainsString("Hi", $result);
        $this->assertStringStartsWith("╔", $result);
        $this->assertStringEndsWith("╝", $result);
    }
}
```

Run: `vendor/bin/phpunit CanvasTest.php`

**Mini-Lab:** Write 3 test methods for `asciiCanvas` from Chapter 1.

**→ Challenge: Test Basics**

### Lab 11.2 — Data Providers (Parametrize)

Data providers supply reusable test context across many cases:

```php
<?php
use PHPUnit\Framework\Attributes\DataProvider;

final class CanvasWidthTest extends TestCase {
    public static function wordCases(): array {
        return [
            ["A", 11],
            ["Hello", 15],
            ["", 0],
        ];
    }

    #[DataProvider('wordCases')]
    public function testCanvasWidth(string $word, int $expectedLen): void {
        $result = asciiCanvas($word);
        if ($word !== "") {
            $lines = explode("\n", $result);
            $this->assertSame($expectedLen, strlen($lines[0]));
        }
    }
}
```

**Mini-Lab:** Write a data-provider test for `mathChain` with 5 cases.

**→ Challenge: Fixture Forge**

### Lab 11.3 — Mocks & Fuzz-Style Tests

Mock external dependencies; loop over random inputs for a cheap property-test style check.

```php
<?php
final class LoadCanvasTest extends TestCase {
    public function testReadCanvas(): void {
        $mockFs = $this->createMock(FileReaderInterface::class);
        $mockFs->method('read')->willReturn('test data');

        $result = loadCanvas($mockFs, 'fake.txt');
        $this->assertSame('test data', $result);
    }

    public function testCanvasAlwaysHasBorder(): void {
        foreach (range(1, 50) as $_) {
            $word = substr(bin2hex(random_bytes(5)), 0, random_int(1, 10));
            $this->assertStringStartsWith("╔", asciiCanvas($word));
        }
    }
}
```

**Mini-Lab:** Mock a database connection and test that a function handles DB errors gracefully.

**→ Challenge: Mock Test**

### Animlab: Test the Canvas

Write a comprehensive test suite for the entire canvas system. Reusable fixtures, data-provider edge cases, mocks for file I/O, fuzz-style checks for rendering invariants.

```php
<?php
public function testCanvasInvariant(): void {
    foreach (range(1, 30) as $_) {
        $word = substr(bin2hex(random_bytes(5)), 0, random_int(1, 10));
        $result = asciiCanvas($word);
        $lines = explode("\n", $result);
        $this->assertCount(3, $lines);
        $this->assertSame(strlen($lines[0]), strlen($lines[1]));
    }
}
```

**→ Challenge: Test the Canvas**

---

## Chapter 12 — Web APIs in PHP

Concepts in this chapter: PHP's built-in web server, front-controller routing, request/response objects, simple dependency injection, middleware, `php.ini` basics

### Lab 12.1 — First API Endpoint

Plain PHP needs no framework to serve JSON — a front controller plus a tiny router gets you there fast.

```php
<?php
// public/index.php — the single entry point
declare(strict_types=1);

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if ($method === 'POST' && $path === '/canvas') {
    $body = json_decode(file_get_contents('php://input'), true);
    $word = $body['word'] ?? '';
    echo json_encode(['canvas' => asciiCanvas($word)]);
    exit;
}

http_response_code(404);
echo json_encode(['error' => 'Not found']);
```

Run: `php -S localhost:8000 -t public`

**Mini-Lab:** Add a GET route `/health` that returns `{"status": "ok"}`.

**→ Challenge: API Basics**

### Lab 12.2 — A Tiny Router Class & Validation

As routes grow, wrap the dispatch logic in a small `Router` class, and validate input before touching your domain logic.

```php
<?php
final class Router {
    private array $routes = [];

    public function add(string $method, string $path, callable $handler): void {
        $this->routes[] = [$method, $path, $handler];
    }

    public function dispatch(string $method, string $path): void {
        foreach ($this->routes as [$m, $p, $handler]) {
            if ($m === $method && $p === $path) {
                $handler();
                return;
            }
        }
        http_response_code(404);
        echo json_encode(['error' => 'Not found']);
    }
}

function requireUser(array $body): array {
    if (empty($body['word']) || strlen($body['word']) > 50) {
        http_response_code(422);
        echo json_encode(['error' => 'word is required, max 50 chars']);
        exit;
    }
    return $body;
}
```

**Mini-Lab:** Add `GET /canvases/{id}` and `DELETE /canvases/{id}` routes to the router, extracting `{id}` from the path.

**→ Challenge: Router Builder**

### Animlab: Canvas API Service

Turn the canvas gallery into a web API with CRUD endpoints, input validation, a shared PDO connection injected into each handler, CORS headers, and a `/health` check.

```php
<?php
function getDb(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO('sqlite:gallery.db');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    }
    return $pdo;
}

$router->add('POST', '/canvases', function () {
    $body = requireUser(json_decode(file_get_contents('php://input'), true) ?? []);
    $stmt = getDb()->prepare("INSERT INTO canvases (title, content) VALUES (?, ?)");
    $stmt->execute([$body['word'], asciiCanvas($body['word'])]);
    http_response_code(201);
    echo json_encode(['id' => getDb()->lastInsertId(), 'title' => $body['word']]);
});

$router->add('GET', '/canvases', function () {
    $rows = getDb()->query("SELECT id, title FROM canvases")->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($rows);
});

$router->add('GET', '/canvases/{id}', function (int $id) {
    $stmt = getDb()->prepare("SELECT * FROM canvases WHERE id = ?");
    $stmt->execute([$id]);
    $canvas = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$canvas) {
        http_response_code(404);
        echo json_encode(['error' => 'Canvas not found']);
        return;
    }
    echo json_encode($canvas);
});

$router->add('DELETE', '/canvases/{id}', function (int $id) {
    getDb()->prepare("DELETE FROM canvases WHERE id = ?")->execute([$id]);
    echo json_encode(['deleted' => $id]);
});
```

**→ Challenge: Canvas API**

### Lab 12.3 — Testing the API

Test your endpoints by driving them through PHPUnit and a lightweight HTTP client (or by calling your handler functions directly, injecting a fake `PDO`).

```php
<?php
final class ApiTest extends TestCase {
    public function testCanvasEndpoint(): void {
        $response = $this->post('/canvas', ['word' => 'Test']);
        $this->assertSame(200, $response->status);
        $this->assertStringContainsString('Test', $response->json()['canvas']);
    }

    public function testHealthEndpoint(): void {
        $response = $this->get('/health');
        $this->assertSame(200, $response->status);
        $this->assertSame(['status' => 'ok'], $response->json());
    }

    public function testValidationError(): void {
        $response = $this->post('/canvas', ['word' => '']);
        $this->assertSame(422, $response->status);
    }

    public function testNotFound(): void {
        $response = $this->get('/canvases/999');
        $this->assertSame(404, $response->status);
    }
}
```

**Mini-Lab:** Write tests for all CRUD endpoints in the Canvas API — 201 on create, 200 on read, 404 on missing, 422 on invalid input.

**→ Challenge: API Test Suite**

---

## Chapter 13 — Concurrency: Fibers & Background Work

Concepts in this chapter: PHP's request-per-process model, `Fiber` (PHP 8.1+) for cooperative concurrency, queued/background jobs, process pools with `pcntl`, why "async" looks different in PHP

### Lab 13.1 — Fibers: Cooperative Pausing

A `Fiber` can pause mid-function and resume later — the building block async libraries use under the hood.

```php
<?php
$fiber = new Fiber(function (): void {
    echo "start\n";
    $value = Fiber::suspend('paused');
    echo "resumed with {$value}\n";
});

$result = $fiber->start(); // "start", returns 'paused'
$fiber->resume('hello');    // "resumed with hello"
```

**Mini-Lab:** Write 3 fibers that each suspend with a different message; resume them in a different order than they were started.

**→ Challenge: Fiber Basics**

### Lab 13.2 — Why PHP Favors Request-Per-Process

Unlike Python's `asyncio`, a typical PHP request runs start-to-finish in one process — concurrency for I/O-heavy backends usually comes from running many worker processes (PHP-FPM) in parallel, not from `await` inside one request. For genuine async event loops, libraries like ReactPHP or Swoole build an event loop on top of `Fiber`/streams.

```php
<?php
// ReactPHP-style concept (requires react/event-loop):
// $loop->addTimer(1.0, fn() => echo "one second later\n");
```

**Mini-Lab:** Explain (in a code comment) why `sleep(1)` inside a PHP-FPM request blocks only that worker, not the whole server — and what setting controls how many workers run concurrently.

**→ Challenge: Concurrency Model**

### Lab 13.3 — Background Jobs & Process Pools

For real concurrent work, dispatch to a queue (e.g. a `jobs` table polled by a worker script) or fork worker processes with `pcntl_fork` on CLI.

```php
<?php
// enqueue.php
$pdo->prepare("INSERT INTO jobs (payload, status) VALUES (?, 'pending')")
    ->execute([json_encode(['word' => 'Php'])]);

// worker.php — run as: php worker.php (looped, or via supervisor)
while (true) {
    $job = $pdo->query("SELECT * FROM jobs WHERE status = 'pending' LIMIT 1")->fetch();
    if ($job) {
        renderCanvas(json_decode($job['payload'], true)['word']);
        $pdo->prepare("UPDATE jobs SET status = 'done' WHERE id = ?")->execute([$job['id']]);
    }
    sleep(1);
}
```

**Mini-Lab:** Write a function that processes 10 queued items, limiting active work to 2 at a time by tracking an in-flight counter.

**→ Challenge: Job Queue Limiter**

### Animlab: Async Canvas Renderer

Render multiple canvases using Fibers for cooperative pausing, plus a simple job-queue table for true parallel work across PHP-FPM workers. Simulate rate limiting with an in-flight counter and timeouts with `Fiber` suspend/resume.

```php
<?php
function renderGallery(array $words): array {
    // Fiber-based cooperative rendering, or enqueue + worker pattern
}
```

**→ Challenge: Async Canvas Renderer**

---

## Chapter 13B — WebSockets & Real-Time

Concepts in this chapter: WebSocket servers in PHP (Ratchet/Swoole), message handling loops, the broadcast pattern, connection lifecycle

### Lab 13B.1 — WebSocket Server

Plain PHP-FPM can't hold long-lived socket connections — a WebSocket server needs a long-running process, typically built with **Ratchet** (built on ReactPHP) or **Swoole**.

```php
<?php
use Ratchet\MessageComponentInterface;
use Ratchet\ConnectionInterface;

class EchoServer implements MessageComponentInterface {
    public function onOpen(ConnectionInterface $conn): void {}
    public function onMessage(ConnectionInterface $from, $msg): void {
        $from->send("Echo: {$msg}");
    }
    public function onClose(ConnectionInterface $conn): void {}
    public function onError(ConnectionInterface $conn, \Exception $e): void {
        $conn->close();
    }
}
```

**Mini-Lab:** Create a WebSocket echo server with Ratchet. Connect with a JS `WebSocket` client, send a message, verify the echo response.

### Lab 13B.2 — Broadcast Pattern

Real-time apps need to broadcast messages to all connected clients.

```php
<?php
class ChatServer implements MessageComponentInterface {
    protected \SplObjectStorage $clients;

    public function __construct() {
        $this->clients = new \SplObjectStorage();
    }

    public function onOpen(ConnectionInterface $conn): void {
        $this->clients->attach($conn);
    }

    public function onMessage(ConnectionInterface $from, $msg): void {
        foreach ($this->clients as $client) {
            if ($client !== $from) {
                $client->send($msg);
            }
        }
    }

    public function onClose(ConnectionInterface $conn): void {
        $this->clients->detach($conn);
    }

    public function onError(ConnectionInterface $conn, \Exception $e): void {
        $conn->close();
    }
}
```

**Mini-Lab:** Build a chat room where every connected client receives messages from all other clients.

**→ Challenge: Real-Time Chat**

---

## Chapter 14 — Security

Concepts in this chapter: SQL injection prevention, input validation, path traversal/SSRF prevention, secret management, dependency auditing (`composer audit`), CORS, password hashing

### Lab 14.1 — Injection Prevention

Never build SQL with string interpolation — always use PDO prepared statements.

```php
<?php
// BAD — SQL injection vulnerability:
$query = "SELECT * FROM users WHERE name = '{$name}'";

// GOOD — parameterized:
$stmt = $pdo->prepare("SELECT * FROM users WHERE name = ?");
$stmt->execute([$name]);
```

**Mini-Lab:** Fix a vulnerable query function that concatenates user input directly into SQL.

**→ Challenge: Injection Guard**

### Lab 14.2 — Input Validation, Path Safety & Secrets

Validate all inputs; keep secrets out of code and out of version control by loading them from environment variables (`.env` + a loader like `vlucas/phpdotenv`).

```php
<?php
function validateWord(string $word): string {
    if (!preg_match('/^[a-zA-Z ]{1,50}$/', $word)) {
        throw new InvalidArgumentException("invalid word");
    }
    return $word;
}

// Secrets from environment:
$databaseUrl = getenv('DATABASE_URL');
if ($databaseUrl === false) {
    throw new RuntimeException("DATABASE_URL not set");
}
```

**Mini-Lab:** Add input validation to a function that takes a filename — reject paths containing `..` or a leading `/` to prevent path traversal.

**→ Challenge: Validation Shield**

### Lab 14.3 — Dependency Auditing

Scan dependencies for known vulnerabilities with Composer's built-in auditor.

```bash
composer audit
```

Integrate into CI/CD:

```yaml
- name: Security audit
  run: composer audit
```

**Mini-Lab:** Run `composer audit` on a project and interpret the output (or simulate the audit check in code by listing hypothetical advisories).

**→ Challenge: Security Audit**

### Animlab: Secure Gallery

Harden the Canvas API: parameterized queries everywhere, input validation on every endpoint, secrets via environment variables (never hardcoded), a CORS origin whitelist, a `composer audit` CI step.

```php
<?php
// Every DB query MUST use parameterized values:
$stmt = $pdo->prepare("SELECT * FROM canvases WHERE title LIKE ?");
$stmt->execute(["%{$search}%"]);

// Every input MUST be validated:
function validateSearch(string $q): string {
    if (strlen($q) < 1 || strlen($q) > 100) {
        throw new InvalidArgumentException("q must be 1-100 chars");
    }
    return $q;
}
```

**→ Challenge: Secure Gallery**

### Lab 14.4 — JWT Authentication

Add token-based auth to the Canvas API using `firebase/php-jwt` and PHP's built-in `password_hash`/`password_verify`.

```php
<?php
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

const SECRET_KEY = null; // load from getenv('JWT_SECRET') in real code
const ALGORITHM = 'HS256';
const ACCESS_TOKEN_EXPIRE_MINUTES = 30;

function hashPassword(string $password): string {
    return password_hash($password, PASSWORD_BCRYPT);
}

function verifyPassword(string $plain, string $hashed): bool {
    return password_verify($plain, $hashed);
}

function createAccessToken(array $data, string $secret): string {
    $payload = $data + ['exp' => time() + ACCESS_TOKEN_EXPIRE_MINUTES * 60];
    return JWT::encode($payload, $secret, ALGORITHM);
}

function getCurrentUser(string $token, string $secret): array {
    try {
        $payload = (array) JWT::decode($token, new Key($secret, ALGORITHM));
        if (!isset($payload['sub'])) {
            throw new RuntimeException("Invalid token");
        }
        return $payload;
    } catch (\Exception $e) {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid token']);
        exit;
    }
}

// Protected endpoint
if ($path === '/users/me') {
    $token = str_replace('Bearer ', '', $_SERVER['HTTP_AUTHORIZATION'] ?? '');
    $user = getCurrentUser($token, getenv('JWT_SECRET'));
    echo json_encode($user);
}
```

**Mini-Lab:** Add a login endpoint that verifies credentials, returns a JWT, and protects the create/delete canvas endpoints by checking the `Authorization` header.

**→ Challenge: JWT Auth Service**

---

## Chapter 15 — Production & DevOps

Concepts in this chapter: PSR-3 structured JSON logging, `.env` configuration, `composer.json`, Docker multi-stage builds with PHP-FPM + Nginx, GitHub Actions, profiling (`Xdebug`, `microtime`)

### Lab 15.1 — Structured Logging

Move beyond `echo` — production logging with Monolog's JSON formatter:

```php
<?php
use Monolog\Logger;
use Monolog\Handler\StreamHandler;
use Monolog\Formatter\JsonFormatter;

$logger = new Logger('canvas');
$handler = new StreamHandler('php://stdout', Logger::INFO);
$handler->setFormatter(new JsonFormatter());
$logger->pushHandler($handler);
```

**Mini-Lab:** Configure structured JSON logging for the canvas API — include `request_id`, `word`, and `render_time_ms` in each log entry.

**→ Challenge: Log Config**

### Lab 15.2 — Configuration with `.env`

Environment-based configuration keeps secrets and per-environment values out of code:

```php
<?php
// .env
// DATABASE_URL=sqlite:///gallery.db
// JWT_SECRET=change-me
// MAX_CANVAS_SIZE=100

require 'vendor/autoload.php';
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
$dotenv->load();

final class Settings {
    public readonly string $databaseUrl;
    public readonly string $jwtSecret;
    public readonly int $maxCanvasSize;

    public function __construct() {
        $this->databaseUrl = $_ENV['DATABASE_URL'] ?? 'sqlite:///gallery.db';
        $this->jwtSecret = $_ENV['JWT_SECRET'] ?? throw new RuntimeException('JWT_SECRET required');
        $this->maxCanvasSize = (int) ($_ENV['MAX_CANVAS_SIZE'] ?? 100);
    }
}
```

**Mini-Lab:** Create a `Settings` class with database URL, API key (secret), and debug mode. Load from `.env`.

**→ Challenge: Config Manager**

### Lab 15.3 — Packaging & Docker

Package with `composer.json`:

```json
{
    "name": "yourname/canvas-service",
    "require": {
        "php": ">=8.3",
        "firebase/php-jwt": "^6.0",
        "monolog/monolog": "^3.0",
        "vlucas/phpdotenv": "^5.0"
    }
}
```

Multi-stage Docker build (PHP-FPM + Nginx):

```dockerfile
FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --optimize-autoloader

FROM php:8.3-fpm
COPY --from=vendor /app/vendor /var/www/vendor
COPY . /var/www
WORKDIR /var/www
CMD ["php-fpm"]
```

**Mini-Lab:** Write a GitHub Actions workflow that runs lint (`php -l`), static analysis (`phpstan`), and tests (`phpunit`) on every push.

**→ Challenge: Package & Deploy**

### Animlab: Canvas Service Deployment

Package the entire canvas system as a production service. Structured JSON logging, `.env`-based config, Docker multi-stage build (PHP-FPM + Nginx), GitHub Actions CI/CD pipeline (lint → static-analyze → test → audit → build), simple profiling with `microtime(true)`.

```php
<?php
// One command to start the complete service:
// docker compose up

// One CI pipeline to verify everything:
// .github/workflows/ci.yml
```

**→ Challenge: Canvas Service Deployment**

---

## Chapter 16 — Fullstack Bridge: Frontend Meets Backend

The final chapter brings everything together. Your PHP backend serves data; a frontend (vanilla JS files) renders it. You build both sides and the bridge between them — this is the ideology behind the whole book: every backend concept eventually shows up on screen through a `.js` file that fetches, receives, and renders it.

### The Bridge Pattern

```text
[Vanilla JS / Vue / React]  ←→  [PHP Backend]  ←→  [MySQL/SQLite]
            │                        │
            │   CORS headers         │   PDO models
            │   JWT in headers       │   Prepared statements
            │   JSON responses       │   Migration scripts
            ▼                        ▼
      Browser runtime          PHP-FPM / built-in server
```

### CORS Configuration

Your frontend on `localhost:5173` cannot talk to your backend on `localhost:8000` without explicit permission:

```php
<?php
$allowedOrigin = getenv('FRONTEND_URL') ?: 'http://localhost:5173';
header("Access-Control-Allow-Origin: {$allowedOrigin}");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}
```

### Fullstack Data Flow

```php
<?php
// 1. Frontend sends request with JWT
// 2. Backend validates token
// 3. Backend queries database
// 4. Backend returns JSON
// 5. Frontend renders the response

if ($path === '/api/canvases' && $method === 'GET') {
    $user = getCurrentUser($token, $jwtSecret);
    $stmt = $pdo->prepare("SELECT id, title, content FROM canvases WHERE user_id = ?");
    $stmt->execute([$user['sub']]);
    $canvases = array_map(
        fn($c) => ['id' => $c['id'], 'title' => $c['title'], 'preview' => substr($c['content'], 0, 50)],
        $stmt->fetchAll(PDO::FETCH_ASSOC)
    );
    echo json_encode($canvases);
}
```

### Frontend Integration (Vanilla JS Example)

```javascript
// api.js — bridge between frontend and PHP backend
const API = 'http://localhost:8000';

async function fetchCanvases() {
  const res = await fetch(`${API}/api/canvases`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
}

async function createCanvas(word, style) {
  const res = await fetch(`${API}/api/canvases`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ word, style }),
  });
  if (res.status !== 201) throw new Error('Failed to create');
  return res.json();
}
```

### Lab 16.1 — Auth Flow Integration

```php
<?php
// backend — login endpoint returns JWT
if ($path === '/api/auth/login' && $method === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$body['email'] ?? '']);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user || !verifyPassword($body['password'] ?? '', $user['hashed_password'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid credentials']);
        exit;
    }

    $token = createAccessToken(['sub' => (string) $user['id']], getenv('JWT_SECRET'));
    echo json_encode(['access_token' => $token, 'token_type' => 'bearer']);
}
```

```javascript
// frontend — store token and attach to requests
async function login(email, password) {
  const res = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  localStorage.setItem('token', data.access_token);
  return data;
}
```

### Lab 16.2 — Fullstack Feature: Gallery App

Build a complete gallery where users log in, create ASCII canvases, browse their gallery, and delete canvases.

```php
<?php
// Backend API surface
// POST   /api/auth/register    Create account
// POST   /api/auth/login       Get JWT
// GET    /api/canvases         List my canvases
// POST   /api/canvases         Create canvas
// DELETE /api/canvases/{id}    Delete canvas
```

```javascript
// Frontend app structure
// pages/
//   login.html     — login/register form
//   gallery.html   — list canvases, create new, delete
// js/
//   api.js         — all fetch calls with auth headers
//   auth.js        — token storage, redirect on 401
//   render.js      — DOM manipulation
```

**Mini-Lab:** Build the gallery frontend: login page, gallery listing, create form, delete button. Wire every button to the PHP backend through authenticated fetch calls.

**→ Challenge: Fullstack Gallery App**

### Lab 16.3 — Error Handling Across the Bridge

Errors must flow cleanly from database → backend → frontend → user:

```php
<?php
// Backend: structured error responses
class AppError extends Exception {
    public function __construct(string $message, public readonly int $status = 400) {
        parent::__construct($message);
    }
}

function handleAppError(AppError $e): void {
    http_response_code($e->status);
    echo json_encode(['error' => $e->getMessage()]);
}

// Usage in routes
throw new AppError("Canvas not found", 404);
```

```javascript
// Frontend: consistent error handling
async function apiCall(url, options) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    showToast(err.message);
    throw err;
  }
}
```

**Mini-Lab:** Add error handling to the gallery app — show user-friendly messages for network errors, auth expiry (auto-redirect to login on 401), and validation errors (display field-level messages).

**→ Challenge: Resilient Bridge**

---

### Fullstack Checklist

| Layer | Tool | What It Does |
|-------|------|---------------|
| Backend | Plain PHP + PDO (or Laravel/Slim) | API endpoints + validation |
| Auth | `firebase/php-jwt` + `password_hash` | JWT tokens + password hashing |
| Database | PDO + SQLite/MySQL | Prepared statements + migrations |
| Frontend | HTML/CSS/JS (or Vue/React) | UI that consumes the API |
| Bridge | `fetch` + CORS headers | HTTP communication + security |
| Errors | Structured JSON + try/catch | Consistent error UX |
| Deploy | Docker Compose (PHP-FPM + Nginx) | One command: everything runs |