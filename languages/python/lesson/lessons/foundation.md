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

In Python, the recipe card is a **function**. You write it once with `def`, and `return` hands back the result. Many coding challenges ask you to fill in a recipe card like this:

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

A variable is a name referring to an object. `=` binds or rebinds that name; it does not copy the object.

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

### Spot the Bug

> [!tip] Why this matters
> AI tools write code fast, but they write bugs too. The person who can **read** code and say "this line is wrong" is the one who stays valuable. Each chapter ends with one small broken program. Run it, read the error, fix it.

**→ Challenge: Spot the Bug: The Missing Bill**

---

**→ Challenge: Chapter 1 Knowledge Check — Python Foundations**

## Chapter 2 — Control Flow: The Decision Engine

> [!story] Kavi starts deciding
> By 8 AM the kadai is full. Kavi is deciding all the time: "Big order? Give a discount." "Milk over? Stop selling." "Next customer, next customer, next customer..."
> Deciding is `if`. Doing the same thing again and again is a **loop**. That is the whole chapter.

**What you will learn in this chapter:**

| Kavi's kadai | Python idea | Lab |
|---|---|---|
| The discount rule board | `if` / `elif` / `else` | 2.1 |
| Yes-or-no questions | `==`, `<`, `and`, `or`, `not` | 2.2 |
| Serving everyone in the queue | `for` and `range()` | 2.3 |
| Boil the milk until it is hot | `while`, `break`, `continue` | 2.4 |
| Understanding the helper's shout | `match` / `case` | 2.5 |
| Drawing patterns on the board | nested loops | Project |

---

### Lab 2.1 — Branching: The Discount Rule Board

> [!story]
> Kavi's rule board says: 10 cups or more, 20% off. 5 cups or more, 10% off. Anything smaller, no discount.

Python reads the rules **from the top** and takes the **first** one that is true. Run it and watch the arrow skip the rules that do not match:

```python
cups = 6
if cups >= 10:
    discount = 20
elif cups >= 5:
    discount = 10
else:
    discount = 0
print(cups, "cups gets", discount, "% off")
```

> [!analogy]
> Think of three doors in a row. Python walks to the first door. Locked? Go to the next. The first door that opens is the one it walks through, and it never looks at the others.
> - `if` = the first door.
> - `elif` ("else if") = the next door, tried only if the earlier ones were locked.
> - `else` = the last door. It is always open.

> [!mistake]
> **Order matters.** If the smaller rule comes first, 12 cups only gets 10%, because Python stops at the first true rule:

```python
cups = 12
if cups >= 5:
    print("10% off")
elif cups >= 10:
    print("20% off")
```

> [!tip]
> Put the strictest rule at the top. Also don't forget the `:` at the end of each rule, and indent the lines inside it (4 spaces).

Rules are most useful inside a recipe card (a function), so you can use them for any number:

```python
def order_size(cups):
    if cups >= 10:
        return "big"
    elif cups >= 5:
        return "medium"
    else:
        return "small"

print(order_size(12))
print(order_size(6))
print(order_size(2))
```

> [!ivlothaan]
> `if` asks a question. `elif` asks the next one only if the earlier answers were No. `else` catches everything left. **Only one block runs.** That's branching.

**Mini-Lab:** Write `sign(n)` that returns `"positive"`, `"negative"` or `"zero"`.

**→ Challenge: Grade Classifier**

---

### Lab 2.2 — Yes-or-No Questions

> [!story]
> Before making tea, Kavi checks: "Is there milk? **And** is there sugar?" If the answer is no, no tea.

Every rule in an `if` is a question with a `True` or `False` answer:

| Question | Python | Example |
|---|---|---|
| equal? | `==` | `cups == 3` |
| not equal? | `!=` | `item != "coffee"` |
| bigger / smaller? | `>` `<` | `stock < 5` |
| bigger or equal? | `>=` `<=` | `age >= 18` |
| both true? | `and` | `milk > 0 and sugar > 0` |
| at least one true? | `or` | `tea or coffee` |
| flip it | `not` | `not open_now` |

```python
milk = 2
sugar = 0
print("Milk left?", milk > 0)
print("Can make sweet tea?", milk > 0 and sugar > 0)
print("Can make anything?", milk > 0 or sugar > 0)
print("Need to buy sugar?", not sugar > 0)
```

`%` gives the **remainder** after dividing. It is the easy way to ask "is this even?":

```python
token = 7
if token % 2 == 0:
    print("Token", token, "is even")
else:
    print("Token", token, "is odd")
```

**Empty means No.** Python treats `0`, `""` (empty text), `[]` (empty list) and `None` as False. Everything else is True:

```python
name = ""
if name:
    print("Vanakkam,", name)
else:
    print("No name given")
```

> [!mistake]
> `=` puts a value in a jar. `==` asks "are these equal?". Writing `if cups = 3:` is a `SyntaxError`.

> [!ivlothaan]
> A condition is just a question that answers `True` or `False`. `and` needs both, `or` needs one, `not` flips. Empty things count as False.

**Mini-Lab:** Write `is_leap(year)`: True if the year divides by 400, or divides by 4 but not by 100. Test 2000, 1900 and 2024.

**→ Challenge: Leap Year Judge**

---

### Lab 2.3 — `for` Loops: Serving the Queue

> [!story]
> Three people are waiting. Kavi does not write three separate steps. Kavi says: "**for** every customer in the queue, make one tea."

```python
queue = ["Ravi", "Meena", "Arun"]
for customer in queue:
    print("One tea for", customer)
print("Queue done!")
```

Watch the Memory panel: `customer` becomes Ravi, then Meena, then Arun. The indented line runs once for each.

`range()` makes numbers for you. `range(1, 4)` gives 1, 2, 3. It **stops before** the last number:

```python
for cup in range(1, 4):
    print("Pouring cup", cup)
```

**Adding things up** is the most common loop. Start at 0 and add each value:

```python
bills = [36, 15, 48]
total = 0
for bill in bills:
    total = total + bill
print("Today's total: Rs", total)
```

**Patterns.** Each row has some spaces, then some stars. Watch how both numbers change with `row`:

```python
height = 4
for row in range(height):
    spaces = " " * (height - row - 1)
    stars = "*" * (2 * row + 1)
    print(spaces + stars)
```

| row | spaces | stars |
|---|---|---|
| 0 | 3 | 1 |
| 1 | 2 | 3 |
| 2 | 1 | 5 |
| 3 | 0 | 7 |

> [!tip]
> A diamond is this triangle, then the same triangle upside down without its widest row. Going backwards is `range(height - 2, -1, -1)`.

**FizzBuzz, kadai style.** Every 3rd token gets a free biscuit, every 5th a free tea, every 15th both. A loop plus `if` rules:

```python
for token in range(1, 16):
    if token % 15 == 0:
        print(token, "tea + biscuit!")
    elif token % 3 == 0:
        print(token, "free biscuit")
    elif token % 5 == 0:
        print(token, "free tea")
    else:
        print(token)
```

> [!ivlothaan]
> `for x in things:` runs the indented block once for each thing, and `x` is the current one. `range(a, b)` counts from a up to b - 1. That's a loop.

**Mini-Lab:** Print the 7 times table: `7 x 1 = 7` up to `7 x 10 = 70`.

**→ Challenge: Loop Weaver**

---

### Lab 2.4 — `while`, `break`, `continue`

> [!story]
> Kavi does not boil milk for "5 minutes". Kavi boils it **while** it is not hot yet, and stops the moment it is.

Use `while` when you do not know how many laps you need, only **when to stop**:

```python
temp = 40
while temp < 100:
    temp = temp + 20
    print("Milk at", temp)
print("Boiled! Time for tea.")
```

> [!mistake]
> If nothing inside the loop changes `temp`, the question never becomes False and the loop runs forever. GethuCode stops it after a while and tells you.

Two loop buttons:
- `continue` = skip **this** lap, go to the next one.
- `break` = leave the loop **now**.

```python
orders = ["tea", "coffee", "tea", "sold out", "tea"]
for item in orders:
    if item == "coffee":
        print("Coffee machine broken, skip")
        continue
    if item == "sold out":
        print("Stock over. Closing!")
        break
    print("Serving", item)
```

> [!ivlothaan]
> `while question:` keeps going as long as the answer is True. `break` = stop the loop. `continue` = skip to the next lap. That's all the loop control there is.

**Mini-Lab:** Start with `stock = 10`. Sell 3 cups per customer in a `while` loop and print the stock left after each customer. Stop when there is not enough for one more.

**→ Challenge: Stock Counter**

---

### Lab 2.5 — `match`: Understanding the Helper's Shout

> [!story]
> The helper shouts short commands across the kadai: "on!" (the stove), "off!", "set ginger tea" (today's special), or a table number like 4. Kavi matches the shout to the right action.

`match` compares one value against **shapes**, top to bottom. `_` means "anything else":

```python
def handle(shout):
    match shout:
        case "on":
            return "Stove ON"
        case "off":
            return "Stove OFF"
        case str() if shout.startswith("set "):
            return "Special: " + shout[4:]
        case int() if 1 <= shout <= 10:
            return "Table " + str(shout)
        case _:
            return "Sorry, say again?"

print(handle("on"))
print(handle("set ginger tea"))
print(handle(4))
print(handle("dance"))
```

> [!analogy]
> - `case "on":` = the shout is exactly "on".
> - `case str() if ...:` = it is text **and** the extra rule is true.
> - `case int() if ...:` = it is a whole number **and** the rule is true.
> - `case _:` = the "anything else" basket at the end.

> [!ivlothaan]
> `match` is a tidy `if / elif` chain for checking what a value **is**. First matching `case` wins, `_` catches the rest.

**→ Challenge: Match Master**

---

### Synthesis Project — Pattern Forge

> [!story]
> On slow afternoons Kavi decorates the board with patterns. Your job: one function that can draw four of them.

A **loop inside a loop** draws a grid: the outer loop picks the row, the inner loop walks across it. `(row + col) % 2` flips between 0 and 1, which gives a checkerboard:

```python
size = 4
for row in range(size):
    line = ""
    for col in range(size):
        if (row + col) % 2 == 0:
            line = line + "#"
        else:
            line = line + "."
    print(line)
```

A **frame** is full on the first and last rows, and only the edges in between:

```python
size = 4
for row in range(size):
    if row == 0 or row == size - 1:
        print("#" * size)
    else:
        print("#" + " " * (size - 2) + "#")
```

In the challenge, `pattern_forge(pattern, size)` picks the pattern with `if / elif`, **returns** the lines joined with `"\n"` instead of printing them, and has no spaces at the end of a line (`line.rstrip()` removes them). The checkerboard there uses a space instead of `.`.

> [!ivlothaan]
> Rules (`if`) + repeat (`for`) + a loop inside a loop. With just these you can draw any pattern. That is all of Chapter 2.

**→ Challenge: Pattern Forge**

---

### Spot the Bug

> [!tip] Why this matters
> AI tools write code fast, but they write bugs too. The person who can **read** code and say "this line is wrong" is the one who stays valuable. Each chapter ends with one small broken program. Run it, read the error, fix it.

**→ Challenge: Spot the Bug: The Wrong Discount**

---

**→ Challenge: Chapter 2 Knowledge Check — Control Flow**

## Chapter 3 — Collections: Lists, Tuples, Dicts, Sets

> [!story] Kavi needs more than one jar
> A jar holds one thing. But Kavi's day has **many** things: a notebook of orders, the shop address that never changes, a menu card with prices, and a register of regular customers.
> Python has one tool for each of these.

**What you will learn in this chapter:**

| Kavi's kadai | Python idea | Lab |
|---|---|---|
| The order notebook | list `[ ]` | 3.1 |
| A pile of plates, a queue of people | stack and queue | 3.2 |
| The shop address card | tuple `( )` | 3.3 |
| The menu card: item → price | dict `{key: value}` | 3.4 |
| The regulars register (no repeats) | set `{ }` | 3.5 |
| The order book: one line per order | list of dicts | 3.6 |
| A tile picture on the wall | all of them together | Project |

---

### Lab 3.1 — Lists: The Order Notebook

> [!story]
> Kavi writes each order on a new line of the notebook. Lines are numbered, and the order they were written in is kept.

```python
orders = ["tea", "coffee", "tea"]
orders.append("vada")
print(orders)
print("First order:", orders[0])
print("Last order:", orders[-1])
print("How many:", len(orders))
```

> [!analogy]
> A list is a notebook with numbered lines, and **numbering starts at 0**. `orders[0]` is the first line, `orders[-1]` the last. `.append(x)` writes a new line at the bottom.

**Sorting and slicing.** `[a:b]` cuts out lines a up to b - 1. `[::2]` takes every second line:

```python
prices = [15, 12, 30, 10, 25]
prices.sort()
print("Low to high:", prices)
print("Cheapest two:", prices[:2])
prices.sort(reverse=True)
print("High to low:", prices)
print("Every second one:", prices[::2])
```

> [!mistake]
> With 3 items, the positions are 0, 1, 2. Asking for `orders[3]` gives `IndexError`. The last item is always `orders[len(orders) - 1]`, or simply `orders[-1]`.

> [!ivlothaan]
> A list keeps many values in order. `[i]` reads one, `.append()` adds, `.sort()` arranges, `[a:b]` cuts a piece. That's lists.

**→ Challenge: List Crafter**

---

### Lab 3.2 — Stack and Queue

> [!story]
> Washed plates go on top of the pile, and Kavi always takes the **top** one. But customers are served **first come, first served**.

A **stack** is last in, first out. A plain list does it with `.append()` and `.pop()`:

```python
plates = []
plates.append("plate 1")
plates.append("plate 2")
plates.append("plate 3")
top = plates.pop()
print("Took:", top)
print("Still in the pile:", plates)
```

A **queue** is first in, first out. `deque` takes from the front quickly with `.popleft()`:

```python
from collections import deque

line = deque(["Ravi", "Meena", "Arun"])
line.append("Kavya")
first = line.popleft()
print("Serving", first)
print("Still waiting:", list(line))
```

> [!ivlothaan]
> Stack = pile of plates (`pop` takes the newest). Queue = line of people (`popleft` takes the oldest). The browser's Back button is a stack. A printer is a queue.

**Mini-Lab:** Use a stack to check if brackets are balanced: push every `(`, pop on every `)`. If you try to pop an empty stack, or the stack is not empty at the end, it is unbalanced.

**→ Challenge: Bracket Checker**

---

### Lab 3.3 — Tuples: The Address Card

> [!story]
> The shop's name, city and pin code are printed on a card. They never change, so Kavi laminated it.

A tuple is a list that **cannot change**. Use it for fixed facts, and for giving back two answers at once:

```python
shop = ("Kavi Tea Kadai", "Chennai", 600003)
name, city, pin = shop
print(name, "in", city, pin)

def cheapest_and_costliest(prices):
    return min(prices), max(prices)

low, high = cheapest_and_costliest([15, 12, 30, 10])
print("Low:", low, "High:", high)
```

`name, city, pin = shop` is **unpacking**: each value goes into its own jar, in order.

> [!mistake]
> `shop[0] = "New name"` gives `TypeError`. That is the point: a tuple protects values that must not change.

> [!ivlothaan]
> Tuple = a list you can't edit, written with `( )`. `return a, b` hands back a tuple, and `x, y = ...` unpacks it.

**Mini-Lab:** Write `stats(nums)` that returns `(total, count, average)` and unpack the three answers.

**→ Challenge: Tuple Reporter**

---

### Lab 3.4 — Dicts: The Menu Card

> [!story]
> Customers don't ask "what is item number 2?". They ask "how much is **tea**?". The menu card goes from a **name** to a **price**.

A dict maps a **key** to a **value**:

```python
menu = {"tea": 12, "coffee": 15, "vada": 10}
print("Tea costs", menu["tea"])
menu["bun"] = 8
menu["tea"] = 13
print(menu)
print(menu.get("juice", "not on the menu"))
```

Walk through every pair with `.items()`:

```python
menu = {"tea": 12, "coffee": 15, "vada": 10}
for item, price in menu.items():
    print(item, "costs Rs", price)
```

**Counting** is the dict's superpower. For each order, take the old count (0 if new) and add 1:

```python
orders = ["tea", "vada", "tea", "coffee", "tea"]
count = {}
for item in orders:
    count[item] = count.get(item, 0) + 1
print(count)
```

**Top sellers.** `sorted` can sort the pairs by a rule. Here the rule is: biggest count first (the minus sign), and A to Z when counts tie:

```python
count = {"tea": 3, "vada": 1, "coffee": 1}
ranked = sorted(count.items(), key=lambda pair: (-pair[1], pair[0]))
print(ranked)
print("Top 2:", ranked[:2])
```

> [!analogy]
> `lambda pair: ...` is a tiny one-line recipe card with no name. `sorted` uses it on each pair to decide the order.

> [!mistake]
> `menu["juice"]` crashes with `KeyError` if juice is not on the card. `menu.get("juice", 0)` is the safe way.

> [!ivlothaan]
> Dict = label → value. `d[key]` reads, `d[key] = v` writes, `.get(key, default)` reads safely, `.items()` loops over pairs. That's dicts.

**→ Challenge: Frequency Map**

---

### Lab 3.5 — Sets: The Regulars Register

> [!story]
> Kavi keeps a register of who came today. Ravi came three times, but his name is written **once**.

A set keeps each value only once, and can compare two groups:

```python
morning = {"Ravi", "Meena", "Arun"}
evening = {"Meena", "Kavya", "Arun"}
print("Came both times:", sorted(morning & evening))
print("Came at least once:", sorted(morning | evening))
print("Only in the morning:", sorted(morning - evening))
print("Unique orders:", sorted(set(["tea", "tea", "vada", "tea"])))
```

- `a & b` = in **both** groups
- `a | b` = in **either** group (joins them)
- `a - b` = in a but **not** in b

> [!tip]
> A set has no order, so we wrap it in `sorted(...)` to print it the same way every time.

> [!ivlothaan]
> Set = a bag with no repeats. `&` finds what is common, `|` joins, `-` removes. `set(list)` removes duplicates in one step.

**→ Challenge: Set Alchemist**

---

### Lab 3.6 — A List of Dicts: The Order Book

> [!story]
> Kavi's order book has one line per order, and every line has the same parts: who, what, how many. That is a **list** (the book) of **dicts** (each line).

This shape is everywhere: data from an API, rows from a database, lines of a spreadsheet. Learn it well, because Data Science and Web both use it all the time.

```python
orders = [
    {"customer": "Ravi", "item": "tea", "qty": 2},
    {"customer": "Meena", "item": "coffee", "qty": 1},
    {"customer": "Ravi", "item": "vada", "qty": 3},
]
print("First order:", orders[0])
print("Who ordered first:", orders[0]["customer"])
for order in orders:
    print(order["customer"], "wants", order["qty"], order["item"])
```

> [!analogy]
> `orders[0]` picks a **line** of the book. `["customer"]` picks a **part** of that line. Read `orders[0]["customer"]` as "line 0, the customer part".

Now combine it with the menu card to work out each person's bill:

```python
menu = {"tea": 12, "coffee": 15, "vada": 10}
orders = [
    {"customer": "Ravi", "item": "tea", "qty": 2},
    {"customer": "Meena", "item": "coffee", "qty": 1},
    {"customer": "Ravi", "item": "vada", "qty": 3},
]
bills = {}
for order in orders:
    amount = order["qty"] * menu[order["item"]]
    bills[order["customer"]] = bills.get(order["customer"], 0) + amount
print(bills)
```

Pick only some rows with a loop and `if`, or sort the rows by one part:

```python
orders = [
    {"customer": "Ravi", "item": "tea", "qty": 2},
    {"customer": "Meena", "item": "coffee", "qty": 1},
    {"customer": "Arun", "item": "tea", "qty": 4},
]
teas = []
for order in orders:
    if order["item"] == "tea":
        teas.append(order["customer"])
print("Tea people:", teas)
biggest = sorted(orders, key=lambda o: o["qty"], reverse=True)
print("Biggest order:", biggest[0]["customer"])
```

> [!ivlothaan]
> List of dicts = rows of a table. Loop over the rows, read each part with `row["name"]`, and use the patterns you already know (counting, filtering, sorting). That's how real data looks.

**→ Challenge: Order Book**

---

### Synthesis Project — Mosaic Builder

> [!story]
> Kavi wants a tile picture on the wall. Each letter in the plan stands for a tile colour.

The **grid** is a list of rows. The **palette** is a dict from letter to tile. Look up every letter:

```python
palette = {"#": "🟫", ".": "⬜", "*": "🟨"}
grid = ["..*..", ".###.", "#####"]
for row in grid:
    line = ""
    for ch in row:
        line = line + palette[ch]
    print(line)
```

To check every row has the same length, put the lengths in a **set**. One length means all rows match:

```python
grid = ["..*..", ".###.", "####"]
lengths = set()
for row in grid:
    lengths.add(len(row))
print("Lengths found:", sorted(lengths))
if len(lengths) > 1:
    print("Rows are not the same length!")
```

In the challenge, `mosaic_builder(palette, grid)` **returns** the rows joined with `"\n"`. If the lengths don't match, it must `raise ValueError("...")`. A letter missing from the palette raises `KeyError` on its own.

> [!ivlothaan]
> A list for the rows, a dict for the colours, a set for the check. Each collection does the one job it is good at. That is Chapter 3.

**→ Challenge: Mosaic Builder**

---

### Spot the Bug

> [!tip] Why this matters
> AI tools write code fast, but they write bugs too. The person who can **read** code and say "this line is wrong" is the one who stays valuable. Each chapter ends with one small broken program. Run it, read the error, fix it.

**→ Challenge: Spot the Bug: The Crashing Counter**

---

**→ Challenge: Chapter 3 Knowledge Check — Lists, Dicts & Sets**

## Chapter 4 — Comprehensions & Generators

> [!story] Kavi gets fast
> Kavi used to say: "Take an empty tray. For each price, add 1 rupee, put it on the tray." Now Kavi just says: "**every price plus 1**." One sentence, same work.
> And the token machine does not print 1000 tokens in the morning. It prints **one** token when a customer asks.

**What you will learn in this chapter:**

| Kavi's kadai | Python idea | Lab |
|---|---|---|
| "Every price plus 1" in one sentence | list comprehension | 4.1 |
| Flip the menu card | dict / set comprehension | 4.1 |
| The token machine | generators, `yield`, `next()` | 4.2 |
| Ready-made helpers | `itertools` | 4.3 |
| A never-ending pattern | generator pipeline | Project |

---

### Lab 4.1 — Comprehensions: Say It in One Line

The long way and the short way give the same list. Run it and compare:

```python
prices = [12, 15, 10]
new_prices = []
for p in prices:
    new_prices.append(p + 1)
print(new_prices)

same = [p + 1 for p in prices]
print(same)
```

> [!analogy]
> Read `[p + 1 for p in prices]` out loud: "**p + 1**, for every **p** in **prices**". The first part is what goes on the tray.

Add an `if` at the end to **keep only some** items:

```python
prices = [12, 15, 10, 30, 8]
cheap = [p for p in prices if p <= 12]
print(cheap)
```

The same idea makes dicts and sets. Here we flip the menu card, so a price gives back the item:

```python
menu = {"tea": 12, "coffee": 15, "vada": 10}
by_price = {price: item for item, price in menu.items()}
print(by_price)
print("Rs 15 buys", by_price[15])
lengths = {len(item) for item in menu}
print(sorted(lengths))
```

> [!mistake]
> If a comprehension needs two `if`s and a nested loop to read, write a normal loop instead. Short and clear wins.

> [!ivlothaan]
> `[what for x in things if rule]`. Square brackets give a list, `{k: v for ...}` a dict, `{x for ...}` a set. It's just a loop written in one line.

**→ Challenge: Comprehension Studio**

---

### Lab 4.2 — Generators: The Token Machine

A **generator** is a function with `yield` instead of `return`. Each `yield` hands out one value and **pauses** right there. `next()` wakes it up for one more:

```python
def token_maker():
    n = 1
    while True:
        yield n
        n = n + 1

tokens = token_maker()
print(next(tokens))
print(next(tokens))
print(next(tokens))
```

Watch the arrow: after each `yield` it jumps back to the `print`, and the next `next()` continues from where it paused. `n` is remembered.

> [!analogy]
> `return` = hand over the cup and close the counter. `yield` = hand over one cup and wait at the counter for the next customer.

A `for` loop calls `next()` for you. This one gives every second item:

```python
def every_other(items):
    for i in range(0, len(items), 2):
        yield items[i]

for item in every_other(["tea", "coffee", "vada", "bun", "milk"]):
    print(item)
```

With round brackets, a comprehension becomes a **generator expression**. It makes values one at a time, so it never builds the whole list:

```python
prices = [12, 15, 10]
total = sum(p + 1 for p in prices)
print("Total with tax:", total)
```

> [!ivlothaan]
> `yield` = give one value, pause, continue later. Generators make values **only when asked**, so they can even go on forever without filling memory.

**→ Challenge: Generator Pipeline**

---

### Lab 4.3 — `itertools`: Ready-made Helpers

Python comes with a box of loop helpers. Three you will use a lot:

```python
from itertools import chain, cycle, islice

morning = ["tea", "coffee"]
evening = ["vada", "bun"]
print(list(chain(morning, evening)))

shifts = cycle(["Kavi", "Arun"])
print(list(islice(shifts, 5)))
```

- `chain(a, b)` = walk through a, then b, as if they were one list.
- `cycle(x)` = go round and round x **forever**.
- `islice(stream, n)` = take only the first n from a stream. This is how you safely use something endless.

> [!mistake]
> `list(cycle(...))` never finishes, because the cycle never ends. Always cut it with `islice` first.

**Mini-Lab:** Use `cycle` and `islice` to print `#-#-#-#-` (8 symbols).

**→ Challenge: itertools Artist**

---

### Synthesis Project — Infinite Pattern Stream

> [!story]
> Kavi wants a moving wave on the shop's LED sign, forever. Forever is fine for a generator, as long as we only **take** what we need.

```python
from itertools import cycle

def wave():
    for n in cycle([1, 2, 3, 2]):
        yield "~" * n

def first(stream, count):
    taken = []
    for item in stream:
        if len(taken) == count:
            break
        taken.append(item)
    return taken

print(first(wave(), 6))
```

In the challenge, `pattern_stream(kind)` yields an endless wave, pulse or noise pattern, and `first_patterns(kind, count)` returns the first `count` of them as a list.

> [!ivlothaan]
> One generator makes values forever, another takes just enough. Comprehensions to transform, generators to stream. That is Chapter 4.

**→ Challenge: Infinite Pattern Stream**

---

### Spot the Bug

> [!tip] Why this matters
> AI tools write code fast, but they write bugs too. The person who can **read** code and say "this line is wrong" is the one who stays valuable. Each chapter ends with one small broken program. Run it, read the error, fix it.

**→ Challenge: Spot the Bug: The Lazy Generator**

---

**→ Challenge: Chapter 4 Knowledge Check — Comprehensions & Generators**

## Chapter 4B — Recursion: Functions That Call Themselves

> [!story] Counting the glass tower
> Kavi stacks tea glasses into a tower. To count them, Kavi lifts the top glass and tells the helper: "One. **Now count the rest.**" The helper does the same thing with a smaller tower... until someone gets an empty table and says "zero".
> A function that uses itself on a smaller problem is **recursion**.

**What you will learn in this chapter:**

| Kavi's kadai | Python idea | Lab |
|---|---|---|
| "Count the rest" | a function calling itself | 4B.1 |
| The empty table | the base case (when to stop) | 4B.1 |
| Boxes inside boxes | recursion on nested lists | 4B.2 |
| Writing answers down | memoization | 4B.3 |

---

### Lab 4B.1 — The Two Rules of Recursion

```python
def count_glasses(n):
    if n == 0:
        return 0
    return 1 + count_glasses(n - 1)

print(count_glasses(3))
```

Watch the Memory panel: each call gets **its own box** with its own `n` (3, then 2, 1, 0). When `n` is 0 the answers come back up: 0, 1, 2, 3.

> [!analogy]
> Every recursive function needs two things:
> - **Base case**: the empty table. A small question you can answer straight away (`n == 0`).
> - **Smaller step**: hand a smaller tower to the next helper (`n - 1`).

The classic example is factorial: 5! = 5 × 4 × 3 × 2 × 1.

```python
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(5))
```

Adding up the digits of a number, one digit at a time. `n % 10` is the last digit, `n // 10` is the rest:

```python
def sum_digits(n):
    if n < 10:
        return n
    return n % 10 + sum_digits(n // 10)

print(sum_digits(2024))
```

> [!mistake]
> Forget the base case and the function calls itself forever. Python stops it with `RecursionError: maximum recursion depth exceeded`.

> [!ivlothaan]
> Recursion = "answer the tiny case, otherwise do one step and let the same function handle the rest". Base case + smaller step. That's it.

**Mini-Lab:** Write `power(base, exp)` with recursion: `power(2, 5)` should give 32. What is the base case?

**→ Challenge: Recursive Power**

---

### Lab 4B.2 — Recursion vs a Loop

Anything recursion does, a loop can do too. Here is `sum_digits` again as a loop:

```python
def sum_digits_loop(n):
    total = 0
    while n > 0:
        total = total + n % 10
        n = n // 10
    return total

print(sum_digits_loop(2024))
```

Recursion really shines with **boxes inside boxes**, like a list that has lists inside it. You don't know how deep it goes, but the rule is the same at every level:

```python
def flatten(items):
    flat = []
    for x in items:
        if isinstance(x, list):
            flat.extend(flatten(x))
        else:
            flat.append(x)
    return flat

print(flatten([1, [2, [3, 4]], 5]))
```

> [!tip]
> Folders inside folders, comments with replies, a family tree: anything shaped like boxes inside boxes is a good job for recursion. A simple count or total is usually clearer as a loop.

**→ Challenge: Recursive Flatten**

---

### Lab 4B.3 — Memoization: Write the Answer Down

Fibonacci numbers: each one is the two before it added up (0, 1, 1, 2, 3, 5, 8...). The plain version works out the same answers again and again. `lru_cache` writes each answer down the first time, so the next time it is instant:

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(10))
print(fib(50))
```

> [!ivlothaan]
> Memoization = keep a notebook of answers you already worked out. `@lru_cache` adds that notebook to any function with one line.

**Mini-Lab:** Remove the `@lru_cache` line and try `fib(25)`. Notice how many more steps it takes.

---

### Spot the Bug

> [!tip] Why this matters
> AI tools write code fast, but they write bugs too. The person who can **read** code and say "this line is wrong" is the one who stays valuable. Each chapter ends with one small broken program. Run it, read the error, fix it.

**→ Challenge: Spot the Bug: The Endless Call**

---

## Chapter 4C — Sorting & Search Algorithms

> [!story] Closing time
> At night Kavi lines up the glasses from shortest to tallest, and looks up prices in a long price list. There are smart ways and slow ways to do both. Programmers call these ways **algorithms**.

**What you will learn in this chapter:**

| Kavi's kadai | Python idea | Lab |
|---|---|---|
| Swapping neighbours until sorted | bubble sort | 4C.1 |
| Sorting cards in your hand | insertion sort | 4C.1 |
| Split, sort the halves, merge | merge sort | 4C.2 |
| The guessing game | binary search | 4C.3 |

---

### Lab 4C.1 — Simple Sorts

**Bubble sort**: walk along the row and swap any neighbours that are in the wrong order. After each walk, the tallest glass has "bubbled" to the end:

```python
glasses = [5, 2, 4, 1]
n = len(glasses)
for i in range(n):
    for j in range(n - i - 1):
        if glasses[j] > glasses[j + 1]:
            glasses[j], glasses[j + 1] = glasses[j + 1], glasses[j]
    print("After walk", i + 1, ":", glasses)
```

**Insertion sort**: like sorting playing cards in your hand. Take the next card and slide it left until it is in the right place:

```python
cards = [7, 3, 5, 1]
for i in range(1, len(cards)):
    key = cards[i]
    j = i - 1
    while j >= 0 and cards[j] > key:
        cards[j + 1] = cards[j]
        j = j - 1
    cards[j + 1] = key
    print("Step", i, ":", cards)
```

> [!ivlothaan]
> Both use a loop inside a loop. For 10 items that is fine. For 10,000 items it is about 100 million comparisons, which is slow. That's why the next lab exists.

**→ Challenge: Bubble Sorter**

---

### Lab 4C.2 — Merge Sort: Split, Sort, Merge

> [!story]
> Kavi has 100 bills to sort. Kavi splits them between two helpers, who split theirs again... Single bills are already sorted. Then everyone **merges** two sorted piles into one.

```python
def merge(left, right):
    result = []
    i = 0
    j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i = i + 1
        else:
            result.append(right[j])
            j = j + 1
    return result + left[i:] + right[j:]

def merge_sort(items):
    if len(items) <= 1:
        return items
    mid = len(items) // 2
    return merge(merge_sort(items[:mid]), merge_sort(items[mid:]))

print(merge_sort([5, 2, 4, 1, 3]))
```

| Items | Bubble sort (about) | Merge sort (about) |
|---|---|---|
| 10 | 100 steps | 35 steps |
| 1,000 | 1,000,000 steps | 10,000 steps |

> [!tip]
> In real code, use Python's own `sorted()`. It is a very fast cousin of merge sort. You learn the algorithm to **understand** it, then you use the built-in.

```python
prices = [15, 12, 30, 10]
print(sorted(prices))
print(sorted(prices, reverse=True))
print(sorted(["vada", "tea", "coffee"], key=len))
```

---

### Lab 4C.3 — Binary Search: The Guessing Game

> [!story]
> "I'm thinking of a number from 1 to 100." Smart players guess 50 first. "Higher!" Then 75. Every guess throws away **half** of what is left. You never need more than 7 guesses.

Binary search plays this game on a **sorted** list:

```python
def binary_search(items, target):
    low = 0
    high = len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

prices = [5, 8, 10, 12, 15, 20, 25]
print(binary_search(prices, 20))
print(binary_search(prices, 7))
```

`-1` means "not found". Watch `low`, `mid` and `high` close in on the answer.

> [!mistake]
> Binary search only works on a **sorted** list. On an unsorted list it gives wrong answers without any error.

> [!ivlothaan]
> Sorted list + "look in the middle, throw away half" = found in a few steps, even in a million items. You now know the foundations of searching. Next, practise choosing efficient algorithms.

**Mini-Lab:** Change `binary_search` to count how many guesses it took, and try it on `list(range(1000))`.

**→ Challenge: Binary Search**

---

### Lab 4C.4 — Count work before optimizing

Imagine checking whether an order number appears twice. A nested loop compares pairs; for n items it may do roughly n² comparisons. A set remembers previous values, so a single scan usually suffices.

| Pattern | Time | Extra space |
|---|---|---|
| Compare every pair | O(n²) | O(1) |
| Scan with a set | Average O(n) | O(n) |
| Binary search in an already sorted list | O(log n) | O(1) for an iterative search |

Big O describes growth as input size increases, not an exact stopwatch time. Hash-based lookups are average constant time, not a worst-case guarantee.

```python
def has_duplicate(items):
    seen = set()
    for item in items:
        if item in seen:
            return True
        seen.add(item)
    return False

print(has_duplicate([1, 2, 3, 2]))  # True
print(has_duplicate([]))           # False

orders = [8, 3, 5, 3, 3]
before = orders.copy()
print(has_duplicate(orders))  # True
print(orders == before)       # True
```

At which copy of 3 can you stop scanning? Now try an unsorted list with no repeats. Check that the caller still sees the original order.

Calling `orders.sort()` changes the caller’s list. If you choose a sorting approach, use `sorted(orders)` to make a new list. Compare its O(n log n) worst-case time with the average O(n) set scan.

**→ Challenge: Duplicate Order Detector**

### Lab 4C.5 — Remember the complement

To find two prices adding to a target, calculate the missing price before looking it up. A dictionary can remember each price's earlier index.

```python
def two_sum(items, target):
    seen = {}
    for j, value in enumerate(items):
        missing = target - value
        if missing in seen:
            return [seen[missing], j]
        if value not in seen:
            seen[value] = j
    return []

print(two_sum([2, 7, 11, 15], 9))  # [0, 1]
print(two_sum([3], 6))             # []
```

Check before storing so one item cannot be used twice. Retaining the first index gives a deterministic result when values repeat.

**→ Challenge: Two Order Total**

### Lab 4C.6 — Sliding window

Kavi wants the busiest three consecutive hours. Instead of summing every group again, subtract the hour leaving the window and add the new hour.

```python
def max_window_total(values, k):
    # Precondition: 1 <= k <= len(values)
    total = sum(values[:k])
    best = total
    for i in range(k, len(values)):
        total += values[i] - values[i-k]
        best = max(best, total)
    return best

print(max_window_total([2, 1, 5, 1, 3, 2], 3))  # 9
```

Initialize best from the first window, not zero: all values may be negative. Time is O(n); the initial slice uses O(k) temporary space.

**→ Challenge: Busiest Sales Window**

### Lab 4C.7 — Two pointers

A sorted list lets us eliminate candidates from either end. If the sum is too small, move the left pointer; if too large, move the right pointer. Stop when they meet so one item is never reused.

```python
def sorted_pair(items, target):
    left, right = 0, len(items) - 1
    while left < right:
        total = items[left] + items[right]
        if total == target:
            return True
        if total < target:
            left += 1
        else:
            right -= 1
    return False

print(sorted_pair([1, 3, 5, 8], 8))  # True
```

The scan takes O(n) time and O(1) extra space. Sorting beforehand would add its own cost.

**→ Challenge: Sorted Pair Finder**

### Lab 4C.8 — Prefix sums

To answer many range-total queries, store cumulative totals starting at zero. For a range [left, right), subtract the prefix at left from the prefix at right.

```python
values = [2, 4, 6]
prefix = [0]
for value in values:
    prefix.append(prefix[-1] + value)
print(prefix)            # [0, 2, 6, 12]
print(prefix[3] - prefix[1])  # 10
```

Building the prefix costs O(n) time and space; each valid query costs O(1). Equal endpoints describe an empty range.

**→ Challenge: Sales Range Totals**

### Lab 4C.9 — Heaps

A min-heap keeps its smallest item at index zero. Unlike a sorted list, the remaining items are only partially ordered. Python's heapq module provides efficient insertion and removal.

```python
import heapq
orders = [5, 2, 1, 2]
heapq.heapify(orders)
print(heapq.heappop(orders))  # 1
print(heapq.nsmallest(2, orders))  # [2, 2]
```

Heap construction is O(n); individual push and pop operations are O(log n). For a small k, selecting k smallest items with a bounded heap avoids sorting everything.

**→ Challenge: Smallest Orders**

### Lab 4C.10 — Trees

A binary tree has a value and up to two children. Here we represent each node as [value, left, right]; None means no child. Preorder visits root, left, then right.

```python
def preorder(tree):
    if tree is None:
        return []
    return [tree[0]] + preorder(tree[1]) + preorder(tree[2])

print(preorder([1, [2, None, None], [3, None, None]]))
# [1, 2, 3]
```

Inorder visits left-root-right; postorder visits left-right-root. Each visits every node. This simple implementation copies intermediate lists; a shared output list avoids those copies.

**→ Challenge: Tree Preorder**

### Lab 4C.11 — Graphs: BFS and DFS

A graph is a set of nodes connected by edges. An adjacency dictionary lists each node's neighbors. Breadth-first search (BFS) visits nodes in layers using a queue. Mark a node seen when enqueuing it to avoid duplicates and cycles.

```python
from collections import deque

def reachable(graph, start):
    queue = deque([start])
    seen = {start}
    result = []
    while queue:
        node = queue.popleft()
        result.append(node)
        for nxt in graph.get(node, []):
            if nxt not in seen:
                seen.add(nxt)
                queue.append(nxt)
    return result

print(reachable({"a": ["b", "c"], "b": ["a", "d"]}, "a"))
# ['a', 'b', 'c', 'd']
```

Depth-first search (DFS) instead explores one path before returning, using a stack or recursion. Both visit reachable nodes and edges in O(V + E) time with adjacency lists.

**→ Challenge: Reachable Shops**

### Lab 4C.12 — Backtracking

Explore choices one at a time. A base case records a complete answer; after returning, the loop tries the next choice. Strings are immutable, so each recursive call has its own path.

```python
def combinations(n):
    result = []
    def visit(path):
        if len(path) == n:
            result.append(path)
            return
        for ch in "AB":
            visit(path + ch)
    visit("")
    return result

print(combinations(2))  # ['AA', 'AB', 'BA', 'BB']
```

There are 2**n answers, so this is not a linear-time algorithm. With mutable paths, remember to undo each choice before trying another.

**→ Challenge: Menu Combinations**

### Lab 4C.13 — Dynamic programming

Dynamic programming reuses answers to overlapping subproblems. To climb n stairs with steps of size one or two, the last move comes from n-1 or n-2. Start with one way to climb zero stairs and one way to climb one stair.

```python
def stair_count(n):
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a

print(stair_count(5))  # 8
```

This takes O(n) iterations and keeps two counters instead of recomputing the same recursive calls. Predict the answers for zero, one, and two stairs first.

**→ Challenge: Stair Count**



---

### Spot the Bug

> [!tip] Why this matters
> AI tools write code fast, but they write bugs too. The person who can **read** code and say "this line is wrong" is the one who stays valuable. Each chapter ends with one small broken program. Run it, read the error, fix it.

**→ Challenge: Spot the Bug: Off by One**

---

### Final Project — Kavi's Billing App

> [!story]
> The day is over. Kavi wants one report: how much each customer pays (big bills get 10% off), the total money made, the best-selling item, and who came more than once.

Everything you need is already in your hands. Plan it like a programmer: **small helper functions, each doing one job**.

```python
def raw_bills(orders, menu):
    bills = {}
    for o in orders:
        bills[o["customer"]] = bills.get(o["customer"], 0) + o["qty"] * menu[o["item"]]
    return bills

def with_discount(amount):
    if amount >= 100:
        return round(amount * 0.9)
    return amount

menu = {"tea": 12, "coffee": 15, "vada": 10}
orders = [
    {"customer": "Ravi", "item": "tea", "qty": 2},
    {"customer": "Kavya", "item": "coffee", "qty": 8},
]
for name, amount in raw_bills(orders, menu).items():
    print(name, "pays", with_discount(amount))
```

Your job in the challenge: add the revenue, the top item (ties: A to Z) and the list of regulars, and return it all in one dict.

> [!ivlothaan]
> Functions, dicts, a list of dicts, `if`, loops, sorting: one small real program. If you can build this, your Python foundation is solid. 🎉

**→ Challenge: Kavi's Billing App**

### Independent assessment — Restock Planner

Combine repeated orders, include products with no orders, and sort ties consistently. Work from the brief without hints. Pass every case, including edge cases, to earn assessment credit. This project is optional for course progression.

**→ Challenge: Restock Planner**
