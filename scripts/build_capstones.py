"""Practice capstones. Run with scripts/run_in_pyodide.mjs."""
import sys
from exercise_builder import main


def project(identifier, title, skills, why, story, signature, rules, solution, cases, explanation):
    assert len(cases) >= 8
    name = signature.split('(')[0]
    example = ', '.join(map(repr, cases[0][0]))
    return dict(id=identifier, title=title, difficulty='hard', concepts=skills,
                assessment=False, hints=[], why=why, sig='def ' + signature + ':',
                starter='def ' + signature + ':\n    # your code here\n    pass', sol=solution.strip(),
                prompt=f'{story}\n\n{rules}\n\nExample: `{name}({example})` → ',
                example=True, typed=True, optional=True, tests=cases, expl=explanation)


tea = {'tea': [1250, 3], 'bun': [875, 2]}
order = ['buy', 'A', {'tea': 1, 'bun': 2}]
refund = ['refund', 'A']
last = {'tea': [199, 1]}
first = ['buy', 'a', {'tea': 1}]
second = ['buy', 'b', {'tea': 1}]

shop = project(
    'python-c12-cap-shop', "Kavi's Shop Backend (data layer)",
    ['transactions', 'idempotency', 'inventory'],
    'Every online shop must survive double clicks, the last item in stock and refunds.',
    'Kavi needs one receipt per successful checkout even when a customer clicks twice.',
    'shop(products, events)',
    """`products` maps each name to `[price in paise, stock]`. Process events in order.

- `['buy', key, cart]` uses a string key and a dictionary of product quantities. Reject empty carts, unknown products, nonpositive or non-integer quantities (including booleans), and insufficient stock. Reject the entire order without reserving its key.
- A successful buy deducts stock and records the total once. Ignore any later buy with the same key, even after refund.
- `['refund', key]` restores the entire order once. Ignore unknown or already refunded keys.

Return a dictionary with `stock` (what is left of each product), `orders` (each successful key mapped to `[total, refunded]`, where refunded is `True` or `False`) and `net` (paise earned after refunds).""",
    """
def shop(products, events):
    stock = {item: row[1] for item, row in products.items()}
    orders = {}
    carts = {}
    net = 0
    for action, key, *args in events:
        if action == 'refund':
            if key not in orders or orders[key][1]:
                continue
            for item, qty in carts[key].items():
                stock[item] += qty
            orders[key][1] = True
            net -= orders[key][0]
            continue
        cart = args[0]
        if key in orders or not cart:
            continue
        if any(type(q) is not int or q <= 0 or q > stock.get(item, 0)
               for item, q in cart.items()):
            continue
        total = sum(products[item][0] * q for item, q in cart.items())
        for item, q in cart.items():
            stock[item] -= q
        orders[key] = [total, False]
        carts[key] = cart
        net += total
    return {'stock': stock, 'orders': orders, 'net': net}
""",
    [
        ([tea, [order]], 'Mixed cart in paise'),
        ([{}, []], 'Empty shop'),
        ([last, [first]], 'One remaining cup'),
        ([last, [first, second]], 'Two orders for the last item'),
        ([tea, [order, ['buy', 'A', {'tea': 1}]]], 'Same click with changed payload'),
        ([tea, [order, refund, refund, order]], 'Refund and replay'),
        ([last, [first, ['refund', 'a'], second]], 'Refund releases stock'),
        ([tea, [['buy', 'A', {'tea': 2, 'bun': 3}], order]], 'Atomic failure and retry'),
        ([tea, [refund, ['buy', 'A', {}], ['buy', 'B', {'x': 1}]]], 'Unknown and empty'),
        ([tea, [['buy', str(i), {'tea': q}] for i,q in enumerate([True, -1, 0, 1.5])]], 'Invalid quantities'),
        ([tea, [order, ['buy', 'B', {'tea': 2}], refund]], 'Keep other receipt active'),
    ],
    'Validate the whole cart before deducting anything. Preserve successful keys and their carts so a refund reverses exactly one sale without reopening its key.')


school = project(
    'python-c28-cap-school', 'School Results Analyzer',
    ['CSV', 'pandas', 'groupby', 'validation'],
    'Most data jobs start like this: a messy file in, a clean report and an error list out.',
    'The school needs class reports and a list of rows the office must correct.',
    'school(text)',
    """Read CSV text using standard comma and quote rules. Empty text is valid. Otherwise the first record is the header `class,name,mark`. Count records from 1 including that header and blank records. Trim fields.

Reject each invalid record once with the first applicable reason: `width` (not three fields), `class` (empty class), `name` (empty student), `mark` (not a whole number) or `range` (outside 0 to 100). Keep repeated valid rows.

Use pandas to return a dictionary with `classes` and `rejected`. `classes` holds `[class, count, mean, passes]` rows sorted by class, with the mean rounded to two decimals by pandas and a pass being 40 or more. `rejected` holds `[record number, reason]` rows in input order.""",
    """
def school(text):
    import csv
    import io
    import pandas as pd
    rows = csv.reader(io.StringIO(text, newline=''))
    next(rows, None)
    valid, rejected = [], []
    for number, fields in enumerate(rows, 2):
        reason = 'width'
        if len(fields) == 3:
            group, name, raw = (field.strip() for field in fields)
            if not group:
                reason = 'class'
            elif not name:
                reason = 'name'
            else:
                try:
                    mark = int(raw)
                except ValueError:
                    reason = 'mark'
                else:
                    if 0 <= mark <= 100:
                        valid.append((group, mark, mark >= 40))
                        continue
                    reason = 'range'
        rejected.append([number, reason])
    report = []
    if valid:
        frame = pd.DataFrame(valid, columns=['group', 'mark', 'passed'])
        summary = frame.groupby('group').agg(
            count=('mark', 'size'), mean=('mark', 'mean'), passes=('passed', 'sum'))
        summary['mean'] = summary['mean'].round(2)
        report = summary.reset_index().values.tolist()
    return {'classes': report, 'rejected': rejected}
""",
    [
        (['class,name,mark\nB,Ana,40\nA,Jo,60\nB,Sam,31'], 'Two classes'),
        ([''], 'Empty text'),
        (['class,name,mark\nA,Jo,75'], 'Single student'),
        (['class,name,mark\nA,J,0\nA,K,100\nA,L,40\nA,M,39'], 'Range and pass boundaries'),
        (['class,name,mark\n A ,"Roy, Jo", 45 \r\nA,K,99'], 'Quoted comma and spaces'),
        (['class,name,mark\n,,bad\nB,,3\nA,K,x\nA,N,101\nA,F,-1'], 'Reason precedence'),
        (['class,name,mark\n\nA,b\nB,c,1,2\nA,Q,50'], 'Blank and wrong width'),
        (['class,name,mark\nA,J,1\nA,J,1\nA,K,3'], 'Duplicates and rounding'),
        (['class,name,mark\nA,"Two\nLines",33\nB,T,8.5'], 'Record numbering'),
        (['class,name,mark'], 'Header alone'),
    ],
    'A CSV reader preserves quoted fields and logical record numbers. Validate rows before grouping so rejected marks never change class counts or means.')


library = project(
    'python-c9-cap-library', 'Library Due-Date Tracker',
    ['classes', 'datetime', 'JSON', 'persistence'],
    'Subscriptions, rentals and loans all need due dates, late fees and saved state.',
    'The librarian needs a dated overdue report that still works after reopening a saved register.',
    'library(events, as_of)',
    """Model Member, Book and Loan classes. Events are chronological through as_of, with ISO dates YYYY-MM-DD and text IDs.

- `['lend', member, book, date]` registers the IDs and lends an available book for 14 days. Ignore attempts to lend an active book.
- `['return', book, date]` closes its active loan, if any. Charge 50 paise per calendar day strictly after the due date.
- `['reload']` saves state to JSON and reconstructs it, including paid fees and active loans.

Return a dictionary with `paid` (total fees in paise from returned books) and `overdue` (books still out and past their due date on `as_of`). Each overdue row is `[book, member, due date, days late, fee in paise]`, sorted by book ID.""",
    """
def library(events, as_of):
    import json
    from datetime import date, timedelta

    class Member:
        def __init__(self, name):
            self.name = name

    class Book:
        def __init__(self, code):
            self.code = code

    class Loan:
        def __init__(self, member, book, start):
            self.member = Member(member)
            self.book = Book(book)
            self.start = start
            self.due = date.fromisoformat(start) + timedelta(days=14)

        def late(self, day):
            return max(0, (date.fromisoformat(day) - self.due).days)

        def record(self):
            return [self.member.name, self.book.code, self.start]

    active = {}
    paid = 0
    for action, *args in events:
        if action == 'lend':
            member, code, start = args
            if code not in active:
                active[code] = Loan(member, code, start)
        elif action == 'return':
            code, day = args
            loan = active.pop(code, None)
            if loan:
                paid += loan.late(day) * 50
        else:
            saved = json.dumps([paid, [loan.record() for loan in active.values()]])
            paid, rows = json.loads(saved)
            active = {row[1]: Loan(*row) for row in rows}
    overdue = []
    for code, loan in sorted(active.items()):
        days = loan.late(as_of)
        if days:
            overdue.append([code, loan.member.name, loan.due.isoformat(), days, days * 50])
    return {'paid': paid, 'overdue': overdue}
""",
    [
        ([[['lend','Jo','B','2025-01-01']], '2025-01-17'], 'Overdue book'),
        ([[], '2025-01-01'], 'Empty library'),
        ([[['lend','M','B','2025-01-01']], '2025-01-02'], 'One fresh loan'),
        ([[['lend','M','B','2025-01-01']], '2025-01-15'], 'Due today'),
        ([[['lend','M','B','2024-02-15'],['reload']], '2024-03-01'], 'Leap day after reload'),
        ([[['lend','M','B','2024-12-20'],['lend','N','B','2025-01-02']], '2025-01-05'], 'Duplicate across years'),
        ([[['lend','M','B','2025-01-01'],['return','B','2025-01-16'],['return','B','2025-01-18']], '2025-01-20'], 'No double fee'),
        ([[['lend','M','Z','2025-01-01'],['lend','N','A','2025-01-02'],['reload'],['reload']], '2025-02-01'], 'Sort after repeated reload'),
        ([[['lend','M','A','2025-01-01'],['return','A','2025-01-17'],['lend','N','A','2025-01-18'],['reload']], '2025-02-03'], 'Paid and active balances'),
        ([[['return','X','2025-01-01'],['lend','M','A','2025-01-01'],['return','A','2025-01-02']], '2025-01-30'], 'Unknown and early returns'),
    ],
    'Keep one active loan per book and settle fees only on return. Reconstructing loans from plain JSON records restores date operations and preserves the paid balance.')


async def build():
    await main(sys.argv[1], [shop, library], 'python-pt2', 'capstones')
    await main(sys.argv[1], [school], 'python-pt4', 'capstones')

