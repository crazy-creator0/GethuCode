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
| Using recipe cards every way | calling functions | 1.6B |
| Tools that belong to a value | methods like `.upper()` | 1.6C |
| Customer orders | `input()` | 1.7 |

> [!tip] How to use this page
> Words with a dotted line, such as variable, open a short definition with an example. Tap one when a word is new for you, and tap it again to close it.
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

> [!deeper]
> `print` does three things, always in this order. It turns every value into text. It puts `sep` between the texts. It writes `end` after the last one.
> When you do not say anything, `sep` is one space and `end` is `"\n"`, the sign for a new line. That is why every `print` starts on its own line.

```python
print(3 * 15)
print("3 * 15")
print()
print("a", "b", sep="", end="!\n")
```

Look at the first two lines. Without quotes, Python **calculates** and prints the result. With quotes, it is text, and Python prints it exactly as you typed it. An empty `print()` writes only the `end` part, so you see an empty line.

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
> `def` = write the card. `return` = give back the result. Calling `greet("X")` = use the card. You will learn more about functions in Labs 1.6 to 1.6C, but this is enough for now.

> [!mistake]
> `print` inside a function only shows text. The challenges check what you **`return`**. If you print instead of return, the checker gets nothing (`None`).

> [!deeper]
> A call is **replaced by its returned value**. Python meets `greet("Dhileep")`, goes into the function, comes back with a text, and puts that text where the call was. Then the line goes on as if you had typed the text yourself.

```python
def add_five(cups):
    return cups + 5

print(add_five(10))
print(add_five(10) * 2)
print(add_five(add_five(10)))
```

Read the last line from the inside: `add_five(10)` becomes 15, then `add_five(15)` becomes 20. Predict it first, then run it.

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

> [!deeper]
> `=` is not a question and not a balance, as it is in maths. It is an order with two steps. **First** Python works out the right side completely. **Then** it makes the name on the left point at the result.
> So a name never remembers how its value was made. It only knows the last value it got.

```python
price = 15
cups = 2
bill = price * cups
price = 20
print(bill)
bill = price * cups
print(bill)
```

The first `print` shows 30, although the price is already 20. `bill` got the value 30 and does not look back at `price`. To get a new bill, you must calculate it again.

**Rules for names.** Use letters, digits and `_`. A name cannot start with a digit, and `Price` and `price` are two different names. Python programmers write small letters with `_` between words: `tea_price`.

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

> [!deeper]
> The type decides what a symbol does. Python looks at both sides of `+`: two numbers are added, two texts are joined, and a text with a number is an error. Python does not guess, because `"3" + 4` could mean 7 or `"34"`.

```python
print(3 + 4)
print("3" + "4")
print(int("3") + 4)
print("3" + str(4))
print(3 + 4.0)
```

An `int` with a `float` is allowed, and the result is a `float`. The conversion functions never change the old value. They give you a **new** value, so save it: `cups = int(cups)`.

**→ Challenge: Type Lab**

### Lab 1.3B — Change vs Replace

**Explain the Result** · [Experiment with shared references](#lab/python-reasoning/1/1.1)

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

> [!deeper] Two questions about every name
> 1. Which object does this name point at? `=` changes only this.
> 2. Can the object itself change? A list can (**mutable**). A text or a number cannot (**immutable**).
> A surprise happens only when both are true: two names point at one object, **and** that object can change.

```python
board = ["tea"]
copy_board = board.copy()
board.append("coffee")
print(board, copy_board)
print(board is copy_board)
```

`.copy()` makes a second whiteboard, so the change on the first one does not reach it. `is` tells you whether two names point at the very same object.

> [!ivlothaan]
> `int`, `float`, `str`, `bool`, `tuple` never change; you make a new one. `list`, `dict`, `set` can change in place, and every label on them sees the change.

---

### Lab 1.3C — Numbers Up Close

> [!story]
> At night Kavi adds up the day on a computer: 0.10 + 0.20. The screen says 0.30000000000000004. Is the computer broken? No. Here is what happens, and how banks avoid it.

A `float` is stored in binary, and most decimals have no exact binary form. The tiny error is normal in every language.

```python
print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)

import math
print(math.isclose(0.1 + 0.2, 0.3))
print(round(0.1 + 0.2, 2))
```

**Money needs exact numbers.** Count in paise with `int`, or use `Decimal`. Create a `Decimal` from **text**, not from a float.

```python
from decimal import Decimal, ROUND_HALF_UP

print(Decimal("0.10") + Decimal("0.20"))
print(Decimal(0.1))
price = Decimal("99.995")
print(price.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
```

**`round` has a surprise.** When a number is exactly in the middle, Python goes to the **even** neighbour. This keeps long sums fair.

```python
print(round(0.5), round(1.5), round(2.5), round(3.5))
print(round(1234.5678, 2), round(1234.5678, -2))
print(int(3.9), int(-3.9))
```

`int()` does not round. It cuts off the decimals.

**Whole numbers have no limit**, and you can write them in other bases:

```python
print(2 ** 100)
print(1_000_000)
print(bin(10), oct(10), hex(255))
print(int("1010", 2), int("ff", 16))
print(divmod(65, 20))
print(pow(2, 10), abs(-7))
```

| You write | Base | Seen in |
|---|---|---|
| `0b1010` | 2, binary | flags, networks |
| `0o755` | 8, octal | Linux file permissions |
| `0xff` | 16, hex | colours, memory addresses |

**Special values**

```python
best = float("inf")
print(5 < best)
nothing = float("nan")
print(nothing == nothing)
print((3 + 4j) * 2, abs(3 + 4j))
```

`inf` is a good start value when you search for the smallest number. `nan` means "not a number", and it is not even equal to itself. Use `math.isnan()`. `3 + 4j` is a **complex** number, used in science and signal processing.

> [!mistake]
> - Comparing floats with `==`. Use `math.isclose`.
> - Using `float` for money. A one-paisa difference in a million bills is a real problem.
> - `Decimal(0.1)` copies the error into the Decimal. Write `Decimal("0.1")`.

> [!ivlothaan]
> `int` is exact. `float` is nearly right. `Decimal` is exact for money.

> [!try]
> Add `0.1` ten times and compare it with `1.0`. Then do the same with `Decimal("0.1")`.

**→ Challenge: Exact GST**

> [!need] cutting text into pieces
> The next exercise cuts a text into parts. This is called a **slice**, and you will learn it fully later. For now you need only this: `text[start:stop]` takes the characters from position `start` up to `stop`, without `stop`. Counting starts at 0.

```python
code = "12ab56"
print(code[0:2])
print(code[2:4])
print(code[4:6])
print(int(code[2:4], 16))
print("#12ab56".removeprefix("#"))
```

`int(text, 16)` reads a text in base 16. `removeprefix("#")` takes the `#` away, and does nothing when there is no `#`.

**→ Challenge: Hex Colour**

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

> [!deeper] Why `//` and `%` belong together
> `//` says how many full groups fit. `%` says what is left. Together they always give back the number you started with: `(a // b) * b + a % b` is `a`.
> This pair splits anything into bigger units: minutes into hours, paise into rupees, items into boxes.

```python
minutes = 135
print(minutes // 60, "hours", minutes % 60, "minutes")
print((minutes // 60) * 60 + minutes % 60)
print(1234 % 10, 1234 // 10)
print(8 / 2, 8 // 2)
```

Two things to remember. `n % 10` is the last digit of a whole number, and `n // 10` is the number without it. And `/` gives a decimal even when it divides evenly: `8 / 2` is `4.0`.

**Mini-Lab:** Write an expression with at least 4 different operators that gives exactly `7`.

**→ Challenge: Arithmetic Engine**

---

### Lab 1.4B — Operators: Every Kind

Lab 1.4 used the maths operators. Python has a few more families. Each one answers a different question.

| Family | Operators | Answers |
|---|---|---|
| Comparison | `==` `!=` `<` `>` `<=` `>=` | Is this bigger, smaller or the same? Gives `True` or `False` |
| Logical | `and` `or` `not` | Are both true? Is one true? Is it false? |
| Membership | `in` `not in` | Is this item inside that collection? |
| Identity | `is` `is not` | Are these two names the **same object**? |
| Assignment | `=` `+=` `-=` `*=` `/=` and more | Store or update a value |
| Walrus | `:=` | Store a value **and** use it in the same line |
| Bitwise | `&` `\|` `^` `~` `<<` `>>` | Work on the 0s and 1s inside a whole number |

**Comparison and logical.** Comparisons give `True` or `False`. `and`, `or` and `not` combine them.

```python
total = 640
member = True
print(total >= 500)
print(total >= 500 and member)
print(total < 100 or member)
print(not member)
print(10 < total < 1000)
```

The last line is a **chained comparison**: Python reads it as `10 < total and total < 1000`.

All the answers of `and` and `or` in one table:

| a | b | `a and b` | `a or b` |
|---|---|---|---|
| `True` | `True` | `True` | `True` |
| `True` | `False` | `False` | `True` |
| `False` | `True` | `False` | `True` |
| `False` | `False` | `False` | `False` |

**Short-circuit.** `and` stops at the first false part, `or` stops at the first true part. That is why the next line does not crash when the list is empty:

```python
orders = []
print(len(orders) > 0 and orders[0] == "tea")
name = ""
print(name or "Guest")
```

`name or "Guest"` gives the first value that is "truthy". An empty string is falsy, so you get `"Guest"`.

**Membership.** `in` works on strings, lists, tuples, sets and dict keys.

```python
menu = {"tea": 12, "vada": 10}
print("tea" in menu)
print("coffee" not in menu)
print("ai" in "chai")
print(3 in [1, 2, 3])
```

**Identity vs equality.** `==` asks "same value?". `is` asks "the very same object?". Use `is` only for `None`, `True` and `False`.

```python
a = [1, 2]
b = [1, 2]
c = a
print(a == b, a is b)
print(a is c)
result = None
print(result is None)
```

**Assignment shortcuts.** `x += 5` means `x = x + 5`. Every maths operator has one.

```python
cups = 10
cups += 5
cups -= 3
cups *= 2
cups //= 4
cups %= 4
print(cups)
```

**Walrus `:=`.** Store a value inside an expression. Useful in `while` loops and `if` checks where you need the value again.

```python
bills = [120, 40, 310, 75]
if (count := len(bills)) > 3:
    print("Busy day:", count, "bills")
```

**Which runs first? (precedence)** From first to last: `**`, then the minus sign of a negative number, then `*` `/` `//` `%`, then `+` `-`, then comparisons (`==`, `<`, `in`, `is`), then `not`, then `and`, then `or`. When unsure, add brackets.

```python
print(2 + 3 * 4)
print((2 + 3) * 4)
print(True or False and False)
print((True or False) and False)
```

**Keywords.** Some words belong to Python and cannot be variable names: `if`, `for`, `def`, `class`, `return`, `None`, `True`, `and`, `in`, `is`, `pass` and more.

```python
import keyword
print(len(keyword.kwlist))
print(keyword.iskeyword("class"), keyword.iskeyword("total"))
```

| Real code | Operator used |
|---|---|
| Free delivery above ₹500 for members | `total >= 500 and member` |
| Show "Guest" when no name is typed | `name or "Guest"` |
| Is this coupon valid? | `code in valid_codes` |
| Did the search find nothing? | `result is None` |
| Read file lines until an empty one | `while (line := read()) != ""` |

> [!mistake]
> - `if x = 5:` is a syntax error. Comparing needs `==`.
> - `if a == 1 or 2:` is always true, because `2` on its own is truthy. Write `if a == 1 or a == 2:` or `if a in (1, 2):`.
> - `[1, 2] is [1, 2]` is `False`. Use `==` to compare values.
> - `-2 ** 2` is `-4`, because the power runs before the minus sign. Write `(-2) ** 2` for 4.

> [!ivlothaan]
> Compare with `==` and friends, join with `and` / `or` / `not`, look inside with `in`, check `None` with `is`. Brackets settle every doubt.

> [!try]
> Without running it, predict `not 5 > 3 or 2 in [1, 2] and 4 < 1`. Then add brackets to show the order Python uses, and run both.

> [!need] `if` and an early `return`
> The next exercise has to choose between three answers. Chapter 2 teaches this properly. For now: `if` asks a question, and the lines with 4 more spaces run only when the answer is `True`.
> Inside a function, `return` ends everything at once. So a line further down runs only when no `return` above it did.

```python
def parcel_fee(items, member):
    if member and items >= 3:
        return 0
    if items >= 10:
        return 5
    return 15

print(parcel_fee(4, True))
print(parcel_fee(12, False))
print(parcel_fee(2, True))
```

Follow the last call: the first question is `False`, the second is `False`, so Python reaches `return 15`.

**→ Challenge: Discount Gate**

---

### Lab 1.4C — Operators: Shortcuts, Text and Bits

**One more or twice as many?** A step counter gets one new step. A game doubles your score. Both increase a number, but the amount added is different. Predict all three results before running. Then try 1, 0 and -3 as starting values.

```python
start = 4
steps = start
steps = steps + 1
print(steps)

steps = start
steps += 1
print(steps)

score = start
score += score
print(score)
```

Read `steps = steps + 1` from the right. Look up the old 4, add 1, then bind the name to 5. In `steps += 1` the right side is still 1. In `score += score` the right side is the old score, so 4 becomes 8. Starting at 1 hides the difference because both give 2. A good test makes two plausible rules disagree.

**Fix the typo.** Write `x += 1`. The two characters in `+=` form one operator. Splitting them as `x + = 1` is invalid. Writing `x = +1` is valid and replaces the old value with positive one.

**Try another type.** Two editors are watching the same playlist. Predict what the second editor sees in each case.

```python
songs = ["A"]
viewer = songs
songs += ["B"]
print(viewer)

songs = ["A"]
viewer = songs
songs = songs + ["B"]
print(viewer)
```

The first viewer sees both songs because list `+=` extends the original list. The second sees only A because `+` builds a new list. Choose based on whether other references should see the edit.

**Number shortcuts.** For a simple name holding a built-in number, compare each row with its longer version. Reset x before every row.

| Shortcut | Same as | With `x = 10` |
|---|---|---|
| `x += 3` | `x = x + 3` | 13 |
| `x -= 3` | `x = x - 3` | 7 |
| `x *= 3` | `x = x * 3` | 30 |
| `x /= 4` | `x = x / 4` | 2.5 |
| `x //= 4` | `x = x // 4` | 2 |
| `x %= 4` | `x = x % 4` | 2 |
| `x **= 2` | `x = x ** 2` | 100 |

```python
bill = 500
bill -= 100
bill *= 1.1
bill /= 4
print(round(bill, 2))
side = 5
side **= 2
print(side)
```

Python has no `x++`. Write `x += 1`.

**Division with negative numbers.** `//` always goes **down** to the next whole number, and `%` gives the rest that fits it.

```python
print(7 // 2, 7 % 2)
print(-7 // 2, -7 % 2)
print(int(-7 / 2))
print(-2 ** 2, (-2) ** 2)
```

**The same symbol, another job.** An operator looks at the types beside it. `+` adds numbers, but it joins text.

```python
print("tea" + "pot")
print("-" * 20)
print([1, 2] + [3])
print([0] * 4)
print({"tea": 12} | {"bun": 20})
print({1, 2, 3} & {2, 3, 4})
print({1, 2, 3} - {2, 3, 4})
print("apple" < "banana", [1, 9] < [2, 0])
```

| Symbol | Numbers | Text and lists | Sets | Dicts |
|---|---|---|---|---|
| `+` | add | join | not allowed | not allowed |
| `*` | multiply | repeat | not allowed | not allowed |
| `-` | subtract | not allowed | in the first only | not allowed |
| `&` | bits on in both | not allowed | in both | not allowed |
| `\|` | bits on in any | not allowed | in any | merge |
| `<` | smaller | compare from the left | is a part of | not allowed |

You will use the set and dict versions in Chapter 3.

**Bits.** A whole number is a row of switches, 0 or 1. `5` is `101`: the 4 switch is on, the 2 switch is off, the 1 switch is on.

```python
a, b = 6, 3
print(f"a     {a:04b}")
print(f"b     {b:04b}")
print(f"a & b {a & b:04b}  on in both")
print(f"a | b {a | b:04b}  on in at least one")
print(f"a ^ b {a ^ b:04b}  on in exactly one")
print(f"a<<1  {a << 1:04b}  move left: times 2")
print(f"a>>1  {a >> 1:04b}  move right: half")
print("~a   ", ~a, " every switch flipped: -a - 1")
```

**Where is that useful?** One number can hold many yes/no answers. These are called **flags**.

```python
VIEW, EDIT, REFUND = 1, 2, 4

perms = VIEW | REFUND
print(perms)
print("can refund?", bool(perms & REFUND))
print("can edit?", bool(perms & EDIT))
perms |= EDIT
print("after giving edit:", perms)
perms &= ~REFUND
print("after taking refund:", perms)
perms ^= VIEW
print("after flipping view:", perms)
```

The shortcuts exist for bits too: `&=`, `|=`, `^=`, `<<=`, `>>=`.

**Symbols you will meet later**

| Symbol | Where | Chapter |
|---|---|---|
| `x if ok else y` | choose one of two values | 2 |
| `*items`, `**data` | unpack a list or dict | 4 and 5 |
| `->` and `:` after a name | type hints | 7 |
| `@name` above a `def` | decorator | 5 |
| `a @ b` | matrix multiplication in NumPy | 26 |
| `...` | "nothing here yet" | 6 |

> [!mistake]
> - `^` is not "power". `2 ^ 3` is 1. Power is `2 ** 3`.
> - `&` is not `and`. `5 & 2` is 0, but `5 and 2` is 2. Use `and` for conditions.
> - `"3" + 4` is a `TypeError`. Python does not guess. Write `int("3") + 4` or `"3" + str(4)`.
> - `perms + REFUND` is wrong if REFUND is already on. `perms | REFUND` is always right.

> [!ivlothaan]
> Shortcut = change and save. The type decides what a symbol does. Bits are switches: `|` turns on, `& ~` turns off, `^` flips, `&` asks.

> [!try]
> Without running it, what is `12 & 10`? Write both numbers in bits first: `1100` and `1010`.

**→ Challenge: Split the Bill**

**→ Challenge: Permission Flags**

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

> [!deeper] What happens in a chain
> A string never changes. Every method builds a **new** string and hands it back, and the next dot works on that new one. In a chain you can read the steps one by one:

```python
order = "  masala tea  "
step1 = order.strip()
step2 = step1.upper()
step3 = step2.replace(" ", "_")
print(step3)
print(repr(order))
```

The last line proves it: `order` still has its spaces. `repr` shows a text with its quotes, so you can see spaces at the ends. The order of the steps matters too. With `replace` before `strip`, the outer spaces would turn into `_` and stay.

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

> [!deeper] Why these four work
> - **Palindrome:** clean first, compare after. Without `lower()` and `replace`, `"M"` and `"m"` would count as different.
> - **Anagram:** you do not need to try every order. Sort both words, and the same letters always end up in the same order.
> - **Reverse the words:** a text is hard to rearrange, a list is easy. So: text to list, change the list, list to text.
> - **Caesar:** `% 26` makes the alphabet a circle. After Z comes A again.

```python
print(sorted("listen"))
print(sorted("silent"))
print("Python is fun".split())
print((25 + 3) % 26)
```

This is a trick you will use again and again: **change the data into a form where the question is easy**, and then ask it.

**Mini-Lab:** Write `email_domain(email)` that returns the part after `@` (hint: `.split("@")`).

---

### Lab 1.5C — Text Up Close

**Special characters.** A backslash starts an escape. Put `r` before the text to switch escapes off.

```python
print("Tea\t₹12\nBun\t₹20")
print("She said \"hot tea\"")
print("C:\\new\\table")
print(r"C:\new\table")
```

| Escape | Meaning |
|---|---|
| `\n` | new line |
| `\t` | tab |
| `\\` | one backslash |
| `\"` | a quote inside quotes |

**f-strings can do layout.** After `:` you say how wide and how. This is how bills and reports line up.

```python
name, price = "Tea", 1234.5
print(f"[{name:<8}]")
print(f"[{name:>8}]")
print(f"[{name:^8}]")
print(f"[{name:*^9}]")
print(f"{price:.2f}  {price:,.2f}  {price:>12,.2f}")
print(f"{7:03d}  {0.256:.1%}  {255:x}  {5:b}")
print(f"{price=}")
print(f"{name!r}")
```

| Part | Meaning |
|---|---|
| `<8` `>8` `^8` | left, right or centre in 8 places |
| `*^9` | fill the empty places with `*` |
| `.2f` | two decimals |
| `,` | thousands separator |
| `03d` | at least 3 digits, filled with 0 |
| `.1%` | percent |
| `=` | show the name and the value, for debugging |
| `!r` | show the quotes too |

**Every character is a number.** `ord` gives the number and `chr` goes back.

```python
print(ord("A"), chr(66))
print(ord("க"), len("தேநீர்"))
print("tea ☕".encode("utf-8"))
data = "₹20".encode("utf-8")
print(len("₹20"), "characters,", len(data), "bytes")
print(data.decode("utf-8"))
```

`str` is text. `bytes` is what is saved in a file or sent over a network. **UTF-8** is the usual way to turn one into the other. If you see strange letters like `â‚¹`, someone decoded with the wrong name.

One letter on the screen can be several characters. That is why `len("தேநீர்")` is bigger than you expect.

**Change or remove many characters at once:**

```python
table = str.maketrans("aeiou", "*****")
print("filter coffee".translate(table))
no_symbols = str.maketrans("", "", "+- ")
print("+91 98765-43210".translate(no_symbols))
print("tea.menu.jpg".rpartition("."))
print("٣".isdigit(), "٣".isascii())
```

> [!mistake]
> - `"C:\new"` has a new line inside. Use `r"C:\new"` or `"C:/new"`.
> - Text never changes in place. `name.upper()` gives a **new** text. Save it: `name = name.upper()`.
> - `"5" + 5` fails, and `bytes + str` fails too. Encode or decode first.

> [!ivlothaan]
> `f"{value:layout}"` makes it pretty. `encode` for sending, `decode` for reading.

> [!try]
> Print a three-line bill where the names start on the left and the prices end at the same column.

**→ Challenge: Bill Line**

> [!need] a slice, `if` and `elif`
> The next exercise cuts the start of a text only when it is there. `text[3:]` means "from position 3 to the end". `if` runs its lines when the answer is `True`. `elif` is asked only when the `if` above it was `False`, so at most one of the two runs.

```python
def without_title(name):
    if name.startswith("Mr "):
        name = name[3:]
    elif name.startswith("Dr. "):
        name = name[4:]
    return name

print(without_title("Mr Kavi"))
print(without_title("Dr. Mala"))
print(without_title("Ravi"))
print(len("98765"), "98765".isdigit(), "98765"[0])
```

The last line shows three questions for the check at the end: how long is it, are all characters digits, and what is the first one?

**→ Challenge: Clean the Phone Number**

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
> A function is a name for some steps. Slots in, `return` out. Use one function's result as another's input and you can build anything from small pieces.

> [!deeper] A function is a promise
> The caller must know only two things: what goes in and what comes out. How it works inside is private. That is why you can improve the inside later without touching the rest of the program.
> Give each function **one** job. If you need the word "and" to say what it does, it is often two functions.

```python
def total(price, cups):
    return price * cups

def with_tax(amount):
    return amount + amount * 5 / 100

def bill_line(price, cups):
    return f"Pay {with_tax(total(price, cups)):.2f}"

print(bill_line(15, 4))
```

Python works from the inside: `total` gives 60, `with_tax` gives 63.0, and the f-string writes `63.00`. Each function is so small that you can check it alone.

**Mini-Lab:** Write one function that capitalises and adds `!`, and one that wraps text in `~~~`. Chain them.

**→ Challenge: Function Composer**

---

### Lab 1.6B — Calling a Function: Every Way

Writing a function (`def`) only **writes the card**. Nothing happens until you **call** it: the name, then round brackets with the values for the slots.

```python
def make_tea(sugar):
    return f"Tea with {sugar} spoon sugar"

print(make_tea(2))
print(make_tea(0))
print(make_tea)
```

Look at the last line. Without `( )` you are not calling the card. You are only pointing at it, so Python prints something like `<function make_tea ...>`.

**1. By position.** Values go into the slots in the same order:

```python
def bill(item, price, qty):
    return f"{qty} x {item} = Rs {price * qty}"

print(bill("tea", 12, 3))
print(bill("vada", 10, 2))
```

**2. By name (keyword arguments).** Say which slot each value is for. Now the order does not matter, and the call is easier to read:

```python
def bill(item, price, qty):
    return f"{qty} x {item} = Rs {price * qty}"

print(bill(qty=3, item="tea", price=12))
print(bill("coffee", qty=2, price=15))
```

The last call mixes both: positions first, then names. (Names first, then a position, is an error.)

**3. Default values.** A slot can have a value it uses when you leave it out. Most customers want 1 cup and no parcel:

```python
def order_total(price, qty=1, parcel=False):
    total = price * qty
    if parcel:
        total = total + 5
    return total

print(order_total(12))
print(order_total(12, 3))
print(order_total(12, 3, parcel=True))
print(order_total(price=15, parcel=True))
```

**4. `return` vs `print`.** This is the one that confuses everyone. `print` only **shows** text on the screen. `return` **hands the value back** so the rest of your program can use it:

```python
def add_print(a, b):
    print(a + b)

def add_return(a, b):
    return a + b

x = add_print(2, 3)
y = add_return(2, 3)
print("x is", x)
print("y is", y)
print("y times 10 is", y * 10)
```

`x` is `None`. A function with no `return` gives back `None`, which means "nothing". You cannot do maths with nothing.

**5. `return` ends the function at once.** Lines after it do not run. You can also give back more than one value:

```python
def stock_message(cups):
    if cups == 0:
        return "Sold out"
    return f"{cups} cups left"

def bill_summary(a, b, c):
    total = a + b + c
    biggest = max(a, b, c)
    return total, biggest

print(stock_message(0))
print(stock_message(7))
total, biggest = bill_summary(12, 15, 10)
print("Total:", total, "Biggest:", biggest)
```

**6. One card can call another card.** Big programs are just small cards calling each other:

```python
def price_of(item):
    if item == "tea":
        return 12
    if item == "coffee":
        return 15
    return 0

def line_total(item, qty):
    return price_of(item) * qty

print(line_total("coffee", 2))
print(line_total("juice", 4))
```

**7. Inside stays inside (scope).** A variable made inside a function lives only there. To get it out, `return` it:

```python
def make_bill():
    total = 50
    return total

result = make_bill()
print(result)
# print(total)  would crash: total only exists inside make_bill
```

| Way to call | Example | Use it when |
|---|---|---|
| By position | `bill("tea", 12, 3)` | few slots, order is obvious |
| By name | `bill(item="tea", qty=3, price=12)` | many slots, or to make the call easy to read |
| With defaults | `order_total(12)` | most callers want the usual value |
| Use the result | `y = add_return(2, 3)` | you need the answer later |
| Unpack many results | `total, biggest = bill_summary(...)` | the function returns several values |

> [!mistake]
> - `make_tea` without `( )` does not run anything.
> - Wrong number of values: `bill("tea", 12)` crashes with `TypeError: missing 1 required positional argument: 'qty'`.
> - Printing inside the function and expecting a value outside: you get `None`.
> - Calling a function **above** its `def` line crashes with `NameError`. Write the card first, then use it.
> - Using a variable from inside the function outside it: `NameError`.

> [!ivlothaan]
> Call = name + `( )`. Values go in by position or by name. Slots can have defaults. `return` gives the answer back and stops the function. That's calling.

> [!try]
> Write `cup_price(size="small")` that returns 10 for small, 15 for medium and 20 for large. Call it three ways: with no value, by position and by name.

**→ Challenge: Order Calculator**

**→ Challenge: Bill Summary**

---

### Lab 1.6C — Methods: Tools That Belong to a Value

Some tools are **functions**: you put the value inside the brackets, like `len(name)`. Other tools are **methods**: they belong to the value, so you write the value, a dot, then the tool, like `name.upper()`.

```python
name = "  kavi tea stall  "
print(len(name))
print(name.strip())
print(name.upper())
print(name.strip().title())
print(name.replace("tea", "chai"))
print(name.count("a"))
```

**Chaining.** `name.strip().title()` runs left to right: first `strip()` makes a new clean string, then `.title()` runs on that new string.

**String methods give you a NEW string.** The old one does not change. Save the result if you want to keep it:

```python
shop = "kavi"
shop.upper()
print(shop)
shop = shop.upper()
print(shop)
```

**`split` and `join`** turn one string into a list of words and back:

```python
line = "tea,coffee,vada"
items = line.split(",")
print(items)
print(" | ".join(items))
print("masala   tea  please".split())
```

`split()` with nothing inside splits on any run of spaces, which is great for cleaning messy text.

**Questions you can ask a string** (they return `True` or `False`):

```python
token = "A42"
print(token.startswith("A"))
print(token[1:].isdigit())
print("tea".isalpha(), "Tea".islower())
print("tea" in "masala tea")
```

**List methods change the list itself** and return `None`:

```python
orders = ["tea", "vada"]
orders.append("coffee")
print(orders)
result = orders.append("bun")
print("append gave back:", result)
print(orders)
```

**Built-in functions** you will call all the time:

```python
print(round(12.567, 1), abs(-5))
print(min(4, 9, 2), max(4, 9, 2), sum([10, 20, 30]))
print(int("42") + 1, float("2.5") * 2, str(99) + " cups")
print(type(12), type("12"))
print(sorted([30, 10, 20]))
```

| You want to... | Write | Result |
|---|---|---|
| Remove spaces at the ends | `"  tea ".strip()` | `"tea"` |
| Change case | `"tea".upper()`, `.lower()`, `.title()` | `"TEA"`, `"tea"`, `"Tea"` |
| Swap text | `"tea".replace("t", "s")` | `"sea"` |
| Cut into words | `"a b c".split()` | `["a", "b", "c"]` |
| Glue words | `"-".join(["a", "b"])` | `"a-b"` |
| Find position | `"chai".find("a")` | `2` (or `-1` if missing) |
| Count | `"banana".count("a")` | `3` |
| Length (function!) | `len("tea")` | `3` |
| Turn text into a number | `int("12")`, `float("2.5")` | `12`, `2.5` |

> [!mistake]
> - `name.upper` without `( )` gives `<built-in method upper ...>`, not the text.
> - `name.upper()` alone does not change `name`. Write `name = name.upper()`.
> - `orders = orders.append("tea")` makes `orders` become `None`. `append` changes the list and gives back nothing.
> - `name.len()` is wrong. Length is a function: `len(name)`.
> - `int("12.5")` crashes. Use `float` for text with a dot.

> [!ivlothaan]
> Function: `tool(value)`. Method: `value.tool()`. String methods make a new string, list methods change the list. That's methods.

> [!try]
> Take `"   GOOD morning   kavi  "` and turn it into `"Good Morning Kavi"` in one line using `split`, `join` and `title`.

**→ Challenge: Signboard Cleaner**

#### Go deeper: Strings

#### Every string method you will meet

| Method | What it does | Example | Result |
|---|---|---|---|
| `upper()` / `lower()` | all capitals / all small | `"Tea".upper()` | `"TEA"` |
| `title()` / `capitalize()` | Each Word / First letter only | `"hot tea".capitalize()` | `"Hot tea"` |
| `swapcase()` / `casefold()` | flip case / strong lower case for comparing | `"TeA".swapcase()` | `"tEa"` |
| `strip()` / `lstrip()` / `rstrip()` | remove spaces (or given letters) from the ends | `"--tea--".strip("-")` | `"tea"` |
| `removeprefix()` / `removesuffix()` | cut one exact start or end | `"tea.txt".removesuffix(".txt")` | `"tea"` |
| `split(sep, maxsplit)` | cut into a list | `"a,b,c".split(",", 1)` | `["a", "b,c"]` |
| `rsplit()` / `splitlines()` | cut from the right / cut at line breaks | `"a.b.c".rsplit(".", 1)` | `["a.b", "c"]` |
| `partition(sep)` | cut once into 3 parts | `"tea=12".partition("=")` | `("tea", "=", "12")` |
| `join(list)` | glue a list of strings | `", ".join(["a", "b"])` | `"a, b"` |
| `replace(old, new, count)` | swap text | `"aaa".replace("a", "b", 2)` | `"bba"` |
| `find()` / `rfind()` | position, or -1 | `"chai".find("x")` | `-1` |
| `index()` | position, or crash | `"chai".index("a")` | `2` |
| `count()` | how many times | `"banana".count("an")` | `2` |
| `startswith()` / `endswith()` | check the start or end (a tuple checks many) | `"a.png".endswith((".png", ".jpg"))` | `True` |
| `isdigit()` / `isalpha()` / `isalnum()` | only digits / only letters / letters or digits | `"42".isdigit()` | `True` |
| `isspace()` / `isupper()` / `islower()` | only spaces / all caps / all small | `" ".isspace()` | `True` |
| `center()` / `ljust()` / `rjust()` | pad to a width | `"7".rjust(3, "0")` | `"007"` |
| `zfill(n)` | pad with zeros on the left | `"42".zfill(5)` | `"00042"` |

Run them all:

```python
s = "  Masala Tea, Hot  "
print(s.strip().lower(), "|", s.strip().swapcase())
print("--tea--".strip("-"), "tea.txt".removesuffix(".txt"))
print("a,b,c".split(",", 1), "a.b.c".rsplit(".", 1))
print("tea=12".partition("="))
print("aaa".replace("a", "b", 2), "banana".count("an"))
print("chai".find("x"), "chai".index("a"))
print("a.png".endswith((".png", ".jpg")))
print("42".isdigit(), "tea".isalpha(), "tea42".isalnum(), " ".isspace())
print("7".rjust(3, "0"), "42".zfill(5), "[" + "tea".center(9, "*") + "]")
print("line one\nline two".splitlines())
```

#### Indexing and slicing, every form

```python
s = "CHENNAI"
print(s[0], s[-1], s[-2])
print(s[1:4], s[:3], s[3:])
print(s[::2], s[::-1])
print(repr(s[10:20]))
print(len(s), s[len(s) - 1])
```

`s[start:stop:step]`: stop is never included, a negative step walks backwards, and a slice past the end gives `""` instead of crashing. But `s[10]` (one position past the end) **does** crash with `IndexError`.

#### f-string formatting

```python
price = 1234.5
name = "tea"
cups = 7
share = 0.256
print(f"Rs {price:.2f}")
print(f"Rs {price:,.2f}")
print(f"[{name:>8}] [{name:<8}] [{name:^8}]")
print(f"Token {cups:03d}")
print(f"{share:.1%}")
print(f"{cups=}")
```

| Inside `{ }` | Meaning | Gives |
|---|---|---|
| `:.2f` | 2 decimals | `1234.50` |
| `:,` | thousands commas | `1,234.5` |
| `:>8` `:<8` `:^8` | right, left, centre in 8 spaces | `     tea` |
| `:03d` | whole number, 3 wide, zeros in front | `007` |
| `:.1%` | percent with 1 decimal | `25.6%` |
| `=` | show the name and the value (for debugging) | `cups=7` |

#### Edge cases that trip people up

```python
s = "tea"
try:
    s[0] = "T"
except TypeError as e:
    print("Strings cannot change:", e)
print("T" + s[1:])
print("a  b".split(), "a  b".split(" "))
print("10" < "9", int("10") < int("9"))
print("Tea" in "masala tea", "tea" in "masala tea")
print(repr("tea" * 0), bool(""), bool(" "))
print("ß".lower(), "ß".casefold())
```

- Strings never change. "Changing" one always builds a new string.
- `split()` and `split(" ")` are different: the second keeps empty pieces for double spaces.
- Text compares letter by letter, so `"10" < "9"` is `True`. Turn text into numbers before comparing.
- `in`, `==` and `find` care about capitals. Compare `a.lower() == b.lower()` (or `casefold()`).
- `""` counts as False in an `if`; `" "` (one space) counts as True.

#### Speed (Big-O)

`n` = length of the string.

| Operation | Speed | Why |
|---|---|---|
| `len(s)`, `s[i]` | O(1), instant | the length and positions are stored |
| `x in s`, `s.find(x)`, `s.count(x)` | O(n) | may look at every letter |
| `s.replace`, `s.split`, `s.upper` | O(n) | builds a new string |
| `s[a:b]` | O(b - a) | copies that piece |
| `s = s + x` inside a loop | O(n²) in total | copies the whole string every lap |
| `"".join(parts)` | O(n) in total | builds the result once |

So when you build a long string in a loop, collect pieces in a list and `join` once:

```python
parts = []
for i in range(5):
    parts.append(f"cup{i}")
print(",".join(parts))
```

#### How it works inside

A string is a row of Unicode characters. Each character has a number, and `ord` / `chr` convert between them. That is how tricks like a Caesar cipher work:

```python
print(ord("A"), ord("a"), chr(66))
letter = "c"
print(chr(ord(letter) - ord("a") + ord("A")))
for ch in "chai":
    print(ch, ord(ch))
```

Because strings never change, Python can safely share one copy of the same text between many variables. Never test text with `is`; always use `==`.

#### Practice: strings, easy to hard

**→ Challenge: Count the Vowels**

**→ Challenge: Mask the Phone Number**

**→ Challenge: Longest Word**

**→ Challenge: Reverse the Words**

**→ Challenge: Palindrome Sign**

**→ Challenge: Order Code Check**

**→ Challenge: Anagram Check**

**→ Challenge: Run-Length Code**

**→ Challenge: First Unique Letter**

**→ Challenge: Caesar Shift**

**→ Challenge: Sentence Fixer**

**→ Challenge: Common Prefix**

**→ Challenge: Text to Number**

---

### Lab 1.6D — Scope: Where a Name Lives

A variable made inside a function lives **only inside that function**. This is called its **scope**. Python looks up a name in this order, called **LEGB**:

| Letter | Scope | Example |
|---|---|---|
| L | Local: inside the current function | `total` made in `def bill():` |
| E | Enclosing: the function around it | a name from the outer function |
| G | Global: the top of the file | `SHOP = "Kavi"` |
| B | Built-in: Python's own names | `print`, `len`, `max` |

```python
SHOP = "Kavi Tea"

def receipt(amount):
    tax = amount * 5 // 100
    return f"{SHOP}: {amount + tax}"

print(receipt(200))
print("tax" in globals())
```

`receipt` can **read** `SHOP` (global). But `tax` disappears when the function returns.

**Writing to a global needs `global`.** Assigning to a name inside a function makes a new local name, even if a global one exists:

```python
sold = 0

def sell_broken():
    sold = 1
    return sold

def sell():
    global sold
    sold += 1

sell_broken()
print(sold)
sell()
sell()
print(sold)
```

**Inner functions and `nonlocal`.** A function inside a function can read the outer function's names. To change them, say `nonlocal`:

```python
def token_machine():
    number = 0
    def next_token():
        nonlocal number
        number += 1
        return number
    print(next_token(), next_token(), next_token())

token_machine()
```

**`pass`: a placeholder.** A function, loop or `if` must have a body. `pass` means "nothing yet":

```python
def refund(order):
    pass

for item in ["tea", "vada"]:
    pass
print(refund("A1"))
```

| Real code | Scope tool |
|---|---|
| Settings such as `TAX_RATE = 5` at the top of a file | global, read only |
| A counter inside a decorator or a click handler | `nonlocal` |
| A function you plan to write later | `pass` |
| Most functions | only local names, inputs in, result out |

> [!mistake]
> - `UnboundLocalError`: you wrote `count += 1` inside a function without `global count`. Python thinks `count` is local.
> - Changing globals from many functions makes bugs hard to find. Prefer passing values in and returning results.
> - Naming a variable `list` or `max` hides the built-in one for the rest of the file.

> [!ivlothaan]
> Names made inside a function stay inside. Read outer names freely. To change them, say `global` or `nonlocal`, and do it rarely.

> [!try]
> Write `make_counter()` that returns an inner function. Each call of the inner function returns 1, 2, 3 and so on. Make two counters and show they count separately.

> [!need] a list and a loop
> The next exercise gets several numbers in a **list** and must give back a new list. `[]` is an empty list, `append` adds one value at the end, and `for x in values:` runs its lines once for every value.

```python
def doubled(values):
    out = []
    for x in values:
        out.append(x * 2)
    return out

print(doubled([5, 10, 20]))
print(doubled([]))
```

In the exercise you call your inner function `add` where this example has `x * 2`. Chapters 2 and 3 teach loops and lists in full.

**→ Challenge: Running Totals**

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

`input()` **always** gives text, even if the customer enters a number. Convert it before doing maths:

```python
# input: 3
cups = int(input("How many teas? "))
print(f"Bill: ₹{cups * 15}")
```

> [!mistake]
> Without `int(...)`, `"3" * 15` repeats the text 15 times instead of multiplying. Try removing `int` and see.

> [!ivlothaan]
> `input("question")` asks and gives back text. Wrap it in `int()` or `float()` when you need a number.

> [!deeper] Why it is always text
> The keyboard sends characters, not numbers. When someone presses 3 and then 0, Python gets the characters `"3"` and `"0"`. Only you know whether that is a quantity, a door number or a phone number, so Python leaves the decision to you.

```python
# input: 30
answer = input("How many cups? ")
print(repr(answer))
cups = int(answer)
print(cups + 1)
print("30".isdigit(), "3o".isdigit(), "".isdigit())
```

`int` ignores spaces at the ends, but it stops with a `ValueError` for `"3o"` or an empty answer. `isdigit()` lets you check before you convert.

**Mini-Lab:** Ask for a word and a number, then print the word that many times inside `*** ... ***`.

#### Go deeper: Practice ladder

Ten problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Chalk Packs**

**→ Challenge: Badge Corners**

**→ Challenge: Spare Seats**

**→ Challenge: Shelf Stamp**

**→ Challenge: Bell Display**

**→ Challenge: Paint Tins**

**→ Challenge: Depot Prefix**

**→ Challenge: Ribbon Join**

**→ Challenge: Overlap Meter**

**→ Challenge: Paise Split**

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

> [!need] stop early with `if not`
> The challenge wants `""` for an empty word. An empty text counts as `False`, so `if not word:` means "if there is nothing in it". Put this check first and `return` at once:

```python
def label(word):
    if not word:
        return ""
    return "[" + word.upper() + "]"

print(label("tea"))
print(repr(label("")))
```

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
| Rules inside rules | `if` inside `if` / `elif` / `else` | 2.2B |
| Serving everyone in the queue | `for`, lap by lap | 2.3 |
| Counting up, counting down | `range()` every way | 2.3B |
| Totals, counts, the biggest bill | loop patterns | 2.3C |
| Tokens, price tags, grids | `enumerate`, `zip`, nested loops | 2.3D |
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

> [!deeper] Only the first True counts
> Python asks the questions from the top. After the first `True` it runs that block and **jumps over the whole rest of the chain**. It does not even look at the other questions.
> So when Python reaches an `elif`, you already know something: every question above it was `False`. That is why you can write `score >= 60` and do not need `score >= 60 and score < 80`.

```python
def ticket(age):
    if age < 5:
        return "free"
    elif age < 18:
        return "half"
    else:
        return "full"

for age in [4, 5, 17, 18]:
    print(age, ticket(age))
```

These four ages are the **edges**: the last value before a rule changes and the first one after it. Always test there. Most wrong rules differ only by `<` and `<=`.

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

> [!deeper] A question is a value
> `cups > 10` is not a special part of `if`. It is an expression, and it becomes `True` or `False` just as `2 + 3` becomes 5. So you can keep the answer in a variable, return it, or combine it with another one.

```python
milk = 2
sugar = 0
can_make_sweet_tea = milk > 0 and sugar > 0
print(can_make_sweet_tea)

def is_big(cups):
    return cups >= 10

print(is_big(12), is_big(3))
print(sugar > 0 and 100 / sugar > 5)
```

Two things to notice. `return cups >= 10` is enough. You do not need an `if` that returns `True` or `False`. And the last line does not crash, although `100 / 0` is an error: `and` stops at the first `False` and never calculates the rest.

**Mini-Lab:** Write `is_leap(year)`: True if the year divides by 400, or divides by 4 but not by 100. Test 2000, 1900 and 2024.

**→ Challenge: Leap Year Judge**

---

### Lab 2.2B — Critical Logic: Decisions Inside Decisions

> [!story]
> A customer asks for tea. Is the shop open? If yes: is there milk? If yes: does the customer want sugar? Kavi asks the second question only after the first answer. Real decisions are questions **inside** questions.

An `if` can hold another `if`. This is called **nesting**. Any branch can have one: `if`, `elif` or `else`.

```python
is_open = True
milk = 3
sugar = 0

if is_open:
    if milk == 0:
        print("Black tea only")
    elif sugar == 0:
        print("Tea without sugar")
    else:
        print("Sweet milk tea")
elif milk > 0:
    print("Closed, but come at 6 PM")
else:
    print("Closed today")
```

Press Run and follow the arrow. Python answers the outer question first. Then it looks only at the lines inside that branch.

```text
shop open?
├── yes → milk is 0?
│         ├── yes → Black tea only
│         └── no  → sugar is 0?
│                   ├── yes → Tea without sugar
│                   └── no  → Sweet milk tea
└── no  → milk left?
          ├── yes → Closed, but come at 6 PM
          └── no  → Closed today
```

**Read it with your finger.** For each input there is exactly one path. Trace these before you run them:

```python
def price(age, member):
    if age < 12:
        if member:
            return 0
        return 20
    elif age >= 60:
        if member:
            return 10
        else:
            return 30
    else:
        return 50

print(price(8, True))
print(price(8, False))
print(price(65, True))
print(price(30, True))
```

**Trap 1: no way back.** When Python enters a branch, it never goes back to the `elif` below it, even if nothing inside matched.

```python
def discount(member, total):
    if member:
        if total > 500:
            return 20
    elif total > 100:
        return 10
    return 0

print(discount(True, 600))
print(discount(False, 300))
print(discount(True, 300))
```

The last customer is a member with a bill of 300 and gets 0, less than a non-member. The inner `if` had no `else`, so that case fell into a gap. **For every inner `if`, ask: what if the answer is No?**

**Trap 2: `if` + `if` is not `if` + `elif`.** Separate `if`s are all checked. In an `if`/`elif` chain only one wins.

```python
marks = 95

if marks >= 90:
    print("A")
if marks >= 60:
    print("B")

print("---")

if marks >= 90:
    print("A")
elif marks >= 60:
    print("B")
```

**Trap 3: the spaces decide.** An `else` belongs to the `if` with the same indentation. The words are the same here, the answers are not:

```python
def first(rain, umbrella):
    if rain:
        if umbrella:
            return "walk"
        else:
            return "wait"
    return "go"

def second(rain, umbrella):
    if rain:
        if umbrella:
            return "walk"
    else:
        return "wait"
    return "go"

print(first(True, False), first(False, False))
print(second(True, False), second(False, False))
```

**Nest or use `and`?** If the outer question has nothing else to do, join them:

```python
age, ticket = 20, True

if age >= 18:
    if ticket:
        print("Come in")

if age >= 18 and ticket:
    print("Come in")
```

Keep the nesting when each No needs its **own** answer, such as "too young" and "no ticket".

**Too deep? Turn it around.** Four levels are hard to read. Handle the bad cases first and leave early. These are called **guard clauses**:

```python
def deep(is_open, stock, money):
    if is_open:
        if stock > 0:
            if money >= 12:
                return "Tea served"
            else:
                return "Not enough money"
        else:
            return "Sold out"
    else:
        return "Closed"

def flat(is_open, stock, money):
    if not is_open:
        return "Closed"
    if stock <= 0:
        return "Sold out"
    if money < 12:
        return "Not enough money"
    return "Tea served"

print(deep(True, 0, 50), "|", flat(True, 0, 50))
print(deep(True, 5, 50), "|", flat(True, 5, 50))
```

**Turning a question around.** `not` changes `and` to `or`, and `or` to `and`:

| This | Is the same as |
|---|---|
| `not (a and b)` | `not a or not b` |
| `not (a or b)` | `not a and not b` |
| `not (age >= 18)` | `age < 18` |
| `not (x == 0)` | `x != 0` |

**How to solve any big rule**

| Step | Do this |
|---|---|
| 1 | Write the rules as a tree on paper |
| 2 | Put the question that decides most at the top |
| 3 | Give every `if` an answer for No |
| 4 | Test each path once, and every number where a rule changes |

A rule "18 or older" changes at 18, so test 17 and 18. Most logic bugs live exactly there.

| Real code | Outer question | Inner question |
|---|---|---|
| ATM | is the PIN right? | is there enough money? |
| Login | does the user exist? | is the password right? |
| Shopping cart | is the item in stock? | is the coupon valid? |
| Game | did the ball hit the wall? | which wall? |

> [!mistake]
> - `if a > 5 and < 10:` is a `SyntaxError`. Write `if 5 < a < 10:`.
> - Checking the easy case first: `if n % 3 == 0` before `if n % 15 == 0` means that the second one never runs.
> - The same check written again inside its own branch. If you are inside `if age < 12:`, you already know that.

> [!ivlothaan]
> Outer question first, inner question second. Every `if` needs an answer for No. If it gets too deep, send the bad cases home early.

> [!try]
> Rewrite `price(age, member)` from above with guard clauses, without any `if` inside another `if`. Do all four answers stay the same?

Now think hard. Draw the tree before you write any code.

**→ Challenge: ATM Machine**

**→ Challenge: Cinema Ticket**

**→ Challenge: Fix the Delivery Fee**

**→ Challenge: The Middle One**

**→ Challenge: Triangle Judge**

**→ Challenge: Tomorrow**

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

Here is the same loop as a **lap table**. Read it row by row, like the tracer does:

| Lap | `customer` is | Line that runs | Screen shows |
|---|---|---|---|
| 1 | `"Ravi"` | `print("One tea for", customer)` | One tea for Ravi |
| 2 | `"Meena"` | `print("One tea for", customer)` | One tea for Meena |
| 3 | `"Arun"` | `print("One tea for", customer)` | One tea for Arun |
| after | `"Arun"` (still) | `print("Queue done!")` | `Queue done!` |

Three things decide every loop: **what** you loop over (`queue`), the **loop variable** that changes each lap (`customer`), and the **indented body** that runs once per lap. The first line that is *not* indented runs only once, after the last lap.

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

> [!deeper] What `for` does in every lap
> 1. Is there a next value? If not, the loop ends.
> 2. If yes, the loop variable points at it. This is a normal assignment, as with `=`.
> 3. The indented lines run. Then it goes back to step 1.
> Giving the loop variable a new value inside the loop does not change the list, and the next lap overwrites it anyway.

```python
prices = [10, 20, 30]
for price in prices:
    price = price + 5
    print("inside:", price)
print("list:", prices)
print("after the loop:", price)
```

The list is still the same. To keep new values, you must collect them, and Lab 2.3C shows how.

**Mini-Lab:** Print the 7 times table: `7 x 1 = 7` up to `7 x 10 = 70`.

> [!need] collect lines, and count down
> The next exercise returns a whole drawing as **one** text. The usual way has three steps: start with an empty list, `append` one line per lap, and join the lines with `"\n"` at the end. `range(3, -1, -1)` counts down: it starts at 3, goes in steps of -1 and stops **before** -1.

```python
def stairs(height):
    rows = []
    for n in range(1, height + 1):
        rows.append("#" * n)
    return "\n".join(rows)

print(stairs(3))
print(list(range(3, -1, -1)))
```

Draw the diamond for `height = 3` on paper first, and write down spaces and stars for every row. The rule for the loop is in those numbers.

**→ Challenge: Loop Weaver**

---

### Lab 2.3B — `range()` Every Way

`range` makes a row of numbers for a loop. It has three forms. The **stop number is never included**.

```python
print(list(range(5)))
print(list(range(1, 6)))
print(list(range(0, 20, 5)))
print(list(range(10, 0, -1)))
print(list(range(10, 0, -3)))
print(list(range(5, 1)))
```

| You write | Numbers you get | Read it as |
|---|---|---|
| `range(5)` | 0 1 2 3 4 | 5 numbers, starting at 0 |
| `range(1, 6)` | 1 2 3 4 5 | from 1, stop **before** 6 |
| `range(0, 20, 5)` | 0 5 10 15 | jump by 5 |
| `range(10, 0, -1)` | 10 9 ... 1 | count down (negative step) |
| `range(5, 1)` | nothing | can't go down without a negative step |

Lap table for a countdown, `for t in range(10, 0, -3)`:

| Lap | `t` | Next `t` would be | Keep going? |
|---|---|---|---|
| 1 | 10 | 7 | yes |
| 2 | 7 | 4 | yes |
| 3 | 4 | 1 | yes |
| 4 | 1 | -2 | no, it passed 0 |

```python
for t in range(10, 0, -3):
    print("Launching in", t)
print("Go!")
```

**Do something N times.** When you don't need the number, name the loop variable `_`:

```python
for _ in range(3):
    print("Next customer, please!")
```

**Loop over a string.** A string is a row of letters, so `for` walks through them one by one:

```python
word = "CHAI"
for letter in word:
    print(letter, end=" ")
print()
for i in range(len(word)):
    print(i, word[i])
```

`for letter in word` is the easy way. Use `range(len(word))` only when you also need the position (or use `enumerate`, Lab 2.3D).

> [!deeper] Why the stop is not included
> It looks odd, but it makes three things simple. `range(n)` has exactly `n` numbers. `range(len(items))` fits the positions of a list exactly, because they go from 0 to `len - 1`. And two ranges fit together without a gap or a repeat.

```python
print(len(range(5)), len(range(3, 8)))
print(list(range(0, 3)), list(range(3, 6)))
print(range(1, 1000000))
print(999 in range(0, 1000, 3))
```

The number of laps is `stop - start` when the step is 1. The third line shows that a `range` is not a list. It keeps only start, stop and step, and works out each number when the loop asks for it. A range of a million numbers needs no more memory than a range of three.

> [!mistake]
> - **Off by one**: `range(1, 10)` stops at 9. For 1 to 10 write `range(1, 11)`.
> - `range(10, 0)` is empty. Counting down needs a negative step: `range(10, 0, -1)`.
> - `for i in 5:` crashes. A number is not a row of things. Write `range(5)`.
> - `range(0.5)` crashes. `range` only takes whole numbers.

> [!ivlothaan]
> `range(stop)`, `range(start, stop)`, `range(start, stop, step)`. Stop is never included. Negative step counts down. That's range.

> [!try]
> Print every even number from 20 down to 2 with one `range`.

**→ Challenge: Countdown Board**

---

### Lab 2.3C — Loop Patterns: Count, Total, Biggest, Search, Build

Almost every loop you will ever write is one of five patterns. Learn the five and loops stop being scary. Each one has the same shape: **set up a variable before the loop, update it inside, use it after**.

**1. Total** (start at 0, add each one):

```python
bills = [36, 120, 15, 48, 210]
total = 0
for bill in bills:
    total = total + bill
print("Total:", total)
```

**2. Count** (start at 0, add 1 only when a rule is true):

```python
bills = [36, 120, 15, 48, 210]
big = 0
for bill in bills:
    if bill > 100:
        big = big + 1
print("Big bills:", big)
```

**3. Biggest** (start with the first one, replace it when you see a bigger one):

```python
bills = [36, 120, 15, 48, 210]
best = bills[0]
for bill in bills:
    if bill > best:
        best = bill
print("Biggest bill:", best)
```

| Lap | `bill` | `bill > best`? | `best` after the lap |
|---|---|---|---|
| start | - | - | 36 |
| 1 | 36 | no | 36 |
| 2 | 120 | yes | 120 |
| 3 | 15 | no | 120 |
| 4 | 48 | no | 120 |
| 5 | 210 | yes | 210 |

**4. Search** (stop as soon as you find it, and remember whether you did):

```python
bills = [36, 120, 15, 48, 210]
found = None
for bill in bills:
    if bill > 100:
        found = bill
        break
if found is None:
    print("No big bills today")
else:
    print("First big bill:", found)
```

**5. Build** (start with an empty list or string, add to it):

```python
bills = [36, 120, 15, 48, 210]
with_tax = []
for bill in bills:
    with_tax.append(round(bill * 1.05))
print(with_tax)

initials = ""
for name in ["Ravi", "Meena", "Arun"]:
    initials = initials + name[0]
print(initials)
```

**Running total**: total + build together, like a cash register roll:

```python
bills = [36, 120, 15]
running = 0
roll = []
for bill in bills:
    running = running + bill
    roll.append(running)
print(roll)
```

| Pattern | Before the loop | Inside the loop | Real use |
|---|---|---|---|
| Total | `total = 0` | `total = total + x` | day's sales, cart total |
| Count | `n = 0` | `if rule: n = n + 1` | how many failed, how many late |
| Biggest | `best = items[0]` | `if x > best: best = x` | top score, highest bill |
| Search | `found = None` | `if rule: found = x; break` | first free table, first error |
| Build | `out = []` | `out.append(...)` | cleaned data, prices with tax |

**Indentation decides what repeats.** Same code, one line moved left:

```python
total = 0
for bill in [10, 20, 30]:
    total = total + bill
    print("inside the loop, total =", total)
print("after the loop, total =", total)
```

> [!deeper] The start value is the answer for "nothing"
> Ask yourself: what is the right result when the list is empty? That is your start value. The total of nothing is 0. The count of nothing is 0. The biggest of nothing does not exist, and that is why "Biggest" starts with the first item and needs a check for an empty list.
> The second question is: what is true after **every** lap? For the total it is "`total` is the sum of everything so far". If that sentence is true after each lap, it is true at the end too.

```python
def biggest(bills):
    if not bills:
        return None
    best = bills[0]
    for bill in bills:
        if bill > best:
            best = bill
    return best

print(biggest([36, 120, 15]))
print(biggest([-5, -2]))
print(biggest([]))
```

> [!mistake]
> - **Resetting inside the loop**: putting `total = 0` inside the loop wipes it every lap. Set it up **before** the loop.
> - **Biggest starting at 0**: with bills like `[-5, -2]` the answer would wrongly be 0. Start from the first item.
> - **Changing a list while you loop over it** skips items:

```python
cups = ["tea", "empty", "empty", "coffee"]
for cup in cups:
    if cup == "empty":
        cups.remove(cup)
print(cups)

cups = ["tea", "empty", "empty", "coffee"]
kept = []
for cup in cups:
    if cup != "empty":
        kept.append(cup)
print(kept)
```

The first version leaves one `"empty"` behind, because removing an item shifts the rest left and the loop jumps past one. The safe way is to **build a new list**.

> [!ivlothaan]
> Before the loop: set up. Inside: update. After: use it. Total, count, biggest, search, build. That's every loop you will need this year.

> [!try]
> From `marks = [72, 35, 90, 48, 61]` find in one loop: the total, how many passed (40 or more), and the highest mark.

**→ Challenge: Bill Report**

**→ Challenge: First Big Bill**

---

### Lab 2.3D — `enumerate`, `zip` and Loops Inside Loops

**`enumerate`** gives you the position **and** the item each lap, so you never need `range(len(...))`:

```python
queue = ["Ravi", "Meena", "Arun"]
for token, name in enumerate(queue, start=1):
    print(f"Token {token}: {name}")
```

Without `start=1` it counts from 0.

**`zip`** walks two lists side by side, like reading two columns of a table:

```python
items = ["tea", "coffee", "vada"]
prices = [12, 15, 10]
for item, price in zip(items, prices):
    print(f"{item:<8} Rs {price}")
```

`zip` stops at the **shorter** list. If one list has 3 things and the other has 2, you get 2 laps.

**Loops inside loops.** The inner loop runs **all the way through** for every single lap of the outer loop:

```python
for row in range(1, 4):
    line = ""
    for col in range(1, 4):
        line = line + str(row * col).rjust(4)
    print(line)
```

| Outer lap (`row`) | Inner laps (`col`) | Line printed |
|---|---|---|
| 1 | 1, 2, 3 | `   1   2   3` |
| 2 | 1, 2, 3 | `   2   4   6` |
| 3 | 1, 2, 3 | `   3   6   9` |

3 outer laps x 3 inner laps = 9 runs of the inner body.

**Every combo** of two lists is a nested loop too:

```python
drinks = ["tea", "coffee"]
snacks = ["vada", "bun", "biscuit"]
for drink in drinks:
    for snack in snacks:
        print(drink, "+", snack)
```

**`break` only leaves the loop it is in.** Here it stops looking at snacks, but the drinks loop carries on:

```python
drinks = ["tea", "coffee"]
snacks = ["vada", "bun", "biscuit"]
for drink in drinks:
    for snack in snacks:
        if snack == "bun":
            break
        print(drink, "+", snack)
```

| Tool | Gives you each lap | Real use |
|---|---|---|
| `enumerate(items, start=1)` | position, item | token numbers, line numbers, rank lists |
| `zip(a, b)` | item from a, item from b | names with marks, items with prices |
| nested `for` | every pair | grids, seat maps, timetables, all combos |

> [!mistake]
> - Using the same name for both loops (`for i ... for i ...`) mixes them up. Use clear names like `row` and `col`.
> - Expecting `break` to stop both loops. It only stops the inner one.
> - Forgetting that `enumerate` starts at 0 unless you say `start=1`.
> - Nested loops get slow fast: 1,000 x 1,000 is a million laps.

> [!ivlothaan]
> `enumerate` = number + item. `zip` = two lists side by side. A loop inside a loop runs fully for every outer lap. That's it.

> [!try]
> Use `zip` to print `"Ravi scored 72"` style lines from `names = ["Ravi", "Meena"]` and `marks = [72, 90]`, with `enumerate` adding a rank in front.

**→ Challenge: Token Board**

**→ Challenge: Times Grid**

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

> [!deeper] Three parts that every `while` needs
> 1. A start value **before** the loop.
> 2. A question that can become `False`.
> 3. A line inside that moves towards that `False`.
> The question is asked only at the start of each lap. If it becomes `False` in the middle, the lap still runs to its end.

```python
stock = 7
while stock >= 3:
    stock = stock - 3
    print("sold 3, left:", stock)
print("done with", stock)

stock = 2
while stock >= 3:
    print("this never runs")
```

The second loop has zero laps, because its question is `False` from the start. When a loop never ends, look for part 3 first: it is missing, or `continue` jumps over it.

**`for` or `while`?** Use `for` when you can say what you go through: every customer, every number up to 10. Use `while` when you can only say when to stop: until the milk boils, until the stock is too low.

**Mini-Lab:** Start with `stock = 10`. Sell 3 cups per customer in a `while` loop and print the stock left after each customer. Stop when there is not enough for one more.

**→ Challenge: Stock Counter**

**→ Challenge: Number Guessing Game**

#### Go deeper: Loops

#### Every loop shape

| You want to loop over... | Write | Each lap gives you |
|---|---|---|
| items of a list | `for x in items:` | one item |
| letters of a string | `for ch in text:` | one letter |
| numbers | `for i in range(a, b, step):` | one number |
| position and item | `for i, x in enumerate(items):` | `(0, first)`, `(1, second)`... |
| two lists together | `for a, b in zip(xs, ys):` | one from each |
| backwards | `for x in reversed(items):` | last item first |
| in sorted order | `for x in sorted(items):` | smallest first |
| keys of a dict | `for k in d:` | one key |
| key and value | `for k, v in d.items():` | one pair |
| until something happens | `while condition:` | as many laps as needed |
| forever, stop from inside | `while True:` ... `break` | until `break` |

```python
items = ["tea", "vada", "bun"]
for x in reversed(items):
    print(x, end=" ")
print()
for x in sorted(items):
    print(x, end=" ")
print()
for i, x in enumerate(items):
    print(i, x, end=" | ")
print()
```

#### `else` on a loop

A loop can have an `else`. It runs only when the loop finished **without** `break`. It is perfect for "searched everything, found nothing":

```python
bills = [36, 48, 15]
for bill in bills:
    if bill > 100:
        print("Found a big bill:", bill)
        break
else:
    print("No big bills at all")
```

#### `while True` with `break`

When the stop test is easiest to write in the middle of the lap:

```python
# input: 12
# input: 15
# input: done
total = 0
while True:
    text = input("Bill amount (or done): ")
    if text == "done":
        break
    total = total + int(text)
print("Total:", total)
```

#### Edge cases

```python
for i in range(3):
    pass
print("After the loop, i is still", i)

nums = []
for n in nums:
    print("never runs")
print("An empty list means zero laps")

for i in range(3):
    for j in range(3):
        if j == 1:
            break
    print("outer lap", i, "still runs")
```

- The loop variable keeps its last value after the loop. If the loop ran zero times, it may not exist at all.
- `break` and `continue` only affect the **innermost** loop.
- `range` takes whole numbers only. For 0.5 steps, loop over whole numbers and divide: `i / 2`.
- Never add to or remove from the list you are looping over. Build a new list.
- A `while` loop must change something its condition depends on, or it never ends.

#### Speed (Big-O)

How many laps does the code do when the list has `n` items?

| Code shape | Laps | Name |
|---|---|---|
| one loop over the list | n | O(n), linear |
| loop inside a loop over the same list | n x n | O(n²), quadratic |
| `if x in other_list` inside a loop | n x m | hidden nested loop! |
| `if x in other_set` inside a loop | n | sets check in O(1) |
| halve the range each lap (binary search) | about log₂ n | O(log n) |

```python
items = list(range(15))
laps = 0
for a in items:
    laps = laps + 1
print("one loop:", laps)
laps = 0
for a in items:
    for b in items:
        laps = laps + 1
print("nested loop:", laps)
```

15 items is 15 laps for one loop, but 225 laps for a nested loop. With 1,000 items it becomes 1,000 vs a **million** laps. That is why nested loops over big data feel slow.

#### How it works inside

`for` asks the thing for an **iterator** with `iter()`, then calls `next()` on it until it says `StopIteration`. You can do the same by hand:

```python
queue = ["Ravi", "Meena"]
it = iter(queue)
print(next(it))
print(next(it))
try:
    next(it)
except StopIteration:
    print("StopIteration: that is how the for loop knows to stop")
```

Lists, strings, dicts, ranges, files and generators all work in a `for` because they all give an iterator.

#### Practice: loops, easy to hard

**→ Challenge: Multiples Up To**

**→ Challenge: Sum of Digits**

**→ Challenge: Reverse the Number**

**→ Challenge: Factorial Loop**

**→ Challenge: Tea Buzz**

**→ Challenge: Prime Check**

**→ Challenge: Primes Up To**

**→ Challenge: Second Biggest**

**→ Challenge: Collatz Steps**

**→ Challenge: Digital Root**

**→ Challenge: Pyramid Lines**

**→ Challenge: Pair Sum Count**

**→ Challenge: Longest Streak**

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

> [!deeper] When `match` is better than `if`
> With `if`, you write a new question every time. With `match`, you ask one question about **one value**: what does it look like? Use `if` for ranges and mixed rules. Use `match` when the same value can have several forms.
> `case int() as n if 1 <= n <= 10:` has three parts: it must be a whole number, it gets the name `n`, and the extra rule must be true.

```python
def read(value):
    match value:
        case int() as n if n < 0:
            return "below zero"
        case int() as n:
            return f"number {n}"
        case "yes" | "ok":
            return "agreed"
        case _:
            return "unknown"

print(read(-4), "|", read(7), "|", read("ok"), "|", read("maybe"))
```

`|` between two values means "one or the other". The order counts here too: if the plain `int()` case came first, `-4` would never reach its own case.

**→ Challenge: Match Master**

> [!need] a small table instead of many rules
> The next exercise has to know what beats what. You can write that with many `elif` lines. A **dict** is shorter: it stores pairs, and `table[key]` gives the value for a key. Chapter 3 teaches it in full.
> The rounds are pairs. `for a, b in rounds:` puts the first part of each pair into `a` and the second into `b`.

```python
capital = {"India": "Delhi", "Japan": "Tokyo"}
print(capital["Japan"])
print("Peru" in capital)

answers = [("India", "Delhi"), ("Japan", "Osaka")]
for country, city in answers:
    if capital[country] == city:
        print(country, "right")
    else:
        print(country, "wrong")
```

**→ Challenge: Rock Paper Scissors**

#### Go deeper: Practice ladder

Ten problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Closed Stops**

**→ Challenge: Last Safe Reading**

**→ Challenge: Every Third Bell**

**→ Challenge: Gate Passes**

**→ Challenge: Battery Walk**

**→ Challenge: Queue Crossing**

**→ Challenge: Quiet Changes**

**→ Challenge: Fold the Banner**

**→ Challenge: Awning Repairs**

**→ Challenge: Two Dry Days**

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
| Changing the menu card | dict toolkit | 3.4B |
| Customer tabs, grouping orders | nested dicts | 3.4C |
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

> [!deeper] Change the list, or make a new one?
> Every list tool belongs to one of two groups. Some **change the list** and give back `None`: `append`, `sort`, `reverse`. Others **leave it alone** and give you something new: `sorted(...)`, a slice, `+`. `pop` does both: it changes the list and hands you the item.
> Ask this question for every tool you meet. It explains the most common list bug: `prices = prices.sort()` throws your list away and keeps `None`.

```python
prices = [15, 12, 30]
new = sorted(prices)
print(prices, new)
result = prices.sort()
print(prices, result)
print(prices[0:2], prices)
```

**Why does counting start at 0?** The position says how many steps you go from the start. The first item is 0 steps away. That is also why the last position is `len(prices) - 1`.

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

> [!deeper] What a stack is really for
> A stack remembers **where to go back to**. The newest open thing must be closed first: the last page for the Back button, the last change for Undo, the last open bracket in code. Python itself uses one: every function call is put on top, and `return` takes it off again.
> A queue is for fairness. The one who waits longest is next.

```python
open_brackets = []
for ch in "(a(b)":
    if ch == "(":
        open_brackets.append(ch)
    elif ch == ")":
        open_brackets.pop()
    print(ch, open_brackets)
print("balanced?", len(open_brackets) == 0)
```

Read the lines one by one. Each `(` makes the pile higher, each `)` makes it lower. At the end one bracket is left, so one was never closed.

**Why not `line.pop(0)`?** It works on a list, but then every other item has to move one place forward. `popleft()` on a `deque` does not move anything.

**Mini-Lab:** Use a stack to check if brackets are balanced: push every `(`, pop on every `)`. If you try to pop an empty stack, or the stack is not empty at the end, it is unbalanced.

> [!need] which bracket belongs to which
> The next exercise has three kinds of brackets. A small **dict** can tell you the partner of a closing one. `pairs[")"]` gives the value that is stored for `")"`. Lab 3.4 teaches dicts in full.

```python
pairs = {")": "(", "]": "["}
print(pairs[")"])
print(")" in pairs, "(" in pairs)

stack = ["("]
print(stack.pop() == pairs["]"])
print(not stack)
```

The third line of output is `False`: the newest open bracket was `(`, but `]` needs `[`. The last line shows how to ask "is the stack empty?". Check that before you `pop`, because `pop` on an empty list crashes.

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

> [!deeper] Why use something that cannot change?
> - **Safety.** You can hand a tuple to any function and be sure it comes back the same.
> - **Meaning.** A list says "many things of the same kind". A tuple says "one thing with fixed parts": name, city, pin.
> - **It can be a key.** A dict needs keys that never change, so a tuple of numbers and texts works and a list does not.
> The comma makes the tuple, not the brackets. That is why `return low, high` works without them.

```python
seats = {("A", 1): "Ravi", ("A", 2): "Meena"}
print(seats[("A", 2)])
one = 5,
print(one, len(one))
row, number = ("A", 1)
print(row, number)
```

Unpacking needs the same number of names and values. `a, b = (1, 2, 3)` stops with `ValueError: too many values to unpack`.

**Mini-Lab:** Write `stats(nums)` that returns `(total, count, average)` and unpack the three answers.

**→ Challenge: Tuple Reporter**

#### Go deeper: Lists and Tuples

#### Every list method and tool

| Tool | What it does | Example (`a = [3, 1, 2]`) | Result |
|---|---|---|---|
| `append(x)` | add one item at the end | `a.append(9)` | `[3, 1, 2, 9]` |
| `extend(list)` | add many at the end | `a.extend([7, 8])` | `[3, 1, 2, 7, 8]` |
| `insert(i, x)` | add at a position | `a.insert(0, 5)` | `[5, 3, 1, 2]` |
| `remove(x)` | delete the first matching value | `a.remove(1)` | `[3, 2]` |
| `pop()` / `pop(i)` | delete and give back (last / at i) | `a.pop(0)` | gives `3` |
| `del a[i]` / `del a[i:j]` | delete by position or slice | `del a[0]` | `[1, 2]` |
| `clear()` | empty it | `a.clear()` | `[]` |
| `index(x)` | position of x (crash if missing) | `a.index(2)` | `2` |
| `count(x)` | how many times | `a.count(3)` | `1` |
| `sort()` | sort in place, gives back `None` | `a.sort()` | `[1, 2, 3]` |
| `sort(reverse=True, key=...)` | sort backwards or by a rule | `a.sort(reverse=True)` | `[3, 2, 1]` |
| `reverse()` | flip in place | `a.reverse()` | `[2, 1, 3]` |
| `copy()` | a separate copy | `b = a.copy()` | new list |
| `sorted(a)` / `reversed(a)` | new sorted list / backwards iterator | `sorted(a)` | `[1, 2, 3]` |
| `len`, `sum`, `min`, `max` | size and maths | `sum(a)` | `6` |
| `x in a` | is it there? | `2 in a` | `True` |
| `a + b`, `a * n` | join lists, repeat | `[0] * 3` | `[0, 0, 0]` |

```python
a = [3, 1, 2]
a.append(9)
a.extend([7, 8])
a.insert(0, 5)
print(a)
a.remove(1)
last = a.pop()
first = a.pop(0)
print(a, last, first)
print(a.index(9), a.count(3), 2 in a)
a.sort()
print(a)
a.sort(reverse=True)
print(a)
words = ["vada", "tea", "coffee"]
print(sorted(words), sorted(words, key=len), list(reversed(words)))
```

#### Slices can change a list too

```python
a = [0, 1, 2, 3, 4, 5]
print(a[1:4], a[::2], a[::-1])
a[1:3] = ["x", "y", "z"]
print(a)
del a[::2]
print(a)
```

#### Copies: the most common list bug

```python
a = [1, 2, 3]
b = a
b.append(4)
print("a:", a)

grid = [[0] * 3] * 3
grid[0][0] = 9
print("bad grid:", grid)

grid = []
for _ in range(3):
    grid.append([0] * 3)
grid[0][0] = 9
print("good grid:", grid)
```

`b = a` gives the same list two names. `[[0] * 3] * 3` makes three names for **one** row, so changing one row changes all three. Build each row separately.

#### Tuples in depth

```python
point = (3, 4)
x, y = point
print(x, y)
a, b = 1, 2
a, b = b, a
print("swapped:", a, b)
first, *rest = [10, 20, 30, 40]
print(first, rest)
one = (5,)
not_tuple = (5)
print(type(one), type(not_tuple))
print((1, 2, 2).count(2), (1, 2, 3).index(3))
prices = {("tea", "small"): 10, ("tea", "large"): 15}
print(prices[("tea", "large")])
```

- A tuple fixes its element references. A nested list can still change. A tuple works as a dictionary key only when every element is hashable.
- `(5,)` with the comma is a tuple. `(5)` is just the number 5 in brackets.
- `a, b = b, a` swaps without a helper variable.
- `first, *rest = ...` takes the first item and puts the rest in a list.

#### Edge cases

```python
nums = [3, 1, 2]
result = nums.sort()
print("sort gives back", result, "but nums is", nums)

def add_order(item, orders=[]):
    orders.append(item)
    return orders

print(add_order("tea"))
print(add_order("vada"))

def add_order_fixed(item, orders=None):
    if orders is None:
        orders = []
    orders.append(item)
    return orders

print(add_order_fixed("tea"), add_order_fixed("vada"))
print(bool([]), bool([0]))
```

- `nums = nums.sort()` makes `nums` become `None`. Use `nums.sort()` alone, or `nums = sorted(nums)`.
- A list as a **default value** is shared between calls (see `add_order`). Use `None` and make a new list inside.
- `remove` deletes only the first match; `index` and `remove` crash if the value is missing; `pop()` on an empty list crashes.
- `[]` is False in an `if`, but `[0]` is True: it has one item.

#### Speed (Big-O)

| Operation | Speed |
|---|---|
| `a[i]`, `a[i] = x`, `len(a)`, `append`, `pop()` | O(1), instant |
| `pop(0)`, `insert(0, x)`, `remove(x)` | O(n): everything after it shifts |
| `x in a`, `index`, `count`, `min`, `max`, `sum` | O(n): may check every item |
| `a[i:j]`, `copy()` | O(size of the copy) |
| `sort()`, `sorted()` | O(n log n) |

For a queue where you take from the front a lot, use `collections.deque`, which is O(1) at both ends:

```python
from collections import deque
queue = deque(["Ravi", "Meena"])
queue.append("Arun")
print(queue.popleft(), list(queue))
```

#### How it works inside

A list is a row of **references** (arrows) to objects, with some spare empty places at the end. `append` uses a spare place, which is why it is fast. `insert(0, x)` has to move every arrow one step right, which is why it is slow on big lists. Python's `sort` is called **Timsort**: it is stable, which means items that tie keep their original order.

#### Practice: lists and tuples, easy to hard

**→ Challenge: Min and Max Pair**

**→ Challenge: Running Max**

**→ Challenge: Remove Repeats**

**→ Challenge: Chunk the List**

**→ Challenge: Flatten One Level**

**→ Challenge: Rotate Right**

**→ Challenge: Zeros to the End**

**→ Challenge: Pairwise Swap**

**→ Challenge: Find the Missing Token**

**→ Challenge: Column Totals**

**→ Challenge: Merge Two Sorted**

**→ Challenge: Majority Vote**

**→ Challenge: Best Sales Stretch**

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

> [!deeper] How a dict finds a value so fast
> A list has to look at item after item until it finds the right one. A dict **calculates** the place from the key. So one lookup takes about the same time with 10 keys or with a million.
> The price for this: a key must never change, and each key can exist only once. Writing to an existing key replaces its value.

```python
menu = {"tea": 12}
menu["tea"] = 13
menu["bun"] = 8
print(menu, len(menu))

count = {}
for item in ["tea", "bun", "tea"]:
    old = count.get(item, 0)
    count[item] = old + 1
    print(item, "| old:", old, "| now:", count)
```

Follow the counting line slowly, because you will use it often. `get(item, 0)` answers "how many so far?" and says 0 for a new item. Then 1 more is stored under the same key.

> [!mistake]
> `menu["juice"]` crashes with `KeyError` if juice is not on the card. `menu.get("juice", 0)` is the safe way.

> [!ivlothaan]
> Dict = label → value. `d[key]` reads, `d[key] = v` writes, `.get(key, default)` reads safely, `.items()` loops over pairs. That's dicts.

**→ Challenge: Frequency Map**

---

### Lab 3.4B — The Dict Toolkit: Every Common Move

Lab 3.4 showed read, write and `.get`. Here is everything else you will use on a dict every day.

**Ask questions about it.** `in` checks the **keys**:

```python
menu = {"tea": 12, "coffee": 15, "vada": 10}
print("tea" in menu)
print("juice" not in menu)
print(12 in menu)
print(12 in menu.values())
print(len(menu))
```

`12 in menu` is `False` because 12 is a value, not a key. To search values, ask `menu.values()`.

**Look at the parts.** `keys()`, `values()` and `items()`:

```python
menu = {"tea": 12, "coffee": 15, "vada": 10}
print(list(menu.keys()))
print(list(menu.values()))
print(list(menu.items()))
print("Cheapest price:", min(menu.values()))
print("Most costly item:", max(menu, key=menu.get))
print("All prices added:", sum(menu.values()))
```

**Loop three ways.** Looping a dict directly gives you the keys:

```python
menu = {"tea": 12, "coffee": 15, "vada": 10}
for item in menu:
    print(item)
for price in menu.values():
    print(price)
for item, price in sorted(menu.items()):
    print(f"{item}: Rs {price}")
```

**Remove things.** `del` removes, `pop` removes **and gives back** the value:

```python
menu = {"tea": 12, "coffee": 15, "vada": 10, "bun": 8}
del menu["bun"]
vada_price = menu.pop("vada")
juice_price = menu.pop("juice", None)
print(menu)
print(vada_price, juice_price)
```

`pop("juice", None)` is the safe form: if the key is missing it returns `None` instead of crashing.

**Add many at once.** `update` changes the dict in place. `|` makes a new merged dict (the right side wins):

```python
menu = {"tea": 12, "coffee": 15}
menu.update({"tea": 13, "bun": 8})
print(menu)
specials = {"masala tea": 20, "tea": 14}
today = menu | specials
print(today)
print(menu)
```

**Make a dict from other things:**

```python
items = ["tea", "coffee", "vada"]
prices = [12, 15, 10]
menu = dict(zip(items, prices))
print(menu)
stock = dict.fromkeys(items, 0)
print(stock)
print(dict(tea=12, coffee=15))
```

**`setdefault`**: "give me the value, and if the key is missing, put this in first":

```python
stock = {"tea": 5}
stock.setdefault("tea", 0)
stock.setdefault("milk", 0)
print(stock)
```

**Copy vs the same dict.** `b = a` does **not** copy. Both names point at one dict:

```python
a = {"tea": 12}
b = a
b["tea"] = 99
print("a after changing b:", a)

a = {"tea": 12}
c = a.copy()
c["tea"] = 99
print("a after changing the copy:", a)
```

| You want to... | Write | Result for `m = {"tea": 12, "vada": 10}` |
|---|---|---|
| Is the key there? | `"tea" in m` | `True` |
| How many keys? | `len(m)` | `2` |
| Safe read | `m.get("bun", 0)` | `0` |
| Remove and get value | `m.pop("vada")` | `10` |
| Remove safely | `m.pop("bun", None)` | `None` |
| Add or change many | `m.update({"bun": 8})` | `m` now has bun |
| From two lists | `dict(zip(names, prices))` | a new dict |
| Key with the biggest value | `max(m, key=m.get)` | `"tea"` |
| Real copy | `m.copy()` | separate dict |

> [!mistake]
> - `menu["juice"]` on a missing key crashes with `KeyError`. Use `in` first, or `.get`.
> - Keys are unique. `{"tea": 12, "tea": 13}` keeps only the last one: `{"tea": 13}`.
> - A list cannot be a key (`TypeError: unhashable type: 'list'`). Use a tuple: `{("Ravi", "tea"): 2}`.
> - Adding or removing keys **while looping over the same dict** crashes with `RuntimeError: dictionary changed size during iteration`. Loop over `list(menu)` instead.
> - `b = a` is not a copy. Changing `b` changes `a`.

> [!ivlothaan]
> `in` asks about keys. `keys`, `values`, `items` show the parts. `pop` removes, `update` and `|` merge, `dict(zip(...))` builds, `.copy()` copies. That's the whole toolkit.

> [!try]
> Start with `menu = {"tea": 12, "coffee": 15}`. Add `bun: 8`, raise every price by 1 with a loop, remove coffee with `pop`, and print the item with the highest price.

**→ Challenge: Menu Manager**

**→ Challenge: Bill from the Menu**

---

### Lab 3.4C — Nested Dicts and Grouping

A value in a dict can be **another dict or a list**. This is how almost all real data looks: a customer has many orders, a student has many marks, a web API sends back dicts inside dicts.

```python
tabs = {
    "Ravi": {"tea": 2, "vada": 1},
    "Meena": {"coffee": 1},
}
print(tabs["Ravi"]["tea"])
tabs["Meena"]["vada"] = 2
tabs["Arun"] = {"tea": 1}
for name, items in tabs.items():
    print(name, items, "cups and plates:", sum(items.values()))
```

Read `tabs["Ravi"]["tea"]` left to right: first open Ravi's tab, then look up tea inside it.

**Safe nested reads.** Chain `.get` with an empty dict as the default:

```python
tabs = {"Ravi": {"tea": 2}}
print(tabs.get("Ravi", {}).get("tea", 0))
print(tabs.get("Divya", {}).get("tea", 0))
```

**Grouping**: put things into buckets by a key. The first time you see a key, make an empty list for it:

```python
orders = [("Ravi", "tea"), ("Meena", "coffee"), ("Ravi", "vada"), ("Meena", "tea")]
by_customer = {}
for name, item in orders:
    if name not in by_customer:
        by_customer[name] = []
    by_customer[name].append(item)
print(by_customer)
```

The same thing in one line per lap with `setdefault`:

```python
orders = [("Ravi", "tea"), ("Meena", "coffee"), ("Ravi", "vada")]
by_customer = {}
for name, item in orders:
    by_customer.setdefault(name, []).append(item)
print(by_customer)
```

**Adding up per group** uses the counting pattern from Lab 3.4, but adds an amount instead of 1:

```python
sales = [("tea", 12), ("vada", 10), ("tea", 12), ("coffee", 15)]
totals = {}
for item, amount in sales:
    totals[item] = totals.get(item, 0) + amount
print(totals)
```

**Flip a dict** (value → keys). Several items can share a price, so each value becomes a list:

```python
menu = {"tea": 12, "bun": 8, "coffee": 15, "milk": 12}
by_price = {}
for item, price in menu.items():
    by_price.setdefault(price, []).append(item)
print(by_price)
```

**Nested dicts with lists inside**, like data from a web API:

```python
shop = {
    "name": "Kavi Tea Stall",
    "open": True,
    "menu": [
        {"item": "tea", "price": 12},
        {"item": "coffee", "price": 15},
    ],
}
print(shop["name"])
for row in shop["menu"]:
    print(row["item"], row["price"])
print("First item:", shop["menu"][0]["item"])
```

| Real thing | Shape in Python |
|---|---|
| Customer tabs | `{"Ravi": {"tea": 2}}` |
| Student marks | `{"Meena": [72, 90, 85]}` |
| Orders grouped by day | `{"Mon": [order, order], "Tue": [...]}` |
| A web API reply (JSON) | dicts and lists inside each other |
| App settings | `{"theme": "dark", "sound": {"on": True, "volume": 7}}` |

> [!deeper] Read nested data one step at a time
> Every pair of brackets opens **one** level. When a long line fails, cut it into steps and look at the type of each result. A dict wants a key next, a list wants a position.

```python
shop = {"menu": [{"item": "tea", "price": 12}, {"item": "bun", "price": 8}]}
step1 = shop["menu"]
step2 = step1[1]
step3 = step2["price"]
print(type(step1).__name__, type(step2).__name__, step3)
print(shop["menu"][1]["price"] == step3)
```

In grouping, `setdefault(name, [])` hands you the list that is **inside** the dict, not a copy. That is why `append` on it changes the dict, and you do not have to store anything again.

> [!mistake]
> - `by_customer[name].append(item)` before the list exists crashes with `KeyError`. Create it first (`if name not in ...`) or use `setdefault`.
> - `dict.fromkeys(names, [])` gives every key **the same list**, so adding to one adds to all:

```python
shared = dict.fromkeys(["Ravi", "Meena"], [])
shared["Ravi"].append("tea")
print(shared)
```

> Use `{name: [] for name in names}` (Chapter 4) or a loop instead, so each key gets its own list.

> [!ivlothaan]
> A dict value can be another dict or a list. Read nested data one step at a time, left to right. Grouping = "if new, make an empty bucket; then add". That's nested dicts.

> [!try]
> From `marks = [("Ravi", 72), ("Meena", 90), ("Ravi", 58)]` build `{"Ravi": [72, 58], "Meena": [90]}`, then print each student's average.

**→ Challenge: Group the Orders**

**→ Challenge: Customer Tabs**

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

> [!deeper] Two jobs, one idea
> A set only knows one thing about a value: it is in, or it is not. It has no positions and no counts. From this come its two strong points: repeats disappear by themselves, and `x in group` is quick even for a very large group.
> Choose by the question you ask. "In which order?" needs a list. "How many times?" needs a dict. "Is it there?" needs a set.

```python
seen = set()
for name in ["Ravi", "Meena", "Ravi"]:
    if name in seen:
        print(name, "is here again")
    seen.add(name)
print(len(seen))
print(set("tea") == set("eat"))
```

The last line is `True`: both words have the same letters, and a set does not care about their order. Be careful with `"tea"` and `"teaa"`. They are equal as sets too, because repeats are lost.

> [!ivlothaan]
> Set = a bag with no repeats. `&` finds what is common, `|` joins, `-` removes. `set(list)` removes duplicates in one step.

**→ Challenge: Set Alchemist**

#### Go deeper: Dicts and Sets

#### Every dict method

| Method | What it does | Example (`m = {"tea": 12}`) | Result |
|---|---|---|---|
| `m[k]` / `m[k] = v` | read (crash if missing) / write | `m["bun"] = 8` | adds bun |
| `get(k, default)` | safe read | `m.get("x", 0)` | `0` |
| `setdefault(k, v)` | read, inserting v first if missing | `m.setdefault("x", 0)` | `0`, and x added |
| `keys()` / `values()` / `items()` | live views of the parts | `list(m.items())` | `[("tea", 12)]` |
| `pop(k, default)` | remove and give back | `m.pop("tea")` | `12` |
| `popitem()` | remove the newest pair | `m.popitem()` | `("tea", 12)` |
| `del m[k]` | remove (crash if missing) | `del m["tea"]` | `{}` |
| `update(other)` | add or change many | `m.update(bun=8)` | 2 keys |
| `copy()` | separate top-level copy | `c = m.copy()` | new dict |
| `clear()` | empty it | `m.clear()` | `{}` |
| `dict.fromkeys(keys, v)` | many keys, same start value | `dict.fromkeys("ab", 0)` | `{"a": 0, "b": 0}` |
| `k in m`, `len(m)` | key there? how many keys? | `"tea" in m` | `True` |

```python
m = {"tea": 12, "coffee": 15}
m["bun"] = 8
print(m.get("x", 0), m.setdefault("vada", 10))
print(list(m.keys()), list(m.values()))
print(m.pop("coffee"), m.popitem())
m.update(milk=20, tea=13)
print(m, len(m), "tea" in m)
print(dict.fromkeys("ab", 0))
merged = m | {"juice": 30}
m |= {"soda": 25}
print(merged)
print(m)
```

#### Every set method

A set is a bag of **unique** items with no order. Perfect for "have I seen this?" and for comparing groups.

| Method | Operator | Meaning |
|---|---|---|
| `add(x)` | - | put one in |
| `remove(x)` / `discard(x)` | - | take out (remove crashes if missing, discard does not) |
| `union(b)` | `a` pipe `b` (the vertical bar key) | in either |
| `intersection(b)` | `a & b` | in both |
| `difference(b)` | `a - b` | in a but not b |
| `symmetric_difference(b)` | `a ^ b` | in exactly one |
| `issubset(b)` / `issuperset(b)` | `<=` / `>=` | all inside / contains all |
| `isdisjoint(b)` | - | nothing in common |

```python
mon = {"Ravi", "Meena", "Arun"}
tue = {"Meena", "Divya"}
print("either day:", sorted(mon | tue))
print("both days:", mon & tue)
print("only Monday:", sorted(mon - tue))
print("exactly one day:", sorted(mon ^ tue))
print({"Meena"} <= mon, mon.isdisjoint({"Kumar"}))
mon.add("Kumar")
mon.discard("Nobody")
print(len(mon), sorted(mon))
print(sorted(set([3, 1, 3, 2, 1])))
```

#### Two ready-made helpers: `Counter` and `defaultdict`

The counting and grouping patterns are so common that Python ships them ready-made:

```python
from collections import Counter, defaultdict
orders = ["tea", "vada", "tea", "coffee", "tea"]
count = Counter(orders)
print(count, count["tea"], count["juice"])
print(count.most_common(2))

groups = defaultdict(list)
for name, item in [("Ravi", "tea"), ("Meena", "bun"), ("Ravi", "vada")]:
    groups[name].append(item)
print(dict(groups))
```

Learn to write them by hand first (you did in 3.4 and 3.4C), then use these in real projects.

#### Edge cases

```python
d = {1: "one", True: "true", 1.0: "float"}
print(d)
print(type({}), type(set()))
print({"tea": 1} == {"tea": 1.0})
m = {"tea": 12, "vada": 10}
for k in list(m):
    if m[k] < 11:
        del m[k]
print(m)
print(m.get("missing"))
```

- `1`, `True` and `1.0` are the **same key** (they are equal), so they overwrite each other.
- `{}` is an empty **dict**. An empty set is `set()`.
- Dicts keep the order you inserted keys (Python 3.7 and later). Sets have no order; use `sorted()` to print them nicely.
- Deleting keys while looping over the dict crashes. Loop over `list(m)` instead.
- `get` without a default quietly gives `None`, which can hide a typo in a key.
- Keys must be **hashable**. Lists, dictionaries and mutable sets cannot be keys. For a tuple, check every element, including nested ones.

```python
pair = (1, 2)
nested = (1, [])
print(hash(pair))
try:
    hash(nested)
except TypeError:
    print("A list inside a tuple is still unhashable")
nested[1].append("changed")
print(nested)
```

#### Speed (Big-O)

Dictionary and set lookups below are average costs for ordinary keys. Building a set from n items takes O(n) average time and up to O(n) extra space. A list append is amortized O(1) because occasional resizes copy many entries.

| Operation | dict / set | list |
|---|---|---|
| `x in ...` | O(1) | O(n) |
| read / write / delete by key | O(1) | by value: O(n) |
| add an item | O(1) | `append`: O(1) |
| loop over everything | O(n) | O(n) |

```python
big_list = list(range(100000))
big_set = set(big_list)
print(99999 in big_list, 99999 in big_set)
```

Both answers are the same, but the list checked 100,000 items while the set jumped straight there. Turning a list into a set before many `in` checks is one of the easiest speed-ups in Python.

#### How it works inside

A dict is a **hash table**. Python turns each key into a number with `hash(key)`, and that number points to a place in the table. That is why lookups are instant, and why keys must never change: a changed key would point to the wrong place. A set is the same table with keys only.

```python
print(hash(42), hash("tea") == hash("tea"), hash((1, 2)) == hash((1, 2)))
try:
    hash([1, 2])
except TypeError as e:
    print("Lists cannot be keys:", e)
```

#### Practice: dicts and sets, easy to hard

**→ Challenge: Word Count**

**→ Challenge: Flip the Menu**

**→ Challenge: Common Customers**

**→ Challenge: Who Came Once**

**→ Challenge: Merge Stock**

**→ Challenge: First Repeat**

**→ Challenge: Top Seller**

**→ Challenge: Group by Length**

**→ Challenge: Letter Ranking**

**→ Challenge: Nested Lookup**

**→ Challenge: Anagram Groups**

**→ Challenge: Pattern Match**

**→ Challenge: Longest Fresh Stretch**

---

### Lab 3.5B — More Containers: `OrderedDict` and `array`

`Counter`, `defaultdict` and `deque` from Go deeper are in the `collections` module. Two more containers show up in real code and interviews.

**`OrderedDict`.** A normal dict already keeps insertion order. `OrderedDict` adds two moves: `move_to_end(key)` and `popitem(last=False)` to remove the **oldest** key. Together they build an "most recent" list, the idea behind an **LRU cache**.

```python
from collections import OrderedDict

recent = OrderedDict()
for item in ["tea", "vada", "bun", "tea", "coffee"]:
    recent[item] = True
    recent.move_to_end(item)
    if len(recent) > 3:
        recent.popitem(last=False)
print(list(recent))
```

Trace it: after "tea" comes again it moves to the end, so "vada" becomes the oldest and is dropped when "coffee" arrives.

| After | Order (oldest first) |
|---|---|
| tea, vada, bun | tea, vada, bun |
| tea again | vada, bun, tea |
| coffee | bun, tea, coffee (vada dropped) |

**`array`.** A list can hold anything. An `array` holds only one type of number, packed tightly, so it uses less memory.

```python
from array import array

prices = array("i", [12, 15, 10])
prices.append(8)
print(prices, sum(prices), prices.itemsize)
```

`"i"` means whole numbers, `"d"` means decimals. Adding a string raises `TypeError`. For maths on big tables of numbers you will use NumPy (Data Science track).

| Container | Pick it when |
|---|---|
| `dict` | key to value, order kept |
| `OrderedDict` | you need "move to end" or "drop oldest" |
| `Counter` | counting things |
| `defaultdict` | grouping without checking for missing keys |
| `deque` | adding and removing at both ends |
| `heapq` on a list | always taking the smallest next |
| `array` | many numbers of one type, less memory |

> [!mistake]
> - `popitem()` on an `OrderedDict` removes the **newest** key. For the oldest, pass `last=False`.
> - `array("i", [1.5])` fails. Choose `"d"` for decimals.

> [!try]
> Change the cache size from 3 to 2 and predict the final list before running.

**→ Challenge: Recent Orders**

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

> [!deeper] It is a table
> Think of a spreadsheet. The list is the sheet, each dict is a row, and the keys are the column names. Nearly every question about it is one of three: **which rows** (a loop with `if`), **which column** (`row["item"]`), or **one result per group** (a dict that you fill in the loop).

```python
orders = [
    {"customer": "Ravi", "item": "tea", "qty": 2},
    {"customer": "Meena", "item": "tea", "qty": 1},
    {"customer": "Ravi", "item": "bun", "qty": 3},
]
cups_of_tea = 0
per_customer = {}
for row in orders:
    if row["item"] == "tea":
        cups_of_tea += row["qty"]
    name = row["customer"]
    per_customer[name] = per_customer.get(name, 0) + row["qty"]
print(cups_of_tea)
print(per_customer)
```

One loop answers both questions. SQL and Pandas ask the same three questions with other words: `WHERE`, `SELECT` and `GROUP BY`.

> [!ivlothaan]
> List of dicts = rows of a table. Loop over the rows, read each part with `row["name"]`, and use the patterns you already know (counting, filtering, sorting). That's how real data looks.

**→ Challenge: Order Book**

**→ Challenge: Tic Tac Toe Judge**

#### Go deeper: Practice ladder

Ten problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Absent Monitors**

**→ Challenge: Desk Partners**

**→ Challenge: Locker Owners**

**→ Challenge: Chalk Exchange**

**→ Challenge: Lost and Found**

**→ Challenge: Parcel Undo**

**→ Challenge: Route Index**

**→ Challenge: Roll Call Gaps**

**→ Challenge: Exact Fare Queue**

**→ Challenge: Shared Lunch Tables**

---

### Lab 3.7 — `match` on Shapes: Read Lists and Dicts

In Lab 2.5 `match` compared single values. Its real strength is reading the **shape** of data and taking it apart in one step.

```python
def handle(command):
    match command:
        case []:
            return "Say something"
        case ["quit" | "exit"]:
            return "Bye"
        case ["add", item]:
            return f"One {item}"
        case ["add", item, qty] if qty > 0:
            return f"{qty} x {item}"
        case ["add", *rest]:
            return f"Cannot add {rest}"
        case [first, *_]:
            return f"I do not know {first!r}"

for command in [["add", "tea"], ["add", "bun", 3], ["add", "bun", -1], ["exit"], ["dance", "now"], []]:
    print(handle(command))
```

| Pattern | Matches |
|---|---|
| `"a" \| "b"` | this **or** that |
| `[x, y]` | exactly two values, saved as `x` and `y` |
| `[first, *rest]` | one or more |
| `{"type": "tea"}` | a dict with this key and value, other keys are allowed |
| `case … if …` | the shape fits **and** the condition is true |
| `int()` or `str(name)` | a value of this type |
| `_` | anything |

**Dicts from an API** are the best use:

```python
def message(event):
    match event:
        case {"type": "order", "items": [only]}:
            return f"One item: {only}"
        case {"type": "order", "items": [_, *_] as items}:
            return f"{len(items)} items"
        case {"type": "refund", "amount": int(amount)} if amount > 0:
            return f"Refund ₹{amount}"
        case {"type": str(kind)}:
            return f"Unknown event {kind}"
        case _:
            return "Not an event"

print(message({"type": "order", "items": ["tea"], "id": 5}))
print(message({"type": "order", "items": ["tea", "bun"]}))
print(message({"type": "refund", "amount": 20}))
print(message({"type": "login"}))
print(message("hello"))
```

> [!mistake]
> - A plain name catches **everything**: `case tea:` saves the value in `tea`. Write `case "tea":` to compare.
> - `{}` matches every dict, not only an empty one.
> - Order matters. Put the special shapes above the general ones.

> [!ivlothaan]
> Draw the shape you expect, and put names where you want the values.

**→ Challenge: Command Reader**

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

> [!need] stop with an error on purpose
> `raise ValueError("...")` stops the function and tells the caller that the input cannot be used. Nothing after it runs. This is better than returning a wrong picture that nobody notices.

```python
def half(cups):
    if cups % 2 != 0:
        raise ValueError("Need an even number")
    return cups // 2

print(half(8))
try:
    half(7)
except ValueError as e:
    print("Stopped:", e)
```

`try` and `except` catch the error here, so that the example can go on. In the exercise you only need `raise`.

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

> [!deeper] In which order it runs
> You read it from the left, but Python starts in the middle. **1.** `for p in prices` takes the next value. **2.** `if` decides whether it stays. **3.** The part on the left makes the new value and puts it into the list.
> So an `if` at the end **removes** values. To **change** some values and keep them all, put `A if rule else B` on the left side.

```python
prices = [12, 15, 10, 30]
print([p for p in prices if p > 11])
print([p if p > 11 else 11 for p in prices])
print([p * 2 for p in prices if p > 11])
print(prices)
```

The first list is shorter than `prices`, the second has the same length. The old list never changes. In the flipped menu one more thing can happen: when two items have the same price, they would need the same key, and only the last one stays.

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

> [!deeper] A function that can wait
> A normal function forgets all its names when it returns. A generator keeps them. Calling it runs **nothing** yet. It only gives you an object that is ready to start. Each `next()` runs the code up to the next `yield`, and there it stops with all its variables still in place.

```python
def steps():
    print("  start")
    yield 1
    print("  go on")
    yield 2
    print("  end")

s = steps()
print("nothing has run yet")
print(next(s))
print(next(s))
print(next(s, "empty"))
print(list(s))
```

Watch when the texts with the two spaces appear. After the last `yield` the generator is used up, so `list(s)` is empty. To go through the values again, call `steps()` again. If you need them many times, keep them in a list.

> [!ivlothaan]
> `yield` = give one value, pause, continue later. Generators make values **only when asked**, so they can even go on forever without filling memory.

**→ Challenge: Generator Pipeline**

---

### Lab 4.2B — Generators That Call Generators

`yield from` hands over to another generator until it is empty.

```python
def morning():
    yield "tea"
    yield "bun"

def day():
    yield "open"
    yield from morning()
    yield from ["coffee", "vada"]
    yield "close"

print(list(day()))
```

It is the easy way to walk through things inside things:

```python
menu = {"Drinks": {"Hot": ["Tea", "Coffee"], "Cold": ["Lime"]}, "Snacks": ["Bun"]}

def names(part):
    if isinstance(part, dict):
        for smaller in part.values():
            yield from names(smaller)
    else:
        yield from part

print(list(names(menu)))
```

**A pipeline** of generators works on one item at a time, so a file of 10 GB needs almost no memory:

```python
lines = ["tea,12", "", "bun,20", "bad line", "vada,10"]

def clean(rows):
    for row in rows:
        if "," in row:
            yield row

def prices(rows):
    for row in rows:
        yield int(row.split(",")[1])

print(sum(prices(clean(lines))))
```

> [!deeper] Who pulls?
> In a pipeline nothing is pushed. The **last** step asks for a value, so the step before it asks the one before it, back to the first. One line travels through all the steps before the next line is read.

```python
def read(rows):
    for row in rows:
        print("  read", row)
        yield row

def double(rows):
    for row in rows:
        print("  double", row)
        yield row * 2

for value in double(read([1, 2])):
    print("got", value)
```

You see read, double, got, and then the same for the second value. With lists, you would see both reads first. This is why a pipeline can handle a file that is larger than the memory.

> [!mistake]
> - A generator works **once**. The second loop over it gives nothing.
> - `len(gen)` fails. A generator does not know how many items will come.
> - Calling `day()` runs nothing yet. The code starts when you ask for the first item.

> [!ivlothaan]
> `yield` gives one. `yield from` gives everything another one has.

> [!need] the first one and the rest
> The next exercise gets a list whose first value is a name and whose other values belong to it. `name, *parts = row` puts the first value into `name` and all others into the list `parts`. `isinstance(x, list)` asks whether `x` is a list.
> A function may also call itself for a smaller piece, as `names` does above. Chapter 4B is about exactly that.

```python
name, *parts = ["Snacks", "Bun", ["Hot", "Vada"]]
print(name, parts)
for part in parts:
    if isinstance(part, list):
        print("a smaller menu:", part)
    else:
        print("an item:", part)
```

**→ Challenge: Chained Countdown**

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

> [!deeper] Small parts that fit together
> All these helpers take something you can loop over and give back something you can loop over. That is why you can put one inside another. They work like generators: they make a value only when it is asked for, and each result can be used once.

```python
from itertools import chain, cycle, islice

week = cycle(["Kavi", "Arun", "Meena"])
print(list(islice(week, 4)))
print(list(islice(week, 4)))
print("".join(islice(cycle("tea "), 10)))
print(list(chain("ab", [1, 2])))
```

The second line goes on with Arun, not with Kavi. `week` remembers its place, because it is one stream and not a list. A text works as well: it gives one character per step.

> [!mistake]
> `list(cycle(...))` never finishes, because the cycle never ends. Always cut it with `islice` first.

**Mini-Lab:** Use `cycle` and `islice` to print `#-#-#-#-` (8 symbols).

**→ Challenge: itertools Artist**

---

### Lab 4.4 — Python Shorthand: Say It Shorter

You have already met most of these one at a time. Here they are together, each with the long way and the short way, so you can read them in other people's code and use them in yours.

**1. Update a variable: `+=` and friends.**

```python
cups = 10
cups = cups + 5     # long
cups += 5           # short, same result
name = "Kavi"
name += " Tea"
print(cups, name)
```

**2. One-line if: the conditional expression.** `A if condition else B` picks one of two values.

```python
total = 640
# long
if total >= 500:
    delivery = 0
else:
    delivery = 30
# short
delivery = 0 if total >= 500 else 30
print(delivery)
```

**3. Swap and unpack.** Python packs and unpacks tuples for you.

```python
a, b = 5, 9
a, b = b, a                     # swap, no temp variable
print(a, b)
first, *middle, last = [3, 8, 1, 9, 4]
print(first, middle, last)
name, price = ("tea", 12)
print(name, price)
```

**4. Chained comparisons and `in` for many `==`.**

```python
age = 25
print(18 <= age < 60)                       # instead of age >= 18 and age < 60
item = "vada"
print(item in ("tea", "coffee", "vada"))    # instead of item == "tea" or item == ...
```

**5. Default values with `or`, `.get` and `setdefault`.**

```python
typed_name = ""
print(typed_name or "Guest")
menu = {"tea": 12}
print(menu.get("coffee", 0))                # no KeyError
groups = {}
groups.setdefault("tea", []).append("Ravi")
print(groups)
```

**6. Comprehensions instead of build-a-list loops.**

```python
prices = [12, 15, 10, 8]
# long
doubled = []
for p in prices:
    if p > 9:
        doubled.append(p * 2)
# short
doubled = [p * 2 for p in prices if p > 9]
menu = {"tea": 12, "vada": 10}
with_tax = {k: v + 1 for k, v in menu.items()}
first_letters = {w[0] for w in ["tea", "toast", "vada"]}
print(doubled, with_tax, first_letters)
```

**7. `any`, `all`, `sum`, `max` with a generator.**

```python
bills = [120, 45, 300, 80]
print(any(b > 250 for b in bills))          # is there a big bill?
print(all(b > 0 for b in bills))            # are all positive?
print(sum(1 for b in bills if b > 100))     # how many above 100?
print(max(["tea", "coffee", "vada"], key=len))
```

**8. Merge dictionaries.**

```python
base = {"tea": 12, "vada": 10}
today = {"vada": 9, "bun": 8}
print(base | today)            # Python 3.9+: right side wins
print({**base, **today})       # older style, same result
base |= {"juice": 25}          # update in place
print(base)
```

**9. Loop helpers: `enumerate`, `zip`, reversed slicing.**

```python
names = ["Ravi", "Meena"]
items = ["tea", "vada"]
for i, (n, it) in enumerate(zip(names, items), start=1):
    print(i, n, it)
print("chai"[::-1], [1, 2, 3][::-1])
```

**10. Unpack into a call with `*` and `**`.**

```python
def order(item, qty, parcel=False):
    return f"{qty} x {item}" + (" (parcel)" if parcel else "")

args = ["tea", 2]
options = {"parcel": True}
print(order(*args, **options))
```

**11. f-string shortcuts.**

```python
price = 1234.5
qty = 3
print(f"{qty=}")                    # qty=3, great for debugging
print(f"₹{price:,.2f}")             # ₹1,234.50
print(f"{'tea':<8}|{42:>5}|")       # pad left / right
print(f"{0.256:.1%}")               # 25.6%
```

**12. Walrus `:=`: assign inside an expression.**

```python
orders = ["tea", "vada", "tea", "bun"]
if (n := len(orders)) > 3:
    print("busy:", n)
```

**13. Lambda for a tiny function you pass once.**

```python
people = [("Ravi", 31), ("Meena", 24)]
print(sorted(people, key=lambda p: p[1]))
```

| Long way | Shorthand |
|---|---|
| `x = x + 1` | `x += 1` |
| 4-line if / else to pick a value | `a if cond else b` |
| `temp = a; a = b; b = temp` | `a, b = b, a` |
| `x >= 1 and x < 10` | `1 <= x < 10` |
| `x == 1 or x == 2 or x == 3` | `x in (1, 2, 3)` |
| `if name: n = name else: n = "Guest"` | `name or "Guest"` |
| loop + `if` + `append` | `[f(x) for x in xs if cond]` |
| loop with a found flag | `any(cond for x in xs)` |
| copy one dict, then update it | `{**a, **b}` or the merge operator from 8 |
| `print("x =", x)` | `print(f"{x=}")` |

**When NOT to use shorthand.** Short is good only while it stays clear. Two ternaries inside one comprehension, or a 120-character one-liner, is harder to read and debug than three plain lines.

```python
# Too clever
labels = ["big" if b > 200 else "mid" if b > 100 else "small" for b in [50, 150, 300]]
# Clearer
def label(bill):
    if bill > 200:
        return "big"
    if bill > 100:
        return "mid"
    return "small"
print(labels == [label(b) for b in [50, 150, 300]])
```

> [!mistake]
> - `value or default` also replaces `0`, `""` and `[]`. If 0 is a valid value, write `value if value is not None else default`.
> - `[[]] * 3` makes three references to **one** list. Use `[[] for _ in range(3)]`.
> - `a | b` on dicts needs Python 3.9 or newer.
> - Don't use a comprehension only for its side effects (`[print(x) for x in xs]`). Use a normal loop.

> [!ivlothaan]
> `+=`, `a if c else b`, `a, b = b, a`, `1 <= x < 10`, `x in (...)`, `or` for defaults, comprehensions, `any`/`all`, `a | b`, `f"{x=}"`. Use them while they stay readable.

> [!try]
> Rewrite this in two lines: start `count = 0`, loop over `bills`, and add 1 when a bill is over 100. Then rewrite it in one line with `sum`.

**→ Challenge: Shorthand Rewrite**

**→ Challenge: Order Summary One-Liners**

#### Go deeper: Practice ladder

Ten problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Shaded Tiles**

**→ Challenge: Stock Flags**

**→ Challenge: Notice Initials**

**→ Challenge: Even Seats**

**→ Challenge: First Loud Sample**

**→ Challenge: Price Neighbours**

**→ Challenge: Poster Pairs**

**→ Challenge: Short Reading List**

**→ Challenge: Ragged Attendance**

**→ Challenge: Shift Summaries**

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

#### Go deeper: Practice ladder

Ten problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Shrinking Flags**

**→ Challenge: Box Depth**

**→ Challenge: Echo Tunnel**

**→ Challenge: Paper Halves**

**→ Challenge: Folder Weight**

**→ Challenge: Nested Sign**

**→ Challenge: Archive Paths**

**→ Challenge: Hidden Buttons**

**→ Challenge: No Adjacent Stalls**

**→ Challenge: Balanced Lanterns**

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

### Lab 4C.14 — Linked Lists and `bisect`

**Linked list.** A Python list keeps items side by side in memory. A **linked list** keeps each item in its own small box (a node) that points to the next box. Adding at the front is instant, but reaching item number 500 means walking 500 steps. Interviews love it because it tests whether you can move pointers without losing anything.

```python
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

queue = Node("Ravi", Node("Meena", Node("Arun")))

def to_list(head):
    out = []
    while head:
        out.append(head.value)
        head = head.next
    return out

print(to_list(queue))
queue = Node("Selvi", queue)       # add at the front: one step
print(to_list(queue))
```

**Reverse it.** Walk once and turn each arrow around. Keep three names: the previous node, the current node and the next node, so no box gets lost.

```python
# uses from above: queue, to_list
def reverse(head):
    prev = None
    while head:
        nxt = head.next
        head.next = prev
        prev = head
        head = nxt
    return prev

print(to_list(reverse(queue)))
```

| Step | `prev` | `head` | What happens |
|---|---|---|---|
| start | None | Selvi | |
| 1 | Selvi | Ravi | Selvi now points to None |
| 2 | Ravi | Meena | Ravi points back to Selvi |
| 3 | Meena | Arun | Meena points back to Ravi |
| 4 | Arun | None | Arun points back to Meena; Arun is the new head |

| Operation | Python list | Linked list |
|---|---|---|
| Read item `i` | O(1) | O(n) |
| Add or remove at the front | O(n) | O(1) |
| Add at the end | O(1) on average | O(n), or O(1) if you keep a tail pointer |

In real Python code use `collections.deque` when you need fast adds at both ends. Write linked lists to understand pointers and for interviews.

**`bisect`: binary search, ready-made.** For a **sorted** list, `bisect` finds the position in O(log n) and `insort` inserts while keeping it sorted.

```python
import bisect

cutoffs = [40, 60, 75, 90]          # sorted
grades = ["F", "C", "B", "A", "S"]
for mark in [35, 60, 89, 95]:
    print(mark, grades[bisect.bisect_right(cutoffs, mark)])

waiting = [3, 8, 15]
bisect.insort(waiting, 10)
print(waiting)
```

`bisect_right(cutoffs, 60)` is 2: 60 goes after the existing 60, so a mark of exactly 60 gets "B".

> [!mistake]
> - Losing the rest of a linked list by changing `head.next` before saving it in `nxt`.
> - Forgetting the empty list (`head is None`) and the one-node list.
> - Using `bisect` on an unsorted list gives wrong answers without any error.

> [!ivlothaan]
> A linked list is boxes with arrows: fast at the front, slow to index. `bisect` is binary search on a sorted list.

> [!try]
> Write `length(head)` with a loop, then again with recursion.

**→ Challenge: Reverse the Queue**

**→ Challenge: Grade Bands**

#### Go deeper: Practice ladder

Ten problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Height Queue**

**→ Challenge: Queue Insertion**

**→ Challenge: Numeric Tags**

**→ Challenge: Distinct Podium**

**→ Challenge: Fare Band Count**

**→ Challenge: Closest Bell**

**→ Challenge: Painted Fence**

**→ Challenge: Room Turnover**

**→ Challenge: Depot Transfers**

**→ Challenge: Smallest Van Load**

---

### Lab 4C.15 — Greedy: Take the Best Now

A **greedy** solution takes the best-looking choice at each step and never goes back. It is fast, but you must check that it is right.

Kavi has one table and many bookings. How many can sit without a clash? Always take the booking that **ends first**, because it leaves the most room.

```python
def most_bookings(bookings):
    count, free_from = 0, 0
    for start, end in sorted(bookings, key=lambda b: b[1]):
        if start >= free_from:
            count += 1
            free_from = end
    return count

print(most_bookings([[9, 12], [9, 10], [10, 11], [11, 13]]))
```

**When greedy is wrong.** With coins 1, 3 and 4, make 6. Greedy takes 4 + 1 + 1, which is three coins. The best is 3 + 3. If a small example breaks your greedy idea, use dynamic programming.

| Greedy works for | Sort by |
|---|---|
| most meetings in a room | end time |
| joining overlapping times | start time |
| filling a bag when you may cut items | value per kilo |

Cost: O(n log n), because of the sort.

**→ Challenge: Join the Shifts**

---

### Lab 4C.16 — Monotonic Stack: The Next Bigger One

"How many days until a warmer day?" Checking each day against all later days is O(n²). A stack of **days still waiting for an answer** does it in O(n).

```python
def days_to_warmer(temps):
    answer = [0] * len(temps)
    waiting = []
    for day, temp in enumerate(temps):
        while waiting and temps[waiting[-1]] < temp:
            earlier = waiting.pop()
            answer[earlier] = day - earlier
        waiting.append(day)
    return answer

print(days_to_warmer([30, 31, 29, 28, 32]))
```

The temperatures of the waiting days never go up from bottom to top. That is what "monotonic" means. Each day goes on the stack once and comes off at most once, so the inner `while` does not make it O(n²).

Use it for: next bigger or smaller value, stock prices, the biggest rectangle in a bar chart.

**→ Challenge: Stock Span**

---

### Lab 4C.17 — Shortest Path: Dijkstra

BFS finds the path with the fewest **steps**. When roads have different **lengths**, you need Dijkstra: always continue from the nearest place you have not finished. A heap finds it quickly.

```python
import heapq

roads = {"Shop": {"Park": 4, "Temple": 1}, "Temple": {"Park": 2, "School": 7}, "Park": {"School": 3}, "School": {}}

def distances(roads, start):
    best = {start: 0}
    heap = [(0, start)]
    while heap:
        dist, place = heapq.heappop(heap)
        if dist > best[place]:
            continue
        for neighbour, length in roads[place].items():
            new = dist + length
            if new < best.get(neighbour, float("inf")):
                best[neighbour] = new
                heapq.heappush(heap, (new, neighbour))
    return best

print(distances(roads, "Shop"))
```

Shop → Park is 4 directly, but 3 through the temple. The `continue` line skips old entries in the heap.

Cost: O((V + E) log V). It does not work with negative lengths. Maps, networks and games use it.

**→ Challenge: Cheapest Route**

---

### Lab 4C.18 — Order and Groups: Topological Sort and Union-Find

**What must come first?** You cannot learn Django before Python. A **topological sort** gives an order that respects every "before". Take whatever has nothing left to wait for:

```python
from collections import deque

needs = {"Django": ["Python", "HTML"], "Python": [], "HTML": [], "Job": ["Django"]}

def order(needs):
    waiting = {name: len(before) for name, before in needs.items()}
    ready = deque(sorted(name for name, n in waiting.items() if n == 0))
    result = []
    while ready:
        done = ready.popleft()
        result.append(done)
        for name, before in needs.items():
            if done in before:
                waiting[name] -= 1
                if waiting[name] == 0:
                    ready.append(name)
    return result if len(result) == len(needs) else "There is a circle"

print(order(needs))
print(order({"egg": ["hen"], "hen": ["egg"]}))
```

For large graphs, first build a list of who waits for whom, so you do not scan all names each time. Python also has `graphlib.TopologicalSorter`.

**Are these two connected?** **Union-Find** keeps groups. Every group has one leader. Joining two groups means that one leader follows the other.

```python
leader = {}

def find(x):
    leader.setdefault(x, x)
    while leader[x] != x:
        leader[x] = leader[leader[x]]
        x = leader[x]
    return x

def join(a, b):
    leader[find(a)] = find(b)

join("Ravi", "Meena")
join("Arun", "Devi")
print(find("Ravi") == find("Arun"))
join("Meena", "Devi")
print(find("Ravi") == find("Arun"))
```

**→ Challenge: Study Order**

**→ Challenge: Friend Groups**

---

### Lab 4C.19 — Trie: Search While You Type

A **trie** stores words letter by letter. Words with the same start share the same path. Finding all words with a prefix does not depend on how many words you have.

```python
END = "*"

def build(words):
    root = {}
    for word in words:
        node = root
        for letter in word:
            node = node.setdefault(letter, {})
        node[END] = True
    return root

def starts_with(root, prefix):
    node = root
    for letter in prefix:
        if letter not in node:
            return []
        node = node[letter]
    found = []
    def walk(node, word):
        for key, child in sorted(node.items()):
            if key == END:
                found.append(word)
            else:
                walk(child, word + key)
    walk(node, prefix)
    return found

root = build(["tea", "team", "teapot", "ten", "bun"])
print(starts_with(root, "tea"))
print(starts_with(root, "x"))
```

Search boxes, phone keyboards and spell checkers use this idea.

**→ Challenge: Shortest Prefix**

---

### Lab 4C.20 — Dynamic Programming in Two Directions

In 4C.13 each answer came from the one or two before it. Many famous problems need a **table**: one direction for the items, one for the limit.

**Knapsack.** A bag holds 5 kg. Each item can go in once. For every item there are two choices: leave it, or take it and use the best answer for the space that is left.

```python
def best_value(items, limit):
    best = [0] * (limit + 1)
    for weight, value in items:
        for space in range(limit, weight - 1, -1):
            best[space] = max(best[space], best[space - weight] + value)
        print(best)
    return best[limit]

print(best_value([[2, 30], [3, 50], [4, 60]], 5))
```

Each printed row is the table after one more item. The inner loop goes **down** so that an item cannot be used twice. If you may use an item many times, go up.

**Five steps for any DP problem**

| Step | Knapsack |
|---|---|
| 1. What does one cell mean? | best value with this much space |
| 2. What are the choices? | leave it or take it |
| 3. Write the formula | `max(leave, take)` |
| 4. What is the start? | 0 value with no items |
| 5. In which order do I fill it? | item by item, space from big to small |

**→ Challenge: Fill the Bag**

**→ Challenge: Common Letters**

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
