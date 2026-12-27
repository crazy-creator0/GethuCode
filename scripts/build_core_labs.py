"""One exercise for every lab of Python Core that had none: python scripts/build_core_labs.py .

Needs sqlalchemy. Every solution must pass, every starter and every `wrong` change must fail.
"""
import asyncio
import sys
from exercise_builder import add_lab, main

SPECS = []


def lab(*args, **kwargs):
    add_lab(SPECS, *args, **kwargs)


# ---------- Chapter 5 ----------
lab('python-c5-pure', 'Sale Without Surprises', 'easy', 'pure functions, lists, side effects',
    'A function that quietly changes your list breaks code far away from it. These bugs take hours to find.',
    '''
Kavi wants to see the festival prices, but tomorrow the normal prices must come back.

Write the **pure** function `discounted(prices, percent)`.

- It returns a **new** list with every price reduced by `percent`.
- Round down to whole rupees: `price * (100 - percent) // 100`.
- The list `prices` must stay exactly as it was.

`run` is ready. It calls your function several times with the same list and shows that list at the end.
''',
    'def run(prices: list, percents: list) -> dict:',
    '''
def discounted(prices: list, percent: int) -> list:
    # your code here
    pass
''',
    '''
def discounted(prices: list, percent: int) -> list:
    return [price * (100 - percent) // 100 for price in prices]
''',
    [([[100, 40], [10]], 'one sale'), ([[100, 40], [10, 50]], 'the second sale starts from the normal prices'),
     ([[99], [50]], 'rounds down'), ([[], [10]], 'nothing to sell'), ([[12, 20], [0]], 'no discount is still a new list')],
    ['Build a new list. A list comprehension does it in one line.',
     '`prices[i] = ...` and `prices.sort()` change the list of the caller. Do not use them here.'],
    'The function only reads its arguments and returns something new. So you can call it ten times and always get the same answer for the same input. That is what "pure" means.',
    ready='''
def run(prices: list, percents: list) -> dict:
    answers = [discounted(prices, percent) for percent in percents]
    return {"sales": answers, "prices": prices, "same list": any(a is prices for a in answers)}
''',
    wrong=[('return [price * (100 - percent) // 100 for price in prices]',
            'prices[:] = [price * (100 - percent) // 100 for price in prices]\n    return prices'),
           ('return [', 'return prices if not percent else ['),
           ('// 100', '/ 100')])

lab('python-c5-toolbox', 'One Name, Three Types', 'medium', 'functools, singledispatch, type dispatch',
    'Long chains of `if isinstance(...)` grow every month. `singledispatch` lets you add a new type without touching the old code.',
    '''
Kavi's bill printer gets all kinds of values. Write `show(value)` with `functools.singledispatch`.

| Type | Result |
|---|---|
| `int` | a price: `12` becomes `₹12` |
| `str` | the text in capital letters: `tea` becomes `TEA` |
| `list` | every entry with `show`, joined with a comma and a space |
| everything else | `?` |

A list can contain another list. `True` and `False` are also of type `int` for Python, but here they must become `yes` and `no`.

`run` is ready. It also checks that `show` was made with `singledispatch`.
''',
    'def run(value) -> str:',
    '''
from functools import singledispatch

def show(value) -> str:
    # your code here
    pass
''',
    '''
from functools import singledispatch

@singledispatch
def show(value) -> str:
    return "?"

@show.register
def _(value: int) -> str:
    return f"₹{value}"

@show.register
def _(value: bool) -> str:
    return "yes" if value else "no"

@show.register
def _(value: str) -> str:
    return value.upper()

@show.register
def _(value: list) -> str:
    return ", ".join(show(entry) for entry in value)
''',
    [([['tea', 12]], 'text and a price'), (['bun'], 'only text'), ([0], 'zero is a price too'),
     ([[['vada', 8], 'tea', True]], 'a list in a list, and yes'), ([None], 'an unknown type'),
     ([[1.5, False]], 'a float is not in the table'), ([[]], 'an empty list')],
    ['`@singledispatch` stands above the function for "everything else". Each other type gets `@show.register`.',
     'The type hint of the argument picks the function: `def _(value: int)`.',
     'Register `bool` as well. `singledispatch` takes the closest type, so `bool` wins over `int`.'],
    '`singledispatch` looks at the type of the first argument and picks the function with the closest type. Every new type is a new small function, and nobody has to change the old ones.',
    ready='''
def run(value) -> str:
    if not hasattr(show, "registry"):
        raise TypeError("Put @singledispatch above show")
    return show(value)
''',
    wrong=[('@show.register\ndef _(value: bool) -> str:\n    return "yes" if value else "no"\n', ''),
           ('show(entry) for', 'str(entry) for'), ('return "?"', 'return str(value)')])

# ---------- Chapter 6 ----------
lab('python-c6-pillars', 'Two Players, One Button', 'easy', 'abstract classes, inheritance, polymorphism',
    'The play button of an app does not ask what it plays. It trusts that every player has `play()`.',
    '''
Write three classes.

- `Player` is **abstract**: it takes a `title`, saves it, and has the abstract method `play()`.
- `AudioPlayer(title)`: `play()` returns `Playing audio: <title>`.
- `VideoPlayer(title)`: `play()` returns `Playing video: <title>`.

Nobody may create a plain `Player`. Python then raises `TypeError` for you.

`run` is ready. It creates the players and presses play.
''',
    'def run(items: list) -> list:',
    '''
from abc import ABC, abstractmethod

class Player:
    # your code here
    pass

class AudioPlayer:
    # your code here
    pass

class VideoPlayer:
    # your code here
    pass
''',
    '''
from abc import ABC, abstractmethod

class Player(ABC):
    def __init__(self, title: str):
        self.title = title

    @abstractmethod
    def play(self) -> str: ...

class AudioPlayer(Player):
    def play(self) -> str:
        return f"Playing audio: {self.title}"

class VideoPlayer(Player):
    def play(self) -> str:
        return f"Playing video: {self.title}"
''',
    [([[['audio', 'Rain song'], ['video', 'Tea film']]], 'one of each'),
     ([[['player', 'Anything'], ['audio', 'Bell']]], 'a plain Player is refused'),
     ([[['video', 'A'], ['video', 'B']]], 'every player has its own title'),
     ([[['audio', '']]], 'an empty title')],
    ['`class Player(ABC):` and `@abstractmethod` above `play` make it impossible to create a plain Player.',
     'Put `__init__` only into `Player`. The two others inherit it with `class AudioPlayer(Player):`.'],
    '`Player` is a promise: whoever inherits from it has `play()`. The loop calls `play()` and each class does it in its own way. That is polymorphism.',
    ready='''
def run(items: list) -> list:
    kinds = {"audio": AudioPlayer, "video": VideoPlayer, "player": Player}
    if not (issubclass(AudioPlayer, Player) and issubclass(VideoPlayer, Player)):
        raise TypeError("AudioPlayer and VideoPlayer must inherit from Player")
    out = []
    for kind, title in items:
        try:
            out.append(kinds[kind](title).play())
        except TypeError:
            out.append("cannot create " + kind)
    return out
''',
    wrong=[('class Player(ABC)', 'class Player'), ('    @abstractmethod\n', ''), ('Playing video', 'Playing audio')])

lab('python-c6-circle', 'Circles That Compare', 'medium', 'properties, dunder methods, validation',
    'With `__lt__` your own objects work with `sorted()`. With `__add__` they work with `+`.',
    '''
Write the class `Circle(radius)`.

- `circumference` is a **property**: `2 * 3.14 * radius`, rounded to 2 decimals.
- `a < b` is true when the radius of `a` is smaller.
- `a + b` returns a new `Circle`. Its radius is both radii together.
- `radius` is a property with a setter. A radius below 0 raises `ValueError`, when you create the circle **and** when you change it later. The old radius then stays.

`run` is ready. It sorts the circles, adds them up and tries to set a new radius.
''',
    'def run(radii: list, change: int) -> dict:',
    '''
class Circle:
    # your code here
    pass
''',
    '''
class Circle:
    def __init__(self, radius):
        self.radius = radius

    @property
    def radius(self):
        return self._radius

    @radius.setter
    def radius(self, value):
        if value < 0:
            raise ValueError("radius must be 0 or more")
        self._radius = value

    @property
    def circumference(self):
        return round(2 * 3.14 * self.radius, 2)

    def __lt__(self, other):
        return self.radius < other.radius

    def __add__(self, other):
        return Circle(self.radius + other.radius)
''',
    [([[3, 1, 2], 5], 'sort, add and change'), ([[2, 4], -1], 'a wrong change is refused'),
     ([[1, -2], 3], 'a wrong radius from the start'), ([[0], 0], 'zero is allowed'), ([[1, 1, 10], 1], 'equal circles')],
    ['Write `self.radius = radius` in `__init__`. It already uses your setter, so the check runs there too.',
     'The setter saves the number under another name, for example `self._radius`.',
     '`__add__` must return `Circle(...)`, not a number. Then `a + b + c` works.'],
    'A property looks like a plain attribute but runs your code. The check stands in one place, and nobody can get around it by accident.',
    ready='''
def run(radii: list, change: int) -> dict:
    try:
        circles = [Circle(radius) for radius in radii]
    except ValueError:
        return {"error": "wrong radius"}
    total = circles[0]
    for circle in circles[1:]:
        total = total + circle
    try:
        total.radius = change
        changed = "ok"
    except ValueError:
        changed = "refused"
    return {"sorted": [c.radius for c in sorted(circles)], "changed": changed,
            "radius": total.radius, "circumference": total.circumference}
''',
    wrong=[('self.radius = radius', 'self._radius = radius'), ('value < 0', 'value <= 0'),
           ('self.radius < other.radius', 'self.radius > other.radius'), ('            raise ValueError("radius must be 0 or more")', '            value = 0')])

lab('python-c6-inventory', 'A Shelf for Each Shop', 'medium', 'dataclasses, default_factory, mutable defaults',
    'One shared list between two objects is a classic bug. `default_factory` is the cure.',
    '''
Write the **dataclass** `Inventory`.

- `owner` is text.
- `items` is a dictionary, name to number. It is empty at the start, and **every** inventory has its own.
- `add(name, qty=1)` adds to the number of that item.
- `total` is a property: the number of all items together.

`run` is ready. It fills one shop and then looks at both.
''',
    'def run(deliveries: list) -> dict:',
    '''
from dataclasses import dataclass, field

class Inventory:
    # your code here
    pass
''',
    '''
from dataclasses import dataclass, field

@dataclass
class Inventory:
    owner: str
    items: dict[str, int] = field(default_factory=dict)

    def add(self, name: str, qty: int = 1) -> None:
        self.items[name] = self.items.get(name, 0) + qty

    @property
    def total(self) -> int:
        return sum(self.items.values())
''',
    [([[['tea', 2], ['bun']]], 'two deliveries'), ([[['tea', 2], ['tea', 3]]], 'the same item twice'),
     ([[]], 'nothing delivered'), ([[['tea'], ['tea']]], 'one piece each time')],
    ['`items: dict[str, int] = {}` is refused by dataclasses. Use `field(default_factory=dict)`.',
     '`self.items.get(name, 0) + qty` works for a new item and for a known one.'],
    '`default_factory=dict` calls `dict()` for every new object. So the second shop starts with its own empty shelf. `@dataclass` also writes `__init__`, `__repr__` and `==` for you.',
    ready='''
def run(deliveries: list) -> dict:
    kavi, ravi = Inventory("Kavi"), Inventory("Ravi")
    for delivery in deliveries:
        kavi.add(*delivery)
    return {"kavi": kavi.items, "total": kavi.total, "ravi": ravi.items,
            "equal by value": Inventory("Kavi", dict(kavi.items)) == kavi}
''',
    wrong=[('    items: dict[str, int] = field(default_factory=dict)\n', '    items: dict[str, int] = None\n    SHELF = {}\n    def __post_init__(self):\n        self.items = self.SHELF if self.items is None else self.items\n'),
           ('self.items.get(name, 0) + qty', 'qty'), ('@dataclass\n', '@dataclass(eq=False)\n')])

lab('python-c6-slots', 'No New Pockets', 'medium', 'slots, attributes, memory',
    'With a million objects, slots save a lot of memory. They also stop typing mistakes such as `cup.pirce = 12`.',
    '''
Write the class `Cup(size, price)` with `__slots__`.

- A cup can only have the attributes `size` and `price`.
- `shop` belongs to the **class**, not to each cup. Its value is `Kavi`.
- Do not write your own check. Python raises `AttributeError` for any other name.

`run` is ready. It tries to set the attributes you give it.
''',
    'def run(changes: list) -> dict:',
    '''
class Cup:
    # your code here
    pass
''',
    '''
class Cup:
    __slots__ = ("size", "price")
    shop = "Kavi"

    def __init__(self, size: str, price: int):
        self.size = size
        self.price = price
''',
    [([[['price', 15], ['pirce', 20]]], 'a typing mistake is refused'), ([[]], 'no change'),
     ([[['size', 'big'], ['colour', 'red']]], 'a new attribute is refused'), ([[['shop', 'Ravi']]], 'one cup cannot change the shop')],
    ['`__slots__ = ("size", "price")` stands directly in the class, above `__init__`.',
     '`shop = "Kavi"` also stands directly in the class. Do not put `shop` into `__slots__`.'],
    'A normal object keeps its attributes in a dictionary. With `__slots__` there is no dictionary, only fixed places. So the object is smaller, and a wrong name is an error at once.',
    ready='''
def run(changes: list) -> dict:
    cup, refused = Cup("small", 12), []
    for name, value in changes:
        try:
            setattr(cup, name, value)
        except AttributeError:
            refused.append(name)
    return {"size": cup.size, "price": cup.price, "shop": Cup.shop, "refused": refused,
            "has a dictionary": hasattr(cup, "__dict__")}
''',
    wrong=[('    __slots__ = ("size", "price")\n', ''), ('__slots__ = ("size", "price")', '__slots__ = ("size", "price", "__dict__")')])

lab('python-c6-copies', 'Tomorrow Is a Copy', 'easy', 'shallow copy, deep copy, nested lists',
    'A shallow copy looks fine until somebody changes a list inside it. Then yesterday changes too.',
    '''
Every evening Kavi copies the standing orders and changes the copy for the next day.

Write `copy_orders(orders)`. It returns a copy that shares **nothing** with the original: not the list, not the orders in it, and not the list of items in each order.

`run` is ready. It changes the copy and shows both.
''',
    'def run(orders: list, extra: str) -> dict:',
    '''
def copy_orders(orders: list) -> list:
    # your code here
    pass
''',
    '''
from copy import deepcopy

def copy_orders(orders: list) -> list:
    return deepcopy(orders)
''',
    [([[{'name': 'Meena', 'items': ['tea']}], 'bun'], 'the list inside must not be shared'),
     ([[{'name': 'Ravi', 'items': []}, {'name': 'Anu', 'items': ['vada', 'tea']}], 'coffee'], 'two orders'),
     ([[], 'tea'], 'no orders')],
    ['`orders.copy()` and `orders[:]` make a new outer list, but the orders in it are the same objects.',
     'Look at the module `copy`.'],
    '`deepcopy` copies the list, every dictionary in it and every list in those. A shallow copy only makes a new outer list.',
    ready='''
def run(orders: list, extra: str) -> dict:
    tomorrow = copy_orders(orders)
    for order in tomorrow:
        order["name"] += " (tomorrow)"
        order["items"].append(extra)
    tomorrow.append({"name": "New guest", "items": [extra]})
    return {"today": orders, "tomorrow": tomorrow}
''',
    wrong=[('deepcopy(orders)', 'orders'), ('deepcopy(orders)', 'orders.copy()'), ('deepcopy(orders)', '[dict(o) for o in orders]')])

lab('python-c6-measure', 'Count the Steps', 'medium', 'performance, sets, measuring',
    'Clocks differ from one computer to the next. The number of steps does not, so it shows whether an idea is really faster.',
    '''
Kavi has a long list of paid bill numbers and a list of guests at the door. Who has paid?

Write `paid(bills, guests)`. It returns the numbers from `guests` that are also in `bills`, in the order of `guests`.

`run` is ready. It counts how often two numbers are compared. Looking through the whole list for every guest is too slow: you may use at most **3 comparisons per guest**.
''',
    'def run(how_many: int, guests: list) -> dict:',
    '''
def paid(bills: list, guests: list) -> list:
    # your code here
    pass
''',
    '''
def paid(bills: list, guests: list) -> list:
    known = set(bills)
    return [guest for guest in guests if guest in known]
''',
    [([100, [99, 500, 3]], 'two of three have paid'), ([2000, [1999, 1998, 1997]], 'the last bills of a long list'),
     ([10, []], 'nobody at the door'), ([50, [7, 7, 60]], 'the same guest twice'), ([0, [1]], 'no bills')],
    ['`guest in bills` compares with one bill after the other when `bills` is a list.',
     'Build a `set` from the bills **once**, before the loop.'],
    'A set jumps to the right place with the hash of the number, so 100 bills and 2,000 bills need the same few steps. Building the set costs time once, which pays off when you look things up often.',
    ready='''
class Number(int):
    compared = 0

    def __eq__(self, other):
        Number.compared += 1
        return int(self) == int(other)

    __hash__ = int.__hash__

def run(how_many: int, guests: list) -> dict:
    bills = [Number(n) for n in range(how_many)]
    Number.compared = 0
    answer = [int(n) for n in paid(bills, [Number(g) for g in guests])]
    return {"paid": answer, "fast enough": Number.compared <= 3 * len(guests)}
''',
    wrong=[('known = set(bills)', 'known = bills'), ('[guest for guest in guests if guest in known]', 'sorted(known & set(guests))')])

# ---------- Chapter 7 ----------
lab('python-c7-protocol', 'Anything With a Price', 'medium', 'Protocol, generics, TypeVar',
    'With a Protocol, your function takes any object that fits. Nobody has to inherit from your class.',
    '''
`Tea` and `Ticket` know nothing about each other, but both have a `price`.

1. Write the Protocol `HasPrice`. It has one attribute: `price: int`.
2. Write `total(things: Iterable[HasPrice]) -> int`: all prices together.
3. Write the generic function `first_match(things, test)`. It returns the first thing for which `test(thing)` is true, or `None`.

`run` is ready. It gives both functions a mix of teas and tickets.
''',
    'def run(prices: list, limit: int) -> dict:',
    '''
from collections.abc import Callable, Iterable
from typing import Protocol, TypeVar

T = TypeVar("T")

class HasPrice:
    # your code here
    pass

def total(things: Iterable[HasPrice]) -> int:
    # your code here
    pass

def first_match(things: Iterable[T], test: Callable[[T], bool]) -> T | None:
    # your code here
    pass
''',
    '''
from collections.abc import Callable, Iterable
from typing import Protocol, TypeVar

T = TypeVar("T")

class HasPrice(Protocol):
    price: int

def total(things: Iterable[HasPrice]) -> int:
    return sum(thing.price for thing in things)

def first_match(things: Iterable[T], test: Callable[[T], bool]) -> T | None:
    for thing in things:
        if test(thing):
            return thing
    return None
''',
    [([[12, 80, 15], 14], 'a tea, a ticket and a tea'), ([[12, 5], 50], 'nothing is that expensive'),
     ([[], 0], 'nothing at all'), ([[30, 40, 50], 30], 'only the first match counts')],
    ['`class HasPrice(Protocol):` with the single line `price: int` in it.',
     '`T` in the argument and `T` in the result mean: you get back the same type that you put in.'],
    'mypy accepts every object with a `price` for `HasPrice`, without inheritance. That is "duck typing" with a safety net. `TypeVar` keeps the link between what goes in and what comes out.',
    ready='''
class Tea:
    def __init__(self, price: int):
        self.price = price

class Ticket:
    def __init__(self, price: int):
        self.price = price

def run(prices: list, limit: int) -> dict:
    if not getattr(HasPrice, "_is_protocol", False) or "price" not in HasPrice.__annotations__:
        raise TypeError("HasPrice must be a Protocol with price: int")
    things = [(Tea, Ticket)[i % 2](price) for i, price in enumerate(prices)]
    found = first_match(things, lambda thing: thing.price >= limit)
    return {"total": total(iter(things)), "found": found and [type(found).__name__, found.price]}
''',
    wrong=[('(Protocol)', ''), ('            return thing\n    return None', '            found = thing\n    return locals().get("found")'),
           ('sum(thing.price for thing in things)', 'sum(things[i].price for i in range(len(things)))')])

lab('python-c7-typeddict', 'The Shape of an Order', 'easy', 'TypedDict, NotRequired, dictionaries',
    'Most data from an API is a plain dictionary. A TypedDict tells your editor which keys exist and which can be missing.',
    '''
1. Write the TypedDict `Order`: `item` is text, `qty` is a whole number, and `note` is text that **can be missing**.
2. Write `line(order)`. It returns `2 x tea`, and with a note `2 x tea (less sugar)`.

`run` is ready. It shows which keys your TypedDict needs and prints the orders.
''',
    'def run(orders: list) -> dict:',
    '''
from typing import NotRequired, TypedDict

class Order:
    # your code here
    pass

def line(order: Order) -> str:
    # your code here
    pass
''',
    '''
from typing import NotRequired, TypedDict

class Order(TypedDict):
    item: str
    qty: int
    note: NotRequired[str]

def line(order: Order) -> str:
    text = f"{order['qty']} x {order['item']}"
    if "note" in order:
        text += f" ({order['note']})"
    return text
''',
    [([[{'item': 'tea', 'qty': 2, 'note': 'less sugar'}]], 'with a note'), ([[{'item': 'bun', 'qty': 1}]], 'the note is missing'),
     ([[]], 'no orders'), ([[{'item': 'vada', 'qty': 3}, {'item': 'tea', 'qty': 1, 'note': 'hot'}]], 'both kinds')],
    ['`class Order(TypedDict):` and then one line for each key.', '`note: NotRequired[str]` marks the key that can be missing.',
     'Check `"note" in order` before you read it. After that check, mypy knows that the key is there.'],
    'When the program runs, an `Order` is an ordinary dictionary. The TypedDict only helps your editor and mypy: a wrong key or a forgotten check is marked before you start the program.',
    ready='''
def run(orders: list) -> dict:
    return {"needed": sorted(Order.__required_keys__), "can be missing": sorted(Order.__optional_keys__),
            "lines": [line(order) for order in orders]}
''',
    wrong=[('NotRequired[str]', 'str'), ('    if "note" in order:\n        text', '    if True:\n        text')])

lab('python-c7-overload', 'Paise and Rupees', 'medium', 'overload, type hints, exact money',
    'Money bugs come from floats. Real shops count in paise and only show rupees.',
    '''
Kavi saves prices as whole paise and shows them as text. Write `convert(value)`. It works in both directions:

- an `int` (paise) becomes text: `1250` becomes `₹12.50`
- a `str` becomes paise: `₹12.50` becomes `1250`

The two `@overload` lines are ready. They tell mypy that an `int` gives a `str`, and a `str` gives an `int`.

Do not use `float`: `int(0.29 * 100)` is 28, so Kavi would lose one paisa.
''',
    'def convert(value: int | str) -> int | str:',
    '''
from typing import overload

@overload
def convert(value: int) -> str: ...
@overload
def convert(value: str) -> int: ...
def convert(value: int | str) -> int | str:
    # your code here
    pass
''',
    '''
from typing import overload

@overload
def convert(value: int) -> str: ...
@overload
def convert(value: str) -> int: ...
def convert(value: int | str) -> int | str:
    if isinstance(value, int):
        return f"₹{value // 100}.{value % 100:02}"
    rupees, paise = value.removeprefix("₹").split(".")
    return int(rupees) * 100 + int(paise)
''',
    [([1250], 'paise to text'), (['₹12.50'], 'text to paise'), ([5], 'the zero after the point must stay'),
     (['₹0.29'], 'the famous float trap'), ([0], 'zero'), (['₹1000.07'], 'a big price'), ([100000], 'no paise')],
    ['`value // 100` gives the rupees and `value % 100` gives the paise.', '`:02` in an f-string fills up with a zero: `f"{5:02}"` is `05`.',
     'Cut the text at the point and use `int` for both parts.'],
    '`isinstance` picks the direction, and after it mypy knows the type in each branch (narrowing). The overloads tell every caller which type comes back.',
    wrong=[(':02', ''), ('int(rupees) * 100 + int(paise)', 'int(float(rupees + "." + paise) * 100)')])

# ---------- Chapter 8 ----------
lab('python-c8-custom', 'Say What Went Wrong', 'medium', 'custom exceptions, raise from, exception chaining',
    '"invalid literal for int()" does not help a cashier. "seven is not a number" does.',
    '''
Write the exception `QuantityError`. It inherits from `ValueError`.

Then write `read_quantity(text)`:

- A good quantity: return the number.
- Not a whole number: raise `QuantityError("<text> is not a number")` **from** the original error.
- Less than 1: raise `QuantityError("the quantity must be 1 or more")`.

Spaces around the number are fine, `int()` already allows them.

`run` is ready. It shows the number, or the error and its cause.
''',
    'def run(texts: list) -> list:',
    '''
class QuantityError(Exception):
    pass

def read_quantity(text: str) -> int:
    # your code here
    pass
''',
    '''
class QuantityError(ValueError):
    pass

def read_quantity(text: str) -> int:
    try:
        number = int(text)
    except ValueError as error:
        raise QuantityError(f"{text} is not a number") from error
    if number < 1:
        raise QuantityError("the quantity must be 1 or more")
    return number
''',
    [([['2', 'seven']], 'a number and a word'), ([['0', '-1']], 'too small, and no other error behind it'),
     ([[' 3 ', '1']], 'spaces are fine'), ([['', '2.5']], 'empty text and a decimal number')],
    ['Put only `int(text)` into the `try`. The check for `number < 1` comes after it.',
     '`raise QuantityError(...) from error` keeps the original error. Python shows both in the traceback.'],
    'The caller gets one clear error with a sentence that a person understands, and the developer still finds the real cause in `__cause__`. Because it is a `ValueError`, old code that catches `ValueError` keeps working.',
    ready='''
def run(texts: list) -> list:
    out = []
    for text in texts:
        try:
            out.append(read_quantity(text))
        except ValueError as error:
            cause = type(error.__cause__).__name__ if error.__cause__ else None
            out.append([type(error).__name__, str(error), cause])
    return out
''',
    wrong=[(' from error', ''), (' from error', ' from None'), ('number < 1', 'number < 0'), ('(ValueError):\n    pass', '(Exception):\n    pass')])

lab('python-c8-logging', 'Log Lines You Can Follow', 'medium', 'logging, handlers, formatters, levels',
    'On a busy evening 50 requests write into the same log. The request number shows which lines belong together.',
    '''
Write `make_log(stream, level)`. It returns a logger that writes into `stream`.

- Every line looks like this: `WARNING [req-1] milk is low`. The part in brackets comes with `extra={"req_id": ...}`.
- Messages below `level` are not written. `level` is text such as `"WARNING"`.
- `run` calls your function **several times** in one program. Each line must still be written only once, and only into the newest stream.

`run` is ready.
''',
    'def run(level: str, requests: dict) -> list:',
    '''
import io
import logging

def make_log(stream, level: str) -> logging.Logger:
    # your code here
    pass
''',
    '''
import io
import logging

def make_log(stream, level: str) -> logging.Logger:
    log = logging.getLogger("kavi")
    handler = logging.StreamHandler(stream)
    handler.setFormatter(logging.Formatter("%(levelname)s [%(req_id)s] %(message)s"))
    log.handlers = [handler]
    log.setLevel(level)
    log.propagate = False
    return log
''',
    [(['INFO', {'req-1': [['INFO', 'tea sold'], ['ERROR', 'no milk']]}], 'one request'),
     (['WARNING', {'req-1': [['INFO', 'tea sold'], ['WARNING', 'milk is low']], 'req-2': [['ERROR', 'no milk']]}], 'only warnings and errors'),
     (['DEBUG', {'a': [['DEBUG', 'one']], 'b': [['DEBUG', 'two']], 'c': [['DEBUG', 'three']]}], 'no line twice'),
     (['ERROR', {'req-9': [['WARNING', 'milk is low']]}], 'nothing to write')],
    ['A `StreamHandler(stream)` writes, a `Formatter` gives the line its form: `%(levelname)s [%(req_id)s] %(message)s`.',
     '`logging.getLogger("kavi")` returns the **same** logger every time. If you only add handlers, the old ones stay and write as well.',
     'Set `log.handlers = [handler]`, or call `log.handlers.clear()` first.'],
    'Loggers live as long as the program. Whoever adds a handler in a function that runs often gets every line twice, then three times. Setting up the log once, or replacing the handlers, prevents that.',
    ready='''
def run(level: str, requests: dict) -> list:
    streams = []
    for req_id, messages in requests.items():
        streams.append(io.StringIO())
        log = make_log(streams[-1], level)
        for name, text in messages:
            log.log(getattr(logging, name), text, extra={"req_id": req_id})
    return [stream.getvalue().splitlines() for stream in streams]
''',
    wrong=[('log.handlers = [handler]', 'log.addHandler(handler)'), ('    log.setLevel(level)\n', ''), ('[%(req_id)s] ', '')])

lab('python-c8-count', 'Zero or Unknown', 'medium', 'exceptions, reporting errors, data quality',
    'Zero lunches left and "we could not read the file" are two different things. Mixing them up sends guests away.',
    '''
Kavi uploads a file with one stock count per line. Write `import_counts(names, lines)`.

- Line 1 belongs to the first name, line 2 to the second, and so on.
- A good count is a whole number, 0 or more.
- **All lines are good:** return `{"status": "ok", "stock": {...}, "sold_out": [...]}`. `sold_out` holds the names with 0, in order.
- **At least one line is wrong, or the number of lines does not fit:** return `{"status": "failed", "problems": [...]}` and no stock at all.

The problems, in the order of the lines:

- an empty line: `line 2 is empty`
- not a number, or below 0: `line 2 is not a count: seven`
- lines and names do not fit: only `expected 3 lines, got 2`
''',
    'def import_counts(names: list, lines: list) -> dict:',
    '''
def import_counts(names: list, lines: list) -> dict:
    # your code here
    pass
''',
    '''
def import_counts(names: list, lines: list) -> dict:
    if len(names) != len(lines):
        return {"status": "failed", "problems": [f"expected {len(names)} lines, got {len(lines)}"]}
    stock, problems = {}, []
    for number, (name, text) in enumerate(zip(names, lines), start=1):
        if not text.strip():
            problems.append(f"line {number} is empty")
            continue
        try:
            count = int(text)
            if count < 0:
                raise ValueError("below zero")
        except ValueError:
            problems.append(f"line {number} is not a count: {text}")
        else:
            stock[name] = count
    if problems:
        return {"status": "failed", "problems": problems}
    return {"status": "ok", "stock": stock, "sold_out": [name for name, count in stock.items() if count == 0]}
''',
    [([['rice', 'dosa', 'vada'], ['4', '0', '2']], 'dosa is sold out'), ([['rice', 'dosa', 'vada'], ['4', '', '2']], 'one count is unknown'),
     ([['rice', 'dosa', 'vada'], ['0', '0', '0']], 'everything is sold out, but the import worked'),
     ([['rice', 'dosa', 'vada'], ['', 'seven', '-1']], 'report every problem'), ([['rice', 'dosa'], ['4']], 'a line is missing'),
     ([[], []], 'an empty menu')],
    ['Collect the problems in a list. Decide only after the loop what to return.',
     'Do not put 0 into the stock when a line cannot be read. Unknown is not zero.',
     'Check the length first. `zip` would silently drop the lines that are too many.'],
    'The answer keeps "sold out" and "failed" apart, and it names every wrong line at once. So Kavi corrects the file in one go and never sees a half-finished stock.',
    wrong=[('            problems.append(f"line {number} is empty")\n', '            stock[name] = 0\n'), ('count < 0', 'count <= 0'),
           ('    if len(names) != len(lines):\n        return {"status": "failed", "problems": [f"expected {len(names)} lines, got {len(lines)}"]}\n', '')])

# ---------- Chapter 9 ----------
lab('python-c9-argparse', 'A Command for Kavi', 'medium', 'argparse, command line, options',
    'With argparse your script gets help texts, checks and error messages for free.',
    '''
Kavi wants to print labels from the command line:

```text
python label.py tea --count 2 --uppercase
```

Write `read_args(args)` with `argparse`. It gets the words after `label.py` as a list and returns the result of `parse_args`.

- `text`: must be there
- `--count`: a whole number, 1 if it is missing
- `--uppercase`: a switch without a value, off if it is missing

`run` is ready. It prints the labels. When argparse stops the program because of a wrong command, `run` returns `wrong command`.
''',
    'def run(args: list):',
    '''
import argparse
import contextlib
import io

def read_args(args: list) -> argparse.Namespace:
    # your code here
    pass
''',
    '''
import argparse
import contextlib
import io

def read_args(args: list) -> argparse.Namespace:
    parser = argparse.ArgumentParser(prog="label.py", description="Print labels")
    parser.add_argument("text", help="the text on the label")
    parser.add_argument("--count", type=int, default=1, help="how many labels")
    parser.add_argument("--uppercase", action="store_true", help="use capital letters")
    return parser.parse_args(args)
''',
    [([['tea', '--count', '2', '--uppercase']], 'all options'), ([['tea']], 'only the text'),
     ([['--uppercase', 'bun']], 'options can stand in front'), ([['tea', '--count', 'two']], 'count is not a number'),
     ([[]], 'the text is missing'), ([['masala tea', '--count', '0']], 'no labels')],
    ['`parser.add_argument("text")` without dashes is an argument that must be there.',
     '`type=int` turns the word into a number and refuses `two`.', '`action="store_true"` makes a switch without a value.'],
    'argparse reads the words, checks them, fills in the missing ones and writes the help for `--help`. Your own code only gets clean values.',
    ready='''
def run(args: list):
    try:
        with contextlib.redirect_stderr(io.StringIO()):
            found = read_args(args)
    except SystemExit:
        return "wrong command"
    text = found.text.upper() if found.uppercase else found.text
    return [text] * found.count
''',
    wrong=[('type=int, ', ''), ('default=1, ', ''), ('action="store_true", ', '')])

lab('python-c9-modules', 'Take It From the Shelf', 'medium', 'standard library, collections, datetime, statistics, difflib',
    'Good programmers write less code. They know what Python already brings along.',
    '''
Kavi wrote the sales down by hand. Write `summary(menu, sales)`. Each sale is `[date, item]`, such as `["2026-12-24", "tea"]`.

Return a dictionary:

- `"top"`: the item that was sold most often. If two are equal, the one that was sold first.
- `"days"`: the number of days from the first to the last date, with both.
- `"unknown"`: for every item that is not on the menu `[written, closest name on the menu]`. Use `None` when nothing is close.

Without sales return `None`.

Look at the table in the lab first. There is a module for each of the three.
''',
    'def summary(menu: list, sales: list) -> dict | None:',
    '''
def summary(menu: list, sales: list) -> dict | None:
    # your code here
    pass
''',
    '''
from collections import Counter
from datetime import date
from difflib import get_close_matches

def summary(menu: list, sales: list) -> dict | None:
    if not sales:
        return None
    dates = [date.fromisoformat(day) for day, _ in sales]
    items = [item for _, item in sales]
    unknown = []
    for item in items:
        if item not in menu:
            close = get_close_matches(item, menu, n=1)
            unknown.append([item, close[0] if close else None])
    return {"top": Counter(items).most_common(1)[0][0], "days": (max(dates) - min(dates)).days + 1, "unknown": unknown}
''',
    [([['tea', 'coffee'], [['2026-12-24', 'tea'], ['2026-12-26', 'cofee'], ['2026-12-25', 'tea']]], 'a typing mistake'),
     ([['tea', 'coffee'], [['2026-02-28', 'coffee'], ['2026-03-01', 'tea']]], 'over the end of February, and a tie'),
     ([['tea'], [['2026-12-31', 'xyz']]], 'nothing is close, and only one day'), ([['tea'], []], 'no sales'),
     ([['tea', 'bun'], [['2027-01-02', 'bun'], ['2026-12-30', 'tea'], ['2026-12-30', 'tea']]], 'the dates are not sorted')],
    ['`Counter(items).most_common(1)` gives the item and its number. With a tie the first one wins.',
     '`date.fromisoformat("2026-12-24")` gives a date. The difference of two dates has `.days`.',
     '`difflib.get_close_matches(word, menu, n=1)` returns a list with at most one name.'],
    'Three modules, three lines of real work. Months with 28 days, leap years and similar words are already solved in the standard library.',
    wrong=[('.days + 1', '.days'), ('close[0] if close else None', 'close[0]'), ('(max(dates) - min(dates))', '(dates[-1] - dates[0])')])

lab('python-c9-messy', 'The Messy Price File', 'hard', 'csv, validation, duplicates',
    'Real files have empty rows, commas inside names and the same item twice. A good import says exactly what it did not take.',
    '''
Kavi's supplier sends a price list as CSV text. The first line is always `item,price`. Write `read_prices(text)`.

Return `{"prices": {...}, "rejected": [...]}`. Every rejected row is `[line, reason]`. Line 1 is the headline. No name goes over two lines.

Check in this order:

1. No item: `no item`
2. The price is not a whole number above 0: `bad price`
3. The item was already taken: `repeated`. The first price stays.

Remove spaces around names and prices. `Tea` and `tea` are the same item: save the names in small letters. Skip empty lines, but **count** them. A name can contain a comma: `"rice, 1 kg",60`.
''',
    'def read_prices(text: str) -> dict:',
    '''
def read_prices(text: str) -> dict:
    # your code here
    pass
''',
    '''
import csv
import io

def read_prices(text: str) -> dict:
    prices, rejected = {}, []
    reader = csv.DictReader(io.StringIO(text))
    for row in reader:
        item = (row["item"] or "").strip().lower()
        price = (row["price"] or "").strip()
        if not item:
            rejected.append([reader.line_num, "no item"])
        elif not price.isdecimal() or int(price) == 0:
            rejected.append([reader.line_num, "bad price"])
        elif item in prices:
            rejected.append([reader.line_num, "repeated"])
        else:
            prices[item] = int(price)
    return {"prices": prices, "rejected": rejected}
''',
    [(['item,price\ntea,12\n"rice, 1 kg",60\nbun,ten\n'], 'a comma in a name, and a word as a price'),
     (['item,price\n Tea , 12 \ntea,15\n'], 'the same item twice'),
     (['item,price\ntea,12\n\n,5\nvada,0\nbun\n'], 'an empty line counts, and a price is missing'),
     (['item,price\n'], 'only the headline'), (['item,price\ntea,\ntea,12\n'], 'a rejected row does not block the next one')],
    ['Use `csv.DictReader(io.StringIO(text))`. `split(",")` breaks on `"rice, 1 kg"`.',
     '`reader.line_num` is the number of the line that was read last. Empty lines are in it.',
     'If a column is missing, the value is `None`. `(row["price"] or "")` makes it safe.'],
    'The csv module knows the rules for quotes. The function takes the good rows, keeps the first price and gives back a list that Kavi can send to the supplier.',
    wrong=[('.strip().lower()', '.strip()'), ('reader.line_num, "no item"', 'reader.line_num - 1, "no item"'), (' or int(price) == 0', ''),
           ('        elif item in prices:\n            rejected.append([reader.line_num, "repeated"])\n', ''), ('(row["price"] or "")', 'row["price"]')])

# ---------- Chapter 10 ----------
lab('python-c10-orm', 'Find Users by Domain', 'medium', 'SQLAlchemy ORM, models, queries',
    'With an ORM your tables are classes. Many companies with Python backends work like this.',
    '''
1. Write the model `User` for the table `users`: `id` is the primary key, `name` and `email` are text. None of them may be empty in the database (`nullable=False`), and every email exists only once (`unique=True`).
2. Write `by_domain(session, domain)`. It returns the **names** of the users whose email ends with `@` and the domain, sorted by name. The database must do the search.

`run` is ready. It saves the users in a new database in memory.
''',
    'def run(users: list, domain: str):',
    '''
from sqlalchemy import Column, Integer, String, create_engine, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Session

class Base(DeclarativeBase):
    pass

class User:
    # your code here
    pass

def by_domain(session: Session, domain: str) -> list:
    # your code here
    pass
''',
    '''
from sqlalchemy import Column, Integer, String, create_engine, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Session

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False, unique=True)

def by_domain(session: Session, domain: str) -> list:
    query = select(User.name).where(User.email.endswith("@" + domain)).order_by(User.name)
    return list(session.scalars(query))
''',
    [([[['Jo', 'jo@example.org'], ['Ana', 'ana@example.org'], ['Dev', 'dev@other.test']], 'example.org'], 'two of three'),
     ([[['Ana', 'ana@example.org']], 'missing.test'], 'nobody'),
     ([[['Eve', 'eve@notexample.org'], ['Ana', 'ana@example.org.fake'], ['Jo', 'jo@example.org']], 'example.org'], 'similar domains do not count'),
     ([[['Ana', 'a@example.org'], ['Anu', 'a@example.org']], 'example.org'], 'the same email twice is refused'),
     ([[['Ana', None]], 'example.org'], 'an email must be there')],
    ['`class User(Base):` with `__tablename__ = "users"` and one `Column` for each field.',
     '`User.email.endswith("@" + domain)` becomes `LIKE \'%@example.org\'` in SQL.',
     '`session.scalars(query)` gives the values of a query with one column.'],
    'The class describes the table, and `select(...)` builds the SQL. The rules `nullable=False` and `unique=True` are in the database, so no other program can get around them.',
    ready='''
def run(users: list, domain: str):
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        session.add_all(User(name=name, email=email) for name, email in users)
        try:
            session.commit()
        except IntegrityError:
            return "refused by the database"
        return by_domain(session, domain)
''',
    wrong=[('"@" + domain', 'domain'), ('.endswith("@" + domain)', '.contains("@" + domain)'), ('.order_by(User.name)', ''),
           (', unique=True', ''), ('email = Column(String, nullable=False', 'email = Column(String')])

lab('python-c10-core-report', 'Report With Core', 'medium', 'SQLAlchemy Core, group by, having',
    'For reports you want rows and totals, not objects. That is the job of SQLAlchemy Core.',
    '''
The table `sales` has the columns `item` and `qty`. Write `report(conn, at_least)` with `select`.

- One row for every item: `[item, total]`. The total is the sum of `qty`.
- Only items with a total of `at_least` or more.
- The highest total first. If two are equal, sort them by name.

The database must add, filter and sort. `run` is ready.
''',
    'def run(rows: list, at_least: int) -> list:',
    '''
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine, func, insert, select

metadata = MetaData()
sales = Table("sales", metadata, Column("id", Integer, primary_key=True),
              Column("item", String), Column("qty", Integer))

def report(conn, at_least: int) -> list:
    # your code here
    pass
''',
    '''
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine, func, insert, select

metadata = MetaData()
sales = Table("sales", metadata, Column("id", Integer, primary_key=True),
              Column("item", String), Column("qty", Integer))

def report(conn, at_least: int) -> list:
    total = func.sum(sales.c.qty)
    query = (select(sales.c.item, total)
             .group_by(sales.c.item)
             .having(total >= at_least)
             .order_by(total.desc(), sales.c.item))
    return [list(row) for row in conn.execute(query)]
''',
    [([[['tea', 5], ['bun', 2], ['tea', 4]], 3], 'only tea is sold often enough'),
     ([[['vada', 3], ['bun', 1], ['bun', 2], ['tea', 9]], 3], 'exactly the limit, and a tie'),
     ([[['tea', 1]], 5], 'nothing is good enough'), ([[], 0], 'no sales')],
    ['`total = func.sum(sales.c.qty)` can be used in `select`, `having` and `order_by`.',
     '`where` filters rows before the sum. For the sum itself you need `having`.', '`total.desc()` sorts from high to low.'],
    'Core writes the SQL that you know from Lab 10.1: `SELECT item, SUM(qty) ... GROUP BY ... HAVING ... ORDER BY`. The values are passed safely, and the same Python code works with SQLite and PostgreSQL.',
    ready='''
def run(rows: list, at_least: int) -> list:
    engine = create_engine("sqlite:///:memory:")
    metadata.create_all(engine)
    with engine.connect() as conn:
        for item, qty in rows:
            conn.execute(insert(sales).values(item=item, qty=qty))
        return [list(row) for row in report(conn, at_least)]
''',
    wrong=[('.having(total >= at_least)', '.having(total > at_least)'), ('.having(total >= at_least)', '.where(sales.c.qty >= at_least)'),
           ('total.desc(), sales.c.item', 'total.desc(), sales.c.item.desc()'), ('total.desc()', 'total')])

lab('python-c10-migrate', 'Up and Down Again', 'medium', 'migrations, ALTER TABLE, sqlite3',
    'A new version of your app often needs a new column. A migration adds it without losing one row, and can take it back.',
    '''
Alembic runs two functions for every migration: `upgrade` and `downgrade`. Write them for the table `canvases`.

- `upgrade(db)`: adds the text column `color`. Canvases that are already there get the colour `white`.
- `downgrade(db)`: removes that column again. The canvases stay.

`db` is an open connection of `sqlite3`. Each function is one SQL command: `ALTER TABLE ...`.

`run` is ready. It creates two canvases, runs your steps and shows the columns and rows.
''',
    'def run(steps: list) -> dict:',
    '''
import sqlite3

def upgrade(db: sqlite3.Connection) -> None:
    # your code here
    pass

def downgrade(db: sqlite3.Connection) -> None:
    # your code here
    pass
''',
    '''
import sqlite3

def upgrade(db: sqlite3.Connection) -> None:
    db.execute("ALTER TABLE canvases ADD COLUMN color TEXT DEFAULT 'white'")

def downgrade(db: sqlite3.Connection) -> None:
    db.execute("ALTER TABLE canvases DROP COLUMN color")
''',
    [([['upgrade']], 'the new column'), ([['upgrade', 'downgrade', 'upgrade']], 'and once more'),
     ([['upgrade', 'new canvas']], 'a new canvas also gets a colour')],
    ["`ALTER TABLE canvases ADD COLUMN color TEXT DEFAULT 'white'` also fills the old rows.",
     '`DROP COLUMN` removes the column. `DROP TABLE` would delete all canvases.'],
    'In a real project Alembic writes these functions for you and remembers in the database which ones have already run. Still read them before you start them: they work on real data.',
    ready='''
def run(steps: list) -> dict:
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE canvases (id INTEGER PRIMARY KEY, title TEXT)")
    db.executemany("INSERT INTO canvases (title) VALUES (?)", [("Sunset",), ("Rain",)])
    for step in steps:
        if step == "new canvas":
            db.execute("INSERT INTO canvases (title) VALUES ('Sky')")
        else:
            {"upgrade": upgrade, "downgrade": downgrade}[step](db)
    cursor = db.execute("SELECT * FROM canvases ORDER BY id")
    return {"columns": [column[0] for column in cursor.description], "rows": cursor.fetchall()}
''',
    wrong=[(" DEFAULT 'white'", ''), ('ALTER TABLE canvases DROP COLUMN color', 'DROP TABLE canvases'),
           ('    db.execute("ALTER TABLE canvases DROP COLUMN color")', '    pass')])

lab('python-c10-mongo', 'Find Like MongoDB', 'hard', 'MongoDB, documents, nested data',
    'When you know how a filter is matched, MongoDB queries stop being magic.',
    '''
MongoDB finds documents with a filter such as `{"tags": "sky", "meta.width": 40}`. Write `find(docs, query)`. It returns the documents that match **every** part of the filter, in the same order.

- Normally the values must be equal: `{"title": "Rain"}`.
- If the value in the document is a list, it is enough that the list **contains** the wanted value: `{"tags": "sky"}`.
- A point goes into the next dictionary: `"meta.width"` is `doc["meta"]["width"]`.
- If a field does not exist, the document does not match.
- An empty filter finds everything.
''',
    'def find(docs: list, query: dict) -> list:',
    '''
def find(docs: list, query: dict) -> list:
    # your code here
    pass
''',
    '''
MISSING = object()

def read(doc: dict, path: str):
    value = doc
    for key in path.split("."):
        if not isinstance(value, dict) or key not in value:
            return MISSING
        value = value[key]
    return value

def matches(value, wanted) -> bool:
    return value == wanted or (isinstance(value, list) and wanted in value)

def find(docs: list, query: dict) -> list:
    return [doc for doc in docs if all(matches(read(doc, path), wanted) for path, wanted in query.items())]
''',
    [([[{'title': 'Rain', 'tags': ['sky', 'grey']}, {'title': 'Waves', 'tags': ['sea']}], {'tags': 'sky'}], 'the list contains the value'),
     ([[{'title': 'A', 'meta': {'width': 40}}, {'title': 'B', 'meta': {'width': 30}}, {'title': 'C'}], {'meta.width': 40}], 'a field in a dictionary'),
     ([[{'title': 'A', 'tags': ['sky'], 'year': 2025}, {'title': 'B', 'tags': ['sky'], 'year': 2026}], {'tags': 'sky', 'year': 2026}], 'both parts must match'),
     ([[{'title': 'Skyline'}, {'title': 'Sky'}], {'title': 'Sky'}], 'a part of a text is not enough'),
     ([[{'title': 'A'}, {'title': 'B'}], {}], 'an empty filter'), ([[{'title': 'A', 'meta': 5}], {'meta.width': 5}], 'there is no dictionary to go into'),
     ([[{'title': 'A', 'tags': ['x', 'y']}], {'tags': ['x', 'y']}], 'the whole list')],
    ['Write a small function that follows the path: `for key in path.split("."):`.',
     'Check with `isinstance(value, list)` before you use `in`. For a text, `in` would also find a part of it.',
     '`all(...)` is true when every part of the filter matches, and also for an empty filter.'],
    'Documents have no fixed columns, so a filter must cope with missing fields, lists and nested data. On millions of documents this loop is slow. That is why `create_index` exists.',
    wrong=[('value == wanted or (isinstance(value, list) and wanted in value)', 'value == wanted'),
           ('(isinstance(value, list) and wanted in value)', '(isinstance(value, (list, str)) and wanted in value)'),
           ('all(matches', 'any(matches'), ('not isinstance(value, dict) or ', '')])

# ---------- Chapter 11 ----------
lab('python-c11-broken-db', 'Practise the Power Cut', 'hard', 'mocks, side_effect, testing errors',
    'You cannot switch off the real database for every test. A mock can fail whenever you want.',
    '''
`load_title(read, ident)` reads the title of a canvas with `read(ident)`. Its promise:

- It returns the title that `read` returns.
- If `read` raises `ConnectionError`, it returns `Untitled`.
- It calls `read` exactly **once**, with the number it was given.

Write the test `check(load_title)`. Use `Mock` for `read` and `assert` for the checks. Your test must pass for the good version and fail for every wrong one.

`run` is ready. It tries your test with several versions and returns `passed` or `failed` for each.
''',
    'def run(versions: list) -> list:',
    '''
from unittest.mock import Mock

def check(load_title) -> None:
    # 1. read returns a title  2. read raises ConnectionError
    # your code here
    pass
''',
    '''
from unittest.mock import Mock

def check(load_title) -> None:
    read = Mock(return_value="Sunset")
    assert load_title(read, 7) == "Sunset"
    read.assert_called_once_with(7)

    broken = Mock(side_effect=ConnectionError("no answer"))
    assert load_title(broken, 7) == "Untitled"
    broken.assert_called_once_with(7)
''',
    [([['good', 'no fallback']], 'the error goes through'), ([['good', 'always untitled']], 'the real title is lost'),
     ([['good', 'asks twice']], 'calls the database again after a failure'), ([['good', 'wrong number']], 'always reads canvas 1')],
    ['`Mock(return_value="Sunset")` is a function that always returns that text.',
     '`Mock(side_effect=ConnectionError())` is a function that always raises that error.',
     '`read.assert_called_once_with(7)` checks the number of calls and the argument.'],
    'The test looks at two things: what comes back, and how the database was used. Without the second check nobody notices that the function asks twice and makes a sick database even slower.',
    ready='''
def good(read, ident):
    try:
        return read(ident)
    except ConnectionError:
        return "Untitled"

def no_fallback(read, ident):
    return read(ident)

def always_untitled(read, ident):
    try:
        read(ident)
    except ConnectionError:
        pass
    return "Untitled"

def asks_twice(read, ident):
    try:
        return read(ident)
    except ConnectionError:
        try:
            return read(ident)
        except ConnectionError:
            return "Untitled"

def wrong_number(read, ident):
    return good(read, 1)

def run(versions: list) -> list:
    out = []
    for name in versions:
        try:
            check(globals()[name.replace(" ", "_")])
            out.append("passed")
        except (AssertionError, ConnectionError):
            out.append("failed")
    return out
''',
    wrong=[('    assert load_title(read, 7) == "Sunset"\n', '    load_title(read, 7)\n'),
           ('    broken.assert_called_once_with(7)\n', ''), ('    assert load_title(broken, 7) == "Untitled"\n    broken.assert_called_once_with(7)', '    pass'),
           ('7', '1')])

lab('python-c11-coverage', 'Which Lines Were Never Run', 'medium', 'coverage, ranges, percentages',
    'The column "Missing" is the useful part of a coverage report: it tells you which test to write next.',
    '''
Write `coverage(statements, ran)`. `statements` holds the numbers of all lines with code, sorted. `ran` holds the lines that ran during the tests, in any order.

Return `[percent, missing]`.

- `percent`: how many of the statements ran, rounded **down**. So 100 really means every line. Without statements it is 100.
- `missing`: the statements that did not run, as text such as `3, 58-60`. Statements that follow each other in `statements` become one range, also when there are empty lines between them.
''',
    'def coverage(statements: list, ran: list) -> list:',
    '''
def coverage(statements: list, ran: list) -> list:
    # your code here
    pass
''',
    '''
def coverage(statements: list, ran: list) -> list:
    done = set(ran)
    hit = sum(line in done for line in statements)
    percent = 100 * hit // len(statements) if statements else 100
    groups, open_group = [], False
    for line in statements:
        if line in done:
            open_group = False
        elif open_group:
            groups[-1][1] = line
        else:
            groups.append([line, line])
            open_group = True
    return [percent, ", ".join(str(a) if a == b else f"{a}-{b}" for a, b in groups)]
''',
    [([[1, 2, 3, 4, 5], [1, 2, 5]], 'one range'), ([[1, 2, 3, 5, 8, 9], [9, 1, 3]], 'an empty line does not split a range'),
     ([[1, 2, 4], [1, 2, 4]], 'everything ran'), ([[1, 2, 3], []], 'nothing ran'), ([[], []], 'an empty file'),
     ([list(range(1, 201)), list(range(1, 200))], '199 of 200 lines is not 100 percent')],
    ['Go through `statements` once. Remember whether the line before it was missing too.',
     'Keep every range as `[first, last]` and change `last` while it goes on.', '`100 * hit // total` rounds down.'],
    'The number tells you how much ran, and only the ranges tell you what to do. Remember: a line that ran is not a line that was checked. A test without `assert` also gives coverage.',
    wrong=[('100 * hit // len(statements)', 'round(100 * hit / len(statements))'), (' if statements else 100', ''),
           ('            open_group = False\n        elif', '            pass\n        elif'), ('str(a) if a == b else ', '')])

lab('python-c11-wrong-bill', 'Catch the Wrong Bill', 'medium', 'boundary tests, mutation testing, assertions',
    'A test that passes for wrong code protects nobody. The best tests sit exactly on the border.',
    '''
Kavi's rule: delivery costs ₹20. From ₹100 on, **including exactly ₹100**, it is free. All amounts are whole paise, so ₹100 is `10000`.

Write the test `check(amount_due)` with `assert`. `amount_due(subtotal)` returns the subtotal with delivery. Your test must pass for the good version and fail for every wrong one.

`run` is ready. It tries your test with several versions and returns `passed` or `failed` for each. You can see all versions in the code.
''',
    'def run(versions: list) -> list:',
    '''
def check(amount_due) -> None:
    # your code here
    pass
''',
    '''
def check(amount_due) -> None:
    assert amount_due(9_999) == 11_999
    assert amount_due(10_000) == 10_000
    assert amount_due(10_001) == 10_001
    assert amount_due(100) == 2_100
''',
    [([['good', 'border']], 'exactly 100 rupees costs delivery'), ([['good', 'too early']], 'one paisa too early'),
     ([['good', 'wrong fee']], 'the fee is too small'), ([['good', 'always free']], 'delivery is always free'),
     ([['good', 'percent']], 'the fee is a part of the bill')],
    ['One test for each side of the border: 9,999 and 10,000 and 10,001.',
     'Write the exact amount, not `> 0`. Work it out by hand, not with the code you are testing.',
     'For the last version you also need a small bill, far away from the border.'],
    'Every wrong version differs from the good one for only some amounts. A test finds the fault only if it uses one of these amounts and compares the exact result.',
    ready='''
def good(subtotal):
    return subtotal if subtotal >= 10_000 else subtotal + 2_000

def border(subtotal):
    return subtotal if subtotal > 10_000 else subtotal + 2_000

def too_early(subtotal):
    return subtotal if subtotal >= 9_999 else subtotal + 2_000

def wrong_fee(subtotal):
    return subtotal if subtotal >= 10_000 else subtotal + 200

def always_free(subtotal):
    return subtotal

def percent(subtotal):
    return subtotal if subtotal >= 10_000 else subtotal + (subtotal + 1) // 5

def run(versions: list) -> list:
    out = []
    for name in versions:
        try:
            check(globals()[name.replace(" ", "_")])
            out.append("passed")
        except AssertionError:
            out.append("failed")
    return out
''',
    wrong=[('    assert amount_due(10_000) == 10_000\n', ''), ('    assert amount_due(9_999) == 11_999\n', ''),
           ('    assert amount_due(100) == 2_100\n', ''), ('== 10_000', '> 0')])

# ---------- Chapter 12 ----------
lab('python-c12-key', 'Orders Behind a Key', 'medium', 'FastAPI, Pydantic, dependencies, validation',
    'Checks belong in front of your code. Pydantic checks the data and a dependency checks the visitor.',
    '''
Finish the API.

1. `OrderCreate`: `item` is text with 1 to 40 characters. `qty` is a whole number from 1 to 20. `note` is text, and empty if it is missing.
2. `require_key`: raises `HTTPException` with status 401, unless the query parameter `api_key` is `kadai-secret`.
3. `POST /orders` needs the key. It answers with status 201 and `{"created": true, "order": {...}}`.

`GET /health` works without a key.

Keep `async def` everywhere. Python in the browser has only one thread, and plain `def` routes need a second one.

Example: `POST /orders?api_key=kadai-secret` with `{"item": "tea", "qty": 2}` → `201` and `{"created": true, "order": {"item": "tea", "qty": 2, "note": ""}}`
''',
    'from fastapi import Depends, FastAPI, HTTPException\nfrom pydantic import BaseModel, Field\n\nclass OrderCreate(BaseModel): ...\n\nasync def require_key(api_key: str = "") -> bool: ...\n\n@app.post("/orders", status_code=201)\nasync def create_order(order: OrderCreate) -> dict: ...',
    '''
from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()

class OrderCreate(BaseModel):
    # your code here
    pass

async def require_key(api_key: str = "") -> bool:
    # your code here
    pass

@app.get("/health")
async def health() -> dict:
    return {"status": "ok"}

# The key is not checked yet.
@app.post("/orders", status_code=201)
async def create_order(order: OrderCreate) -> dict:
    # your code here
    pass
''',
    '''
from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()

class OrderCreate(BaseModel):
    item: str = Field(min_length=1, max_length=40)
    qty: int = Field(ge=1, le=20)
    note: str = ""

async def require_key(api_key: str = "") -> bool:
    if api_key != "kadai-secret":
        raise HTTPException(status_code=401, detail="Wrong API key")
    return True

@app.get("/health")
async def health() -> dict:
    return {"status": "ok"}

@app.post("/orders", status_code=201)
async def create_order(order: OrderCreate, _key: bool = Depends(require_key)) -> dict:
    return {"created": True, "order": order.model_dump()}
''',
    [], ['`qty: int = Field(ge=1, le=20)`: `ge` means "greater or equal", `le` means "less or equal".',
         '`Depends(require_key)` as the default value of an argument runs the check before the route.',
         '`order.model_dump()` turns the checked order into a dictionary.'],
    'When your function starts, the visitor and the data are already checked. FastAPI answers 422 for wrong data by itself, and the same `Depends(require_key)` can protect fifty other routes.',
    models=['OrderCreate'],
    api=[([['GET', '/health'], ['POST', '/orders?api_key=kadai-secret', {'item': 'tea', 'qty': 2}]],
          [[200, {'status': 'ok'}], [201, {'created': True, 'order': {'item': 'tea', 'qty': 2, 'note': ''}}]], 'A good order'),
         ([['POST', '/orders', {'item': 'tea', 'qty': 2}], ['POST', '/orders?api_key=wrong', {'item': 'tea', 'qty': 2}]],
          [[401], [401]], 'No key, and a wrong key'),
         ([['POST', '/orders?api_key=kadai-secret', {'item': '', 'qty': 2}], ['POST', '/orders?api_key=kadai-secret', {'item': 'tea', 'qty': 0}],
           ['POST', '/orders?api_key=kadai-secret', {'item': 'tea', 'qty': 21}], ['POST', '/orders?api_key=kadai-secret', {'qty': 1}]],
          [[422], [422], [422], [422]], 'Wrong data'),
         ([['POST', '/orders?api_key=kadai-secret', {'item': 'x' * 40, 'qty': 20, 'note': 'hot'}], ['POST', '/orders?api_key=kadai-secret', {'item': 'x' * 41, 'qty': 1}]],
          [[201, {'created': True, 'order': {'item': 'x' * 40, 'qty': 20, 'note': 'hot'}}], [422]], 'Exactly the longest name')],
    wrong=[(', _key: bool = Depends(require_key)', ''), ('ge=1', 'ge=0'), ('max_length=40', 'max_length=39'), ('min_length=1, ', ''),
           ('note: str = ""', 'note: str'), ('status_code=401', 'status_code=403')])

lab('python-c12-client', 'Test the Whole API', 'medium', 'TestClient, status codes, API tests',
    'Before a colleague changes the API, your tests must be able to say: this used to work.',
    '''
Kavi's API promises:

| Request | Answer |
|---|---|
| `GET /health` | 200 and `{"status": "ok"}` |
| `GET /canvases/0` | 404 |
| `POST /canvases` with a title, without a key | 401 |
| `POST /canvases?api_key=canvas-secret` with an empty title | 422 |
| `POST /canvases?api_key=canvas-secret` with the title `Sunset` | 200, and `created` is `True` |

Write the test `check(client)`. The `client` works like `TestClient`: `client.get(path)` and `client.post(path, json={...})` give an answer with `status_code` and `json()`.

Your test must pass for the good API and fail for every wrong one. `run` is ready.
''',
    'def run(versions: list) -> list:',
    '''
def check(client) -> None:
    # your code here
    pass
''',
    '''
def check(client) -> None:
    health = client.get("/health")
    assert health.status_code == 200
    assert health.json() == {"status": "ok"}
    assert client.get("/canvases/0").status_code == 404
    assert client.post("/canvases", json={"title": "Sunset"}).status_code == 401
    assert client.post("/canvases?api_key=canvas-secret", json={"title": ""}).status_code == 422
    created = client.post("/canvases?api_key=canvas-secret", json={"title": "Sunset"})
    assert created.status_code == 200
    assert created.json()["created"] is True
''',
    [([['good', 'no key check']], 'everybody can write'), ([['good', 'no title check']], 'an empty title is saved'),
     ([['good', 'finds everything']], 'canvas 0 exists'), ([['good', 'sick']], 'health answers with another text'),
     ([['good', 'does not save']], 'the answer is 200, but nothing was created')],
    ['Write one `assert` for each line of the table.', 'Look at the content too, not only at the status: `answer.json() == {...}`.'],
    'Each wrong API breaks exactly one promise. Only a test for that promise finds it. The tests for 401, 404 and 422 matter as much as the one for the good case.',
    ready='''
class Answer:
    def __init__(self, status_code, body):
        self.status_code, self.body = status_code, body

    def json(self):
        return self.body

class FakeClient:
    def __init__(self, fault):
        self.fault = fault

    def get(self, path):
        if path == "/health":
            return Answer(200, {"status": "down" if self.fault == "sick" else "ok"})
        if path == "/canvases/0" and self.fault != "finds everything":
            return Answer(404, {"detail": "Not found"})
        return Answer(200, {"id": 0})

    def post(self, path, json=None):
        if not path.endswith("?api_key=canvas-secret") and self.fault != "no key check":
            return Answer(401, {"detail": "Wrong API key"})
        if not (json or {}).get("title") and self.fault != "no title check":
            return Answer(422, {"detail": "title is too short"})
        return Answer(200, {"created": self.fault != "does not save"})

def run(versions: list) -> list:
    out = []
    for name in versions:
        try:
            check(FakeClient(name))
            out.append("passed")
        except AssertionError:
            out.append("failed")
    return out
''',
    wrong=[('assert created.json()["created"] is True', 'pass'),
           ('assert health.json() == {"status": "ok"}', 'pass'), ('assert client.get("/canvases/0").status_code == 404', 'pass'),
           ('== 422', '>= 200')])

lab('python-c12-fields', 'Only What You Ask For', 'hard', 'GraphQL, recursion, nested data',
    'A phone needs two fields, the office needs twenty. In GraphQL the client decides, with one address for both.',
    '''
A GraphQL server gets the query `{ title owner { name } }`. Here it is already a dictionary: `{"title": None, "owner": {"name": None}}`. `None` means "give me the value", a dictionary means "go in and take only these fields".

Write `pick(data, query)`. It returns only the wanted fields, in the order of the **query**.

- `data` can be a list. Then the query is used for every entry.
- A value can be `None`, for example a canvas without an owner. Then the answer is `None` too.
- If a field does not exist, raise `KeyError`. A real GraphQL server also refuses such a query.

`run` is ready. It turns the `KeyError` into a message.
''',
    'def run(data, query: dict):',
    '''
def pick(data, query: dict):
    # your code here
    pass
''',
    '''
def pick(data, query: dict):
    if data is None:
        return None
    if isinstance(data, list):
        return [pick(entry, query) for entry in data]
    return {field: data[field] if inner is None else pick(data[field], inner) for field, inner in query.items()}
''',
    [([{'id': 1, 'title': 'Sunset', 'width': 200, 'height': 100}, {'title': None, 'width': None}], 'two of four fields'),
     ([{'title': 'Sunset', 'owner': {'name': 'Meena', 'email': 'private'}}, {'owner': {'name': None}, 'title': None}], 'fields of the owner'),
     ([[{'id': 1, 'title': 'A'}, {'id': 2, 'title': 'B'}], {'title': None}], 'a list'),
     ([{'title': 'A', 'comments': [{'text': 'nice', 'by': 'Ravi'}]}, {'comments': {'text': None}}], 'a list inside'),
     ([{'title': 'A', 'owner': None}, {'title': None, 'owner': {'name': None}}], 'no owner'),
     ([{'title': 'A'}, {'colour': None}], 'an unknown field'), ([[], {'title': None}], 'an empty list')],
    ['The function calls itself: once for every entry of a list, and once for every inner query.',
     'Deal with `None` first, then with a list, then with a dictionary.', '`data[field]` already raises `KeyError` for you.'],
    'The answer has exactly the shape of the question. That is the idea of GraphQL. The email of the owner never leaves the server unless somebody asks for it, so a real API also needs a rule about who may ask.',
    ready='''
def run(data, query: dict):
    try:
        return pick(data, query)
    except KeyError as error:
        return f"unknown field: {error.args[0]}"
''',
    wrong=[('data[field] if inner is None else pick(data[field], inner)', 'data[field]'), ('    if data is None:\n        return None\n', ''),
           ('data[field] if', 'data.get(field) if')])

lab('python-c12-orders', 'The Server Sets the Price', 'hard', 'FastAPI, status codes, server-side rules',
    'Never trust a price that comes from the phone. Anybody can change it before it is sent.',
    '''
Finish Kavi's order API. The menu is ready: prices are in paise.

- `GET /items/{item_id}`: the public fields `id`, `name` and `price`. Unknown number: 404. Never show `cost`.
- `POST /orders` with `{"item_id": 1, "qty": 2}`: status 201 with `{"id": 1, "item": "tea", "qty": 2, "total": 3000}`. The total comes from the menu.
- `GET /orders`: all receipts, an empty list at the start.

`POST /orders` refuses some orders. They must not be saved and must not use up a number:

- `qty` is not a whole number from 1 to 10: 422. FastAPI does this for you.
- The dish is unknown: 404.
- The dish is not `available`: 409.

Keep `async def` everywhere. Python in the browser has only one thread.
''',
    'from fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel, Field\n\nclass OrderCreate(BaseModel): ...\n\n@app.get("/items/{item_id}")\nasync def read_item(item_id: int) -> dict: ...\n@app.post("/orders", status_code=201)\nasync def create_order(order: OrderCreate) -> dict: ...\n@app.get("/orders")\nasync def list_orders() -> list: ...',
    '''
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()
MENU = {
    1: {"name": "tea", "price": 1500, "cost": 600, "available": True},
    2: {"name": "dosa", "price": 6000, "cost": 2500, "available": False},
}
ORDERS = []

class OrderCreate(BaseModel):
    # your code here
    pass

@app.get("/items/{item_id}")
async def read_item(item_id: int) -> dict:
    # your code here
    pass

@app.post("/orders", status_code=201)
async def create_order(order: OrderCreate) -> dict:
    # your code here
    pass

@app.get("/orders")
async def list_orders() -> list:
    # your code here
    pass
''',
    '''
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()
MENU = {
    1: {"name": "tea", "price": 1500, "cost": 600, "available": True},
    2: {"name": "dosa", "price": 6000, "cost": 2500, "available": False},
}
ORDERS = []

class OrderCreate(BaseModel):
    item_id: int
    qty: int = Field(ge=1, le=10)

@app.get("/items/{item_id}")
async def read_item(item_id: int) -> dict:
    if item_id not in MENU:
        raise HTTPException(status_code=404, detail="Unknown dish")
    dish = MENU[item_id]
    return {"id": item_id, "name": dish["name"], "price": dish["price"]}

@app.post("/orders", status_code=201)
async def create_order(order: OrderCreate) -> dict:
    dish = MENU.get(order.item_id)
    if dish is None:
        raise HTTPException(status_code=404, detail="Unknown dish")
    if not dish["available"]:
        raise HTTPException(status_code=409, detail="Not available today")
    receipt = {"id": len(ORDERS) + 1, "item": dish["name"], "qty": order.qty, "total": dish["price"] * order.qty}
    ORDERS.append(receipt)
    return receipt

@app.get("/orders")
async def list_orders() -> list:
    return ORDERS
''',
    [], ['`raise HTTPException(status_code=404, detail="...")` ends the function and sends the answer.',
         'Build the answer of `read_item` field by field. If you return the whole dish, everybody sees `cost`.',
         'Check everything first. Save the receipt only in the last step.'],
    'The phone sends only what the customer decides: the dish and the number. Name, price and total come from the server. And because the checks stand in front of `append`, a refused order leaves no trace.',
    models=['OrderCreate'],
    api=[([['GET', '/orders'], ['GET', '/items/1'], ['POST', '/orders', {'item_id': 1, 'qty': 2}], ['GET', '/orders']],
          [[200, []], [200, {'id': 1, 'name': 'tea', 'price': 1500}], [201, {'id': 1, 'item': 'tea', 'qty': 2, 'total': 3000}],
           [200, [{'id': 1, 'item': 'tea', 'qty': 2, 'total': 3000}]]], 'Look at the tea and order it'),
         ([['GET', '/items/9'], ['POST', '/orders', {'item_id': 9, 'qty': 1}], ['POST', '/orders', {'item_id': 2, 'qty': 1}], ['GET', '/orders']],
          [[404], [404], [409], [200, []]], 'Unknown dish, and a dish that is not available'),
         ([['POST', '/orders', {'item_id': 1, 'qty': 0}], ['POST', '/orders', {'item_id': 1, 'qty': 11}], ['POST', '/orders', {'item_id': 1}],
           ['POST', '/orders', {'item_id': 1, 'qty': 10}]],
          [[422], [422], [422], [201, {'id': 1, 'item': 'tea', 'qty': 10, 'total': 15000}]], 'Refused orders use no number'),
         ([['POST', '/orders', {'item_id': 1, 'qty': 1, 'total': 1, 'price': 1}]],
          [[201, {'id': 1, 'item': 'tea', 'qty': 1, 'total': 1500}]], 'A price from the phone is ignored')],
    wrong=[('return {"id": item_id, "name": dish["name"], "price": dish["price"]}', 'return {"id": item_id, **dish}'), ('status_code=409', 'status_code=400'),
           ('le=10', 'lt=10'), ('dish["price"] * order.qty', 'dish["price"]')])

lab('python-c12-flask', 'Check It Yourself', 'medium', 'Flask, validation, status codes',
    'Flask does not check the data for you. One forgotten line, and "two" cups of tea are in your database.',
    '''
In Flask you write the checks yourself. Finish the three functions behind the routes. Each one returns `(body, status)`, as in Flask.

- `create_order(data)`: `item` must be text that is not empty. `qty` must be a whole number, 1 or more. Otherwise return `({"error": "item and qty are required"}, 422)`. A good order gets the next number and the status 201: `{"id": 1, "item": "tea", "qty": 2}`.
- `get_order(order_id)`: the order and 200, or `({"error": "not found"}, 404)`.
- `delete_order(order_id)`: removes it and returns `("", 204)`, or the same 404. A number is never used twice.

`data` can be anything, even `None` or a list. And be careful: for Python, `True` is also an `int`.

`run` is ready.
''',
    'def run(requests: list) -> list:',
    '''
ORDERS = {}
last_id = 0

def create_order(data):
    # your code here
    pass

def get_order(order_id: int):
    # your code here
    pass

def delete_order(order_id: int):
    # your code here
    pass
''',
    '''
ORDERS = {}
last_id = 0

def create_order(data):
    global last_id
    data = data if isinstance(data, dict) else {}
    item, qty = data.get("item"), data.get("qty")
    if not isinstance(item, str) or not item or type(qty) is not int or qty < 1:
        return {"error": "item and qty are required"}, 422
    last_id += 1
    ORDERS[last_id] = {"id": last_id, "item": item, "qty": qty}
    return ORDERS[last_id], 201

def get_order(order_id: int):
    if order_id not in ORDERS:
        return {"error": "not found"}, 404
    return ORDERS[order_id], 200

def delete_order(order_id: int):
    if order_id not in ORDERS:
        return {"error": "not found"}, 404
    del ORDERS[order_id]
    return "", 204
''',
    [([[['POST', {'item': 'tea', 'qty': 2}], ['GET', 1]]], 'create and read'),
     ([[['POST', {'item': 'tea'}], ['POST', {'item': 'tea', 'qty': '2'}], ['POST', {'item': '', 'qty': 1}], ['POST', {'item': 'tea', 'qty': 0}]]], 'wrong data'),
     ([[['POST', None], ['POST', ['tea', 2]], ['POST', {'item': 'tea', 'qty': True}]]], 'no data, a list, and True'),
     ([[['POST', {'item': 'tea', 'qty': 1}], ['DELETE', 1], ['GET', 1], ['DELETE', 1], ['POST', {'item': 'bun', 'qty': 1}]]], 'a deleted number is not used again'),
     ([[['GET', 5]]], 'an order that never existed')],
    ['`data = data if isinstance(data, dict) else {}` makes every other kind of data safe.',
     '`isinstance(True, int)` is true. `type(qty) is not int` refuses it.',
     '`len(ORDERS) + 1` gives a number twice after a delete. Count in `last_id`.'],
    'With FastAPI these checks come from the model. In Flask you see how much that is: type, range, empty text and missing data, for every single field.',
    ready='''
def run(requests: list) -> list:
    global last_id
    ORDERS.clear()
    last_id = 0
    routes = {"POST": create_order, "GET": get_order, "DELETE": delete_order}
    answers = [routes[method](value) for method, value in requests]
    return [[status, body] for body, status in answers]
''',
    wrong=[('type(qty) is not int', 'not isinstance(qty, int)'), ('data = data if isinstance(data, dict) else {}', 'data = data or {}'),
           (' or not item', ''), ('    last_id += 1\n', '    last_id = len(ORDERS) + 1\n')])


async def build():
    await main(sys.argv[1] if len(sys.argv) > 1 else '.', SPECS, 'python-pt2', 'labs')


if __name__ == '__main__' and sys.platform != 'emscripten':
    asyncio.run(build())
