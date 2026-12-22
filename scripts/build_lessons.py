"""Exercises for the labs added in December 2026: Foundations, Core and Web (Chapters 14-24).

Run with: node scripts/run_in_pyodide.mjs scripts/build_lessons.py
Every starter is blank apart from ready-made driver code, so no test passes before the learner writes something.
"""
import sys
from exercise_builder import main

BLANK = '\n    # your code here\n    pass'
OPS, DSA, CORE, WEB = [], [], [], []  # DSA is optional practice


def add(where, ident, title, level, skills, why, prompt, signature, solution, tests, hints, expl, starter=None):
    sig = 'def ' + signature + ':'
    where.append(dict(id=ident, title=title, difficulty=level, concepts=skills.split(', '), why=why,
                      prompt=prompt.strip(), sig=sig, optional=where is DSA, starter=(starter.strip() if starter else sig + BLANK),
                      sol=solution.strip(), tests=tests, hints=hints, expl=expl))


# ── Chapter 1: operators ─────────────────────────────────────────────────────
add(OPS, 'python-c1-flags', 'Permission Flags', 'easy-medium', 'bitwise operators, flags, assignment operators',
    'Linux file permissions, game states and database flags all store many yes/no answers in one number.',
    """
Kavi gives each worker one number that holds all their permissions: `1` is view, `2` is edit, `4` is refund. A worker with `5` can view and refund (`1 + 4`).

Write `change(perms, give, take)` that returns the new number:

1. switch **on** every bit in `give`
2. then switch **off** every bit in `take`

Giving a permission the worker already has, or taking one they do not have, changes nothing. Use bitwise operators.

Examples: `change(1, 4, 0)` → 5, `change(7, 0, 2)` → 5, `change(1, 1, 4)` → 1.
""", 'change(perms: int, give: int, take: int) -> int', """
def change(perms: int, give: int, take: int) -> int:
    perms |= give
    perms &= ~take
    return perms
""", [([1, 4, 0], 'give refund'), ([7, 0, 2], 'take edit away'), ([1, 1, 4], 'already has it, never had it'),
      ([0, 6, 0], 'start with nothing'), ([3, 4, 4], 'given and taken: ends off'), ([7, 0, 7], 'take everything'),
      ([0, 0, 0], 'no change')],
    ['`|` switches bits on. `&` keeps only the bits that are on in both numbers.',
     '`~take` has every bit on except the ones in `take`.',
     'Two lines: `perms |= give`, then `perms &= ~...`.'],
    '`|=` adds bits and never adds the same bit twice, which is why plain `+` is wrong here. `& ~take` keeps every bit except the ones you want to remove.')

add(OPS, 'python-c1-split', 'Split the Bill', 'easy', 'assignment operators, arithmetic operators, precedence',
    'Order of work inside a formula decides who pays too much. Payment apps test exactly this.',
    """
Friends share one bill. Write `each_pays(bill, coupon, tip_percent, friends)` that returns what one friend pays:

1. take `coupon` rupees off the bill, but never go below 0
2. add the tip: `tip_percent` percent of what is left
3. share it equally between `friends`
4. round to 2 decimals

Try to use `-=`, `*=` and `/=`.

Example: `each_pays(500, 100, 10, 4)` → 110.0, because 400 plus 10% is 440, and 440 / 4 is 110.
""", 'each_pays(bill: int, coupon: int, tip_percent: int, friends: int) -> float', """
def each_pays(bill: int, coupon: int, tip_percent: int, friends: int) -> float:
    bill -= coupon
    bill = max(bill, 0)
    bill *= 1 + tip_percent / 100
    bill /= friends
    return round(bill, 2)
""", [([500, 100, 10, 4], 'coupon, tip and four friends'), ([100, 0, 0, 3], 'rounds to 2 decimals'),
      ([50, 80, 10, 2], 'coupon bigger than the bill'), ([240, 0, 5, 1], 'one friend pays it all'),
      ([999, 99, 18, 7], 'awkward numbers')],
    ['Do the steps in the order they are listed. The tip is on what is left after the coupon.',
     '`max(bill, 0)` stops the bill from going below 0.',
     'Adding 10 percent is the same as multiplying by `1 + 10 / 100`.'],
    'Each shortcut updates the same name, so the steps read like the instructions. `*=` works on the whole value on its left, so there are no missing brackets.')

# ── Chapter 2: decisions inside decisions ────────────────────────────────────
add(OPS, 'python-c2-atm', 'ATM Machine', 'easy-medium', 'nested if, branching, order of checks',
    'A real ATM checks in a fixed order. A wrong order can tell a thief that the PIN was right.',
    """
Write `atm(card_ok, pin_ok, balance, amount)` that returns what the screen shows. Check in this order:

- the card is not ok → `"Card blocked"`
- the card is ok, but the PIN is wrong → `"Wrong PIN"`
- card and PIN are ok:
  - `amount` is 0 or less, or not a multiple of 100 → `"Enter a multiple of 100"`
  - `amount` is more than `balance` → `"Not enough money"`
  - otherwise → `"Take your cash"`, and add `" (balance is low)"` if less than 500 is left

Example: `atm(True, True, 1000, 600)` → `"Take your cash (balance is low)"`.
""", 'atm(card_ok: bool, pin_ok: bool, balance: int, amount: int) -> str', """
def atm(card_ok: bool, pin_ok: bool, balance: int, amount: int) -> str:
    if card_ok:
        if pin_ok:
            if amount <= 0 or amount % 100 != 0:
                return "Enter a multiple of 100"
            elif amount > balance:
                return "Not enough money"
            elif balance - amount < 500:
                return "Take your cash (balance is low)"
            else:
                return "Take your cash"
        else:
            return "Wrong PIN"
    else:
        return "Card blocked"
""", [([True, True, 1000, 600], 'cash, but little is left'), ([True, True, 2000, 500], 'plenty left'),
      ([False, False, 1000, 100], 'the card is checked first'), ([True, False, 0, 50], 'the PIN is checked before the amount'),
      ([True, True, 100, 250], 'a wrong amount is checked before the balance'), ([True, True, 400, 500], 'too much'),
      ([True, True, 500, 0], 'zero'), ([True, True, 500, -100], 'below zero'), ([True, True, 600, 100], 'exactly 500 left'),
      ([True, True, 300, 300], 'take everything'), ([True, True, 599, 100], '499 left is low')],
    ['Start with the outer question: is the card ok? Everything else is inside that `if`.',
     'Inside the PIN block, use `if` / `elif` / `elif` / `else`.', '`amount % 100 != 0` means that it is not a multiple of 100.'],
    'Each inner question makes sense only after the outer one was answered. That is the sign that you need nesting.')

add(OPS, 'python-c2-ticket', 'Cinema Ticket', 'medium', 'nested if, elif, boundaries',
    'Ticket, bus and hotel prices are rules inside rules. One wrong boundary means angry customers.',
    """
Write `ticket(age, weekend, student)` that returns the price in rupees.

- younger than 5: free, so 0
- 5 to 17: 100 on a weekend, otherwise 80
- 18 to 59:
  - on a weekend: 200, for students too
  - on other days: 120 for a student, otherwise 150
- 60 or older: 100. On a weekend, people of 80 or older go in free

Example: `ticket(20, False, True)` → 120.
""", 'ticket(age: int, weekend: bool, student: bool) -> int', """
def ticket(age: int, weekend: bool, student: bool) -> int:
    if age < 5:
        return 0
    elif age < 18:
        if weekend:
            return 100
        else:
            return 80
    elif age < 60:
        if weekend:
            return 200
        elif student:
            return 120
        else:
            return 150
    else:
        if weekend and age >= 80:
            return 0
        else:
            return 100
""", [([20, False, True], 'student on a weekday'), ([20, True, True], 'no student price on a weekend'), ([4, True, False], 'small child'),
      ([5, False, True], 'exactly 5'), ([17, True, False], 'exactly 17'), ([18, False, False], 'exactly 18'), ([59, True, False], 'exactly 59'),
      ([60, True, False], 'exactly 60'), ([80, True, False], '80 on a weekend'), ([80, False, False], '80 on a weekday'), ([79, True, True], 'one year too young')],
    ['Make the four age groups first with `if` / `elif` / `elif` / `else`. Then fill in each group.',
     'After `if age < 5`, the next check can be `elif age < 18`. You already know that age is at least 5.',
     'The student question belongs only inside the 18 to 59 group.'],
    'The outer `if` picks the age group, the inner `if` picks the price inside that group. Test every number where a rule changes: 5, 18, 60 and 80.')

add(OPS, 'python-c2-triangle', 'Triangle Judge', 'medium', 'nested if, logical operators, order of checks',
    'This small task is famous in software testing, because almost everybody misses a case the first time.',
    """
Write `triangle(a, b, c)` for three side lengths.

1. If any side is 0 or less → `"Not a triangle"`
2. If two sides together are not longer than the third side → `"Not a triangle"`
3. Otherwise:
   - all three sides equal → `"Equilateral"`
   - exactly two sides equal → `"Isosceles"`
   - no equal sides → `"Right scalene"` if it has a right angle, otherwise `"Scalene"`

It has a right angle when the squares of the two shorter sides add up to the square of the longest side. The longest side can be in any position.

Example: `triangle(3, 5, 4)` → `"Right scalene"`.
""", 'triangle(a: int, b: int, c: int) -> str', """
def triangle(a: int, b: int, c: int) -> str:
    if a <= 0 or b <= 0 or c <= 0:
        return "Not a triangle"
    if a + b <= c or a + c <= b or b + c <= a:
        return "Not a triangle"
    if a == b == c:
        return "Equilateral"
    elif a == b or b == c or a == c:
        return "Isosceles"
    else:
        if a * a + b * b == c * c or a * a + c * c == b * b or b * b + c * c == a * a:
            return "Right scalene"
        else:
            return "Scalene"
""", [([3, 5, 4], 'right angle, longest side in the middle'), ([5, 5, 5], 'all equal'), ([5, 5, 8], 'first two equal'), ([8, 5, 5], 'last two equal'),
      ([5, 8, 5], 'first and last equal'), ([4, 5, 6], 'nothing special'), ([1, 2, 3], 'flat: 1 + 2 is not longer than 3'), ([3, 1, 2], 'flat, longest first'),
      ([1, 3, 2], 'flat, longest in the middle'), ([0, 0, 0], 'zero sides'), ([-3, -3, -3], 'negative sides'), ([13, 5, 12], 'right angle, longest first'),
      ([5, 12, 13], 'right angle, longest last'), ([1, 1, 1], 'the smallest triangle')],
    ['Throw out the impossible cases first. After that you can trust the numbers.', 'Check "all equal" before "two equal". Otherwise 5, 5, 5 stops too early.',
     'There are three possible longest sides, so the last check needs three parts joined with `or`.'],
    'The order carries meaning: impossible, then all equal, then two equal, then the rest. Each check may use what the earlier ones already ruled out.')

add(OPS, 'python-c2-middle', 'The Middle One', 'medium', 'nested if, comparison',
    'The middle of three values is used in sorting, in sensors and in image filters.',
    """
Write `middle(a, b, c)` that returns the middle value of three numbers. Use only `if`, `elif`, `else` and comparisons: no `sorted`, `min`, `max` or lists.

Equal numbers are allowed: `middle(7, 7, 2)` → 7.

Example: `middle(9, 2, 5)` → 5.
""", 'middle(a: int, b: int, c: int) -> int', """
def middle(a: int, b: int, c: int) -> int:
    if a <= b:
        if b <= c:
            return b
        elif a <= c:
            return c
        else:
            return a
    else:
        if a <= c:
            return a
        elif b <= c:
            return c
        else:
            return b
""", [([9, 2, 5], 'big, small, middle'), ([1, 2, 3], 'going up'), ([3, 2, 1], 'going down'), ([1, 3, 2], 'last is the middle'), ([2, 1, 3], 'first is the middle, up'),
      ([2, 3, 1], 'first is the middle, down'), ([7, 7, 2], 'two equal big ones'), ([2, 7, 2], 'two equal small ones'), ([-1, 0, -5], 'negative numbers'), ([4, 4, 4], 'all equal')],
    ['Ask first: is `a <= b`? Now you know the order of two of them. Where does `c` go?',
     'If `a <= b`, there are three places for `c`: after `b`, between them, or before `a`.',
     'The `else` half is the same idea with `a` and `b` swapped.'],
    'Three numbers have six orders. Two or three questions reach all six. Draw it as a tree and the code writes itself.')

add(OPS, 'python-c2-delivery', 'Fix the Delivery Fee', 'medium', 'nested if, debugging, indentation',
    'This is the most common bug in nested code: a case falls into a gap and nobody notices until a customer complains.',
    """
The starter code has a bug. Fix it.

`fee(km, member, rain)` returns the delivery fee in rupees:

- more than 10 km → `-1`, because Kavi does not deliver that far
- a member pays 0 up to 5 km, and 20 for more than 5 km
- everyone else pays 30 up to 5 km, and 50 for more than 5 km
- rain adds 10 for everyone who gets a delivery, members too

Example: `fee(3, True, True)` → 10.
""", 'fee(km: int, member: bool, rain: bool) -> int', """
def fee(km: int, member: bool, rain: bool) -> int:
    if km > 10:
        return -1
    if member:
        if km > 5:
            price = 20
        else:
            price = 0
    else:
        if km > 5:
            price = 50
        else:
            price = 30
    if rain:
        price += 10
    return price
""", [([3, True, True], 'member, near, rain'), ([3, True, False], 'member, near'), ([8, True, False], 'member, far'), ([3, False, False], 'near'),
      ([8, False, True], 'far, rain'), ([5, False, False], 'exactly 5 km'), ([5, True, False], 'member, exactly 5 km'), ([6, False, False], 'just over 5 km'), ([6, True, False], 'member, just over 5 km'), ([10, True, True], 'exactly 10 km'), ([11, True, True], 'too far, even in the rain')],
    ['Follow `fee(3, True, False)` line by line with your finger. Which `return` does it reach?',
     'Once Python enters `if member:`, it does not look at the `elif` and `else` parts of the same level.',
     'Set `price` in every branch first. Add the rain at the end, outside the member check.'],
    'A near member entered the first block, found no matching inner `if`, and fell to the end with the start price. Give each inner `if` an `else`, so there is no gap.',
    starter="""def fee(km: int, member: bool, rain: bool) -> int:
    price = 30
    if member:
        if km > 5:
            price = 20
    elif km > 5:
        price = 50
        if rain:
            price += 10
    elif km > 10:
        return -1
    return price""")

add(OPS, 'python-c2-nextday', 'Tomorrow', 'hard', 'nested if, leap year, boundaries',
    'Calendar bugs have stopped payment machines, phones and planes. Now you know how hard one day can be.',
    """
Write `tomorrow(day, month, year)` that returns the next date as text like `"1/3/2024"`. The date you get is always a real one. Do not import `datetime`.

- April, June, September and November have 30 days
- February has 28 days, or 29 in a leap year
- a year is a leap year if it divides by 400, or if it divides by 4 but not by 100
- all other months have 31 days

Example: `tomorrow(28, 2, 2024)` → `"29/2/2024"`.
""", 'tomorrow(day: int, month: int, year: int) -> str', """
def tomorrow(day: int, month: int, year: int) -> str:
    if month == 2:
        if year % 400 == 0 or (year % 4 == 0 and year % 100 != 0):
            last = 29
        else:
            last = 28
    elif month in (4, 6, 9, 11):
        last = 30
    else:
        last = 31
    if day < last:
        day += 1
    else:
        day = 1
        if month == 12:
            month = 1
            year += 1
        else:
            month += 1
    return f"{day}/{month}/{year}"
""", [([28, 2, 2024], 'leap year'), ([28, 2, 2023], 'normal year'), ([29, 2, 2024], 'end of a leap February'), ([28, 2, 1900], '1900 is not a leap year'),
      ([28, 2, 2000], '2000 is a leap year'), ([27, 2, 2023], 'one day before the end of February'), ([29, 4, 2025], 'one day before the end of April'), ([31, 12, 2025], 'New Year'), ([30, 4, 2025], 'end of April'), ([30, 5, 2025], 'May has 31 days'),
      ([30, 6, 2025], 'end of June'), ([30, 9, 2025], 'end of September'), ([30, 11, 2025], 'end of November'), ([31, 7, 2025], 'end of July'),
      ([30, 8, 2025], 'August has 31 days'), ([30, 12, 2025], 'one day before the last'), ([9, 1, 2025], 'an ordinary day'), ([30, 1, 2025], 'January has 31 days'),
      ([30, 3, 2025], 'March has 31 days'), ([30, 7, 2025], 'July has 31 days'), ([30, 10, 2025], 'October has 31 days')],
    ['Two separate questions: how many days does this month have? Then: what is the next date?',
     'The leap year question is needed only inside `if month == 2:`.', 'Three cases: a normal day, the last day of a month, the last day of the year.'],
    'Splitting the job in two keeps each `if` small. One giant nested block would need the same date step written in every branch.')

# ── Chapter 1: numbers and text up close ─────────────────────────────────────
add(OPS, 'python-c1-gst', 'Exact GST', 'medium', 'decimal, rounding, money',
    'Tax must be right to the paisa. Floats fail this, and accountants notice.',
    """
Write `with_gst(price, percent)`. Both are texts, like `"99.95"` and `"5"`. Return the price with the tax added, as text with exactly two decimals.

Work with `Decimal`. A half paisa goes **up** (`ROUND_HALF_UP`).

Example: `with_gst("0.50", "5")` → `"0.53"`, because the exact answer is 0.525.
""", 'with_gst(price: str, percent: str) -> str', """
from decimal import Decimal, ROUND_HALF_UP

def with_gst(price: str, percent: str) -> str:
    total = Decimal(price) * (100 + Decimal(percent)) / 100
    return str(total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
""", [(['0.50', '5'], 'exactly half a paisa'), (['100', '18'], 'a whole number'), (['0.10', '5'], 'half a paisa, small price'),
      (['99.95', '12'], 'rounds normally'), (['20.00', '0'], 'no tax keeps two decimals'), (['1234567.89', '28'], 'a large bill'), (['0.90', '2.5'], 'tax with a decimal')],
    ['`Decimal("0.50")` from text is exact. Do not use `float` anywhere.', 'Price times (100 + percent), divided by 100.',
     '`total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)` gives two decimals.'],
    '`round()` and f-strings send a half to the even neighbour, so 0.525 becomes 0.52. Tax rules usually say that a half goes up, and `quantize` lets you choose.',
    starter='from decimal import Decimal, ROUND_HALF_UP\n\ndef with_gst(price: str, percent: str) -> str:' + BLANK)

add(OPS, 'python-c1-colour', 'Hex Colour', 'easy-medium', 'number bases, slicing, f-strings',
    'Every web colour is three numbers written in base 16.',
    """
Write `rgb(colour)` for a web colour like `"#ff8800"`. Return the red, green and blue parts as text: `"255,136,0"`.

Each part is two hex digits. Upper and lower case both work, and the `#` may be missing.

Example: `rgb("#ff8800")` → `"255,136,0"`.
""", 'rgb(colour: str) -> str', """
def rgb(colour: str) -> str:
    colour = colour.removeprefix("#")
    red = int(colour[0:2], 16)
    green = int(colour[2:4], 16)
    blue = int(colour[4:6], 16)
    return f"{red},{green},{blue}"
""", [(['#ff8800'], 'orange'), (['#000000'], 'black'), (['FFFFFF'], 'no #, upper case'), (['#0a0B0c'], 'mixed case'), (['102030'], 'no #')],
    ['`int("ff", 16)` reads base 16.', '`removeprefix("#")` does nothing when there is no `#`.', 'Slices: `[0:2]`, `[2:4]`, `[4:6]`.'],
    'Two hex digits hold 0 to 255, which is exactly one byte. That is why colours are written this way.')

add(OPS, 'python-c1-billline', 'Bill Line', 'easy-medium', 'f-strings, format spec, alignment',
    'Reports, logs and receipts are read by people. Lined-up columns make mistakes visible.',
    """
Write `line(name, qty, price)` that returns one line of a bill, always 30 characters long for normal names:

- the name on the left in 14 places. If it is longer, use only the first 14 characters
- the quantity on the right in 4 places
- `qty * price` on the right in 12 places, with a thousands separator and 2 decimals

Example: `line("Tea", 3, 12.5)` → `"Tea              3       37.50"`.
""", 'line(name: str, qty: int, price: float) -> str', """
def line(name: str, qty: int, price: float) -> str:
    return f"{name[:14]:<14}{qty:>4}{qty * price:>12,.2f}"
""", [(['Tea', 3, 12.5], 'a normal line'), (['Filter coffee special', 10, 45], 'a long name is cut'), (['Wedding order', 1200, 80], 'thousands separator'),
      (['', 0, 5], 'empty name, zero'), (['ExactlyFourteen'[:14], 1, 1234567.891], 'a very big price')],
    ['After the colon: `<14` is left in 14 places, `>4` is right in 4.', 'You can slice inside the braces: `{name[:14]:<14}`.', 'Put the pieces together: `>12,.2f`.'],
    'The order in a format spec is always: fill, align, width, comma, decimals, type.')

add(OPS, 'python-c1-phone', 'Clean the Phone Number', 'medium', 'translate, string methods, slicing',
    'People type phone numbers in ten different ways. The database needs one.',
    """
Write `clean_phone(text)` that returns an Indian mobile number as 10 digits, or `""` if it is not valid.

1. remove spaces, `-`, `(`, `)` and `.`
2. then remove `+91` from the start, or one `0` from the start
3. valid means: exactly 10 digits from `0` to `9`, and the first is 6, 7, 8 or 9

Example: `clean_phone("+91 98765-43210")` → `"9876543210"`.
""", 'clean_phone(text: str) -> str', """
def clean_phone(text: str) -> str:
    text = text.translate(str.maketrans("", "", " -()."))
    if text.startswith("+91"):
        text = text[3:]
    elif text.startswith("0"):
        text = text[1:]
    if len(text) == 10 and text.isascii() and text.isdigit() and text[0] in "6789":
        return text
    return ""
""", [(['+91 98765-43210'], 'country code'), (['098765 43210'], 'starts with 0'), (['(98765) 43.210'], 'brackets and a dot'), (['12345'], 'too short'),
      (['5876543210'], 'wrong first digit'), (['98765432101'], 'too long'), (['98765x3210'], 'a letter inside'), ([''], 'empty'), (['6000000000'], 'the lowest valid start'),
      (['+91 0 98765 43210'], 'only one of the two is removed'), (['9876543²10'], 'a small ² is not a digit from 0 to 9')],
    ['`str.maketrans("", "", " -().")` makes a table that deletes those characters.', 'Use `if` / `elif` for the start, so only one of them is removed.',
     'Check the length before you look at `text[0]`.'],
    'First bring the text into one shape, then check it. Checking the raw text would need a rule for every way of typing.')

# ── Chapters 3 and 4: match on shapes, yield from ────────────────────────────
add(OPS, 'python-c3-command', 'Command Reader', 'medium', 'match, structural patterns, validation',
    'Chat bots, game consoles and API events all arrive as shapes you must recognise.',
    """
Write `read(event)` for Kavi's order robot. `event` can be a list or a dict. Return a text:

- `["add", item]` → `"add 1 tea"`
- `["add", item, qty]` where `qty` is an `int` above 0 → `"add 3 tea"`
- `["remove", item]` or `["delete", item]` → `"remove tea"`
- `["pay", …]` with one or more amounts → `"pay "` and their sum
- a dict with `"type": "refund"` and an `"amount"`, other keys are allowed → `"refund 20"`
- everything else → `"?"`

Try `match`. Example: `read(["add", "tea", 3])` → `"add 3 tea"`.
""", 'read(event: list | dict) -> str', """
def read(event: list | dict) -> str:
    match event:
        case ["add", item]:
            return f"add 1 {item}"
        case ["add", item, int(qty)] if qty > 0:
            return f"add {qty} {item}"
        case ["remove" | "delete", item]:
            return f"remove {item}"
        case ["pay", first, *rest]:
            return f"pay {first + sum(rest)}"
        case {"type": "refund", "amount": amount}:
            return f"refund {amount}"
        case _:
            return "?"
""", [([['add', 'tea', 3]], 'three parts'), ([['add', 'bun']], 'two parts'), ([['add', 'vada', 1]], 'one is above 0'), ([['delete', 'bun']], 'another word for remove'), ([['remove', 'tea']], 'remove'),
      ([['pay', 10, 20, 5]], 'several amounts'), ([['pay', 7]], 'one amount'), ([['pay']], 'nothing to pay'), ([{'type': 'refund', 'amount': 20, 'by': 'Ravi'}], 'a dict with an extra key'),
      ([{'type': 'refund'}], 'no amount'), ([['add', 'tea', 0]], 'zero is not above 0'), ([['add', 'tea', 'two']], 'quantity is text'), ([[]], 'empty list'), ([['dance']], 'unknown'),
      ([['remove', 'tea', 2]], 'too many parts')],
    ['`case ["add", item]:` checks the word and saves the item in one step.', '`"remove" | "delete"` means one or the other.', '`["pay", first, *rest]` needs at least one amount.'],
    'With `if` you would check the type, the length and each position by hand. A pattern does all of it in one line, and it reads like the data.')

add(OPS, 'python-c4-chain', 'Chained Countdown', 'medium', 'generators, yield from, recursion',
    'Reading nested folders, comments and menus is the same job: walk, and hand over to the smaller walk.',
    """
A menu is a nested list. A text is a dish. A list is a group: its first element is the name of the group, the rest are dishes or more groups.

Write a **generator** `walk(menu, path="")` that yields one text for each dish: the group names and the dish, joined with `/`.

`paths(menu)` is ready and collects the result.

Example: `paths(["Menu", "Water", ["Hot", "Tea", "Coffee"]])` → `["Menu/Water", "Menu/Hot/Tea", "Menu/Hot/Coffee"]`.
""", 'paths(menu: list) -> list', """
def walk(menu, path=""):
    name, *parts = menu
    path += name + "/"
    for part in parts:
        if isinstance(part, list):
            yield from walk(part, path)
        else:
            yield path + part

def paths(menu: list) -> list:
    result = walk(menu)
    if isinstance(result, list):
        raise TypeError("walk must be a generator: use yield")
    return list(result)
""", [([['Menu', 'Water', ['Hot', 'Tea', 'Coffee']]], 'one group inside'), ([['Menu']], 'an empty group'), ([['A', ['B', ['C', 'x']]]], 'three levels'),
      ([['A', ['B', 'x'], 'y', ['C', 'z']]], 'the order is kept'), ([['A', ['B'], 'x']], 'an empty group inside')],
    ['`name, *parts = menu` splits the group name from the rest.', 'For a dish: `yield`. For a group: `yield from walk(...)` with the longer path.',
     'Calling `walk(part, path)` without `yield from` does nothing.'],
    '`yield from` passes every value of the inner walk to the outside. Without it, the inner generator is created and thrown away.',
    starter='''def walk(menu, path=""):
    # your code here
    pass

# This part is ready: it collects what your generator gives.
def paths(menu: list) -> list:
    result = walk(menu)
    if isinstance(result, list):
        raise TypeError("walk must be a generator: use yield")
    return list(result)''')

# ── Chapter 4C: harder algorithms (optional, so they never block a beginner) ──
add(DSA, 'python-c4c-x-shifts', 'Join the Shifts', 'medium', 'greedy, intervals, sorting',
    'Calendars, booking systems and maps all merge overlapping ranges.',
    """
Kavi's helpers write down their shifts as `[start, end]`. Write `join(shifts)` that joins shifts which overlap or touch, and returns the result sorted by start.

Do not change the list you were given.

Example: `join([[9, 12], [15, 18], [11, 14]])` → `[[9, 14], [15, 18]]`.
""", 'join(shifts: list) -> list', """
def join(shifts: list) -> list:
    result = []
    for start, end in sorted(shifts):
        if result and start <= result[-1][1]:
            result[-1][1] = max(result[-1][1], end)
        else:
            result.append([start, end])
    return result
""", [([[[9, 12], [15, 18], [11, 14]]], 'two overlap'), ([[]], 'no shifts'), ([[[1, 2], [2, 3]]], 'touching shifts join'), ([[[1, 10], [2, 3]]], 'one inside the other'),
      ([[[5, 6], [1, 2], [3, 4]]], 'no overlap, not sorted'), ([[[1, 4], [3, 6], [5, 8]]], 'a chain'), ([[[1, 2], [5, 7], [6, 9]]], 'the second group grows')],
    ['Sort by start first.', 'Compare each shift with the last one in your result.', 'When joining, the new end is the **larger** of the two ends.'],
    'After sorting, a shift can only overlap with the last joined one. One pass is enough: O(n log n) because of the sort.')

add(DSA, 'python-c4c-x-span', 'Stock Span', 'hard', 'monotonic stack, arrays',
    'A classic interview question that turns O(n²) into O(n) with one stack.',
    """
For each day, how many days in a row, ending with that day, had a price **not higher** than the price of that day? The day itself counts, so the answer is at least 1.

Write `span(prices)` that returns the list of answers. Aim for O(n): going back day by day from every day is O(n²), too slow for years of prices.

Example: `span([100, 80, 60, 70, 60, 75, 85])` → `[1, 1, 1, 2, 1, 4, 6]`.
""", 'span(prices: list) -> list', """
def span(prices: list) -> list:
    result = []
    higher = []
    for day, price in enumerate(prices):
        while higher and prices[higher[-1]] <= price:
            higher.pop()
        result.append(day - higher[-1] if higher else day + 1)
        higher.append(day)
    return result
""", [([[100, 80, 60, 70, 60, 75, 85]], 'the example'), ([[]], 'no days'), ([[5, 5, 5]], 'equal prices count'), ([[3, 2, 1]], 'falling'), ([[1, 2, 3]], 'rising')],
    ['Keep a stack of days whose price is higher than everything after them.', 'Pop every day whose price is not higher than today.', 'The day left on top is the last higher day. The answer is the distance to it.'],
    'Each day is pushed once and popped at most once, so the total work is O(n).')

add(DSA, 'python-c4c-x-route', 'Cheapest Route', 'hard', 'dijkstra, heap, graphs',
    'Every maps app answers this question millions of times a day.',
    """
`roads` maps a place to a dict of neighbours and prices. Roads go one way. Write `cheapest(roads, start, goal)` that returns `[total, path]` for the cheapest way, or `[-1, []]` if there is none.

Prices are 0 or more. If two ways cost the same, return the path that comes first in alphabetical order. A place may appear only as a neighbour.

Example: `cheapest({"A": {"B": 5, "C": 1}, "C": {"B": 2}}, "A", "B")` → `[3, ["A", "C", "B"]]`.
""", 'cheapest(roads: dict, start: str, goal: str) -> list', """
import heapq

def cheapest(roads: dict, start: str, goal: str) -> list:
    heap = [(0, [start])]
    done = set()
    while heap:
        total, path = heapq.heappop(heap)
        place = path[-1]
        if place == goal:
            return [total, path]
        if place in done:
            continue
        done.add(place)
        for neighbour, price in roads.get(place, {}).items():
            if neighbour not in done:
                heapq.heappush(heap, (total + price, path + [neighbour]))
    return [-1, []]
""", [([{'A': {'B': 5, 'C': 1}, 'C': {'B': 2}}, 'A', 'B'], 'the longer way is cheaper'), ([{'A': {'B': 1}}, 'B', 'A'], 'one way only'), ([{'A': {}}, 'A', 'A'], 'already there'),
      ([{'A': {'C': 1, 'B': 1}, 'B': {'D': 1}, 'C': {'D': 1}}, 'A', 'D'], 'same price, alphabetical path'), ([{'A': {'B': 1}, 'B': {'A': 1, 'C': 4}}, 'A', 'C'], 'a circle'),
      ([{'A': {'B': 2, 'C': 5}, 'B': {'C': 2, 'D': 9}, 'C': {'D': 1}}, 'A', 'D'], 'three steps are best')],
    ['Put `(total, path)` in a heap. The cheapest comes out first.', 'Skip a place that is already finished.', 'Lists compare alphabetically, so the heap also solves the tie.'],
    'The first time the goal comes out of the heap, no cheaper way can exist, because all prices are 0 or more.')

add(DSA, 'python-c4c-x-order', 'Study Order', 'hard', 'topological sort, graphs',
    'Package managers, build tools and course plans all need this order.',
    """
`needs` maps a course to the list of courses that must come before it. Every course is a key. Write `study_order(needs)`.

Return all courses in a possible order. When several are ready, always take the first in alphabetical order. If there is a circle, return `[]`.

Example: `study_order({"Django": ["Python"], "Python": [], "CSS": []})` → `["CSS", "Python", "Django"]`.
""", 'study_order(needs: dict) -> list', """
import heapq

def study_order(needs: dict) -> list:
    waiting = {name: len(before) for name, before in needs.items()}
    followers = {name: [] for name in needs}
    for name, before in needs.items():
        for first in before:
            followers[first].append(name)
    ready = [name for name, n in waiting.items() if n == 0]
    heapq.heapify(ready)
    order = []
    while ready:
        done = heapq.heappop(ready)
        order.append(done)
        for name in followers[done]:
            waiting[name] -= 1
            if waiting[name] == 0:
                heapq.heappush(ready, name)
    return order if len(order) == len(needs) else []
""", [([{'Django': ['Python'], 'Python': [], 'CSS': []}], 'two are ready'), ([{}], 'no courses'), ([{'A': ['B'], 'B': ['A']}], 'a circle'), ([{'A': ['A']}], 'needs itself'),
      ([{'D': ['B', 'C'], 'C': ['A'], 'B': ['A'], 'A': []}], 'a diamond'), ([{'Z': [], 'B': ['Z'], 'C': []}], 'a new one becomes ready and goes first'),
      ([{'X': [], 'A': ['B'], 'B': ['A']}], 'part of it is a circle')],
    ['Count for each course how many are still missing.', 'A heap always gives the first ready course in alphabetical order.', 'If some courses never become ready, there is a circle.'],
    'Each course and each link is handled once. Shorter output than input is the sign of a circle.')

add(DSA, 'python-c4c-x-friends', 'Friend Groups', 'hard', 'union-find, graphs',
    'Social networks, image editing and network checks ask: who belongs together?',
    """
`people` is a list of names and `pairs` a list of `[a, b]` friends. Friends of friends are in the same group. Write `groups(people, pairs)` that returns the group sizes, largest first.

Example: `groups(["a", "b", "c", "d"], [["a", "b"], ["b", "c"]])` → `[3, 1]`.
""", 'groups(people: list, pairs: list) -> list', """
def groups(people: list, pairs: list) -> list:
    leader = {name: name for name in people}

    def find(x):
        while leader[x] != x:
            leader[x] = leader[leader[x]]
            x = leader[x]
        return x

    for a, b in pairs:
        leader[find(a)] = find(b)
    sizes = {}
    for name in people:
        top = find(name)
        sizes[top] = sizes.get(top, 0) + 1
    return sorted(sizes.values(), reverse=True)
""", [([['a', 'b', 'c', 'd'], [['a', 'b'], ['b', 'c']]], 'three and one'), ([[], []], 'nobody'), ([['a', 'b'], []], 'no friends'), ([['a', 'b'], [['a', 'b'], ['b', 'a']]], 'the same pair twice'),
      ([['a', 'b', 'c', 'd'], [['a', 'b'], ['c', 'd'], ['a', 'd']]], 'two groups become one'), ([['a', 'b', 'c', 'd', 'e'], [['e', 'd'], ['a', 'c']]], 'two pairs')],
    ['Everybody starts as their own leader.', 'Join the **leaders**, not the people: `leader[find(a)] = find(b)`.', 'At the end, count how many people have the same leader.'],
    'BFS from each person also works. Union-Find is better when new pairs arrive all the time.')

add(DSA, 'python-c4c-x-prefix', 'Shortest Prefix', 'hard', 'trie, strings, dictionaries',
    'Phones and terminals use this to complete what you type with as few keys as possible.',
    """
How many letters must you type until only one word is left? Write `shortest(words)` that returns, for each word, the shortest start that no other word has. The words are all different. If a word is the start of another word, its answer is the whole word.

Example: `shortest(["tea", "team", "bun"])` → `["tea", "team", "b"]`.
""", 'shortest(words: list) -> list', """
def shortest(words: list) -> list:
    root = {}
    for word in words:
        node = root
        for letter in word:
            node = node.setdefault(letter, {"count": 0})
            node["count"] += 1
    result = []
    for word in words:
        node = root
        prefix = word
        for i, letter in enumerate(word, 1):
            node = node[letter]
            if node["count"] == 1:
                prefix = word[:i]
                break
        result.append(prefix)
    return result
""", [([['tea', 'team', 'bun']], 'one word inside another'), ([[]], 'no words'), ([['tea']], 'one word'), ([['abc', 'abd', 'b']], 'different at the end'), ([['car', 'cat', 'dog', 'do']], 'mixed')],
    ['Build a trie and count in each node how many words pass through it.', 'Walk down each word until the count is 1.', 'If the count never becomes 1, the answer is the whole word.'],
    'Comparing every pair of words is O(n²). The trie needs only as many steps as there are letters.')

add(DSA, 'python-c4c-x-bag', 'Fill the Bag', 'hard', 'dynamic programming, knapsack',
    'Budgets, cargo and advertising plans are knapsack problems.',
    """
Write `best_value(items, limit)`. Each item is `[weight, value]` and can be taken once. Return the highest total value with a total weight of at most `limit`. Weights are whole numbers of at least 1.

One test has 60 items, so trying every combination is too slow.

Example: `best_value([[2, 30], [3, 50], [4, 60]], 5)` → 80.
""", 'best_value(items: list, limit: int) -> int', """
def best_value(items: list, limit: int) -> int:
    best = [0] * (limit + 1)
    for weight, value in items:
        for space in range(limit, weight - 1, -1):
            best[space] = max(best[space], best[space - weight] + value)
    return best[limit]
""", [([[[2, 30], [3, 50], [4, 60]], 5], 'two items fit'), ([[], 10], 'no items'), ([[[5, 10]], 4], 'too heavy'), ([[[1, 10]], 5], 'an item cannot be used twice'),
      ([[[6, 100], [5, 70], [5, 70]], 10], 'the best single item is a trap'), ([[[3, 5]], 0], 'no space'), ([[[i % 7 + 1, i * 13 % 50 + 1] for i in range(60)], 100], '60 items')],
    ['`best[space]` is the best value with that much space.', 'For each item: leave it, or take it and add `best[space - weight]`.', 'Go from the largest space down, so that an item is used once.'],
    'The work is items × limit, not 2 to the power of items. Taking the best value per kilo first (greedy) fails when items cannot be cut.')

add(DSA, 'python-c4c-x-common', 'Common Letters', 'hard', 'dynamic programming, strings',
    'Git uses this idea to show which lines changed between two versions.',
    """
Write `common(a, b)` that returns the **length** of the longest row of letters that appears in both texts in the same order. Other letters may stand between them.

Example: `common("kavi", "kaapi")` → 3, because `k`, `a`, `i` appear in both.
""", 'common(a: str, b: str) -> int', """
def common(a: str, b: str) -> int:
    above = [0] * (len(b) + 1)
    for x in a:
        row = [0]
        for j, y in enumerate(b):
            row.append(above[j] + 1 if x == y else max(above[j + 1], row[j]))
        above = row
    return above[-1]
""", [(['kavi', 'kaapi'], 'the example'), (['', 'tea'], 'an empty text'), (['abc', 'xyz'], 'nothing in common'), (['abc', 'cba'], 'the order matters'), (['aaaa', 'aa'], 'repeated letters'),
      (['tea', 'tea'], 'the same text'), (['abcbdab' * 4, 'bdcaba' * 4], 'longer texts')],
    ['Make a table: rows for the letters of `a`, columns for the letters of `b`.', 'Equal letters: the diagonal cell plus 1. Different: the larger of the cell above and the cell to the left.',
     'You only need the row above, not the whole table.'],
    'The table has len(a) × len(b) cells and each one needs a single step.')

# ── Chapter 5: arguments ─────────────────────────────────────────────────────
add(CORE, 'python-c5-shared', 'The Shared List', 'medium', 'mutable defaults, debugging, functions',
    'This is the most famous Python bug. It passes a quick test and fails with the second customer.',
    """
The starter code has a bug. Fix it.

`add_item(item, order=...)` adds one item and returns the order. When no order is given, it starts a **new** one. When an order is given, the caller's list must **not** change: return a new list.

`day(steps)` is ready. For a text it calls `add_item(text)`. For `[order, item]` it calls `add_item(item, order)`. It returns every result, and then the given orders as they are at the end.

Example: `day(["tea", "bun"])` → `[["tea"], ["bun"]]`.
""", 'day(steps: list) -> list', """
def add_item(item, order=None):
    if order is None:
        order = []
    return order + [item]

def day(steps: list) -> list:
    results, given = [], []
    for step in steps:
        if isinstance(step, str):
            results.append(add_item(step))
        else:
            order, item = step
            results.append(add_item(item, order))
            given.append(order)
    return results + given
""", [([['tea', 'bun']], 'two customers'), ([['tea']], 'one customer'), ([[[['tea'], 'bun']]], 'the given list stays as it was'), ([[[[], 'bun'], 'tea']], 'an empty order is still an order'), ([[]], 'nobody')],
    ['When is the default list created? How many times?', 'Use `None` as the default and make the list inside the function.', '`order + [item]` makes a new list. `append` changes the old one.'],
    'The `def` line runs once, so its default list is shared by all calls. `order + [item]` also protects the list of the caller.',
    starter="""def add_item(item, order=[]):
    order.append(item)
    return order

# This part is ready.
def day(steps: list) -> list:
    results, given = [], []
    for step in steps:
        if isinstance(step, str):
            results.append(add_item(step))
        else:
            order, item = step
            results.append(add_item(item, order))
            given.append(order)
    return results + given""")

add(CORE, 'python-c5-strict', 'Strict Bill', 'medium', 'keyword-only, positional-only, signatures',
    'A good signature makes wrong calls impossible, so nobody has to guess what True means.',
    """
Write a function `bill` with these rules:

- `price`: by **position only**
- `qty`: by position or by name, 1 when missing
- `gst` and `parcel`: by **name only**, both `False` when missing

It returns `price * qty`, plus 5 for a parcel, and then 10 percent more with `gst`. Round the result to 2 decimals.

`try_calls(calls)` is ready. Each call is `[args, kwargs]`. A call that breaks a rule gives `"TypeError"`.

Example: `try_calls([[[100, 2], {}], [[100, 2, True], {}]])` → `[200, "TypeError"]`.
""", 'try_calls(calls: list) -> list', """
def bill(price, /, qty=1, *, gst=False, parcel=False):
    total = price * qty
    if parcel:
        total += 5
    if gst:
        total *= 1.1
    return round(total, 2)

def try_calls(calls: list) -> list:
    out = []
    for args, kwargs in calls:
        try:
            out.append(bill(*args, **kwargs))
        except TypeError:
            out.append("TypeError")
    return out
""", [([[[[100, 2], {}], [[100, 2, True], {}]]], 'gst needs its name'), ([[[[100], {'qty': 3, 'gst': True}]]], 'by name'), ([[[[], {'price': 100}], [[7], {}]]], 'price has no name outside'),
      ([[[[100], {'gst': True, 'parcel': True}]]], 'the parcel is taxed too'), ([[[[100, 1, True, True], {}], [[], {}], [[50], {'parcel': True}]]], 'mixed calls'), ([[[[33.33], {'gst': True}], [[9.99, 3], {}]]], 'two decimals')],
    ['`/` ends the position-only part. `*` starts the name-only part.', 'The order in the brackets: `price, /, qty=1, *, gst=False, parcel=False`.', 'Add the parcel first, then the tax.'],
    'With `*`, a reader sees `gst=True` at every call. With `/`, you may rename `price` later without breaking anybody.',
    starter='''# Write bill here
def bill():
    # your code here
    pass

# This part is ready: it tries calls with your signature.
def try_calls(calls: list) -> list:
    out = []
    for args, kwargs in calls:
        try:
            out.append(bill(*args, **kwargs))
        except TypeError:
            out.append("TypeError")
    return out''')

# ── Chapter 6: classes ───────────────────────────────────────────────────────
add(CORE, 'python-c6-playlist', 'Playlist', 'medium-hard', 'dunder methods, containers, classes',
    'When your class supports len, in, [] and for, everybody already knows how to use it.',
    """
Write a class `Playlist(songs)` that behaves like a built-in type. It keeps its **own copy** of the list.

- `len(p)`: number of songs
- `p[i]`: the song at that position, negative numbers too. A slice such as `p[1:3]` gives a new `Playlist`
- `song in p`: ignores upper and lower case
- `p + q`: a new `Playlist` with the songs of both
- `repr(p)`: like `Playlist(['A', 'B'])`

`check(songs, more, word)` is ready and tries everything.

Example: the `len` of `Playlist(["A", "B"])` is 2.
""", 'check(songs: list, more: list, word: str) -> list', """
class Playlist:
    def __init__(self, songs):
        self.songs = list(songs)

    def __len__(self):
        return len(self.songs)

    def __getitem__(self, i):
        if isinstance(i, slice):
            return Playlist(self.songs[i])
        return self.songs[i]

    def __contains__(self, song):
        return song.lower() in [s.lower() for s in self.songs]

    def __add__(self, other):
        return Playlist(self.songs + other.songs)

    def __repr__(self):
        return f"Playlist({self.songs!r})"

def check(songs: list, more: list, word: str) -> list:
    p, q = Playlist(songs), Playlist(more)
    both = p + q
    songs.append("changed outside")
    return [len(p), len(both), word in p, repr(both), repr(both[1:3]), both[-1] if len(both) else None, [s for s in p]]
""", [([['Rosa', 'Vaathi'], ['Why'], 'ROSA'], 'three songs'), ([[], [], 'x'], 'empty'), ([['A'], ['B', 'C', 'D'], 'b'], 'the word is only in the second'), ([['A', "It's"], [], 'IT\'S'], 'a quote in a name')],
    ['`list(songs)` makes a copy. `self.songs = songs` does not.', 'In `__getitem__`, check `isinstance(i, slice)`.', '`{self.songs!r}` inside an f-string writes the list the way Python does.'],
    'Python can loop over any object with `__getitem__` that raises `IndexError` at the end, so `for` works without `__iter__`.',
    starter='''class Playlist:
    # your code here
    pass

# This part is ready: it uses your class like a built-in type.
def check(songs: list, more: list, word: str) -> list:
    p, q = Playlist(songs), Playlist(more)
    both = p + q
    songs.append("changed outside")
    return [len(p), len(both), word in p, repr(both), repr(both[1:3]), both[-1] if len(both) else None, [s for s in p]]''')

add(CORE, 'python-c6-money', 'Money Class', 'medium-hard', 'operator overloading, hashing, NotImplemented',
    'Adding rupees to dollars by mistake has cost companies millions. A class can refuse it.',
    """
Write a class `Money(amount, currency)` with a whole-number amount.

- `a + b`: a new `Money`. Different currencies → `ValueError`. Something that is not `Money` → return `NotImplemented`, so Python raises `TypeError`
- `a == b`: same amount and same currency. Comparing with something else is just `False`
- equal objects must count as one in a set
- `a < b`: compares amounts. Different currencies → `ValueError`
- `str(a)`: `"INR 50"`

`calculate(steps)` is ready. It turns pairs like `[50, "INR"]` into `Money` and tries `"+"`, `"=="`, `"<"` and `"set"`.

Example: `calculate([[[50, "INR"], "+", [20, "INR"]]])` → `["INR 70"]`.
""", 'calculate(steps: list) -> list', """
class Money:
    def __init__(self, amount, currency):
        self.amount = amount
        self.currency = currency

    def _same(self, other):
        if self.currency != other.currency:
            raise ValueError("different currencies")

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        self._same(other)
        return Money(self.amount + other.amount, self.currency)

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return (self.amount, self.currency) == (other.amount, other.currency)

    def __hash__(self):
        return hash((self.amount, self.currency))

    def __lt__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        self._same(other)
        return self.amount < other.amount

    def __str__(self):
        return f"{self.currency} {self.amount}"

def calculate(steps: list) -> list:
    def make(value):
        return Money(*value) if isinstance(value, list) else value

    out = []
    for left, op, right in steps:
        a, b = make(left), make(right)
        try:
            if op == "+":
                result = str(a + b)
            elif op == "==":
                result = a == b
            elif op == "<":
                result = a < b
            else:
                result = len({a, b})
            out.append(result)
        except (TypeError, ValueError) as error:
            out.append(type(error).__name__)
    return out
""", [([[[[50, 'INR'], '+', [20, 'INR']]]], 'add'), ([[[[50, 'INR'], '+', [20, 'USD']], [[50, 'INR'], '+', 5]]], 'two ways to be wrong'),
      ([[[[5, 'INR'], '==', [5, 'INR']], [[5, 'INR'], '==', [5, 'USD']], [[5, 'INR'], '==', [6, 'INR']], [[5, 'INR'], '==', 5]]], 'equal or not'),
      ([[[[5, 'INR'], 'set', [5, 'INR']], [[5, 'INR'], 'set', [5, 'USD']]]], 'sets'), ([[[[5, 'INR'], '<', [6, 'INR']], [[6, 'INR'], '<', [6, 'INR']], [[1, 'INR'], '<', [2, 'USD']]]], 'smaller')],
    ['Return `NotImplemented`. Do not raise it.', '`__hash__` must use the same values as `__eq__`: `hash((self.amount, self.currency))`.', 'Put the currency check in one small helper method.'],
    'When both sides return `NotImplemented`, `+` gives a TypeError and `==` gives False. A class with `__eq__` and no `__hash__` cannot go into a set.',
    starter='''class Money:
    # your code here
    pass

# This part is ready: it tries your operators.
def calculate(steps: list) -> list:
    def make(value):
        return Money(*value) if isinstance(value, list) else value

    out = []
    for left, op, right in steps:
        a, b = make(left), make(right)
        try:
            if op == "+":
                result = str(a + b)
            elif op == "==":
                result = a == b
            elif op == "<":
                result = a < b
            else:
                result = len({a, b})
            out.append(result)
        except (TypeError, ValueError) as error:
            out.append(type(error).__name__)
    return out''')

add(CORE, 'python-c6-guarded', 'Guarded Price', 'medium', 'property, setter, validation',
    'A property lets you add a check later without changing any code that uses the class.',
    """
Write a class `Item(name, price)`:

- `price` is a property. Setting it to something below 0 raises `ValueError` and keeps the old price. This check also works in `Item("x", -1)`
- `with_tax` is a read-only property: the price plus 5 percent, rounded to 2 decimals. It always uses the current price

`play(start, prices)` is ready. It sets each price and notes `with_tax`, or the name of the error. At the end it tries to set `with_tax`.

Example: `play(100, [200, -5])` → `[105.0, 210.0, "ValueError", 210.0, "AttributeError"]`.
""", 'play(start: int, prices: list) -> list', """
class Item:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if value < 0:
            raise ValueError("price below 0")
        self._price = value

    @property
    def with_tax(self):
        return round(self.price * 1.05, 2)

def play(start: int, prices: list) -> list:
    try:
        item = Item("tea", start)
    except ValueError:
        return ["ValueError at the start"]
    out = [item.with_tax]
    for price in prices:
        try:
            item.price = price
        except ValueError:
            out.append("ValueError")
        out.append(item.with_tax)
    try:
        item.with_tax = 1
        out.append("changed")
    except AttributeError:
        out.append("AttributeError")
    return out
""", [([100, [200, -5]], 'one good, one bad'), ([-1, []], 'bad from the start'), ([0, [0]], 'zero is allowed'), ([10, [-1, 20]], 'works again after an error'), ([9.99, []], 'rounding')],
    ['`self.price = price` in `__init__` already uses the setter.', 'Save the real value in `self._price`.', 'A property without a setter is read-only.'],
    'Users write `item.price = 5` as before. The check is in one place, and nobody can forget it.',
    starter='''class Item:
    # your code here
    pass

# This part is ready: it uses your class.
def play(start: int, prices: list) -> list:
    try:
        item = Item("tea", start)
    except ValueError:
        return ["ValueError at the start"]
    out = [item.with_tax]
    for price in prices:
        try:
            item.price = price
        except ValueError:
            out.append("ValueError")
        out.append(item.with_tax)
    try:
        item.with_tax = 1
        out.append("changed")
    except AttributeError:
        out.append("AttributeError")
    return out''')

add(CORE, 'python-c6-mixins', 'Tea With Everything', 'medium-hard', 'super, mixins, mro',
    'Django and many other frameworks build features from small mixins. You must know who runs first.',
    """
`Tea` is ready. Write three mixins, and use `super()` in each one:

- `Milk`: adds 5 to `cost()`, and `label()` becomes `"milk "` + the rest
- `Ginger`: adds 3 to `cost()`, and `label()` becomes `"ginger "` + the rest
- `Large`: **doubles** the cost of everything after it, and `label()` becomes `"large "` + the rest

`order(names)` is ready. It builds a class with the mixins in the given order, followed by `Tea`.

Example: `order(["Milk", "Ginger"])` → `[18, "milk ginger tea"]`.
""", 'order(names: list) -> list', """
class Tea:
    def cost(self):
        return 10

    def label(self):
        return "tea"

class Milk:
    def cost(self):
        return super().cost() + 5

    def label(self):
        return "milk " + super().label()

class Ginger:
    def cost(self):
        return super().cost() + 3

    def label(self):
        return "ginger " + super().label()

class Large:
    def cost(self):
        return super().cost() * 2

    def label(self):
        return "large " + super().label()

def order(names: list) -> list:
    mixins = {"Milk": Milk, "Ginger": Ginger, "Large": Large}
    Drink = type("Drink", tuple(mixins[name] for name in names) + (Tea,), {})
    drink = Drink()
    return [drink.cost(), drink.label()]
""", [([['Milk', 'Ginger']], 'two mixins'), ([['Large', 'Milk']], 'large first: milk is doubled too'), ([['Milk', 'Large']], 'large later: milk is not doubled'), ([['Ginger']], 'one mixin'),
      ([['Large', 'Ginger', 'Milk']], 'all three')],
    ['`super().cost()` asks the next class in the line.', 'Do not write `Tea.cost(self)`. That would skip the other mixins.', '`Large` returns `super().cost() * 2`.'],
    'The same three classes give different prices in a different order. The MRO decides, not the class you are reading.',
    starter='''class Tea:
    def cost(self):
        return 10

    def label(self):
        return "tea"

class Milk:
    # your code here
    pass

class Ginger:
    # your code here
    pass

class Large:
    # your code here
    pass

# This part is ready: it mixes your classes.
def order(names: list) -> list:
    mixins = {"Milk": Milk, "Ginger": Ginger, "Large": Large}
    Drink = type("Drink", tuple(mixins[name] for name in names) + (Tea,), {})
    drink = Drink()
    if names and drink.cost() == 10:
        raise NotImplementedError("Write the mixins")
    return [drink.cost(), drink.label()]''')

add(CORE, 'python-c6-status', 'Order Status', 'medium', 'enum, state machine, validation',
    'Shops, games and delivery apps are state machines. An illegal jump is always a bug.',
    """
Write an `Enum` called `Status` with the values `"new"`, `"cooking"`, `"ready"`, `"paid"` and `"cancelled"`. Then write `follow(changes)`.

An order starts as new. These moves are allowed:

- new → cooking or cancelled
- cooking → ready or cancelled
- ready → paid

`changes` is a list of texts. For each one add to the result:

- the new value, if the move is allowed
- `"no: cooking -> paid"` (old and wanted value), if the move is not allowed. The order stays as it was
- `"unknown: coking"`, if the text is not a status

Example: `follow(["cooking", "paid", "coking"])` → `["cooking", "no: cooking -> paid", "unknown: coking"]`.
""", 'follow(changes: list) -> list', """
from enum import Enum

class Status(Enum):
    NEW = "new"
    COOKING = "cooking"
    READY = "ready"
    PAID = "paid"
    CANCELLED = "cancelled"

ALLOWED = {
    Status.NEW: {Status.COOKING, Status.CANCELLED},
    Status.COOKING: {Status.READY, Status.CANCELLED},
    Status.READY: {Status.PAID},
}

def follow(changes: list) -> list:
    now = Status.NEW
    out = []
    for text in changes:
        try:
            wanted = Status(text)
        except ValueError:
            out.append(f"unknown: {text}")
            continue
        if wanted in ALLOWED.get(now, set()):
            now = wanted
            out.append(now.value)
        else:
            out.append(f"no: {now.value} -> {wanted.value}")
    return out
""", [([['cooking', 'paid', 'coking']], 'one move, two problems'), ([['cooking', 'ready', 'paid', 'cancelled']], 'paid is the end'), ([['cancelled', 'cooking']], 'cancelled is the end'),
      ([['new', 'ready']], 'cannot stay or jump'), ([['cooking', 'cancelled', 'new']], 'cancel while cooking'), ([[]], 'no changes'), ([['cooking', 'ready', 'cancelled', 'cooking', 'paid']], 'ready can only be paid')],
    ['`Status("cooking")` finds the member by its value and raises `ValueError` for an unknown one.', 'Save the allowed moves in a dict from a status to a set.', '`ALLOWED.get(now, set())` handles the end states.'],
    'The rules are data, not a tower of `if`s. To allow a new move you change one line of the dict.',
    starter='from enum import Enum\n\ndef follow(changes: list) -> list:' + BLANK)

add(CORE, 'python-c6-registry', 'Discount Registry', 'medium-hard', 'registry pattern, decorators, strategy',
    'Flask routes, pytest fixtures and Django admin use exactly this pattern.',
    """
Write a class `Registry`.

- `registry.add(name)` is a **decorator** that saves a function under that name and returns the function unchanged. The same name twice → `ValueError`
- `registry.best(total)` calls every saved function with `total` and returns `[name, result]` of the **lowest** result. Equal results → the one added first. Nothing saved → `["none", total]`

`shop(names, total)` is ready. It registers some discount rules.

Example: `shop(["festival", "flat"], 500)` → `["festival", 400.0]`.
""", 'shop(names: list, total: int) -> list', """
class Registry:
    def __init__(self):
        self.rules = {}

    def add(self, name):
        def save(func):
            if name in self.rules:
                raise ValueError(f"{name} is already there")
            self.rules[name] = func
            return func
        return save

    def best(self, total):
        if not self.rules:
            return ["none", total]
        results = [[name, rule(total)] for name, rule in self.rules.items()]
        return min(results, key=lambda pair: pair[1])

def shop(names: list, total: int) -> list:
    rules = {"festival": lambda t: t * 0.8, "flat": lambda t: t - 50, "half": lambda t: t / 2, "nothing": lambda t: t}
    registry = Registry()
    other = Registry()
    other.add("free")(lambda t: 0)
    for name in names:
        try:
            if registry.add(name)(rules[name]) is not rules[name]:
                return ["add must return the function", 0]
        except ValueError:
            return ["ValueError", total]
    return registry.best(total)
""", [([['festival', 'flat'], 500], 'the lowest wins'), ([['festival', 'flat'], 100], 'now the flat one'), ([[], 80], 'no rules'), ([['flat', 'half'], 100], 'equal: the first one'),
      ([['half', 'flat'], 100], 'equal, other order'), ([['flat', 'flat'], 100], 'the same name twice'), ([['nothing'], 0], 'total 0')],
    ['`add(name)` returns an inner function, and that one receives `func`.', 'Save the rules in `self.rules`, created in `__init__`. Otherwise all registries share them.', '`min` returns the first one when results are equal.'],
    'New discounts are added next to their own code. Nobody has to edit `best` again: that is the open / closed idea.',
    starter='''class Registry:
    # your code here
    pass

# This part is ready: it registers rules with your class.
def shop(names: list, total: int) -> list:
    rules = {"festival": lambda t: t * 0.8, "flat": lambda t: t - 50, "half": lambda t: t / 2, "nothing": lambda t: t}
    registry = Registry()
    other = Registry()
    other.add("free")(lambda t: 0)
    for name in names:
        try:
            if registry.add(name)(rules[name]) is not rules[name]:
                return ["add must return the function", 0]
        except ValueError:
            return ["ValueError", total]
    return registry.best(total)''')

# ── Chapters 8 and 10 ────────────────────────────────────────────────────────
add(CORE, 'python-c8-undo', 'Undo on Error', 'medium-hard', 'context managers, exceptions, rollback',
    'Database transactions, temporary settings and test clean-up are all this one idea.',
    """
Write a context manager `undo_on_error(stock)` for a dict.

- if the block works, all changes stay
- if the block raises an error, the **same** dict gets its old content back, and the error goes on to the caller

Write it as a class, or with `@contextmanager`. `sell(stock, orders)` is ready. Each order is a list of `[item, qty]`.

Example: `sell({"tea": 2}, [[["tea", 1], ["cake", 1]], [["tea", 2]]])` → `["KeyError", "ok", {"tea": 0}]`.
""", 'sell(stock: dict, orders: list) -> list', """
from contextlib import contextmanager

@contextmanager
def undo_on_error(stock):
    before = dict(stock)
    try:
        yield stock
    except BaseException:
        stock.clear()
        stock.update(before)
        raise

def sell(stock: dict, orders: list) -> list:
    out = []
    for order in orders:
        try:
            with undo_on_error(stock):
                for item, qty in order:
                    if stock[item] < qty:
                        raise ValueError("not enough")
                    stock[item] -= qty
                    stock["last"] = 0
            out.append("ok")
        except (KeyError, ValueError) as error:
            out.append(type(error).__name__)
    stock.pop("last", None)
    return out + [stock]
""", [([{'tea': 2}, [[['tea', 1], ['cake', 1]], [['tea', 2]]]], 'the first tea comes back'), ([{'tea': 2}, [[['tea', 1]]]], 'a good order stays'), ([{'tea': 2}, [[], [['tea', 3]]]], 'an empty order, then too much tea'),
      ([{'tea': 2, 'bun': 5}, [[['bun', 5], ['tea', 3]], [['bun', 1], ['tea', 1]]]], 'not enough tea'), ([{'last': 9, 'tea': 1}, [[['tea', 1], ['x', 1]]]], 'other values come back too')],
    ['Copy the dict **before** the block: `before = dict(stock)`.', '`stock = before` only moves the name. Use `stock.clear()` and `stock.update(before)`.', 'After the clean-up, write `raise` to pass the error on.'],
    'The caller holds the same dict, so you must refill it and not replace it. In a class, `__exit__` gets the error type and must return `False`.',
    starter='''def undo_on_error(stock):
    # your code here (a class with __enter__ and __exit__ is fine too)
    pass

# This part is ready: it sells inside your with block.
def sell(stock: dict, orders: list) -> list:
    out = []
    for order in orders:
        try:
            with undo_on_error(stock):
                for item, qty in order:
                    if stock[item] < qty:
                        raise ValueError("not enough")
                    stock[item] -= qty
                    stock["last"] = 0
            out.append("ok")
        except (KeyError, ValueError) as error:
            out.append(type(error).__name__)
    stock.pop("last", None)
    return out + [stock]''')

add(CORE, 'python-c10-bestseller', 'Best Seller Each Day', 'medium-hard', 'sql, window functions, group by, sqlite',
    '"The best one in each group" is the most asked SQL question in interviews.',
    """
Write `best_sellers(rows)`. `rows` is a list of `[day, item, amount]`. The table `sales` is ready.

Write one SQL query that adds up the amount per day and item, and returns the item with the highest total for each day as `[day, item, total]`, sorted by day.

- equal totals: the item that comes first in alphabetical order
- leave out days whose best total is under 50

Example: for Mon tea 30, Mon tea 40 and Mon bun 60 → `[["Mon", "tea", 70]]`.
""", 'best_sellers(rows: list) -> list', '''
import sqlite3

def best_sellers(rows: list) -> list:
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE sales(day TEXT, item TEXT, amount INTEGER)")
    db.executemany("INSERT INTO sales VALUES (?, ?, ?)", rows)
    query = """
        WITH totals AS (
            SELECT day, item, SUM(amount) AS total FROM sales GROUP BY day, item
        ), ranked AS (
            SELECT *, ROW_NUMBER() OVER (PARTITION BY day ORDER BY total DESC, item) AS place FROM totals
        )
        SELECT day, item, total FROM ranked WHERE place = 1 AND total >= 50 ORDER BY day
    """
    return [list(row) for row in db.execute(query)]
''', [([[['Mon', 'tea', 30], ['Mon', 'tea', 40], ['Mon', 'bun', 60]]], 'added up first'), ([[['Mon', 'tea', 49], ['Tue', 'tea', 51]]], 'one day is too low'), ([[['Mon', 'tea', 60], ['Mon', 'bun', 60]]], 'equal totals'),
      ([[['Tue', 'tea', 49], ['Mon', 'bun', 50]]], 'exactly 50 stays, 49 goes'), ([[['b', 'x', 90], ['a', 'y', 80], ['b', 'z', 95], ['a', 'x', 10]]], 'two days, sorted')],
    ['First a `WITH` step that groups by day and item.', '`ROW_NUMBER() OVER (PARTITION BY day ORDER BY total DESC, item)` numbers the items of each day.', 'Filter the number in an outer query, not in the same one.'],
    '`GROUP BY day` with `MAX(total)` finds the number but not safely the item. The window function keeps the whole row.',
    starter='''import sqlite3

def best_sellers(rows: list) -> list:
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE sales(day TEXT, item TEXT, amount INTEGER)")
    db.executemany("INSERT INTO sales VALUES (?, ?, ?)", rows)
    query = """
        -- your SQL here
    """
    return [list(row) for row in db.execute(query)]''')

# ── Chapters 14, 16, 17, 18: services from outside ───────────────────────────
add(WEB, 'python-c14-login-url', 'Login Address', 'medium', 'oauth, urls, query strings',
    'One wrong character in this address and nobody can log in.',
    """
Write `login_url(app, back, state)` that returns the Google address you send people to:

- it starts with `https://accounts.google.com/o/oauth2/v2/auth?`
- the parameters come in this order: `client_id` (the app), `redirect_uri` (the way back), `response_type` which is `code`, `scope` which is `openid email`, `state`
- all values are encoded for a URL. A space becomes `+`

If `state` is shorter than 16 characters, return `""`: such a login is not safe.
""", 'login_url(app: str, back: str, state: str) -> str', """
from urllib.parse import urlencode

def login_url(app: str, back: str, state: str) -> str:
    if len(state) < 16:
        return ""
    return "https://accounts.google.com/o/oauth2/v2/auth?" + urlencode({
        "client_id": app,
        "redirect_uri": back,
        "response_type": "code",
        "scope": "openid email",
        "state": state,
    })
""", [(['shop', 'https://shop.example/auth/google', 'abcdefghijklmnop'], 'a normal login'), (['shop', 'https://shop.example/a?x=1&y=2', 'a+b/c=d&e f12345678'], 'special characters'),
      (['shop', 'https://shop.example/', 'short'], 'the state is too short'), (['my app', 'http://localhost:8000/back', '0123456789abcde'], '15 characters are not enough')],
    ['`urlencode` takes a dict and encodes every value.', 'The dict keeps the order in which you write the keys.', 'Check the length of `state` first.'],
    'Joining the text by hand breaks as soon as a value has an `&` or a space. `urlencode` handles all of it.')

add(WEB, 'python-c14-id-token', 'Is This Token For Us', 'medium-hard', 'openid connect, validation, security',
    'A real token for another app must not open your app. This check has been forgotten by big companies.',
    """
The signature of an ID token is already checked. Write `who(claims, app, nonce, now)` that checks the facts and returns the person's `sub`, or the **first** problem in this order:

1. `iss` is not `https://accounts.google.com` or `accounts.google.com` → `"issuer"`
2. `aud` is not our `app` → `"audience"`
3. `exp` is not later than `now` → `"expired"`
4. `nonce` is different from ours → `"nonce"`
5. `sub` is missing or empty → `"subject"`

Any claim can be missing. That counts as wrong, and must not crash.
""", 'who(claims: dict, app: str, nonce: str, now: int) -> str', """
def who(claims: dict, app: str, nonce: str, now: int) -> str:
    if claims.get("iss") not in ("https://accounts.google.com", "accounts.google.com"):
        return "issuer"
    if claims.get("aud") != app:
        return "audience"
    if claims.get("exp", 0) <= now:
        return "expired"
    if claims.get("nonce") != nonce:
        return "nonce"
    return claims.get("sub") or "subject"
""", [([{'iss': 'https://accounts.google.com', 'aud': 'shop', 'exp': 200, 'nonce': 'n1', 'sub': '109'}, 'shop', 'n1', 100], 'a good token'),
      ([{'iss': 'accounts.google.com', 'aud': 'shop', 'exp': 101, 'nonce': 'n1', 'sub': '7'}, 'shop', 'n1', 100], 'the short name of Google'),
      ([{'iss': 'https://accounts.google.com.evil.example', 'aud': 'shop', 'exp': 200, 'nonce': 'n1', 'sub': '109'}, 'shop', 'n1', 100], 'looks like Google'),
      ([{'iss': 'https://accounts.google.com', 'aud': 'game', 'exp': 50, 'nonce': 'n1', 'sub': '109'}, 'shop', 'n1', 100], 'for another app, and old'),
      ([{'iss': 'https://accounts.google.com', 'aud': 'shop', 'exp': 100, 'nonce': 'n1', 'sub': '109'}, 'shop', 'n1', 100], 'ends exactly now'),
      ([{'iss': 'https://accounts.google.com', 'aud': 'shop', 'exp': 200, 'nonce': 'old', 'sub': '109'}, 'shop', 'n1', 100], 'used before'),
      ([{'iss': 'https://accounts.google.com', 'aud': 'shop', 'exp': 200, 'nonce': 'n1', 'email': 'a@b.c'}, 'shop', 'n1', 100], 'only an email'),
      ([{'iss': 'https://accounts.google.com', 'aud': 'shop', 'nonce': 'n1', 'sub': '1'}, 'shop', 'n1', 100], 'no end time'), ([{}, 'shop', 'n1', 100], 'an empty token')],
    ['Use `claims.get(...)`, so a missing claim gives `None`.', 'Do not use `in` or `startswith` on the text of `iss`. Compare the whole text.', 'Write one `if` for each rule, in the given order.'],
    'Each rule stops one attack: a false issuer, a token made for another app, an old token, and a token that was already used.')

add(WEB, 'python-c16-upload', 'Check the Upload', 'medium-hard', 'file upload, validation, bytes, security',
    'Upload forms are one of the first things an attacker tries.',
    """
Write `check(name, start, size)` for a photo upload. `name` is the file name from the user, `start` the first bytes as hex text (`"ffd8ff"`), `size` the number of bytes.

Return the first answer that fits:

1. `size` is 0 → `"empty"`; above 5,000,000 → `"too big"`
2. the ending of the name (small or capital letters) is not `.png`, `.jpg` or `.jpeg` → `"type"`
3. the content does not fit the ending → `"fake"`. A PNG starts with `89504e470d0a1a0a`, a JPEG with `ffd8ff`
4. all good → the ending to save with: `"png"` or `"jpg"`
""", 'check(name: str, start: str, size: int) -> str', """
from pathlib import PurePosixPath

def check(name: str, start: str, size: int) -> str:
    if size == 0:
        return "empty"
    if size > 5_000_000:
        return "too big"
    kinds = {".png": ("png", b"\\x89PNG\\r\\n\\x1a\\n"), ".jpg": ("jpg", b"\\xff\\xd8\\xff"), ".jpeg": ("jpg", b"\\xff\\xd8\\xff")}
    ending = PurePosixPath(name).suffix.lower()
    if ending not in kinds:
        return "type"
    kind, signature = kinds[ending]
    return kind if bytes.fromhex(start).startswith(signature) else "fake"
""", [(['tea.png', '89504e470d0a1a0a0000', 1200], 'a real PNG'), (['Tea.JPEG', 'FFD8FFE0', 5000000], 'capital letters, exactly the limit'), (['tea.png', '4d5a9000', 900], 'a program with another name'),
      (['tea.png.exe', '89504e470d0a1a0a', 900], 'two endings'), (['tea.jpg', '89504e470d0a1a0a', 900], 'a PNG called jpg'), (['film.mp4', '00', 5000001], 'too big comes first'),
      (['tea.png', '', 0], 'nothing inside'), (['png', '89504e470d0a1a0a', 5], 'no ending'), (['tea.jpg', 'ffd8', 2], 'too short to be a photo')],
    ['`bytes.fromhex("ffd8ff")` turns the text into bytes.', '`PurePosixPath("tea.png.exe").suffix` gives only the last ending.', 'Keep a dict from the ending to the kind and its first bytes.'],
    'The first bytes stop a simple disguise. In a real app you also open the picture with Pillow and save a new copy.')

add(WEB, 'python-c17-receipt', 'Receipt Email', 'medium', 'email, emailmessage, html escaping',
    'Shops, banks and schools send millions of these every day.',
    """
Write `receipt(person, name, total)` that builds an `EmailMessage`:

- `To` is `person`, `From` is `orders@kadai.example`, `Subject` is `Order for ` and the name
- the plain text is `Vanakkam NAME, total 240` with the real name and total
- the HTML version is `<p>Vanakkam <b>NAME</b>, total 240</p>`. The name must be **escaped**, so that `<` cannot start a tag

If a header is not allowed (a line break in the name or address), return the text `"refused"`.

`show(person, name, total)` is ready. It returns the important parts of your message.
""", 'show(person: str, name: str, total: int) -> list', """
from email.message import EmailMessage
from html import escape

def receipt(person, name, total):
    message = EmailMessage()
    try:
        message["To"] = person
        message["From"] = "orders@kadai.example"
        message["Subject"] = f"Order for {name}"
    except ValueError:
        return "refused"
    message.set_content(f"Vanakkam {name}, total {total}")
    message.add_alternative(f"<p>Vanakkam <b>{escape(name)}</b>, total {total}</p>", subtype="html")
    return message

def show(person: str, name: str, total: int) -> list:
    message = receipt(person, name, total)
    if message == "refused":
        return ["refused"]
    parts = [[p.get_content_type(), p.get_content().strip()] for p in message.iter_parts()]
    return [message["To"], message["From"], message["Subject"], parts]
""", [(['ravi@example.com', 'Ravi', 240], 'a normal receipt'), (['a@example.com', '<img src=x>', 5], 'a tag as a name'), (['a@example.com', 'Ravi\nBcc: all@example.com', 5], 'a line break in the name'),
      (['a@example.com\nBcc: b@example.com', 'Ravi', 5], 'a line break in the address'), (['m@example.com', 'Tom & Jerry', 0], 'an & in the name')],
    ['`set_content` for the plain text first, then `add_alternative(..., subtype="html")`.', '`html.escape(name)` only for the HTML part.', 'Setting a header with a line break raises `ValueError`.'],
    'The plain text shows the name as it is. Only the HTML part needs escaping, because only there `<` means something.',
    starter='''from email.message import EmailMessage

def receipt(person, name, total):
    # your code here
    pass

# This part is ready: it shows what is inside your message.
def show(person: str, name: str, total: int) -> list:
    message = receipt(person, name, total)
    if message == "refused":
        return ["refused"]
    parts = [[p.get_content_type(), p.get_content().strip()] for p in message.iter_parts()]
    return [message["To"], message["From"], message["Subject"], parts]''')

add(WEB, 'python-c17-outbox', 'Outbox Worker', 'medium-hard', 'outbox, retries, queues',
    'Every serious shop sends mail, SMS and receipts through a queue like this.',
    """
Write `work(mails, errors, turns)`. `mails` is a list of names. `errors` says how many times sending to a name fails before it works. A name that is not there works at once.

In each turn, the worker goes through all waiting mails in order and tries each one **once**:

- it works → the mail is sent
- it fails → it waits for the next turn. After the **third** failed try it is given up

Return `[sent, given_up, waiting]`: three lists of names. `sent` and `given_up` are in the order in which it happened, `waiting` in the original order.

Do not change `errors`.
""", 'work(mails: list, errors: dict, turns: int) -> list', """
def work(mails: list, errors: dict, turns: int) -> list:
    sent, given_up = [], []
    waiting = [[name, 0] for name in mails]
    for _ in range(turns):
        later = []
        for name, tries in waiting:
            if tries >= errors.get(name, 0):
                sent.append(name)
            elif tries + 1 == 3:
                given_up.append(name)
            else:
                later.append([name, tries + 1])
        waiting = later
    return [sent, given_up, [name for name, _ in waiting]]
""", [([['ravi', 'meena'], {'ravi': 1}, 2], 'one fails once'), ([['ravi'], {'ravi': 2}, 3], 'works on the third try'), ([['ravi'], {'ravi': 3}, 5], 'given up after three'),
      ([['a', 'b', 'c'], {'a': 9, 'c': 1}, 1], 'only one turn'), ([['a'], {}, 0], 'the worker never ran'), ([['a', 'b', 'c'], {'a': 9, 'b': 8}, 2], 'still waiting'), ([[], {}, 3], 'nothing to send')],
    ['Keep for each waiting mail how often it failed.', 'A mail works when it has already failed as often as `errors` says.', 'Build a new list for the next turn. Do not remove from the list you loop over.'],
    'A limit on tries keeps a wrong address from blocking the worker for ever. The given-up list is what a person should look at.')

add(WEB, 'python-c18-webhook', 'Real or Fake Webhook', 'medium-hard', 'webhooks, hmac, security',
    'Without this check, anybody can tell your shop that they have paid.',
    """
Write `webhook(body, signature, secret)`. All three are texts. Return:

- `"fake"` if `signature` is not the HMAC-SHA256 of the body with the secret, as small hex letters
- `"bad json"` if the signature is right, but the body is not a JSON **object**
- otherwise the value of `"event"` in the body, or `"no event"` if it is missing

Check the signature **first**, on the exact body. Compare with `hmac.compare_digest`. A strange signature must not crash your code.
""", 'webhook(body: str, signature: str, secret: str) -> str', """
import hashlib
import hmac
import json

def webhook(body: str, signature: str, secret: str) -> str:
    expected = hmac.new(secret.encode(), body.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected.encode(), signature.encode()):
        return "fake"
    try:
        event = json.loads(body)
    except ValueError:
        return "bad json"
    if not isinstance(event, dict):
        return "bad json"
    return event.get("event", "no event")
""", [
      (['{"event": "payment.captured", "amount": 24000}', 'eb7c40406e044f1be8d8553e32f5fc5b5472ce5725df18964e5f7b9210ccfb77', 'tea-secret'], 'a real one'),
      (['{"event": "payment.captured", "amount": 99000}', 'eb7c40406e044f1be8d8553e32f5fc5b5472ce5725df18964e5f7b9210ccfb77', 'tea-secret'], 'the amount was changed'),
      (['{"event": "payment.captured", "amount": 24000}', '36b9f0aeb576341422da756250b821b9218b01837387ea3ea200df276fcc29c6', 'tea-secret'], 'signed with another secret'),
      (['{"event":"x"} ', '4ae51375dc219bf390ab1bfae881b123287b0a7e9c74d40755355df4201e4acc', 'tea-secret'], 'one extra space'),
      (['{"event": "payment.captured", "amount": 24000}', '', 'tea-secret'], 'no signature'),
      (['{"event": "payment.captured", "amount": 24000}', '₹₹₹', 'tea-secret'], 'a strange signature'),
      (['hello', 'e30c24019c553839f46d65dcdffae2b092466f51a1ba08e007149828916c8573', 'tea-secret'], 'signed, but not JSON'),
      (['[1, 2]', '0ca2bd8dd2a5b92af4020a8d6afaa194b0015e87d068ad769a43f0d084327724', 'tea-secret'], 'signed, but a list'),
      (['{"id": 5}', '145f55f65d863361013b52a3fdc24864d7bc37bdfaaf9af86b9505b103bbe807', 'tea-secret'], 'no event inside'),
      (['not json', '0000000000000000000000000000000000000000000000000000000000000000', 'tea-secret'], 'fake comes first'),
    ],
    ['`hmac.new(key, message, hashlib.sha256).hexdigest()`: key and message are bytes, so use `.encode()`.', '`compare_digest` accepts bytes with any content. Texts must be plain ASCII.',
     '`json.loads("[1]")` works, but gives a list.'],
    'An `==` stops at the first different letter, and an attacker can measure that time. `compare_digest` always takes the same time.')

add(WEB, 'python-c18-events', 'Payment Events', 'hard', 'idempotency, state machine, payments',
    'Events come twice, late and in the wrong order. The money must still be right.',
    """
Write `settle(orders, events)`. `orders` maps an order to its price in paise. Each event is `[event_id, kind, order, amount]`. All orders start as `"new"`.

- an event ID that was seen before changes nothing
- an unknown order, or another amount than the price → add the event ID to the list of problems, and change nothing else
- `"captured"` → a new or failed order becomes `"paid"`
- `"failed"` → a new order becomes `"failed"`. A paid order stays paid
- `"refunded"` → a paid order becomes `"refunded"`. If the order is not paid, that is a problem too
- a refunded order never changes again
- other kinds are ignored, also when the order or amount is strange

Return `[statuses, problems]`: a dict from order to status, and the list of event IDs.
""", 'settle(orders: dict, events: list) -> list', """
def settle(orders: dict, events: list) -> list:
    status = {order: "new" for order in orders}
    seen, problems = set(), []
    for ident, kind, order, amount in events:
        if ident in seen or kind not in ("captured", "failed", "refunded"):
            continue
        seen.add(ident)
        if orders.get(order) != amount:
            problems.append(ident)
        elif status[order] == "refunded":
            continue
        elif kind == "captured":
            status[order] = "paid"
        elif kind == "failed":
            if status[order] == "new":
                status[order] = "failed"
        elif status[order] == "paid":
            status[order] = "refunded"
        else:
            problems.append(ident)
    return [status, problems]
""", [([{'o1': 24000}, [['e1', 'captured', 'o1', 24000], ['e1', 'captured', 'o1', 24000]]], 'sent twice'), ([{'o1': 24000}, [['e2', 'captured', 'o1', 24000], ['e1', 'failed', 'o1', 24000]]], 'an old failure comes late'),
      ([{'o1': 24000}, [['e1', 'failed', 'o1', 24000], ['e2', 'captured', 'o1', 24000]]], 'the second try works'), ([{'o1': 24000}, [['e1', 'captured', 'o1', 100], ['e1', 'captured', 'o1', 100]]], 'wrong amount, noted once'),
      ([{'o1': 500}, [['e1', 'captured', 'o9', 500]]], 'unknown order'), ([{'o1': 500, 'o2': 700}, [['e1', 'captured', 'o1', 500], ['e2', 'refunded', 'o1', 500], ['e3', 'captured', 'o1', 500], ['e4', 'failed', 'o1', 500]]], 'refunded is the end'),
      ([{'o1': 500}, [['e1', 'refunded', 'o1', 500]]], 'refund without payment'), ([{'o1': 500}, [['e1', 'created', 'o9', 1], ['e2', 'failed', 'o1', 500]]], 'other kinds are ignored'),
      ([{'o1': 500}, [['e1', 'captured', 'o1', 500], ['e2', 'refunded', 'o1', 500], ['e3', 'refunded', 'o1', 500]]], 'a second refund changes nothing')],
    ['Keep a set of event IDs.', 'Check the kind first, then the order and the amount, then the status.', '`orders.get(order) != amount` covers the unknown order too.'],
    'The status only moves forward. That is why the order in which events arrive does not matter much.')

add(WEB, 'python-c18-talk', 'Fit the Talk', 'medium-hard', 'ai models, tokens, lists',
    'Every chat app has to decide what the model may forget.',
    """
A model reads only a limited number of tokens. Write `fit(messages, limit)` that returns the newest part of a talk that fits.

`messages` is a list of `[role, text]`. A text costs 1 token for each 4 characters, rounded **up**, plus 3 for the message itself.

- keep whole messages from the end, as many as fit in `limit` together
- the first one you keep must be from the `"user"`. If it is not, drop messages from the front until it is
- nothing fits → `[]`

Do not change the list you were given.
""", 'fit(messages: list, limit: int) -> list', """
def fit(messages: list, limit: int) -> list:
    kept = []
    for role, text in reversed(messages):
        limit -= (len(text) + 3) // 4 + 3
        if limit < 0:
            break
        kept.append([role, text])
    kept.reverse()
    while kept and kept[0][0] != "user":
        kept.pop(0)
    return kept
""", [([[['user', 'I am Ravi.'], ['assistant', 'Hello!'], ['user', 'My name?']], 11], 'the oldest is dropped, then the assistant'), ([[['user', 'I am Ravi.'], ['assistant', 'Hello!'], ['user', 'My name?']], 16], 'all of it fits exactly'),
      ([[['user', 'I am Ravi.'], ['assistant', 'Hello!'], ['user', 'My name?']], 15], 'one token too few'), ([[['user', 'A very long question about tea']], 5], 'nothing fits'), ([[], 100], 'no talk'),
      ([[['user', 'abcd'], ['user', 'abcde']], 5], 'exactly the last one'), ([[['user', 'abcde']], 4], '5 characters are 2 tokens'), ([[['user', 'a'], ['assistant', 'b' * 100], ['user', 'c']], 12], 'no jumping over a long one')],
    ['Go through the list from the end with `reversed`.', 'Rounding up: `(n + 3) // 4`.', 'Stop at the first message that does not fit. Do not jump over it.'],
    'A talk with holes confuses the model, so you cut only from the front. Real apps also keep a short summary of the part they drop.')

add(WEB, 'python-c18-trust', 'Trust Nothing', 'medium-hard', 'ai models, json, validation',
    'The answer of a model is input from a stranger, even when it is your own prompt.',
    """
A model reads orders and answers with JSON. Write `read_order(answer, menu)`. `menu` maps items to prices.

A good answer is an object with `"lines"`, a list with at least one line. Each line is an object with an `"item"` from the menu and a `"qty"` that is a whole number from 1 to 100. `true` is not a number.

- the answer may be inside a code fence: the first line is three backticks, with or without the word `json`, and the last line is three backticks. Remove both lines
- anything wrong → `[0, "ask a person"]`
- good → `[total, "ok"]`. The price comes from the menu, also if a line brings its own `"price"`
""", 'read_order(answer: str, menu: dict) -> list', """
import json

def read_order(answer: str, menu: dict) -> list:
    bad = [0, "ask a person"]
    lines = answer.strip().splitlines()
    if len(lines) > 2 and lines[0] in ("```", "```json") and lines[-1] == "```":
        answer = "\\n".join(lines[1:-1])
    try:
        order = json.loads(answer)["lines"]
        if not isinstance(order, list) or not order:
            return bad
        total = 0
        for line in order:
            qty = line["qty"]
            if type(qty) is not int or not 1 <= qty <= 100:
                return bad
            total += menu[line["item"]] * qty
    except (ValueError, KeyError, TypeError, IndexError):
        return bad
    return [total, "ok"]
""", [(['{"lines": [{"item": "tea", "qty": 20}, {"item": "vada", "qty": 5}]}', {'tea': 12, 'vada': 10}], 'a good answer'),
      (['```json\n{"lines": [{"item": "tea", "qty": 1}]}\n```', {'tea': 12}], 'inside a code fence'), (['Sure! Here is your order: 20 tea', {'tea': 12}], 'not JSON'),
      (['{"lines": [{"item": "gold", "qty": 1}]}', {'tea': 12}], 'not on the menu'), (['{"lines": [{"item": "tea", "qty": 2, "price": 0}]}', {'tea': 12}], 'the model wants a free tea'),
      (['{"lines": [{"item": "tea", "qty": true}]}', {'tea': 12}], 'true is not a number'), (['{"lines": [{"item": "tea", "qty": 100}]}', {'tea': 1}], 'the largest quantity'),
      (['{"lines": [{"item": "tea", "qty": 101}]}', {'tea': 1}], 'too many'), (['{"lines": [{"item": "tea", "qty": -1}, {"item": "tea", "qty": 5}]}', {'tea': 12}], 'below 1'), (['{"lines": [{"item": "tea", "qty": 0}]}', {'tea': 12}], 'zero is not an order'), (['{"lines": []}', {'tea': 12}], 'no lines'),
      (['[1, 2]', {'tea': 12}], 'a list'), (['{"lines": {"item": "tea", "qty": 1}}', {'tea': 12}], 'lines is not a list'), (['{"lines": ["tea"]}', {'tea': 12}], 'a line is only a text')],
    ['Put the risky part in one `try`, and list the errors that can come.', '`type(qty) is not int` also refuses `True`.', 'Take the price from `menu[...]`. A missing item raises `KeyError`.'],
    'Structured output gives you the right shape. The rules of your shop still belong in your code.')

# ── Chapters 17 to 20: caching, API design, monitoring, tooling ──────────────
add(WEB, 'python-c17-clock', 'Cache With a Clock', 'medium', 'cache, ttl, dictionaries',
    'Every cache in the world needs an answer to "how old may this be?"',
    """
Simulate a cache. Write `run(ttl, events)`. Events are in order of time:

- `["set", time, key, value]` saves a value. It lives for `ttl` seconds
- `["get", time, key]` asks for it

Return a list with the answer to each `get`: the value, or `"miss"` if it was never saved or is too old. At exactly `ttl` seconds it is **too old**. A new `set` starts the time again. A `get` does not.

Example: `run(10, [["set", 0, "tea", 12], ["get", 9, "tea"], ["get", 10, "tea"]])` → `[12, "miss"]`.
""", 'run(ttl: int, events: list) -> list', """
def run(ttl: int, events: list) -> list:
    saved, answers = {}, []
    for kind, time, key, *value in events:
        if kind == "set":
            saved[key] = (value[0], time + ttl)
        elif key in saved and time < saved[key][1]:
            answers.append(saved[key][0])
        else:
            answers.append("miss")
    return answers
""", [([10, [['set', 0, 'tea', 12], ['get', 9, 'tea'], ['get', 10, 'tea']]], 'just before and exactly at the end'), ([5, [['get', 0, 'tea']]], 'never saved'),
      ([10, [['set', 0, 'tea', 12], ['set', 8, 'tea', 15], ['get', 17, 'tea'], ['get', 18, 'tea']]], 'a new value starts the time again'),
      ([10, [['set', 0, 'tea', 12], ['get', 9, 'tea'], ['get', 12, 'tea']]], 'reading does not make it younger'), ([10, [['set', 0, 'sold', 0], ['set', 1, 'bun', 9], ['get', 5, 'sold'], ['get', 10, 'bun']]], '0 is a real value')],
    ['Save the value together with the time when it ends.', 'A `get` is a hit only when `time < end`.', 'Do not test the value itself with `if`. It can be 0.'],
    'Saving the end time is easier than saving the start time: one comparison is enough.')

add(WEB, 'python-c17-fresh', 'Never Show Old Prices', 'medium-hard', 'cache-aside, invalidation, simulation',
    '"There are only two hard things in computer science", and this is one of them.',
    """
Write `serve(prices, steps)` for a shop with a database and a cache. `prices` is the database at the start. The cache starts empty.

- `["read", item]`: use the cache if the item is in it. If not, read the database (this counts as **one read**) and save the answer in the cache. An item that does not exist gives `None`, and that is saved too
- `["change", item, price]`: change the database, and make sure that the next reader sees the new price. Do not write the price into the cache
- `["restart"]`: the cache is empty again. The database is not

Return `[answers, reads]`: the answer to every read, and the number of database reads. Do not change `prices`.

Example: `serve({"tea": 12}, [["read", "tea"], ["read", "tea"]])` → `[[12, 12], 1]`.
""", 'serve(prices: dict, steps: list) -> list', """
def serve(prices: dict, steps: list) -> list:
    database, cache = dict(prices), {}
    answers, reads = [], 0
    for kind, *rest in steps:
        if kind == "restart":
            cache.clear()
        elif kind == "change":
            item, price = rest
            database[item] = price
            cache.pop(item, None)
        else:
            item = rest[0]
            if item not in cache:
                reads += 1
                cache[item] = database.get(item)
            answers.append(cache[item])
    return [answers, reads]
""", [([{'tea': 12}, [['read', 'tea'], ['read', 'tea']]], 'the second one is a hit'), ([{'tea': 12}, [['read', 'tea'], ['change', 'tea', 15], ['read', 'tea'], ['read', 'tea']]], 'a new price'),
      ([{'tea': 12}, [['change', 'tea', 15], ['read', 'tea']]], 'change before anybody asked'), ([{}, [['read', 'gold'], ['read', 'gold'], ['change', 'gold', 9], ['read', 'gold']]], 'missing, then new'),
      ([{'tea': 12, 'bun': 9}, [['read', 'tea'], ['read', 'bun'], ['change', 'bun', 8], ['read', 'tea'], ['read', 'bun']]], 'only the changed item is forgotten'),
      ([{'tea': 12}, [['read', 'tea'], ['restart'], ['read', 'tea']]], 'after a restart')],
    ['`cache.pop(item, None)` does not crash when the item is not there.', 'Ask `if item not in cache`, not `if cache.get(item)`. A saved `None` is a hit.', 'Start with `dict(prices)`, so the dict you were given stays the same.'],
    'Change the database first, then delete the key. The next reader loads the truth.')

add(WEB, 'python-c17-once', 'Once Is Enough', 'hard', 'job queues, retries, idempotency',
    'Queues promise "at least once". Making it "only once" is your job.',
    """
A queue can deliver the same job again. Write `worker(deliveries, broken)`.

Each delivery is `[job_id, account, amount]`. `broken` maps a job ID to the number of deliveries that fail before one works. Go through the deliveries in order:

- the job is already done → `"skip"`
- this delivery fails → `"retry"`, and no money moves
- otherwise add the amount to the account → `"done"`

Return `[log, balances]`. `log` is a list of these words. `balances` has every account with a job that is done.

Example: `worker([["j1", "ravi", 50], ["j1", "ravi", 50]], {})` → `[["done", "skip"], {"ravi": 50}]`.
""", 'worker(deliveries: list, broken: dict) -> list', """
def worker(deliveries: list, broken: dict) -> list:
    done, failed = set(), {}
    log, balances = [], {}
    for job, account, amount in deliveries:
        if job in done:
            log.append("skip")
        elif failed.get(job, 0) < broken.get(job, 0):
            failed[job] = failed.get(job, 0) + 1
            log.append("retry")
        else:
            done.add(job)
            balances[account] = balances.get(account, 0) + amount
            log.append("done")
    return [log, balances]
""", [([[['j1', 'ravi', 50], ['j1', 'ravi', 50]], {}], 'delivered twice'), ([[['j1', 'ravi', 50], ['j1', 'ravi', 50], ['j1', 'ravi', 50]], {'j1': 1}], 'fails, works, comes again'),
      ([[['j1', 'ravi', 50], ['j2', 'ravi', 50]], {}], 'the same amount, but two jobs'), ([[['j1', 'ravi', 50], ['j2', 'meena', 20], ['j1', 'ravi', 50]], {'j1': 1}], 'another job in between'), ([[['j1', 'ravi', 50]] * 4, {'j1': 2}], 'works the third time'), ([[['j1', 'ravi', 50]], {'j1': 3}], 'never works')],
    ['Remember the ID of a job, not the amount or the account.', 'Mark a job as done only when it worked.', 'Count for each job how often it has failed.'],
    'Marking the job as done before the work would lose money when the work fails. In a database, both happen in one transaction.')

add(WEB, 'python-c18-cursor', 'Next Page Please', 'medium-hard', 'pagination, cursors, sorting',
    'Every feed you scroll works like this.',
    """
Write `page(rows, size, cursor)`. Each row is `[time, id]`. Return the next page, **newest first**. Rows with the same time are sorted by the larger `id` first. `rows` can be in any order.

`cursor` is `None` for the first page. After that it is the last row of the page before, as `[time, id]`. That row may be deleted by now.

Return a dict: `items` with up to `size` rows, and `next` with the cursor for the following page, or `None` if nothing is left.

Example: `page([[1, 1], [2, 2], [3, 3]], 2, None)` → `{"items": [[3, 3], [2, 2]], "next": [2, 2]}`.
""", 'page(rows: list, size: int, cursor: list | None) -> dict', """
def page(rows: list, size: int, cursor: list | None) -> dict:
    left = sorted((row for row in rows if cursor is None or row < cursor), reverse=True)
    items = left[:size]
    return {"items": items, "next": items[-1] if len(left) > size else None}
""", [([[[1, 1], [2, 2], [3, 3]], 2, None], 'the first page'), ([[[1, 1], [2, 2], [3, 3]], 2, [2, 2]], 'the last page'), ([[[5, 1], [5, 2], [5, 3]], 2, [5, 3]], 'all at the same time'),
      ([[[1, 1], [2, 2]], 2, None], 'exactly one page, so no next'), ([[], 5, None], 'nothing at all'), ([[[4, 9], [2, 2], [6, 1], [1, 7]], 2, [5, 5]], 'the row of the cursor was deleted'),
      ([[[3, 1], [2, 8], [3, 4]], 1, [3, 4]], 'the same time, a smaller id')],
    ['Python compares lists from left to right: `[5, 1] < [5, 3]`.', 'Keep the rows that are smaller than the cursor, then sort them with `reverse=True`.', 'There is a next page only if more than `size` rows are left.'],
    'Comparing time and id together is what `WHERE (time, id) < (?, ?)` does in SQL. With the time alone, rows would get lost.')

add(WEB, 'python-c18-breaking', 'Do Not Break Old Apps', 'hard', 'api versions, schemas, sets',
    'Big companies run a check like this before every release.',
    """
Compare two versions of an API. Each has `"request"` and `"response"`, and these map a field to its type. A type that ends with `?` is optional: `"int?"`.

Write `breaking(old, new)` that returns a **sorted** list of what breaks old clients:

- response: a field is gone → `"response.x removed"`
- response: the type is different in any way, also `int` → `int?` → `"response.x changed"`
- request: a new field that is **not** optional → `"request.x required"`
- request: a field that was optional is now required, with the same type → `"request.x required"`
- request: any other type change → `"request.x changed"`. From required to optional is fine

New response fields, new optional request fields and removed request fields break nothing.

Example: `breaking({"request": {}, "response": {"id": "int"}}, {"request": {}, "response": {}})` → `["response.id removed"]`.
""", 'breaking(old: dict, new: dict) -> list', """
def breaking(old: dict, new: dict) -> list:
    found = []
    for name, kind in old["response"].items():
        if name not in new["response"]:
            found.append(f"response.{name} removed")
        elif new["response"][name] != kind:
            found.append(f"response.{name} changed")
    for name, kind in new["request"].items():
        before = old["request"].get(name)
        optional = kind.endswith("?")
        if before is None:
            if not optional:
                found.append(f"request.{name} required")
        elif before.rstrip("?") != kind.rstrip("?"):
            found.append(f"request.{name} changed")
        elif before.endswith("?") and not optional:
            found.append(f"request.{name} required")
    return sorted(found)
""", [([{'request': {}, 'response': {'id': 'int'}}, {'request': {}, 'response': {}}], 'a field is gone'), ([{'request': {}, 'response': {'id': 'int'}}, {'request': {'note': 'str?'}, 'response': {'id': 'int', 'tags': 'list'}}], 'only new things'),
      ([{'request': {'qty': 'int', 'note': 'str?'}, 'response': {'price': 'int'}}, {'request': {'qty': 'int?', 'note': 'str'}, 'response': {'price': 'int?'}}], 'optional in both directions'),
      ([{'request': {'phone': 'str'}, 'response': {'phone': 'str'}}, {'request': {'phone': 'list'}, 'response': {'phone': 'list'}}], 'another type'), ([{'request': {}, 'response': {}}, {'request': {'city': 'str'}, 'response': {}}], 'a new field you must send'),
      ([{'request': {'old': 'str'}, 'response': {}}, {'request': {}, 'response': {}}], 'a request field is gone'), ([{'request': {'a': 'int?'}, 'response': {}}, {'request': {'a': 'str'}, 'response': {}}], 'another type and required: changed'), ([{'request': {'a': 'int?', 'b': 'str'}, 'response': {'c': 'int'}}, {'request': {'a': 'int?', 'b': 'str'}, 'response': {'c': 'int'}}], 'nothing changed')],
    ['Look at the two directions one after the other.', 'For the response, walk through the **old** fields. For the request, walk through the **new** ones.', '`kind.rstrip("?")` gives the type without the mark.'],
    'You may give more and ask for less. Giving less or asking for more breaks somebody.')

add(WEB, 'python-c18-limit', 'Slow Down', 'medium-hard', 'rate limiting, sliding window, deque',
    'This one function protects login pages all over the world.',
    """
Write `limiter(calls, limit, window)` with a **sliding window**. Each call is `[time, user]`, sorted by time.

A call is allowed if the same user has fewer than `limit` **allowed** calls in the last `window` seconds. A call that is exactly `window` seconds old does not count any more. Refused calls never count.

Return a list. For each call: `0` if it is allowed, or the number of seconds until the user can try again.

Example: `limiter([[0, "a"], [1, "a"], [2, "a"]], 2, 10)` → `[0, 0, 8]`.
""", 'limiter(calls: list, limit: int, window: int) -> list', """
from collections import deque

def limiter(calls: list, limit: int, window: int) -> list:
    recent, answers = {}, []
    for time, user in calls:
        times = recent.setdefault(user, deque())
        while times and times[0] <= time - window:
            times.popleft()
        if len(times) < limit:
            times.append(time)
            answers.append(0)
        else:
            answers.append(times[0] + window - time)
    return answers
""", [([[[0, 'a'], [1, 'a'], [2, 'a']], 2, 10], 'the third one waits'), ([[[0, 'a'], [9, 'a'], [10, 'a']], 1, 10], 'exactly at the border'), ([[[0, 'a'], [0, 'b'], [1, 'a'], [1, 'b']], 1, 5], 'each user alone'),
      ([[[0, 'a'], [5, 'a'], [9, 'a'], [10, 'a'], [11, 'a']], 2, 10], 'refused calls do not count'), ([[], 3, 60], 'no calls'), ([[[58, 'a'], [59, 'a'], [60, 'a'], [61, 'a']], 2, 60], 'a new minute changes nothing')],
    ['Keep a deque with the times of the allowed calls for each user.', 'Before you decide, throw away the times that are too old.', 'The user can try again when the **oldest** time leaves the window.'],
    'If refused calls counted too, an impatient client could lock itself out for ever.')

add(WEB, 'python-c19-percentile', 'The Slow Five Percent', 'medium', 'percentiles, grouping, metrics',
    'Amazon, Google and your bank look at p95, not at the average.',
    """
Write `slow_routes(requests, limit)`. Each request is `[route, milliseconds]`.

For each route find the **p95**: sort its times, and take the one at place `95 percent of the count, rounded up`. The first place is 1. For 20 times that is place 19, for 3 times it is place 3.

Return `[route, p95]` for each route whose p95 is **above** `limit`. The slowest comes first. If two are equal, sort by the name of the route.

Example: `slow_routes([["/menu", 40], ["/buy", 900]], 500)` → `[["/buy", 900]]`.
""", 'slow_routes(requests: list, limit: int) -> list', """
def slow_routes(requests: list, limit: int) -> list:
    times = {}
    for route, ms in requests:
        times.setdefault(route, []).append(ms)
    result = []
    for route, values in times.items():
        values.sort()
        place = (len(values) * 95 + 99) // 100
        if values[place - 1] > limit:
            result.append([route, values[place - 1]])
    return sorted(result, key=lambda pair: (-pair[1], pair[0]))
""", [([[['/menu', 40], ['/buy', 900]], 500], 'one fast, one slow'), ([[['/menu', 10]] * 19 + [['/menu', 9000]], 500], 'one bad request in 20 is fine'), ([[['/menu', 10]] * 18 + [['/menu', 9000], ['/menu', 8000]], 500], 'two in 20 are not'),
      ([[['/b', 700], ['/a', 700], ['/c', 800]], 500], 'equal ones by name'), ([[['/a', 500]], 500], 'exactly the limit'), ([[], 100], 'no requests'), ([[['/a', n] for n in range(1, 101)], 50], 'a hundred different times'), ([[['/a', 900], ['/a', 100], ['/a', 200]], 300], 'three times, not sorted')],
    ['First collect the times of each route in a dict of lists.', 'Rounding up with whole numbers: `(n * 95 + 99) // 100`.', 'Sort with the key `(-p95, route)`.'],
    'With floats, `math.ceil(0.95 * n)` can be one too high for some counts. Whole numbers are always exact.')

add(WEB, 'python-c19-alert', 'Ring the Bell', 'medium-hard', 'alerts, state, monitoring',
    'An alarm that rings all the time is switched off. Then the real one comes.',
    """
Every minute you get `[requests, errors]`. Write `alerts(minutes, percent, wait)` that says when to wake somebody.

- a minute is **bad** if more than `percent` percent of its requests are errors. A minute without requests is not bad
- after `wait` bad minutes in a row, the alarm starts: `["start", minute]`
- when it is on, `wait` good minutes in a row end it: `["end", minute]`

Minutes count from 0. Use the number of the minute in which the row is complete. While the alarm is on, it does not start again.

Example: `alerts([[100, 9], [100, 9]], 5, 2)` → `[["start", 1]]`.
""", 'alerts(minutes: list, percent: int, wait: int) -> list', """
def alerts(minutes: list, percent: int, wait: int) -> list:
    on, row, result = False, 0, []
    for minute, (requests, errors) in enumerate(minutes):
        bad = errors * 100 > percent * requests
        row = row + 1 if bad != on else 0
        if row == wait:
            on, row = not on, 0
            result.append(["start" if on else "end", minute])
    return result
""", [([[[100, 9], [100, 9]], 5, 2], 'two bad minutes'), ([[[100, 9], [100, 0], [100, 9]], 5, 2], 'not in a row'), ([[[100, 5], [100, 5]], 5, 1], 'exactly the limit is fine'), ([[[1000, 501]], 50, 1], 'just above the limit'), ([[[0, 0], [0, 0]], 0, 1], 'nobody was there'),
      ([[[10, 9]] * 5 + [[10, 0]] * 2, 50, 2], 'rings once, then ends'), ([[[10, 9], [10, 9], [10, 0], [10, 9], [10, 0], [10, 0]], 50, 2], 'one good minute does not end it'), ([[[1, 1], [1, 0], [1, 1]], 0, 1], 'with wait 1 it follows every change')],
    ['Avoid dividing: compare `errors * 100` with `percent * requests`.', 'Keep two things: is the alarm on, and how many minutes in a row speak against that.', 'When the row is broken, start counting from 0.'],
    'Waiting in both directions stops the alarm from flickering on and off. In Prometheus, the first half is the word `for:` in a rule.')

add(WEB, 'python-c19-trace', 'Follow One Request', 'hard', 'traces, trees, recursion',
    'When five services are involved, only the trace knows who was slow.',
    """
A span is `[id, parent, name, start, end]`. The parent of the first span is `None`. Spans can come in any order.

Write `slowest(spans)` that returns the way from the first span down to where the time went:

- start at the first span
- go to the child that took the **longest**. If two are equal, take the one that started first
- stop when there are no children

Return a list of `[name, own]`. `own` is the time of the span **minus** the time of all its direct children. Children never overlap.

Example: `slowest([[1, None, "buy", 0, 100], [2, 1, "pay", 10, 90]])` → `[["buy", 20], ["pay", 80]]`.
""", 'slowest(spans: list) -> list', """
def slowest(spans: list) -> list:
    children, current = {}, None
    for span in spans:
        if span[1] is None:
            current = span
        else:
            children.setdefault(span[1], []).append(span)
    path = []
    while current:
        below = children.get(current[0], [])
        own = current[4] - current[3] - sum(c[4] - c[3] for c in below)
        path.append([current[2], own])
        current = min(below, key=lambda c: (c[3] - c[4], c[3]), default=None)
    return path
""", [([[[1, None, 'buy', 0, 100], [2, 1, 'pay', 10, 90]]], 'one child'), ([[[1, None, 'menu', 5, 9]]], 'only one span'), ([[[3, 2, 'sql', 20, 60], [2, 1, 'pay', 10, 70], [4, 1, 'mail', 70, 90], [1, None, 'buy', 0, 100]]], 'three levels, any order'),
      ([[[1, None, 'buy', 0, 50], [2, 1, 'b', 20, 30], [3, 1, 'a', 5, 15]]], 'two equal children'), ([[[1, None, 'buy', 0, 90], [2, 1, 'fast', 0, 10], [3, 1, 'slow', 10, 80], [4, 2, 'x', 0, 10]]], 'the first child is not the slowest')],
    ['Build a dict from a parent ID to the list of its children.', 'Walk down in a loop: current span, then its slowest child.', '`max` with the key `(duration, -start)` handles equal times.'],
    'A large number in `own` means that the time was spent in this span itself. That is the place to look.')

add(WEB, 'python-c20-version', 'Which Version Fits', 'medium-hard', 'versions, comparison, parsing',
    'pip and uv answer this question thousands of times for one install.',
    """
Write `best(versions, rule)` that returns the **newest** version that fits, or the text `"no version"`.

A version looks like `"2.10.1"` and has 1 to 3 numbers. Missing numbers are 0, so `"2.1"` and `"2.1.0"` are equal. A rule has one or more parts with commas between them, and all of them must fit. Each part starts with `==`, `!=`, `>=`, `<=`, `>` or `<`. There can be spaces.

Return the version exactly as it is written in the list. No two versions in the list are equal.

Example: `best(["2.9", "2.10", "3.0"], ">=2.4, <3")` → `"2.10"`.
""", 'best(versions: list, rule: str) -> str', """
import operator

SIGNS = {"==": operator.eq, "!=": operator.ne, ">=": operator.ge, "<=": operator.le, ">": operator.gt, "<": operator.lt}

def numbers(version):
    parts = [int(n) for n in version.split(".")]
    return parts + [0] * (3 - len(parts))

def best(versions: list, rule: str) -> str:
    checks = []
    for part in rule.split(","):
        part = part.strip()
        sign = next(s for s in SIGNS if part.startswith(s))
        checks.append((SIGNS[sign], numbers(part[len(sign):].strip())))
    good = [v for v in versions if all(check(numbers(v), wanted) for check, wanted in checks)]
    return max(good, key=numbers, default="no version")
""", [([['2.9', '2.10', '3.0'], '>=2.4, <3'], '10 is more than 9'), ([['1.0', '2.0'], '>2'], '2.0 is not above 2'), ([['1.4.1', '1.4.9', '1.5'], '>=1.4.2,<1.5'], 'only a patch'), ([['2.1.0', '2.0'], '==2.1'], 'missing numbers are 0'),
      ([['1.0', '1.1', '1.2'], '<=1.2,!=1.2'], 'one version is broken'), ([['1.0'], '>= 5'], 'nothing fits'), ([['3', '10', '9.9.9'], '>0'], 'one number is enough'), ([['1.9', '2.0'], '< 2'], 'below 2')],
    ['Turn a version into a list of three whole numbers.', 'Check the signs with two characters before the ones with one. `">=2"` also starts with `">"`.', 'The module `operator` has a function for each sign: `operator.ge(a, b)`.'],
    'Real versions can also have parts such as `rc1`. The package `packaging` handles all of them.')

add(WEB, 'python-c20-settings', 'Settings Order', 'medium', 'configuration, dictionaries, types',
    'Half of all "it works on my machine" problems are settings.',
    """
Write `settings(defaults, file, env)`. `defaults` has every setting with its real type. `file` is the text of a `.env` file. `env` is a dict of texts from the server.

1. `env` wins over `file`, and `file` wins over `defaults`
2. a line in the file is `NAME=value`. Skip empty lines and lines that start with `#`. Remove spaces around the name and the value. The value may contain `=`
3. names that are not in `defaults` are ignored
4. the value gets the type of the default: `int`, `str` or `bool`. For `bool`, the texts `1`, `true` and `yes` are `True` in any letter case, and all others are `False`

Example: `settings({"PORT": 8000}, "PORT=9000", {})` → `{"PORT": 9000}`.
""", 'settings(defaults: dict, file: str, env: dict) -> dict', """
def settings(defaults: dict, file: str, env: dict) -> dict:
    texts = {}
    for line in file.splitlines():
        line = line.strip()
        if line and not line.startswith("#"):
            name, _, value = line.partition("=")
            texts[name.strip()] = value.strip()
    texts |= env
    result = {}
    for name, default in defaults.items():
        if name not in texts:
            result[name] = default
        elif isinstance(default, bool):
            result[name] = texts[name].lower() in ("1", "true", "yes")
        else:
            result[name] = type(default)(texts[name])
    return result
""", [([{'PORT': 8000}, 'PORT=9000', {}], 'a number from the file'), ([{'PORT': 8000}, 'PORT=9000', {'PORT': '7000'}], 'the server wins'), ([{'DEBUG': True}, 'DEBUG=false', {}], 'the text false is not True'),
      ([{'DEBUG': False}, '', {'DEBUG': 'YES'}], 'any letter case'), ([{'KEY': ''}, '# secret\n\n KEY = a=b= \nOTHER=1', {'PATH': '/bin'}], 'comments, spaces, = and unknown names'), ([{'PORT': 8000, 'NAME': 'kadai'}, '', {}], 'only defaults'),
      ([{'NAME': 'kadai'}, 'NAME=', {}], 'an empty value is a value'), ([{'NAME': 'kadai', 'DEBUG': True}, '#NAME=x', {'NAME': '5', 'DEBUG': '0'}], 'a number as a name')],
    ['`line.partition("=")` cuts only at the first `=`.', 'Check `bool` before the others: `bool("false")` is `True`.', '`type(default)(text)` makes an `int` or a `str`.'],
    '`isinstance(True, int)` is `True` as well, so the order of your checks matters.')

add(WEB, 'python-c20-secrets', 'Secret in the Commit', 'medium-hard', 'regex, security, git',
    'Robots find a password on GitHub within minutes. This check finds it before.',
    """
Write `leaks(diff)`. `diff` is a text from `git diff`. Return `[file, line, kind]` for each problem, in order.

- `+++ b/app.py` starts a new file. Its name is `app.py`
- `@@ -3,4 +10,6 @@` says: the next line has the number `10` in the new file. After the 10 there may be no comma
- a line that starts with `+` is new, and with a space it is unchanged. Both count as one line in the new file. A line with `-` is gone and does not count
- look only at **new** lines
- `"aws key"`: `AKIA` and then 16 capital letters or digits
- `"password"`: the word `password` in any letter case, maybe spaces, `=`, maybe spaces, and then a text in `"` or `'` that is not empty

If a line has both, report `"aws key"` first. Lines before the first `+++` do not matter.
""", 'leaks(diff: str) -> list', r'''
import re

KINDS = [("aws key", re.compile(r"AKIA[A-Z0-9]{16}")), ("password", re.compile(r"""password\s*=\s*(["'])(?!\1).+?\1""", re.IGNORECASE))]

def leaks(diff: str) -> list:
    found, file, number = [], None, 0
    for line in diff.splitlines():
        if line.startswith("+++ b/"):
            file = line[6:]
        elif line.startswith("@@"):
            number = int(re.search(r"\+(\d+)", line)[1])
        elif file and line[:1] in ("+", " "):
            if line[0] == "+":
                found += [[file, number, kind] for kind, pattern in KINDS if pattern.search(line)]
            number += 1
    return found
''', [(['--- a/app.py\n+++ b/app.py\n@@ -1,2 +1,3 @@\n import os\n+PASSWORD = "chai"\n x = 1'], 'a password in line 2'),
      (['+++ b/app.py\n@@ -1 +1 @@\n-password = "old"\n+password = os.environ["DB"]'], 'removed, and a good line'),
      (['+++ b/a.py\n@@ -3,4 +10,3 @@\n x\n-y\n+k = "AKIAABCDEFGHIJKLMNOP"\n@@ -30 +50 @@\n+db_password=\'x\''], 'two places in one file'),
      (['+++ b/a.py\n@@ -0,0 +1 @@\n+password = ""\n+++ b/b.py\n@@ -0,0 +1 @@\n+PassWord="1" # AKIA1234567890ABCDEF'], 'empty is fine, then both in one line'), (['+++ b/a.py\n@@ -1 +1 @@\n password = "old"\n+k = "AKIA123"'], 'not new, and too short'), ([''], 'no changes')],
    ['Go through the lines and remember the file and the line number.', 'Test for `+++` before you test for `+`.', '`re.search(r"\\+(\\d+)", line)[1]` finds the number after the plus.'],
    'Tools such as gitleaks work the same way, with hundreds of patterns. A found secret must be changed, also when the commit is deleted.')

# ── Chapter 21: Django basics ────────────────────────────────────────────────
add(WEB, 'python-c21-urls', 'Path Converter', 'medium', 'django urls, path converters, parsing',
    'When a page gives 404, the reason is usually here: the pattern and the address do not match piece by piece.',
    """
Build the part of Django that reads an address. Write `match(pattern, path)`.

- A pattern piece like `<int:item_id>` accepts one piece made of digits `0` to `9` only, and gives an `int`.
- `<str:name>` accepts any one non-empty piece, and gives text.
- Every other piece must be exactly the same.

Return a dict of the captured values, or the text `"404"` when the address does not match. A match with nothing captured is `{}`.

Example: `match("menu/<int:item_id>/", "menu/12/")` → `{"item_id": 12}`.
""", 'match(pattern: str, path: str) -> dict | str', """
def match(pattern: str, path: str) -> dict | str:
    want, got = pattern.split("/"), path.split("/")
    if len(want) != len(got):
        return "404"
    found = {}
    for p, piece in zip(want, got):
        if not (p.startswith("<") and p.endswith(">")):
            if p != piece:
                return "404"
            continue
        kind, name = p[1:-1].split(":")
        if kind == "int":
            if not (piece.isascii() and piece.isdigit()):
                return "404"
            found[name] = int(piece)
        elif piece:
            found[name] = piece
        else:
            return "404"
    return found
""", [(['menu/<int:item_id>/', 'menu/12/'], 'an id in the address'), (['menu/', 'menu/'], 'nothing to capture'),
      (['menu/<int:item_id>/', 'menu/tea/'], 'text where a number is needed'),
      (['menu/<int:item_id>/', 'menu/12'], 'missing last slash'),
      (['shop/<str:town>/<int:page>/', 'shop/chennai/3/'], 'two captures'),
      (['shop/<str:town>/', 'shop//'], 'empty piece'), (['menu/<int:item_id>/', 'menu/-4/'], 'a minus sign is not a digit')],
    ['Split both texts on `/` and compare them piece by piece.',
     'Different number of pieces means no match. That also handles the missing last slash.',
     'For `<int:item_id>`: `kind, name = p[1:-1].split(":")`.'],
    'Django does the same job: it checks each `path()` pattern, converts the pieces, and passes them to your view as named arguments.')

add(WEB, 'python-c21-include', 'Follow the Include', 'medium', 'django urls, include, recursion',
    'Real projects have one urls.py per app. You must be able to follow an address through all of them.',
    """
`routes` is a list like `urlpatterns`. Each entry is `[prefix, target]`:

- when `target` is a **text**, it is a view name. It matches only if the whole remaining path equals `prefix`.
- when `target` is a **list**, it is an `include()`. If the remaining path starts with `prefix`, cut the prefix off and search inside that list.

Try entries from top to bottom. If an include finds nothing inside, go on to the next entry. Write `resolve(routes, path)` that returns the view name, or `"404"`.

Example: `resolve([["", "home"], ["menu/", [["", "item_list"], ["new/", "item_new"]]]], "menu/new/")` → `"item_new"`.
""", 'resolve(routes: list, path: str) -> str', """
def resolve(routes: list, path: str) -> str:
    for prefix, target in routes:
        if isinstance(target, str):
            if path == prefix:
                return target
        elif path.startswith(prefix):
            found = resolve(target, path[len(prefix):])
            if found != "404":
                return found
    return "404"
""", [([[["", "home"], ["menu/", [["", "item_list"], ["new/", "item_new"]]]], "menu/new/"], 'inside an include'),
      ([[["", "home"], ["menu/", [["", "item_list"]]]], ""], 'the home page'),
      ([[["menu/", [["", "item_list"]]]], "menu/old/"], 'nothing matches'),
      ([[["a/", [["x/", "first"]]], ["a/", [["y/", "second"]]]], "a/y/"], 'keep looking after an include fails'),
      ([[["api/", [["v1/", [["items/", "api_items"]]]]]], "api/v1/items/"], 'include inside an include'),
      ([[["menu/", "one"], ["menu/", "two"]], "menu/"], 'the first match wins'), ([[], "menu/"], 'no routes')],
    ['An include is the same problem again with a shorter path. That is recursion.',
     'After the prefix matches, search with `path[len(prefix):]`.',
     'Only return the inner answer if it is not `"404"`. Otherwise continue the loop.'],
    'The order of `urlpatterns` matters because the first match wins. An include that finds nothing does not stop the search.')

add(WEB, 'python-c21-render', 'Fill the Template', 'medium', 'django templates, html escaping, security',
    'Printing user text without escaping lets an attacker run a script in every visitor\'s browser. Templates prevent this for you.',
    """
Write a tiny template engine: `render(template, context)`.

Replace every `{{ name }}` with the value of `name` from `context`. Spaces inside the braces are optional. A name that is not in `context` becomes empty text, as in Django.

Make every value safe first: turn it into text, then use `html.escape`.

Example: `render("<p>{{ item }}</p>", {"item": "Tea & Bun"})` → `"<p>Tea &amp; Bun</p>"`.
""", 'render(template: str, context: dict) -> str', """
import html
import re

def render(template: str, context: dict) -> str:
    def value(found):
        return html.escape(str(context.get(found[1], "")))
    return re.sub(r"\\{\\{\\s*(\\w+)\\s*\\}\\}", value, template)
""", [(['<p>{{ item }}</p>', {'item': 'Tea & Bun'}], 'one value, escaped'),
      (['{{a}}-{{ b }}', {'a': 1, 'b': 2}], 'with and without spaces'), (['Hi {{ name }}!', {}], 'missing name'),
      (['<b>{{ note }}</b>', {'note': '<script>steal()</script>'}], 'a script stays plain text'),
      (['{{ x }} {{ x }}', {'x': 0}], 'zero is still a value'), (['No values here', {'x': 1}], 'nothing to replace'),
      (['{{ a }}', {'a': '{{ b }}', 'b': 'secret'}], 'text from a user is never treated as a template')],
    ['`re.sub(pattern, function, text)` calls your function for each match.',
     'The pattern `\\{\\{\\s*(\\w+)\\s*\\}\\}` finds the braces and captures the name.',
     'Inside the function: `html.escape(str(context.get(found[1], "")))`.'],
    'One pass over the template replaces each tag once, so a value that looks like a tag stays plain text. Escaping happens to values only, never to the template itself.',
    starter='import html\nimport re\n\ndef render(template: str, context: dict) -> str:' + BLANK)

add(WEB, 'python-c21-form', 'Check the Form', 'medium', 'django forms, validation, cleaned data',
    'Everything that comes from a browser is text and can be wrong. Forms are the gate before your database.',
    """
Write `clean_item(data)` which works like a Django form for one menu item. `data` holds text values, as sent by a browser. Any field can be missing.

- `name`: remove spaces around it. Empty → error `"This field is required."` Longer than 20 characters → error `"Too long."`
- `price`: remove spaces around it. Empty → error `"This field is required."` Not made of digits `0` to `9` only → error `"Enter a whole number."` Below 1 → error `"Must be at least 1."`

If anything is wrong, return `{"errors": {...}}` with **every** wrong field. Otherwise return `{"cleaned": {"name": ..., "price": ...}}` with the price as an `int`.

Example: `clean_item({"name": " Tea ", "price": "12"})` → `{"cleaned": {"name": "Tea", "price": 12}}`.
""", 'clean_item(data: dict) -> dict', """
def clean_item(data: dict) -> dict:
    errors = {}
    name = data.get("name", "").strip()
    price = data.get("price", "").strip()
    if not name:
        errors["name"] = "This field is required."
    elif len(name) > 20:
        errors["name"] = "Too long."
    if not price:
        errors["price"] = "This field is required."
    elif not (price.isascii() and price.isdigit()):
        errors["price"] = "Enter a whole number."
    elif int(price) < 1:
        errors["price"] = "Must be at least 1."
    if errors:
        return {"errors": errors}
    return {"cleaned": {"name": name, "price": int(price)}}
""", [([{'name': ' Tea ', 'price': '12'}], 'a good form'), ([{}], 'an empty form reports both fields'),
      ([{'name': '  ', 'price': '5'}], 'only spaces'), ([{'name': 'Bun', 'price': 'ten'}], 'price is a word'),
      ([{'name': 'Bun', 'price': '0'}], 'price is zero'), ([{'name': 'x' * 20, 'price': ' 7 '}], 'exactly 20 characters'),
      ([{'name': 'x' * 21, 'price': '-3'}], 'two different errors'),
      ([{'name': 'Bun', 'price': '1'}], 'the lowest price'), ([{'name': 'Bun', 'price': '²'}], 'a small ² is not a digit from 0 to 9')],
    ['Collect errors in a dict. Do not return at the first problem.',
     '`data.get("name", "").strip()` handles a missing field and extra spaces together.',
     'Check price in this order: empty, not digits, below 1.'],
    'Showing every error at once saves the user from fixing the form three times. `form.cleaned_data` in Django is the same idea: checked values in the right type.')

add(WEB, 'python-c21-view', 'Class-Based View', 'medium-hard', 'class-based views, getattr, http methods',
    'Class-based views look like magic until you write the one method that makes them work.',
    """
Django calls `dispatch` for every request to a class-based view. Write that part.

Write a class `View` with `dispatch(self, method, *args)`:

- find the method of the object with the same name in lower case: `"GET"` → `self.get(*args)`
- only `get`, `post`, `put`, `patch` and `delete` are allowed
- if the class has no such method, return `[405, allowed]`, where `allowed` is the sorted list of upper-case methods the class **does** have

`ItemView` and `serve` are ready. They use your class.

Example: `serve([["GET", 3], ["PUT", 3]])` → `[[200, "item 3"], [405, ["DELETE", "GET"]]]`.
""", 'serve(requests: list) -> list', """
class View:
    names = ["get", "post", "put", "patch", "delete"]

    def dispatch(self, method, *args):
        name = method.lower()
        if name in self.names and hasattr(self, name):
            return getattr(self, name)(*args)
        return [405, sorted(n.upper() for n in self.names if hasattr(self, n))]

class ItemView(View):
    secret = "not a request method"

    def get(self, item_id):
        return [200, f"item {item_id}"]

    def delete(self, item_id):
        return [204, ""]

def serve(requests: list) -> list:
    return [ItemView().dispatch(method, item_id) for method, item_id in requests]
""", [([[['GET', 3], ['PUT', 3]]], 'found and not allowed'), ([[['DELETE', 1]]], 'delete works'),
      ([[['get', 9]]], 'lower case works too'), ([[['SECRET', 1]]], 'other attributes are not request methods'),
      ([[['DISPATCH', 1], ['POST', 2]]], 'dispatch itself is not a request method')],
    ['`hasattr(self, "get")` tells you whether the object has that method.',
     '`getattr(self, name)(*args)` finds the method by its name and calls it.',
     'Keep a list of the five allowed names and check it first.'],
    '`getattr` turns a text into a method. The list of allowed names matters: without it, a visitor could call any method of your class by its name.',
    starter='''class View:
    def dispatch(self, method, *args):
        # your code here
        pass

# This part is ready: it uses your View class.
class ItemView(View):
    secret = "not a request method"

    def get(self, item_id):
        return [200, f"item {item_id}"]

    def delete(self, item_id):
        return [204, ""]

def serve(requests: list) -> list:
    return [ItemView().dispatch(method, item_id) for method, item_id in requests]''')

add(WEB, 'python-c21-project', "Kavi's Mini Django", 'hard', 'django request cycle, routing, forms, project',
    'If you can build the whole path from address to page once, no framework will confuse you again.',
    """
Chapter project. Put the whole chapter together in one function: `site(requests)`.

The menu starts as `{1: ["Tea", 12], 2: ["Bun", 20]}`. The next new item gets id 3. Handle the requests in order. Each one is `[method, path, data]`. Return a list of `[status, body]`.

- `GET /menu/` → 200 and all item names in id order, joined with `", "`
- `GET /menu/<id>/` → 200 and `"Tea: ₹12"`, or 404 and `"No such item"`
- `POST /menu/` with `data` → `name` (spaces removed, not empty) and `price` (digits `0` to `9` only, at least 1).
  - correct → save it, then 302 and the new address, for example `"/menu/3/"`
  - wrong → 400 and the wrong field names in the order name, price, joined with `", "`
- a known address with another method → 405 and `"Not allowed"`
- any other address → 404 and `"Not found"`

An `<id>` is digits `0` to `9` only. Escape names with `html.escape` whenever you show them.

Example: `site([["GET", "/menu/", {}]])` → `[[200, "Tea, Bun"]]`.
""", 'site(requests: list) -> list', """
import html

def number(text):
    return int(text) if text.isascii() and text.isdigit() else None

def site(requests: list) -> list:
    menu = {1: ["Tea", 12], 2: ["Bun", 20]}

    def item_list(method, data):
        if method == "GET":
            return [200, ", ".join(html.escape(name) for name, _ in menu.values())]
        if method != "POST":
            return [405, "Not allowed"]
        name = data.get("name", "").strip()
        price = number(data.get("price", "").strip())
        wrong = [] if name else ["name"]
        if not price:
            wrong.append("price")
        if wrong:
            return [400, ", ".join(wrong)]
        new_id = max(menu) + 1
        menu[new_id] = [name, price]
        return [302, f"/menu/{new_id}/"]

    def item_detail(method, item_id):
        if method != "GET":
            return [405, "Not allowed"]
        if item_id not in menu:
            return [404, "No such item"]
        name, price = menu[item_id]
        return [200, f"{html.escape(name)}: ₹{price}"]

    out = []
    for method, path, data in requests:
        pieces = path.split("/")
        if path == "/menu/":
            out.append(item_list(method, data))
        elif len(pieces) == 4 and pieces[0] == pieces[3] == "" and pieces[1] == "menu" and number(pieces[2]) is not None:
            out.append(item_detail(method, number(pieces[2])))
        else:
            out.append([404, "Not found"])
    return out
""", [([[['GET', '/menu/', {}]]], 'the list'), ([[['GET', '/menu/2/', {}], ['GET', '/menu/9/', {}]]], 'one item, missing item'),
      ([[['POST', '/menu/', {'name': ' Vada ', 'price': '10'}], ['GET', '/menu/3/', {}], ['GET', '/menu/', {}]]], 'add, then see it'),
      ([[['POST', '/menu/', {}], ['POST', '/menu/', {'name': 'Bun', 'price': '0'}], ['GET', '/menu/', {}]]], 'bad forms save nothing'),
      ([[['DELETE', '/menu/', {}], ['POST', '/menu/1/', {}]]], 'wrong methods'),
      ([[['GET', '/', {}], ['GET', '/menu', {}], ['GET', '/menu/tea/', {}], ['GET', '/menu/1/edit/', {}]]], 'unknown addresses'),
      ([[['POST', '/menu/', {'name': '<b>Bun</b>', 'price': '5'}], ['GET', '/menu/3/', {}], ['GET', '/menu/', {}]]], 'names are escaped'),
      ([[['POST', '/menu/', {'name': 'Mint', 'price': ' 1 '}], ['GET', '/menu/3/', {}], ['GET', '/menu/1/', {}]]], 'the lowest price, with spaces'),
      ([[['GET', '/shop/1/', {}], ['GET', '/menu/²/', {}], ['GET', '/menu/1/x', {}]]], 'nearly right addresses'),
      ([[]], 'no requests'), ([[['PUT', '/nothing/', {}]]], 'unknown address beats wrong method')],
    ['Write one small function per page: `item_list` and `item_detail`. Then write the loop that picks one.',
     'Store the name as it was typed. Escape it only when you build a page.',
     'Split the path on `/`. `"/menu/2/"` gives `["", "menu", "2", ""]`.'],
    'You wrote the request cycle: find the view from the address, check the method, check the data, change the store, answer. After a good POST, Django sites also answer with a redirect so that a page refresh does not send the form twice.')

# ── Chapter 22: models and the ORM ───────────────────────────────────────────
add(WEB, 'python-c22-migrate', 'Migration Planner', 'medium', 'django migrations, dict comparison',
    'A migration you do not understand can delete a column with real data in it. Read the plan before you apply it.',
    """
`makemigrations` compares your model with the last known one. Write `plan(old, new)`, where both map a field name to its type.

Return a list of steps:

- `"Add price"` for a new field
- `"Alter price"` for a field whose type changed
- `"Remove price"` for a field that is gone

Order: all removes, then all adds, then all alters. Inside each group, sort by field name.

Example: `plan({"name": "char", "cost": "int"}, {"name": "text", "price": "int"})` → `["Remove cost", "Add price", "Alter name"]`.
""", 'plan(old: dict, new: dict) -> list', """
def plan(old: dict, new: dict) -> list:
    removed = [f"Remove {f}" for f in sorted(old) if f not in new]
    added = [f"Add {f}" for f in sorted(new) if f not in old]
    altered = [f"Alter {f}" for f in sorted(new) if f in old and old[f] != new[f]]
    return removed + added + altered
""", [([{'name': 'char', 'cost': 'int'}, {'name': 'text', 'price': 'int'}], 'one of each'), ([{}, {'b': 'int', 'a': 'int'}], 'a new model'),
      ([{'a': 'int'}, {'a': 'int'}], 'no change, no migration'), ([{'b': 'int', 'a': 'int'}, {}], 'everything removed'),
      ([{'a': 'int', 'b': 'int'}, {'b': 'char', 'a': 'char'}], 'two altered fields, sorted')],
    ['Three groups, three list comprehensions.', '`f not in new` finds removed fields. `f not in old` finds added ones.',
     'Altered means it is in both dicts, but `old[f] != new[f]`.'],
    'Notice that a renamed field looks like one remove and one add. That is why Django asks "Did you rename...?" Answer yes, or the old data is lost.')

add(WEB, 'python-c22-lookups', 'Double Underscore Lookups', 'medium-hard', 'django orm, filter, field lookups',
    '`price__gte=20` is the most used piece of Django ORM. Build it once and you will never forget it.',
    """
Write `filter_rows(rows, lookups)`. `rows` is a list of dicts. `lookups` is a dict like the keyword arguments of `.filter()`. Keep the rows that pass **every** lookup, in the same order.

- `"name"` or `"name__exact"`: equal
- `"price__gt"`, `"price__gte"`, `"price__lt"`, `"price__lte"`: compare
- `"name__in"`: the value is in the given list
- `"name__icontains"`: the text contains the given text, ignoring upper and lower case

A row whose value is `None` never passes a compare or `icontains` lookup.

Example: with rows Tea 12 and Bun 20, `{"price__gte": 15}` keeps Bun.
""", 'filter_rows(rows: list, lookups: dict) -> list', """
def passes(value, kind, want):
    if kind == "exact":
        return value == want
    if kind == "in":
        return value in want
    if value is None:
        return False
    if kind == "icontains":
        return want.lower() in value.lower()
    if kind == "gt":
        return value > want
    if kind == "gte":
        return value >= want
    if kind == "lt":
        return value < want
    return value <= want

def filter_rows(rows: list, lookups: dict) -> list:
    out = []
    for row in rows:
        ok = True
        for key, want in lookups.items():
            field, _, kind = key.partition("__")
            if not passes(row[field], kind or "exact", want):
                ok = False
        if ok:
            out.append(row)
    return out
""", [([[{'name': 'Tea', 'price': 12}, {'name': 'Bun', 'price': 20}], {'price__gte': 15}], 'at least 15'),
      ([[{'name': 'Tea', 'price': 12}], {}], 'no lookups keeps every row'), ([[], {'price': 1}], 'no rows'),
      ([[{'name': 'Tea', 'price': 12}, {'name': 'Green tea', 'price': 25}, {'name': 'Bun', 'price': 25}], {'name__icontains': 'TEA', 'price__gt': 12}], 'both must pass'),
      ([[{'name': 'Tea', 'price': None}, {'name': 'Bun', 'price': 20}], {'price__lt': 30}], 'None never passes a compare'),
      ([[{'name': 'Tea', 'price': None}, {'name': 'Bun', 'price': 20}], {'price': None}], 'None can be equal'),
      ([[{'name': 'A', 'price': 5}, {'name': 'B', 'price': 6}, {'name': 'C', 'price': 7}], {'price__lte': 6, 'name__in': ['B', 'C']}], 'in and lte'),
      ([[{'name': 'A', 'price': 5}, {'name': 'B', 'price': 6}], {'price__lt': 6}], 'lt does not include 6'),
      ([[{'name': 'A', 'price': 5}, {'name': 'B', 'price': 6}], {'price__gt': 5}], 'gt does not include 5'),
      ([[{'name': 'Tea', 'price': 12}, {'name': 'BUN', 'price': 20}, {'name': 'Bun', 'price': 21}], {'name__icontains': 'bun', 'name__exact': 'BUN', 'price__gte': 20, 'price__lte': 20}], 'gte and lte include 20')],
    ['`"price__gte".partition("__")` gives `("price", "__", "gte")`. Without `__` the last part is empty.',
     'Write a helper `passes(value, kind, want)` that answers for one lookup.',
     'Handle `exact` and `in` first, then return `False` for `None`, then do the rest.'],
    'Django turns the same names into SQL: `__gte` becomes `>=`, `__icontains` becomes a `LIKE` search. Lookups in one `.filter()` are joined with AND.')

add(WEB, 'python-c22-lazy', 'Lazy QuerySet', 'hard', 'django orm, lazy evaluation, classes',
    'Knowing when the database is really asked is the difference between 1 query and 1,000.',
    """
A QuerySet does not touch the database until you need the data, and it remembers the result. Write the class `QuerySet`.

- `QuerySet(db, limit=None)`: `db` is a function. Calling `db()` runs one query and returns a list of numbers. Creating a QuerySet must **not** call it.
- `.below(n)`: returns a **new** QuerySet that keeps only numbers smaller than `n`. No query. The old QuerySet is unchanged. Calling it twice keeps the smaller limit.
- `.all()`: returns the list. The first call runs the query, later calls on the **same** QuerySet use the remembered list.

`run` is ready. It returns the results and how many queries were made.

Example: `run([5, 1, 9], ["below 6", "all", "all"])` → `[[[5, 1], [5, 1]], 1]`.
""", 'run(numbers: list, steps: list) -> list', """
class QuerySet:
    def __init__(self, db, limit=None):
        self.db = db
        self.limit = limit
        self.cache = None

    def below(self, n):
        limit = n if self.limit is None else min(n, self.limit)
        return QuerySet(self.db, limit)

    def all(self):
        if self.cache is None:
            self.cache = [x for x in self.db() if self.limit is None or x < self.limit]
        return self.cache

def run(numbers: list, steps: list) -> list:
    queries = []

    def db():
        queries.append("SELECT")
        return list(numbers)

    first = current = QuerySet(db)
    out = []
    for step in steps:
        if step == "all":
            out.append(list(current.all()))
        elif step == "first all":
            out.append(list(first.all()))
        else:
            current = current.below(int(step.split()[1]))
    return [out, len(queries)]
""", [([[5, 1, 9], ['below 6', 'all', 'all']], 'one query, used twice'), ([[5, 1, 9], ['below 6', 'below 3']], 'nobody asked for data: 0 queries'),
      ([[5, 1, 9], ['all']], 'no limit'), ([[5, 1, 7, 6], ['below 6', 'below 8', 'all']], 'the smaller limit stays'), ([[5, 1, 7], ['below 8', 'below 5', 'all']], 'a new smaller limit'),
      ([[5, 1, 9], ['below 2', 'all', 'first all']], 'the first QuerySet is unchanged'),
      ([[], ['all', 'all']], 'an empty result is remembered too'), ([[5, 1], ['below 0', 'all', 'all']], 'a limit of 0')],
    ['Save `db` and `limit` in `__init__`, and set `self.cache = None`.',
     '`below` must return `QuerySet(self.db, new_limit)`. Do not change `self`.',
     'Check `self.cache is None`, not `not self.cache`. An empty list is also a result.'],
    'Chaining builds a description of the query. Only `.all()` here (or a loop, `list()`, `len()` in Django) runs it. Each new QuerySet has its own memory.',
    starter='''class QuerySet:
    # your code here
    pass

# This part is ready: it counts the queries your class makes.
def run(numbers: list, steps: list) -> list:
    queries = []

    def db():
        queries.append("SELECT")
        return list(numbers)

    first = current = QuerySet(db)
    out = []
    for step in steps:
        if step == "all":
            out.append(list(current.all()))
        elif step == "first all":
            out.append(list(first.all()))
        else:
            current = current.below(int(step.split()[1]))
    return [out, len(queries)]''')

add(WEB, 'python-c22-ondelete', 'On Delete', 'medium', 'django models, foreign keys, on_delete',
    'One wrong `on_delete` and removing a category also removes every order that ever used it.',
    """
Write `delete_category(category, items, rule)`. `items` is a list of `[name, category]`. Show what happens to them when the category is deleted:

- `"CASCADE"`: items in that category are deleted too
- `"PROTECT"`: if any item uses the category, nothing is deleted. Return the text `"ProtectedError"`
- `"SET_NULL"`: items stay, and their category becomes `None`

Return the items that are left, in order. Do not change the lists you were given.

Example: `delete_category("Snacks", [["Tea", "Drinks"], ["Bun", "Snacks"]], "CASCADE")` → `[["Tea", "Drinks"]]`.
""", 'delete_category(category: str, items: list, rule: str) -> list | str', """
def delete_category(category: str, items: list, rule: str) -> list | str:
    if rule == "CASCADE":
        return [item for item in items if item[1] != category]
    if rule == "PROTECT":
        if any(item[1] == category for item in items):
            return "ProtectedError"
        return items
    return [[name, None if cat == category else cat] for name, cat in items]
""", [([ 'Snacks', [['Tea', 'Drinks'], ['Bun', 'Snacks']], 'CASCADE'], 'items go too'),
      (['Snacks', [['Tea', 'Drinks'], ['Bun', 'Snacks']], 'PROTECT'], 'blocked'), (['Sweets', [['Tea', 'Drinks']], 'PROTECT'], 'not used, so allowed'),
      (['Snacks', [['Tea', 'Drinks'], ['Bun', 'Snacks'], ['Old', None]], 'SET_NULL'], 'items stay without a category'),
      (['Snacks', [], 'CASCADE'], 'no items')],
    ['Three rules, three branches.', '`any(...)` answers "does at least one item use it?".', 'For `SET_NULL`, build new pairs. Do not change the old ones.'],
    'Use CASCADE when the child has no meaning alone (lines of an order), PROTECT for records you must keep, and SET_NULL when the link is only extra information. SET_NULL also needs `null=True` on the field.')

add(WEB, 'python-c22-project', 'Menu Report', 'hard', 'django orm, annotate, aggregate, project',
    'Dashboards are made of this: group, count, average, sort. In Django it is one QuerySet.',
    """
Chapter project. Do in Python what this QuerySet does in the database: `Category.objects.annotate(count=Count("items"), top=Max("items__price")).filter(count__gte=n).order_by("-count", "name")`.

Write `report(categories, items, n)`. `categories` is a list of names. `items` is a list of `[name, price, category]`.

Return one dict per category: `{"name": ..., "count": ..., "top": ...}`, where `top` is the highest price, or `None` if the category has no items.

- keep only categories with at least `n` items
- most items first, and equal counts in name order
- ignore items whose category is `None` or not in `categories`

Example: `report(["Snacks", "Drinks"], [["Tea", 12, "Drinks"], ["Coffee", 18, "Drinks"], ["Bun", 20, "Snacks"]], 1)` → `[{"name": "Drinks", "count": 2, "top": 18}, {"name": "Snacks", "count": 1, "top": 20}]`.
""", 'report(categories: list, items: list, n: int) -> list', """
def report(categories: list, items: list, n: int) -> list:
    prices = {name: [] for name in categories}
    for _, price, category in items:
        if category in prices:
            prices[category].append(price)
    rows = [{"name": name, "count": len(p), "top": max(p, default=None)}
            for name, p in prices.items() if len(p) >= n]
    return sorted(rows, key=lambda r: (-r["count"], r["name"]))
""", [([['Snacks', 'Drinks'], [['Tea', 12, 'Drinks'], ['Coffee', 18, 'Drinks'], ['Bun', 20, 'Snacks']], 1], 'most items first'),
      ([['Sweets'], [], 0], 'an empty category still has a row'), ([['Sweets'], [], 1], 'filtered out'),
      ([['B', 'A'], [['x', 1, 'B'], ['y', 2, 'A']], 0], 'equal counts, name order'),
      ([['A'], [['x', 5, None], ['y', 6, 'Gone'], ['z', 3, 'A'], ['w', 9, 'A']], 2], 'items without a known category'),
      ([[], [['x', 5, 'A']], 0], 'no categories')],
    ['Start with a dict that has every category, even the empty ones.', '`max(prices, default=None)` works for an empty list.',
     'Sort with `key=lambda r: (-r["count"], r["name"])`.'],
    'Starting from the categories keeps the empty ones, like a LEFT JOIN. Starting from the items would lose them.')

# ── Chapter 23: Django REST Framework ────────────────────────────────────────
add(WEB, 'python-c23-serializer', 'Serializer by Hand', 'medium', 'serializers, validation, json',
    'APIs receive JSON from strangers. The serializer decides what gets in and explains what does not.',
    """
Write `serialize(data)` which checks JSON for a new menu item, as a DRF serializer does. Here values have real types, not only text.

- `name`: required text. Missing → `"This field is required."` Not a `str` → `"Not a valid string."` Empty after removing spaces → `"This field may not be blank."`
- `price`: required. Missing → `"This field is required."` Not an `int` (and `True`/`False` do not count) → `"A valid integer is required."` Below 1 → `"Must be at least 1."`
- `available`: optional, `True` when missing. Not a `bool` → `"Must be a valid boolean."`

Ignore every other key, for example `id`. Return `[400, errors]`, where each wrong field maps to a list with its message, or `[201, clean]` with the three fields and the name without outer spaces.

Example: `serialize({"id": 99, "name": "Tea", "price": 12})` → `[201, {"name": "Tea", "price": 12, "available": True}]`.
""", 'serialize(data: dict) -> list', """
def serialize(data: dict) -> list:
    errors = {}
    name = data.get("name")
    price = data.get("price")
    available = data.get("available", True)
    if "name" not in data:
        errors["name"] = ["This field is required."]
    elif not isinstance(name, str):
        errors["name"] = ["Not a valid string."]
    elif not name.strip():
        errors["name"] = ["This field may not be blank."]
    if "price" not in data:
        errors["price"] = ["This field is required."]
    elif type(price) is not int:
        errors["price"] = ["A valid integer is required."]
    elif price < 1:
        errors["price"] = ["Must be at least 1."]
    if type(available) is not bool:
        errors["available"] = ["Must be a valid boolean."]
    if errors:
        return [400, errors]
    return [201, {"name": name.strip(), "price": price, "available": available}]
""", [([{'id': 99, 'name': 'Tea', 'price': 12}], 'extra id is ignored'), ([{}], 'nothing sent'),
      ([{'name': ' Bun ', 'price': 1, 'available': False}], 'spaces removed, False stays False'),
      ([{'name': '  ', 'price': 0}], 'blank name, price too low'), ([{'name': 5, 'price': True}], 'wrong types'),
      ([{'name': 'Tea', 'price': '12', 'available': 'yes'}], 'text instead of int and bool'), ([{'name': None, 'price': None}], 'null is not missing')],
    ['Check in this order for each field: missing, wrong type, wrong value.',
     '`isinstance(True, int)` is `True` in Python. Use `type(price) is not int`.',
     'Use `"name" not in data` to find a missing key. `None` was sent, so it is a type problem.'],
    'Status 400 tells the client that the request is wrong, and the dict tells which field to fix. Ignoring unknown keys stops a client from choosing its own `id`.')

add(WEB, 'python-c23-patch', 'PUT or PATCH', 'medium', 'rest, put and patch, partial update',
    'Apps lose user data when a PATCH is treated like a PUT. Interviewers love this question.',
    """
Write `update(item, method, data)` for an item with the fields `name`, `price` and `note`. `name` and `price` are required. `note` has the default `""`.

- `PUT` replaces the whole item. If a required field is missing, return `[400, missing]` with the missing names in the order name, price. A missing `note` becomes `""`.
- `PATCH` changes only the fields that were sent.

Ignore unknown fields and keep the item's own `id`. Return `[200, new_item]` and do not change the original.

Example: `update({"id": 1, "name": "Tea", "price": 12, "note": "hot"}, "PATCH", {"price": 15})` → `[200, {"id": 1, "name": "Tea", "price": 15, "note": "hot"}]`.
""", 'update(item: dict, method: str, data: dict) -> list', """
def update(item: dict, method: str, data: dict) -> list:
    sent = {k: data[k] for k in ("name", "price", "note") if k in data}
    if method == "PATCH":
        return [200, {**item, **sent}]
    missing = [k for k in ("name", "price") if k not in sent]
    if missing:
        return [400, missing]
    return [200, {"id": item["id"], "note": "", **sent}]
""", [([{'id': 1, 'name': 'Tea', 'price': 12, 'note': 'hot'}, 'PATCH', {'price': 15}], 'patch one field'),
      ([{'id': 1, 'name': 'Tea', 'price': 12, 'note': 'hot'}, 'PUT', {'price': 15}], 'put needs every required field'),
      ([{'id': 1, 'name': 'Tea', 'price': 12, 'note': 'hot'}, 'PUT', {'name': 'Chai', 'price': 15}], 'put resets the note'),
      ([{'id': 1, 'name': 'Tea', 'price': 12, 'note': 'hot'}, 'PATCH', {}], 'an empty patch changes nothing'),
      ([{'id': 1, 'name': 'Tea', 'price': 12, 'note': 'hot'}, 'PATCH', {'id': 7, 'color': 'red', 'note': ''}], 'id and unknown fields are ignored'),
      ([{'id': 2, 'name': 'Bun', 'price': 20, 'note': ''}, 'PUT', {}], 'nothing sent')],
    ['First keep only the three known fields that were sent.', 'PATCH: old item, then the sent fields on top. `{**item, **sent}`.',
     'PUT: start from the defaults, not from the old item.'],
    'PUT means "this is the whole new version". PATCH means "change only this". In DRF that is `partial=True`.')

add(WEB, 'python-c23-router', 'Router Table', 'medium', 'rest framework, routers, viewsets',
    'Two lines of router code create six routes. Know them by heart and you can test any DRF API.',
    """
Write `routes(prefix, actions)` that returns what `router.register(prefix, ViewSet)` creates. `actions` is the list of actions the ViewSet has.

| Action | Method | Address |
|---|---|---|
| `list` | GET | `/items/` |
| `create` | POST | `/items/` |
| `retrieve` | GET | `/items/{id}/` |
| `update` | PUT | `/items/{id}/` |
| `partial_update` | PATCH | `/items/{id}/` |
| `destroy` | DELETE | `/items/{id}/` |

Return texts like `"GET /items/ -> list"` in the order of the table, only for the actions that exist. Ignore names that are not in the table.

Example: `routes("items", ["retrieve", "list"])` → `["GET /items/ -> list", "GET /items/{id}/ -> retrieve"]`.
""", 'routes(prefix: str, actions: list) -> list', """
def routes(prefix: str, actions: list) -> list:
    table = [("list", "GET", ""), ("create", "POST", ""), ("retrieve", "GET", "{id}/"), ("update", "PUT", "{id}/"),
             ("partial_update", "PATCH", "{id}/"), ("destroy", "DELETE", "{id}/")]
    return [f"{method} /{prefix}/{rest} -> {action}" for action, method, rest in table if action in actions]
""", [(['items', ['retrieve', 'list']], 'a read-only API'), (['orders', ['destroy', 'partial_update', 'update', 'retrieve', 'create', 'list']], 'a full ModelViewSet'),
      (['items', []], 'no actions'), (['items', ['publish', 'create']], 'unknown action')],
    ['Put the table in a list of tuples and loop over it.', 'Looping over the table, not over `actions`, gives the right order.', 'In an f-string, `{{id}}` prints `{id}`. Or keep that part in a normal string.'],
    '`ReadOnlyModelViewSet` has only list and retrieve, so the router creates only two routes. The routes follow the actions.')

add(WEB, 'python-c23-token', 'Who Is Asking?', 'medium', 'authentication, permissions, status codes',
    '401 and 403 look alike, but one means "log in" and the other means "you may not". Mixing them up confuses every client.',
    """
Write `check(method, header, tokens, owner)` for one menu item. `tokens` maps a token to a user name. `owner` is the user who created the item.

1. `header` is the `Authorization` header. The right form is `"Token abc123"`: the word `Token`, one space, the key. `""` means that no header was sent.
2. A header that was sent but has the wrong form or an unknown key → 401 for every method.
3. `GET`, `HEAD` and `OPTIONS` are open to everyone → 200.
4. Other methods without a header → 401.
5. Other methods by a user who is not the owner → 403.
6. Otherwise → 200.

Return the status number.

Example: `check("DELETE", "Token k1", {"k1": "kavi"}, "kavi")` → 200.
""", 'check(method: str, header: str, tokens: dict, owner: str) -> int', """
def check(method: str, header: str, tokens: dict, owner: str) -> int:
    user = None
    if header:
        parts = header.split(" ")
        if len(parts) != 2 or parts[0] != "Token" or parts[1] not in tokens:
            return 401
        user = tokens[parts[1]]
    if method in ("GET", "HEAD", "OPTIONS"):
        return 200
    if user is None:
        return 401
    return 200 if user == owner else 403
""", [(['DELETE', 'Token k1', {'k1': 'kavi'}, 'kavi'], 'the owner'), (['GET', '', {}, 'kavi'], 'anyone can read'),
      (['POST', '', {'k1': 'kavi'}, 'kavi'], 'write without a token'), (['PUT', 'Token k2', {'k1': 'kavi', 'k2': 'meena'}, 'kavi'], 'known user, not the owner'),
      (['GET', 'Token wrong', {'k1': 'kavi'}, 'kavi'], 'a bad token fails even for reading'), (['DELETE', 'Bearer k1', {'k1': 'kavi'}, 'kavi'], 'wrong word'),
      (['DELETE', 'Token', {'k1': 'kavi'}, 'kavi'], 'no key'), (['DELETE', 'Token k1 x', {'k1': 'kavi'}, 'kavi'], 'too many parts')],
    ['First find out who it is. Then decide what they may do.', 'Keep `user = None` when no header was sent.', 'Return 401 for a bad header before you look at the method.'],
    'Authentication answers "who are you?" and fails with 401. Permission answers "may you do this?" and fails with 403. DRF runs them in the same order.')

add(WEB, 'python-c23-project', 'Menu API', 'hard', 'rest, crud, status codes, project',
    'Create, read, update, delete with the right status codes is the core of most backend jobs.',
    """
Chapter project. Write `api(requests)`, a small REST API for menu items. It starts empty and the first id is 1. An id is never used again, even after a delete.

Each request is `[method, path, data]`. Return `[status, body]` for each one.

- `GET /items/` → 200, list of all items in id order
- `POST /items/` → 201 and the new item
- `GET /items/<id>/` → 200 and the item
- `PATCH /items/<id>/` → 200 and the changed item
- `DELETE /items/<id>/` → 204 and `None`

An item is `{"id": 1, "name": "Tea", "price": 12}`. `name` must be a `str` that is not blank. `price` must be an `int` (not a bool) of at least 1. POST needs both. PATCH checks only what was sent. Ignore other keys. When data is wrong, change nothing and return 400 and the list of wrong field names in the order name, price.

A missing item → 404 and `None`. An address that is not in the list → 404 and `None`. A known address with another method → 405 and `None`. Check the method before you look for the item.

Example: `api([["POST", "/items/", {"name": "Tea", "price": 12}]])` → `[[201, {"id": 1, "name": "Tea", "price": 12}]]`.
""", 'api(requests: list) -> list', """
def wrong_fields(data, needed):
    wrong = []
    name, price = data.get("name"), data.get("price")
    if ("name" in data or "name" in needed) and not (isinstance(name, str) and name.strip()):
        wrong.append("name")
    if ("price" in data or "price" in needed) and not (type(price) is int and price >= 1):
        wrong.append("price")
    return wrong

def api(requests: list) -> list:
    items = {}
    last_id = 0
    out = []
    for method, path, data in requests:
        parts = path.split("/")
        sent = {k: data[k] for k in ("name", "price") if k in data}
        if path == "/items/":
            if method == "GET":
                out.append([200, [dict(item) for item in items.values()]])
            elif method == "POST":
                wrong = wrong_fields(data, ("name", "price"))
                if wrong:
                    out.append([400, wrong])
                    continue
                last_id += 1
                items[last_id] = {"id": last_id, **sent}
                out.append([201, dict(items[last_id])])
            else:
                out.append([405, None])
        elif len(parts) == 4 and parts[0] == parts[3] == "" and parts[1] == "items" and parts[2].isascii() and parts[2].isdigit():
            item_id = int(parts[2])
            if method not in ("GET", "PATCH", "DELETE"):
                out.append([405, None])
            elif item_id not in items:
                out.append([404, None])
            elif method == "GET":
                out.append([200, dict(items[item_id])])
            elif method == "DELETE":
                del items[item_id]
                out.append([204, None])
            else:
                wrong = wrong_fields(data, ())
                if wrong:
                    out.append([400, wrong])
                else:
                    items[item_id].update(sent)
                    out.append([200, dict(items[item_id])])
        else:
            out.append([404, None])
    return out
""", [([[['POST', '/items/', {'name': 'Tea', 'price': 12}]]], 'create'),
      ([[['GET', '/items/', {}], ['POST', '/items/', {'name': 'Tea', 'price': 12}], ['GET', '/items/', {}], ['GET', '/items/1/', {}]]], 'the list before and after'),
      ([[['POST', '/items/', {'name': 'Tea', 'price': 12}], ['PATCH', '/items/1/', {'price': 15, 'id': 9}], ['GET', '/items/1/', {}]]], 'patch keeps the rest'),
      ([[['POST', '/items/', {'name': 'A', 'price': 1}], ['DELETE', '/items/1/', {}], ['GET', '/items/1/', {}], ['POST', '/items/', {'name': 'B', 'price': 2}]]], 'ids are not used again'),
      ([[['POST', '/items/', {}], ['POST', '/items/', {'name': ' ', 'price': True}], ['POST', '/items/', {'name': 'A', 'price': 0}], ['GET', '/items/', {}]]], 'bad data saves nothing'),
      ([[['POST', '/items/', {'name': 'A', 'price': 1}], ['PATCH', '/items/1/', {'name': 'B', 'price': -1}], ['GET', '/items/1/', {}]]], 'a half-good patch changes nothing'),
      ([[['PUT', '/items/', {}], ['PUT', '/items/5/', {}], ['GET', '/items/5/', {}], ['GET', '/items/tea/', {}], ['GET', '/', {}]]], '405 and 404'),
      ([[['POST', '/items/', {'name': 'A', 'price': 1, 'admin': True}]]], 'extra keys are ignored'),
      ([[['POST', '/items/', {'name': 'A', 'price': 1}], ['PATCH', '/items/1/', {'name': ' '}], ['GET', '/shop/1/', {}], ['GET', '/items/1/x', {}]]], 'blank patch and nearly right addresses'), ([[]], 'no requests')],
    ['Keep items in a dict from id to item, and keep `last_id` in its own variable.',
     'Write one function that returns the wrong fields. POST passes both names as needed, PATCH passes none.',
     'Check everything first, then change the item. Never change half of it.'],
    'This is what a `ModelViewSet`, a serializer and a router do together in about ten lines. Now you know what those ten lines hide.')

# ── Chapter 24: Django in production ─────────────────────────────────────────
add(WEB, 'python-c24-middleware', 'Login Middleware', 'medium', 'middleware, callable classes, closures',
    'Login checks, timing and logging belong in one place, not copied into fifty views.',
    """
Write a middleware class `LoginRequired` in the Django style.

- `__init__(self, get_response)` saves the next layer.
- `__call__(self, request)`: `request` is a dict with `path` and `user`.
  - When `user` is `None` and the path does not start with `/login/`, do **not** call the next layer. Return `{"status": 302, "to": "/login/?next=" + path}`.
  - Otherwise call the next layer, set `response["user"]` to the user, and return the response.

`serve` is ready. It returns the responses and the paths that reached the view.

Example: `serve([{"path": "/menu/", "user": None}])` → `[[{"status": 302, "to": "/login/?next=/menu/"}], []]`.
""", 'serve(requests: list) -> list', """
class LoginRequired:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request["user"] is None and not request["path"].startswith("/login/"):
            return {"status": 302, "to": "/login/?next=" + request["path"]}
        response = self.get_response(request)
        response["user"] = request["user"]
        return response

def serve(requests: list) -> list:
    reached = []

    def view(request):
        reached.append(request["path"])
        return {"status": 200}

    app = LoginRequired(view)
    return [[app(request) for request in requests], reached]
""", [([[{'path': '/menu/', 'user': None}]], 'sent to the login page'), ([[{'path': '/menu/', 'user': 'kavi'}]], 'logged in'),
      ([[{'path': '/login/', 'user': None}]], 'the login page is open'),
      ([[{'path': '/menu/', 'user': 'kavi'}, {'path': '/bill/', 'user': None}, {'path': '/login/help/', 'user': None}]], 'three visitors'),
      ([[{'path': '/my/login/', 'user': None}]], 'login must be at the start'), ([[]], 'no visitors')],
    ['`__call__` lets you use an object like a function: `app(request)`.', 'Return early for the blocked case. Then the view never runs.',
     'Code after `self.get_response(request)` runs on the way out.'],
    'A middleware is a function around a function. Lines before `get_response` run on the way in, lines after it run on the way out, and returning early stops the request.',
    starter='''class LoginRequired:
    # your code here
    pass

# This part is ready: it sends requests through your middleware.
def serve(requests: list) -> list:
    reached = []

    def view(request):
        reached.append(request["path"])
        return {"status": 200}

    app = LoginRequired(view)
    return [[app(request) for request in requests], reached]''')

add(WEB, 'python-c24-signal', 'Signal Board', 'medium', 'signals, observer pattern, callbacks',
    'Signals connect parts that should not know each other: save an order, and the stock and email code hear about it.',
    """
Write a class `Signal`:

- `connect(func)`: add a receiver. Connecting the same function again changes nothing.
- `disconnect(func)`: remove it. Return `True` if it was connected, otherwise `False`.
- `send(**data)`: call every receiver with the data, in the order they were connected. Return the list of their results. If a receiver raises an exception, put its message (`str(error)`) in the list and continue with the next receiver.

`board` is ready. It connects three receivers by name.

Example: `board([["connect", "stock"], ["send", "Tea"]])` → `[["stock: Tea"]]`.
""", 'board(steps: list) -> list', """
class Signal:
    def __init__(self):
        self.receivers = []

    def connect(self, func):
        if func not in self.receivers:
            self.receivers.append(func)

    def disconnect(self, func):
        if func not in self.receivers:
            return False
        self.receivers.remove(func)
        return True

    def send(self, **data):
        results = []
        for func in self.receivers:
            try:
                results.append(func(**data))
            except Exception as error:
                results.append(str(error))
        return results

def stock(item):
    return "stock: " + item

def email(item):
    return "email: " + item

def broken(item):
    raise ValueError("printer is off")

def board(steps: list) -> list:
    receivers = {"stock": stock, "email": email, "broken": broken}
    signal = Signal()
    out = []
    for action, value in steps:
        if action == "send":
            out.append(signal.send(item=value))
        elif action == "disconnect":
            out.append(signal.disconnect(receivers[value]))
        else:
            signal.connect(receivers[value])
    return out
""", [([[['connect', 'stock'], ['send', 'Tea']]], 'one receiver'), ([[['send', 'Tea']]], 'nobody is listening'),
      ([[['connect', 'email'], ['connect', 'stock'], ['connect', 'email'], ['send', 'Bun']]], 'order kept, no duplicates'),
      ([[['connect', 'stock'], ['connect', 'broken'], ['connect', 'email'], ['send', 'Bun']]], 'one failure does not stop the others'),
      ([[['connect', 'stock'], ['disconnect', 'stock'], ['disconnect', 'stock'], ['send', 'Tea']]], 'disconnect')],
    ['Functions are values. Keep them in a list.', '`func(**data)` passes the named values on.', 'Put `try` and `except` inside the loop, around one call.'],
    'This is the observer pattern. Your `send` works like `send_robust` in Django: the plain `send` stops at the first error.',
    starter='''class Signal:
    # your code here
    pass

# This part is ready: three receivers and a board that uses your class.
def stock(item):
    return "stock: " + item

def email(item):
    return "email: " + item

def broken(item):
    raise ValueError("printer is off")

def board(steps: list) -> list:
    receivers = {"stock": stock, "email": email, "broken": broken}
    signal = Signal()
    out = []
    for action, value in steps:
        if action == "send":
            out.append(signal.send(item=value))
        elif action == "disconnect":
            out.append(signal.disconnect(receivers[value]))
        else:
            signal.connect(receivers[value])
    return out''')

add(WEB, 'python-c24-nplus', 'Count the Queries', 'medium', 'django orm, n+1 queries, performance',
    'A page that is fast with 5 test rows and dead with 5,000 real rows almost always has this problem.',
    """
A page loops over items and shows `item.category.name`. Write `count_queries(items, plan)`. `items` is a list of category ids, one per item. An id can be `None` when the item has no category.

- `"plain"`: 1 query for the items, then 1 more for **each** item that has a category (Django asks again even if the id repeats)
- `"select_related"`: 1 query with a JOIN
- `"prefetch_related"`: 1 query for the items, then 1 more for all the needed categories together. If no item has a category, the second query is not made.

Example: `count_queries([1, 1, 2, None], "plain")` → 4.
""", 'count_queries(items: list, plan: str) -> int', """
def count_queries(items: list, plan: str) -> int:
    linked = [c for c in items if c is not None]
    if plan == "plain":
        return 1 + len(linked)
    if plan == "prefetch_related" and linked:
        return 2
    return 1
""", [([[1, 1, 2, None], 'plain'], 'one more query for each linked item'), ([[1, 1, 2, None], 'select_related'], 'one JOIN'),
      ([[1, 1, 2, None], 'prefetch_related'], 'two queries'), ([[None, None], 'prefetch_related'], 'nothing to fetch'),
      ([[], 'plain'], 'no items: still one query'), ([[3] * 100, 'plain'], '100 items with the same category'), ([[0, 5], 'plain'], 'id 0 is an id')],
    ['Count the items whose category is not `None`.', 'Repeated ids still cost a query in the plain plan.', '`if c` would skip id 0. Use `c is not None`.'],
    'Plain grows with your data: 100 items cost 101 queries. The other two plans stay at 1 or 2 queries. That is the N+1 problem and its cure.')

add(WEB, 'python-c24-atomic', 'All or Nothing', 'medium-hard', 'transactions, atomic, rollback',
    'Money taken but no order saved is the worst bug a shop can have. Transactions make it impossible.',
    """
Write `place_orders(stock, orders)`. `stock` maps an item to how many are left. Each order is a dict from item to quantity.

Handle orders one by one, like `with transaction.atomic():` around each order:

- if every item exists and has enough stock, take the quantities and add `True` to the results
- otherwise that order changes **nothing**, and you add `False`
- a failed order does not affect the others

Return `[results, stock]`. Do not change the dict you were given.

Example: `place_orders({"tea": 3, "bun": 1}, [{"tea": 1, "bun": 2}, {"tea": 2}])` → `[[False, True], {"tea": 1, "bun": 1}]`.
""", 'place_orders(stock: dict, orders: list) -> list', """
def place_orders(stock: dict, orders: list) -> list:
    stock = dict(stock)
    results = []
    for order in orders:
        attempt = dict(stock)
        for item, qty in order.items():
            if item not in attempt or attempt[item] < qty:
                results.append(False)
                break
            attempt[item] -= qty
        else:
            stock = attempt
            results.append(True)
    return [results, stock]
""", [([{'tea': 3, 'bun': 1}, [{'tea': 1, 'bun': 2}, {'tea': 2}]], 'the first order is rolled back'),
      ([{'tea': 3}, [{'tea': 3}, {'tea': 1}]], 'exactly enough, then nothing left'), ([{'tea': 3}, [{'cake': 1}]], 'unknown item'),
      ([{'tea': 3}, []], 'no orders'), ([{'a': 5, 'b': 0, 'c': 5}, [{'a': 1, 'c': 1, 'b': 1}, {'a': 5}]], 'the last item fails, so the first two come back'),
      ([{'tea': 1}, [{'cake': 0}, {'tea': 0}]], 'quantity 0 of an unknown item still fails')],
    ['Work on a copy, and keep the copy only if the whole order works.', '`for ... else`: the `else` part runs only when there was no `break`.',
     'Or check all items first with `all(...)`, then subtract.'],
    'A transaction is this copy, done by the database: either every change is kept, or none is. Checking everything before the first change gives the same result.')


async def build():
    await main(sys.argv[1], OPS, 'python-pt1', 'practice')
    await main(sys.argv[1], DSA, 'python-pt1', 'practice')
    await main(sys.argv[1], CORE, 'python-pt2', 'practice')
    await main(sys.argv[1], WEB, 'python-pt3', 'django')
