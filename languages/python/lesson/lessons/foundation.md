# Python Foundations

## Chapter 1 — First Light

Welcome to the Python Lab. Every tool you learn here produces something you can see, touch, and remix. This isn't a lecture — it's a workshop.

---

### Lab 1.1 — First Signal: `print()`

Your first tool is `print()`. It sends text to the output window — your window into what Python is doing.

```python
print("Hello, Python Lab!")
```

`print()` can take multiple arguments and customize how they connect:

```python
print("Hello", "Python", "Lab", sep=" | ")
# Hello | Python | Lab

print("Loading", end="...")
print("Done")
# Loading...Done
```

**Mini-Lab:** Print a row of 5 symbols using `sep` and `end` to create a pattern.

```
# > # > #
```

**→ Challenge: First Light**

---

### Lab 1.2 — Variables: Your Lab Notebook

Variables store values so you can reuse and transform them.

```python
name = "Python"
age = 30
version = 3.12
```

Python uses `snake_case` for variable names. A variable holds whatever you assign — no type declaration needed.

```python
message = "hello"
message = message.upper()  # now "HELLO"
```

Swap two variables in one line:

```python
a, b = b, a
```

**Mini-Lab:** Declare 3 variables (string, number, float) and print them in an f-string.

```
Language: Python | Age: 30 | Version: 3.12
```

**→ Challenge: Variable Canvas**

---

### Lab 1.3 — Types: The Material Palette

Every value in Python has a type. `type()` reveals what you're working with.

| Type | Example | `type()` says |
|------|---------|---------------|
| `int` | `42` | `<class 'int'>` |
| `float` | `3.14` | `<class 'float'>` |
| `str` | `"hello"` | `<class 'str'>` |
| `bool` | `True` | `<class 'bool'>` |
| `NoneType` | `None` | `<class 'NoneType'>` |

Convert between types:

```python
str(42)    # "42"
int("42")  # 42
float(3)   # 3.0
bool(1)    # True
```

**Mini-Lab:** Create 5 variables of different types, then print the type name of each without the `<class>` wrapper — use `type(x).__name__`.

**→ Challenge: Type Lab**

### Lab 1.3B — Immutability: Change vs Replace

Some types are immutable — once created, their value cannot change. You can only replace them with a new object.

```python
name = "Python"
name.upper()        # "PYTHON" — but name is still "Python"!
name = name.upper() # reassign to change it
```

`int`, `float`, `str`, `bool`, `tuple` are immutable. `list`, `dict`, `set` are mutable:

```python
x = 5
y = x      # y points to the same 5
x = 10     # x now points to a new 10; y is still 5

items = [1, 2]
copy = items
items.append(3)   # both items and copy see [1, 2, 3] — same list mutated!
```

Use `id()` to see object identity — same id means same object:

```python
a = "hello"
b = a.upper().lower()  # new string
print(id(a) == id(b))  # False
```

**Mini-Lab:** Show that integers are immutable by creating two variables that start equal, reassigning one, and verifying the other is unchanged. Then show lists are mutable by doing the same operation and seeing both change.

**→ Challenge: Immutability Lab**

---

### Lab 1.4 — Arithmetic: The Transformation Engine

Python's arithmetic operators turn numbers into new numbers.

| Op | Meaning | Example |
|----|---------|---------|
| `+` | add | `5 + 3` → `8` |
| `-` | subtract | `5 - 3` → `2` |
| `*` | multiply | `5 * 3` → `15` |
| `/` | float divide | `5 / 2` → `2.5` |
| `//` | floor divide | `5 // 2` → `2` |
| `%` | modulo | `5 % 2` → `1` |
| `**` | power | `5 ** 2` → `25` |

Precedence follows math rules — `**` before `*` before `+`. Use `()` to control order.

```python
result = (5 + 3) * 2 ** 3 // 4 % 6
#         (8) * 8 // 4 % 6
#         64 // 4 % 6
#         16 % 6
#         4
```

**Mini-Lab:** Write an expression using at least 4 different operators that produces exactly `7`.

**→ Challenge: Arithmetic Engine**

---

### Lab 1.5 — Strings: Your Creative Medium

Strings are the most versatile material in the lab. You can combine, repeat, and transform them.

**Combine and repeat:**

```python
"Py" + "thon"       # "Python"
"Ha" * 3            # "HaHaHa"
len("Python")       # 6
```

**Built-in methods transform strings:**

```python
"  hello world  ".strip()       # "hello world"
"hello".upper()                 # "HELLO"
"HELLO".lower()                 # "hello"
"a,b,c".replace(",", " | ")    # "a | b | c"
"hello".count("l")              # 2
"hi".center(11, "=")           # "====hi====="
```

**Chain them — the real power:**

```python
result = "  messy input  ".strip().upper().replace(" ", "_")
# "MESSY_INPUT"
```

Each method returns a new string; the next method works on that result.

**f-strings embed variables directly:**

```python
name = "Python"
version = 3.12
f"Welcome to {name} v{version}"
# "Welcome to Python v3.12"
```

**Mini-Lab:** Take `"  python is fun  "` and chain at least 3 methods to produce `"PYTHON_IS_FUN"`.

**→ Challenge: String Alchemist**

### Lab 1.5B — String Algorithms: Pattern Play

Real programming often means spotting patterns in text. Here are classic string algorithms:

**Palindrome** — reads same forward and backward:

```python
def is_palindrome(word: str) -> bool:
    cleaned = word.lower().replace(" ", "")
    return cleaned == cleaned[::-1]

print(is_palindrome("racecar"))   # True
print(is_palindrome("A man a plan a canal panama"))  # True
```

**Anagram** — same letters, different order:

```python
def is_anagram(a: str, b: str) -> bool:
    return sorted(a.lower()) == sorted(b.lower())

print(is_anagram("listen", "silent"))  # True
```

**Reverse words** in a sentence:

```python
def reverse_words(sentence: str) -> str:
    return " ".join(sentence.split()[::-1])

print(reverse_words("Python is fun"))  # "fun is Python"
```

**Caesar cipher** — shift letters by a fixed amount:

```python
def caesar_cipher(text: str, shift: int) -> str:
    result = []
    for ch in text:
        if ch.isalpha():
            base = ord("A") if ch.isupper() else ord("a")
            result.append(chr((ord(ch) - base + shift) % 26 + base))
        else:
            result.append(ch)
    return "".join(result)

print(caesar_cipher("Hello", 3))  # "Khoor"
```

**Mini-Lab:** Write a function `email_domain(email)` that extracts the domain from an email address using string methods only (no regex). Then write `mask_email(email)` that keeps only the first and last character of the local part: `j***n@example.com`.

**→ Challenge: String Algorithms**

---

### Lab 1.6 — Functions: Your Own Tools

A function packages a reusable transformation. `def` defines it, `return` sends back the result.

```python
def double(n):
    return n * 2
```

Call it like any built-in:

```python
double(5)  # 10
```

**Functions call other functions — this is function chaining:**

```python
def shout(text):
    return text.upper() + "!"

def frame(text):
    return f"*** {text} ***"

# Chain them:
result = frame(shout("python"))
# "*** PYTHON! ***"
```

Each function does one thing. Combined, they produce something neither could alone.

**Parameters and returns are the glue:**

```python
def add_prefix(word, prefix):
    return prefix + word

def repeat(word, times):
    return (word + " ") * times

# Chain:
repeat(add_prefix("cat", "super-"), 3)
# "super-cat super-cat super-cat "
```

**Mini-Lab:** Write two functions — one that capitalizes and adds `!`, one that wraps in a decorative line. Chain them.

**→ Challenge: Function Composer**

---

### Lab 1.7 — Input: The Conversation Starts

`input()` reads text from the user. It always returns a string.

```python
name = input("Enter your name: ")
print(f"Hello, {name}!")
```

Convert input to work with numbers:

```python
age = int(input("How old are you? "))
print(f"Next year you'll be {age + 1}")
```

**Mini-Lab:** Ask for a word and a number, then print the word repeated that many times inside a frame.

```
Word: Python
Count: 3

*** Python Python Python ***
```

**→ Challenge: ASCII Canvas Builder**

---

### Synthesis Project — ASCII Canvas Builder

Combine everything: variables, types, string methods, functions, chaining, and input. Build a function that transforms a word into a multi-line ASCII art display.

```python
def ascii_canvas(word: str) -> str:
```

**Requirements (hard+):**
- Declare at least 4 variables
- Chain at least 3 string methods on the word (e.g., `.strip().upper().center(...)`)
- Build and chain at least 2 helper functions of your own
- Produce a multi-line string with a decorative border, a transformed and centered word, and a visual pattern above/below
- The result must change meaningfully based on the input word

**Example output for `"Python"`:**

```
╔════════════════════╗
║  ★ PYTHON ★       ║
║  PYTHON PYTHON     ║
║  ★ PYTHON ★       ║
╚════════════════════╝
```

Your canvas can look different — be creative. The tests check the structure, not the exact art style.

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

