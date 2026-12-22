"""Operator (Chapter 1), nested decision (Chapter 2) and Django (Chapters 21-24) exercises.

Run with: node scripts/run_in_pyodide.mjs scripts/build_lessons.py
Every starter is blank apart from ready-made driver code, so no test passes before the learner writes something.
"""
import sys
from exercise_builder import main

BLANK = '\n    # your code here\n    pass'
OPS, WEB = [], []


def add(where, ident, title, level, skills, why, prompt, signature, solution, tests, hints, expl, starter=None):
    sig = 'def ' + signature + ':'
    where.append(dict(id=ident, title=title, difficulty=level, concepts=skills.split(', '), why=why,
                      prompt=prompt.strip(), sig=sig, starter=(starter.strip() if starter else sig + BLANK),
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
    await main(sys.argv[1], WEB, 'python-pt3', 'django')
