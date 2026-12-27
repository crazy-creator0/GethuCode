# Python Core

## Chapter 5 — Functions: Advanced Techniques

**How to practise** — Open an exercise card to run a graded submission. Local practice uses your own Python environment and does not change your score. For local work, use Python 3.11 or newer and create a virtual environment with `python -m venv .venv`. Activate it before installing packages. Use scratch files and test databases throughout.

Concepts in this chapter: closures, `lambda`, `*args`/`**kwargs`, decorators, `@functools.wraps`, parametrized decorators, `@cache`, `functools.partial`

### Lab 5.1 — Closures: Functions Remember

**Explain the Result** · [Why callbacks remember the wrong value](#lab/python-reasoning/3/3.1)

A closure captures variables from the enclosing scope:

```python
def make_multiplier(factor):
    def multiply(x):
        return x * factor
    return multiply

double = make_multiplier(2)
double(5)  # 10
```

**Mini-Lab:** Write a function `make_counter(start)` that returns a closure — each call increments and returns the counter.

**→ Challenge: Closure Counter**

### Lab 5.1B — Arguments: Rules and Traps

**The famous trap.** Kavi writes a function that starts a new order. Every customer gets the items of the customer before.

```python
def new_order(item, order=[]):
    order.append(item)
    return order

print(new_order("tea"))
print(new_order("bun"))
```

Python creates the default list **once**, when it reads the `def` line. All calls share it. Use `None` and make a new list inside:

```python
def new_order(item, order=None):
    if order is None:
        order = []
    order.append(item)
    return order

print(new_order("tea"))
print(new_order("bun"))
print(new_order("vada", ["tea"]))
```

**The second trap: functions made in a loop.** A function looks up a name when it is **called**, not when it is made.

```python
late = [lambda price: price * n for n in (1, 2, 3)]
print([f(10) for f in late])

fixed = [lambda price, n=n: price * n for n in (1, 2, 3)]
print([f(10) for f in fixed])
```

All three late functions see the last `n`. The default value `n=n` saves the number at once. This time the "created once" rule helps us.

**Decide how your function may be called.** `/` and `*` are walls in the parameter list:

```python
def bill(price, /, qty=1, *, gst=False):
    total = price * qty
    return total * 1.05 if gst else total

print(bill(100))
print(bill(100, 2))
print(bill(100, qty=2, gst=True))
for wrong in (lambda: bill(price=100), lambda: bill(100, 2, True)):
    try:
        wrong()
    except TypeError as error:
        print("TypeError:", error)
```

| Place | How to pass it |
|---|---|
| before `/` | by position only |
| between `/` and `*` | both ways |
| after `*` | by name only |

`bill(100, 2, True)` is hard to read. What is `True`? The `*` forces the caller to write `gst=True`.

> [!mistake]
> - Never use `[]`, `{}` or `set()` as a default value.
> - `def f(when=datetime.now())` has the same problem: the time is fixed when the program starts.
> - If `None` is a real value for your function, use your own marker: `MISSING = object()`.

> [!ivlothaan]
> Defaults are made once. Loop functions look late. Put yes/no options after `*`.

**→ Challenge: The Shared List**

**→ Challenge: Strict Bill**

---

### Lab 5.2 — Variable Arguments & Lambda

`*args` captures positional args as a tuple. `**kwargs` captures keyword args as a dict.

```python
def log(format, *values):
    print(format % values)

log("Score: %d, Level: %s", 95, "Pro")
```

`lambda` creates anonymous single-expression functions:

```python
items = [("tea", 3), ("bun", 1)]
print(sorted(items, key=lambda x: x[1]))  # [('bun', 1), ('tea', 3)]
```

**Mini-Lab:** Write `formatter(sep, *items)`. Predict what `formatter("|", "tea", "", "bun")` returns. The empty item keeps its place, so the result is `"tea||bun"`.

#### Packing arguments and consuming iterators

In the function definition, `*items` collects arguments. At the call site, `*source` does the reverse. It consumes an iterable to supply positional arguments. A list can produce a fresh iterator each time. An iterator remembers where it stopped.

```python
def pack(*items):
    return items

orders = ["tea", "bun", "lime"]
source = iter(orders)
assert iter(source) is source
print(next(source))               # tea
print(pack(*source))              # ('bun', 'lime')
print(next(source, "finished"))   # finished
print(pack(*orders))              # ('tea', 'bun', 'lime')
```

Without the default, `next(source)` raises `StopIteration` once the iterator runs out. A `for` loop handles that signal for you. Use a loop when processing a large stream one item at a time. Unpacking with `*` consumes the entire stream before the call.

**Try it:** Create a second iterator from `orders`. Read one item from each iterator in turn. The new iterator starts at `"tea"`, while the exhausted one stays exhausted.

**→ Challenge: Flex Args**

### Lab 5.2B — Pure vs Impure Functions

A **pure function** always returns the same output for the same input and has no side effects. An **impure function** depends on or modifies external state:

```python
# Pure — deterministic, testable, cacheable
def add(a: int, b: int) -> int:
    return a + b

# Impure — depends on external state
def get_current_time() -> str:
    return datetime.now().isoformat()

# Impure — modifies external state
total = 0
def add_to_total(x: int) -> int:
    global total
    total += x
    return total
```

Pure functions are easier to test (no mocking), easier to cache (`@lru_cache`), and easier to reason about. Keep impure code at the edges of your system.

```python
# Push side effects to the edges:
def render_canvas_pure(word: str) -> str:
    """Pure — takes a word, returns ASCII art"""
    return f"╔═══╗\n║ {word} ║\n╚═══╝"

def save_and_display(canvas: str, path: str) -> None:
    """Impure — handles I/O at the edge"""
    Path(path).write_text(canvas)
    print(canvas)
```

**Mini-Lab:** Identify 3 impure functions in the canvas codebase (or write them), then refactor them into pure functions + a thin impure wrapper.

**Local practice — Pure Functions**

Write a function that returns a discounted copy of a price list. Call it twice with [100, 40] and 10 percent. Both calls should return [90, 36]. Check that the original list is unchanged and that the function prints nothing.

**→ Challenge: Sale Without Surprises**

### Lab 5.2C — Functions as Values: `map`, `filter`, `reduce`

In Python a function is a value, like a number or a string. You can store it in a variable, put it in a list, pass it to another function and return it. This is what "functions are **first-class**" means.

```python
def add_tax(price):
    return price + price * 5 // 100

action = add_tax
print(action(200))
steps = [add_tax, abs, str]
value = -200
for step in steps:
    value = step(value)
print(repr(value))
```

**`map(function, items)`** calls the function on every item. **`filter(function, items)`** keeps items where the function returns true. Both give a lazy iterator, so wrap them in `list()` to see the result.

```python
# uses from above: add_tax
prices = [120, 45, 300, 80]
with_tax = list(map(add_tax, prices))
big = list(filter(lambda p: p > 100, with_tax))
print(with_tax)
print(big)
print(list(map(lambda a, b: a * b, [12, 10], [3, 2])))
```

**`reduce(function, items, start)`** folds a list into one value, two at a time. It lives in `functools`.

```python
# uses from above: prices
from functools import reduce

total = reduce(lambda acc, p: acc + p, prices, 0)
biggest = reduce(lambda a, b: a if a > b else b, prices)
print(total, biggest)
```

Lap table for `reduce(lambda acc, p: acc + p, [120, 45, 300, 80], 0)`:

| Lap | `acc` | `p` | New `acc` |
|---|---|---|---|
| 1 | 0 | 120 | 120 |
| 2 | 120 | 45 | 165 |
| 3 | 165 | 300 | 465 |
| 4 | 465 | 80 | 545 |

**Comprehension or map?** Both are fine. Most Python code prefers a comprehension when you would need a `lambda`:

```python
# uses from above: prices
print([p * 2 for p in prices if p > 50])
print(list(map(lambda p: p * 2, filter(lambda p: p > 50, prices))))
print(sorted(["vada", "tea", "coffee"], key=len))
```

`sorted(..., key=len)` is the same idea: you pass the function `len` itself, without calling it.

| Real code | Tool |
|---|---|
| Convert every input string to int | `list(map(int, parts))` |
| Keep only valid rows | `filter(is_valid, rows)` |
| Sort orders by time | `sorted(orders, key=lambda o: o["time"])` |
| Combine many small results into one | `reduce` (or `sum`, `max`, `"".join`) |
| Choose an action from a table | `{"add": add, "sub": sub}[op](a, b)` |

> [!mistake]
> - `map(add_tax(), prices)` calls the function too early. Pass `add_tax` without brackets.
> - A `map` or `filter` result can be used **once**. Looping over it a second time gives nothing.
> - `reduce` on an empty list without a start value raises `TypeError`.

> [!ivlothaan]
> Functions are values. `map` changes every item, `filter` keeps some, `reduce` folds them into one.

> [!try]
> Use `map` to turn `"12 15 10".split()` into numbers, then `reduce` to multiply them together.

**→ Challenge: Price Pipeline**

---

### Lab 5.3 — Decorators: Wrapping Power

A decorator wraps a function to extend its behavior:

```python
import functools

def log_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"Calling {func.__name__}")
        return func(*args, **kwargs)
    return wrapper

@log_calls
def add(a, b):
    return a + b
```

Parametrized decorators add another layer:

```python
from functools import wraps

def repeat(n):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            results = []
            for _ in range(n):
                results.append(func(*args, **kwargs))
            return results
        return wrapper
    return decorator
```

**Mini-Lab:** Write a `@timer` decorator that prints how long a function took to run.

**→ Challenge: Decorator Chain**

#### Go deeper: Practice ladder

Eight problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Parcel Surcharge**

**→ Challenge: Long Labels**

**→ Challenge: Tray Total**

**→ Challenge: Round Trip Fees**

**→ Challenge: Signboard Pipeline**

**→ Challenge: Attendance Wrapper**

**→ Challenge: Separate Tip Jars**

**→ Challenge: Receipt Cache**

### Lab 5.3B — The `functools` Toolbox

You know `reduce`, `wraps` and `lru_cache`. Three more save a lot of code.

**`partial`: fill in some arguments now, the rest later.**

```python
from functools import partial

def price(amount, tax, currency):
    return f"{currency}{amount * (1 + tax):.2f}"

indian = partial(price, tax=0.05, currency="₹")
print(indian(100))
print(indian(100, tax=0.18))
```

**`cached_property`: work it out once per object.**

```python
from functools import cached_property

class Report:
    def __init__(self, bills):
        self.bills = bills

    @cached_property
    def total(self):
        print("(adding up...)")
        return sum(self.bills)

report = Report([120, 80])
print(report.total)
print(report.total)
```

**`singledispatch`: one name, a different function for each type.**

```python
from functools import singledispatch

@singledispatch
def show(value):
    return f"? {value}"

@show.register
def _(value: list):
    return "[" + ", ".join(show(v) for v in value) + "]"

@show.register
def _(value: float):
    return f"{value:.2f}"

print(show([1.5, "tea", [2.0]]))
```

> [!mistake]
> - `lru_cache` needs arguments that can be dict keys. Lists do not work.
> - `lru_cache` on a method keeps the objects alive. Use `cached_property` for values of one object.
> - If `bills` changes later, `cached_property` still has the old total.

> [!ivlothaan]
> `partial` prepares a function. `cached_property` remembers. `singledispatch` chooses by type.

**→ Challenge: One Name, Three Types**

---

### Animlab: Decorator Studio

Build a collection of visual decorators that each transform a function's string output. Stack them to compose effects.

```python
from functools import wraps

def bracket(func):
    @wraps(func)
    def wrapper(word):
        return "[" + func(word) + "]"
    return wrapper

@bracket
@bracket
def base(word: str) -> str:
    return word

print(base("Hi"))                        # [[Hi]]
print(base.__wrapped__("Hi"))            # [Hi]
print(base.__wrapped__.__wrapped__("Hi"))  # Hi
```

For the challenge, replace the two bracket layers with three decorators. Read the stack from the bottom up. First emphasize the word, then repeat that result on two lines, then add a border. Use `@functools.wraps(func)` inside each decorator. Try `base.__wrapped__("Hi")` to inspect the two emphasized lines without the border. Applying `.__wrapped__` once more removes the repetition.

**→ Challenge: Decorator Studio**

---

**→ Challenge: Chapter 5 Knowledge Check — Decorators & Closures**

## Chapter 6 — OOP: Classes & Objects

Concepts in this chapter: `class`, `__init__`, `self`, `@property`, dunder methods, inheritance, `super()`, `@dataclass`, `NamedTuple`

### Lab 6.1 — Classes: Blueprints for Objects

A class bundles data and behavior:

```python
class Player:
    def __init__(self, name, health=100):
        self.name = name
        self.health = health

    def attack(self, other):
        other.health -= 10
```

**Mini-Lab:** Define a `Book` class with title, author, and a method that returns a formatted string.

**→ Challenge: Class Architect**

### Lab 6.1B — OOP Principles: The Four Pillars

Beyond syntax, OOP is built on four principles. Understand these and class design becomes intentional:

**Encapsulation** — bundle data and behavior, hide internal state:

```python
class BankAccount:
    def __init__(self, owner: str):
        self.owner = owner
        self._balance = 0  # protected by convention

    def deposit(self, amount: int) -> None:
        if amount <= 0:
            raise ValueError("Amount must be positive")
        self._balance += amount

    def withdraw(self, amount: int) -> None:
        if amount > self._balance:
            raise ValueError("Insufficient funds")
        self._balance -= amount

    @property
    def balance(self) -> int:
        return self._balance  # read-only externally
```

The `_` prefix says "internal — don't touch". The `@property` exposes balance without allowing direct assignment.

**Polymorphism** — different classes respond to the same method name:

```python
class PDFReport:
    def render(self) -> str:
        return "PDF: [data]"

class HTMLReport:
    def render(self) -> str:
        return "<html>[data]</html>"

class JSONReport:
    def render(self) -> str:
        return '{"data": "..."}'

def generate(report) -> str:
    return report.render()  # same call, different behavior

print(generate(PDFReport()))   # PDF: [data]
print(generate(HTMLReport()))  # <html>[data]</html>
```

**Abstraction** — hide complexity behind a simple interface:

```python
from abc import ABC, abstractmethod

class Report(ABC):
    @abstractmethod
    def render(self) -> str: ...

class CSVReport(Report):
    def render(self) -> str:
        return "col1,col2\na,b"

class XMLReport(Report):
    def render(self) -> str:
        return "<data><item>a</item></data>"

# Report()  # TypeError — abstract class cannot be instantiated
```

ABCs define contracts: any subclass **must** implement every abstract method.

**Composition** — build objects from other objects (prefer over inheritance):

```python
class Engine:
    def start(self) -> str:
        return "Engine running"

class Wheels:
    def rotate(self) -> str:
        return "Wheels spinning"

class Car:
    def __init__(self):
        self.engine = Engine()   # composition
        self.wheels = Wheels()

    def drive(self) -> str:
        return f"{self.engine.start()} — {self.wheels.rotate()}"
```

Favor composition over inheritance: a `Car` has an `Engine`, not `Car(Engine)`.

**Mini-Lab:** Design a `MediaPlayer` class hierarchy: abstract base with `play()` and `stop()`, concrete subclasses `AudioPlayer` and `VideoPlayer`, composition with a `VolumeControl` class. Each subclass must implement the abstract methods.

**Local practice — OOP Principles**

Put one AudioPlayer and one VideoPlayer in a list. Call play and stop on each without checking its class. Verify the audio and video actions differ and that constructing the abstract parent raises TypeError.

**→ Challenge: Two Players, One Button**

### Lab 6.2 — Properties & Dunders

`@property` makes methods look like attributes:

```python
class Circle:
    def __init__(self, radius):
        self._radius = radius

    @property
    def area(self):
        return 3.14159 * self._radius ** 2

    def __repr__(self):
        return f"Circle({self._radius})"

    def __eq__(self, other):
        return self._radius == other._radius
```

**Mini-Lab:** Extend `Circle` with `__lt__`, `__add__`, and a `@property` for circumference.

**Local practice — Dunder Builder**

For circles of radius 2 and 3, assert that the smaller circle sorts first. Define addition to combine radii. The new radius should be 5 and both originals should remain unchanged. Use `math.isclose` to check that the new circumference is 10π.

**→ Challenge: Circles That Compare**

### Lab 6.2B — Class Methods, Static Methods and Iterators

A normal method gets the **instance** as `self`. Two other kinds of method do not need an instance.

| Kind | First argument | Use it for |
|---|---|---|
| Instance method | `self`, the object | reading or changing one object |
| `@classmethod` | `cls`, the class | other ways to **create** an object, class-wide counters |
| `@staticmethod` | nothing | a helper that belongs with the class but uses neither |

```python
class Order:
    count = 0

    def __init__(self, item, qty):
        self.item = item
        self.qty = qty
        Order.count += 1

    @classmethod
    def from_text(cls, text):
        item, qty = text.split(":")
        return cls(item.strip(), int(qty))

    @staticmethod
    def is_valid_qty(qty):
        return isinstance(qty, int) and qty > 0

a = Order("tea", 2)
b = Order.from_text("vada: 3")
print(b.item, b.qty, Order.count)
print(Order.is_valid_qty(0), Order.is_valid_qty(4))
```

`from_text` uses `cls(...)`, so a subclass calling it gets a subclass object. `dict.fromkeys` and `datetime.fromisoformat` are class methods you already use.

**The iterator protocol.** `for` works on anything that has `__iter__`. The loop calls `iter(obj)` once, then `next()` again and again until `StopIteration`.

```python
nums = [10, 20]
it = iter(nums)
print(next(it))
print(next(it))
try:
    next(it)
except StopIteration:
    print("done")
```

Make your own class iterable by giving it `__iter__` and `__next__`:

```python
class TokenRange:
    def __init__(self, start, stop):
        self.current = start
        self.stop = stop

    def __iter__(self):
        return self

    def __next__(self):
        if self.current > self.stop:
            raise StopIteration
        value = self.current
        self.current += 1
        return value

for t in TokenRange(101, 104):
    print("Token", t)
print(list(TokenRange(1, 3)))
```

An object like this is used up after one loop. A generator function (Lab 4.2) is the short way to write the same thing, and returning a generator from `__iter__` lets the object be looped many times:

```python
class Menu:
    def __init__(self, *items):
        self.items = items

    def __iter__(self):
        for item in self.items:
            yield item.title()

m = Menu("tea", "vada")
print(list(m), list(m))
```

| Real code | Tool |
|---|---|
| `User.from_json(data)` | class method constructor |
| `Money.is_valid_code("INR")` | static method |
| Looping over rows of a big file | iterator, one row at a time |
| A custom collection class | `__iter__` returning a generator |

> [!mistake]
> - Forgetting `@classmethod` makes `cls` receive the instance instead.
> - An iterator that never raises `StopIteration` loops forever.
> - `__iter__` returning `self` means the object works only once. Return a fresh generator to loop again.

> [!ivlothaan]
> `self` for one object, `cls` for the class, nothing for a helper. `for` just calls `iter()` and then `next()` until `StopIteration`.

> [!try]
> Add a class method `Order.bulk(item)` that creates an order of 10. Then give `TokenRange` a step size.

**→ Challenge: Token Range**

**→ Challenge: Mini Bank**

---

### Lab 6.2C — Classes That Feel Built In

Why does `len()` work on a list, a dict and a text? They all have a method `__len__`. Give your class the same methods, and Python treats it like a built-in type.

```python
class Menu:
    def __init__(self, items):
        self._items = dict(items)

    def __len__(self):
        return len(self._items)

    def __getitem__(self, name):
        return self._items[name]

    def __setitem__(self, name, price):
        if price <= 0:
            raise ValueError("price must be above 0")
        self._items[name] = price

    def __contains__(self, name):
        return name in self._items

    def __iter__(self):
        return iter(self._items)

    def __bool__(self):
        return any(price for price in self._items.values())

menu = Menu({"tea": 12})
menu["bun"] = 20
print(len(menu), menu["tea"], "bun" in menu, list(menu))
if menu:
    print("open")
```

| You write | Python calls |
|---|---|
| `len(x)` | `x.__len__()` |
| `x[key]`, `x[key] = v` | `__getitem__`, `__setitem__` |
| `v in x` | `__contains__` |
| `for v in x` | `__iter__` |
| `if x:` | `__bool__`, or `__len__` if there is none |
| `x + y`, `x == y`, `x < y` | `__add__`, `__eq__`, `__lt__` |
| `print(x)`, `f"{x}"` | `__str__` |
| `x` in the shell, inside a list | `__repr__` |
| `x()` | `__call__` |

**Operators that say "not my job".** Return `NotImplemented` for a type you do not know. Python then asks the other object, and raises a clean `TypeError` if nobody can answer.

```python
from functools import total_ordering

@total_ordering
class Money:
    def __init__(self, paise):
        self.paise = paise

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return Money(self.paise + other.paise)

    def __eq__(self, other):
        return isinstance(other, Money) and self.paise == other.paise

    def __lt__(self, other):
        return self.paise < other.paise

    def __hash__(self):
        return hash(self.paise)

    def __repr__(self):
        return f"₹{self.paise / 100:.2f}"

print(Money(1250) + Money(50), max(Money(5), Money(900)))
print(len({Money(100), Money(100)}))
try:
    Money(100) + 5
except TypeError as error:
    print(error)
```

If you write `__eq__`, Python removes `__hash__`, and the object cannot go into a set or be a dict key. Two equal objects must have the same hash.

**A property can check new values.** `@name.setter` runs on every `obj.name = value`:

```python
class Item:
    def __init__(self, price):
        self.price = price

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if value < 0:
            raise ValueError("price cannot be negative")
        self._price = value

tea = Item(12)
tea.price = 15
print(tea.price)
try:
    tea.price = -1
except ValueError as error:
    print("Refused:", error, "| still", tea.price)
```

> [!mistake]
> - `self.price = value` inside the setter calls the setter again, for ever. Save it as `self._price`.
> - Changing a value that is used in `__hash__` while the object is in a set. The set cannot find it again.
> - `__str__` is for people, `__repr__` is for programmers. If you write only one, write `__repr__`.

> [!ivlothaan]
> Built-in syntax is only method calls with nice names. Write the method, get the syntax.

**→ Challenge: Playlist**

**→ Challenge: Money Class**

**→ Challenge: Guarded Price**

---

### Lab 6.3 — Inheritance & Dataclasses

Inheritance shares behavior; `super()` calls the parent:

```python
# uses from above: Player
class Enemy(Player):
    def __init__(self, name, health, damage):
        super().__init__(name, health)
        self.damage = damage

    def attack(self, other):
        other.health -= self.damage
```

`@dataclass` auto-generates `__init__`, `__repr__`, `__eq__`:

```python
from dataclasses import dataclass

@dataclass
class Config:
    width: int = 80
    height: int = 24
    bg_char: str = "."
```

**Mini-Lab:** Use `@dataclass` to define an `Inventory` with items (list), capacity (int), and a method to check if full.

**Local practice — Dataclass Designer**

Make two inventories with capacity 2. Add two items to the first. It should report full while the second stays empty. If both change, check the list field’s default factory.

**→ Challenge: A Shelf for Each Shop**

### Lab 6.3B — `super()`, Mixins and Abstract Classes

With more than one parent, whom does `super()` call? Python makes one line of classes, the **MRO** (method resolution order), and `super()` means "the next one in that line".

```python
class Tea:
    def cost(self):
        return 10

class Milk:
    def cost(self):
        return super().cost() + 5

class Ginger:
    def cost(self):
        return super().cost() + 3

class Special(Milk, Ginger, Tea):
    pass

print(Special().cost())
print([c.__name__ for c in Special.__mro__])
```

`Milk` has no parent called `Ginger`, but in **this** line `Ginger` comes next. Small classes that add one ability like this are called **mixins**. Django uses them everywhere.

**Abstract classes** are a promise. Nobody can create the class until the missing methods are written.

```python
from abc import ABC, abstractmethod

class Payment(ABC):
    @abstractmethod
    def pay(self, amount): ...

    def receipt(self, amount):
        return f"{type(self).__name__}: {self.pay(amount)}"

class Upi(Payment):
    def pay(self, amount):
        return f"₹{amount} sent"

print(Upi().receipt(50))
try:
    Payment()
except TypeError as error:
    print(error)
```

| Need | Use |
|---|---|
| "is a": a Dog is an Animal | inheritance |
| "has a": a Shop has a Menu | composition, an object inside an object |
| one small ability for many classes | mixin |
| a promise that subclasses must keep | abstract class |
| a promise for classes you do not own | `Protocol` (Chapter 7) |

> [!mistake]
> - Writing `Tea.cost(self)` instead of `super().cost()` skips the other classes in the line.
> - Mixins go to the **left** of the main class: `class Special(Milk, Tea)`.
> - Deep family trees. If you need more than two levels, try composition.

**→ Challenge: Tea With Everything**

---

### Lab 6.3C — `Enum`: A Fixed Set of Choices

An order can be new, cooking or done. With plain text, one typing mistake (`"coking"`) hides for weeks. An `Enum` allows only the names you wrote.

```python
from enum import Enum, IntFlag, StrEnum, auto

class Status(Enum):
    NEW = "new"
    COOKING = "cooking"
    DONE = "done"

    @property
    def is_open(self):
        return self is not Status.DONE

order = Status.NEW
print(order, order.name, order.value, order.is_open)
print(Status("cooking"))
print([s.name for s in Status])
try:
    Status("coking")
except ValueError as error:
    print(error)

class Size(StrEnum):
    SMALL = auto()
    LARGE = auto()

print(Size.SMALL == "small")

class Permission(IntFlag):
    VIEW = 1
    EDIT = 2
    REFUND = 4

mine = Permission.VIEW | Permission.REFUND
print(Permission.EDIT in mine, mine.value)
```

| Kind | Good for |
|---|---|
| `Enum` | states, types, days |
| `StrEnum` | values that go into JSON or a database |
| `IntFlag` | permissions that can be combined (Lab 1.4C) |

> [!mistake]
> - `Status.NEW == "new"` is `False` for a plain `Enum`. Compare with `Status.NEW`, or use `StrEnum`.
> - Saving the name and later renaming it breaks old data. Save the `value`.

> [!ivlothaan]
> If a value has a short list of allowed choices, it is an Enum.

**→ Challenge: Order Status**

---

### Lab 6.3D — Look Inside: Attributes, Slots and Memory

Every object can be inspected while the program runs. Frameworks such as Django and pytest are built on this.

```python
class Shop:
    city = "Chennai"
    def __init__(self):
        self.name = "Kavi"

shop = Shop()
print(vars(shop))
print(type(shop).__name__, isinstance(shop, Shop), issubclass(Shop, object))
print(hasattr(shop, "city"), getattr(shop, "phone", "no phone"))
setattr(shop, "phone", "98765")
print(shop.phone, callable(shop.name))
print([n for n in dir(shop) if not n.startswith("_")])
```

**`__slots__`** saves memory when you create millions of objects, and it stops misspelled attributes:

```python
class Point:
    __slots__ = ("x", "y")
    def __init__(self, x, y):
        self.x, self.y = x, y

p = Point(1, 2)
try:
    p.z = 3
except AttributeError as error:
    print(error)
```

**When is an object deleted?** CPython uses reference counting. Strong references include entries in containers as well as names. Its cyclic collector can reclaim unreachable cycles. Other implementations can collect at different times, and allocated storage may stay with the interpreter for reuse. Predict what keeps the cup alive after deleting both names.

```python
import weakref

class Cup:
    pass

cup = Cup()
watch = weakref.ref(cup)
other = cup
basket = [cup]
del cup
print("still here:", watch() is not None)
del other
assert watch() is basket[0]
print("in basket:", watch() is not None)
basket.clear()
print("after clearing:", watch() is not None)
```

`del cup` removes a **name**, not the object. A `weakref` observes without keeping the object alive. Use `with` for deterministic resource cleanup rather than relying on collection timing.

**`eval` and `exec` run text as code.** Never give them text from a user. For reading data, use `json.loads` or `ast.literal_eval`.

> [!ivlothaan]
> `vars` shows the data, `dir` shows the names, `getattr` reads by name. An object lives as long as somebody points to it.

**→ Challenge: No New Pockets**

---

### Lab 6.4 — References, shallow copies and deep copies

Assignment binds another name to the same object; it does not copy it. A shallow copy creates a new outer container but shares nested objects.

```python
from copy import deepcopy
original = [{"qty": 2}]
alias = original
shallow = original.copy()
independent = deepcopy(original)
shallow[0]["qty"] = 5
print(alias[0]["qty"])        # 5
print(independent[0]["qty"])  # 2
```

Use an explicit copy when changing a nested object must not affect its source. Deep copies have a cost and are not appropriate for every resource.

**Mini-Lab:** Write `copy_orders(orders)` for a list of dictionaries whose values can include lists. Run these checks after your definition. Change the result first, then change the source. Which check fails for a shallow copy?

```python
def check_copy(copy_orders):
    source = [{"qty": 2, "tags": ["tea"]}]
    result = copy_orders(source)
    assert result == source
    result[0]["tags"].append("hot")
    assert source[0]["tags"] == ["tea"]
    source[0]["qty"] = 5
    assert result[0]["qty"] == 2
    assert copy_orders([]) == []
```

Call `check_copy(copy_orders)` to test your function. As a comparison, try `check_copy(list.copy)` and `check_copy(deepcopy)` after importing `deepcopy` from `copy`.

**→ Challenge: Tomorrow Is a Copy**

### Lab 6.5 — Measure before optimizing

Use timeit to repeat a small operation and cProfile to identify expensive calls in a larger local program.

```python
from timeit import timeit
values = list(range(1000))
lookup = set(values)
print("list:", timeit(lambda: 999 in values, number=200))   # scans 1000 items each time
print("set: ", timeit(lambda: 999 in lookup, number=200))   # one hash lookup each time
```

These measurements exclude construction of the set. For a one-off search, time `lambda: 999 in set(values)` instead. Repeat with 0 and with an absent value. Explain why the list position matters and when you can reuse the set. Timings vary by machine. Chapter 15.4 applies profiling to a full rendering function.

**→ Challenge: Count the Steps**

### Lab 6.5B — Design Patterns That Python Makes Easy

A **pattern** is a known answer to a problem that comes back in every project. In Python most of them are short, because functions and classes are values.

**Strategy: choose the rule while the program runs.** Without it, every new discount makes the `if` chain longer.

```python
def none(total):
    return total

def festival(total):
    return total * 0.8

def member(total):
    return total - 50 if total > 300 else total

strategies = {"none": none, "festival": festival, "member": member}

def checkout(total, rule="none"):
    return strategies[rule](total)

print(checkout(500), checkout(500, "festival"), checkout(500, "member"))
```

**Registry: new parts sign themselves in.** Flask routes and pytest plugins work like this.

```python
exporters = {}

def exporter(name):
    def register(func):
        exporters[name] = func
        return func
    return register

@exporter("csv")
def to_csv(row):
    return ",".join(row)

@exporter("bars")
def to_bars(row):
    return " / ".join(row)

print({name: func(["tea", "12"]) for name, func in exporters.items()})
```

| Pattern | Problem | In Python |
|---|---|---|
| Strategy | many rules for one job | a dict of functions |
| Registry | add parts without editing the core | a decorator that saves the function |
| Factory | choose which class to create | a `@classmethod` or a function |
| Observer | tell many others that something happened | a list of functions to call |
| Adapter | two parts do not fit | a small class that wraps one of them |
| Singleton | only one of them | a module, because Python loads it once |

**Five ideas for code that is easy to change (SOLID)**

| Idea | Simple words |
|---|---|
| Single responsibility | a class has one reason to change |
| Open / closed | add new code, do not edit old code (Strategy!) |
| Liskov | a subclass works wherever its parent works |
| Interface segregation | small promises, not one giant one |
| Dependency inversion | receive what you need as an argument, so a test can pass a fake one |

The last one matters most in daily work:

```python
class Shop:
    def __init__(self, send):
        self.send = send

    def sell(self, item):
        self.send(f"Sold {item}")

messages = []
Shop(messages.append).sell("tea")
print(messages)
```

In the real program you pass a function that sends an SMS. In a test you pass `messages.append`.

> [!mistake]
> - Using a pattern because it has a famous name. Start simple. Add it when the second or third `elif` arrives.

> [!ivlothaan]
> Most patterns say the same thing: keep what changes apart from what stays.

**→ Challenge: Discount Registry**

---

### Animlab: Character Builder

Build a class hierarchy of game characters. Base class `Character` with properties for health/alive status, dunders for comparison, dataclass for stats. Subclasses `Warrior`, `Mage`, `Archer` each with unique attack styles. Render stats as ASCII art.

```python
from dataclasses import dataclass

class Character:
    @property
    def alive(self) -> bool: ...

    def __lt__(self, other): ...

@dataclass
class Stats: ...
```

**→ Challenge: Character Builder**

### Lab 6.6 — Workshop: Who owns this list?

> [!tip]
> This workshop was written for files on your PC. Examples run independently here. If an example needs earlier code, open **Choose earlier setup**, select the examples it needs and press **Run** or **Copy with setup**. Local imports are shown as comments. Blocks marked "Run on your PC" need Python installed locally.

**Your goal** — Turn a dictionary into a class that keeps its promises. Predict which objects change when you edit a list, then design a different class from a blank file.

You need functions, dictionaries, loops and lists. Use a new folder. Run each file with `python filename.py`. If the Python launcher on Windows is named py, use `py -3.12 filename.py`.

#### 1. A bug you can draw

Meena puts tea in her basket. A moment later Ravi opens his empty basket and sees tea too. Before running **shared.py**, draw every list the program creates.

```python
class BrokenBasket:
    items = []

meena = BrokenBasket()
ravi = BrokenBasket()
meena.items.append("Tea")
print(meena is ravi)
print(meena.items is ravi.items)
print(ravi.items)
```

**Predict all three lines.** If the first answer is False, must the second be False too?

```text
Names          Instances                Class
meena ───────► Basket A ── lookup ──┐
                                    ├─► BrokenBasket.items ─► ["Tea"]
ravi  ───────► Basket B ── lookup ──┘
```

The instances are distinct. Neither has an items attribute of its own, so both lookups reach the same class attribute. Appending mutates that list. The output is False, True and ['Tea'].

In **shared.py**, replace just the class definition with the block below. Run the same two constructions, append and three prints again.

```python
class BrokenBasket:
    def __init__(self):
        self.items = []
```

Now the lookups find two separate lists. Expect False, False and []. Rename the class and both calls to Basket once the behavior is correct.

**Spot a second trap.** Would `def __init__(self, items=[]): self.items = items` also work for two calls without arguments? Default arguments are evaluated when the function is defined. Use `None` as the default and create a fresh list inside the method. If the caller supplies a list, decide explicitly whether to copy it.

#### 2. Refactor a dictionary one decision at a time

Kavi needs a receipt for two teas at 1,500 paise each. A colleague changes the quantity to three. Which line in **draft.py** quietly becomes wrong?

```python
basket = {"lines": [("Tea", 1500, 2)], "total": 3000}
basket["lines"][0] = ("Tea", 1500, 3)
print(basket["total"])
```

The printed 3,000 is stale. Before introducing a class, remove the duplicated fact. Replace the whole file with a function that computes the total.

```python
def total(lines):
    return sum(price * qty for name, price, qty in lines)

lines = [("Tea", 1500, 2)]
print(total(lines))
lines[0] = ("Tea", 1500, 3)
print(total(lines))
```

Expect 3,000 then 4,500. For a one-off calculation, this function may be all you need. Now add two requirements. Every quantity must be a positive whole number, and an invalid addition must leave the basket untouched. Where should those checks live if three different screens can add items?

| Decision | Design | Reason |
| --- | --- | --- |
| Which facts describe one purchase? | A Line value | Name, unit price and quantity stay together |
| Who owns the list? | Each Basket instance | Changes stay with one customer |
| Who can add a line? | Callers use the add method | All normal additions follow one validation path |
| Where is the total stored? | Recompute it on access | There is no second value to synchronize |

#### 3. Build a class with a small public interface

Save as **basket.py**. Read it once from the bottom up. Identify the operations a caller can use before studying how they work.

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Line:
    name: str
    unit_paise: int
    quantity: int

    def __post_init__(self):
        if not isinstance(self.name, str) or not self.name.strip():
            raise ValueError("A name is required")
        if type(self.unit_paise) is not int or self.unit_paise < 0:
            raise ValueError("Price must be a nonnegative integer")
        if type(self.quantity) is not int or self.quantity < 1:
            raise ValueError("Quantity must be a positive integer")

    @property
    def subtotal(self):
        return self.unit_paise * self.quantity

class Basket:
    def __init__(self):
        self._lines = []

    def add(self, name, unit_paise, quantity):
        line = Line(name, unit_paise, quantity)
        self._lines.append(line)

    @property
    def lines(self):
        return tuple(self._lines)

    @property
    def total(self):
        return sum(line.subtotal for line in self._lines)

    def __len__(self):
        return len(self._lines)

    def __str__(self):
        return f"{len(self)} lines, {self.total} paise"
```

Save the caller as **demo.py** beside basket.py.

```python
# uses from above: Basket
# On your PC this file starts with: from basket import Basket

mine = Basket()
mine.add("Tea", 1500, 2)
before = mine.lines
mine.add("Idli", 2500, 1)
print(mine)
print(len(before), len(mine))
print(mine.lines[0].subtotal)
```

Trace each row before running it.

| After | Lines in mine | Number of units | Total in paise | Lines in before |
| --- | ---: | ---: | ---: | ---: |
| Construction | 0 | 0 | 0 | Unassigned |
| Add tea | 1 | 2 | 3000 | Unassigned |
| Take snapshot | 1 | 2 | 3000 | 1 |
| Add idli | 2 | 3 | 5500 | 1 |

- **Class and instance.** Basket defines behavior. Each call to Basket() creates an instance and runs its initializer. In `mine.add(...)`, Python supplies mine as self. Try spelling the same call as `Basket.add(mine, "Tea", 1500, 2)` in a fresh run.
- **Dataclass.** Python generates the initializer and value comparison for Line. The initializer calls `__post_init__` after assigning the fields. Type hints alone do not check inputs. Exact integer checks here also reject True, which Python otherwise treats as an integer.
- **Encapsulation.** Constructing a valid line comes before appending. If validation fails, the list is unchanged. The underscore signals an internal attribute. It does not enforce access control.
- **Properties and special methods.** Read `mine.total` like an attribute. Python invokes `__len__` for len and `__str__` for print. Here length counts lines. A different method could count physical units.
- **Abstraction.** The caller needs to know how to add and inspect lines. It can ignore how the list is stored. Returning a tuple gives a snapshot of the sequence. Frozen lines contain only strings and integers here.

**Experiment** — Change the return value of the lines property to the internal list. Run demo.py again. Explain the new value of len(before), then restore the tuple. Would freezing a dataclass also freeze a list inside it?

#### 4. Assignment, shallow copy and deep copy

Copying an outer container can still leave its contents shared. Save as **copies.py**.

```python
from copy import deepcopy

original = [{"notes": ["warm"]}]
alias = original
shallow = original.copy()
deep = deepcopy(original)

shallow[0]["notes"].append("no sugar")
alias.append({"notes": []})
print(len(original), len(shallow), len(deep))
print(original[0]["notes"], deep[0]["notes"])
```

Draw the objects immediately before the two changes.

```text
original ─┬─► list A ─┐
alias ────┘           ├─► dictionary X ─► notes list 1
shallow ────► list B ─┘
deep ───────► list C ───► dictionary Y ─► notes list 2
```

Expect lengths 2, 1, 1. The original notes include “no sugar”. The deep copy still contains just “warm”. Change the deep copy next and prove the original stays unchanged. For the earlier Basket, a tuple of immutable values was sufficient. Copying every nested object would add unnecessary work there.

#### 5. Choose composition or inheritance

Kavi wants one receipt for a phone and one for a narrow paper roll. Should a basket become a subclass of a printer? Ask whether a basket can be used anywhere a printer is expected.

Save as **receipts.py**. Both formatters promise to accept a basket and return text.

```python
# uses from above: Basket
from abc import ABC, abstractmethod
# On your PC this file starts with: from basket import Basket

class Formatter(ABC):
    @abstractmethod
    def render(self, basket):
        pass

class Compact(Formatter):
    def render(self, basket):
        return f"Total {basket.total} paise"

class Detailed(Formatter):
    def render(self, basket):
        rows = [f"{line.name} x {line.quantity}" for line in basket.lines]
        return "\n".join(rows + [Compact().render(basket)])

class Counter:
    def __init__(self, formatter):
        self.formatter = formatter

    def receipt(self, basket):
        return self.formatter.render(basket)

if __name__ == "__main__":
    order = Basket()
    order.add("Tea", 1500, 2)
    for style in (Compact(), Detailed()):
        print(Counter(style).receipt(order))
```

**Inheritance** gives Compact and Detailed a shared contract. The abstract method prevents creating a subclass instance if it has not implemented render. **Composition** lets Counter hold a formatter. **Polymorphism** lets the same receipt call produce different layouts. Python can also accept an unrelated object with a compatible render method. A simple function is enough when you only need a single formatting operation.

**Design challenge** — Add a formatter that prints only the number of units. Keep Counter and Basket unchanged. What would you lose if Counter had to check every formatter's class by name?

#### 6. Measure before optimizing

A customer opens a basket once. A dashboard might read its total thousands of times. Would you store a cached total? Write down the extra work each update would require first.

Save as **measure.py**. It compares repeated calculations on baskets of different sizes. Construction happens outside the timed operation.

```python local
from timeit import repeat
# On your PC this file starts with: from basket import Basket

for size in (10, 1000):
    basket = Basket()
    for _ in range(size):
        basket.add("Tea", 1500, 1)
    assert basket.total == size * 1500
    times = repeat(lambda: basket.total, number=500, repeat=3)
    print(size, round(min(times) * 1000, 3), "ms for 500 reads")
```

The total visits each line, so doubling the number of lines roughly doubles the work for large baskets. Exact timings vary. Use `python -m cProfile -s cumulative measure.py` to find where the program spends time. A faster read is useful only if the saved time matters and every possible update keeps the cached number correct.

#### 7. Prove the behavior

Save as **test_basket.py**. Run `python -m unittest -v test_basket`. Each test starts with new objects. Predict which test would notice a shared class list before running the suite.

```python
import unittest
# On your PC this file starts with: from basket import Basket, Line
# On your PC this file starts with: from receipts import Counter, Compact, Detailed

class BasketTests(unittest.TestCase):
    def test_independent_lists(self):
        a, b = Basket(), Basket()
        a.add("Tea", 1500, 2)
        self.assertEqual(b.lines, ())

    def test_total_tracks_additions(self):
        a = Basket()
        self.assertEqual(a.total, 0)
        a.add("Tea", 1500, 2)
        self.assertEqual(a.total, 3000)
        a.add("Idli", 2500, 1)
        self.assertEqual((len(a), a.total), (2, 5500))

    def test_invalid_input_preserves_existing_lines(self):
        a = Basket()
        a.add("Tea", 1500, 1)
        for args in [(" ", 1, 1), ("Tea", -1, 1), ("Tea", 1, 0),
                     ("Tea", 1, True), ("Tea", 1, 1.5), ("Tea", "1", 1)]:
            with self.subTest(args=args):
                with self.assertRaises(ValueError):
                    a.add(*args)
                self.assertEqual(a.lines, (Line("Tea", 1500, 1),))

    def test_snapshot(self):
        a = Basket()
        a.add("Tea", 1500, 2)
        old = a.lines
        a.add("Water", 0, 1)
        self.assertEqual(old, (Line("Tea", 1500, 2),))
        self.assertEqual(a.total, 3000)

    def test_formatters(self):
        a = Basket()
        a.add("Tea", 1500, 2)
        self.assertEqual(Counter(Compact()).receipt(a), "Total 3000 paise")
        self.assertEqual(Counter(Detailed()).receipt(a), "Tea x 2\nTotal 3000 paise")
```

Expect five passing tests. Temporarily omit the quantity multiplier from subtotal. Which failures describe the same underlying defect? Restore the multiplier and run the suite again.

**Six exercises with less help each time**

1. **Predict.** Set `other = mine` before adding a line to mine. Will the two names report different totals? Verify with an identity check.
2. **Diagnose.** Write the mutable default version from section 1. Make a test fail with two empty baskets. Repair it and test what happens when both callers supply the same initial list.
3. **Extend.** Add a read-only units property. The demo must report three units but only two lines. Write the empty-basket test first.
4. **Protect.** Add a method that replaces the quantity at a given zero-based line index. Reject negative or missing indices. Prove a failed replacement preserves the old line, total and previous snapshots.
5. **Substitute.** Implement the units-only formatter from section 5. Run the same basket through all three formatters. Assert the basket is unchanged.
6. **Decide.** Compare computing a total on demand with updating one on each change. Design a sequence of additions, valid replacements and rejected replacements that would reveal an incorrect cache. Measure both reads and writes before recommending either approach.

#### 8. Blank-editor assessment · A rehearsal room

Close the examples. A school has two rehearsal rooms. Each has a fixed positive capacity and a list of confirmed student IDs. A student can join a room once. A full room must reject new entries. Registration in one room must leave the other room unchanged.

Start with a sketch of two rooms and three students. Write the operations a caller needs. Choose how to report rejection and document your choice. Build the solution from an empty file using the Python documentation for syntax.

- Demonstrate a successful registration, a duplicate, the final available place and a rejected extra student.
- Give a teacher a snapshot of the roster. Cancel a registration and prove the old snapshot still shows the original roster.
- Offer a public display of remaining places and a separate teacher report. Keep student IDs off the public display. Explain where a real web application would check the viewer's permissions.
- Change one requirement. A visiting group now needs several places together. Either register the entire group or keep the roster exactly as it was. Test both insufficient capacity and a duplicate inside the group.

**Pass when** you can run the tests from a clean start, explain who owns each mutable object and change the display without rewriting registration. Identify one class you considered and decided you did not need.

**Recall tomorrow** — Draw two variables pointing to one object and two objects pointing to one list. Explain why those are different bugs. Which behavior would you test before changing a class's internal storage?

**References**

- [Python tutorial on classes and instance variables](https://docs.python.org/3/tutorial/classes.html)
- [Dataclasses](https://docs.python.org/3/library/dataclasses.html), [copying objects](https://docs.python.org/3/library/copy.html) and [timing small code snippets](https://docs.python.org/3/library/timeit.html)

#### Go deeper: Practice ladder

Eight problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Ink Cartridge**

**→ Challenge: Bus Plate**

**→ Challenge: Tile Perimeters**

**→ Challenge: Borrow Limit**

**→ Challenge: Student Tickets**

**→ Challenge: Clock Addition**

**→ Challenge: Independent Lockers**

**→ Challenge: Volunteer Rotation**

---

**→ Challenge: Chapter 6 Knowledge Check — Classes & OOP**

## Chapter 7 — Type System

Concepts in this chapter: type hints, `Optional`, `Union` (`|`), `TypeVar`, `Generic`, `Protocol`, `TypedDict`, `Literal`, `Final`, `Self`

### Lab 7.1 — Gradual Typing

Type hints document intent and enable static checking (mypy/pyright):

```python
from typing import get_type_hints

def total(items: list[float]) -> float:
    return sum(items, 0.0)

print(total([2.0, 3.5]))                  # 5.5
print(get_type_hints(total)["items"])    # list[float]
print(get_type_hints(total)["return"])   # <class 'float'>
```

Type hints describe the contract of a function. Removing them leaves the sum unchanged, but a checker loses the information about which values belong in the list. Try removing the return annotation and printing the entire `get_type_hints(total)` dictionary instead.

A lookup can return a name or no result. In Python 3.10+, express both possibilities with `str | None`, equivalent to `Optional[str]`.

```python
def find(names: dict[int, str], key: int) -> str | None:
    return names.get(key)

print(find({1: "Kavi"}, 2))  # None
```

**Mini-Lab:** The starter already computes word lengths. Add the input and return annotations, then check that an empty string maps to zero.

**→ Challenge: Type Annotator**

### Lab 7.2 — Generics & Protocols

`TypeVar` for generic functions. `Protocol` for structural typing:

```python
from typing import TypeVar, Protocol

T = TypeVar('T')

def first(items: list[T]) -> T:
    return items[0]

class Drawable(Protocol):
    def render(self) -> str: ...

def display(art: Drawable) -> None:
    print(art.render())
```

**Mini-Lab:** Define a `Comparable` Protocol and write a generic `max_item` function.

**Local practice — Protocol Craft**

Test max_item on [4, 9, 2] and on objects that compare by score. The results should be 9 and the original highest-scoring object. Add a type check using mypy with a class that lacks the comparison method and confirm mypy flags it.

**→ Challenge: Anything With a Price**

### Lab 7.3 — TypedDict & Advanced Patterns

`TypedDict` for dict schemas. `Literal` for exact values. `Self` for return type:

```python
from dataclasses import dataclass
from typing import TypedDict, Literal, Self

class CanvasConfig(TypedDict):
    width: int
    height: int
    style: Literal["box", "line", "dots"]

@dataclass
class Canvas:
    border: str = "*"

    def with_border(self, char: str) -> Self:
        return type(self)(border=char)

config: CanvasConfig = {"width": 20, "height": 5, "style": "box"}
print(config["style"], Canvas().with_border("#"))
```

**Mini-Lab:** Define a TypedDict for a player profile with name, level, and skills list.

**Local practice — Typed Config**

Save a valid player profile and a second one with a string instead of an integer level in profiles.py. Run `python -m mypy profiles.py`. Only the second definition should produce an error. Fix the type and repeat.

**→ Challenge: The Shape of an Order**

### Lab 7.4 — Aliases, `Final`, `Annotated` and `overload`

Hints never change what a program does. They let your editor and mypy find mistakes before you run it.

```python
from typing import Annotated, Any, Final, overload

type Price = int
type Menu = dict[str, Price]

GST: Final = 0.05

def cheapest(menu: Menu) -> str | None:
    return min(menu, key=menu.__getitem__, default=None)

@overload
def double(value: int) -> int: ...
@overload
def double(value: str) -> str: ...
def double(value):
    return value * 2

Percent = Annotated[int, "between 0 and 100"]

def discount(total: int, percent: Percent) -> float:
    return total * (100 - percent) / 100

print(cheapest({"tea": 12, "bun": 20}), cheapest({}))
print(double(4), double("ab"), discount(200, 10), GST)
```

| Hint | Meaning |
|---|---|
| `type Menu = dict[str, int]` | a short name for a long type (Python 3.12) |
| `int \| None` | an int, or nothing. Check before you use it |
| `Final` | do not change this value |
| `Annotated[int, …]` | a type with extra information. FastAPI and Pydantic read it |
| `@overload` | the result type depends on the argument type |
| `Any` | switch checking off, so use it rarely |
| `object` | could be anything, so check before you use it |
| `Callable[[int], str]` | a function that takes an int and returns text |
| `Iterable[str]` | anything you can loop over. Better than `list` for arguments |

**Narrowing.** After a check, mypy knows more:

```python
def shout(text: str | None) -> str:
    if text is None:
        return "nothing"
    return text.upper()

print(shout("tea"), shout(None))
```

> [!mistake]
> - `def f(x: int = None)` is wrong. Write `x: int | None = None`.
> - Python does not check hints when it runs. `shout(5)` still crashes. For data from outside, use Pydantic.

> [!ivlothaan]
> Take wide types as arguments, give narrow types back, and always answer the `None` question.

**→ Challenge: Paise and Rupees**

---

### Animlab: Type Safe Engine

Build a fully typed configuration engine. Protocol for renderable objects, TypedDict for config schemas, TypeVar for generic collections, Literal for constrained values.

```python
from typing import Literal, Protocol, TypedDict

class Renderable(Protocol):
    def render(self) -> str: ...

class Config(TypedDict):
    style: Literal["minimal", "detailed", "full"]
    width: int
```

**→ Challenge: Type Safe Engine**

---

**→ Challenge: Chapter 7 Knowledge Check — Type Hints & Typing**

## Chapter 8 — Error Handling & Logging

Concepts in this chapter: `try`/`except`/`else`/`finally`, `raise`/`raise from`, custom exceptions, `ExceptionGroup`, `logging`, `contextvars`

### Lab 8.1 — Exceptions: Graceful Failure

Handle errors where they happen, let others propagate:

```python
for text in ["42", "unknown", "0"]:
    try:
        count = int(text)
    except ValueError:
        print("Enter a whole number")
    else:
        print("Recorded", count)
    finally:
        print("Finished this entry")
```

The `else` branch runs for both 42 and 0. The `finally` block runs for every entry. Try adding `None` to the list. Python raises a `TypeError`, which the `ValueError` handler lets through.

**Mini-Lab:** Catch `ZeroDivisionError` when dividing. Compare `0 / 2` with `2 / 0`. The first has a valid result of zero. Only the second should return `None`.

**→ Challenge: Safe Executor**

### Lab 8.2 — Custom Exceptions & Chaining

Domain-specific exceptions clarify intent:

```python
class CanvasError(Exception): ...
class InvalidDimension(CanvasError): ...
class RenderError(CanvasError): ...

def set_width(text):
    try:
        width = int(text)
    except ValueError as cause:
        # "from cause" keeps the original error attached, so the traceback shows both
        raise InvalidDimension(f"width must be a number, got {text!r}") from cause
    if width <= 0:
        raise InvalidDimension("width must be positive")
    return width

try:
    set_width("ten")
except CanvasError as e:          # catches every CanvasError subclass
    print(type(e).__name__, "-", e, "| caused by:", repr(e.__cause__))
```

**Mini-Lab:** Create an exception hierarchy for a data validation system: `ValidationError` → `TypeError`, `RangeError`, `FormatError`.

**Local practice — Exception Hierarchy**

Parse a quantity from text. For "abc", raise FormatError from the original ValueError. For "-1", raise RangeError. Verify that a single handler for ValidationError catches both and that the format error retains its cause.

**→ Challenge: Say What Went Wrong**

### Lab 8.2B — `with`: Always Clean Up

A `with` block promises: whatever happens inside, the end part runs. Files close, locks open, database work is finished.

```python
class Door:
    def __enter__(self):
        print("open")
        return "inside"

    def __exit__(self, kind, error, trace):
        print("close, error was:", kind and kind.__name__)
        return False

with Door() as place:
    print(place)

try:
    with Door():
        raise ValueError("fire")
except ValueError as error:
    print("outside we still see:", error)
```

`__exit__` returns `False`: the error goes on. `True` would swallow it. Do that only on purpose.

**The short way** is a generator with one `yield`:

```python
import time
from contextlib import contextmanager, suppress

@contextmanager
def timer(name):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(name, "took less than a second:", time.perf_counter() - start < 1)

with timer("sum"):
    sum(range(100_000))

with suppress(FileNotFoundError):
    open("missing.txt")
print("no crash")
```

**Many errors at once.** Async tasks (Chapter 13) can fail together. `except*` picks out the kinds you know:

```python
try:
    raise ExceptionGroup("orders", [ValueError("bad price"), KeyError("tea"), ValueError("bad qty")])
except* ValueError as group:
    print("values:", [str(e) for e in group.exceptions])
except* KeyError as group:
    print("keys:", len(group.exceptions))
```

**The family of errors.** `except Parent` also catches every child.

| Error | When |
|---|---|
| `ValueError` / `TypeError` | wrong value / wrong kind of thing |
| `KeyError`, `IndexError` (parent: `LookupError`) | not in the dict / list too short |
| `AttributeError` | the object has no such name. Often it is `None` |
| `NameError`, `UnboundLocalError` | the name does not exist (yet) |
| `ZeroDivisionError`, `OverflowError` (parent: `ArithmeticError`) | maths |
| `FileNotFoundError`, `PermissionError`, `FileExistsError` (parent: `OSError`) | files and network |
| `ImportError`, `ModuleNotFoundError` | wrong name or not installed |
| `IndentationError` (parent: `SyntaxError`) | spaces are wrong |
| `RecursionError` | a function calls itself for ever |
| `UnicodeDecodeError` (parent: `ValueError`) | wrong encoding |
| `NotImplementedError` | a method that a subclass must write |
| `KeyboardInterrupt`, `SystemExit` | not children of `Exception`, so you can still stop the program |

> [!mistake]
> - `except:` with nothing after it also catches `KeyboardInterrupt`. Write at least `except Exception:`.
> - Leaving out `try` / `finally` around `yield`. If the block fails, your clean-up never runs.
> - `return` inside `finally` hides the error.

> [!ivlothaan]
> `__enter__` prepares, `__exit__` cleans, `with` never forgets.

**→ Challenge: Undo on Error**

---

### Lab 8.3 — Logging & Correlation

Structured logging with correlation IDs for tracing:

```python
import logging
from contextvars import ContextVar

logging.basicConfig(level=logging.INFO, format="%(levelname)s [%(req_id)s] %(message)s", force=True)
request_id: ContextVar[str] = ContextVar("request_id", default="-")   # default avoids LookupError

logger = logging.getLogger(__name__)
request_id.set("req-42")          # set once per request, e.g. in middleware
logger.info("Processing canvas", extra={"req_id": request_id.get()})
```

**Mini-Lab:** Configure a logger with a custom formatter that includes timestamp, level, and message. Log 3 events.

**Local practice — Log Builder**

Send INFO, WARNING and ERROR messages to an in-memory stream. Check that each line includes the timestamp, level and message. Raise the handler threshold to WARNING and verify only the final two messages appear.

**→ Challenge: Log Lines You Can Follow**

### Animlab: Robust Pipeline

Build a data processing pipeline with error handling at every stage. Custom exceptions for different failure types, ExceptionGroup for batch processing, structured logging with correlation IDs, graceful fallbacks.

```python
def process_batch(items: list) -> list:
    results = []
    errors = []
    for item in items:
        try:
            results.append(process_one(item))
        except ValueError as e:
            errors.append(e)
    if errors:
        raise ExceptionGroup("Batch errors", errors)
    return results
```

**→ Challenge: Robust Pipeline**

### Lab 8.4 — Workshop: Did we sell out, or did the import fail?

> [!tip]
> This workshop was written for files on your PC. Examples run independently here. If an example needs earlier code, open **Choose earlier setup**, select the examples it needs and press **Run** or **Copy with setup**. Local imports are shown as comments. Blocks marked "Run on your PC" need Python installed locally.

**Goal** — Read a traceback, decide which function should handle a failure, and prove that cleanup and logging work on both paths. Finish by designing an independent file importer.

You need functions, lists, dictionaries and basic classes. Use a new folder. Run files with `python filename.py` or `py -3.12 filename.py` on Windows.

#### 1. Start with a decision

Kavi uploads three stock counts in menu order. The screen shows zero lunches. Was the last lunch sold, or did the import fail?

| File contents, one count per line | What the shop knows |
| --- | --- |
| 0, 0, 0 | The count succeeded. Nothing remains. |
| 4, blank, 2 | One count is missing. The total is unknown. |
| 4, seven, 2 | One count is unreadable. The total is unknown. |
| File missing | There is no new count. |

**Predict** — A programmer catches every error and returns zero. Which of these cases can the screen still distinguish? What decision might the cook make based on the wrong information?

Our rule for this lab is strict. Exactly three lines must contain valid nonnegative integers. Publish a complete count or keep the previous count and mark it as old. Never silently skip a row.

#### 2. Read a traceback from the bottom up

Save as **trace_demo.py**. This first program deliberately stops. Predict the last successful operation.

```python
def parse_count(text):
    return int(text)

def total(rows):
    counts = []
    for row in rows:
        counts.append(parse_count(row))
    return sum(counts)

print(total(["4", "seven", "2"]))
```

Run it. Find these clues in your own terminal. File paths and line numbers can differ.

```text
Traceback (most recent call last):
  ... in <module>
    print(total(["4", "seven", "2"]))
  ... in total
    counts.append(parse_count(row))
  ... in parse_count
    return int(text)
ValueError: invalid literal for int() with base 10: 'seven'
```

1. Read the final line for the exception type and immediate complaint.
2. Move up to the failing expression. Conversion failed inside int.
3. Follow callers upward. The second append never finished. The list contains only 4. The outer print never received a result.
4. Shrink the example to `int("seven")`. Replace the input with `"7"` and rerun the complete program. Expect 13.

**Check your model** — Replace the middle value with `"-7"`. Conversion now succeeds. Why does the result still violate the shop's rule? A parser can accept a value that the business must reject.

#### 3. Choose where to handle the failure

```text
refresh()       knows the old display and can ask for a correction
    ↓ calls                                      ↑ handles CountError
read_total()    owns the file and knows the row number
    ↓ calls                                      ↑ closes file on exit
parse_count()   knows what a valid count means    ↑ raises CountError
    ↓ calls                                      ↑ raises ValueError
int()           understands Python integers
```

| Situation | Decision | Example |
| --- | --- | --- |
| You know how to recover | Catch the specific error | Ask for a missing file and retain the old count |
| A low-level error needs meaning | Raise a domain exception from the cause | Report the bad row while preserving the conversion error |
| A caller needs the same failure | Use bare raise inside the handler | Add a safe diagnostic and propagate the original error |
| A resource must be released | Use with or finally | Close the file and stop the timer |
| You do not know how to recover | Let the exception propagate | Stop this operation on an unexpected programming error |

Keep the try block small. An except clause handles matching failures anywhere inside that block, including calls you did not intend to cover. An else block runs only if the try block completes normally. A finally block runs as control leaves, even during exception propagation. Returning from finally can suppress an exception or override a previous return.

#### 4. Translate an error without losing its cause

Save as **stock.py**. You will append a second block to this file in section 5.

```python
from contextlib import contextmanager
import logging
from time import perf_counter
from uuid import uuid4

log = logging.getLogger("stock")

class CountError(ValueError):
    def __init__(self, row, reason):
        self.row = row
        self.reason = reason
        super().__init__(f"Row {row}: {reason}")

def parse_count(text, row):
    if not text.strip():
        raise CountError(row, "missing count")
    try:
        count = int(text)
    except ValueError as exc:
        raise CountError(row, "expected an integer") from exc
    if count < 0:
        raise CountError(row, "negative count")
    return count

def read_total(path):
    with open(path, encoding="utf-8") as stream:
        counts = []
        for row, text in enumerate(stream, start=1):
            if row > 3:
                raise CountError(row, "extra row")
            counts.append(parse_count(text, row))
        if len(counts) < 3:
            raise CountError(len(counts) + 1, "missing row")
        return sum(counts)
```

This lab accepts Python's integer text syntax, including whitespace and a leading plus. A stricter digits-only file format would require its own rule. An empty line is different from a missing line at the end.

Run this small probe as **cause.py** next to stock.py.

```python
# uses from above: CountError, parse_count
# On your PC this file starts with: from stock import CountError, parse_count

try:
    parse_count("seven", 2)
except CountError as problem:
    print(problem)
    print(type(problem.__cause__).__name__)
else:
    print("Count accepted")
```

Expect `Row 2: expected an integer` and `ValueError`. The phrase `from exc` records the cause. Change the input to `"-1"` and predict the second line. There was no conversion failure, so the cause is None. Now try `"0"`. Which branch runs?

#### 5. Measure the operation and leave useful evidence

Append this block to **stock.py**. A context manager prepares something on entry and finishes it on exit. With this generator-based manager, the body of the with statement runs at yield. If the body raises, control returns to the generator at yield and the finally block still runs.

```python
# uses from above: CountError, log, read_total
from contextlib import contextmanager
from time import perf_counter
from uuid import uuid4

@contextmanager
def timed(run_id):
    start = perf_counter()
    try:
        yield
    finally:
        elapsed_ms = (perf_counter() - start) * 1000
        log.info("run=%s finished elapsed_ms=%.2f", run_id, elapsed_ms)

def refresh(path, previous):
    run_id = uuid4().hex
    with timed(run_id):
        try:
            fresh = read_total(path)
        except CountError as exc:
            log.warning("run=%s rejected row=%d", run_id, exc.row)
            return previous, f"Old count. Fix row {exc.row}."
        except FileNotFoundError:
            log.warning("run=%s missing_file", run_id)
            return previous, "Old count. Select a file."
        except UnicodeDecodeError:
            log.warning("run=%s bad_encoding", run_id)
            return previous, "Old count. Use UTF-8."
        else:
            log.info("run=%s accepted", run_id)
            return fresh, "Current count."
```

Save as **demo.py**. The temporary directory disappears automatically when the example finishes.

```python
# uses from above: refresh
import logging
from pathlib import Path
from tempfile import TemporaryDirectory
# On your PC this file starts with: from stock import refresh

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
with TemporaryDirectory() as folder:
    file = Path(folder) / "counts.txt"
    displayed = 9
    for text in ("4\n1\n2\n", "4\nseven\n2\n", "0\n0\n0\n"):
        file.write_text(text, encoding="utf-8")
        displayed, message = refresh(file, displayed)
        print(displayed, message)
```

Predict the three displayed counts. Check them separately from the logs because the terminal can interleave standard output and standard error.

| Attempt | Display | Reason |
| --- | --- | --- |
| Valid file | 7, current | All three counts passed |
| Invalid row 2 | 7, old | No partial total replaced the last good one |
| Valid zeros | 0, current | Zero is a real result |

**Read the logs.** Each import gets a fresh run ID. Match its outcome to its timing line. “Finished” means the timer stopped. Only “accepted” confirms a successful import. The example assumes a previous count exists. For a first import with no saved count, show an explicit unavailable state.

**What belongs in a log?**

- Use DEBUG for diagnostic detail, INFO for normal events, WARNING for recoverable problems and ERROR when an operation fails and needs attention.
- Use an internally generated correlation ID to group events. Keep passwords, session tokens, personal details and raw file contents out of logs.
- The original ValueError can include the input text. Logging a full exception chain can expose that value even when the outer message looks safe. Preserve causes for controlled debugging and choose explicitly which fields to record.
- An unexpected error such as PermissionError still propagates. The timer runs, but this lab has no global error handler. A deployed application needs a boundary that reports failure safely and records suitable diagnostics.

**Debugging task** — A teammate changes the final return to `return fresh or previous, "Current count."`. Predict what happens on the third attempt. Explain why a truthiness check is the wrong way to detect missing data here.

#### 6. Prove the failure paths

Save as **test_stock.py**. Run `python -m unittest -v test_stock`. All dependencies are in the Python standard library.

```python
import io
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
# On your PC this file starts with: from stock import CountError, parse_count, read_total, refresh

class StockTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path = Path(folder.name) / "counts.txt"

    def test_success_and_zero(self):
        for text, expected in [("4\n1\n2", 7), ("0\n0\n0", 0)]:
            self.path.write_text(text, encoding="utf-8")
            self.assertEqual(refresh(self.path, 9), (expected, "Current count."))

    def test_bad_rows_keep_previous(self):
        for text, row in [("4\n\n2", 2), ("4\n-1\n2", 2),
                          ("4\n1", 3), ("4\n1\n2\n3", 4), ("", 1)]:
            with self.subTest(text=text), self.assertLogs("stock", level="WARNING"):
                self.path.write_text(text, encoding="utf-8")
                self.assertEqual(refresh(self.path, 7), (7, f"Old count. Fix row {row}."))

    def test_original_cause(self):
        with self.assertRaises(CountError) as caught:
            parse_count("seven", 2)
        self.assertIs(type(caught.exception.__cause__), ValueError)

    def test_missing_and_wrong_encoding(self):
        with self.assertLogs("stock", level="WARNING"):
            self.assertEqual(refresh(self.path, 7), (7, "Old count. Select a file."))
            self.path.write_bytes(b"\xff")
            self.assertEqual(refresh(self.path, 7), (7, "Old count. Use UTF-8."))

    def test_close_on_failure(self):
        stream = io.StringIO("4\nbad\n2")
        with patch("stock.open", return_value=stream):
            with self.assertRaises(CountError):
                read_total(self.path)
        self.assertTrue(stream.closed)

    def test_safe_correlated_logs(self):
        marker = "PRIVATE_SAMPLE_42"
        self.path.write_text(f"4\n{marker}\n2", encoding="utf-8")
        with self.assertLogs("stock", level="INFO") as logs:
            result = refresh(self.path, 7)
        self.assertEqual(result, (7, "Old count. Fix row 2."))
        self.assertNotIn(marker, "\n".join(logs.output))
        events = [r.getMessage() for r in logs.records]
        self.assertEqual(len(events), 2)
        self.assertIn("rejected row=2", events[0])
        self.assertIn("finished elapsed_ms=", events[1])
        self.assertEqual(events[0].split()[0], events[1].split()[0])

    def test_unexpected_failure_reaches_caller(self):
        with patch("stock.read_total", side_effect=PermissionError):
            with self.assertLogs("stock", level="INFO") as logs:
                with self.assertRaises(PermissionError):
                    refresh(self.path, 7)
        self.assertIn("finished elapsed_ms=", logs.output[-1])
```

Expect seven passing tests. The two patch examples temporarily substitute a file-like object or a failing function. They let you inspect a closed stream and reproduce a permission failure without changing machine permissions.

**Test the tests.** Make the truthiness change from section 5, run the suite and restore the correct return. Next, remove `from exc` from the conversion handler. Which test detects the difference between an explicit cause and the implicit exception context? Restore it before continuing.

#### 7. Three independent exercises

1. **Diagnose a partial import.** A function appends each accepted count to a permanent list as it reads. The third row fails. Show why closing the file cannot undo the first two appends. Redesign the function so rejected imports leave the list unchanged. Test failure on the first and last rows.
2. **Choose the recovery boundary.** Support a first run with no previous count. Make unavailable, old zero and current zero distinguishable. Choose a return type, explain the choice and write tests before changing refresh.
3. **Build a reusable context manager.** Write a timer that accepts a clock function. Supply a fake clock returning 10.0 on entry and 10.25 on exit. Verify a duration of 250 milliseconds without sleeping. Raise an exception inside the block and prove the caller receives the same exception object.

#### 8. Blank-editor assessment · A school race scoreboard

A sports teacher imports finish times as whole milliseconds, one per runner. The expected number of runners varies by event. A valid zero means the clock recorded a result that needs review. A missing time means the scoreboard cannot be published.

Close the example. Write down the permitted inputs and state transitions, then build your own importer. Use fictional data and the Python documentation for syntax.

- Keep the previous published scoreboard if any row is missing, malformed or negative. Flag a valid zero for review.
- Show the teacher where to correct the file. Preserve the underlying cause when a conversion fails.
- Record a run ID and duration without exposing runner data. Demonstrate cleanup after both success and failure.
- Test an empty file, an extra row, the wrong encoding, a valid zero and an unexpected failure. Demonstrate that a failed import cannot change a previously returned scoreboard.
- Change the requirement so a withdrawn runner is represented by the exact word WITHDRAWN. Decide whether it counts toward the expected row count and explain your choice.

**Pass when** you can trace a failure from the conversion to the teacher's screen, justify each handler and demonstrate the state before and after rejection.

**Recall tomorrow** — Explain the difference between reporting zero, retaining an old zero and having no result. Which of closing a resource, rolling back a change and logging an event guarantees the other two?

**References**

- [Python errors and exceptions](https://docs.python.org/3.12/tutorial/errors.html)
- [Python context managers](https://docs.python.org/3.12/library/contextlib.html) and [logging guide](https://docs.python.org/3.12/howto/logging.html)
- [OWASP logging guidance](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

**→ Challenge: Zero or Unknown**

---

### Lab 8.5 — Debugging Like a Professional

Debugging is a method, not luck: **reproduce**, **shrink**, **look inside**, **fix**, **add a test**.

| Step | Do |
|---|---|
| Reproduce | find the smallest input that fails every time |
| Read the error | last line first, then up the traceback (Lab 8.4) |
| Look inside | print or log the values, or pause with a debugger |
| Form one guess | "the discount is applied twice" |
| Fix and prove | change one thing, run the failing case, then add a test |

**Print with labels.** `f"{x=}"` prints the name and the value together.

```python
def bill(prices, discount):
    total = sum(prices)
    print(f"{total=} {discount=}")
    return total - total * discount // 100

print(bill([120, 80], 10))
```

**`assert` states what must be true.** It fails loudly at the first wrong step instead of three functions later.

```python
def split_bill(total, people):
    assert people > 0, f"people must be positive, got {people}"
    share = total // people
    assert share * people <= total
    return share

print(split_bill(500, 3))
try:
    split_bill(500, 0)
except AssertionError as e:
    print("caught:", e)
```

Use `assert` for "this can never happen" checks while developing. Use `if ...: raise ValueError(...)` for bad user input, because `python -O` switches asserts off.

**A real debugger.** Put `breakpoint()` on a line and run the file on your PC. Python stops there and lets you type commands. VS Code and PyCharm do the same with a red dot next to the line.

```python local
def apply_coupon(total, code):
    breakpoint()            # execution pauses here
    if code == "KAVI10":
        total -= total // 10
    return total

apply_coupon(500, "kavi10")
```

| pdb command | Does |
|---|---|
| `p total` | print a value |
| `n` | run the next line |
| `s` | step into a function call |
| `c` | continue to the next breakpoint |
| `l` | show the code around you |
| `q` | quit |

Here `p code` shows `'kavi10'` in small letters, which is why the coupon never applies.

**Logging instead of prints** in code that runs on a server (Lab 8.3): log levels can be switched on and off without deleting lines.

> [!mistake]
> - Changing several things at once. When it works you do not know which change fixed it.
> - Leaving debug prints and `breakpoint()` in committed code. A linter such as ruff can flag them.
> - "Fixing" the symptom (catching the error and returning 0) instead of the cause.
> - Not writing a test for the bug, so it comes back later.

> [!ivlothaan]
> Reproduce, shrink, look inside, change one thing, add a test. `f"{x=}"`, `assert` and `breakpoint()` are the tools.

> [!try]
> In `bill`, the discount is a percentage. Call `bill([99], 50)`. Use `f"{...=}"` prints to explain why the result is 50 and not 49.5.

#### Go deeper: Practice ladder

Eight problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Broken Meter Lines**

**→ Challenge: Missing Labels**

**→ Challenge: Share Errors**

**→ Challenge: Message Threshold**

**→ Challenge: Invalid Row Numbers**

**→ Challenge: Probe Attempts**

**→ Challenge: Transfer Rollback**

**→ Challenge: Log Bursts**

---

**→ Challenge: Chapter 8 Knowledge Check — Error Handling & Exceptions**

## Chapter 9 — I/O, Files & CLI

Concepts in this chapter: `open()`, `with`, `pathlib`, `csv`, `json`, `re`, `tempfile`, `argparse`

### Lab 9.1 — Paths & File I/O with pathlib

`pathlib` is the modern Python way to handle files:

```python
from pathlib import Path

data_dir = Path("data")
data_dir.mkdir(exist_ok=True)
file = data_dir / "notes.txt"
file.write_text("Hello from Python Lab")
content = file.read_text()
```

**Mini-Lab:** Write a function that takes a directory path, lists all `.txt` files, and returns their sizes.

**→ Challenge: File Explorer**

### Lab 9.1B — The `os` Module and Folders

`pathlib` (Lab 9.1) is the modern way to work with paths. You will still read a lot of code that uses the older `os` and `os.path` functions, and `shutil` copies or deletes whole folders. The browser keeps a small pretend disk, so these examples run here.

```python
import os, tempfile

base = tempfile.mkdtemp()
os.makedirs(os.path.join(base, "orders", "2026"), exist_ok=True)
for name in ["a.csv", "b.csv", "notes.txt"]:
    with open(os.path.join(base, "orders", name), "w") as f:
        f.write("x")
print(sorted(os.listdir(os.path.join(base, "orders"))))
print(os.path.exists(os.path.join(base, "orders", "a.csv")))
print(os.path.splitext("report.final.csv"))
```

**Walk every folder.** `os.walk` visits a folder and everything below it. Each step gives the folder path, its sub-folders and its files.

```python
# uses from above: base
import os

for folder, subfolders, files in os.walk(base):
    depth = folder[len(base):].count(os.sep)
    print("  " * depth + (os.path.basename(folder) or "base"), sorted(files))
```

**Rename, copy and delete.**

```python
# uses from above: base
import os
import shutil

orders = os.path.join(base, "orders")
os.rename(os.path.join(orders, "notes.txt"), os.path.join(orders, "readme.txt"))
shutil.copytree(orders, os.path.join(base, "backup"))
os.remove(os.path.join(orders, "a.csv"))
print(sorted(os.listdir(orders)))
print(sorted(os.listdir(os.path.join(base, "backup"))))
shutil.rmtree(base)
print(os.path.exists(base))
```

**Environment variables and the current folder.**

```python
import os

print(os.getcwd())
print(os.environ.get("SHOP_MODE", "development"))
```

| `os` / `shutil` | `pathlib` equivalent |
|---|---|
| `os.path.join(a, b)` | `Path(a) / b` |
| `os.path.exists(p)` | `Path(p).exists()` |
| `os.listdir(d)` | `Path(d).iterdir()` |
| `os.makedirs(d, exist_ok=True)` | `Path(d).mkdir(parents=True, exist_ok=True)` |
| `os.walk(d)` | `Path(d).rglob("*")` (or `Path.walk()` in 3.12) |
| `os.remove(p)` | `Path(p).unlink()` |
| `shutil.rmtree(d)` | no direct equivalent: use `shutil` |

> [!mistake]
> - `"orders" + "/" + name` breaks on Windows paths. Use `os.path.join` or `Path`.
> - `os.mkdir` fails if the parent folder is missing. `os.makedirs(..., exist_ok=True)` creates every level.
> - `shutil.rmtree` deletes without asking and skips the recycle bin. Print the path first.
> - `os.listdir` order is not guaranteed. Sort it when order matters.

> [!ivlothaan]
> `os.path` joins and checks paths, `os.walk` visits folders, `shutil` copies and deletes trees. New code: prefer `pathlib`.

> [!try]
> Write a loop with `os.walk` that prints the total number of `.csv` files under `base` before you delete it.

**→ Challenge: Folder Report**

---

### Lab 9.2 — CSV, JSON & Regex

Read/write structured data:

```python
import csv, json

# make a small sample file first (in a real project this file already exists)
with open("data.csv", "w") as f:
    f.write("title,views\nSunset,120\nRiver,45\n")

with open("data.csv") as f:
    rows = list(csv.DictReader(f))

with open("data.json", "w") as f:
    json.dump(rows, f, indent=2)

print(rows)
print(open("data.json").read())
```

Regex for pattern matching:

```python
import re
log_line = "2026-12-21 10:02:11 error: TIMEOUT while rendering canvas 7"
match = re.search(r"error: (\w+)", log_line)
if match:
    code = match.group(1)
    print("error code:", code)
```

**Mini-Lab:** Read a CSV of scores, compute averages, write results as JSON.

**→ Challenge: Data Converter**

### Lab 9.3 — CLI with argparse

Build command-line tools:

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("input", help="Input file")
parser.add_argument("--format", choices=["json", "csv"], default="json")
# On your PC you run:  python convert.py data.csv --format csv
# and parse_args() reads those words. Here we pass them in by hand:
args = parser.parse_args(["data.csv", "--format", "csv"])
print(args.input, args.format)
```

**Mini-Lab:** Build a CLI tool that takes a file path and optional `--uppercase` flag, reads the file, and prints its content (optionally uppercased).

**Local practice — CLI Builder**

Save a file containing "Tea" and run your script with and without `--uppercase`. Expect "TEA" and "Tea" respectively. A missing path should give a helpful error and a nonzero exit code.

**→ Challenge: A Command for Kavi**

### Lab 9.4 — Modules, Packages and the Standard Library

A **module** is one `.py` file. A **package** is a folder of modules. `import` loads it once and keeps it ready.

| You write | You get |
|---|---|
| `import math` | use `math.sqrt(16)` |
| `from math import sqrt` | use `sqrt(16)` directly |
| `import statistics as st` | a short name: `st.mean(...)` |
| `from math import *` | everything: avoid, names clash |

```python
import math
from statistics import mean, median
import random as rnd

print(math.ceil(4.2), math.floor(4.8), math.sqrt(81), math.pi)
print(mean([120, 45, 300]), median([120, 45, 300]))
rnd.seed(7)
print(rnd.randint(1, 6), rnd.choice(["tea", "vada", "bun"]))
```

`random.seed(7)` makes the "random" numbers repeat, which is how tests stay predictable.

**Dates and times** come from `datetime`:

```python
from datetime import date, datetime, timedelta

opened = date(2026, 12, 1)
print(opened + timedelta(days=30))
print((date(2026, 12, 25) - opened).days)
print(datetime(2026, 12, 21, 15, 3).strftime("%d %b %Y, %I:%M %p"))
```

**Your own module.** On your PC, save this as `shop_tools.py`:

```python local
TAX = 5

def with_tax(price):
    return price + price * TAX // 100

if __name__ == "__main__":
    print("Testing:", with_tax(200))
```

Then in `main.py` in the same folder:

```python local
import shop_tools
print(shop_tools.with_tax(100))
```

`__name__` is `"__main__"` only when you run the file directly. When another file imports it, the test line does not run. Python finds modules in the folders listed in `sys.path`:

```python
import sys
print(__name__)
print(type(sys.path), len(sys.path) > 0)
```

**Packages.** A folder with `__init__.py` is a package: `shop/__init__.py`, `shop/billing.py`, then `from shop.billing import with_tax`.

**Installing other people's packages.** `pip` downloads packages from PyPI. Install them inside a **virtual environment** so each project has its own versions.

```powershell
python -m venv .venv
.venv\Scripts\activate
python -m pip install requests
python -m pip freeze > requirements.txt
```

On macOS and Linux, activate with `source .venv/bin/activate`. Chapter 20 goes deeper into packaging.

| Standard module | Use it for |
|---|---|
| `math`, `statistics` | maths and averages |
| `random` | dice, shuffles, sample data |
| `datetime` | dates, times, durations |
| `os`, `pathlib`, `shutil` | files and folders |
| `json`, `csv` | data files |
| `re` | text patterns |
| `collections`, `itertools`, `functools` | containers and helpers |
| `time`, `timeit` | waiting and measuring |
| `logging` | messages from running programs |

> [!mistake]
> - Naming your file `random.py` or `math.py` hides the real module. `import random` then imports your file.
> - `from module import *` brings in unknown names that can overwrite yours.
> - Circular imports: `a.py` imports `b.py` and `b.py` imports `a.py`. Move the shared code into a third module.
> - `pip install` without a virtual environment mixes versions between projects.

> [!ivlothaan]
> One file is a module, a folder is a package, `import` loads it, `if __name__ == "__main__":` keeps test code out of imports, and `pip` inside a venv brings in the rest.

> [!try]
> Use `statistics.mode` and `math.ceil` to print the most common bill and the average bill rounded up from `[120, 45, 120, 300]`.

**→ Challenge: Shop Stats**

---

### Lab 9.4B — Which Module Do I Need?

Before you write it or install it, look here. All of these come with Python.

| I need | Module | Try |
|---|---|---|
| dates and times | `datetime`, `zoneinfo`, `calendar` | `datetime.now(ZoneInfo("Asia/Kolkata"))` |
| exact money | `decimal` | `Decimal("0.10")` |
| files and folders | `pathlib`, `shutil`, `glob`, `tempfile` | `Path(".").rglob("*.py")` |
| zip files | `zipfile`, `gzip` | Lab 9.5 |
| fast queues and counts | `collections`, `heapq` | `Counter(words).most_common(3)` |
| loops without loops | `itertools`, `operator` | `sorted(rows, key=itemgetter("price"))` |
| secure tokens | `secrets` | `secrets.token_urlsafe(32)` |
| fingerprints of data | `hashlib`, `hmac` | `hashlib.sha256(data).hexdigest()` |
| data as safe text | `base64`, `json` | `base64.b64encode(data)` |
| run another program | `subprocess` | `subprocess.run(["git", "status"])` |
| wrap and compare text | `textwrap`, `difflib` | below |
| find a mistake | `breakpoint()`, `traceback`, `pprint` | Lab 8.5 |
| measure time | `time.perf_counter`, `timeit` | Lab 6.5 |
| send an email | `smtplib`, `email` | needs a mail server |
| look at code | `inspect`, `ast` | `inspect.signature(func)` |

```python
import base64, calendar, difflib, textwrap
from datetime import datetime, timedelta, timezone
from operator import itemgetter
from pprint import pprint

menu = ["tea", "coffee", "vada"]
print(difflib.get_close_matches("cofee", menu))
print(textwrap.shorten("Kavi serves the best tea in the whole street", 30, placeholder="..."))
print(base64.b64encode(b"tea:12").decode())
print(calendar.monthrange(2024, 2)[1], "days")
rows = [{"name": "bun", "price": 20}, {"name": "tea", "price": 12}]
print(sorted(rows, key=itemgetter("price"))[0])
pprint({"menu": rows, "open": True}, width=40)

india = timezone(timedelta(hours=5, minutes=30))
noon = datetime(2026, 1, 1, 12, 0, tzinfo=india)
print(noon.astimezone(timezone.utc))
print((noon + timedelta(days=30)).strftime("%d %b %Y"))
```

> [!mistake]
> - `base64` is **not** encryption. Everybody can decode it.
> - `random` is for games. For passwords and tokens use `secrets`.
> - A time without a time zone is a bug that waits. Save UTC, show local time. `ZoneInfo` also knows summer time. On Windows it needs `pip install tzdata`.
> - Do not call your own file `random.py` or `email.py`. Python would import yours.

> [!ivlothaan]
> First the standard library, then a well-known package, then your own code.

**→ Challenge: Take It From the Shelf**

---

### Lab 9.5 — Automation Toolkit

Office automation is one of the most common Python jobs: zip reports, give files unique names, read settings, run other programs. All of these are in the standard library.

**Zip files.** `zipfile` writes and reads `.zip` archives. Here it works in memory with `io.BytesIO`; on your PC pass a file name instead.

```python
import io, zipfile

buf = io.BytesIO()
with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as z:
    z.writestr("reports/monday.csv", "item,cups\ntea,120\n")
    z.writestr("reports/tuesday.csv", "item,cups\ntea,135\n")
print("zip size:", len(buf.getvalue()), "bytes")

with zipfile.ZipFile(io.BytesIO(buf.getvalue())) as z:
    for info in z.infolist():
        print(info.filename, info.file_size)
    print(z.read("reports/monday.csv").decode())
```

**Unique IDs.** `uuid4()` gives an ID that will not repeat, good for order numbers and file names.

```python
import uuid

order_id = uuid.uuid4()
print(len(str(order_id)), str(order_id).count("-"))
print(f"receipt-{order_id.hex[:8]}.pdf".startswith("receipt-"))
```

**Saving Python objects: JSON or pickle?**

```python
import json, pickle

menu = {"tea": 12, "vada": 10, "special": ["masala tea", "ginger tea"]}
text = json.dumps(menu)
blob = pickle.dumps(menu)
print(text)
print(type(blob), json.loads(text) == pickle.loads(blob) == menu)
```

| | JSON | pickle |
|---|---|---|
| Readable by people and other languages | yes | no, Python only |
| Stores any Python object | no: dicts, lists, strings, numbers, booleans, None | almost anything |
| Safe to load from strangers | yes | **no**: loading a pickle can run code |

Use JSON for data you share or store. Use pickle only for your own temporary files.

**Settings files.** `tomllib` (standard library since 3.11) reads TOML, the format of `pyproject.toml`. PyYAML reads YAML files used by Docker Compose and GitHub Actions.

```python
import tomllib

config = tomllib.loads("""
[shop]
name = "Kavi Tea"
open = 7
close = 22

[tax]
rate = 5
""")
print(config["shop"]["name"], config["tax"]["rate"])
print(config["shop"]["close"] - config["shop"]["open"], "hours open")
```

**Dates with time zones.** A time without a zone is ambiguous once servers and users are in different countries. Store times in UTC and convert for display.

```python
from datetime import datetime, timezone, timedelta

ist = timezone(timedelta(hours=5, minutes=30), "IST")
order_time = datetime(2026, 12, 21, 12, 32, tzinfo=timezone.utc)
print(order_time.isoformat())
print(order_time.astimezone(ist).strftime("%d %b %Y %I:%M %p %Z"))
```

On your PC, `from zoneinfo import ZoneInfo` and `ZoneInfo("Asia/Kolkata")` gives every real time zone, including summer-time rules.

**Running other programs.** `subprocess.run` starts another program and waits for it. Pass the command as a list, never as one string built from user input.

```python local
import subprocess

result = subprocess.run(["git", "status", "--short"], capture_output=True, text=True, check=True)
print(result.stdout)
```

`check=True` raises an error if the program fails. `shell=True` with text from users is a command-injection hole.

| Task | Module |
|---|---|
| Zip or unzip reports | `zipfile`, `shutil.make_archive` |
| Unique names and IDs | `uuid` |
| Save data | `json` (share), `pickle` (private), `sqlite3` (query) |
| Read settings | `tomllib`, `configparser` (INI), PyYAML |
| Times across countries | `datetime` with `timezone`, `zoneinfo` |
| Run other programs | `subprocess.run([...])` |
| Run every day at 9 | the operating system: cron or Task Scheduler |

> [!mistake]
> - `pickle.load` on a file someone sent you. Treat it like running their program.
> - Comparing a time with a zone and one without raises `TypeError`. Pick UTC everywhere inside the program.
> - `subprocess.run("rm " + name, shell=True)`: a file named `x; rm -rf ~` destroys your home folder.

> [!ivlothaan]
> zipfile for archives, uuid for IDs, JSON to share, tomllib for settings, UTC for times, subprocess with a list for other programs.

> [!try]
> Add a third CSV to the zip and print the total size of all files inside it.

**→ Challenge: Zip Packer**

---

### Lab 9.6 — Reading Web Pages with BeautifulSoup

Many jobs need data that lives only on a web page: prices, timetables, results. **Web scraping** means downloading the HTML and picking out the parts you need. `requests` downloads, **BeautifulSoup** finds things inside the HTML.

```python
from bs4 import BeautifulSoup

html = """
<div class="menu">
  <div class="item"><h3>Masala Tea</h3><span class="price">₹15</span></div>
  <div class="item"><h3>Filter Coffee</h3><span class="price">₹20</span></div>
  <div class="item sold-out"><h3>Vada</h3><span class="price">₹12</span></div>
  <a href="/order?item=tea">Order tea</a>
</div>
"""
soup = BeautifulSoup(html, "html.parser")
print(soup.h3.text)
for item in soup.select("div.item"):
    name = item.h3.get_text(strip=True)
    price = int(item.select_one(".price").text.replace("₹", ""))
    print(name, price, "sold out" if "sold-out" in item["class"] else "")
print(soup.find("a")["href"])
```

| Find | BeautifulSoup |
|---|---|
| First tag | `soup.h3`, `soup.find("h3")` |
| All tags | `soup.find_all("h3")` |
| CSS selector | `soup.select("div.item .price")`, `select_one(...)` |
| Text inside | `tag.get_text(strip=True)` |
| Attribute | `tag["href"]`, `tag.get("href")` |

**Downloading** the page happens on your PC:

```python local
import requests
from bs4 import BeautifulSoup

resp = requests.get("https://example.com", timeout=10, headers={"User-Agent": "kavi-shop-bot/1.0"})
resp.raise_for_status()
soup = BeautifulSoup(resp.text, "html.parser")
print(soup.title.get_text())
```

**Scrape politely and legally.**

| Rule | Why |
|---|---|
| Check for an official API or data download first | cleaner, stable, allowed |
| Read the site's terms and `robots.txt` | some sites forbid scraping |
| Add `timeout=` and wait between requests (`time.sleep(1)`) | do not overload someone's server |
| Do not collect personal data | privacy law applies to scraped data too |
| Expect the HTML to change | check that every value you need was found |

> [!mistake]
> - `soup.select_one(".price").text` crashes with `AttributeError` when the element is missing. Check for `None`.
> - Pages that build their content with JavaScript show nothing in `requests`. Look for the JSON API the page calls (browser DevTools, Network tab).
> - Parsing prices as text: strip currency signs and commas before converting.

> [!ivlothaan]
> requests gets the HTML, BeautifulSoup finds the tags, `get_text` and `["attr"]` read them. Ask for permission, go slowly, check for missing values.

> [!try]
> Print only the items that are not sold out, sorted by price.

**→ Challenge: Price Scraper**

#### Go deeper: Practice ladder

Eight problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Archive Stems**

**→ Challenge: Reading Lines**

**→ Challenge: Notebook Bytes**

**→ Challenge: CSV Name Column**

**→ Challenge: Manifest Patch**

**→ Challenge: Folder Quotas**

**→ Challenge: Last Valid Record**

**→ Challenge: Command Tail**

---

### Animlab: Directory Analyzer

Walk a directory tree with `Path.rglob('*')`. Count files and bytes by extension, then return a dictionary with overall totals and alphabetically sorted categories. If the root contains a file named `report.json`, include its parsed contents under `report_data`.

```python
def analyze_directory(root_dir: str) -> dict:
    """Summarize the files in root_dir and its subdirectories."""
```

**→ Challenge: Directory Analyzer**

---

**→ Challenge: Chapter 9 Knowledge Check — File I/O & Pathlib**

---

### Capstone — Library Due-Date Tracker

Build a register that a librarian can save, reopen and query for overdue books on a given day.

| Rule | What to implement |
|---|---|
| Loans | Use Member, Book and Loan classes. Allow one active loan per book for 14 calendar days. |
| Fees | Charge 50 paise per day after the due date. Keep settled fees separate from active loans. |
| Persistence | On reload, save to JSON and reconstruct the register before processing the next event. |
| Report | Return paid fees and active overdue rows in book ID order. |

**→ Challenge: Library Due-Date Tracker**

---

### Lab 9.9 — Validate a messy CSV before analysis

An ID is a label. Keep leading zeros. The source may contain a comma inside a quoted city, an empty amount or an impossible date. This contract accepts nonnegative whole minor units. Never silently replace unknown amounts with zero.

```python
import csv
from datetime import date
from io import StringIO

source = StringIO("""id,city,day,amount
001,"East, Market",2026-02-01,0
002,South,2026-02-29,40
003,North,2026-02-03,
004,West,2026-02-04,120
""")
rows = list(csv.DictReader(source))
accepted, rejected = [], []
for row in rows:
    try:
        day = date.fromisoformat(row["day"])
        if not row["amount"].isdecimal():
            raise ValueError("expected whole minor units")
        accepted.append((row["id"], row["city"], day, int(row["amount"])))
    except ValueError as error:
        rejected.append((row["id"], str(error)))
assert len(accepted) + len(rejected) == len(rows)
assert [r[0] for r in rejected] == ["002", "003"]
assert accepted[0][:2] == ("001", "East, Market")
print(accepted, rejected)
```

**Try a changed file.** Add a duplicate ID and a missing field. Decide whether to reject all duplicates or only later copies. Write the reason alongside each rejected record. For a real export open the file with encoding="utf-8-sig" and newline="". Reconcile the input row count again.

**→ Challenge: The Messy Price File**

---

## Chapter 10 — SQL & Databases

**Backend workshop** — Use SQLite in the browser to inspect a join and roll back a price change. [SQL playground](./backend/index.html#sql)

Concepts in this chapter: `sqlite3`, parameterized queries, transactions, SQLAlchemy Core, SQLAlchemy ORM, Alembic migrations

### Lab 10.1 — SQLite: Embedded Database

**Visual SQL** · [Follow individual rows through a filter and sort](./backend/visual-sql.html#filter). Change the minimum quantity, then try [grouping and filtering totals](./backend/visual-sql.html#total). Click a result to trace its inputs.

**Start with a question.** Which cities earned at least 750 from delivered orders? A cancelled sale must never increase revenue. Before writing SQL, decide what one row means at the start and at the end.

| city | amount | status |
|---|---|---|
| Chennai | 500 | delivered |
| Madurai | 300 | delivered |
| Chennai | 200 | cancelled |
| Coimbatore | 800 | delivered |
| Chennai | 600 | delivered |
| Madurai | 400 | delivered |

**Predict the change.** Run with `step = 1`, then change it to 2, 3, 4 and 5. Each run starts with the same six rows. Predict which row disappears before moving on.

```python
import sqlite3

step = 1
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE sales(city TEXT, amount INTEGER, status TEXT)")
db.executemany("INSERT INTO sales VALUES (?, ?, ?)", [
    ("Chennai", 500, "delivered"), ("Madurai", 300, "delivered"),
    ("Chennai", 200, "cancelled"), ("Coimbatore", 800, "delivered"),
    ("Chennai", 600, "delivered"), ("Madurai", 400, "delivered")
])
rows = " FROM sales WHERE status = 'delivered'"
groups = "SELECT city, SUM(amount) AS revenue" + rows + " GROUP BY city"
qualified = groups + " HAVING SUM(amount) >= 750"
queries = [
    "SELECT * FROM sales",
    "SELECT *" + rows,
    groups,
    qualified,
    qualified + " ORDER BY revenue DESC"
]
query = queries[step - 1]
print(query)
for row in db.execute(query):
    print(row)
db.close()
```

| Step | What to look for |
|---|---|
| 1 | FROM chooses the table. SELECT * shows all columns. One row is one order. |
| 2 | WHERE tests individual orders. Five delivered orders remain. |
| 3 | GROUP BY gives each city one result row. SUM adds amounts inside it. AS names the result revenue. |
| 4 | HAVING tests totals. Madurai drops out at 700. Filtering individual amounts first would wrongly remove both Chennai orders. |
| 5 | ORDER BY revenue DESC puts Chennai (1100) before Coimbatore (800). Earlier steps promise no particular order. |

**Switch the question.** A courier counts deliveries instead of money. Show only cities with two or more completed deliveries. Write the query yourself by replacing the line `query = queries[step - 1]`. Which city disappears this time?

**→ Challenge: SQLite Query Builder**

#### Go deeper: Compare two ways to count

```sql
SELECT city, COUNT(*) AS deliveries
FROM sales
WHERE status = 'delivered'
GROUP BY city
HAVING COUNT(*) >= 2
ORDER BY city;
```

Chennai and Madurai each have two. Coimbatore has one. You can also compute counts first and filter the resulting table. The outer WHERE now sees one row per city.

```sql
WITH totals AS (
    SELECT city, COUNT(*) AS deliveries
    FROM sales
    WHERE status = 'delivered'
    GROUP BY city
)
SELECT city, deliveries FROM totals
WHERE deliveries >= 2
ORDER BY city;
```

---

**Try a fresh dataset.** In the [SQL playground](./backend/index.html#sql), find product IDs whose total ordered quantity is at least three. Inspect the orders table first. Which column should you sum? Check that a product with two orders of two would qualify.

SQLite also supports a file for data you want to keep locally.

```python
import sqlite3

conn = sqlite3.connect("gallery.db")
conn.execute("CREATE TABLE IF NOT EXISTS canvases (id INTEGER PRIMARY KEY, title TEXT, content TEXT)")
conn.execute("INSERT INTO canvases (title, content) VALUES (?, ?)", ("My Art", "*** Python ***"))
conn.commit()
```

**Mini-Lab:** Create a table, insert 3 rows, query them back, format as ASCII table.

**→ Challenge: SQLite Studio**

### Lab 10.2 — SQLAlchemy: The ORM Way

SQLAlchemy 2.x style — declarative models, sessions:

```python
from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.orm import DeclarativeBase, Session

class Base(DeclarativeBase): ...

class Canvas(Base):
    __tablename__ = "canvases"
    id = Column(Integer, primary_key=True)
    title = Column(String)
    content = Column(String)

engine = create_engine("sqlite:///gallery.db")
Base.metadata.create_all(engine)

with Session(engine) as session:
    session.add(Canvas(title="Hello", content="World"))
    session.commit()
```

**Mini-Lab:** Define a `User` model with name and email, write a query that finds users by email domain.

**Local practice — ORM Designer**

Use SQLAlchemy with in-memory SQLite. Insert users with addresses ana@example.org, jo@example.org and dev@other.test. Search for the domain example.org. Expect exactly Ana and Jo, then an empty result for missing.test.

**→ Challenge: Find Users by Domain**

### Lab 10.2B — SQL Beyond the Basics

**Explain the Result** · [Investigate a join that inflates revenue](#lab/python-reasoning/16/16.1)

[Watch a JOIN split a row](./backend/visual-sql.html#join) · [Count missing matches](./backend/visual-sql.html#count) · [Compare running totals](./backend/visual-sql.html#window)

Each example below runs in SQLite. For each result, explain what a single row represents.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE sales(day TEXT, item TEXT, amount INTEGER);
INSERT INTO sales VALUES ('Mon','tea',120),('Mon','bun',80),('Mon','vada',95),
                         ('Tue','tea',150),('Tue','bun',60),('Wed','tea',90);
""")

def show(title, sql):
    print(title)
    for row in db.execute(sql):
        print("  ", row)

show("1. HAVING: filter groups", """
SELECT item, SUM(amount) FROM sales GROUP BY item HAVING SUM(amount) > 100""")

show("2. WITH: name a step", """
WITH daily AS (SELECT day, SUM(amount) AS total FROM sales GROUP BY day)
SELECT day, total FROM daily WHERE total > (SELECT AVG(total) FROM daily)""")

show("3. Window: running total", """
WITH daily AS (SELECT day, SUM(amount) AS total FROM sales GROUP BY day)
SELECT day, total, SUM(total) OVER (ORDER BY day) FROM daily""")

show("4. Window: best item of each day", """
SELECT day, item, amount FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY day ORDER BY amount DESC) AS place FROM sales)
WHERE place = 1 ORDER BY day""")
```

| Tool | Meaning |
|---|---|
| `WHERE` | filters rows **before** grouping |
| `HAVING` | filters groups **after** grouping |
| `WITH name AS (…)` | gives a step a name, so long queries stay readable |
| `… OVER (…)` | looks at other rows but keeps every row |
| `PARTITION BY` | starts again for each group |

`GROUP BY` turns many rows into one. A **window function** adds a column and keeps all rows.

**Indexes: the back of the book.** Without an index the database reads every row.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users(id INTEGER PRIMARY KEY, email TEXT, city TEXT)")
db.executemany("INSERT INTO users(email, city) VALUES (?, ?)", [(f"u{i}@x.in", "Chennai") for i in range(1000)])
plan = "EXPLAIN QUERY PLAN SELECT id FROM users WHERE email = 'u500@x.in'"
print(db.execute(plan).fetchone()[3])
db.execute("CREATE UNIQUE INDEX users_email ON users(email)")
print(db.execute(plan).fetchone()[3])
```

`SCAN` changed to `SEARCH`. Put indexes on columns you search, join or sort by. Each index makes writing a little slower, so do not index everything.

**Normalisation: save each fact once.** If the customer's phone number is in 50 order rows, one change means 50 updates, and one will be forgotten. Put customers in their own table and keep only `customer_id` in the orders.

| Database | Good for | Placeholder in Python |
|---|---|---|
| SQLite | learning, phones, small apps | `?` |
| PostgreSQL (`psycopg`) | most new backends | `%s` |
| MySQL (`mysql-connector-python`) | many existing websites | `%s` |

The SQL in this lab works in all three, apart from `EXPLAIN QUERY PLAN`, which is only `EXPLAIN` in the others.

> [!mistake]
> - `WHERE SUM(amount) > 100` is an error. Use `HAVING`.
> - `= NULL` never matches. Write `IS NULL`.
> - The window result cannot be used in the `WHERE` of the same query. Wrap it, as in query 4.

> [!ivlothaan]
> `HAVING` filters groups, `WITH` names steps, `OVER` looks around, an index finds fast.

**→ Challenge: Best Seller Each Day**

**→ Challenge: Report Generator**

---

### Lab 10.3 — Transactions: All or Nothing

A transaction groups several writes so they either all succeed or all roll back — critical for batch operations like importing multiple canvases at once:

```python
import sqlite3

conn = sqlite3.connect("gallery.db")

def import_canvases(items: list[tuple[str, str]]) -> None:
    try:
        for title, content in items:
            conn.execute(
                "INSERT INTO canvases (title, content) VALUES (?, ?)",
                (title, content),
            )
        conn.commit()   # only reached if every insert succeeded
    except Exception:
        conn.rollback() # undo every insert in this batch
        raise
```

The same pattern with SQLAlchemy's ORM session — a session is a transaction boundary:

```python local
def transfer_canvas(session: Session, canvas_id: int, new_owner_id: int) -> None:
    try:
        canvas = session.get(Canvas, canvas_id)
        canvas.owner_id = new_owner_id
        owner = session.get(User, new_owner_id)
        owner.canvas_count += 1
        session.commit()          # both changes commit together
    except Exception:
        session.rollback()        # neither change is applied
        raise
```

**Mini-Lab:** Write `import_canvases(items)` that inserts a list of `(title, content)` pairs inside one transaction. Deliberately pass a bad row (e.g. `None` for title) partway through the list and confirm the earlier rows are rolled back, not partially saved.

**Local practice — Transaction Guard**

Create a scratch SQLite table with a unique title. Import two canvases with the same title in one transaction. Check that neither row remains after the error. Retry with distinct titles and verify both were committed.

**→ Challenge: Safe Insert**

### Lab 10.3B — SQLAlchemy Core: Below the ORM

The ORM maps rows to Python objects; **Core** is the SQL expression layer underneath it — closer to raw SQL, useful for reporting queries, bulk operations, and anything where you want precise control without an ORM's object overhead:

```python
from sqlalchemy import create_engine, MetaData, Table, Column, Integer, String, select, insert

engine = create_engine("sqlite:///gallery.db")
metadata = MetaData()

canvases = Table(
    "canvases", metadata,
    Column("id", Integer, primary_key=True),
    Column("title", String),
    Column("content", String),
)
metadata.create_all(engine)

with engine.connect() as conn:
    # Insert with Core:
    conn.execute(insert(canvases).values(title="Hello", content="World"))
    conn.commit()

    # Query with Core — builds SQL, doesn't hydrate ORM objects:
    result = conn.execute(select(canvases.c.id, canvases.c.title).where(canvases.c.title.like("H%")))
    for row in result:
        print(row.id, row.title)
```

**When to reach for Core instead of the ORM:**

| ORM | Core |
|-----|------|
| Working with objects and relationships | Working with rows and columns directly |
| CRUD on individual records | Bulk inserts, reporting, aggregation queries |
| Business logic lives on model classes | No object mapping overhead |

**Mini-Lab:** Rewrite `search_gallery(keyword)` using Core's `select()` and `.where(canvases.c.title.contains(keyword))` instead of the ORM's `session.query()`. Compare the two versions.

**Local practice — Core Query Builder**

Run the ORM and Core versions against a temporary SQLite gallery containing "Sunset", "Sunrise" and "Rain". Search for "Sun". Both queries should return the same two IDs. Compare the actual IDs, not only the counts.

**→ Challenge: Report With Core**

### Animlab: Canvas Gallery DB

Create an in-memory SQLite gallery with SQLAlchemy. Define an `Artwork` model and seed three rows once. Search the title for a literal substring, ignoring case, then return the matching records in year order.

```python
def seed_gallery() -> None:
    """Insert the initial artworks and commit the transaction."""

def search_artworks(keyword: str) -> list[dict]:
    """Return id, title, artist, year and medium for each match."""
```

**→ Challenge: Canvas Gallery DB**

### Lab 10.4 — Alembic Migrations

Schema evolution is version-controlled with migration scripts:

```bash
pip install alembic
alembic init alembic
```

Configure `alembic.ini` with your database URL, then:

```python local
# alembic/env.py — configure target metadata
from myapp.models import Base
target_metadata = Base.metadata
```

Create and apply a migration:

```bash
alembic revision --autogenerate -m "add canvas color"
alembic upgrade head
```

The generated migration script lives in `alembic/versions/` and can be committed to version control. Rolling back: `alembic downgrade -1`.

**Mini-Lab:** Initialize Alembic for the gallery database, add a `color` column to the Canvas model, generate a migration, and run `upgrade head`.

**Local practice — Migration Manager**

In a disposable SQLite database, insert a canvas before applying the color migration. Upgrade, inspect the columns, then downgrade and inspect again. The column should appear and disappear while the original canvas remains.

**→ Challenge: Up and Down Again**

### Lab 10.5 — NoSQL with MongoDB

Not all data fits relational tables. MongoDB stores documents as JSON-like objects — flexible schemas, nested data, no joins:

```python local
from pymongo import MongoClient

client = MongoClient("mongodb://localhost:27017")
db = client.canvas_gallery
collection = db.canvases

# Insert a document (no schema required):
result = collection.insert_one({
    "title": "My First Canvas",
    "content": "*** Python ***",
    "tags": ["python", "ascii"],
    "meta": {"width": 30, "height": 5}
})
print(result.inserted_id)

# Query with filters:
for doc in collection.find({"tags": "python"}):
    print(doc["title"])

# Update one document:
collection.update_one(
    {"_id": result.inserted_id},
    {"$set": {"meta.width": 40}}
)

# Index for performance:
collection.create_index([("tags", 1)])
```

**When to use NoSQL vs SQL:**

| SQL (Postgres, SQLite) | NoSQL (MongoDB, Firestore) |
|------------------------|----------------------------|
| Structured, related data | Flexible, nested documents |
| Complex joins & aggregations | Denormalized reads |
| Strict schemas | Evolving schemas |
| ACID transactions | High write throughput |

**Mini-Lab:** Store a list of canvas objects in MongoDB, each with title, content, and tags. Write a query to find canvases by tag, and another to update a canvas title by ID.

**Local practice — NoSQL Gallery**

In a local MongoDB test collection, insert two documents tagged "sky" and a third tagged "sea". Query the sky tag and compare the two returned IDs with the inserted IDs. Query a missing tag and expect no matches.

**→ Challenge: Find Like MongoDB**

### Lab 10.6 — Workshop: SQL and databases

> [!tip]
> This workshop was written for files on your PC. Examples run independently here. If an example needs earlier code, open **Choose earlier setup**, select the examples it needs and press **Run** or **Copy with setup**. Local imports are shown as comments. Blocks marked "Run on your PC" need Python installed locally.

**Goal** — Starting with a blank file, design related tables, answer questions with SQL and prove a failed write leaves the database intact. You need functions, lists, tuples and exceptions. Python includes sqlite3. No database server or extra packages are required.

#### 1. Why did yesterday's sales change?

Kavi sold two teas yesterday at 1,200 paise each. Today the menu says 1,500. A report recalculates yesterday's revenue as 3,000 paise. The cash drawer says 2,400.

**Before reading further**, sketch a receipt. Circle the facts that must survive a change to the menu. If a customer buys three dishes, how many times should you store the customer's name?

The menu describes what a dish costs now. A receipt line records what the customer paid then. They can both be correct. The first design question for every table is **what does one row represent?**

```text
customers              orders                order_items           items
one person             one receipt           one dish on it        one menu entry
id ────────< customer_id
                       id ───────────< order_id
                                             item_id >──────────── id
                                             qty                   stock
                                             unit_paise            price_paise
```

Read the diagram from the single end to the fork. One customer can own many orders. An order can contain many items, and a dish can appear on many orders. The middle table records each pairing. A primary key identifies a row. A foreign key requires a matching parent for each non-null reference. The pair of IDs identifies one line here, so repeated units of the same dish share a quantity.

#### 2. Set up a disposable database

Save the next block as **shop.py**. Run `python shop.py` in that directory. Each call to `build()` creates a fresh in-memory database. Reopening the program loses the data by design.

```python
import sqlite3
from contextlib import closing

def build():
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    db.executescript("""
        CREATE TABLE customers (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL
        );
        CREATE TABLE items (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            price_paise INTEGER NOT NULL CHECK (price_paise >= 0),
            stock INTEGER NOT NULL CHECK (stock >= 0)
        );
        CREATE TABLE orders (
            id INTEGER PRIMARY KEY,
            customer_id INTEGER NOT NULL REFERENCES customers(id),
            day TEXT NOT NULL,
            status TEXT NOT NULL CHECK (status IN ('paid', 'cancelled'))
        );
        CREATE TABLE order_items (
            order_id INTEGER NOT NULL REFERENCES orders(id),
            item_id INTEGER NOT NULL REFERENCES items(id),
            qty INTEGER NOT NULL CHECK (qty > 0),
            unit_paise INTEGER NOT NULL CHECK (unit_paise >= 0),
            PRIMARY KEY (order_id, item_id)
        );
        INSERT INTO customers VALUES (1,'Meena'), (2,'Ravi'), (3,'Anu'), (4,'Dev');
        INSERT INTO items VALUES
            (1,'Tea',1500,2), (2,'Idli',2500,8), (3,'Dosa',5000,0);
        INSERT INTO orders VALUES
            (11,1,'2026-12-20','paid'), (12,1,'2026-12-21','paid'),
            (13,2,'2026-12-21','paid'), (14,3,'2026-12-21','cancelled');
        INSERT INTO order_items VALUES
            (11,1,2,1200), (12,1,1,1500), (12,2,2,2500),
            (13,2,1,2500), (14,3,5,5000);
    """)
    return db

if __name__ == "__main__":
    with closing(build()) as db:
        print(db.execute("SELECT id, name FROM items ORDER BY id").fetchall())
```

You should see Tea, Idli and Dosa in ID order. The cancelled order deliberately has the largest quantity. A report that includes it will look plausible and be wrong.

- **CREATE** defines the rules. **INSERT** adds rows. We enable foreign keys on each connection before starting a transaction.
- **SELECT** chooses columns, **FROM** chooses a table and **WHERE** filters rows. Use **ORDER BY** whenever order matters.
- **UPDATE** changes matching rows. **DELETE** removes them. Before changing data, run a SELECT with the same filter and predict the affected row count.

#### 3. Ask a question safely

Create **lab.py** next to shop.py. Append each remaining worked Python block in order. Run `python lab.py` after each addition.

```python
# uses from above: build
# On your PC this file starts with: from shop import build
from contextlib import closing
import sqlite3

with closing(build()) as db:
    statement = "SELECT name, stock FROM items WHERE stock < ? ORDER BY id"
    print(db.execute(statement, (3,)).fetchall())
```

The placeholder stands for a value. The comma in `(3,)` makes a one-element tuple. Python passes the value separately from the statement. Bind values this way even when they look harmless. For a user-selected sort column, map a small set of allowed choices to fixed column names.

**Predict** — Tea and Dosa appear for a threshold of 3. What changes at 2? Try both before replacing the comparison with an inclusive one.

#### 4. Follow one join by hand

Kavi wants to contact customers who have never paid. Draw one line from each customer to every paid order for that ID. Keep a blank row for anyone without a match.

```text
Customer     Matched paid order       Output rows
Meena        11, 12                   (1, 11) (1, 12)
Ravi         13                       (2, 13)
Anu          only a cancellation      (3, NULL)
Dev          no orders                (4, NULL)
```

```python
# uses from above: build
from contextlib import closing

with closing(build()) as db:
    print(db.execute("""
        SELECT c.id, o.id
        FROM customers AS c
        LEFT JOIN orders AS o ON o.customer_id = c.id AND o.status = 'paid'
        ORDER BY c.id, o.id
    """).fetchall())
```

The aliases c and o shorten column references. An INNER JOIN keeps matched pairs. A LEFT JOIN also preserves each unmatched left row. SQL uses NULL for the absent right side. Python displays it as None. Use `IS NULL` to find those rows.

**Debug** — Move the paid condition out of ON and into a WHERE clause before ORDER BY. Explain why two people vanish. Restore the condition, then keep only rows where the right-hand order ID is NULL. Would the same query answer “Who has never placed any order?”

#### 5. Count the right thing

Order 12 contains two lines. If you count joined rows you count it twice. First write the three paid receipt totals on paper, then group them by day.

```python
# uses from above: build
from contextlib import closing

with closing(build()) as db:
    print(db.execute("""
        SELECT o.day, COUNT(DISTINCT o.id), SUM(l.qty * l.unit_paise)
        FROM orders AS o
        JOIN order_items AS l ON l.order_id = o.id
        WHERE o.status = 'paid'
        GROUP BY o.day
        HAVING COUNT(DISTINCT o.id) >= 2
        ORDER BY o.day
    """).fetchall())
```

WHERE keeps paid rows before grouping. GROUP BY makes one group per day. HAVING keeps groups containing at least two distinct receipts. December 21 has three lines, two receipts and 9,000 paise of revenue. The query assumes each paid receipt has a line.

**Try it** — Remove HAVING, then use the current menu price instead of the recorded price by joining items. Which day changes? Explain the difference in paise.

#### 6. Keep related writes together

One sale must reduce stock and create a receipt with a line. Sketch the state after each write. What should remain if the third step fails?

```python
# uses from above: build
import sqlite3
from contextlib import closing

def sell_one(db, customer_id, item_id):
    with db:
        change = db.execute(
            "UPDATE items SET stock = stock - 1 WHERE id = ? AND stock > 0",
            (item_id,),
        )
        if change.rowcount != 1:
            raise ValueError("Item absent or sold out")
        order = db.execute(
            "INSERT INTO orders(customer_id, day, status) VALUES (?, ?, 'paid')",
            (customer_id, "2026-12-21"),
        )
        db.execute("""
            INSERT INTO order_items(order_id, item_id, qty, unit_paise)
            SELECT ?, id, 1, price_paise FROM items WHERE id = ?
        """, (order.lastrowid, item_id))
        return order.lastrowid

with closing(build()) as db:
    try:
        sell_one(db, 999, 1)
    except sqlite3.IntegrityError:
        print("Unknown customer. Sale rolled back.")
    print(db.execute("SELECT stock FROM items WHERE id = 1").fetchone())
    print(sell_one(db, 2, 1))
    print(db.execute("SELECT stock FROM items WHERE id = 1").fetchone())
```

The invalid customer makes the second write fail. With this connection's default transaction settings, the first write starts a transaction. The exception leaves the connection context, which rolls back the stock change. The successful call commits on exit. Expect stock 2, receipt 15, then stock 1. The outer closing context releases the connection.

**Fault experiment** — On a fresh run, raise a RuntimeError immediately after inserting the order for a valid customer. Catch it outside sell_one. Verify stock, order count and line count are still 2, 4 and 5 for the tea stock and whole tables respectively. Why would swallowing the exception inside the transaction be risky?

#### 7. Inspect the cost of a query

```python
# uses from above: build
from contextlib import closing

with closing(build()) as db:
    plan = "EXPLAIN QUERY PLAN SELECT id FROM orders WHERE customer_id = ?"
    print(db.execute(plan, (1,)).fetchall())
    db.execute("CREATE INDEX orders_by_customer ON orders(customer_id)")
    print(db.execute(plan, (1,)).fetchall())
```

Look for SCAN and SEARCH. An index can help locate matching keys without reading every row. It also takes space and adds work on writes. Plans depend on data and SQLite version. Four orders cannot establish a speed improvement. Compare representative workloads before deciding.

| Tool | Use it for | Question to ask |
| --- | --- | --- |
| Raw SQL with sqlite3 | Learning or inspecting the exact statement | How many rows will this join produce? |
| SQLAlchemy Core | Building reusable expressions in Python | What SQL does this expression generate? |
| SQLAlchemy ORM | Working with related objects | Does reading each order's lines trigger another query? |

One list query followed by a separate lookup per order is called N+1. Count the statements before choosing a different loading strategy. When adding an index to an existing application, review the migration, rehearse it on a copy and check the old reports still agree.

#### 8. Ten independent SQL exercises

Save the block below as **practice.py** beside shop.py. Replace each empty string with one SELECT statement. Use triple quotes for multiple lines. Run `python practice.py` after each attempt. Each query gets a clean database. Return exactly the columns requested, in the stated order. Treat December 21, 2026 as today.

1. List item ID and name for stock strictly below 3, ordered by ID.
2. Show today's paid revenue in paise as one number.
3. Return the best-selling paid item ID and total units sold over both days. Break ties by smaller ID. Return one row.
4. Find customer IDs with no orders of any kind, ascending.
5. Find customer IDs with no paid orders, ascending.
6. Return day and paid revenue for each day with sales, earliest first.
7. Show every customer ID and their paid order count, including zeros, in ID order. Compare COUNT(*) with COUNT(o.id).
8. Return paid order ID and receipt total for receipts above 3,000 paise, in ID order.
9. List IDs of items never sold on a paid order, ascending. A cancellation does not count.
10. For each paid order whose total would change at current prices, return its ID and the difference in paise, current minus historical, in ID order.

```python
from contextlib import closing
# On your PC this file starts with: from shop import build

answers = {
    1: "", 2: "", 3: "", 4: "", 5: "",
    6: "", 7: "", 8: "", 9: "", 10: "",
}

expected = {
    1: [(1, "Tea"), (3, "Dosa")],
    2: [(9000,)],
    3: [(1, 3)],
    4: [(4,)],
    5: [(3,), (4,)],
    6: [("2026-12-20", 2400), ("2026-12-21", 9000)],
    7: [(1, 2), (2, 1), (3, 0), (4, 0)],
    8: [(12, 6500)],
    9: [(3,)],
    10: [(11, 600)],
}

def check(queries):
    import sqlite3
    passed = 0
    for number, target in expected.items():
        query = queries.get(number, "").strip()
        if not query:
            print(number, "Pending")
            continue
        with closing(build()) as db:
            db.execute("PRAGMA query_only = ON")
            try:
                rows = db.execute(query).fetchall()
            except sqlite3.Error as error:
                print(number, error)
                continue
        if rows == target:
            passed += 1
            print(number, "Pass")
        else:
            print(number, "Expected", target, "received", rows)
    print(f"{passed}/{len(expected)} passed")
    return passed

if __name__ == "__main__":
    check(answers)
```

**Challenge your own solution.** The checker compares outputs on one dataset. It cannot prove that the logic generalizes. In a copy of shop.py, increase the quantity on order 13 from one to two. Predict which answers change before you run the checker. In particular, does your best-seller query actually choose the winner when the tie disappears? Restore the original data afterwards.

#### 9. Blank-editor assessment · A tool library

Close the worked files. A school lends tools. A borrower may borrow multiple tools in one visit. Each tool type has a current daily fee. The school must reproduce a loan's original fee even after a rate change.

- Draw the relationships. Define what a row represents in every table and which facts belong to the date of the loan.
- Create the database from scratch. Include one borrower with no visits and a visit containing two different tools.
- Write a report showing every borrower and their number of visits. Explain how you avoided counting tools as visits.
- Lend the last available unit. Attempt a second loan and demonstrate that the failed operation changes nothing.
- Change a fee. Prove the original loan still has the same total. Explain how you would preserve two different borrowers who share a name.

**Finish when** you can recreate the database, run each report twice with consistent results, demonstrate a rollback and justify one index. Use documentation for syntax. Write the design and code yourself.

**Recall tomorrow** — Draw the join that preserves every borrower. Explain what a placeholder protects, what a foreign key protects and what a transaction protects. Which of those checks whether the signed-in person may see a receipt?

**References**

- [Python sqlite3 guide](https://docs.python.org/3/library/sqlite3.html)
- [SQLite SELECT](https://www.sqlite.org/lang_select.html), [foreign keys](https://www.sqlite.org/foreignkeys.html), [transactions](https://www.sqlite.org/lang_transaction.html) and [query plans](https://www.sqlite.org/eqp.html)

#### Go deeper: Practice ladder

Eight problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Active Counters**

**→ Challenge: Known Readings**

**→ Challenge: Depot Directory**

**→ Challenge: Branch Surplus**

**→ Challenge: Latest Scans**

**→ Challenge: Above Local Mean**

**→ Challenge: Running Inventory**

**→ Challenge: Ranked Trials**

---

**→ Challenge: Chapter 10 Knowledge Check — Databases & SQLAlchemy**

## Chapter 11 — Testing

Concepts in this chapter: pytest, fixtures, parametrize, monkeypatch, mock, coverage, hypothesis

### Lab 11.1 — pytest Basics

Save your Chapter 1 renderer in `python_c1_project.py`. For local testing install the chapter tools with `python -m pip install pytest hypothesis pytest-cov`. Pytest discovers functions whose names start with `test_`.

```python local
# test_canvas.py
from python_c1_project import ascii_canvas

def test_canvas_creates_box():
    result = ascii_canvas("Hi")
    assert "HI" in result
    assert result.startswith("╔")
    assert result.endswith("╝")
```

Run: `pytest test_canvas.py -v`

**Mini-Lab:** Write 3 test functions for `ascii_canvas` from Chapter 1.

**→ Challenge: Test Basics**

**→ Challenge: Pytest Basics**

### Lab 11.2 — Fixtures & Parametrize

Fixtures provide reusable test context:

```python
import pytest

@pytest.fixture
def sample_canvas():
    return ascii_canvas("Test")

@pytest.mark.parametrize("word,expected_len", [
    ("A", 9), ("Hello", 13), ("", 0)
])
def test_canvas_width(word, expected_len):
    result = ascii_canvas(word)
    if word:
        lines = result.split("\n")
        assert len(lines) == 3
        assert all(len(line) == expected_len for line in lines)
    else:
        assert result == ""
```

**Mini-Lab:** Extend the canvas width test to five cases. Use the fixture in a separate test to verify the middle line contains "TEST".

**Local practice — Fixture Forge**

Add " Hi " and "ABCD". The renderer trims surrounding spaces before it builds the border, so the expected widths are 10 and 12. Run `python -m pytest -v` and check that all five examples appear separately.

**→ Challenge: Parametrized Tests**

### Lab 11.2B — `monkeypatch`: pytest's Built-in Patcher

`monkeypatch` is pytest's own fixture for temporarily changing attributes, environment variables, or dictionary entries — and it auto-reverts after each test, so you never clean up manually:

```python
def get_max_canvas_size() -> int:
    import os
    return int(os.environ.get("MAX_CANVAS_SIZE", "100"))

def test_max_canvas_size_from_env(monkeypatch):
    monkeypatch.setenv("MAX_CANVAS_SIZE", "500")
    assert get_max_canvas_size() == 500

def test_max_canvas_size_default(monkeypatch):
    monkeypatch.delenv("MAX_CANVAS_SIZE", raising=False)
    assert get_max_canvas_size() == 100
```

`monkeypatch` can also swap out an attribute or function directly — handy when you don't want the ceremony of `unittest.mock.patch`:

```python
def test_render_uses_current_time(monkeypatch):
    import datetime

    class FakeDatetime:
        @classmethod
        def now(cls):
            return datetime.datetime(2026, 1, 1)

    monkeypatch.setattr(datetime, "datetime", FakeDatetime)
    assert datetime.datetime.now().year == 2026
```

**Mini-Lab:** Use `monkeypatch.setenv` to test that the canvas API reads its database URL from an environment variable, and `monkeypatch.setattr` to freeze a "created_at" timestamp function so a test isn't flaky.

**Local practice — Patch Bench**

Set DATABASE_URL to a fictional SQLite URL with monkeypatch. Check that the loader reads it. In a separate test remove the variable and check the documented fallback. Run the tests in both orders to confirm isolation.

**→ Challenge: Mock an API Call**

### Lab 11.3 — Mocks & Property Tests

Mock external dependencies; use hypothesis for property-based tests:

```python local
from unittest.mock import patch

@patch("builtins.open")
def test_read_canvas(mock_open):
    mock_open.return_value.read.return_value = "test data"
    result = load_canvas("fake.txt")
    assert result == "test data"

from hypothesis import given, strategies as st

@given(st.text(min_size=1, max_size=20))
def test_canvas_always_has_border(word):
    result = ascii_canvas(word)
    assert result.startswith("╔")
```

**Mini-Lab:** Mock a database connection and test that a function handles DB errors gracefully.

**Local practice — Mock Test**

Replace the database read with a mock that raises a connection error. Assert that the caller returns the documented fallback and that the mock was called once. Restore a successful mock and check that real data is returned.

**→ Challenge: Practise the Power Cut**

### Lab 11.3B — Measuring Test Coverage

Coverage tells you which lines your tests actually exercise — a low number means real code paths (often error branches) are untested:

```bash
pip install pytest-cov
pytest --cov=app --cov-report=term-missing
```

Output shows a per-file percentage and the exact missing line numbers:

```text
Name              Stmts   Miss  Cover   Missing
-----------------------------------------------
app/canvas.py        42      3    93%   58-60
app/api.py            30      0   100%
-----------------------------------------------
TOTAL                 72      3    96%
```

Fail the build if coverage drops below a threshold — the same flag used in Chapter 15's CI pipeline:

```bash
pytest --cov=app --cov-fail-under=80
```

Coverage percentage is a floor, not a goal — 100% coverage with weak assertions (`assert result is not None`) is worse than 85% coverage with assertions that actually check behavior.

**Mini-Lab:** Run coverage on the canvas test suite, find the lowest-covered file, add tests until it's above 90%, then wire `--cov-fail-under=80` into a local pre-commit-style check.

**Local practice — Coverage Report**

In the local test project, run `python -m pytest --cov=app --cov-report=term-missing`. Choose one uncovered branch, write a failing regression test, fix it and rerun. Record which lines changed and confirm the module clears the 90 percent target.

**→ Challenge: Which Lines Were Never Run**

### Animlab: Test the Canvas

Use a pytest fixture for a sample canvas, parametrized examples for edge cases and Hypothesis for generated words. Limit the alphabet to letters so embedded line breaks cannot change the number of lines.

```python local
@given(st.text(alphabet="abcdefghijklmnopqrstuvwxyz", min_size=1, max_size=10))
def test_canvas_invariant(word):
    result = ascii_canvas(word)
    lines = result.split("\n")
    assert len(lines) == 3
    assert len(lines[0]) == len(lines[1]) == len(lines[2])
```

The browser provides the Chapter 1 renderer as `python_c1_project.ascii_canvas`. Run the suite against it and check that your assertions catch broken examples. To repeat locally, save your renderer in `python_c1_project.py` and tests in `test_canvas.py`, install pytest and Hypothesis in a virtual environment, then run `python -m pytest -q`.

**→ Challenge: Test the Canvas**

### Lab 11.4 — Workshop: Would your tests notice the wrong bill?

> [!tip]
> This workshop was written for files on your PC. Examples run independently here. If an example needs earlier code, open **Choose earlier setup**, select the examples it needs and press **Run** or **Copy with setup**. Local imports are shown as comments. Blocks marked "Run on your PC" need Python installed locally.

**Goal** — Write a test that fails for a specific wrong behavior, fix the code and prove the test still protects the rule. Then write four tests of your own and run them against deliberately faulty implementations.

You need functions, dictionaries and [exceptions](python-08-error-handling-logging.md). Work in a new folder. All amounts are integer paise. There is no payment service.

#### 1. Start with the promise

Kavi advertises free delivery **from ₹100, including exactly ₹100**. Below that, delivery costs ₹20. A customer sends a screenshot showing ₹120 due on a ₹100 basket. The developer says the tests passed.

Before looking at the code, fill in the last column. Each row differs from the next by just one paise.

| Basket in paise | Delivery in paise | Total due |
| ---: | ---: | ---: |
| 9999 | 2000 | ? |
| 10000 | 0 | ? |
| 10001 | 0 | ? |

**Think first.** Can increasing the basket value decrease the final amount? If a teammate proposes a test that bigger baskets always produce bigger bills, find the smallest change that disproves it.

Use PowerShell to prepare an isolated environment. On macOS or Linux use `python3 -m venv .venv` and `source .venv/bin/activate` for the first two steps.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install pytest==9.2.0
```

#### 2. Watch a weak test pass

Save this deliberately faulty first version as **delivery.py**.

```python
def amount_due(subtotal):
    if subtotal > 10_000:
        return subtotal
    return subtotal + 2_000
```

Save as **test_delivery.py** beside it. Run `python -m pytest -q test_delivery.py` from the same directory. Pytest discovers functions whose names begin with test_.

```python
# On your PC this file starts with: from delivery import amount_due

def test_bill_is_positive():
    assert amount_due(10_000) > 0
```

The test passes. Both 10,000 and 12,000 are positive. The assertion cannot distinguish the promised price from the incorrect one.

Append this test to **test_delivery.py** and run the same command.

```python
def test_free_delivery_starts_at_exactly_100_rupees():
    subtotal = 10_000            # Arrange
    actual = amount_due(subtotal)  # Act
    assert actual == 10_000     # Assert
```

Expect one pass and one failure. Read the failed comparison. Which number came from the requirement? Which came from running the code?

```text
Requirement → choose a revealing input → write the expected result
                                                  ↓
                 simplify ← run again ← fix ← observe the right failure
                      └─────────── run again ──────────────┘
```

Change only `>` to `>=` in delivery.py. Run again. Both tests should pass. You have a **regression test** for the reported bug. If the failed run said ModuleNotFoundError, you would have learned about the folder setup, not the price rule. Always read the reason for a failure.

#### 3. Turn examples into a test table

Kavi adds two requirements. An empty basket costs zero. Negative amounts, decimal values, strings and booleans are invalid and must raise ValueError. Predict which cases will fail against the version you just fixed.

Replace **test_delivery.py** with this suite. Run it before changing delivery.py.

```python local
import pytest
from delivery import amount_due

@pytest.mark.parametrize("subtotal, expected", [
    (0, 0),
    (1, 2_001),
    (9_999, 11_999),
    (10_000, 10_000),
    (10_001, 10_001),
])
def test_bill(subtotal, expected):
    assert amount_due(subtotal) == expected

@pytest.mark.parametrize("bad", [-1, 1.5, "10000", True])
def test_invalid_amount(bad):
    with pytest.raises(ValueError):
        amount_due(bad)
```

Expect four passes and five failures. Each pair becomes an independent test case. The values on the right come from the written rule. Copying the production calculation into the assertion can repeat the same bug on both sides.

**Try the repair yourself.** Check the type before comparing numbers. In Python, True is an instance of int. Decide how to accept only ordinary integers. Handle the empty basket before calculating the fee.

**Compare after your attempt**

Replace **delivery.py** with this reference version if you need a common starting point for the next section. Run the nine cases again.

```python
def amount_due(subtotal):
    if type(subtotal) is not int or subtotal < 0:
        raise ValueError("Expected nonnegative integer paise")
    if subtotal == 0 or subtotal >= 10_000:
        return subtotal
    return subtotal + 2_000
```

#### 4. Observe the effect, including when nothing should happen

A checkout function sends a receipt to an outbox. A valid basket should create one receipt. An empty or invalid basket must send nothing. We can test that behavior without contacting an external system.

Append this block to **delivery.py**.

```python
def send_receipt(receipt):
    print("Receipt", receipt)

def checkout(subtotal):
    total = amount_due(subtotal)
    if total:
        send_receipt({"due": total})
    return total
```

Append this block to **test_delivery.py**.

```python local
import delivery
from unittest.mock import Mock

@pytest.fixture
def outbox(monkeypatch):
    messages = []
    monkeypatch.setattr(delivery, "send_receipt", messages.append)
    return messages

def test_checkout_sends_once(outbox):
    assert delivery.checkout(5_000) == 7_000
    assert outbox == [{"due": 7_000}]

def test_empty_sends_nothing(outbox):
    assert delivery.checkout(0) == 0
    assert outbox == []

def test_invalid_sends_nothing(outbox):
    with pytest.raises(ValueError):
        delivery.checkout(-1)
    assert outbox == []

def test_sender_failure_reaches_caller(monkeypatch):
    sender = Mock(side_effect=OSError("Offline"))
    monkeypatch.setattr(delivery, "send_receipt", sender)
    with pytest.raises(OSError):
        delivery.checkout(10_000)
    sender.assert_called_once_with({"due": 10_000})
```

Run `python -m pytest -q test_delivery.py`. Expect **13 passes**.

- A **fixture** prepares something a test needs. Pytest sees the outbox argument and supplies a fresh list for each test using it. Predict what happens if every test shares a single list.
- **monkeypatch** temporarily replaces the name that checkout looks up inside delivery. Pytest restores it after each test. The list records real arguments without printing.
- A **mock** can simulate a dependency that fails and record how it was used. The last test checks that the failure reaches the caller and that there was only one attempt. It cannot establish whether a real message was delivered.
- Keep the calculation real. Replacing amount_due with a fixed answer here would hide mistakes in how checkout and amount_due work together.

**Debug** — Temporarily call send_receipt twice in checkout. Which assertions catch the second call even though the returned total is unchanged? Restore the original code before continuing.

#### 5. Test a rule across many inputs

A property is a statement that should hold over a range of inputs. The opening question showed why “the total never decreases” is false. A better property for positive baskets is that the added fee must be either zero or 2,000 paise.

Append to **test_delivery.py**.

```python
def test_allowed_fees():
    for subtotal in range(1, 20_001):
        fee = amount_due(subtotal) - subtotal
        assert fee in (0, 2_000), f"Unexpected fee at {subtotal}"
```

Expect **14 passes**. This is one test with 20,000 checks. It is exhaustive only over that finite range. Would it catch free delivery starting one paise late? Both possible fees still belong to the allowed set. Keep the exact threshold case.

**Measure what the suite actually exercises**

Save this as **measure.py**. Run `python measure.py` from the project directory. It uses Python's built-in trace module to print the number of times each line of delivery.py ran. Blank lines and comments naturally show zero.

```python local
from pathlib import Path
from trace import Trace
import pytest

tracker = Trace(count=True, trace=False)
status = tracker.runfunc(pytest.main, ["-q", "test_delivery.py"])
counts = tracker.results().counts
source = Path("delivery.py").resolve()
for number, line in enumerate(source.read_text(encoding="utf-8").splitlines(), 1):
    print(f"{counts.get((str(source), number), 0):5} | {line}")
raise SystemExit(status)
```

Find the print inside send_receipt. Why might it have no executions? The tests replace that function. If console output matters, add one test using pytest's capsys fixture to capture what a real call prints.

**Coverage question** — Two cases, subtotal 0 and subtotal 1, can execute both return lines in amount_due. Neither checks the exact discount boundary. Line coverage tells you where the program ran. It cannot tell you whether an assertion would notice a wrong answer.

#### 6. Four exercises that grade your tests

A locker rental includes the first **30 minutes**. Every minute after that costs **5 paise**, with a maximum total charge of **100 paise**. The input must be a nonnegative integer, excluding booleans. Reject invalid input with ValueError.

Write four checks in **my_checks.py**. Each receives a function named charge. Call that function and assert what the specification promises. A check succeeds by finishing normally. For invalid input use `with pytest.raises(ValueError):` around the call.

1. Prove the final included minute is free.
2. Check the exact charges for one and two paid minutes. Explain why checking only the ratio could miss a wrong rate.
3. Prove the cap holds even for a very long rental.
4. Prove an invalid negative duration is refused.

```python local
import pytest

def check_boundary(charge):
    pass

def check_rate(charge):
    pass

def check_cap(charge):
    pass

def check_invalid(charge):
    pass
```

Save the checker below as **grade_checks.py**. Run `python grade_checks.py` separately. Begin with the unedited starter. You should see **0/4**. Complete one function at a time. Try to reach **4/4** using the written requirements before studying the faulty versions.

```python local
import pytest
import my_checks as learner

def valid(minutes):
    if type(minutes) is not int or minutes < 0:
        raise ValueError("Invalid minutes")
    return min(100, max(0, minutes - 30) * 5)

def alternative(minutes):
    if type(minutes) is not int or minutes < 0:
        raise ValueError
    if minutes <= 30:
        return 0
    if minutes >= 50:
        return 100
    return (minutes - 30) * 5

def misses_error(minutes):
    if type(minutes) is int and minutes < 0:
        return 0
    return valid(minutes)

cases = [
    (learner.check_boundary, lambda m: 5 if m == 30 else valid(m)),
    (learner.check_rate, lambda m: 5 if m == 32 else valid(m)),
    (learner.check_cap, lambda m: (m - 30) * 5 if type(m) is int and m > 50 else valid(m)),
    (learner.check_invalid, misses_error),
]

def grade(check, faulty):
    for correct in (valid, alternative):
        try:
            check(correct)
        except (Exception, pytest.fail.Exception) as error:
            return f"Review your expectation: {type(error).__name__} on correct code"
    try:
        check(faulty)
    except (AssertionError, pytest.fail.Exception):
        return "Pass"
    except Exception as error:
        return f"Review unexpected error: {type(error).__name__}"
    return "Too weak: the wrong implementation passed"

if __name__ == "__main__":
    score = 0
    for check, faulty in cases:
        result = grade(check, faulty)
        print(check.__name__, result)
        score += result == "Pass"
    print(f"{score}/4")
```

The checker tries two correct implementations before introducing one targeted fault per exercise. It gives credit when an assertion or an expected-exception check catches that fault. It is a local practice aid. A high score does not establish correctness for every input. Add your own checks for a boolean, a fraction and exactly 50 minutes. Which faults could still escape?

#### 7. Blank-editor assessment · Library reminders

A library sends one reminder per overdue book per day. A book due today is still on time. A returned book gets no reminder. A failed delivery must remain eligible for another attempt.

Close the example files. Start with a decision table and a test file. Choose how your code receives today's date and a sender so your tests never need the real clock or a network.

- Write a failing test for yesterday, today and tomorrow. Explain why each fails before implementing the smallest useful behavior.
- Give two readers the same book title but different loan IDs. Ensure a reminder for one loan cannot suppress the other.
- Run the job twice on the same day. Check exactly which messages were sent. Advance one day and justify the new expected count.
- Simulate a sender failure. Prove a later successful attempt can still send the reminder.
- Introduce three faults yourself, including the wrong comparison at the date boundary. Record which test fails for each. Restore correct behavior and run the full suite again.

**Pass when** the tests are repeatable in any order, each fault is detected for the intended reason, and you can explain one behavior your suite still does not verify.

**Recall tomorrow** — Explain why a passing test can be weak, why a mock can hide a mistake, and why the best next case might differ from an existing case by only one paise.

**References**

- [pytest parametrization](https://docs.pytest.org/en/stable/how-to/parametrize.html), [fixtures](https://docs.pytest.org/en/stable/how-to/fixtures.html) and [monkeypatch](https://docs.pytest.org/en/stable/how-to/monkeypatch.html)
- [Python mock objects](https://docs.python.org/3.12/library/unittest.mock.html) and [trace](https://docs.python.org/3.12/library/trace.html)

**→ Challenge: Catch the Wrong Bill**

---
### Lab 11.5 — Code Other People Can Read: PEP 8, Names and Docstrings

Code is read far more often than it is written. In a team, a reviewer reads your code before it is merged. **PEP 8** is Python's style guide, and tools apply most of it for you.

| Thing | Style | Example |
|---|---|---|
| Variables and functions | `snake_case` | `order_total`, `send_receipt()` |
| Classes | `CapWords` | `OrderBook` |
| Constants | `UPPER_CASE` | `TAX_RATE = 5` |
| Private helpers | leading underscore | `_round_paise()` |
| Indent | 4 spaces | never tabs |
| Line length | about 79 to 100 characters | split long calls inside brackets |
| Imports | top of the file: standard library, third party, your own | one group each, blank line between |

**Names that explain themselves.**

```python
# Hard to read
def f(l, d):
    t = 0
    for x in l:
        t += x
    return t - t * d // 100

# Easy to read
def total_after_discount(prices, discount_percent):
    subtotal = sum(prices)
    return subtotal - subtotal * discount_percent // 100

print(f([120, 80], 10), total_after_discount([120, 80], 10))
```

**Docstrings.** The first string inside a function, class or module is its documentation. `help()` and editors show it.

```python
def split_bill(total: int, people: int) -> list[int]:
    """Split a bill in paise so the shares add up exactly to the total.

    The first shares get one extra paise when the total does not divide evenly.

    >>> split_bill(1000, 3)
    [334, 333, 333]
    """
    share, extra = divmod(total, people)
    return [share + 1 if i < extra else share for i in range(people)]

print(split_bill(1000, 3))
print(split_bill.__doc__.splitlines()[0])
```

The `>>>` lines are a **doctest**: `python -m doctest file.py` runs them and checks the output.

**Let tools do the boring part** (on your PC, see also Lab 20.2):

```bash
pip install ruff
ruff format .          # fixes spacing, quotes, line breaks
ruff check . --fix     # finds unused imports, bad names, leftover print/breakpoint
```

**Comments say why, not what.**

```python
TAX_RATE = 5
# Paise, not rupees: floats cannot store 0.1 exactly, so money is kept in whole numbers.
price_paise = 1250
print(price_paise * TAX_RATE // 100)
```

| Code review question | Good sign |
|---|---|
| Can I tell what a function does from its name? | verb + thing: `send_receipt` |
| Does each function do one job? | under ~30 lines, one level of abstraction |
| Are magic numbers named? | `TAX_RATE`, not `5` in ten places |
| Are errors handled where they can be fixed? | Chapter 8 |
| Is there a test for the new behaviour? | Chapter 11 |

> [!mistake]
> - Single-letter names outside short loops (`i`, `x` are fine in a 3-line loop).
> - Comments that repeat the code: `i += 1  # add 1 to i`.
> - Mixing styles in one project. Agree on a formatter and run it in CI.

> [!ivlothaan]
> snake_case for functions, CapWords for classes, a docstring that says what and why, and let ruff fix the spacing.

> [!try]
> Rename everything in `f(l, d)` and add a docstring with one doctest line.

#### Go deeper: Practice ladder

Eight problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Mismatch Positions**

**→ Challenge: Tolerance Checks**

**→ Challenge: Test Name Filter**

**→ Challenge: Flaky Reports**

**→ Challenge: Mock Call Order**

**→ Challenge: Boundary Suite**

**→ Challenge: Mutation Survivors**

**→ Challenge: Fixture Leaks**

---

**→ Challenge: Chapter 11 Knowledge Check — Testing with Pytest**

## Chapter 12 — Web APIs with FastAPI

**Backend workshop** — Build a FastAPI checkout on your computer. Compare each step with the reference code after trying it. [Tea stall API](./backend/index.html#orders)
<!-- STATUS: DONE -->

**Unit 4 — Web & Async**
Prerequisites: Ch 6 (Classes & Dataclasses), Ch 7 (Type System), Ch 8 (Error Handling)

---

### 12.1 First Endpoint
<!-- STATUS: DONE -->

#### Lesson

FastAPI is a Python web framework built on two ideas you already know: **type hints** (Ch 7) and **dataclasses/Pydantic models** (Ch 6). You declare what a request/response looks like using normal Python types, and FastAPI handles validation, docs, and serialization for you.

Every FastAPI app starts with an `app` object and route decorators:

```python local
# main.py
from fastapi import FastAPI

app = FastAPI()

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.get("/canvases/{canvas_id}")
def get_canvas(canvas_id: int):
    return {"id": canvas_id, "title": f"Canvas #{canvas_id}"}
```

Run it with:

```bash
python -m pip install fastapi uvicorn
uvicorn main:app --reload
```

Key things happening here:
- `@app.get("/health")` registers a route for HTTP GET requests.
- `canvas_id: int` in the path — FastAPI reads the `{canvas_id}` from the URL, converts it to `int`, and **automatically returns a 422 error** if someone passes a non-integer.
- Visit `http://localhost:8000/docs` — FastAPI auto-generates interactive Swagger docs from your type hints. No extra work.

Path vs. query parameters:

```python local
@app.get("/canvases")
def list_canvases(limit: int = 10, style: str | None = None):
    # /canvases?limit=5&style=abstract
    return {"limit": limit, "style": style}
```

Anything not in the `{}` path becomes a query parameter automatically. Give it a default value (`limit: int = 10`) to make it optional.

**→ Challenge: API Basics**

#### Exercise 12.1 — Canvas Gallery Health & Listing

Build a FastAPI app with:
1. `GET /health` → returns `{"status": "ok"}`
2. `GET /canvases/{canvas_id}` → returns `{"id": canvas_id}`, but if `canvas_id < 1`, raise `HTTPException(status_code=404, detail="Canvas not found")`
3. `GET /canvases` → accepts optional query params `limit: int = 10` and `sort: str = "newest"`, returns them in a dict

<details>
<summary>Solution</summary>

```python local
from fastapi import FastAPI, HTTPException

app = FastAPI()

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.get("/canvases/{canvas_id}")
def get_canvas(canvas_id: int):
    if canvas_id < 1:
        raise HTTPException(status_code=404, detail="Canvas not found")
    return {"id": canvas_id}

@app.get("/canvases")
def list_canvases(limit: int = 10, sort: str = "newest"):
    return {"limit": limit, "sort": sort}
```
</details>

---

### 12.2 Dependencies & Validation
<!-- STATUS: DONE -->

#### Lesson

**Request bodies** use Pydantic models — this is where the Ch 6/Ch 7 connection really pays off:

```python local
from pydantic import BaseModel, Field

class CanvasCreate(BaseModel):
    title: str = Field(min_length=1, max_length=80)
    width: int = Field(gt=0, le=500)
    height: int = Field(gt=0, le=500)
    style: str = "abstract"

@app.post("/canvases")
def create_canvas(canvas: CanvasCreate):
    # canvas is already validated — bad input never reaches this line
    return {"created": canvas.model_dump()}
```

If a client POSTs `{"title": "", "width": 9999}`, FastAPI returns a 422 with a detailed error body — you never wrote a single `if` statement for it.

**Dependency Injection** is FastAPI's way of sharing reusable logic (DB sessions, auth checks, pagination) across routes without repeating code:

```python local
from fastapi import Depends

def get_current_user(token: str = ""):
    if token != "secret-token":
        raise HTTPException(status_code=401, detail="Unauthorized")
    return {"username": "alice"}

@app.get("/me")
def read_me(user: dict = Depends(get_current_user)):
    return user
```

`Depends(get_current_user)` tells FastAPI: "before running this route, call `get_current_user`, and inject its return value as the `user` argument." The same dependency can be reused across dozens of routes — write the auth check once.

#### Exercise 12.2 — Validated Canvas Creation + Auth Dependency

1. Create a `CanvasCreate` Pydantic model with `title` (1–80 chars), `width`/`height` (1–500), `style` (default `"abstract"`).
2. Create a `POST /canvases` route that accepts this model and returns `{"created": True, "canvas": ...}`.
3. Create a dependency `require_api_key` that reads a query param `api_key: str` and raises `401` unless it equals `"canvas-secret"`.
4. Protect the POST route with this dependency.

<details>
<summary>Solution</summary>

```python local
from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel, Field

app = FastAPI()

class CanvasCreate(BaseModel):
    title: str = Field(min_length=1, max_length=80)
    width: int = Field(gt=0, le=500)
    height: int = Field(gt=0, le=500)
    style: str = "abstract"

def require_api_key(api_key: str = ""):
    if api_key != "canvas-secret":
        raise HTTPException(status_code=401, detail="Invalid API key")
    return True

@app.post("/canvases")
def create_canvas(canvas: CanvasCreate, _auth: bool = Depends(require_api_key)):
    return {"created": True, "canvas": canvas.model_dump()}
```
</details>

**→ Challenge: Orders Behind a Key**

---

### Animlab: Canvas API Service
<!-- STATUS: DONE -->

Picture the route table lighting up as requests land:

```
GET    /health              -> 200 {"status": "ok"}
GET    /canvases/{id}       -> 200 {"id": 3}          | 404 if id < 1
GET    /canvases            -> 200 {"limit": 10, "sort": "newest"}
POST   /canvases            -> 201 {"created": true}  | 401 no api_key | 422 bad body
```

Each request travels down this table until it matches a path + method pair. Path params get pulled out and type-converted; query params fill in from the `?key=value` tail; the body gets parsed into your Pydantic model — all before your function body runs.

---

#### Canvas API

Use async handlers for the browser exercise. The grader sends requests directly to the app and starts each scenario with an empty store.

**→ Challenge: Canvas API**

##### Independent local extension

Build a separate FastAPI application in `canvas_api.py`. Use a virtual environment and install `fastapi uvicorn httpx pytest` with `python -m pip install`. Implement POST (201), list and detail GET (200), missing-resource GET (404), and DELETE (204 with an empty body). Accept words of length 1–50 and only box, star or line styles. IDs must not be reused after deletion.

Write integration tests in `test_canvas_api.py` using TestClient. Test invalid styles and empty words (422), the default style, each rendering style, ID uniqueness, deletion and lookup after deletion. Reset the in-memory store between tests. Run `python -m pytest -q` locally and retain the actual report.

### 12.3 Testing with TestClient
<!-- STATUS: DONE -->

#### Lesson

FastAPI ships with a built-in test client (`fastapi.testclient.TestClient`) built on `httpx`, so you can test your API without running a live server. It behaves like `requests` but talks directly to your ASGI app in-process.

```python local
# test_main.py
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_get_canvas_invalid_id():
    response = client.get("/canvases/0")
    assert response.status_code == 404

def test_create_canvas_requires_auth():
    response = client.post("/canvases", json={"title": "Sunset", "width": 100, "height": 100})
    assert response.status_code == 401
```

For routes with dependencies you don't want to hit for real (a database, a slow auth service), override them in tests:

```python local
app.dependency_overrides[require_api_key] = lambda: True

def test_create_canvas_with_override():
    response = client.post("/canvases", json={"title": "Sunset", "width": 100, "height": 100})
    assert response.status_code == 200

app.dependency_overrides.clear()
```

This swaps `require_api_key` for a fake only during tests — production code is untouched.

#### Exercise 12.3 — Full Test Suite for the Canvas Gallery API

Write `test_main.py` covering: health check, valid/invalid canvas id, GET list defaults vs custom params, POST without auth (401), POST with bad body (422), POST success (200), and one test using `dependency_overrides`.

<details>
<summary>Solution</summary>

```python local
from fastapi.testclient import TestClient
from main import app, require_api_key

client = TestClient(app)

def test_health():
    assert client.get("/health").json() == {"status": "ok"}

def test_get_canvas_valid():
    assert client.get("/canvases/5").json() == {"id": 5}

def test_get_canvas_invalid():
    assert client.get("/canvases/0").status_code == 404

def test_list_defaults():
    assert client.get("/canvases").json() == {"limit": 10, "sort": "newest"}

def test_list_custom():
    assert client.get("/canvases?limit=3&sort=oldest").json() == {"limit": 3, "sort": "oldest"}

def test_create_unauthorized():
    r = client.post("/canvases", json={"title": "A", "width": 10, "height": 10})
    assert r.status_code == 401

def test_create_invalid_body():
    r = client.post("/canvases?api_key=canvas-secret", json={"title": "", "width": 10, "height": 10})
    assert r.status_code == 422

def test_create_success():
    r = client.post("/canvases?api_key=canvas-secret", json={"title": "Sunset", "width": 100, "height": 100})
    assert r.status_code == 200
    assert r.json()["created"] is True

def test_create_with_override():
    app.dependency_overrides[require_api_key] = lambda: True
    r = client.post("/canvases", json={"title": "Sunset", "width": 100, "height": 100})
    assert r.status_code == 200
    app.dependency_overrides.clear()
```
</details>

**→ Challenge: Test the Whole API**

---

### 12.4 GraphQL
<!-- STATUS: DONE -->

#### Lesson

REST gives each resource its own URL and fixed shape. GraphQL flips that: one endpoint (`/graphql`), and the client specifies exactly which fields it wants back — avoiding over-fetching and under-fetching.

FastAPI doesn't include GraphQL natively — add it with `strawberry-graphql`, which uses the same type-hint style as Pydantic:

```bash
python -m pip install strawberry-graphql
```

```python local
# graphql_schema.py
import strawberry

@strawberry.type
class Canvas:
    id: int
    title: str
    width: int
    height: int

canvases_db = [
    Canvas(id=1, title="Sunset", width=200, height=100),
    Canvas(id=2, title="Ocean", width=150, height=150),
]

@strawberry.type
class Query:
    @strawberry.field
    def canvas(self, id: int) -> Canvas | None:
        return next((c for c in canvases_db if c.id == id), None)

    @strawberry.field
    def canvases(self) -> list[Canvas]:
        return canvases_db

schema = strawberry.Schema(query=Query)
```

Mount it onto the same FastAPI app — REST and GraphQL live side by side:

```python local
# main.py (append)
from strawberry.fastapi import GraphQLRouter
from graphql_schema import schema

app.include_router(GraphQLRouter(schema), prefix="/graphql")
```

A client POSTs to `/graphql`:

```graphql
{ canvas(id: 1) { title width } }
```

...and gets back exactly `{"data": {"canvas": {"title": "Sunset", "width": 200}}}` — nothing more.

**When to use which:** REST is simpler to cache, log, and rate-limit per route — the right default (and what Ch 14–18 assume). GraphQL earns its complexity when many different clients want different slices of the same data.

#### Exercise 12.4 — GraphQL Bridge for the Canvas Gallery

Define a Strawberry `Canvas` type mirroring `CanvasCreate`, add `canvas(id)` and `canvases()` query fields, mount at `/graphql`, and write a `TestClient` test asserting the response contains only requested fields.

<details>
<summary>Solution</summary>

```python local
# graphql_schema.py
import strawberry

@strawberry.type
class Canvas:
    id: int
    title: str
    width: int
    height: int
    style: str

canvases_db = [
    Canvas(id=1, title="Sunset", width=200, height=100, style="abstract"),
]

@strawberry.type
class Query:
    @strawberry.field
    def canvas(self, id: int) -> Canvas | None:
        return next((c for c in canvases_db if c.id == id), None)

    @strawberry.field
    def canvases(self) -> list[Canvas]:
        return canvases_db

schema = strawberry.Schema(query=Query)
```

```python
def test_graphql_canvas_query():
    query = "{ canvas(id: 1) { title width } }"
    r = client.post("/graphql", json={"query": query})
    data = r.json()["data"]["canvas"]
    assert data == {"title": "Sunset", "width": 200}
    assert "height" not in data
```
</details>

**→ Challenge: Only What You Ask For**

---

### Lab 12.5 — Workshop: Build your first HTTP API with FastAPI

> [!tip]
> This workshop was written for files on your PC. Examples run independently here. If an example needs earlier code, open **Choose earlier setup**, select the examples it needs and press **Run** or **Copy with setup**. Local imports are shown as comments. Blocks marked "Run on your PC" need Python installed locally.

**Your task** — Build an API that lists dishes and accepts an order. A customer chooses the dish and quantity. The server calculates the price. By the end you will build a second API from a blank file and explain each decision.

You should know functions, dictionaries, classes, exceptions and type hints. You can use the linked documentation throughout. Try the independent task without AI or the worked example.

#### 1. Decide what the client can know

Kavi changes the price of tea while an old menu is open on your phone. The phone shows 1,200 paise. The shop now charges 1,500. You choose two cups.

**Pause.** Write down the fields the phone should send. Which fields should the server decide? What would you show the customer if the price changed?

For this local exercise the server uses its current price. There is no payment. A real checkout should show the updated total and obtain confirmation before charging.

An HTTP client sends a request. A server listens for requests and returns a response. A **route** pairs a method and a path with a function. The method describes the action. The path identifies the resource. The decorator above a Python function registers that pairing when the module loads. FastAPI calls the function later, when a matching request arrives.

```text
Phone                    FastAPI                     Menu
  | GET /items/1            |                          |
  |------------------------>| find item 1 ------------>|
  |                         |<---------- tea, 1500 ----|
  |<--- 200 + public JSON --|                          |
  | POST /orders            |                          |
  | item 1, quantity 2 ---->| validate → look up price |
  |                         | multiply → save receipt  |
  |<--- 201 + receipt ------|                          |
```

Here is the second exchange with some transport headers omitted. The blank line separates headers from the body. The Content-Type header tells the reader how to interpret the body.

```http
POST /orders HTTP/1.1
Host: 127.0.0.1:8000
Content-Type: application/json

{"item_id":1,"quantity":2}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"order_id":1,"total_paise":3000}
```

| Where the value travels | Example | Question it answers |
| --- | --- | --- |
| Path | `/items/1` | Which dish? |
| Query string | `/items?max_paise=1300` | Which results should I see? |
| JSON body | `{"item_id":1,"quantity":2}` | What should be created? |

**Predict** — If no dish meets a price filter, should the collection disappear? How is that different from asking for one dish that does not exist?

#### 2. Make one request work

Use an empty directory and Python 3.12. In PowerShell, create and activate an isolated environment. On macOS or Linux use `python3 -m venv .venv` and `source .venv/bin/activate` for the first two steps.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install fastapi==0.168.3 pydantic==2.14.4 uvicorn httpx==0.29.0 pytest
```

Save this first version as **main.py**.

```python local
from fastapi import FastAPI

app = FastAPI()

@app.get("/items/{item_id}")
def read_item(item_id: int):
    return {"requested_id": item_id}
```

Start the server in that directory.

```powershell
python -m uvicorn main:app --reload
```

Here `main` means the file main.py and `app` is the object inside it. Open [the local API explorer](http://127.0.0.1:8000/docs). Expand GET, select **Try it out**, enter 7 and execute. Then open `http://127.0.0.1:8000/items/tea` directly in your browser.

**Trace it** — The first request returns a JSON number. The second returns 422 because the path value cannot be parsed as an integer. Add a print inside the function and repeat both requests. Which one reaches your print? Why would this first version accept a nonexistent item?

#### 3. Give the API a contract

Replace the entire contents of **main.py** with the next block. The development server reloads after you save. Refresh the explorer to see the new routes.

```python local
from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI()
menu = {
    1: {"id": 1, "name": "Tea", "price_paise": 1500, "cost_paise": 800},
    2: {"id": 2, "name": "Idli", "price_paise": 2500, "cost_paise": 1200},
}
orders = []

class PublicItem(BaseModel):
    id: int
    name: str
    price_paise: int

class Order(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    item_id: int = Field(gt=0)
    quantity: int = Field(ge=1, le=10)

class Receipt(BaseModel):
    order_id: int
    total_paise: int

def find_item(item_id: int):
    if item_id not in menu:
        raise HTTPException(status_code=404, detail="Item not found")
    return menu[item_id]

@app.get("/items", response_model=list[PublicItem])
def list_items(max_paise: int | None = Query(default=None, ge=0)):
    return [
        item for item in menu.values()
        if max_paise is None or item["price_paise"] <= max_paise
    ]

@app.get("/items/{item_id}", response_model=PublicItem)
def read_item(item_id: int):
    return find_item(item_id)

@app.post("/orders", status_code=201, response_model=Receipt)
def create_order(order: Order):
    item = find_item(order.item_id)
    total = item["price_paise"] * order.quantity
    receipt = Receipt(order_id=len(orders) + 1, total_paise=total)
    orders.append(receipt)
    return receipt
```

Read the code in the order a request takes through it.

1. **Match the route.** GET reads a resource. POST creates an order here. Using resource names makes the action clear from the method.
2. **Validate the input.** For the JSON body, strict mode rejects a string such as `"2"` where an integer is required. Extra fields are forbidden. A client-supplied price fails validation. Query parameters arrive as text and use separate parsing rules.
3. **Check the business facts.** A positive integer can still name a missing dish. Raising an exception stops execution before the append.
4. **Compute and save.** Multiplying integer paise avoids rounding fractional rupees. The list holds receipts only for this process.
5. **Shape the response.** The public model selects fields for the menu response. The internal cost stays out of the JSON. A response model cannot determine who is allowed to see a private record.

**Local limits** — Restarting the server clears orders. Concurrent requests can reuse a list-based ID. A repeated POST can create another order. This example has no sign-in, durable storage or stock reservations. Keep it on your own machine.

#### 4. Predict, run, investigate

Cover the next section. Write the expected status, response shape and change in receipt count for each row. Use the explorer to test them in sequence.

| Case | Request | Input |
| --- | --- | --- |
| A | GET /items | max_paise = 1000 |
| B | GET /items/99 | No body |
| C | POST /orders | `{"item_id":1,"quantity":2}` |
| D | POST /orders | `{"item_id":1,"quantity":0}` |
| E | POST /orders | `{"item_id":99,"quantity":1}` |
| F | POST /orders | `{"item_id":1,"quantity":2,"price_paise":1}` |

Inspect the response body for B and D. Both contain a detail field. Can the interface safely assume it is always a string?

**Check your reasoning**

A returns 200 and an empty list. The collection exists. B and E return 404 with a text detail. C returns 201 with a total of 3,000 paise and adds one receipt. D and F return 422 with validation details in a list. Only C should change the count.

| Status | Decision in an API |
| --- | --- |
| 200 | Return a successful result, including an empty list |
| 201 | A new resource was created |
| 400 | General client request error when a more precise response does not fit |
| 404 | The requested resource could not be found |
| 409 | Current state conflicts with the requested change, such as an already reserved seat |
| 422 | FastAPI rejected an input against the declared constraints |

The example implements 200, 201, 404 and 422. The other two are design choices to consider in later projects.

#### 5. Prove the failure path

Stop the server with Ctrl+C. Create **test_main.py** beside main.py. The test client calls the app in memory. It does not need a running server.

```python local
import pytest
from fastapi.testclient import TestClient
from main import app, orders

client = TestClient(app)

@pytest.fixture(autouse=True)
def clean_orders():
    orders.clear()

def test_public_menu():
    response = client.get("/items/1")
    assert response.status_code == 200
    assert response.json() == {"id": 1, "name": "Tea", "price_paise": 1500}
    assert client.get("/items?max_paise=1000").json() == []

def test_create():
    response = client.post("/orders", json={"item_id": 1, "quantity": 2})
    assert response.status_code == 201
    assert response.json() == {"order_id": 1, "total_paise": 3000}
    assert len(orders) == 1

@pytest.mark.parametrize("body, expected", [
    ({"item_id": 1, "quantity": 0}, 422),
    ({"item_id": 1, "quantity": 11}, 422),
    ({"item_id": 1, "quantity": "2"}, 422),
    ({"item_id": 1, "quantity": 2, "price_paise": 1}, 422),
    ({"item_id": 99, "quantity": 1}, 404),
])
def test_rejected_order(body, expected):
    response = client.post("/orders", json=body)
    assert response.status_code == expected
    assert orders == []
```

Run `python -m pytest -q`. Expect seven passing cases. The fixture clears the list before each case. Without isolation, the outcome of a test could depend on which test ran first.

With the tested dependencies, Starlette may print a deprecation warning about its HTTPX test client. Check the pass and failure counts separately from that warning.

**Break it deliberately** — Change `le=10` to `le=11`. Predict the failing case. Run the tests, read the assertion and restore the original limit. Now add cases for 1 and 10. Why could a function that rejects every order pass all five rejection checks?

**Debug a subtler mistake** — Change the filter comparison from `<=` to `<`. The supplied suite still passes. Write the smallest new test that catches the mistake, watch it fail, then fix the comparison. Explain why 1,000 was a weak test for this particular change.

#### 6. Independent assessment · Equipment loans

Close the example and start in a new folder. A school lends cameras and tripods. Each equipment type has a public name, a numeric ID, a count of available units and an internal storage location. Start with two cameras and zero tripods.

Before writing Python, draw one successful request and one failed request. Write pseudocode for how you decide whether inventory may change.

- Design a read route that lists the equipment without exposing storage locations.
- Design a creation route for loans. Accept only an equipment ID and a positive whole-number quantity.
- Distinguish an unknown type, an invalid quantity and insufficient availability. Explain each status choice.
- A successful loan reduces availability exactly once per accepted request. A rejected request must leave both stock and the loan list unchanged.
- Test a loan of both cameras followed by a request for one more. Also test a missing field, an unknown ID and a fractional quantity.
- Change the rule so a single loan may contain at most one camera. Which tests must change? Keep the inventory rule separate from the per-loan rule.

**Pass when** you can demonstrate the contract from a clean start, show the tests fail for a deliberately introduced error, repair it, and explain what would need to change before multiple staff members could safely use it at once.

**Recall tomorrow** — Without opening the code, sketch how a request reaches a function. Explain why valid input can still be refused, why an empty collection can be successful, and why an error status alone cannot prove that no data changed.

**References**

- [MDN HTTP status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
- [FastAPI request bodies](https://fastapi.tiangolo.com/tutorial/body/) and [response models](https://fastapi.tiangolo.com/tutorial/response-model/)
- [Pydantic strict mode](https://docs.pydantic.dev/latest/concepts/strict_mode/)
- [FastAPI testing](https://fastapi.tiangolo.com/tutorial/testing/)

**→ Challenge: The Server Sets the Price**

### 12.6 The Same API in Flask

**Flask** is older and smaller than FastAPI, and many companies still run it. It has no built-in validation or async-first design, but the ideas are the same: a route, a function, JSON in and out. Being able to read both makes you useful in more teams.

```python local
from flask import Flask, jsonify, request, abort

app = Flask(__name__)
ORDERS = {}

@app.get("/orders/<int:order_id>")
def get_order(order_id):
    order = ORDERS.get(order_id)
    if order is None:
        abort(404)
    return jsonify(order)

@app.post("/orders")
def create_order():
    data = request.get_json(silent=True) or {}
    item, qty = data.get("item"), data.get("qty")
    if not isinstance(item, str) or not isinstance(qty, int) or qty < 1:
        return jsonify(error="item (text) and qty (positive whole number) are required"), 422
    order_id = len(ORDERS) + 1
    ORDERS[order_id] = {"id": order_id, "item": item, "qty": qty}
    return jsonify(ORDERS[order_id]), 201

if __name__ == "__main__":
    app.run(debug=True)
```

Run it with `pip install flask` and `python app.py`, then open `http://127.0.0.1:5000/orders/1`.

| | FastAPI (Ch 12.1–12.5) | Flask |
|---|---|---|
| Route | `@app.get("/orders/{order_id}")` | `@app.get("/orders/<int:order_id>")` |
| Validation | Pydantic model, automatic 422 | write the checks yourself (or add Marshmallow) |
| Docs page | automatic at `/docs` | add a plugin |
| Async | built in | possible, but most Flask apps are synchronous |
| Templates (HTML pages) | Jinja2, optional | Jinja2 built in: `render_template("menu.html", items=items)` |
| Testing | `TestClient(app)` | `app.test_client()` |

```python local
def test_create_and_read():
    client = app.test_client()
    created = client.post("/orders", json={"item": "tea", "qty": 2})
    assert created.status_code == 201
    assert client.get(f"/orders/{created.json['id']}").json["item"] == "tea"
    assert client.post("/orders", json={"item": "tea"}).status_code == 422
```

> [!mistake]
> - `debug=True` in production shows your code and lets visitors run commands from the error page.
> - Trusting `request.json` without checks: Flask does not validate for you.

> [!ivlothaan]
> Same idea, different decorators. FastAPI validates for you; in Flask you write the checks.

> [!try]
> Add `DELETE /orders/<id>` that returns 204, or 404 when the order does not exist.

**→ Challenge: Check It Yourself**

---

### Challenges

**→ Challenge: Chapter 12 Knowledge Check — APIs with FastAPI**

<!-- STATUS: DONE -->
- [x] API Basics — GET routes and required query parameters
- [x] API Validator — covered by 12.2
- [x] Canvas API — in-memory request scenarios. Extend with Chapter 10's SQLAlchemy layer for persistence.
- [x] API Test Suite — covered by 12.3
- [x] GraphQL Bridge — covered by 12.4

---

### Independent assessment — Repair the Ticket Ledger

Find the starter’s bugs. Check invalid rows, duplicates and the order of accepted records. Work from the brief without hints. Pass every case, including edge cases, to earn assessment credit. This project is optional for course progression.

**→ Challenge: Repair the Ticket Ledger**

---

### Capstone — Kavi's Shop Backend (data layer)

Build the data layer behind a checkout button. Handle a second click, a competing order for the last item and a later refund.

| Rule | What to implement |
|---|---|
| Inventory | Validate every quantity and product before deducting stock. Never allow negative stock. |
| Checkout | Record each successful key once. Failed attempts may be retried. |
| Refund | Restore items and reverse the charge once without freeing the key. |
| Report | Return remaining stock, order records and net revenue in integer paise. |

**→ Challenge: Kavi's Shop Backend (data layer)**

---
