# PHP: From the First Line to Your Own Backend

## Chapter 1 — First Steps

> [!story]
> Thara has a print shop in Sivakasi. Somebody comes to the counter and says what they need. Thara prints **one** sheet, only for this person, hands it over and clears the table. The next customer starts with an empty table. PHP works exactly like this shop: a visitor asks for a page, PHP prints it fresh for this one visitor, and then it forgets everything.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| What PHP Does | 1.1 |
| Install and Start It | 1.2 |
| Print, Variables, Quotes | 1.3 |
| Read Text and Clean It | 1.4 |
| Numbers and Money | 1.5 |

### Lab 1.1 — What PHP Does

PHP runs on the **server**. The browser never sees your PHP code. It only gets what your code has printed.

| | JavaScript in the browser | PHP |
|---|---|---|
| Runs where? | on the visitor's device | on your server |
| Can the visitor read the code? | yes | no |
| Database, files, passwords | no | yes |
| How long does it live? | as long as the tab is open | one request, a few milliseconds |

```php
<?php
echo "Vanakkam!\n";
echo 'Today we print ', 2 + 3, " posters.\n";
```

`<?php` says: from here on it is PHP. `echo` prints. `\n` is a line break. Every instruction ends with `;`.

> [!tip]
> The examples on this page run in real PHP, inside of your browser. Press **▶ Run**, then change something and run it again. Blocks with the sign 💻 need your own computer.

**→ Challenge: What Does the Browser Get?**

### Lab 1.2 — Install and Start It

You can do most of this course here. For your own projects install PHP 8.4 or newer (at the end of 2026 the newest one is 8.6).

| System | How |
|---|---|
| Windows | download the ZIP from [windows.php.net](https://windows.php.net/download), unpack it to `C:\php` and add this folder to `PATH` |
| Mac | `brew install php` |
| Ubuntu | `sudo apt install php-cli php-sqlite3 php-mbstring php-curl` |

```bash
php --version              # PHP 8.4 or newer
php hello.php              # runs a file in the terminal
php -S localhost:8000      # a small web server for the current folder
php -r 'echo 7 * 6;'       # one line without a file
```

| File | Meaning |
|---|---|
| `hello.php` | your program |
| `php.ini` | the settings of PHP. `php --ini` shows where it is |
| `index.php` | what the web server shows when somebody opens the folder |

> [!mistake]
> **"could not find driver" or "Call to undefined function mb_strlen()".** An extension is switched off. In `php.ini` remove the `;` in front of `extension=pdo_sqlite` or `extension=mbstring` and start again.

**→ Challenge: It Worked on the Other Computer**

### Lab 1.3 — Print, Variables, Quotes

A variable is a labelled box. In PHP every label starts with `$`.

```php
<?php
$customer = 'Mani';
$cards = 100;

echo "Customer: $customer\n";      // double quotes look inside for variables
echo 'Customer: $customer', "\n";  // single quotes print exactly what is there
echo "Order: {$cards}x cards\n"; // braces show where the name ends
echo 'Text ' . 'plus ' . "text\n"; // a dot joins texts, not a +
```

| Kind | Example | Looks for variables? |
|---|---|---|
| single quotes | `'Rs 10'` | no |
| double quotes | `"Hello $name\n"` | yes, and `\n` is a line break |
| heredoc | `<<<TEXT` … `TEXT;` | yes, good for many lines |

```php
<?php
$name = 'Divya';
echo <<<LETTER
    Dear $name,
    your cards are ready.
    LETTER;
```

> [!mistake]
> **`"Name: " + $name`.** The `+` is only for numbers. PHP stops with "Unsupported operand types" or "non-numeric value". Texts are joined with a dot.

**→ Challenge: Two Kinds of Quotes**

### Lab 1.4 — Read Text and Clean It

In the terminal `fgets(STDIN)` reads one line. The line break at the end comes along, so clean it with `trim`.

```php
<?php
// input:   Anbu Selvan
// input: 2
$name = trim(fgets(STDIN));
$count = (int) fgets(STDIN);

echo "[$name]\n";
echo strtoupper($name), "\n";
echo str_repeat('=', strlen($name)), "\n";
echo "$count posters\n";
```

| Function | What it does |
|---|---|
| `trim($t)` | removes spaces and line breaks at both ends |
| `strtolower($t)`, `strtoupper($t)` | small letters, big letters |
| `str_replace('a', 'b', $t)` | swaps every `a` for a `b` |
| `str_contains($t, 'x')` | is it in there? |
| `substr($t, 0, 3)` | the first 3 letters |
| `explode(',', $t)`, `implode(', ', $list)` | cut into a list, join a list |

One surprise: the old functions count **bytes**, not letters. `é` has two bytes, `த` has three.

```php
<?php
$word = 'தமிழ்';
echo strlen($word), " bytes\n";
echo mb_strlen($word), " characters\n";     // the signs above the letters count, too
echo mb_strtoupper('é'), ' ', mb_substr('Renée', 0, 4), "\n";
```

> [!tip]
> For everything that people write (names, addresses, messages) use the functions with `mb_`.

**→ Challenge: A Visiting Card**

### Lab 1.5 — Numbers and Money

```php
<?php
var_dump(7 / 2);          // 3.5, a float
var_dump(6 / 2);          // 3, an int
var_dump(intdiv(7, 2));   // 3, whole times
var_dump(7 % 2);          // 1, the rest
var_dump(0.1 + 0.2 === 0.3);
```

`var_dump` shows the value **and** its type. It is your best friend when something is strange. The last line says `false`: a `float` can't store 0.1 exactly. So shops never calculate money with floats. They count the smallest coin in whole numbers.

```php
<?php
$pricePaise = 1999;                      // Rs 19.99
$sum = $pricePaise * 3;
$tax = (int) round($sum * 18 / 100);     // round once, on purpose

echo $sum, ' + ', $tax, "\n";
echo 'Rs ', number_format(($sum + $tax) / 100, 2), "\n";
echo 'Rs ', number_format(1234567.5, 2), "\n";
```

| Type | Example | For |
|---|---|---|
| `int` | `100` | counting, money in paise |
| `float` | `3.5` | measuring: weight, distance |
| `string` | `'A4'` | text, also phone numbers and postcodes |
| `bool` | `true` | yes or no |
| `null` | `null` | nothing here |

> [!mistake]
> **A phone number as a number.** `(int) '044 123'` is 44. The zero at the start is gone. If you never calculate with it, it is text.

**→ Challenge: Money Without Surprises**

> [!try]
> What does `var_dump('5' + 3)` show? And `var_dump('5' . 3)`? Guess first, then run it in one of the boxes above.

---

## Chapter 2 — Decisions and Loops

> [!story]
> A helper is alone in the shop for the first time. "If they want more than 500, it is cheaper," said Thara. "If the paper is empty, call me. And print until the pile is finished." The helper asks back: "Is *exactly* 500 cheaper, too?" Thara smiles. Whoever asks this question will become a good printer. And a good programmer.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Ask Exactly | 2.1 |
| If and Match | 2.2 |
| Zero, False and Nothing | 2.3 |
| Loops | 2.4 |

### Lab 2.1 — Ask Exactly

PHP has two ways to compare. `==` first tries to make both sides equal in type. `===` doesn't touch anything: type and value must be the same.

```php
<?php
var_dump('10' == 10);       // true: the text becomes a number
var_dump('10' === 10);      // false: text is not a number
var_dump('1e3' == '1000');  // true! both look like numbers
var_dump(null == false);    // true
var_dump(null === false);   // false
```

Use `===` and `!==` always. Then there is nothing to remember.

If a value stands alone in an `if`, PHP asks: does it count as `false`?

| Counts as false | Counts as true |
|---|---|
| `false`, `null` | every object |
| `0`, `0.0` | every other number, also `-1` |
| `''` and `'0'` | every other text, also `'0.0'` and `' '` |
| `[]` | every array with something in it |

**→ Challenge: What Counts as Nothing?**

### Lab 2.2 — If and Match

```php
<?php
$sheets = 120;

if ($sheets === 0) {
    echo "Empty\n";
} elseif ($sheets < 200) {
    echo "Order paper soon\n";
} else {
    echo "Enough\n";
}
```

`match` compares with `===`, needs no `break` and **gives back a value**:

```php
<?php
$size = 'A3';
$paise = match ($size) {
    'A5', 'A4' => 200,
    'A3' => 500,
    default => throw new InvalidArgumentException("No price for $size"),
};
echo $paise, "\n";

$count = 500;
echo match (true) {            // the first true line wins
    $count >= 500 => 'big',
    $count >= 100 => 'medium',
    default => 'small',
}, "\n";
```

| | `switch` | `match` |
|---|---|---|
| Compares with | `==` | `===` |
| Forgot `break`? | runs on into the next case | can't happen |
| No case fits | silence | `UnhandledMatchError` |
| Gives a value | no | yes |

> [!ivlothaan]
> Borders decide. Write down for each step: what happens **at** the border, and one before it? 99, 100, 499, 500. These four numbers find almost every mistake in a price list.

**→ Challenge: The Price Goes Down**

### Lab 2.3 — Zero, False and Nothing

Many functions of PHP answer with a position **or** with `false`. The first position is 0, and 0 counts as false. So this is wrong:

```php
<?php
$text = 'Urgent: 100 posters';

if (strpos($text, 'Urgent')) {        // 0 counts as false
    echo "found\n";
} else {
    echo "not found (wrong!)\n";
}

var_dump(strpos($text, 'Urgent') !== false);  // right
var_dump(str_contains($text, 'Urgent'));      // shorter
```

For "nothing there" there are three small helpers:

```php
<?php
$order = ['item' => 'card', 'note' => null];

echo $order['colour'] ?? 'black', "\n";   // missing or null? take this one
$order['copies'] ??= 1;                   // set it only if nothing is there
echo $order['copies'], "\n";

$customer = null;
var_dump($customer?->name);               // no object: null instead of an error
```

| Question | Write |
|---|---|
| Is it there and not `null`? | `isset($a['x'])` |
| Is the key there, even with `null`? | `array_key_exists('x', $a)` |
| Give me a stand-in | `$a['x'] ?? 'default'` |

**→ Challenge: Fix the Search That Misses the First Word**

### Lab 2.4 — Loops

```php
<?php
for ($i = 1; $i <= 3; $i++) {
    echo "Sheet $i\n";
}

$paper = 1000;
$cuts = 0;
while ($paper > 100) {
    $paper = intdiv($paper, 2);
    $cuts++;
}
echo "$cuts cuts, $paper mm left\n";

foreach (['card', 'poster', 'mug'] as $number => $item) {
    if ($item === 'mug') {
        continue;              // skip this one
    }
    echo $number + 1, ". $item\n";
}
```

| Loop | Take it when |
|---|---|
| `foreach` | you go through a list. This is the normal case |
| `for` | you need to count |
| `while` | you don't know how many times |
| `break`, `continue` | stop the loop, go on with the next one |

> [!mistake]
> **The loop without an end.** In a `while`, something must change that ends it. On this page such a program is stopped after a few seconds. On a server it blocks one worker until the time limit.

**→ Challenge: Pack the Boxes**

> [!try]
> Print a small triangle: one star in the first line, two in the second, up to five. `str_repeat` helps.

---

## Chapter 3 — Arrays

> [!story]
> On Thara's wall hangs a box with many drawers. Some drawers have numbers: 0, 1, 2. Others have names: "visiting cards", "posters". And in some drawers there is a smaller box with drawers again. PHP has only **one** kind of box for all of this: the array.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Lists | 3.1 |
| Keys With Names | 3.2 |
| Boxes in Boxes | 3.3 |
| Sort by Several Rules | 3.4 |
| Change Whole Lists | 3.5 |
| Copies and References | 3.6 |

### Lab 3.1 — Lists

```php
<?php
$jobs = ['card', 'poster'];
$jobs[] = 'banner';                 // add at the end
echo count($jobs), ' ', $jobs[0], "\n";

array_unshift($jobs, 'urgent');     // add at the front
$last = array_pop($jobs);           // take from the end
print_r($jobs);

[$first, $second] = $jobs;          // take apart
echo "$first, $second, $last\n";
echo implode(' | ', [...$jobs, 'more']), "\n";
```

| I need | Write |
|---|---|
| a part of it | `array_slice($a, 0, 3)` |
| is it in there? | `in_array('card', $a, true)`, always with `true` |
| the last entry | `$a[array_key_last($a)]` |
| numbers from 1 to 5 | `range(1, 5)` |

> [!mistake]
> **`$jobs[5]` in a list with three entries.** You get a warning and `null`, and the program goes on with the wrong value. Ask with `??` or `isset` if you aren't sure.

**→ Challenge: The Next Three Jobs**

### Lab 3.2 — Keys With Names

```php
<?php
$stock = ['A4' => 500, 'A3' => 120];
$stock['A5'] = 80;
unset($stock['A3']);

foreach ($stock as $size => $sheets) {
    echo "$size: $sheets\n";
}

$votes = [];
foreach (['red', 'blue', 'red', 'red'] as $colour) {
    $votes[$colour] = ($votes[$colour] ?? 0) + 1;   // count
}
arsort($votes);
print_r($votes);
```

The array keeps the order in which you have added things. Looking for a **key** is one step, no matter how big the array is. Looking for a **value** (`in_array`) goes through everything.

> [!mistake]
> **`$a['1']` and `$a[1]` are the same key.** PHP turns texts that look like whole numbers into numbers. After a `foreach` such a key is an `int`.

**→ Challenge: Count the Orders**

### Lab 3.3 — Boxes in Boxes

Data from a database or an API is almost always a list of arrays with names.

```php
<?php
$jobs = [
    ['item' => 'card', 'count' => 100, 'tags' => ['urgent']],
    ['item' => 'poster', 'count' => 5, 'tags' => []],
];

echo $jobs[0]['tags'][0], "\n";
foreach ($jobs as ['item' => $item, 'count' => $count]) {
    echo "$count x $item\n";
}

$bySize = [];
foreach ([['A4', 'card'], ['A3', 'poster'], ['A4', 'letter']] as [$size, $item]) {
    $bySize[$size][] = $item;          // makes the inner list by itself
}
echo json_encode($bySize), "\n";
print_r(array_column($jobs, 'count', 'item'));
```

**→ Challenge: One Bill for Each Customer**

### Lab 3.4 — Sort by Several Rules

`usort` needs a function that compares two entries. The "spaceship" `<=>` gives -1, 0 or 1.

```php
<?php
$staff = [['Mani', 25], ['Divya', 30], ['Anbu', 25]];

usort($staff, fn($a, $b) => $b[1] <=> $a[1]);                       // the oldest first
echo implode(', ', array_column($staff, 0)), "\n";

usort($staff, fn($a, $b) => [$a[1], $a[0]] <=> [$b[1], $b[0]]);     // age, then name
echo implode(', ', array_column($staff, 0)), "\n";
```

| Function | Sorts by | Keys |
|---|---|---|
| `sort`, `rsort` | value | new: 0, 1, 2 |
| `asort`, `arsort` | value | stay |
| `ksort`, `krsort` | key | stay |
| `usort` | your rule | new |
| `uasort`, `uksort` | your rule | stay |

> [!mistake]
> **`$sorted = sort($list)`.** `sort` changes the array itself and gives back `true`. So `$sorted` is only `true`.

**→ Challenge: What Is Printed Next?**

### Lab 3.5 — Change Whole Lists

```php
<?php
$prices = [100, 250, 40];

$withTax = array_map(fn($p) => $p * 118 / 100, $prices);        // each one
$big = array_filter($prices, fn($p) => $p >= 100);              // only some
$sum = array_reduce($prices, fn($sum, $p) => $sum + $p, 0);     // all into one

echo implode(' ', $withTax), "\n", implode(' ', $big), "\n", $sum, "\n";
echo array_sum($prices), ' ', max($prices), "\n";               // ready made
```

| | You give | You get |
|---|---|---|
| `array_map` | a function that changes one entry | as many entries as before |
| `array_filter` | a function that says yes or no | fewer entries, with the **old keys** |
| `array_reduce` | a function that adds one entry to the result | one value |

> [!mistake]
> **The order of the parameters.** `array_map(function, array)`, but `array_filter(array, function)`. Nobody can remember it. Let your editor show it.

**→ Challenge: The List That Became an Object**

### Lab 3.6 — Copies and References

If you hand over an array, PHP hands over a **copy**. The original is safe. (Behind the scenes it only copies when you really change something, so it is fast.)

```php
<?php
function doubled(array $prices): array
{
    foreach ($prices as $i => $price) {
        $prices[$i] = $price * 2;
    }
    return $prices;
}
$old = [1, 2];
$new = doubled($old);
echo json_encode($old), ' ', json_encode($new), "\n";

$a = 5;
$b = &$a;       // & makes a second label for the same box
$b++;
echo $a, "\n";
```

References with `&` are allowed, but you rarely need them. The most famous trap is a `foreach` with `&`:

**→ Challenge: The Last Price Is Wrong**

> [!try]
> Take the list `$staff` from Lab 3.4 and make an array with the names as keys and the ages as values. Find one way with `foreach` and one with `array_column`.

---

## Chapter 4 — Functions

> [!story]
> "Cut, fold, glue." In the past Thara explained every step again, for every order. Now a machine stands there with a sign: *paper in, box out*. Nobody has to know what is inside. Two small machines in a row make a whole production line. And one of them even remembers what it did last time.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Parameters That Explain Themselves | 4.1 |
| Functions as Values | 4.2 |
| Closures Remember | 4.3 |
| Generators: One After the Other | 4.4 |
| Recursion | 4.5 |

### Lab 4.1 — Parameters That Explain Themselves

```php
<?php
function price(int $count, int $paise = 200, bool $express = false): int
{
    $sum = $count * $paise;
    return $express ? $sum * 2 : $sum;
}

echo price(10), "\n";
echo price(10, 300), "\n";
echo price(10, express: true), "\n";   // by name: everybody sees what true means
```

| Part | Meaning |
|---|---|
| `int $count` | only whole numbers. Otherwise a `TypeError` |
| `= 200` | if you leave it out, it is 200 |
| `: int` | what comes back. `: void` means nothing |
| `?int` | an int or `null` |
| `int ...$many` | any number of values, as an array |

Variables inside of a function are only known there. What it needs comes in as a parameter, what it has done goes out with `return`.

```php
<?php
function total(int ...$prices): int
{
    return array_sum($prices);
}
echo total(1, 2, 3), ' ', total(...[4, 5]), "\n";
```

**→ Challenge: Labels in Every Shape**

### Lab 4.2 — Functions as Values

A function can be put into a variable and handed over like a number.

```php
<?php
$double = fn(int $x) => $x * 2;          // short: one expression
$shout = strtoupper(...);                // three dots: a function that exists already

echo $double(4), ' ', $shout('sale'), "\n";

function twice(callable $f, mixed $value): mixed
{
    return $f($f($value));
}
echo twice($double, 5), "\n";
echo twice(fn($t) => "<$t>", 'poster'), "\n";
```

Since PHP 8.5 there is a pipe for this. The value on the left goes into the function on the right:

```php local
$slug = ' Wedding Card '
    |> trim(...)
    |> strtolower(...)
    |> (fn($t) => str_replace(' ', '-', $t));
```

**→ Challenge: A Chain of Small Steps**

### Lab 4.3 — Closures Remember

`fn` sees all variables from outside, but only as a copy. A longer `function` must say with `use` what it wants to take along. With `&` it takes the real box.

```php
<?php
function counter(): Closure
{
    $count = 0;
    return function () use (&$count): int {
        return ++$count;
    };
}
$a = counter();
$b = counter();
echo $a(), $a(), $a(), ' ', $b(), "\n";    // each one has its own memory

$rate = 18;
$tax = fn(int $p) => intdiv($p * $rate, 100);
$rate = 99;                                // too late, the function has its copy
echo $tax(1000), "\n";
```

**→ Challenge: Remember the Answer**

### Lab 4.4 — Generators: One After the Other

`return` ends a function. `yield` hands out one value and **waits**, until somebody wants the next one.

```php
<?php
function numbers(): Generator
{
    for ($i = 1; ; $i++) {          // endless, and still no problem
        echo "(make $i) ";
        yield $i;
    }
}
foreach (numbers() as $n) {
    echo "use $n\n";
    if ($n === 3) {
        break;
    }
}
```

| | Array | Generator |
|---|---|---|
| Memory for a million rows | all of them | one row |
| Go through it twice | yes | no |
| `count()`, `$x[5]` | yes | no |
| Good for | small and medium lists | big files, exports, endless rows |

**→ Challenge: A Million Rows, a Few at a Time**

### Lab 4.5 — Recursion

A function may call itself. Every recursion needs two things: a **smallest case** that answers at once, and a step that makes the problem **smaller**.

```php
<?php
$menu = ['Print' => ['Cards' => ['Wedding' => [], 'Visiting' => []], 'Posters' => []], 'Mugs' => []];

function show(array $items, int $level = 0): void
{
    foreach ($items as $name => $children) {
        echo str_repeat('  ', $level), $name, "\n";
        show($children, $level + 1);       // an empty list: the loop does nothing, the end
    }
}
show($menu);
```

> [!ivlothaan]
> Don't follow the calls in your head, down to the floor and up again. Trust the function: "If `show` works for the smaller menu, what do I still have to do here?" Then check the smallest case.

**→ Challenge: Boxes in Boxes**

> [!try]
> Write `countdown(int $n)` with recursion: it prints 3, 2, 1, Go! What is the smallest case?

---

## Chapter 5 — DSA: Think Like a Problem Solver

> [!story]
> Before Diwali, 60,000 addresses lie on the table. "Is there anybody in here twice?" asks a customer. The helper takes the first address and compares it with all the others, then the second one ... At the tenth address Thara stops it: "Like this we'll sit here until Pongal." Thara takes a shelf with letters and puts each address away once. If one is already lying there, it is found. The same work, but a better **way**. That is all that DSA means.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Count the Steps | 5.1 |
| Remember What You Saw | 5.2 |
| The Moving Window | 5.3 |
| Stack and Queue | 5.4 |
| Half and Half Again | 5.5 |
| Sort First, Then Think | 5.6 |
| The Heap Knows the Smallest | 5.7 |
| Ways Through a Graph | 5.8 |
| Build the Answer From Small Ones | 5.9 |
| What Comes First? | 5.10 |

### Lab 5.1 — Count the Steps

Don't measure seconds. Count how the steps grow when the data gets ten times bigger.

```php
<?php
function stepsNested(int $n): int { $steps = 0; for ($i = 0; $i < $n; $i++) for ($j = 0; $j < $n; $j++) $steps++; return $steps; }
function stepsOnce(int $n): int { $steps = 0; for ($i = 0; $i < $n; $i++) $steps++; return $steps; }
function stepsHalf(int $n): int { $steps = 0; while ($n > 1) { $n = intdiv($n, 2); $steps++; } return $steps; }

foreach ([10, 100, 1000] as $n) {
    printf("n = %4d   half: %2d   once: %4d   nested: %7d\n", $n, stepsHalf($n), stepsOnce($n), stepsNested($n));
}
```

| Name | 1,000 entries | 1,000,000 entries | For example |
|---|---|---|---|
| O(1) | 1 | 1 | `$a['key']`, `isset`, `$a[] = $x` |
| O(log n) | 10 | 20 | binary search, heap |
| O(n) | 1,000 | 1,000,000 | one loop, `in_array`, `array_sum` |
| O(n log n) | 10,000 | 20,000,000 | `sort` |
| O(n²) | 1,000,000 | 1,000,000,000,000 | a loop in a loop |

> [!mistake]
> **The hidden loop.** `in_array`, `array_search`, `array_shift` and `array_merge` are loops inside. Put into your own loop, they make O(n²) out of O(n).

**→ Challenge: Which One Is Still Fast Tomorrow?**

### Lab 5.2 — Remember What You Saw

The strongest tool in PHP is the array with keys. Ask yourself: "Which question do I ask again and again?" Then make the answer a key.

```php
<?php
$addresses = ['5 Car St', '9 Main Rd', '5 Car St', '1 Hill St'];

$seen = [];
foreach ($addresses as $i => $address) {
    if (isset($seen[$address])) {
        echo "$address: number $i is the same as number {$seen[$address]}\n";
    }
    $seen[$address] ??= $i;
}

$blocked = array_flip(['Mani', 'Ravi']);      // values become keys
var_dump(isset($blocked['Ravi']));
```

**→ Challenge: Two Rolls, One Job**

### Lab 5.3 — The Moving Window

"The best three days in a row." Don't add up three numbers each time. Move the window by one: one number comes in, one goes out.

```php
<?php
$sales = [2, 9, 4, 7, 1, 8];
$sum = $sales[0] + $sales[1] + $sales[2];
$best = $sum;
for ($end = 3; $end < count($sales); $end++) {
    $sum += $sales[$end] - $sales[$end - 3];
    echo "days ", $end - 1, " to ", $end + 1, ": $sum\n";
    $best = max($best, $sum);
}
echo "best: $best\n";
```

Sometimes the window has no fixed size. Then the end moves on step by step, and the start only follows when a rule is broken.

**→ Challenge: The Longest Row Without a Repeat**

### Lab 5.4 — Stack and Queue

| | Stack | Queue |
|---|---|---|
| Like | a pile of plates | people at the counter |
| Who comes out? | the **last** one in | the **first** one in |
| In PHP | `$s[] = $x` and `array_pop($s)` | `SplQueue`: `enqueue`, `dequeue` |
| For | undo, brackets, going back | jobs, waiting lists, near before far |

```php
<?php
$undo = [];
$text = '';
foreach (['Hello', ' world', '!!!'] as $part) {
    $undo[] = $text;       // remember the state before
    $text .= $part;
}
$text = array_pop($undo);
echo $text, "\n";

$queue = new SplQueue();
$queue->enqueue('Mani');
$queue->enqueue('Divya');
echo $queue->dequeue(), ' is next, ', count($queue), " waiting\n";
```

> [!mistake]
> **`array_shift` as a queue.** It takes the first entry and then gives **all** others a new number. With 50,000 jobs you will feel it. `SplQueue` doesn't have this problem.

**→ Challenge: Is the Template Complete?**

### Lab 5.5 — Half and Half Again

In a **sorted** list you don't have to look at everything. Open it in the middle. Too small? Then throw away the left half.

```php
<?php
$numbers = [3, 8, 15, 21, 40, 77, 92];
$want = 40;
$low = 0;
$high = count($numbers) - 1;
while ($low <= $high) {
    $middle = intdiv($low + $high, 2);
    echo "look at position $middle: {$numbers[$middle]}\n";
    if ($numbers[$middle] === $want) {
        echo "found\n";
        break;
    }
    if ($numbers[$middle] < $want) {
        $low = $middle + 1;
    } else {
        $high = $middle - 1;
    }
}
```

20 looks are enough for a million entries. The index of a database works with the same idea.

> [!mistake]
> **`$low = $middle` instead of `$middle + 1`.** If two entries are left, the middle is the first one again, and the loop never ends.

**→ Challenge: The First Free Number**

### Lab 5.6 — Sort First, Then Think

After sorting, equal and similar things are next to each other. Many hard questions become one simple loop.

```php
<?php
$arrivals = [545, 540, 610, 541, 700];     // minutes since midnight
sort($arrivals);

$closest = null;
for ($i = 1; $i < count($arrivals); $i++) {
    $gap = $arrivals[$i] - $arrivals[$i - 1];
    if ($closest === null || $gap < $closest) {
        $closest = $gap;
    }
}
echo "The two closest customers came $closest minute(s) apart\n";
```

Without sorting you would have to compare everybody with everybody.

**→ Challenge: When Is the Machine Busy?**

### Lab 5.7 — The Heap Knows the Smallest

You always need the smallest one, but new ones keep coming. Sorting again each time is too slow. A **heap** gives you the smallest one in a few steps.

```php
<?php
$heap = new SplMinHeap();
foreach ([40, 10, 30, 20] as $minutes) {
    $heap->insert($minutes);
}
echo $heap->extract(), ' ';
$heap->insert(5);
echo $heap->extract(), ' ', $heap->extract(), "\n";

$jobs = new SplPriorityQueue();          // the highest priority first
$jobs->insert('normal letter', 1);
$jobs->insert('wedding tomorrow', 9);
echo $jobs->extract(), "\n";
```

| Need | Take |
|---|---|
| everything in order, once | `sort` |
| always the next smallest, while new ones come in | `SplMinHeap` |
| the same with a name and a priority | `SplPriorityQueue` |
| only the smallest, once | `min` |

**→ Challenge: Three Machines, Many Jobs**

### Lab 5.8 — Ways Through a Graph

A graph is: things, and connections between them. Streets, friends, links. Store the neighbours of each thing.

```php
<?php
$next = ['Shop' => ['Temple', 'Mill'], 'Temple' => ['Shop', 'Station'], 'Mill' => ['Shop'], 'Station' => ['Temple']];

$distance = ['Shop' => 0];
$queue = new SplQueue();
$queue->enqueue('Shop');
while (!$queue->isEmpty()) {
    $place = $queue->dequeue();
    foreach ($next[$place] as $neighbour) {
        if (!isset($distance[$neighbour])) {          // never visit twice
            $distance[$neighbour] = $distance[$place] + 1;
            $queue->enqueue($neighbour);
        }
    }
}
print_r($distance);
```

This is **breadth first**: first everything one street away, then two. With a stack instead of a queue it would be **depth first**: follow one way to its end, then go back.

**→ Challenge: The Shortest Way Through the City**

### Lab 5.9 — Build the Answer From Small Ones

How many ways are there to climb 5 steps if you take one or two at a time? The last move was a one or a two. So: ways(5) = ways(4) + ways(3).

```php
<?php
$calls = 0;
function ways(int $n): int
{
    global $calls;
    $calls++;
    return $n <= 1 ? 1 : ways($n - 1) + ways($n - 2);
}
echo ways(20), " ways, $calls calls\n";

$ways = [1, 1];                         // small answers first
for ($n = 2; $n <= 20; $n++) {
    $ways[$n] = $ways[$n - 1] + $ways[$n - 2];
}
echo $ways[20], " ways, 19 steps\n";
```

The first version solves the same small questions thousands of times. The second one writes every answer down. This is **dynamic programming**, and it is always the same recipe:

1. Which smaller question helps me?
2. Which answers do I know without work? (Here: 0 and 1.)
3. Fill the table from small to big.

**→ Challenge: Fewest Sheets of Paper**

### Lab 5.10 — What Comes First?

"Print before you cut, cut before you fold." If things need each other, start with those that need nothing. Cross them out everywhere, and look again.

```php
<?php
$needs = ['fold' => ['cut'], 'cut' => ['print'], 'print' => []];
while ($needs) {
    $ready = array_keys(array_filter($needs, fn($list) => $list === []));
    echo 'now: ', implode(', ', $ready), "\n";
    foreach ($ready as $step) {
        unset($needs[$step]);
    }
    $needs = array_map(fn($list) => array_values(array_diff($list, $ready)), $needs);
}
```

Think about what happens if `print` needs `fold`. Nobody can start. Such a circle must be found, otherwise the loop never ends.

**→ Challenge: What Must Be Printed First?**

> [!try]
> Take one exercise of this chapter and write down: how many steps for 10 entries, how many for 10,000? Then explain it to somebody who doesn't write code.

---

## Chapter 6 — Classes and Objects

> [!story]
> A new helper asks: "What is an order, actually?" Thara takes an empty form from the drawer. Name, item, number of sheets, and a stamp for "paid". "This form is the **class**. Fill one in, and you have an **object**. And you don't write into the total by hand. The form calculates it by itself, otherwise somebody will write nonsense there."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| A Class and Its Objects | 6.1 |
| Values That Never Change | 6.2 |
| Enums: Only These Values | 6.3 |
| Interfaces: Different Inside, Same Outside | 6.4 |
| Inherit Less, Hand Over More | 6.5 |

### Lab 6.1 — A Class and Its Objects

```php
<?php
final class Printer
{
    private int $sheets = 0;                    // only this class can touch it

    public function __construct(private string $name, private int $limit = 3)
    {
    }

    public function print(int $sheets): void
    {
        if ($this->sheets + $sheets > $this->limit) {
            throw new RuntimeException("$this->name has not enough paper");
        }
        $this->sheets += $sheets;
        echo "$this->name: $this->sheets of $this->limit\n";
    }
}

$big = new Printer('Big one', 100);
$small = new Printer('Small one');
$big->print(60);
$small->print(2);
$big->print(30);
```

| Word | Meaning |
|---|---|
| `$this->name` | the name of **this** object |
| `private` | only code inside of the class |
| `public` | everybody |
| `private string $name` in the constructor | declares the property and fills it at once |
| `final` | nobody may inherit from it. A good start for every class |

> [!mistake]
> **`$this->$name`.** There is one `$` too many. PHP then looks for a property whose name is **in** the variable `$name`.

**→ Challenge: A Roll of Paper**

### Lab 6.2 — Values That Never Change

Objects aren't copied when you hand them over. Both variables point to the same object:

```php
<?php
final class Box { public int $weight = 1; }

$a = new Box();
$b = $a;
$b->weight = 99;
echo $a->weight, "\n";       // 99!

$c = clone $a;               // now a real copy
$c->weight = 5;
echo $a->weight, "\n";
```

This is useful for a printer, but dangerous for a price or a date. Make such values `readonly`. Whoever wants another value gets a new object:

```php
<?php
final readonly class Size
{
    public function __construct(public int $width, public int $height)
    {
    }

    public function turned(): Size
    {
        return new Size($this->height, $this->width);
    }

    public function __toString(): string
    {
        return "$this->width x $this->height mm";
    }
}
$a4 = new Size(210, 297);
echo $a4, ' / ', $a4->turned(), "\n";
var_dump($a4 == new Size(210, 297));     // same content
var_dump($a4 === new Size(210, 297));    // the same object?

try {
    $a4->width = 1;
} catch (Error $e) {
    echo $e->getMessage(), "\n";
}
```

**→ Challenge: Money That Can't Go Wrong**

### Lab 6.3 — Enums: Only These Values

A status as text invites mistakes: `'ready'`, `'Ready'`, `'redy'`. An **enum** knows all values that exist.

```php
<?php
enum Paper: string
{
    case Matt = 'matt';
    case Glossy = 'glossy';
    case Kraft = 'kraft';

    public function label(): string
    {
        return ucfirst($this->value) . ' paper';
    }

    public function costs(): int
    {
        return match ($this) {
            self::Matt, self::Kraft => 100,
            self::Glossy => 150,
        };
    }
}

$paper = Paper::from('glossy');                   // text from a form or a database
echo $paper->name, ' ', $paper->label(), ' ', $paper->costs(), "\n";
var_dump(Paper::tryFrom('silk'));                 // unknown: null
echo implode(', ', array_column(Paper::cases(), 'value')), "\n";
```

| | Unknown text |
|---|---|
| `Paper::from($text)` | throws a `ValueError` |
| `Paper::tryFrom($text)` | gives `null` |

**→ Challenge: An Order Can't Go Backwards**

### Lab 6.4 — Interfaces: Different Inside, Same Outside

An interface is a promise: "whoever has me can do this". The code that uses it doesn't want to know more.

```php
<?php
interface Message
{
    public function send(string $to, string $text): void;
}

final class Letter implements Message
{
    public function send(string $to, string $text): void
    {
        echo "printing a letter to $to: $text\n";
    }
}

final class Phone implements Message
{
    public function send(string $to, string $text): void
    {
        echo "SMS to $to: ", substr($text, 0, 10), "\n";
    }
}

function tellReady(Message $way, string $customer): void
{
    $way->send($customer, 'Your order is ready');
}

foreach ([new Letter(), new Phone()] as $way) {
    tellReady($way, 'Mani');
}
```

> [!ivlothaan]
> If you write `if ($way instanceof Phone) ... elseif ($way instanceof Letter) ...`, stop for a moment. Each new way would need another line, in every place like this. Let the object do it itself, behind an interface.

**→ Challenge: Three Ways to Deliver**

### Lab 6.5 — Inherit Less, Hand Over More

A class can inherit from another one with `extends`. It takes over everything and may change parts of it.

```php
<?php
abstract class Product
{
    public function __construct(protected string $name)
    {
    }

    abstract public function price(): int;

    public function line(): string
    {
        return "$this->name: {$this->price()}";
    }
}
final class Poster extends Product
{
    public function price(): int
    {
        return 5000;
    }
}
echo (new Poster('A3 poster'))->line(), "\n";

trait Logs                                     // code to paste into several classes
{
    private array $log = [];
    public function log(string $text): void { $this->log[] = $text; }
    public function lines(): string { return implode(' / ', $this->log); }
}
final class Machine { use Logs; }
$m = new Machine();
$m->log('on');
$m->log('off');
echo $m->lines(), "\n";
```

| | Use it for |
|---|---|
| hand over an object in the constructor | almost everything |
| `interface` | several classes for the same job |
| `abstract class` | the same frame, one step is different |
| `trait` | small helpers without a connection |
| `static` | functions that need no object, and named constructors like `Order::fromArray()` |

> [!mistake]
> **`extends` to save typing.** If `Cart extends Database`, then a cart **is** a database, with all its methods. Better: the cart **gets** a database in its constructor.

**→ Challenge: All Customers Share One Cart**

> [!try]
> Write an enum `Day` with a method `isOpen()`. The shop is closed on Sundays. Which case comes first in `Day::cases()`?

---

## Chapter 7 — Types You Can Trust

> [!story]
> On an order it says: "12 cards". The new machine reads it, takes 12, and throws the word away. Fine. On the next one it says "a dozen". The machine reads 0 and prints nothing. No alarm, no lamp. "I'd rather have a machine that stops and asks," says Thara. PHP can be both. You decide it in the first line of the file.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Strict From the First Line | 7.1 |
| The Words for Types | 7.2 |
| Check Once, at the Door | 7.3 |
| Lists With a Type | 7.4 |

### Lab 7.1 — Strict From the First Line

Without the first line PHP bends values into shape:

```php
<?php
function sheets(int $n): string
{
    return "printing $n sheets\n";
}
echo sheets('12');       // a text becomes a number
echo sheets(true);       // yes becomes 1
```

With it, PHP stops:

```php
<?php
declare(strict_types=1);

function sheets(int $n): string
{
    return "printing $n sheets\n";
}
echo sheets(12);
try {
    echo sheets('12');
} catch (TypeError $e) {
    echo 'Stopped: ', explode(',', $e->getMessage())[0], "\n";
}
```

| | Without | With `strict_types=1` |
|---|---|---|
| `'12'` for `int` | 12 | `TypeError` |
| `1.5` for `int` | 1 and a hint | `TypeError` |
| `5` for `float` | 5.0 | 5.0, this is always allowed |
| applies to | the calls in **this** file | the calls in **this** file |

Write `declare(strict_types=1);` as the first line in every file.

**→ Challenge: Who Turned "12 cards" Into 12?**

### Lab 7.2 — The Words for Types

```php
<?php
declare(strict_types=1);

function findPrice(string $item): ?int              // int or null
{
    return ['card' => 200, 'poster' => 5000][$item] ?? null;
}
function show(int|string $id): string               // one of the two
{
    return is_int($id) ? "number $id" : "code $id";
}
function stopHere(string $why): never               // never comes back
{
    throw new RuntimeException($why);
}

var_dump(findPrice('mug'));
echo show(7), ', ', show('A-7'), "\n";
try {
    stopHere('no paper');
} catch (RuntimeException $e) {
    echo $e->getMessage(), "\n";
}
```

| Type | Means |
|---|---|
| `?int` | `int` or `null` |
| `int\|string` | one of them |
| `Countable&Iterator` | both at once |
| `mixed` | everything. Honest, but it helps nobody |
| `void` | gives nothing back |
| `never` | throws or ends the program |
| `self`, `static` | an object of this class |

> [!tip]
> `?int` in the answer is a question to everybody who calls the function: "And what if there is none?" That is good. A forgotten `false` or `-1` doesn't ask.

**→ Challenge: Say What Can Come Back**

### Lab 7.3 — Check Once, at the Door

Data from forms, files and other servers can be anything. Check it in **one** place, right at the door, and make an object out of it. Behind the door everybody can rely on it.

```php
<?php
declare(strict_types=1);

final readonly class Phone
{
    private function __construct(public string $digits)
    {
    }

    public static function parse(string $text): self
    {
        $digits = preg_replace('/[\s-]+/', '', $text);
        if (!preg_match('/^[6-9]\d{9}$/', $digits)) {
            throw new InvalidArgumentException("Not a phone number: $text");
        }
        return new self($digits);
    }
}

function call(Phone $phone): void      // no check here: a Phone is always right
{
    echo "calling $phone->digits\n";
}

call(Phone::parse('98400 12-345'));
try {
    call(Phone::parse('12345'));
} catch (InvalidArgumentException $e) {
    echo $e->getMessage(), "\n";
}
```

PHP brings checks for common things:

```php
<?php
var_dump(filter_var('mani@example.com', FILTER_VALIDATE_EMAIL));
var_dump(filter_var('12 cards', FILTER_VALIDATE_INT));
var_dump(filter_var('80', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 100]]));
var_dump(ctype_digit('0123'), ctype_digit(''));
```

> [!mistake]
> **`(int) $_POST['count']` as a check.** `(int) 'twelve'` is 0, and `(int) '12abc'` is 12. That is no check, it is guessing. Check first, then convert.

**→ Challenge: From an Array to an Order**

### Lab 7.4 — Lists With a Type

PHP can't say "a list of jobs" in a type. It only knows `array`. But the comment above the function can, and tools read it:

```php local
/**
 * @param list<Job> $jobs                          0, 1, 2 ... all are Job
 * @return array<string, int>                      text keys, int values
 */
function sheetsByPaper(array $jobs): array { /* ... */ }

/** @var array{name: string, count: int, note?: string} $row   exactly these keys */
```

**PHPStan** reads your code without running it and finds wrong types, forgotten `null` and calls to methods that don't exist:

```bash
composer require --dev phpstan/phpstan
vendor/bin/phpstan analyse src --level 5      # 0 is mild, 10 is strict
```

When a list is important, give it its own class. Then PHP itself takes care of what is inside:

```php
<?php
final class Names implements IteratorAggregate, Countable
{
    private array $names;

    public function __construct(string ...$names)    // PHP checks every single one
    {
        $this->names = $names;
    }
    public function getIterator(): Iterator { return new ArrayIterator($this->names); }   // foreach
    public function count(): int { return count($this->names); }                          // count()
}
$names = new Names('Mani', 'Divya');
foreach ($names as $name) {
    echo $name, ' ';
}
echo count($names), "\n";
```

**→ Challenge: A List That Only Takes Jobs**

> [!try]
> Add `declare(strict_types=1);` to one of your older solutions. Does it still work?

---

## Chapter 8 — When Things Go Wrong

> [!story]
> The big machine stops. A bad printer hits it and goes on. A good one looks at the lamp: paper jam? Clear it and go on. Motor burnt out? Call somebody who can repair it. And in both cases a line goes into the book, with the time. The customer at the counter hears only: "I'm sorry, it takes a little longer."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Throw and Catch | 8.1 |
| Your Own Exceptions | 8.2 |
| Try Again | 8.3 |
| One Place for All Errors | 8.4 |

### Lab 8.1 — Throw and Catch

An exception stops the function and climbs up until somebody catches it.

```php
<?php
function cut(int $width, int $parts): int
{
    if ($parts < 1) {
        throw new InvalidArgumentException('At least one part');
    }
    return intdiv($width, $parts);
}

try {
    echo cut(100, 4), "\n";
    echo cut(100, 0), "\n";
    echo "never printed\n";
} catch (InvalidArgumentException $e) {
    echo 'Caught: ', $e->getMessage(), "\n";
} finally {
    echo "The machine is switched off, in every case\n";
}
```

If nobody catches it, the program ends:

```php
<?php
// fails on purpose
echo "start\n";
throw new RuntimeException('Out of ink');
```

| Family | Examples | Who made the mistake? |
|---|---|---|
| `Exception` | `RuntimeException`, `PDOException`, `JsonException` | the world: network, files, input |
| `Error` | `TypeError`, `DivisionByZeroError` | you. Repair the code, don't catch it |
| `Throwable` | both | only for the one place at the very top |

**→ Challenge: The Machine Goes Off in Every Case**

### Lab 8.2 — Your Own Exceptions

With your own classes you can catch exactly one kind of problem. The old exception comes along as `previous`, so the real reason isn't lost.

```php
<?php
final class OrderNotSaved extends RuntimeException
{
}

function save(array $order): void
{
    try {
        json_encode($order, JSON_THROW_ON_ERROR);
    } catch (JsonException $e) {
        throw new OrderNotSaved("Order {$order['id']} was not saved", previous: $e);
    }
}

try {
    save(['id' => 7, 'note' => "\xB1"]);       // a broken letter
} catch (OrderNotSaved $e) {
    echo $e->getMessage(), "\n";
    echo 'because: ', $e->getPrevious()->getMessage(), "\n";
}
```

> [!mistake]
> **Catch and be silent.** `catch (Exception $e) {}` is like unscrewing the warning lamp. If you can't do anything about it here, don't catch it here.

**→ Challenge: The Error Nobody Hears**

### Lab 8.3 — Try Again

Some problems go away by themselves: a busy server, a short break in the network. Others never do: a wrong password doesn't get better the third time.

```php
<?php
function fetchPrice(int $attempt): int
{
    if ($attempt < 3) {
        throw new RuntimeException('partner is busy');
    }
    return 4200;
}

for ($attempt = 1; $attempt <= 5; $attempt++) {
    try {
        $price = fetchPrice($attempt);
        echo "price: $price\n";
        break;
    } catch (RuntimeException $e) {
        echo "attempt $attempt: {$e->getMessage()}\n";
        usleep(1000 * 2 ** $attempt);          // wait a little longer each time
    }
}
```

| Try again | Don't try again |
|---|---|
| no connection, time is over | wrong password, wrong data |
| status 429, 502, 503 | status 400, 401, 404, 422 |
| "database is locked" | a mistake in your own code |

Be careful with everything that can't be repeated: a payment that went through, but whose answer got lost, must not run twice. Send a number of your own with it, so that the partner recognises it.

**→ Challenge: Try Again, but Not Forever**

### Lab 8.4 — One Place for All Errors

Warnings are easy to miss. Turn them into exceptions at the start of the program. And at the very top, catch everything that nobody else could handle.

```php
<?php
set_error_handler(function (int $level, string $text, string $file, int $line): never {
    throw new ErrorException($text, 0, $level, $file, $line);
});
set_exception_handler(function (Throwable $e): void {
    echo '[log] ', $e::class, ': ', $e->getMessage(), "\n";     // for you
    echo "Something went wrong. We are looking into it.\n";       // for the visitor
});

$order = ['item' => 'card'];
echo $order['count'];            // was only a warning before
echo "never printed\n";
```

| Setting in `php.ini` | On your PC | On the server |
|---|---|---|
| `display_errors` | `On` | `Off`, always |
| `log_errors` | `On` | `On` |
| `error_reporting` | `E_ALL` | `E_ALL` |

A line in the log should answer: when, what, for which order, in which request. Many projects use **Monolog** for it:

```php local
$log = new Monolog\Logger('shop');
$log->pushHandler(new Monolog\Handler\StreamHandler('php://stderr', Monolog\Level::Info));
$log->error('Order was not saved', ['order' => 7, 'exception' => $e]);
```

> [!mistake]
> **Passwords and card numbers in the log.** Many people can read logs, and they are kept for a long time. Log the id of the customer, never the whole form.

**→ Challenge: One Place for All Errors**

> [!try]
> In Lab 8.4, remove the first handler and run it again. What is different now?

---

## Chapter 9 — Files, JSON and Dates

> [!story]
> A customer brings a memory stick: "All 2,000 guests are in this file." Thara opens it. In line 312 somebody has typed a phone number into the field for the city. Line 700 is empty. The dates are written in three different ways. Thara isn't surprised. *Every* file from outside looks like this.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Read and Write Files | 9.1 |
| CSV From Excel | 9.2 |
| JSON | 9.3 |
| Dates and Times | 9.4 |
| Patterns: Regular Expressions | 9.5 |

### Lab 9.1 — Read and Write Files

```php
<?php
file_put_contents('jobs.txt', "card\nposter\n");
file_put_contents('jobs.txt', "banner\n", FILE_APPEND | LOCK_EX);

print_r(file('jobs.txt', FILE_IGNORE_NEW_LINES));     // all lines as a list

$handle = fopen('jobs.txt', 'r');                     // line by line, for big files
while (($line = fgets($handle)) !== false) {
    echo strtoupper($line);
}
fclose($handle);

mkdir('done');
rename('jobs.txt', 'done/jobs.txt');
var_dump(is_file('jobs.txt'), glob('done/*.txt'));
```

| Way | Memory | For |
|---|---|---|
| `file_get_contents` | the whole file | small files |
| `file` | the whole file, as lines | small lists |
| `fopen` and `fgets` | one line | everything big |

> [!mistake]
> **`while ($line = fgets($handle))`.** A last line with only a `0` counts as false, and your loop ends too early. Compare with `!== false`.

In your programs write paths with `__DIR__ . '/data/jobs.txt'`. Otherwise PHP looks in the folder from which somebody started it.

**→ Challenge: Line by Line**

### Lab 9.2 — CSV From Excel

`explode(',', $line)` works until the first address with a comma. PHP has its own functions for CSV:

```php
<?php
$out = fopen('guests.csv', 'w');
fputcsv($out, ['name', 'city'], escape: '');
fputcsv($out, ['Mani "M" Kumar', '5, Car Street'], escape: '');
fclose($out);
echo file_get_contents('guests.csv');

$in = fopen('guests.csv', 'r');
$names = fgetcsv($in, escape: '');
while (($row = fgetcsv($in, escape: '')) !== false) {
    print_r(array_combine($names, $row));
}
```

| Trap | Way out |
|---|---|
| three hidden bytes at the start | cut off `"\xEF\xBB\xBF"` |
| `;` instead of `,` | look at the first line, then give the right separator |
| a cell that starts with `=` | in exports put a `'` in front, or Excel runs it as a formula |
| `escape: ''` | write it always. Without it PHP 8.4 and newer complains, and backslashes go wrong |

**→ Challenge: Read the Customer List**

### Lab 9.3 — JSON

```php
<?php
$order = ['id' => 7, 'item' => 'அட்டை', 'price' => 12.0, 'tags' => []];

echo json_encode($order), "\n";
echo json_encode($order, JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION), "\n";

$back = json_decode('{"id": 7, "tags": ["new"]}', true, flags: JSON_THROW_ON_ERROR);
echo $back['tags'][0], "\n";

var_dump(json_decode('{"id": 7,}', true));        // broken: silent null
try {
    json_decode('{"id": 7,}', true, flags: JSON_THROW_ON_ERROR);
} catch (JsonException $e) {
    echo $e->getMessage(), "\n";
}
```

| | |
|---|---|
| `true` as second value | objects become arrays with keys |
| `JSON_THROW_ON_ERROR` | an exception instead of a silent `null` |
| `[]` in PHP | becomes `[]`. If you need `{}`, write `(object) []` |
| `json_validate($text)` | only asks: is it JSON? |

**→ Challenge: Settings That Survive**

### Lab 9.4 — Dates and Times

Always take `DateTimeImmutable`. Every change gives you a **new** date, and the old one stays.

```php
<?php
$start = new DateTimeImmutable('2026-12-24 10:00', new DateTimeZone('Asia/Kolkata'));
$ready = $start->modify('+10 days');

echo $start->format('d.m.Y H:i'), ' > ', $ready->format('D, j M Y'), "\n";
echo $start->setTimezone(new DateTimeZone('UTC'))->format('H:i T'), "\n";
echo $start->diff($ready)->days, " days\n";
var_dump($ready > $start);

$date = DateTimeImmutable::createFromFormat('!d/m/Y', '31/12/2026');
echo $date->format('Y-m-d'), "\n";
echo (new DateTimeImmutable('2026-01-31'))->modify('+1 month')->format('Y-m-d'), "\n";
```

Look at the last line. One month after 31 January is 3 March, because there is no 31 February. For the end of a month write `'last day of next month'`.

> [!tip]
> Store times in **UTC** and show them in the time zone of the visitor. For a birthday or a holiday store only the date.

> [!mistake]
> **A text as a date without a check.** `createFromFormat('Y-m-d', '2026-02-30')` doesn't fail, it makes 2 March out of it. Format the result again and compare it with the input.

**→ Challenge: Ready in Three Working Days**

### Lab 9.5 — Patterns: Regular Expressions

```php
<?php
$text = 'Call 98400-12345 or 97900 55555 before 6 pm.';

preg_match_all('/\b\d{5}[- ]?\d{5}\b/', $text, $found);
print_r($found[0]);

if (preg_match('/(?<hour>\d+)\s*(?<half>am|pm)/i', $text, $m)) {
    echo "hour {$m['hour']}, {$m['half']}\n";
}
echo preg_replace('/\d(?=\d{2})/', '*', '9840012345'), "\n";
echo preg_replace('/\s+/', ' ', "too   many \n spaces"), "\n";
```

| Sign | Means |
|---|---|
| `\d`, `\w`, `\s` | digit, letter or digit or `_`, space |
| `+`, `*`, `?`, `{2,4}` | one or more, any number, maybe one, two to four |
| `[a-f]`, `[^,]` | one of these, everything except a comma |
| `^`, `$`, `\b` | start, end, border of a word |
| `(...)`, `(?<name>...)` | keep this part, with a name |
| `i`, `u` behind the pattern | ignore big and small, work with real letters (Tamil, é) |

> [!ivlothaan]
> A pattern is good for the **shape**: five digits, a dash, a word. For the **meaning** (does this day exist? is this HTML complete?) take a function that was made for it.

**→ Challenge: Find the Orders in a Message**

> [!try]
> Write a pattern for a car number like `TN 58 AB 1234`. Does yours also work without spaces?

---

## Chapter 10 — Databases with PDO

> [!story]
> The order book is full, and three helpers want to write in it at the same time. Thara buys a filing cabinet with a clerk in front of it. Nobody takes papers out by themselves any more. You fill in a request form: "Bring me the orders of customer ___". The empty line is important. If customers could write the **whole** form, one of them would write: "... and then burn the rest."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Connect and Ask | 10.1 |
| Never Glue Values Into SQL | 10.2 |
| Transactions | 10.3 |
| One Home for the SQL | 10.4 |
| Ask Once, Not a Hundred Times | 10.5 |
| Change the Tables Later | 10.6 |

### Lab 10.1 — Connect and Ask

**PDO** speaks with many databases: SQLite, MySQL, PostgreSQL. On this page we use SQLite. It needs no server, the whole database is one file (or only in memory).

```php
<?php
$db = new PDO('sqlite::memory:');
$db->exec('CREATE TABLE orders (id INTEGER PRIMARY KEY, item TEXT NOT NULL, sheets INT NOT NULL)');
$db->exec("INSERT INTO orders (item, sheets) VALUES ('card', 100), ('poster', 5)");

$rows = $db->query('SELECT * FROM orders ORDER BY sheets')->fetchAll(PDO::FETCH_ASSOC);
echo json_encode($rows), "\n";
echo $db->query('SELECT COUNT(*) FROM orders')->fetchColumn(), " orders\n";
print_r($db->query('SELECT item, sheets FROM orders')->fetchAll(PDO::FETCH_KEY_PAIR));
```

| Fetch | Gives |
|---|---|
| `fetchAll(PDO::FETCH_ASSOC)` | a list of rows with names |
| `fetch(PDO::FETCH_ASSOC)` | the next row, or `false` |
| `fetchColumn()` | one single value |
| `fetchAll(PDO::FETCH_COLUMN)` | one column as a list |
| `fetchAll(PDO::FETCH_KEY_PAIR)` | first column as key, second as value |

For a real server the first line looks like this. The password comes from the environment, never from the code:

```php local
$db = new PDO('mysql:host=db;dbname=shop;charset=utf8mb4', 'shop', getenv('DB_PASSWORD'), [
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
]);
```

**→ Challenge: Three Questions to the Database**

### Lab 10.2 — Never Glue Values Into SQL

```php
<?php
$db = new PDO('sqlite::memory:');
$db->exec("CREATE TABLE users (name TEXT, secret TEXT); INSERT INTO users VALUES ('mani', 'tea'), ('divya', 'paper')");

$name = "x' OR '1'='1";                                    // what a stranger types

$bad = $db->query("SELECT * FROM users WHERE name = '$name'")->fetchAll(PDO::FETCH_ASSOC);
echo 'glued: ', count($bad), " users\n";

$query = $db->prepare('SELECT * FROM users WHERE name = ?');
$query->execute([$name]);
echo 'prepared: ', count($query->fetchAll()), " users\n";
```

With `prepare` the form is finished before the value arrives. The value can be whatever it wants. It stays a value.

```php
<?php
$db = new PDO('sqlite::memory:');
$db->exec("CREATE TABLE orders (id INTEGER PRIMARY KEY, item TEXT, sheets INT)");

$save = $db->prepare('INSERT INTO orders (item, sheets) VALUES (:item, :sheets)');
foreach ([['card', 100], ['poster', 5], ['mug', 1]] as [$item, $sheets]) {
    $save->execute(['item' => $item, 'sheets' => $sheets]);      // one form, many values
}
echo 'last id: ', $db->lastInsertId(), "\n";

$ids = [1, 3];
$marks = implode(',', array_fill(0, count($ids), '?'));          // ?,?
$query = $db->prepare("SELECT item FROM orders WHERE id IN ($marks)");
$query->execute($ids);
echo implode(' ', $query->fetchAll(PDO::FETCH_COLUMN)), "\n";
```

> [!mistake]
> **`ORDER BY ?`.** A `?` can only stand for a value, not for a column. If the visitor may choose the order, take it from your own list: `['name' => 'name', 'date' => 'created_at'][$_GET['sort'] ?? ''] ?? 'name'`.

**→ Challenge: Search Without a Hole**

### Lab 10.3 — Transactions

Several changes that only make sense together belong into a transaction.

```php
<?php
$db = new PDO('sqlite::memory:');
$db->exec("CREATE TABLE cash (name TEXT, paise INT CHECK (paise >= 0)); INSERT INTO cash VALUES ('shop', 1000), ('mani', 0)");

$db->beginTransaction();
try {
    $db->exec("UPDATE cash SET paise = paise + 5000 WHERE name = 'mani'");
    $db->exec("UPDATE cash SET paise = paise - 5000 WHERE name = 'shop'");     // below zero: refused
    $db->commit();
} catch (PDOException $e) {
    $db->rollBack();
    echo "Not possible, everything back\n";
}
print_r($db->query('SELECT * FROM cash')->fetchAll(PDO::FETCH_KEY_PAIR));
```

> [!mistake]
> **First look, then write.** `SELECT sheets`, check in PHP, then `UPDATE`. Between the two steps somebody else can take the last sheets. Put the check into the UPDATE: `... WHERE item = ? AND sheets >= ?`, and look at `rowCount()`.

**→ Challenge: All or Nothing**

### Lab 10.4 — One Home for the SQL

A **repository** is a class that knows the SQL for one kind of thing. Everybody else asks it and gets objects.

```php
<?php
final readonly class Customer
{
    public function __construct(public ?int $id, public string $name)
    {
    }
}
final class CustomerRepository
{
    public function __construct(private PDO $db)
    {
    }
    public function add(string $name): Customer
    {
        $this->db->prepare('INSERT INTO customers (name) VALUES (?)')->execute([$name]);
        return new Customer((int) $this->db->lastInsertId(), $name);
    }
    /** @return list<Customer> */
    public function all(): array
    {
        $rows = $this->db->query('SELECT * FROM customers ORDER BY name')->fetchAll(PDO::FETCH_ASSOC);
        return array_map(fn($row) => new Customer((int) $row['id'], $row['name']), $rows);
    }
}

$db = new PDO('sqlite::memory:');
$db->exec('CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL)');
$customers = new CustomerRepository($db);
$customers->add('Mani');
$customers->add('Divya');
foreach ($customers->all() as $c) {
    echo "$c->id: $c->name\n";
}
```

**→ Challenge: One Home for the SQL**

### Lab 10.5 — Ask Once, Not a Hundred Times

```php
<?php
$db = new PDO('sqlite::memory:');
$db->exec("CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
  CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INT, paise INT);
  INSERT INTO customers VALUES (1, 'Mani'), (2, 'Divya'), (3, 'Anbu');
  INSERT INTO orders (customer_id, paise) VALUES (1, 500), (2, 700), (1, 300)");

$sql = 'SELECT customers.name, COUNT(orders.id) AS orders, COALESCE(SUM(orders.paise), 0) AS paise
        FROM customers LEFT JOIN orders ON orders.customer_id = customers.id
        GROUP BY customers.id ORDER BY paise DESC';
foreach ($db->query($sql, PDO::FETCH_ASSOC) as $row) {
    echo implode("\t", $row), "\n";
}
```

One question, all numbers. The database is made for joining, counting and sorting. Let it do that. The track **SQL & Databases** shows you much more of it.

**→ Challenge: 101 Questions to the Database**

### Lab 10.6 — Change the Tables Later

Your program is live, and now the orders need a column for the colour. You can't start again with an empty database. Write each change as a step with a number. The database remembers which steps it has seen.

```php
<?php
$steps = [
    1 => 'CREATE TABLE orders (id INTEGER PRIMARY KEY, item TEXT NOT NULL)',
    2 => "ALTER TABLE orders ADD COLUMN colour TEXT NOT NULL DEFAULT 'black'",
    3 => 'CREATE INDEX orders_item ON orders (item)',
];

function migrate(PDO $db, array $steps): int
{
    $done = (int) $db->query('PRAGMA user_version')->fetchColumn();
    foreach ($steps as $number => $sql) {
        if ($number > $done) {
            $db->beginTransaction();
            $db->exec($sql);
            $db->exec("PRAGMA user_version = $number");
            $db->commit();
        }
    }
    return count($steps) - $done;
}

$db = new PDO('sqlite::memory:');
echo migrate($db, $steps), " steps, ";
echo migrate($db, $steps), " steps\n";
```

Never change a step that has already run somewhere. Write a new one. Laravel and Doctrine have the same idea ready to use.

> [!try]
> Add a step 4 to the example that creates a table `customers`. What does the third call of `migrate` say?

**→ Challenge: A Step That Fails Halfway**

---

## Chapter 11 — Composer, Namespaces and Tests

> [!story]
> Two suppliers both deliver a "Type 7 cutter", and they aren't the same. Since then every part carries the name of its maker: *Sri Tools, Type 7*. And before a repaired machine prints for customers again, Thara runs three sheets through it: a normal one, the thinnest and the thickest. It takes one minute. The one time Thara skipped it, 4,000 wedding cards went into the bin.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Namespaces and Autoload | 11.1 |
| Composer | 11.2 |
| Tests With PHPUnit | 11.3 |
| Stand-Ins for the World | 11.4 |
| Tools That Read Along | 11.5 |

### Lab 11.1 — Namespaces and Autoload

A namespace is the surname of a class. Two classes `Cart` can live side by side if the surname is different.

```php
<?php
namespace Shop\Order;

final class Cart
{
}

echo Cart::class, "\n";             // the full name
echo namespace\Cart::class, "\n";
echo \strlen('abc'), "\n";          // \ in front: from the top, no surname
echo (new \DateTimeImmutable('2026-01-01'))->format('Y'), "\n";
```

In other files you write `use Shop\Order\Cart;` at the top and then only `Cart`.

How does PHP find the file? When it meets an unknown class, it calls a function that you have registered:

```php
<?php
spl_autoload_register(function (string $class): void {
    echo "PHP asks for: $class\n";
    eval('namespace Shop; class Mug { public string $colour = "blue"; }');   // here: require 'src/Mug.php'
});
$mug = new Shop\Mug();
echo $mug->colour, "\n";
new Shop\Mug();                     // known by now, nobody asks again
```

| Rule of PSR-4 | Example |
|---|---|
| the prefix belongs to a folder | `Shop\` is `src/` |
| further parts are folders | `Shop\Order\Cart` is `src/Order/Cart.php` |
| one class, one file | same name, same big and small letters |

> [!mistake]
> **`cart.php` instead of `Cart.php`.** Windows and Mac don't care, Linux does. So it works for you and breaks on the server: "Class not found".

**→ Challenge: Where Does This Class Live?**

### Lab 11.2 — Composer

Composer gets packages and writes the autoload function for you. Install it from [getcomposer.org](https://getcomposer.org).

```bash
composer init --name=thara/shop --autoload=src/ --no-interaction
composer require monolog/monolog          # for the program
composer require --dev phpunit/phpunit    # only for you
composer install                          # everything from the lock file
composer audit                            # known security holes?
```

| File | What it is | In git? |
|---|---|---|
| `composer.json` | what you want: names and ranges like `^3.0` | yes |
| `composer.lock` | the exact version of everything | yes |
| `vendor/` | the packages | no |

```php local
// index.php, the only require in the whole project
require __DIR__ . '/vendor/autoload.php';

use Shop\Order\Cart;

$cart = new Cart();
```

`^3.2` allows 3.2 up to below 4. `~3.2.1` allows only 3.2.x.

**→ Challenge: Install or Update?**

### Lab 11.3 — Tests With PHPUnit

A test calls your code and compares the answer with what it should be.

```php local
// tests/PriceTest.php
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class PriceTest extends TestCase
{
    public static function amounts(): array
    {
        return [
            'one below the border' => [99, 300],
            'exactly at the border' => [100, 250],
        ];
    }

    #[DataProvider('amounts')]
    public function testPriceForOneCard(int $count, int $expected): void
    {
        self::assertSame($expected, priceForOne($count));
    }

    public function testRefusesZero(): void
    {
        $this->expectException(InvalidArgumentException::class);
        priceForOne(0);
    }
}
```

```bash
vendor/bin/phpunit tests
```

The core of every test tool fits into a few lines. Here it is, with a bug in the function under test:

```php
<?php
function priceForOne(int $count): int
{
    return $count > 100 ? 250 : 300;       // the bug sits at the border
}
foreach (['one below' => [99, 300], 'at the border' => [100, 250], 'above' => [101, 250]] as $name => [$count, $expected]) {
    $got = priceForOne($count);
    echo $got === $expected ? "ok    $name\n" : "FAIL  $name: expected $expected, got $got\n";
}
```

| `assertSame` | `assertEquals` |
|---|---|
| compares with `===` | compares with `==` |
| your normal choice | for objects with the same content |

> [!ivlothaan]
> Write the test, then break your code on purpose. Does the test turn red? If not, it tests nothing.

**→ Challenge: Write the Tests, We Bring the Bugs**

### Lab 11.4 — Stand-Ins for the World

A test must not send real mails or wait until midnight. So a class doesn't create such things itself. It **gets** them. In the test you hand in a stand-in.

```php
<?php
interface Mailer
{
    public function send(string $to, string $text): void;
}
final class FakeMailer implements Mailer
{
    public array $sent = [];
    public function send(string $to, string $text): void
    {
        $this->sent[] = $to;                  // only writes it down
    }
}
final class Checkout
{
    public function __construct(private Mailer $mailer)
    {
    }
    public function pay(string $customer, int $paise): bool
    {
        if ($paise <= 0) {
            return false;
        }
        $this->mailer->send($customer, 'Thank you');
        return true;
    }
}

$mailer = new FakeMailer();
$checkout = new Checkout($mailer);
$checkout->pay('mani@example.com', 0);
$checkout->pay('divya@example.com', 500);
var_dump($mailer->sent === ['divya@example.com']);
```

| Comes in from outside | Why |
|---|---|
| time | "valid until midnight" in one millisecond |
| mail, SMS, payment | nothing real happens |
| randomness | the same result every time |
| database | an empty SQLite in memory for each test |

**→ Challenge: A Clock You Can Turn**

### Lab 11.5 — Tools That Read Along

| Tool | Finds | Command |
|---|---|---|
| PHPUnit | wrong results | `vendor/bin/phpunit` |
| PHPStan | wrong types, forgotten `null` | `vendor/bin/phpstan analyse src` |
| Pint or PHP-CS-Fixer | untidy code, and repairs it | `vendor/bin/pint` |
| `composer audit` | packages with known holes | `composer audit` |

Put them into `composer.json`. Then `composer check` runs all of them, for you and on GitHub:

```json
{
  "scripts": {
    "check": ["pint --test", "phpstan analyse src --level 6", "phpunit tests"]
  }
}
```

> [!try]
> Make a folder on your PC, run the commands from Lab 11.2, and write one class with one test. This is how every PHP project starts.

**→ Challenge: Green Tests, Hidden Bug**

---

## Chapter 12 — The Web: Requests and Answers

> [!story]
> The counter opens. A customer hands over a slip: *what* they want, *how*, and sometimes a filled-in form. Thara reads it, does the work, and gives back a sheet with a stamp: "done", "not found" or "that's not possible". Then the table is cleared. The next customer gets a clean table, even if it is the same person again. If Thara should recognise them, they must bring their customer card.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| One Request, One Life | 12.1 |
| Read the URL, Print Safe HTML | 12.2 |
| Forms | 12.3 |
| A Router | 12.4 |
| A JSON API | 12.5 |

### Lab 12.1 — One Request, One Life

```php
<?php
$visits = 0;
$visits++;
echo "Visit number $visits, {$_SERVER['REQUEST_METHOD']} {$_SERVER['REQUEST_URI']}\n";

// try: GET /
// try: GET /menu?page=2
```

Each line with `try:` sends one request to this file. Below **▶ Run** you see the status, the headers and the body of every answer. The number is always 1: PHP starts from zero for each request. That sounds like a weakness, but it is the great strength of PHP. A mistake in one request can't damage the next one.

| Variable | Holds |
|---|---|
| `$_SERVER['REQUEST_METHOD']` | `GET`, `POST`, `PUT`, `DELETE` |
| `$_SERVER['REQUEST_URI']` | `/menu?page=2` |
| `$_GET` | what comes after the `?` |
| `$_POST` | the fields of a form |
| `$_COOKIE`, `$_SESSION` | the customer card (Chapter 13) |
| `php://input` | the raw body, for JSON |
| `$_SERVER['HTTP_X_KEY']` | the header `X-Key` |

What has to stay goes into a file, a database or the session:

```php
<?php
$visits = is_file('visits.txt') ? (int) file_get_contents('visits.txt') : 0;
file_put_contents('visits.txt', ++$visits, LOCK_EX);
echo "Visit number $visits\n";

// try: GET /
// try: GET /
```

**→ Challenge: How Often Was This Page Opened?**

### Lab 12.2 — Read the URL, Print Safe HTML

PHP and HTML can stand in one file. `<?= $x ?>` is short for `<?php echo $x ?>`.

```php
<?php
$name = is_string($_GET['name'] ?? null) ? $_GET['name'] : 'friend';
?>
<h2>Vanakkam, <?= htmlspecialchars($name) ?>!</h2>
<?php if ($name === 'friend'): ?>
  <p>Tell me your name in the address bar.</p>
<?php endif ?>

// try: GET /
// try: GET /?name=Mani
// try: GET /?name=%3Cu%3Ebig%3C/u%3E
```

Look at the last answer. The visitor sent `<u>big</u>`. Thanks to `htmlspecialchars` it stays harmless text. Without it the visitor could write HTML and JavaScript into **your** page. This is called **XSS**.

| Goes into | Protect with |
|---|---|
| HTML text and `value="..."` | `htmlspecialchars($x)` |
| a part of a URL | `rawurlencode($x)` or `http_build_query([...])` |
| JavaScript on the page | `json_encode($x, JSON_HEX_TAG \| JSON_HEX_AMP)` |
| SQL | a `?` and `execute` |

> [!mistake]
> **Protecting at the entrance.** Don't store `&lt;b&gt;` in the database. Store what the person wrote, and protect it at the moment you print it. Only there do you know if it goes into HTML, a URL or a mail.

> [!mistake]
> **"Cannot modify header information - headers already sent".** Something was printed before `header()` or `http_response_code()`: a space in front of `<?php` is enough. First think, then print.

**→ Challenge: A Search Page**

### Lab 12.3 — Forms

```php
<?php
$problem = null;
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $count = filter_var($_POST['count'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($count === false) {
        http_response_code(422);
        $problem = 'Please enter a number from 1.';
    } else {
        file_put_contents('orders.txt', "$count\n", FILE_APPEND);
        header('Location: /thanks', true, 303);
        exit;
    }
}
?>
<form method="post">
  <input name="count" value="<?= htmlspecialchars((string) ($_POST['count'] ?? '')) ?>">
  <button>Order</button>
  <?= $problem ? '<p>' . htmlspecialchars($problem) . '</p>' : '' ?>
</form>

// try: GET /
// try: POST / count=ten
// try: POST / count=10
```

| Step | Why |
|---|---|
| check on the **server** | `required` in HTML is only a help. Everybody can send a request without your form |
| show the form again, filled in | nobody wants to type everything twice |
| 422 | "I understood you, but the data is wrong" |
| 303 after success | a reload of the page doesn't order again |
| `exit` after `Location` | otherwise the rest of the file still runs |

**→ Challenge: The Order Form**

### Lab 12.4 — A Router

In old projects each page is a file: `orders.php`, `order_edit.php`. Today **one** file gets all requests and decides who answers. It is called the *front controller*.

```php
<?php
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

[$status, $text] = match (true) {
    $path === '/' => [200, 'Welcome'],
    preg_match('#^/orders/(?<id>\d+)$#', $path, $m) === 1 => [200, "Order {$m['id']}"],
    default => [404, 'This page does not exist'],
};
http_response_code($status);
echo $text;

// try: GET /
// try: GET /orders/7?print=1
// try: GET /orders/abc
```

Only `public/` with `index.php`, pictures and CSS may be reached from outside. Everything else stays one folder higher: your classes, the `.env` file, the uploads.

```bash
php -S localhost:8000 -t public public/index.php
```

**→ Challenge: A Small Router**

### Lab 12.5 — A JSON API

```php
<?php
$body = file_get_contents('php://input');
$order = json_decode($body, true);

header('Content-Type: application/json');
if (!is_array($order) || !is_string($order['item'] ?? null)) {
    http_response_code(422);
    echo json_encode(['error' => 'item is missing']);
    exit;
}
http_response_code(201);
header('Location: /orders/1');
echo json_encode(['id' => 1, 'item' => $order['item']]);

// try: POST /orders {"item": "card"}
// try: POST /orders {"count": 5}
```

| Status | Say it when |
|---|---|
| 200, 201, 204 | fine, created, fine and nothing to say |
| 400 | I can't even read this |
| 401, 403 | who are you? / I know you, but you may not |
| 404, 405 | not here / not with this method |
| 409 | doesn't fit to what is there already |
| 422 | readable, but the data is wrong |
| 429 | too many requests |
| 500 | our mistake |

> [!ivlothaan]
> A good API is boring. The same names everywhere, the same shape for every error, and the right status. Then other people can use it without asking you.

**→ Challenge: An API for Orders**

> [!try]
> Take the example with the visits and add `// try: DELETE /`, which sets the number back to 0.

---

## Chapter 13 — Login and Safety

> [!story]
> Somebody calls: "This is Mani. Please change the delivery address of my order." The voice sounds nice. But Thara asks for the number on the customer card. Later a letter arrives with Mani's name on it, and the signature looks strange. Thara compares it with the one in the book. Trust is good. A signature is better.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Passwords | 13.1 |
| Sessions and Forged Forms | 13.2 |
| Signed Tokens | 13.3 |
| Logged In Is Not Allowed | 13.4 |
| Uploads | 13.5 |
| The Last Look Before You Go Live | 13.6 |

### Lab 13.1 — Passwords

Nobody may know the passwords, not even you. You only store a **hash**: a fingerprint that can't be turned back.

```php
<?php
// changes every time
$hash = password_hash('tea-and-paper', PASSWORD_DEFAULT, ['cost' => 5]);   // cost only for this page
echo $hash, "\n";
echo password_hash('tea-and-paper', PASSWORD_DEFAULT, ['cost' => 5]), "\n";

var_dump(password_verify('tea-and-paper', $hash));
var_dump(password_verify('Tea-and-paper', $hash));
```

The same password gives a different hash each time, because a random **salt** is mixed in. It stands inside of the hash, so `password_verify` finds it.

| | Good? |
|---|---|
| `password_hash` | yes. Slow on purpose |
| `md5`, `sha1`, `hash('sha256', ...)` | no. A graphics card tries billions per second |
| encrypting the passwords | no. Whoever has the key has everything |
| "at least one special sign" | better: at least 10 letters, and no password from the known lists |

**→ Challenge: A Safe Login**

### Lab 13.2 — Sessions and Forged Forms

`session_start()` gives the visitor a cookie with a random number. On the server PHP keeps the data for this number.

```php
<?php
session_start();
if ($_SERVER['REQUEST_URI'] === '/login') {
    session_regenerate_id(true);        // a new number after the login
    $_SESSION['user'] = 'Mani';
} elseif ($_SERVER['REQUEST_URI'] === '/logout') {
    $_SESSION = [];
    session_destroy();
}
echo 'Hello ', $_SESSION['user'] ?? 'stranger';

// changes every time
// try: GET /
// try: POST /login
// try: GET /
// try: POST /logout
// try: GET /
```

The cookie needs three settings. Without them it is easier to steal:

```php local
session_start([
    'cookie_httponly' => true,    // JavaScript can't read it
    'cookie_secure' => true,      // only over https
    'cookie_samesite' => 'Lax',   // not with forms from other websites
    'use_strict_mode' => true,    // only numbers that we have given out
]);
```

The browser sends the cookie along **by itself**. So another website could contain a hidden form that orders something in your shop, in the name of your customer. This attack is called **CSRF**. The protection: a secret value in every form, which the other site can't know.

**→ Challenge: A Form Nobody Else Can Send**

### Lab 13.3 — Signed Tokens

A signature is a hash with a secret. Everybody can read the text, but only you can make the signature.

```php
<?php
$secret = 'only-the-server-knows';
$text = 'order=7&until=1798700000';
$link = $text . '&sig=' . hash_hmac('sha256', $text, $secret);
echo $link, "\n";

[$body, $sig] = explode('&sig=', str_replace('order=7', 'order=8', $link));    // somebody plays with it
var_dump(hash_equals(hash_hmac('sha256', $body, $secret), $sig));
```

| | Session | Signed token (JWT) |
|---|---|---|
| Where is the data? | on the server | in the token, readable for everybody |
| Log out at once | easy: delete it | hard: it stays valid until its time is over |
| Good for | your own website | links in mails, other servers, apps |

> [!mistake]
> **`$a === $b` for signatures.** It stops at the first different letter. Whoever measures the time exactly can guess letter by letter. `hash_equals` always takes the same time.

**→ Challenge: A Ticket Nobody Can Forge**

### Lab 13.4 — Logged In Is Not Allowed

Two different questions: *Who are you?* (login) and *May you do this?* (permission). The second one must be asked for **every** thing, every time.

```php
<?php
final readonly class User { public function __construct(public int $id, public bool $admin = false) {} }
final readonly class Bill { public function __construct(public int $id, public int $userId) {} }

function maySee(User $user, Bill $bill): bool
{
    return $user->admin || $user->id === $bill->userId;
}
$bill = new Bill(7, userId: 1);
var_dump(maySee(new User(1), $bill), maySee(new User(2), $bill), maySee(new User(3, admin: true), $bill));
```

> [!tip]
> For strange things answer 404 instead of 403. Then nobody learns that bill number 8 exists.

**→ Challenge: The Bill of a Stranger**

### Lab 13.5 — Uploads

```php local
$file = $_FILES['photo'];
if ($file['error'] !== UPLOAD_ERR_OK) {
    exit('The upload did not work');
}
$name = storedName($file['name'], file_get_contents($file['tmp_name']));   // from the exercise
move_uploaded_file($file['tmp_name'], __DIR__ . '/../uploads/' . $name);
```

| What the visitor sends | Can you trust it? |
|---|---|
| `$_FILES['x']['name']` | no: `../../index.php`, `photo.php.jpg` |
| `$_FILES['x']['type']` | no: the browser writes whatever it wants |
| `$_FILES['x']['size']` | yes, PHP has measured it |
| the first bytes of the content | better, but still no proof |

For pictures it is best to read and write them again (with GD or Imagick). Then everything hidden inside is gone.

**→ Challenge: A Name for the Upload**

### Lab 13.6 — The Last Look Before You Go Live

| Question | Right answer |
|---|---|
| Is there any variable inside of an SQL text? | no, only `?` |
| Does every `echo` in HTML have `htmlspecialchars`? | yes, or the template does it (Twig, Blade) |
| Do all forms that change something have a token? | yes |
| Does every query for private data ask for the owner? | yes |
| Are there secrets in git? | no, they are in the environment |
| Does the visitor see error messages? | no, `display_errors = Off` |
| Can somebody try 10,000 passwords? | no, after a few tries they must wait |
| Is `unserialize` used on data from outside? | no, `json_decode` |
| Are the packages up to date? | `composer audit` says yes |

A few headers help the browser to protect your visitors:

```php
<?php
header("Content-Security-Policy: default-src 'self'");
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header_remove('X-Powered-By');
echo 'ok';

// try: GET /
```

> [!try]
> Open one of your own PHP pages from Chapter 12 and go through the table. Did you find something?

**→ Challenge: The Last Look**

---

## Chapter 14 — Laravel and Production

> [!story]
> The shop has grown. Thara doesn't build machines any more, but buys a whole print line: paper goes in at the front, finished boxes come out at the back. The new helper thinks it is magic. Thara opens the cover: "Look: a cutter, a folder, a belt. You know all of these. Only somebody else has put them together." A framework is exactly this.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Who Builds the Objects? | 14.1 |
| A Tour Through Laravel | 14.2 |
| Eloquent | 14.3 |
| Caching | 14.4 |
| Jobs in the Back Room | 14.5 |
| PHP on a Real Server | 14.6 |

### Lab 14.1 — Who Builds the Objects?

A class says in its constructor what it needs. But somebody has to build all of it. PHP can look at a class while the program runs. This is **reflection**:

```php
<?php
final class Log {}
final class Mailer
{
    public function __construct(public Log $log, public string $from = 'shop@example.com')
    {
    }
}

foreach ((new ReflectionClass(Mailer::class))->getConstructor()->getParameters() as $parameter) {
    $type = $parameter->getType();
    echo $parameter->getName(), ' needs ', $type->getName(), $type->isBuiltin() ? ' (a simple value)' : ' (a class)', "\n";
}
$log = (new ReflectionClass('Log'))->newInstance();      // build it from its name
echo $log::class, "\n";
```

A **container** uses this to build everything by itself. Every big framework has one.

**→ Challenge: The Heart of Laravel**

### Lab 14.2 — A Tour Through Laravel

**Laravel** is the most popular PHP framework. At the end of 2026 version 13 is the current one. It needs PHP 8.3 or newer.

```bash
composer create-project laravel/laravel printshop
cd printshop
php artisan make:model Order --migration --controller
php artisan migrate
php artisan serve
```

| Folder | You know it as | Chapter |
|---|---|---|
| `routes/web.php`, `routes/api.php` | the router | 12.4 |
| `app/Http/Controllers` | the function behind a route | 12.5 |
| `app/Models` | repository and object in one | 10.4 |
| `database/migrations` | the numbered steps | 10.6 |
| `resources/views` | HTML with `htmlspecialchars` built in: `{{ $name }}` | 12.2 |
| `tests` | PHPUnit | 11.3 |

A route, a check and an answer. If the check fails, Laravel sends the visitor back to the form with the messages, or answers with 422 to an API:

```php local
// routes/web.php
use App\Http\Controllers\OrderController;
use Illuminate\Support\Facades\Route;

Route::get('/orders', [OrderController::class, 'index']);
Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders/{order}', [OrderController::class, 'show']);   // finds the order by its id, or 404
```

```php local
// app/Http/Controllers/OrderController.php
namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index()
    {
        return Order::latest()->paginate(20);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'item' => ['required', 'in:card,poster,banner'],
            'count' => ['required', 'integer', 'min:1', 'max:10000'],
        ]);
        $order = Order::create($data);
        return response()->json($order, 201);
    }

    public function show(Order $order)
    {
        return $order;
    }
}
```

**→ Challenge: An Order for a Mug**

### Lab 14.3 — Eloquent

In Laravel a class stands for a table, and an object for a row.

```php local
// database/migrations/..._create_orders_table.php, inside of up()
Schema::create('orders', function (Blueprint $table) {
    $table->id();
    $table->string('item');
    $table->unsignedInteger('count');
    $table->timestamps();
});
```

```php local
// app/Models/Order.php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = ['item', 'count'];     // only these may come from a form
}
```

```php local
$big = Order::where('count', '>=', 500)->orderByDesc('count')->get();
$order = Order::findOrFail(7);                   // or 404
$order->update(['count' => 200]);
```

| Convenient | What you should know |
|---|---|
| `$order->customer->name` | sends SQL at this moment. In a loop that is N+1 |
| `Order::create($request->all())` | only safe with `$fillable`, better `$request->validated()` or `validate()` |
| `Order::all()` | loads the whole table. Better `paginate` or `chunkById` |

**→ Challenge: Why Is the Laravel Page Slow?**

### Lab 14.4 — Caching

The fastest query is the one you don't send. But a cache can be wrong: it still shows the old value.

```php
<?php
function topItems(): string
{
    $file = 'top.cache';
    if (is_file($file) && time() - filemtime($file) < 60) {
        return 'from the cache: ' . file_get_contents($file);
    }
    $value = 'posters, cards';                 // imagine a slow query
    file_put_contents($file, $value, LOCK_EX);
    return "calculated: $value";
}
echo topItems(), "\n", topItems(), "\n";
```

| Good to cache | Not good |
|---|---|
| the front page, top lists, exchange rates | the cart, the balance of one customer |
| results that may be a minute old | "how many are left?" in the moment of buying |

In real projects the cache is **Redis** or APCu (in the memory of the server), not a file.

**→ Challenge: Calculate Once an Hour**

### Lab 14.5 — Jobs in the Back Room

Everything that takes long and doesn't change the answer goes into a **queue**: mails, invoices as PDF, small pictures, calls to partners. The request only writes down the job. A **worker**, a second PHP program that never ends, does it.

```php local
// in the controller
SendInvoice::dispatch($order);        // takes a millisecond

// app/Jobs/SendInvoice.php
class SendInvoice implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;
    public array $backoff = [10, 60];

    public function __construct(public Order $order) {}

    public function handle(): void
    {
        Mail::to($this->order->email)->send(new InvoiceMail($this->order));
    }
}
```

```bash
php artisan make:job SendInvoice
php artisan queue:work --max-time=3600     # start again after an hour, for fresh memory
```

> [!mistake]
> **The worker doesn't know your new code.** It has loaded the classes once and keeps them. After each deploy: `php artisan queue:restart`.

**→ Challenge: The Worker in the Back Room**

### Lab 14.6 — PHP on a Real Server

`php -S` is only for you. On a server it looks like this:

| Part | Job |
|---|---|
| nginx or Caddy | takes the requests, sends pictures and CSS itself |
| **PHP-FPM** | a group of PHP processes. One process, one request |
| **OPcache** | keeps the translated code in memory. Without it PHP reads all files again each time |
| FrankenPHP, Laravel Octane | keep the whole program in memory. Faster, but then nothing is cleared between two visitors |

How many processes do you need? If a request takes 50 ms, one process does 20 per second. 10 processes do 200. But each one needs memory, about 50 MB. If all are busy, the next visitors wait.

A small image for Docker:

```dockerfile
FROM composer:2 AS packages
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --optimize-autoloader

FROM php:8.4-fpm-alpine
RUN docker-php-ext-install pdo_mysql opcache
COPY docker/php.ini /usr/local/etc/php/conf.d/shop.ini
WORKDIR /app
COPY --from=packages /app/vendor ./vendor
COPY . .
USER www-data
```

```ini
; docker/php.ini
display_errors = Off
log_errors = On
opcache.validate_timestamps = 0    ; the code never changes inside of the image
memory_limit = 128M
max_execution_time = 30
```

| Before each deploy | After it |
|---|---|
| tests and PHPStan are green | open the page `/up`: does the shop answer? |
| `composer install --no-dev` | look into the log for five minutes |
| the migration also works with the **old** code | you know how to go back |

> [!try]
> Install Laravel on your PC with the commands from Lab 14.2 and add the route `/orders`. Which parts do you recognise from your own router?

**→ Challenge: How Many Visitors at Once?**

---

## Chapter 15 — Projects and Final Check

> [!story]
> "Today I'm not here," says Thara and puts the keys on the table. The helper swallows. Then the first customer comes in, and the second one. In the evening the pile is finished. One mistake, found and repaired. Thara looks at the book, nods, and hangs a second name on the door.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| How to Start When Nobody Helps | 15.1 |
| Three Projects | 15.2 |
| Final Check | 15.3 |
| Where to Go From Here | 15.4 |

### Lab 15.1 — How to Start When Nobody Helps

1. **Read the task twice.** Write down every rule as one example: input and output.
2. **Do the smallest thing that works.** One customer, one line, no special cases.
3. **Run it** after every small step. Not after 80 lines.
4. **Then the borders:** nothing, one, a lot, wrong, twice.
5. **Tidy up** when everything works, not before.

```php
<?php
// Step 2 of an invoice: one line that I calculate by hand first: 3 x 1250 = 3750
$line = 'poster;3;1250';
[$item, $count, $paise] = explode(';', $line);
printf("%-10s %3d %10s\n", $item, $count, number_format($count * $paise / 100, 2));
```

| Stuck? | Try |
|---|---|
| "I don't know where to begin" | solve one example with pencil and paper, and look at your hands |
| "It gives the wrong number" | `var_dump` in the middle. Is it still right there? |
| "It worked a minute ago" | go back to that point, and take smaller steps |

**→ Challenge: One Line of the Invoice**

### Lab 15.2 — Three Projects

There are no hints from here on. You have done every part of it before.

| Project | Needs chapters |
|---|---|
| The Invoice Printer | 1, 2, 3 |
| Book the Big Machine | 6, 9, 10 |
| The Payment Message | 10, 12, 13 |

**→ Challenge: Project: The Invoice Printer**

**→ Challenge: Project: Book the Big Machine**

**→ Challenge: Project: The Payment Message**

### Lab 15.3 — Final Check

Two last questions. You can answer both without running anything.

**→ Challenge: Final Check: Read Like a Reviewer**

**→ Challenge: Final Check: Where Did the Number Go?**

### Lab 15.4 — Where to Go From Here

| You want to | Next step |
|---|---|
| prove that you can do it alone | the next stage of this roadmap: build a shop in 10 days, on your own PC |
| get a job with PHP | build a small project with Laravel, put it online with tests, and write a good README |
| work with WordPress | you know the language now. Learn hooks, themes and plugins |
| understand databases better | the track **SQL & Databases** |

> [!ivlothaan]
> You don't have to know everything by heart. Nobody does. You have to know that it **exists**, how to look it up, and how to check if it works. You can do that now.

> [!try]
> Explain to somebody in three sentences what happens between typing an address and seeing the page. If you can do that, you have understood the web.

**→ Challenge: From the Address to the Page**
