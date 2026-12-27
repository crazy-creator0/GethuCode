"""Makes the three files of the Power BI chapter (Data Science, Chapter 31) in public/analyst. Same seed, same files.

    python scripts/build_analyst_data.py

tests/analyst-data.test.js compares the numbers in the lesson with these files.
"""
from datetime import date, timedelta
from pathlib import Path
from random import Random

OUT = Path(__file__).resolve().parent.parent / "public" / "analyst"
ITEMS = [("Tea", "Drinks", 15, 6), ("Coffee", "Drinks", 25, 11), ("Juice", "Drinks", 40, 24),
         ("Vada", "Snacks", 20, 9), ("Samosa", "Snacks", 18, 8), ("Bun", "Snacks", 12, 7)]
AREAS = ["Adyar", "Guindy", "Velachery", "Tambaram"]

rng = Random(2025)
customers = [(f"C{n:02}", rng.choices(AREAS, [5, 3, 3, 1])[0]) for n in range(1, 41)]
sales, bill, day = [], 0, date(2025, 1, 1)
while day.year == 2025:
    busy = 1.5 if day.weekday() >= 5 else 1
    growth = 1 + day.month * 0.05 - (0.35 if day.month in (5, 6) else 0)      # summer holidays: fewer guests
    for _ in range(max(1, round(rng.gauss(2.2 * busy * growth, 0.7)))):
        bill += 1
        customer = "C99" if rng.random() < 0.015 else rng.choice(customers)[0]    # C99 is not in the list
        hot = 3 if day.month in (4, 5) else 1
        for item in sorted({rng.choices([i[0] for i in ITEMS], [8, 5, hot, 5, 3, 2])[0] for _ in range(rng.randint(1, 3))}):
            sales.append([f"B{bill:04}", day.strftime("%d/%m/%Y"), item, customer, rng.choices([1, 2, 3, 4], [5, 4, 2, 1])[0]])
    day += timedelta(days=1)
sales.sort(key=lambda r: (r[0], r[2]))
for row in rng.sample(sales, 14):
    row[2] = " " + row[2]                                  # a space in front, as in real exports

OUT.mkdir(parents=True, exist_ok=True)
for name, head, rows in [("sales", "bill,date,item,customer,qty", sales), ("items", "item,category,price,cost", ITEMS),
                         ("customers", "customer,area", customers)]:
    text = "\n".join([head, *(",".join(map(str, r)) for r in rows)]) + "\n"
    (OUT / f"{name}.csv").write_text(text, encoding="utf-8", newline="\n")
    print(name, len(rows), "rows")
