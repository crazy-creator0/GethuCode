# Polyglot Python — Patterns That Span Every Language

> Python is one language in a spectrum. The patterns here look nearly identical in Java, JavaScript, Go, and Rust — learn them once in Python, apply them everywhere.

---

## Chapter 1 — The Polyglot Mindset

Every modern language shares a core of universal patterns: conditionals, loops, collections, functions, async. What changes is syntax, not structure. This tutorial shows each pattern in Python with side-by-side comparisons so you can read and write any language.

---

## Chapter 2 — FizzBuzz: The Universal Entry Point

FizzBuzz exists in every language — same logic, different syntax:

```python
def fizzbuzz(n: int) -> list[str]:
    result = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            result.append("FizzBuzz")
        elif i % 3 == 0:
            result.append("Fizz")
        elif i % 5 == 0:
            result.append("Buzz")
        else:
            result.append(str(i))
    return result
```

| Language | Loop | Conditional | Build |
|----------|------|-------------|-------|
| Python | `for i in range(1, n+1)` | `if/elif/else` | `list.append()` |
| JavaScript | `for (let i=1; i<=n; i++)` | `if/else if/else` | `array.push()` |
| Java | `for (int i=1; i<=n; i++)` | `if/else if/else` | `ArrayList.add()` |
| Go | `for i:=1; i<=n; i++` | `if/else if/else` | `append()` |
| Rust | `for i in 1..=n` | `if/else if/else` | `vec.push()` |

**→ Challenge: Polyglot FizzBuzz**

---

## Chapter 3 — Map, Filter, Reduce: Functional Triad

These three functions replace manual loops across every modern language:

```python
from functools import reduce

nums = [1, 2, 3, 4]

# Map — transform each element
list(map(lambda x: x * 2, nums))        # [2, 4, 6, 8]

# Filter — keep elements matching a predicate
list(filter(lambda x: x % 2 == 0, nums)) # [2, 4]

# Reduce — combine elements into one value
sum(map(lambda x: x * x, nums))          # 30
```

| Language | Map | Filter | Reduce |
|----------|-----|--------|--------|
| Python | `map(f, items)` | `filter(p, items)` | `sum()` / `functools.reduce()` |
| JS | `items.map(f)` | `items.filter(p)` | `items.reduce(f, init)` |
| Java | `stream.map(f)` | `stream.filter(p)` | `stream.reduce(i, f)` |
| Rust | `.map(\|x\| f(x))` | `.filter(\|x\| p(x))` | `.fold(init, \|a, x\| f(a, x))` |

**→ Challenge: Map Filter Reduce**

---

## Chapter 4 — Async with Semaphore: Rate-Limited Concurrency

Async concurrency with a concurrency limiter is identical in structure across Python, JS, Rust, and Kotlin:

```python
import asyncio

async def fetch_all(urls: list[str], max_concurrent: int) -> list[tuple[str, int]]:
    sem = asyncio.Semaphore(max_concurrent)

    async def fetch_one(url):
        async with sem:
            async with aiohttp.ClientSession() as session:
                async with session.get(url) as resp:
                    return (url, resp.status)

    tasks = [fetch_one(url) for url in urls]
    return await asyncio.gather(*tasks)
```

| Language | Semaphore | Await | Gather |
|----------|-----------|-------|--------|
| Python | `asyncio.Semaphore(n)` | `async with sem` | `asyncio.gather(*tasks)` |
| JS | `new Semaphore(n)` | `await` | `Promise.all(tasks)` |
| Rust | `tokio::Semaphore::new(n)` | `.acquire().await` | `futures::future::join_all(tasks)` |
| Kotlin | `Semaphore(n)` | `await` | `coroutineScope { async { } }` |

**→ Challenge: Async Fetch Pattern**

---

## Chapter 5 — The Polyglot Reflex

When you encounter a problem in a new language:
1. Find the **control flow** keywords (if/for/while/match)
2. Find the **collection** API (list/array/vector methods)
3. Find the **async** primitives (promise/future/semaphore)

The logic is the same — only the spelling changes.
