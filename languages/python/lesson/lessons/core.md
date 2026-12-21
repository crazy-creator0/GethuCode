# Python Core

## Chapter 5 — Functions: Advanced Techniques

**How to practise** — Open an exercise card to run a graded submission. Local practice uses your own Python environment and does not change your score. For local work, use Python 3.11 or newer and create a virtual environment with `python -m venv .venv`. Activate it before installing packages. Use scratch files and test databases throughout.

Concepts in this chapter: closures, `lambda`, `*args`/`**kwargs`, decorators, `@functools.wraps`, parametrized decorators, `@cache`, `functools.partial`

### Lab 5.1 — Closures: Functions Remember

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

### Lab 6.3 — Inheritance & Dataclasses

Inheritance shares behavior; `super()` calls the parent:

```python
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

### Animlab: Character Builder

Build a class hierarchy of game characters. Base class `Character` with properties for health/alive status, dunders for comparison, dataclass for stats. Subclasses `Warrior`, `Mage`, `Archer` each with unique attack styles. Render stats as ASCII art.

```python
class Character:
    @property
    def alive(self) -> bool: ...

    def __lt__(self, other): ...

@dataclass
class Stats: ...
```

**→ Challenge: Character Builder**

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

### Animlab: Type Safe Engine

Build a fully typed configuration engine. Protocol for renderable objects, TypedDict for config schemas, TypeVar for generic collections, Literal for constrained values.

```python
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

### Animlab: Directory Analyzer

Walk a directory tree with `Path.rglob('*')`. Count files and bytes by extension, then return a dictionary with overall totals and alphabetically sorted categories. If the root contains a file named `report.json`, include its parsed contents under `report_data`.

```python
def analyze_directory(root_dir: str) -> dict:
    """Summarize the files in root_dir and its subdirectories."""
```

**→ Challenge: Directory Analyzer**

---

**→ Challenge: Chapter 9 Knowledge Check — File I/O & Pathlib**

## Chapter 10 — SQL & Databases

Concepts in this chapter: `sqlite3`, parameterized queries, transactions, SQLAlchemy Core, SQLAlchemy ORM, Alembic migrations

### Lab 10.1 — SQLite: Embedded Database

SQLite requires no server — perfect for learning:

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

```python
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

---
**→ Challenge: Chapter 11 Knowledge Check — Testing with Pytest**

## Chapter 12 — Web APIs with FastAPI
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
