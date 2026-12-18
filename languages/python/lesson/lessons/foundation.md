# Python Foundations

## Chapter 1 — First Light

> [!story] Meet Kavi
> Kavi runs a small tea kadai near Chennai Central. Every morning Kavi writes the day's menu on a board, keeps sugar and tea powder in labelled jars, follows the same recipe for every cup, and listens to what each customer orders.
> That is all a program does too. Python just does it very fast. In this chapter we follow Kavi's day, and you will see each Python idea is something you already know from real life.

**What you will learn in this chapter:**

| Kavi's kadai | Python idea | Lab |
|---|---|---|
| Writing on the menu board | `print()` | 1.1 |
| A recipe card | `def` and `return` | 1.1B |
| Labelled jars | variables | 1.2 |
| Milk, sugar, money: different stuff | types | 1.3 |
| Counting the bill | arithmetic | 1.4 |
| Writing nice signboards | strings | 1.5 |
| Customer orders | `input()` | 1.7 |

> [!tip] How to use this page
> Every Python box has a **▶ Run** button. Press it and watch your code run **one line at a time**: which line is running, what is in memory, and what got printed. Change the code and run it again. Breaking things is how you learn.

---

### Lab 1.1 — First Signal: `print()`

> [!story]
> Morning. Kavi opens the shop and writes on the board: "Hello, Python Lab!" Everyone who walks by can read it.

`print()` is Python's board. Whatever you put inside the brackets shows up in the output.

```python
print("Hello, Python Lab!")
```

> [!analogy]
> `print` = the board. The text in quotes `"..."` = the chalk writing. The brackets `( )` = "here is what to write".

You can write many things on one line. `sep` is what goes **between** them, and `end` is what goes **after** the last one:

```python
print("Tea", "Coffee", "Milk", sep=" | ")
print("Boiling", end="...")
print("Ready!")
```

> [!ivlothaan]
> `print(a, b, c)` shows a, b and c. `sep=` changes the gap. `end=` changes what comes at the end (normally a new line). That's the whole tool.

> [!mistake]
> `Print("hi")` fails. Python cares about capital letters: it is `print`, all small.

**Mini-Lab:** Print `# > # > #` using `print("#", "#", "#", sep=" > ")`.

---

### Lab 1.1B — Your First Recipe Card: `def` and `return`

> [!story]
> Kavi does not want to explain the tea recipe again and again to every new helper. So Kavi writes it once on a card: "Give me a name, I give back a greeting." Anyone can use the card.

In Python, the recipe card is a **function**. You write it once with `def`, and `return` hands back the result. Every challenge in this course asks you to fill in a recipe card like this:

```python
def greet(name):
    return f"Vanakkam, {name}!"

message = greet("Dhileep")
print(message)
```

Press ▶ Run and watch: Python first **remembers** the card (line 1), skips the inside, then jumps into it only when line 4 **uses** it.

> [!analogy]
> - `def greet(name):` = the card's title, and `name` is the empty slot on it.
> - `return ...` = the cup you hand back.
> - `greet("Dhileep")` = actually making one cup, with "Dhileep" in the slot.
> - `f"... {name} ..."` = an **f-string**: anything inside `{ }` is filled in with its value.

> [!ivlothaan]
> `def` = write the card. `return` = give back the result. Calling `greet("X")` = use the card. You will learn more about functions in Lab 1.6, but this is enough for now.

> [!mistake]
> `print` inside a function only shows text. The challenges check what you **`return`**. If you print instead of return, the checker gets nothing (`None`).

**→ Challenge: First Light**

---

### Lab 1.2 — Variables: Labelled Jars

> [!story]
> Kavi has jars on the shelf with labels: "sugar", "tea", "price". When the recipe says "add sugar", Kavi does not search. Kavi just picks the jar with that label.

A variable is a label on a value. `=` means "put this in the jar with this label".

```python
item = "Masala Tea"
price = 15
stock = 40
print(item, price, stock)
```

You can empty a jar and put something new in it. The label stays, the value changes:

```python
price = 15
price = price + 5
print("New price:", price)
```

> [!analogy]
> `price = price + 5` looks wrong in maths, but in Python read it right to left: "take what is in `price`, add 5, and put the answer back in the `price` jar".

**Swap two jars in one line.** Python lets you swap without a third jar:

```python
morning = "Tea"
evening = "Coffee"
morning, evening = evening, morning
print(morning, evening)
```

> [!ivlothaan]
> `name = value` puts a value in a labelled jar. Using the name later gives you the value back. `a, b = b, a` swaps. That's variables.

> [!mistake]
> Using a jar before you fill it gives `NameError`. Python reads top to bottom, so set the variable first, use it after.

**Mini-Lab:** Make 3 variables (a word, a whole number, a decimal) and print them in one f-string, like `Language: Python | Age: 30 | Version: 3.12`.

**→ Challenge: Variable Canvas**

---

### Lab 1.3 — Types: Different Kinds of Stuff

> [!story]
> In Kavi's shop, milk is measured in litres, cups are counted, and names are written. You cannot add "Ravi" to 2 litres. Python also knows what **kind** of thing each value is.

| Type | Example | Think of it as |
|------|---------|---------------|
| `int` | `42` | counting things (cups) |
| `float` | `3.5` | measuring things (litres) |
| `str` | `"Ravi"` | text (names, words) |
| `bool` | `True` | yes / no (shop open?) |
| `NoneType` | `None` | an empty jar |

`type()` tells you the kind:

```python
cups = 42
milk = 3.5
customer = "Ravi"
is_open = True
print(type(cups).__name__, type(milk).__name__, type(customer).__name__, type(is_open).__name__)
```

You can convert one kind into another:

```python
print(str(42) + " cups")
print(int("42") + 1)
print(float(3))
print(bool(0), bool(1))
```

> [!mistake]
> `"42" + 1` gives `TypeError`: text plus a number. Convert first: `int("42") + 1`.

> [!ivlothaan]
> Every value has a type. `type(x).__name__` tells you which. `int()`, `float()`, `str()`, `bool()` convert between them.

**→ Challenge: Type Lab**

### Lab 1.3B — Change vs Replace

> [!analogy]
> A **string is a printed menu card**: you cannot change a printed letter, you print a new card. A **list is a whiteboard**: you can rub out and add things, and everyone looking at it sees the change.

```python
name = "kavi"
name.upper()
print(name)
name = name.upper()
print(name)
```

Line 2 made a new card `"KAVI"` but threw it away. Line 4 keeps it by putting it back in the `name` jar.

```python
board = ["tea"]
same_board = board
board.append("coffee")
print(same_board)
```

`same_board` is not a copy. It is a second label on the **same** whiteboard, so it sees "coffee" too. Run it and look at the memory panel.

> [!ivlothaan]
> `int`, `float`, `str`, `bool`, `tuple` never change; you make a new one. `list`, `dict`, `set` can change in place, and every label on them sees the change.

---

### Lab 1.4 — Arithmetic: Counting the Bill

> [!story]
> 3 teas at ₹15 and 2 vadas at ₹10. Kavi does the bill in the head. Python does it like this:

```python
tea = 3 * 15
vada = 2 * 10
bill = tea + vada
print("Total:", bill)
```

| Op | Meaning | Example |
|----|---------|---------|
| `+` `-` `*` | add, subtract, multiply | `5 * 3` → `15` |
| `/` | divide (always gives a decimal) | `5 / 2` → `2.5` |
| `//` | divide, drop the decimal | `5 // 2` → `2` |
| `%` | remainder | `5 % 2` → `1` |
| `**` | power | `5 ** 2` → `25` |

`//` and `%` are a pair. 65 rupees in ₹20 notes:

```python
money = 65
notes = money // 20
change = money % 20
print(notes, "notes of 20, and", change, "rupees left")
```

> [!tip] Order of work
> Like school maths: `**` first, then `* / // %`, then `+ -`. Use `( )` when in doubt.

```python
result = (5 + 3) * 2 ** 3 // 4 % 6
print(result)
```

> [!ivlothaan]
> Seven symbols, and two you may not know: `//` (how many full times) and `%` (what is left over). That's the whole calculator.

**Mini-Lab:** Write an expression with at least 4 different operators that gives exactly `7`.

**→ Challenge: Arithmetic Engine**

---

### Lab 1.5 — Strings: Writing Signboards

> [!story]
> A customer wrote the order badly: `"  masala tea  "`. Kavi cleans it up before writing it on the board.

Strings have **methods**: small tools you call with a dot.

```python
order = "  masala tea  "
print(order.strip())
print(order.strip().upper())
print(order.strip().title())
print(order.count("a"))
```

Each method gives back a **new** string, so you can chain them, one after another:

```python
board = "  masala tea  ".strip().upper().replace(" ", "_")
print(board)
```

> [!analogy]
> Chaining is like a tea filter line: the order goes in, `.strip()` cleans it, `.upper()` makes it big, `.replace()` swaps the spaces. Each step works on what the step before gave it.

Other handy ones:

```python
print("Py" + "thon")
print("Ha" * 3)
print(len("Python"))
print("tea".center(11, "="))
```

**f-strings** put values inside text:

```python
item = "Tea"
price = 15
print(f"{item} costs ₹{price}")
```

> [!ivlothaan]
> Dot + method name: `.strip()`, `.upper()`, `.lower()`, `.title()`, `.replace(a, b)`, `.center(n, ch)`. Chain them left to right. Put values in text with `f"{name}"`.

**Mini-Lab:** Turn `"  python is fun  "` into `"PYTHON_IS_FUN"` with 3 chained methods.

**→ Challenge: String Alchemist**

### Lab 1.5B — String Algorithms: Pattern Play

> [!story]
> Kavi's nephew likes word games. Here are four classic ones. Run each and watch how the text changes line by line.

**Palindrome**: same forwards and backwards. `[::-1]` reverses a string.

```python
def is_palindrome(word):
    cleaned = word.lower().replace(" ", "")
    return cleaned == cleaned[::-1]

print(is_palindrome("Malayalam"))
print(is_palindrome("tea"))
```

**Anagram**: same letters, different order.

```python
def is_anagram(a, b):
    return sorted(a.lower()) == sorted(b.lower())

print(is_anagram("listen", "silent"))
```

**Reverse the words** in a sentence:

```python
def reverse_words(sentence):
    return " ".join(sentence.split()[::-1])

print(reverse_words("Python is fun"))
```

**Caesar cipher**: move each letter forward by a fixed number.

```python
def caesar_cipher(text, shift):
    result = []
    for ch in text:
        if ch.isalpha():
            base = ord("A") if ch.isupper() else ord("a")
            result.append(chr((ord(ch) - base + shift) % 26 + base))
        else:
            result.append(ch)
    return "".join(result)

print(caesar_cipher("Hello", 3))
```

> [!tip]
> The cipher uses a loop and `if`, which come in Chapter 2. For now, press ▶ Run and step through it slowly. You will see `ch` change one letter at a time.

**Mini-Lab:** Write `email_domain(email)` that returns the part after `@` (hint: `.split("@")`).

---

### Lab 1.6 — Functions: Your Own Tools

> [!story]
> Kavi now has two cards: one makes the order loud (`shout`), one puts it in a frame (`frame`). Kavi uses one card's output as the next card's input.

```python
def shout(text):
    return text.upper() + "!"

def frame(text):
    return f"*** {text} ***"

result = frame(shout("python"))
print(result)
```

Run it. Watch Python go **into** `shout` first (the inner call), come back with `"PYTHON!"`, then go into `frame`.

> [!analogy]
> `frame(shout("python"))` works from the inside out, like opening nested boxes: the innermost bracket runs first.

Functions can take more than one slot:

```python
def add_prefix(word, prefix):
    return prefix + word

def repeat(word, times):
    return (word + " ") * times

print(repeat(add_prefix("cat", "super-"), 3))
```

> [!ivlothaan]
> A function is a name for some steps. Slots in, `return` out. Use one function's output as another's input and you can build anything from small pieces.

**Mini-Lab:** Write one function that capitalises and adds `!`, and one that wraps text in `~~~`. Chain them.

**→ Challenge: Function Composer**

---

### Lab 1.7 — Input: Taking the Order

> [!story]
> A customer walks up. Kavi asks "Name?" and waits for the answer. `input()` is Python asking and waiting.

```python
# input: Ravi
name = input("Enter your name: ")
print(f"Vanakkam, {name}!")
```

> [!tip]
> On this page, the `# input: Ravi` line is a **fake customer**: when the code asks, Python gets "Ravi". Change it to your own name and run again.

`input()` **always** gives text, even if the customer types a number. Convert it before doing maths:

```python
# input: 3
cups = int(input("How many teas? "))
print(f"Bill: ₹{cups * 15}")
```

> [!mistake]
> Without `int(...)`, `"3" * 15` repeats the text 15 times instead of multiplying. Try removing `int` and see.

> [!ivlothaan]
> `input("question")` asks and gives back text. Wrap it in `int()` or `float()` when you need a number.

**Mini-Lab:** Ask for a word and a number, then print the word that many times inside `*** ... ***`.

---

### Synthesis Project — ASCII Canvas Builder

> [!story]
> Kavi wants a proper name board for the shop. You will build a function that draws one for any word.

```text
╔════════════╗
║ ★ PYTHON ★ ║
╚════════════╝
```

Here is the plan, one small step at a time. Run it and watch each variable fill up in memory:

```python
word = "  python "
middle = f" ★ {word.strip().upper()} ★ "
width = len(middle)
top = "╔" + "═" * width + "╗"
bottom = "╚" + "═" * width + "╝"
print(top)
print("║" + middle + "║")
print(bottom)
```

Your job in the challenge: put this inside `def ascii_canvas(word):`, use at least 2 helper functions, **return** the three lines joined with `"\n"` instead of printing them, and return `""` for an empty word.

> [!ivlothaan]
> Look at what you used: variables, string methods, `len`, `*` on strings, f-strings and functions. That is all of Chapter 1, and you just drew a signboard with it.

**→ Challenge: ASCII Canvas Builder**

---

## Chapter 2 — Control Flow: The Decision Engine

Concepts in this chapter: `if`/`elif`/`else`, comparison operators, truthiness, `for` loops, `range()`, `while`, `break`/`continue`, `else` on loops, `in` operator, `match`/`case`

### Lab 2.1 — Branching: The Crossroads

`if`/`elif`/`else` lets code choose different paths based on conditions.

```python
score = 85
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
else:
    grade = "C"
```

Truthiness: values are `False` in boolean context if they are `0`, `""`, `[]`, `None`. Everything else is `True`.

```python
if name:  # works for any non-empty string
    print(f"Hello, {name}")
```

**Mini-Lab:** Write code that takes a number and returns `"positive"`, `"negative"`, or `"zero"`.

**→ Challenge: Grade Classifier**

### Lab 2.1B — Classic Branching Puzzles

These short exercises sharpen conditional thinking:

**Even or Odd:**

```python
def even_or_odd(n: int) -> str:
    return "even" if n % 2 == 0 else "odd"
```

**FizzBuzz** — the classic interview staple:

```python
def fizzbuzz(n: int) -> str:
    if n % 15 == 0:
        return "FizzBuzz"
    if n % 3 == 0:
        return "Fizz"
    if n % 5 == 0:
        return "Buzz"
    return str(n)
```

**Rock Paper Scissors:**

```python
def rps(a: str, b: str) -> str:
    beats = {"rock": "scissors", "scissors": "paper", "paper": "rock"}
    if a == b:
        return "draw"
    return "A wins" if beats[a] == b else "B wins"
```

**Mini-Lab:** Write a function `leap_year(year)` that returns `True` if the year is divisible by 400, or divisible by 4 but not by 100.

**→ Challenge: Branching Puzzles**

### Lab 2.2 — Loops: Repetition Creates Pattern

`for` iterates over any sequence. `range()` generates number sequences.

```python
for i in range(5):
    print(i * "#")   # pyramid of hashes
```

`while` loops until a condition fails:

```python
count = 0
while count < 5:
    print("." * count)
    count += 1
```

`break` exits early. `continue` skips to next iteration. `else` runs if no `break` occurred.

```python
for n in range(2, 10):
    for x in range(2, n):
        if n % x == 0:
            break
    else:
        print(n, "is prime")
```

**Mini-Lab:** Use a loop to print a diamond pattern where the height is given by a variable.

**→ Challenge: Loop Weaver**

### Lab 2.3 — Match: Structural Branching (3.10+)

`match`/`case` branches on the *shape* of data — more powerful than `if` chains.

```python
def describe(value):
    match value:
        case 0:
            return "zero"
        case int() as n if n > 0:
            return f"positive int {n}"
        case [a, b]:
            return f"list with two items: {a}, {b}"
        case _:
            return "something else"
```

**Mini-Lab:** Write a `match` that handles a string `"on"` or `"off"`, an int between 1-10, and a default.

**→ Challenge: Match Master**

### Animlab: Pattern Forge

Synthesize everything: use nested loops and conditionals to generate complex ASCII patterns. The function takes a pattern type and size, then produces a geometric ASCII art piece.

```python
def pattern_forge(pattern: str, size: int) -> str:
```

**Possible patterns:** `"checkerboard"`, `"diamond"`, `"pyramid"`, `"spiral"`

Each pattern requires creative use of loops and conditionals — calculating row/column values, deciding when to print which character, building the output line by line.

**→ Challenge: Pattern Forge**

---

## Chapter 3 — Collections: Lists, Tuples, Dicts, Sets

Concepts in this chapter: lists (index, slice, append, extend, sort), tuples (packing, unpacking), dicts (get, setdefault, keys/values/items), sets (| & - ^), `in`, `del`, `sorted()`, nested structures

### Lab 3.1 — Lists: Ordered Palettes

Lists hold sequences you can modify — append, insert, remove, sort.

```python
colors = ["red", "green", "blue"]
colors.append("yellow")
colors.sort()
second = colors[1]        # "green"
subset = colors[1:3]      # ["green", "yellow"]
```

**Mini-Lab:** Take a list of numbers, sort them descending, and return every second element.

**→ Challenge: List Crafter**

### Lab 3.1B — Stack & Queue: Two Classic Data Structures

Lists make excellent stacks (LIFO) and queues (FIFO):

**Stack** — last in, first out, like a pile of plates:

```python
stack = []
stack.append("first")    # push
stack.append("second")
stack.append("third")
top = stack.pop()        # "third" — last in, first out
```

Use `stack[-1]` to peek without removing.

**Queue** — first in, first out, like a line at a store:

```python
from collections import deque

queue = deque()
queue.append("first")    # enqueue
queue.append("second")
queue.append("third")
front = queue.popleft()  # "first" — first in, first out
```

`deque` is efficient for both ends; `list.pop(0)` is slow for large lists.

**Browser history (stack):** Navigate back to previous pages:

```python
def browse():
    history = []
    current = "home"
    while True:
        cmd = input(f"[{current}] (next/back/quit): ")
        if cmd == "next":
            history.append(current)
            current = input("URL: ")
        elif cmd == "back" and history:
            current = history.pop()
        elif cmd == "quit":
            break
```

**Task queue (deque):** Process items in order, with priority inserts:

```python
tasks = deque(["render", "save", "email"])
while tasks:
    task = tasks.popleft()
    print(f"Processing {task}...")
```

**Mini-Lab:** Implement a `Stack` class with `push`, `pop`, `peek`, and `is_empty` methods using a Python list. Then write a function that uses a stack to check if a string of brackets `()[]{}` is balanced.

**→ Challenge: Stack & Queue**

### Lab 3.2 — Tuples: Immutable Anchors

Tuples cannot change — use them for fixed data and multiple returns.

```python
def min_max(nums):
    return min(nums), max(nums)

low, high = min_max([3, 1, 7, 2])  # tuple unpacking
```

**Mini-Lab:** Write a function that returns a tuple of (sum, count, average) for a list of numbers.

**→ Challenge: Tuple Reporter**

### Lab 3.3 — Dicts: Key-Value Maps

Dicts map keys to values — fast lookups, flexible structures.

```python
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1

# Or use defaultdict:
from collections import defaultdict
counts = defaultdict(int)
for word in words:
    counts[word] += 1
```

**Mini-Lab:** Count character frequencies in a string using a dict, then return the top 3.

**→ Challenge: Frequency Map**

### Lab 3.4 — Sets: Unique Collections

Sets store unique elements and support mathematical operations.

```python
a = {1, 2, 3, 4}
b = {3, 4, 5, 6}
a & b   # {3, 4} — intersection
a | b   # {1, 2, 3, 4, 5, 6} — union
a - b   # {1, 2} — difference
```

**Mini-Lab:** Given two lists, return the elements that appear in both, uniquely.

**→ Challenge: Set Alchemist**

### Animlab: Mosaic Builder

Build a color-mosaic text grid. Take a palette (dict of char→color), a template grid (list of lists), and render it as a colored ASCII mosaic.

```python
def mosaic_builder(palette: dict, grid: list) -> str:
```

Uses lists for the grid, dicts for palette mapping, sets for unique color validation, and comprehensions for transformation.

**→ Challenge: Mosaic Builder**

---

## Chapter 4 — Comprehensions & Generators

Concepts in this chapter: list/dict/set comprehensions, nested comprehensions, generator expressions, `yield`, generator functions, `itertools`

### Lab 4.1 — Comprehensions: Expressive Data Transformation

List comprehensions replace manual loops with a single expression:

```python
squares = [x**2 for x in range(10) if x % 2 == 0]
# [0, 4, 16, 36, 64]

pairs = [(a, b) for a in range(3) for b in range(3)]
# [(0,0), (0,1), ... , (2,2)]
```

Dict and set comprehensions follow the same pattern:

```python
square_map = {x: x**2 for x in range(5)}
evens = {x for x in range(10) if x % 2 == 0}
```

**Mini-Lab:** Use a single dict comprehension to swap keys and values of a dict (assume values are unique).

**→ Challenge: Comprehension Studio**

### Lab 4.2 — Generators: Lazy Power

Generator expressions use `()` instead of `[]` — they produce values on demand, not all at once.

```python
sum(x**2 for x in range(1000000))  # no intermediate list created
```

Generator functions use `yield`:

```python
def fibonacci(limit):
    a, b = 0, 1
    while a < limit:
        yield a
        a, b = b, a + b
```

**Mini-Lab:** Write a generator that yields every nth line of a file (simulated with a list of strings).

**→ Challenge: Generator Pipeline**

### Lab 4.3 — itertools: Composable Iterators

`itertools` provides building blocks for iterator composition:

```python
from itertools import chain, cycle, groupby, pairwise

chain([1,2], [3,4])        # 1, 2, 3, 4
cycle("AB")                 # A, B, A, B, ...
groupby("AAABBBCC", key)    # groups consecutive elements
pairwise("ABCD")            # (A,B), (B,C), (C,D)
```

**Mini-Lab:** Use `itertools.chain` and `cycle` to create a repeating pattern of symbols of length n.

**→ Challenge: itertools Artist**

### Animlab: Infinite Pattern Stream

Build a generator pipeline that produces an infinite stream of visual patterns. Chain generator functions to transform the stream step by step — no intermediate lists.

```python
def pattern_stream(kind: str) -> Iterator[str]:
```

Generators for wave patterns, noise patterns, or fractal-inspired sequences. The pipeline: `base_generator → transform → format → limit`.

**→ Challenge: Infinite Pattern Stream**

---

## Chapter 4B — Recursion: Functions That Call Themselves

Concepts in this chapter: base case, recursive case, call stack, recursion vs iteration, memoization, `sys.setrecursionlimit`

### Lab 4B.1 — The Anatomy of Recursion

A recursive function calls itself with a smaller problem until reaching a base case:

```python
def factorial(n: int) -> int:
    if n <= 1:          # base case
        return 1
    return n * factorial(n - 1)   # recursive case

print(factorial(5))  # 120
```

Every recursive call adds a frame to the call stack. When the base case is reached, the stack unwinds.

**Fibonacci** — two recursive branches:

```python
def fib(n: int) -> int:
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(10))  # 55
```

Plain recursion recomputes the same values repeatedly. **Memoization** caches results:

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib_memo(n: int) -> int:
    if n <= 1:
        return n
    return fib_memo(n - 1) + fib_memo(n - 2)

print(fib_memo(100))  # 354224848179261915075 — instant!
```

**Mini-Lab:** Write a recursive `sum_digits(n)` function that sums the digits of a positive integer. Then rewrite it iteratively and compare.

**→ Challenge: Recursive Sum**

### Lab 4B.2 — Recursion vs Iteration

Every recursive solution has an iterative equivalent. Recursion wins on elegance; iteration wins on performance and stack safety:

```python
# Recursive directory walk
def find_py_files(path):
    results = []
    for entry in path.iterdir():
        if entry.is_dir():
            results.extend(find_py_files(entry))
        elif entry.suffix == ".py":
            results.append(entry)
    return results

# Iterative (explicit stack)
def find_py_files_iter(path):
    results = []
    stack = [path]
    while stack:
        current = stack.pop()
        for entry in current.iterdir():
            if entry.is_dir():
                stack.append(entry)
            elif entry.suffix == ".py":
                results.append(entry)
    return results
```

**Tail recursion** — when the recursive call is the last operation. Python doesn't optimize tail calls, but the pattern is still useful for understanding:

```python
def factorial_tail(n: int, acc: int = 1) -> int:
    if n <= 1:
        return acc
    return factorial_tail(n - 1, n * acc)
```

**Mini-Lab:** Write a recursive `flatten(nested_list)` that turns `[1, [2, [3, 4]], 5]` into `[1, 2, 3, 4, 5]`. Then write the iterative version and compare stack usage.

**→ Challenge: Recursive Flatten**

### Animlab: Recursive Art Generator

Use recursion to generate fractal-like ASCII patterns — a tree that branches, or a Sierpinski triangle:

```python
def fractal_tree(branches: int, width: int) -> str:
    """Generate a recursive ASCII tree pattern"""
    if branches <= 1:
        return "🌿"
    ...
```

```python
def sierpinski(n: int) -> str:
    """Generate a Sierpinski triangle of order n"""
    if n == 0:
        return "▲"
    smaller = sierpinski(n - 1).split("\n")
    ...
```

**→ Challenge: Fractal Generator**

---

## Chapter 4C — Sorting & Search Algorithms

Concepts in this chapter: Bubble Sort, Insertion Sort, Merge Sort, Quick Sort, Binary Search, time complexity, built-in `sorted()` and `.sort()`

### Lab 4C.1 — Quadratic Sorts: Bubble & Insertion

Simple sorts, useful for small datasets:

```python
def bubble_sort(arr: list) -> list:
    items = arr[:]
    n = len(items)
    for i in range(n):
        swapped = False
        for j in range(n - i - 1):
            if items[j] > items[j + 1]:
                items[j], items[j + 1] = items[j + 1], items[j]
                swapped = True
        if not swapped:  # already sorted — early exit
            break
    return items

print(bubble_sort([3, 1, 4, 1, 5, 9]))  # [1, 1, 3, 4, 5, 9]
```

Insertion Sort builds the sorted list one element at a time:

```python
def insertion_sort(arr: list) -> list:
    items = arr[:]
    for i in range(1, len(items)):
        key = items[i]
        j = i - 1
        while j >= 0 and items[j] > key:
            items[j + 1] = items[j]
            j -= 1
        items[j + 1] = key
    return items
```

Both are O(n²) — fine for ~1000 items, slow beyond that.

**Mini-Lab:** Add a `key` parameter to `bubble_sort` so it can sort by a function (like `sorted()` does). Sort a list of strings by length.

**→ Challenge: Bubble Sorter**

### Lab 4C.2 — Divide & Conquer: Merge & Quick Sort

These recursive sorts achieve O(n log n) by splitting the problem:

**Merge Sort** — split, sort halves, merge:

```python
def merge_sort(arr: list) -> list:
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left: list, right: list) -> list:
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    return result + left[i:] + right[j:]

print(merge_sort([3, 1, 4, 1, 5, 9, 2, 6]))
```

**Quick Sort** — pick a pivot, partition, recurse:

```python
def quick_sort(arr: list) -> list:
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quick_sort(left) + middle + quick_sort(right)
```

In-place Quick Sort avoids extra lists but is trickier to implement.

**Mini-Lab:** Implement an in-place version of Quick Sort that modifies the list directly (no extra lists). Use Lomuto or Hoare partition scheme.

**→ Challenge: Quick Sorter**

### Lab 4C.3 — Binary Search

Search a sorted array in O(log n) time:

```python
def binary_search(arr: list, target) -> int:
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

print(binary_search([1, 3, 5, 7, 9, 11], 7))  # 3
```

Recursive version:

```python
def binary_search_rec(arr: list, target, left=0, right=None) -> int:
    if right is None:
        right = len(arr) - 1
    if left > right:
        return -1
    mid = (left + right) // 2
    if arr[mid] == target:
        return mid
    if arr[mid] < target:
        return binary_search_rec(arr, target, mid + 1, right)
    return binary_search_rec(arr, target, left, mid - 1)
```

**Mini-Lab:** Write a `binary_search_leftmost` function that returns the index of the first occurrence of a value (useful when duplicates exist).

**→ Challenge: Binary Search**

### Animlab: Algorithm Visualizer

Build a function that takes a sorting algorithm name and a list, runs the sort, and returns each step as an ASCII bar chart:

```python
def visualize_sort(algorithm: str, arr: list) -> str:
    """Return a multi-line string showing each step of the sort"""
    ...
```

Render bars as `█` repeated by value, side by side. Show the list state after each pass.

**→ Challenge: Sort Visualizer**

---

