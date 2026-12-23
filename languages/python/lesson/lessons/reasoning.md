# Python — Explain the Result

**How to use this book.** Start after [functions and collections](#lab/python-foundation/3/3.1). Use paper to predict the output before pressing Run. Explain what would change if you edited one input. Then switch to the next lab and solve its different problem from scratch. These examples target the Python 3.12 browser runtime.

**Choose a route.** For analysis, read Chapters 4–7 and 15–16, then [Pandas joins](#lab/python-extras/28/28.2). For backend work, try Chapters 9–14 and 17, then [async services](#lab/python-web/13). For review, pick an unfamiliar task from Contents without rereading the experiment.

An assertion checks a claim. The starter deliberately raises an error until you replace its unfinished body. Keep the checks, run again and add your own counterexample. Lab completion is self-reported. These results do not award challenge points. Use the extra question after each task to schedule a review on this device.

## Chapter 1 — When two names share a value

[Python 3.12 · Copy operations](https://docs.python.org/3.12/library/copy.html)

### Lab 1.1 — Why did yesterday’s seating chart change?

**Predict first.** A classroom has three rows with two seats each. Predict how many seats turn blue. Draw a separate box for each list you think exists.

```python
rows = [["free"] * 2] * 3
rows[0][1] = "blue"
print(rows)
print(rows[0] is rows[1])

fresh = [["free"] * 2 for _ in range(3)]
fresh[0][1] = "blue"
print(fresh)
```

#### Go deeper: Explain the result

Multiplying the outer list repeats a reference to one row. One edit appears in all three places. A comprehension evaluates its expression on every iteration, allocating three rows. Inside a row, repeating the immutable string is fine because assigning a seat replaces one reference.

Equality asks whether two rows contain equal values. Identity asks whether they are the very same row. Two untouched rows in fresh compare equal but have different identities. Try both operators.

**A harder case.** A tuple can hold a list. With t = ([],), attempting t[0] += [1] extends that list before Python tries to assign the result back into the tuple. The assignment raises TypeError. The mutation has already happened. An exception alone does not guarantee rollback.

---

### Lab 1.2 — Snapshot a training log

Each key maps to a list of integer scores. Return an independent dictionary. A later edit in either direction must leave the other log unchanged.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def snapshot(log):
    raise NotImplementedError("Replace this line with your solution")

a = {"run": [2], "swim": []}
b = snapshot(a)
assert b == a and b is not a
b["run"].append(7)
a["swim"].append(4)
assert a["run"] == [2] and b["swim"] == []
assert snapshot({}) == {}
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def snapshot(log):
    return {sport: scores.copy() for sport, scores in log.items()}

a = {"run": [2], "swim": []}
b = snapshot(a)
assert b == a and b is not a
b["run"].append(7)
a["swim"].append(4)
assert a["run"] == [2] and b["swim"] == []
assert snapshot({}) == {}
print("Checks passed")
```

Copy the outer mapping and each mutable list. A shallow dictionary copy shares lists. For nested, mutable score objects, consider copy.deepcopy and decide whether intentional sharing must survive.

---

## Chapter 2 — Scope and name resolution

[Python 3.12 · Execution model](https://docs.python.org/3.12/reference/executionmodel.html)

### Lab 2.1 — An assignment that never runs

**Predict first.** A function reads the global limit and changes it only when reset is true. What happens when reset is false?

```python
limit = 8
def remaining(reset):
    if reset:
        limit = 10
    return limit

for flag in [True, False]:
    try:
        print(remaining(flag))
    except UnboundLocalError as error:
        print(type(error).__name__)
```

#### Go deeper: Explain the result

The assignment anywhere in the function makes limit local throughout that function unless declared otherwise. True binds the local name. False reaches the return without ever binding it. The global 8 still exists, but that expression asks for the local value.

Prefer an explicit parameter for an input. global permits rebinding a module name. nonlocal targets an existing name in an enclosing function. Mutating an object and rebinding its name are different actions. A nested function can append to an outer list without nonlocal, but assigning a new list to that name follows the binding rules.

---

### Lab 2.2 — Build a private running balance

Return a function that adds each incoming adjustment to its own running total and returns the updated total. Two returned functions must remain independent.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def balance(start):
    raise NotImplementedError("Replace this line with your solution")

a = balance(10)
b = balance(1)
assert a(0) == 10
assert b(-1) == 0
assert a(2) == 12
assert a(-20) == -8
assert b(5) == 5
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def balance(start):
    def update(delta):
        nonlocal start
        start += delta
        return start
    return update

a = balance(10)
b = balance(1)
assert a(0) == 10
assert b(-1) == 0
assert a(2) == 12
assert a(-20) == -8
assert b(5) == 5
print("Checks passed")
```

Each balance call creates a fresh enclosing binding. For an audit trail, a class that stores transactions may communicate the design more clearly.

---

## Chapter 3 — Time matters in a function

[Python 3.12 · Programming FAQ](https://docs.python.org/3.12/faq/programming.html)

### Lab 3.1 — Which value does a callback remember?

**Predict first.** A dashboard builds three buttons. A click should report the button number. First say whether the multiplication runs while the buttons are built or when they are pressed.

```python
def buttons():
    late = []
    fixed = []
    for n in range(3):
        late.append(lambda: n * 10)
        fixed.append(lambda n=n: n * 10)
    return late, fixed

a, b = buttons()
print([f() for f in a])
print([f() for f in b])
```

#### Go deeper: Explain the result

All three late functions look up the same enclosing variable when called. By then n is 2. Each fixed function instead has a default argument evaluated when that particular function is defined. The outputs are [20, 20, 20] and [0, 10, 20].

**Why defaults can also cause bugs.** A list used as a default is allocated once per function definition. Appending to it changes the object future calls receive. Use a default of None and create a list inside the function if every call needs fresh storage. Saving a reference to a list does not freeze its contents.

Try replacing the second lambda with a small factory function that accepts n and returns an inner function. Each factory call gets its own binding, and callers cannot override n by passing an argument to the callback.

---

### Lab 3.2 — Independent converters

Build a list of one-argument functions, one per multiplier. Call them after the loop finishes. A second batch must leave the first batch usable.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def converters(factors):
    raise NotImplementedError("Replace this line with your solution")

fs = converters([2, 0, -1])
assert len(fs) == 3
assert [f(5) for f in fs] == [10, 0, -5]
assert converters([]) == []
assert converters([3])[0](4) == 12
assert fs[0](7) == 14
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def converters(factors):
    def make(factor):
        def apply(value):
            return factor * value
        return apply
    return [make(k) for k in factors]

fs = converters([2, 0, -1])
assert len(fs) == 3
assert [f(5) for f in fs] == [10, 0, -5]
assert converters([]) == []
assert converters([3])[0](4) == 12
assert fs[0](7) == 14
print("Checks passed")
```

Every invocation of make introduces a new local factor. An alternative for this multiplication is functools.partial(operator.mul, k).

---

## Chapter 4 — Keys, equality and missing values

[Python 3.12 · Built-in types](https://docs.python.org/3.12/library/stdtypes.html)

### Lab 4.1 — Why did three records become one?

**Predict first.** A form accepts booleans, integers and floating-point values. Is a dictionary a safe way to count the three categories separately?

```python
counts = {}
for value in [True, 1, 1.0, False, 0]:
    counts[value] = counts.get(value, 0) + 1
print(len(counts), counts[1], counts[0])
print(True == 1, hash(True) == hash(1))
```

#### Go deeper: Explain the result

The two counts are 3 and 2. Equal numeric keys, including True and 1, address the same entry. Objects that compare equal must have matching hashes when hashable. A matching hash alone does not establish equality. To keep the input types distinct, try (type(value), value) as the key.

**Missing is a separate question.** A setting can be absent, explicitly cleared with None, disabled with False or set to zero. Using value or fallback collapses all four. Use key membership when absence matters. Another option is a private marker made with object() and an identity check.

---

### Lab 4.2 — Read a sensor override

Return "inherit" if the key is absent, "off" for an explicit None, and the supplied value otherwise. Do not insert any keys.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def override(settings, key):
    raise NotImplementedError("Replace this line with your solution")

s = {"a": None, "b": 0, "c": False, "d": ""}
assert override(s, "missing") == "inherit"
assert "missing" not in s
assert override(s, "a") == "off"
assert override(s, "b") == 0
assert override(s, "c") is False
assert override(s, "d") == ""
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def override(settings, key):
    absent = object()
    value = settings.get(key, absent)
    if value is absent:
        return "inherit"
    return "off" if value is None else value

s = {"a": None, "b": 0, "c": False, "d": ""}
assert override(s, "missing") == "inherit"
assert "missing" not in s
assert override(s, "a") == "off"
assert override(s, "b") == 0
assert override(s, "c") is False
assert override(s, "d") == ""
print("Checks passed")
```

Only this call holds the new marker. A test such as value == 0 would also match False. Use identity for the marker and None.

---

## Chapter 5 — Text, bytes and invisible differences

[Python 3.12 · Unicode normalization](https://docs.python.org/3.12/library/unicodedata.html)

### Lab 5.1 — Two spellings on a name badge

**Predict first.** A CSV uploaded from a phone contains a name that looks identical to the one already in the directory. Predict the lengths before printing.

```python
import unicodedata as u

a = "Caf\u00e9"
b = "Cafe\u0301"
print(a == b, len(a), len(b))
print(u.normalize("NFC", a) == u.normalize("NFC", b))
print(len(a.encode("utf-8")))
print("Straße".lower(), "Straße".casefold())
```

#### Go deeper: Explain the result

One spelling uses a single accented character and the other uses a base letter and a combining mark. Python counts code points in str, bytes in encoded data. Neither count always tells you the number of visible characters. NFC brings canonically equivalent sequences into a common form.

Case folding is designed for caseless matching. Decide which fields permit this operation. Keep the original display label. An identifier whose case is significant needs a different policy.

**At the file boundary.** Decode bytes once. If a UTF-8 export may begin with a byte order mark, utf-8-sig consumes the initial marker. Silently ignoring decoding errors can collapse distinct records.

---

### Lab 5.2 — Clean a header row

Decode UTF-8 bytes with an optional initial byte order mark. Trim outer whitespace, case-fold and normalize to NFC. Leave internal spaces alone.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def header(raw):
    raise NotImplementedError("Replace this line with your solution")

assert header(b"\xef\xbb\xbf City ") == "city"
assert header(" Cafe\u0301 ".encode()) == "café"
assert header("Straße".encode()) == "strasse"
assert header(b"A  B") == "a  b"
assert header(b"") == ""
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def header(raw):
    import unicodedata
    label = raw.decode("utf-8-sig").strip().casefold()
    return unicodedata.normalize("NFC", label)

assert header(b"\xef\xbb\xbf City ") == "city"
assert header(" Cafe\u0301 ".encode()) == "café"
assert header("Straße".encode()) == "strasse"
assert header(b"A  B") == "a  b"
assert header(b"") == ""
print("Checks passed")
```

Decode before using text methods. If two columns now have the same header, report the collision before constructing a dictionary.

---

## Chapter 6 — Numbers with a contract

[Python 3.12 · Decimal arithmetic](https://docs.python.org/3.12/library/decimal.html)

### Lab 6.1 — Why can a small signal disappear?

**Predict first.** A sensor reports a large positive adjustment, a tiny signal and an offset. What should remain? Try shifting the small signal to the end.

```python
import math
from decimal import Decimal

data = [1e16, 1.0, -1e16]
total = 0.0
for x in data:
    total += x
print(total, math.fsum(data))
print(Decimal("0.1") == Decimal(0.1))
print(math.isclose(0.0, 1e-10, abs_tol=1e-9))
```

#### Go deeper: Explain the result

Adding 1 to this large float rounds back to the same representable value. Cancelling the two large numbers then gives zero. fsum tracks partial sums to preserve more information. A more accurate sum cannot recover precision lost before data reached it.

Decimal constructed from a string reads the decimal digits. Passing a float converts the binary approximation already present. Choose units and rounding rules first. Near zero, relative tolerance alone may reject a tiny residual, so pick an absolute tolerance in the units of your instrument.

---

### Lab 6.2 — Round a label once

A scale sends decimal text in grams. Return text with exactly two decimal places. For exact halves round away from zero. Accept finite readings of ordinary size.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def label(text):
    raise NotImplementedError("Replace this line with your solution")

assert label("2.675") == "2.68"
assert label("-1.005") == "-1.01"
assert label("0") == "0.00"
assert label("3.104") == "3.10"
assert label("3.105") == "3.11"
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def label(text):
    from decimal import Decimal, ROUND_HALF_UP
    rounded = Decimal(text).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    return format(rounded, ".2f")

assert label("2.675") == "2.68"
assert label("-1.005") == "-1.01"
assert label("0") == "0.00"
assert label("3.104") == "3.10"
assert label("3.105") == "3.11"
print("Checks passed")
```

quantize sets the decimal place and tie policy. Formatting preserves trailing zeros. With a half-even policy, 1.005 would round to 1.00.

---

## Chapter 7 — One pass through a stream

[Python 3.12 · Iterator building blocks](https://docs.python.org/3.12/library/itertools.html)

### Lab 7.1 — Where did the first record go?

**Predict first.** A preview displays the first row and an export should include it too. Predict what remains after preview.

```python
from itertools import chain, tee

stream = iter([4, 8, 9])
first = next(stream)
print(first, list(chain([first], stream)))
print(list(stream))

a, b = tee(iter([10, 20, 30]))
print(next(a), next(a), next(b))
print(list(b))
```

#### Go deeper: Explain the result

An iterable supplies an iterator. Calling iter on an iterator normally returns the same iterator at its current position. next consumes one item. chain places the previewed item before the remaining stream. It cannot rewind the original.

tee gives consumers separate positions by retaining items until the slower consumer advances. A large gap can cost almost as much memory as saving the entire input. If only one result is needed, a single pass is often simpler.

**Another form of iter.** iter(reader, sentinel) calls reader repeatedly and stops when the returned value equals the sentinel. For a binary stream, an empty bytes object signals the end.

---

### Lab 7.2 — Read in small pieces

Count bytes before end of input by repeatedly calling read() with no arguments. Stop on empty bytes. Never ask for another piece after that.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def byte_count(read):
    raise NotImplementedError("Replace this line with your solution")

def reader(parts):
    return iter(parts).__next__

assert byte_count(reader([b""])) == 0
assert byte_count(reader([b"a", b""])) == 1
assert byte_count(reader([b"12", b"34", b""])) == 4
assert byte_count(reader([bytes([0]), b"", b"x"])) == 1
assert byte_count(reader(["é".encode(), b""])) == 2
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def byte_count(read):
    return sum(len(block) for block in iter(read, b""))

def reader(parts):
    return iter(parts).__next__

assert byte_count(reader([b""])) == 0
assert byte_count(reader([b"a", b""])) == 1
assert byte_count(reader([b"12", b"34", b""])) == 4
assert byte_count(reader([bytes([0]), b"", b"x"])) == 1
assert byte_count(reader(["é".encode(), b""])) == 2
print("Checks passed")
```

iter calls read for you. A while loop is a good alternative when each piece needs separate validation or error reporting.

---

## Chapter 8 — Buffers and borrowed data

[Python 3.12 · Binary sequence types](https://docs.python.org/3.12/library/stdtypes.html)

### Lab 8.1 — Did the image crop copy pixels?

**Predict first.** An editor needs a window over a byte buffer. Predict which edits affect the source.

```python
pixels = bytearray([10, 20, 30, 40])
copied = pixels[1:3]
with memoryview(pixels)[1:3] as window:
    window[0] = 99
    print(list(window), list(copied))
print(list(pixels))
```

#### Go deeper: Explain the result

bytes is immutable. bytearray allows individual byte changes. A slice of this bytearray makes a separate buffer. A memoryview slice refers to the original storage, so the second pixel is now 99. Index 0 in the view corresponds to index 1 in the source.

A live view can prevent a bytearray from resizing. The with block releases this view on exit. A small retained view can also keep a large buffer alive. Make a copy when the result must survive independently.

---

### Lab 8.2 — Decode a two-byte field

Read an unsigned, big-endian number from the first two bytes of a bytes or bytearray object. Ignore trailing bytes. Return None when the field is incomplete.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def field(packet):
    raise NotImplementedError("Replace this line with your solution")

assert field(b"") is None
assert field(b"x") is None
assert field(bytes([0, 0])) == 0
assert field(bytes([1, 0, 8])) == 256
assert field(bytearray([255, 255])) == 65535
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def field(packet):
    if len(packet) < 2:
        return None
    with memoryview(packet) as view:
        return int.from_bytes(view[:2], "big")

assert field(b"") is None
assert field(b"x") is None
assert field(bytes([0, 0])) == 0
assert field(bytes([1, 0, 8])) == 256
assert field(bytearray([255, 255])) == 65535
print("Checks passed")
```

In big-endian order the first byte has weight 256. For a two-byte field a plain slice is often clearer. A view becomes useful when processing many large regions.

---

## Chapter 9 — How operators choose a method

[Python 3.12 · Special method lookup](https://docs.python.org/3.12/reference/datamodel.html)

### Lab 9.1 — What happens when addition declines?

**Predict first.** For two unrelated classes Python can ask the right operand for help. Follow the printed method names.

```python
class Left:
    def __add__(self, other):
        print("left tried")
        return NotImplemented

class Right:
    def __radd__(self, other):
        print("right tried")
        return 42

print(Left() + Right())
```

#### Go deeper: Explain the result

NotImplemented is a special return value that lets Python try another supported operation. Raising NotImplementedError would interrupt the calculation. If neither side supports addition the expression raises TypeError. A strict subclass on the right can have priority for a distinct reflected method.

For += Python first looks for in-place addition via __iadd__. Without support it can fall back to ordinary addition and bind the result. Compare the shared list in Chapter 1.

**Why int is too permissive for an index.** int(2.9) truncates, while operator.index asks for an exact integer through __index__. Slices use that distinction.

---

### Lab 9.2 — Validate a page position

Accept objects supporting the integer index protocol. Reject booleans, floats, strings and negative indices with None. Preserve zero.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def position(value):
    raise NotImplementedError("Replace this line with your solution")

class Page:
    def __index__(self):
        return 7

assert position(Page()) == 7
assert position(0) == 0
assert position(-1) is None
assert position(True) is None
assert position(2.0) is None
assert position("2") is None
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def position(value):
    from operator import index
    if isinstance(value, bool):
        return None
    try:
        n = index(value)
    except TypeError:
        return None
    return n if n >= 0 else None

class Page:
    def __index__(self):
        return 7

assert position(Page()) == 7
assert position(0) == 0
assert position(-1) is None
assert position(True) is None
assert position(2.0) is None
assert position("2") is None
print("Checks passed")
```

bool is an int subclass. Reject it deliberately when the domain forbids flags. Calling index delegates to an object that promises an exact integer.

---

## Chapter 10 — Behind the dot

[Python 3.12 · Descriptor guide](https://docs.python.org/3.12/howto/descriptor.html)

### Lab 10.1 — How does a method know its owner?

**Predict first.** A function stored on a class can act differently when accessed through an instance. Predict the two calls.

```python
class Runner:
    def __init__(self, name):
        self.name = name

    def greet(self):
        return "Hello " + self.name

r = Runner("Maya")
saved = r.greet
print(saved(), Runner.greet(r))
print(saved.__self__ is r)
print(saved.__func__ is Runner.greet)
```

#### Go deeper: Explain the result

Access through r produces a bound method that remembers both a function and an instance. That is where self comes from. Ordinary Python functions implement the descriptor protocol through __get__.

A descriptor is an object on a class that controls attribute access. One with __set__ or __delete__ as well as __get__ takes precedence over an instance dictionary entry. A normal method can be shadowed by an instance attribute. A property can protect the name even with no setter.

Use a property for one computed attribute. A descriptor becomes attractive when several attributes need the same lookup rule. __set_name__ tells it which attribute name the class assigned.

---

### Lab 10.2 — Build a reusable default

Return a descriptor for use on a class. Return the fallback until that instance receives its own value. Give each attribute its own storage. Access on the class should return the descriptor.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def setting(default):
    raise NotImplementedError("Replace this line with your solution")

class Preferences:
    volume = setting(5)
    light = setting(8)

a, b = Preferences(), Preferences()
assert a.volume == 5 and a.light == 8
a.volume = 0
assert a.volume == 0 and b.volume == 5
assert a.light == 8
a.light = None
assert a.light is None
assert Preferences.volume is vars(Preferences)["volume"]
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def setting(default):
    class Setting:
        def __set_name__(self, owner, name):
            self.name = name

        def __get__(self, obj, owner=None):
            if obj is None:
                return self
            return vars(obj).get(self.name, default)

        def __set__(self, obj, value):
            vars(obj)[self.name] = value
    return Setting()

class Preferences:
    volume = setting(5)
    light = setting(8)

a, b = Preferences(), Preferences()
assert a.volume == 5 and a.light == 8
a.volume = 0
assert a.volume == 0 and b.volume == 5
assert a.light == 8
a.light = None
assert a.light is None
assert Preferences.volume is vars(Preferences)["volume"]
print("Checks passed")
```

Storing current values on the shared descriptor would mix instances. This example needs an instance dictionary and assumes immutable defaults. Classes with only slots need a different storage plan.

---

## Chapter 11 — Type hints and runtime boundaries

[Python 3.12 · Python type hints](https://docs.python.org/3.12/library/typing.html)

### Lab 11.1 — Why did a typed function repeat a word?

**Predict first.** A caller passes text to a function annotated for integers. Which line performs validation?

```python
def twice(n: int) -> int:
    return n * 2

print(twice(3))
print(twice("3"))
print(isinstance(True, int))
try:
    print(isinstance([1], list[int]))
except TypeError as error:
    print(type(error).__name__)
```

#### Go deeper: Explain the result

Annotations describe an intended interface to readers and tools. Python executes the operation available on the value it receives. For text, multiplication repeats the string. A static checker can flag the call before execution.

A parameterized list hint is not a runtime element check. Validate the container and inspect the elements at an untrusted boundary. Choose a policy for booleans, numeric strings and subclasses before writing the condition. Converting everything to int can silently turn a float into a different value.

---

### Lab 11.2 — Validate chart data

Accept an actual list of built-in integers, including an empty list. Reject booleans, floats, text, tuples and mixed lists. Return a boolean without changing the input.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def valid(sample):
    raise NotImplementedError("Replace this line with your solution")

assert valid([]) is True
assert valid([-2, 0, 5]) is True
assert valid([1, True]) is False
assert valid([2.0]) is False
assert valid(("3",)) is False
assert valid(None) is False
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def valid(sample):
    return type(sample) is list and all(type(x) is int for x in sample)

assert valid([]) is True
assert valid([-2, 0, 5]) is True
assert valid([1, True]) is False
assert valid([2.0]) is False
assert valid(("3",)) is False
assert valid(None) is False
print("Checks passed")
```

The strict type checks implement this particular contract. isinstance is preferable when subclasses must be accepted. all returns True on empty input because no element fails.

---

## Chapter 12 — Imports and test doubles

[Python 3.12 · Import system](https://docs.python.org/3.12/reference/import.html)

### Lab 12.1 — Why did the patch miss?

**Predict first.** A test temporarily replaces a function on its module. Which name still points to the original function?

```python
import math
import sys
from math import sqrt

print(sys.modules["math"] is math)
original = math.sqrt
try:
    math.sqrt = lambda n: 99
    print(math.sqrt(9), sqrt(9))
finally:
    math.sqrt = original
print(math.sqrt(9))
```

#### Go deeper: Explain the result

The import system normally reuses the module in sys.modules. The first call looks up sqrt on that module at call time. The second uses a separate name bound at import time. Changing the module attribute cannot rebind the second name.

In a test, replace the name the code actually looks up. Changing a shared module can affect unrelated callers, so prefer a short patch scope or inject a dependency. The example restores the original even if a call raises.

A default argument such as lookup=math.sqrt would also capture the earlier function. A default of None and a lookup in the body gives a different timing contract.

---

### Lab 12.2 — Test a clock without waiting

Given the start time and a zero-argument clock function, return elapsed time, clamped to zero if the supplied reading is earlier. Read exactly once.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def elapsed(start, clock):
    raise NotImplementedError("Replace this line with your solution")

events = []
def clock():
    events.append("read")
    return 12

assert elapsed(9, clock) == 3
assert events == ["read"]
assert elapsed(12, lambda: 12) == 0
assert elapsed(20, lambda: 10) == 0
assert elapsed(1.5, lambda: 2) == 0.5
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def elapsed(start, clock):
    now = clock()
    return max(0, now - start)

events = []
def clock():
    events.append("read")
    return 12

assert elapsed(9, clock) == 3
assert events == ["read"]
assert elapsed(12, lambda: 12) == 0
assert elapsed(20, lambda: 10) == 0
assert elapsed(1.5, lambda: 2) == 0.5
print("Checks passed")
```

The test owns the clock. For measuring actual durations supply time.monotonic and use the same clock for start. The clamp is a policy choice for this exercise.

---

## Chapter 13 — Cleaning up after failure

[Python 3.12 · Context manager utilities](https://docs.python.org/3.12/library/contextlib.html)

### Lab 13.1 — Three resources, one failed job

**Predict first.** A data pipeline opens inputs one by one. Imagine that opening a third one fails. Predict which cleanup actions run first.

```python
from contextlib import ExitStack

events = []
try:
    with ExitStack() as stack:
        for name in ["first", "second"]:
            stack.callback(events.append, "close " + name)
        raise ValueError("bad header")
except ValueError as error:
    error.add_note("while reading batch 7")
    print(error, error.__notes__)
print(events)
```

#### Go deeper: Explain the result

ExitStack unwinds callbacks in reverse order. Register each successful acquisition immediately. A later failure still releases earlier resources. For actual context managers use stack.enter_context. A normal with statement is simpler when you know how many resources you need.

add_note attaches context while preserving the exception type. A bare raise inside except continues the same failure. When translating between layers, raise NewError(...) from error preserves the original cause. Avoid copying sensitive record contents into diagnostics.

---

### Lab 13.2 — Keep the cause

Convert an input to an integer. Translate only ValueError to a new ValueError with message "bad count". Preserve the original exception as the explicit cause. Let TypeError propagate.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def count(text):
    raise NotImplementedError("Replace this line with your solution")

assert count("0") == 0
assert count(" -2 ") == -2
for bad in ["", "two"]:
    try:
        count(bad)
    except ValueError as error:
        assert str(error) == "bad count"
        assert isinstance(error.__cause__, ValueError)
    else:
        raise AssertionError("accepted invalid input")
try:
    count(None)
except TypeError:
    pass
else:
    raise AssertionError("lost TypeError")
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def count(text):
    try:
        return int(text)
    except ValueError as error:
        raise ValueError("bad count") from error

assert count("0") == 0
assert count(" -2 ") == -2
for bad in ["", "two"]:
    try:
        count(bad)
    except ValueError as error:
        assert str(error) == "bad count"
        assert isinstance(error.__cause__, ValueError)
    else:
        raise AssertionError("accepted invalid input")
try:
    count(None)
except TypeError:
    pass
else:
    raise AssertionError("lost TypeError")
print("Checks passed")
```

Keep the try block narrow. Otherwise an unrelated ValueError in a later calculation could appear as a parsing failure.

---

## Chapter 14 — Asynchronous work and ownership

[Python 3.12 · Tasks and cancellation](https://docs.python.org/3.12/library/asyncio-task.html)

### Lab 14.1 — Creating work versus running it

**Predict first.** Before pressing Run, predict what appears in the events list after creating a coroutine and after awaiting it. This editor supports top-level await. In a local script put the caller inside async def main() and call asyncio.run(main()).

```python
import asyncio
events = []

async def fetch():
    events.append("started")
    try:
        await asyncio.sleep(0)
        return 7
    finally:
        events.append("cleanup")

job = fetch()
print(list(events))
print(await job)
print(events)
```

#### Go deeper: Explain the result

Calling an async function creates a coroutine object. Its body begins when driven by await or a scheduled task. The first list is empty. sleep(0) gives other work a chance to proceed. The finally block runs before the value reaches the caller.

A task can be cancelled while suspended. Use finally to release owned resources. If you catch CancelledError to log it, generally raise it again. A TaskGroup waits for its children when leaving the block and handles sibling cancellation when one fails with an ordinary exception.

Concurrency does not guarantee parallel execution. A long CPU loop without a suspension point can still delay everything else on the same event loop.

---

### Lab 14.2 — Collect results in input order

Write an async function accepting a list of zero-argument async functions. Start them in one TaskGroup and return their results in input order. A faster second function should not take the first result slot.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
async def collect(jobs):
    raise NotImplementedError("Replace this line with your solution")

import asyncio

async def run_checks():
    gate = asyncio.Event()
    async def first():
        await gate.wait()
        return "a"
    async def second():
        gate.set()
        return "b"
    assert await collect([]) == []
    assert await collect([second]) == ["b"]
    gate.clear()
    async with asyncio.timeout(2):
        assert await collect([first, second]) == ["a", "b"]
    assert await collect([second, second]) == ["b", "b"]
    assert await collect([first]) == ["a"]

await run_checks()
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
async def collect(jobs):
    import asyncio
    async with asyncio.TaskGroup() as group:
        tasks = [group.create_task(job()) for job in jobs]
    return [task.result() for task in tasks]

import asyncio

async def run_checks():
    gate = asyncio.Event()
    async def first():
        await gate.wait()
        return "a"
    async def second():
        gate.set()
        return "b"
    assert await collect([]) == []
    assert await collect([second]) == ["b"]
    gate.clear()
    async with asyncio.timeout(2):
        assert await collect([first, second]) == ["a", "b"]
    assert await collect([second, second]) == ["b", "b"]
    assert await collect([first]) == ["a"]

await run_checks()
print("Checks passed")
```

The first function waits for the second. A sequential loop would stall until the timeout. The list keeps creation order regardless of completion order. On successful exit all results are ready.

---

## Chapter 15 — Data that looks cleaner than it is

[Python 3.12 · CSV reader](https://docs.python.org/3.12/library/csv.html)

### Lab 15.1 — When a comma belongs to a value

**Predict first.** A museum exports visitor records. Predict the number of fields. Check the difference between a blank field, zero and a missing column.

```python
import csv
from io import StringIO

data = 'place,count\n"Hall, East",0\nWest,\nNorth\n'
for row in csv.DictReader(StringIO(data)):
    print(row["place"], repr(row["count"]))
```

#### Go deeper: Explain the result

Splitting at every comma breaks a quoted place name. DictReader treats the header row as keys. It returns the string "0", an empty string and then None for the missing final field. Decide which differences matter before converting types.

In a real file use open(path, newline="", encoding="utf-8-sig") when the export may contain a leading marker. A CSV parser understands quoted line breaks. Counting physical lines can overstate the number of records.

**A reporting decision.** If two sites report 0 and 8 while a third site has no reading, averaging the known sites gives 4. Filling the third with zero gives about 2.67. State the denominator with the result.

---

### Lab 15.2 — Report the denominator

Accept an iterable of integer strings, blanks and None. Ignore missing or whitespace-only entries. Return (sum, number of known entries). Count zero as known. Let malformed numbers raise ValueError.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def observed(values):
    raise NotImplementedError("Replace this line with your solution")

assert observed([]) == (0, 0)
assert observed(["0"]) == (0, 1)
assert observed([" ", None]) == (0, 0)
assert observed(iter([" 8 ", "", "0", None])) == (8, 2)
try:
    observed(["oops"])
except ValueError:
    pass
else:
    raise AssertionError("malformed value ignored")
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def observed(values):
    total = known = 0
    for raw in values:
        if raw is None or not raw.strip():
            continue
        total += int(raw)
        known += 1
    return total, known

assert observed([]) == (0, 0)
assert observed(["0"]) == (0, 1)
assert observed([" ", None]) == (0, 0)
assert observed(iter([" 8 ", "", "0", None])) == (8, 2)
try:
    observed(["oops"])
except ValueError:
    pass
else:
    raise AssertionError("malformed value ignored")
print("Checks passed")
```

Keep both numbers so reports can be combined. If known is zero, the mean is undefined. Returning zero for that mean would invent a measurement.

---

## Chapter 16 — SQL when correct totals become wrong

[Python 3.12 · SQLite in Python](https://docs.python.org/3.12/library/sqlite3.html)

[Trace the matching rows](./backend/visual-sql.html#join) · [See how EXISTS avoids duplicates](./backend/visual-sql.html#exists)

### Lab 16.1 — A join multiplied my revenue

**Predict first.** A library shop records one sale per receipt and zero or more tags per receipt. The two receipts are worth 50 each. Predict the row count, the sum, and the sum of distinct amounts.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE sales(id INTEGER PRIMARY KEY, amount INTEGER);
CREATE TABLE tags(sale_id INTEGER, tag TEXT);
INSERT INTO sales VALUES (1,50),(2,50);
INSERT INTO tags VALUES (1,'gift'),(1,'local');
""")
joined = " FROM sales s LEFT JOIN tags t ON t.sale_id=s.id"
print(db.execute("SELECT s.id, amount, tag" + joined +
                 " ORDER BY s.id, tag").fetchall())
print(db.execute("SELECT COUNT(*), SUM(amount), SUM(DISTINCT amount)" +
                 joined).fetchone())
print(db.execute("SELECT SUM(amount) FROM sales").fetchone())
db.close()
```

#### Go deeper: Explain the result

Before joining, one row means one sale. Afterwards it means a sale paired with a matching tag, plus a placeholder for an unmatched sale. Sale 1 appears twice. Sale 2 appears once with a NULL tag. Three rows sum to 150. DISTINCT on the amount collapses the two different receipts into one value of 50. The correct total is 100.

**Choose the unit first.** For all revenue read sales alone. To find sales with at least one qualifying tag, use EXISTS. To attach counts, aggregate tags by sale_id before joining. In Pandas, validate="many_to_one" on a merge can catch repeated keys on the lookup side.

Try moving a tag condition from ON to WHERE. A condition in WHERE that requires a specific tag also removes unmatched sales.

---

### Lab 16.2 — One vote per receipt

Return a SQL string for the tables above. Return one cell containing total revenue for sales with a tag matching the bound ? parameter. Empty results must produce zero. Repeated tags count once per receipt.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def query():
    raise NotImplementedError("Replace this line with your solution")

import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE sales(id INTEGER PRIMARY KEY, amount INTEGER);
CREATE TABLE tags(sale_id INTEGER, tag TEXT);
""")
def total(tag):
    return db.execute(query(), (tag,)).fetchall()

assert total("a") == [(0,)]
db.executescript("""
INSERT INTO sales VALUES (1,50),(2,50),(3,90);
INSERT INTO tags VALUES (1,'a'),(1,'a'),(1,'b'),(2,'a');
""")
assert total("a") == [(100,)]
assert total("b") == [(50,)]
assert total("missing") == [(0,)]
assert total("A") == [(0,)]
db.close()
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def query():
    return """
    SELECT COALESCE(SUM(s.amount), 0)
    FROM sales AS s
    WHERE EXISTS (
        SELECT 1 FROM tags AS t
        WHERE t.sale_id = s.id AND t.tag = ?
    )
    """

import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE sales(id INTEGER PRIMARY KEY, amount INTEGER);
CREATE TABLE tags(sale_id INTEGER, tag TEXT);
""")
def total(tag):
    return db.execute(query(), (tag,)).fetchall()

assert total("a") == [(0,)]
db.executescript("""
INSERT INTO sales VALUES (1,50),(2,50),(3,90);
INSERT INTO tags VALUES (1,'a'),(1,'a'),(1,'b'),(2,'a');
""")
assert total("a") == [(100,)]
assert total("b") == [(50,)]
assert total("missing") == [(0,)]
assert total("A") == [(0,)]
db.close()
print("Checks passed")
```

EXISTS answers a yes-or-no question for each sale. It cannot duplicate the outer row. COALESCE converts an empty sum to zero. An alternative joins a subquery of distinct matching sale IDs.

---

## Chapter 17 — State, caching and measurement

[Python 3.12 · Function tools and caching](https://docs.python.org/3.12/library/functools.html)

### Lab 17.1 — A fast function that goes stale

**Predict first.** A path planner caches travel times by route. Predict how often the calculation runs and what the second caller sees.

```python
from functools import lru_cache

minutes = {"east": 15}
@lru_cache(maxsize=2)
def travel(route):
    print("calculating")
    return minutes[route]

print(travel("east"))
minutes["east"] = 22
print(travel("east"))
print(travel.cache_info())
travel.cache_clear()
print(travel("east"))
```

#### Go deeper: Explain the result

The cache sees only arguments. Updating the dictionary did not change the key. The second caller receives 15. Clearing causes a fresh calculation of 22. Include a revision in the key when the underlying dataset is versioned, or choose explicit invalidation.

Caches retain references to arguments and results. A caller can corrupt future answers by changing a cached mutable result. Prefer immutable results where practical. A bounded cache limits entries, not necessarily bytes.

**Measure the right thing.** Compare a cold call with repeated warm calls separately. Record input size and cache hits. On a local Python build with tracemalloc available, start tracing before the workload, take snapshots before and after, then compare by line. Retained Python allocations and total process memory are different measurements.

---

### Lab 17.2 — Never leak a saved list

Build a lookup function from a dictionary whose values are lists of strings. Capture a snapshot at creation. Each lookup must return a fresh list. Unknown keys get an empty list.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def lookup(table):
    raise NotImplementedError("Replace this line with your solution")

source = {"a": ["red"], "b": []}
get = lookup(source)
source["a"].append("blue")
assert get("a") == ["red"]
get("a").clear()
assert get("a") == ["red"]
assert get("b") == []
assert get("x") == []
assert get("b") is not get("b")
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def lookup(table):
    saved = {k: tuple(v) for k, v in table.items()}
    def read(key):
        return list(saved.get(key, ()))
    return read

source = {"a": ["red"], "b": []}
get = lookup(source)
source["a"].append("blue")
assert get("a") == ["red"]
get("a").clear()
assert get("a") == ["red"]
assert get("b") == []
assert get("x") == []
assert get("b") is not get("b")
print("Checks passed")
```

Freeze the snapshot once. A fresh outer list protects future lookups because these elements are immutable strings. Larger objects may require a different contract.

---

## Chapter 18 — Testing a rule beyond the example

[Python 3.12 · Testing tools](https://docs.python.org/3.12/library/unittest.html)

### Lab 18.1 — How a passing test can mislead

**Predict first.** Two functions appear to reverse a sequence. Each passes a test that reverses twice. Can you find a property that separates them?

```python
def pretend(xs):
    return xs[:]

def reverse(xs):
    return xs[::-1]

for fn in [pretend, reverse]:
    sample = [1, 2, 3]
    print(fn(fn(sample)) == sample)
    print(fn(sample)[0] == sample[-1])
```

#### Go deeper: Explain the result

Reversing twice restores the input. The identity operation also satisfies this property. A palindrome would even hide the mistake in a direct example. Choose an asymmetric case and a second independent rule.

A useful test plan includes empty input, a single value, a boundary, repeated values, a counterexample for a likely mistake and a check that inputs remain intact. When exact answers are hard to calculate, compare a fast approach against a deliberately simple one on small inputs.

---

### Lab 18.2 — Audit a distinct-values function

Return True if a candidate passes your sample suite for keeping the first occurrence of each integer in order without mutating its input. Reject wrong results, mutation and ordinary exceptions. The candidate is trusted code under test.

**Your turn.** Replace the raise line inside the function. Run the checks before opening the solution.

```python
def audit(candidate):
    raise NotImplementedError("Replace this line with your solution")

def good(xs):
    return list(dict.fromkeys(xs))

def mutates(xs):
    result = good(xs)
    xs.clear()
    return result

assert audit(good) is True
assert audit(lambda xs: sorted(set(xs))) is False
assert audit(lambda xs: xs) is False
assert audit(mutates) is False
assert audit(lambda xs: [xs[0]]) is False
assert audit(lambda xs: good(xs) if xs else [0]) is False
print("Checks passed")
```

#### Go deeper: Compare one working approach

```python
def audit(candidate):
    for values in [[], [0], [3, 1, 3, 2], [-1, -1, 0]]:
        sample = values.copy()
        expected = []
        for x in values:
            if x not in expected:
                expected.append(x)
        try:
            actual = candidate(sample)
        except Exception:
            return False
        if actual != expected or sample != values:
            return False
    return True

def good(xs):
    return list(dict.fromkeys(xs))

def mutates(xs):
    result = good(xs)
    xs.clear()
    return result

assert audit(good) is True
assert audit(lambda xs: sorted(set(xs))) is False
assert audit(lambda xs: xs) is False
assert audit(mutates) is False
assert audit(lambda xs: [xs[0]]) is False
assert audit(lambda xs: good(xs) if xs else [0]) is False
print("Checks passed")
```

The slow reference is easy to inspect. Catching exceptions is appropriate here because reporting candidate failure is this function's job. A finite suite cannot prove correctness for every possible input.

---
