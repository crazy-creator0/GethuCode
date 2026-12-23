# Polyglot Python — Patterns That Span Every Language (Backend Edition)

> Python is one language in a spectrum. The patterns here look nearly identical in Java, JavaScript, Go, and Rust — learn them once in Python, apply them everywhere. This edition goes from basics to advanced backend patterns, with plain-English explanations at every step.

---

## How to use this guide

Each chapter has three parts:
1. **The idea** — a plain-English explanation, no jargon assumed.
2. **Python code** — a working example you can run.
3. **Cross-language table** — the same idea's spelling in other languages, so you can transfer the skill.

Chapters are ordered by difficulty: 1–4 are beginner, 5–8 are intermediate, 9–13 are advanced/backend-focused.

---

## Chapter 1 — The Polyglot Mindset (Beginner)

**The idea:** Every modern language shares a core of universal patterns: conditionals, loops, collections, functions, error handling, and eventually concurrency. What changes across languages is *syntax* — the spelling — not the underlying *structure*. Once you can recognize "this is a loop" or "this is error handling" in any language, picking up new syntax is fast.

**Why this matters for backend work:** Backend engineers constantly move between languages — Python for scripting and APIs, Go or Java for services, JavaScript/TypeScript for the same API on another team, SQL for the database. Thinking in patterns instead of syntax lets you context-switch without relearning programming from scratch.

---

## Chapter 2 — FizzBuzz: The Universal Entry Point (Beginner)

**The idea:** FizzBuzz just prints numbers 1 to N, but replaces multiples of 3 with "Fizz", multiples of 5 with "Buzz", and multiples of both with "FizzBuzz". It's a warm-up that touches loops, conditionals, and modulo arithmetic — the smallest possible slice of "real" programming.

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

After solving it in Python, compare your loop with one other language from the table.
**Status: 🔲 Not started**

---

## Chapter 3 — Map, Filter, Reduce: Functional Triad (Beginner)

**The idea:** Instead of writing a loop and manually building up a result, you describe *what transformation you want* and let the language do the looping. This style is called "functional" and it shows up everywhere in backend data processing (turning DB rows into JSON, filtering active users, summing totals).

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

Python idiom note: in real Python code, **list comprehensions** are usually preferred over `map`/`filter` because they read more naturally:

```python
# uses from above: nums
doubled = [x * 2 for x in nums]
evens = [x for x in nums if x % 2 == 0]
```

| Language | Map | Filter | Reduce |
|----------|-----|--------|--------|
| Python | `map(f, items)` / `[f(x) for x in items]` | `filter(p, items)` / `[x for x in items if p(x)]` | `sum()` / `functools.reduce()` |
| JS | `items.map(f)` | `items.filter(p)` | `items.reduce(f, init)` |
| Java | `stream.map(f)` | `stream.filter(p)` | `stream.reduce(i, f)` |
| Rust | `.map(\|x\| f(x))` | `.filter(\|x\| p(x))` | `.fold(init, \|a, x\| f(a, x))` |

**→ Challenge: Map Filter Reduce**

For extra practice, total the orders over $50 in a list of order dictionaries.
**Status: 🔲 Not started**

---

## Chapter 4 — Errors and Exceptions (Beginner)

**The idea:** Things go wrong — bad input, missing files, network failures. Every language gives you a way to say "try this, and if it fails, do that instead" rather than crashing outright. Learning to read a language's error-handling syntax is essential before you can write reliable backend code.

```python
def parse_age(raw: str) -> int:
    try:
        age = int(raw)
    except ValueError:
        raise ValueError(f"'{raw}' is not a valid age") from None
    if age < 0:
        raise ValueError("age cannot be negative")
    return age

try:
    parse_age("thirty")
except ValueError as e:
    print(f"Rejected input: {e}")
```

| Language | Try/Catch | Raise | Multiple errors |
|----------|-----------|-------|------------------|
| Python | `try / except` | `raise ValueError(...)` | `except (TypeError, ValueError):` |
| JS | `try / catch` | `throw new Error(...)` | check `err instanceof X` |
| Java | `try / catch` | `throw new IllegalArgumentException(...)` | multiple `catch` blocks |
| Go | no exceptions — `if err != nil` | `return errors.New(...)` | wrap with `errors.Is`/`errors.As` |
| Rust | no exceptions — `Result<T, E>` | `Err(MyError::Invalid)` | `match` on error variants |

**Backend note:** Go and Rust don't use exceptions at all — errors are just regular return values you're forced to check. This is a genuinely different *pattern*, not just different syntax, and it's worth internalizing early.

---

## Chapter 5 — Collections and Data Structures (Intermediate)

**The idea:** Backend code is mostly moving data between shapes: lists, key-value maps, sets, and nested structures (JSON). Python's built-ins map directly onto what every backend language offers.

```python
users = [
    {"id": 1, "name": "Ada", "active": True},
    {"id": 2, "name": "Grace", "active": False},
]

# Dict comprehension: build an index by id
by_id = {u["id"]: u for u in users}

# Set: unique values only
active_names = {u["name"] for u in users if u["active"]}

# Nested access with a safe default
email = users[0].get("email", "unknown")
```

| Concept | Python | JS | Java | Go |
|---------|--------|----|------|-----|
| Dynamic array | `list` | `Array` | `ArrayList<T>` | `[]T` (slice) |
| Key-value map | `dict` | `Object` / `Map` | `HashMap<K,V>` | `map[K]V` |
| Unique set | `set` | `Set` | `HashSet<T>` | `map[T]struct{}` |
| Immutable tuple | `tuple` | `Object.freeze([])` | records (Java 16+) | struct (value type) |

---

## Chapter 6 — Functions, Closures, and Higher-Order Code (Intermediate)

**The idea:** Functions aren't just named blocks of code — in every modern language they can be passed around as values, returned from other functions, and can "remember" variables from where they were defined (a closure). This is the backbone of decorators, middleware, and callbacks in backend frameworks.

```python
def make_rate_limiter(max_calls: int):
    calls = 0
    def limiter():
        nonlocal calls
        calls += 1
        if calls > max_calls:
            raise RuntimeError("rate limit exceeded")
        return calls
    return limiter

check = make_rate_limiter(3)
check()  # 1
check()  # 2
```

A **decorator** is Python's built-in syntax for wrapping a function with extra behavior — logging, timing, auth checks:

```python
import time
from functools import wraps

def timed(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = fn(*args, **kwargs)
        print(f"{fn.__name__} took {time.perf_counter() - start:.4f}s")
        return result
    return wrapper

@timed
def slow_query():
    time.sleep(0.1)
```

| Language | Closures | Function-as-value | Decorator/middleware equivalent |
|----------|----------|--------------------|----------------------------------|
| Python | `nonlocal` | first-class functions | `@decorator` |
| JS | lexical closures | first-class functions | higher-order functions / Express middleware |
| Java | effectively-final captured vars | lambdas / `Function<T,R>` | annotations + AOP, or wrapping objects |
| Go | closures via captured vars | func values | middleware `func(http.Handler) http.Handler` |

---

## Chapter 7 — Classes, Interfaces, and Composition (Intermediate)

**The idea:** Backend systems model real things — users, orders, connections. Classes bundle data with behavior. Python favors "duck typing" (if it has the right methods, it works) over strict interfaces, but the underlying design pattern — defining a contract multiple types can satisfy — exists everywhere.

```python
from abc import ABC, abstractmethod

class Storage(ABC):
    @abstractmethod
    def save(self, key: str, value: str) -> None: ...
    @abstractmethod
    def load(self, key: str) -> str: ...

class InMemoryStorage(Storage):
    def __init__(self):
        self._data: dict[str, str] = {}

    def save(self, key: str, value: str) -> None:
        self._data[key] = value

    def load(self, key: str) -> str:
        return self._data[key]
```

| Language | Interface/contract | Implementation | Notes |
|----------|--------------------|-----------------|-------|
| Python | `ABC` + `@abstractmethod`, or just duck typing | `class X(Storage):` | Interfaces are optional, not enforced by default |
| Java | `interface` | `class X implements Storage` | Enforced at compile time |
| Go | `interface` (implicit) | any type with matching methods | No `implements` keyword — satisfied automatically |
| Rust | `trait` | `impl Storage for X` | Enforced at compile time |
| TypeScript | `interface` | `class X implements Storage` | Structural typing, like Go |

---

## Chapter 8 — Modules, Packages, and Dependency Management (Intermediate)

**The idea:** No real backend is one file. You split code into modules, and pull in third-party libraries via a package manager. Knowing the *pattern* — manifest file + lockfile + virtual/isolated environment — helps you navigate any language's ecosystem fast.

```python local
# my_service/db.py
def get_connection(): ...

# my_service/api.py
from my_service.db import get_connection
```

```bash
# Typical Python backend project setup
python -m venv .venv
source .venv/bin/activate
pip install fastapi uvicorn sqlalchemy
pip freeze > requirements.txt
```

| Language | Manifest file | Lockfile | Isolation |
|----------|---------------|----------|-----------|
| Python | `pyproject.toml` / `requirements.txt` | `requirements.txt` (pinned) / `poetry.lock` | `venv` |
| JS/Node | `package.json` | `package-lock.json` | `node_modules` (local by default) |
| Java | `pom.xml` (Maven) | dependency tree resolved at build | per-project via Maven/Gradle |
| Go | `go.mod` | `go.sum` | Go modules cache (global, versioned) |
| Rust | `Cargo.toml` | `Cargo.lock` | `target/` build dir |

---

## Chapter 9 — Building an API: Routing and Request/Response (Advanced)

**The idea:** Almost every backend framework in every language follows the same shape: define a route (URL + method), receive a request object, return a response object. Once you've built one API in one framework, reading another framework's docs is mostly pattern-matching to this shape.

```python local
# FastAPI example
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()

class User(BaseModel):
    name: str
    email: str

users_db: dict[int, User] = {}

@app.post("/users/{user_id}")
def create_user(user_id: int, user: User):
    if user_id in users_db:
        raise HTTPException(status_code=409, detail="User already exists")
    users_db[user_id] = user
    return {"id": user_id, **user.model_dump()}

@app.get("/users/{user_id}")
def get_user(user_id: int):
    if user_id not in users_db:
        raise HTTPException(status_code=404, detail="Not found")
    return users_db[user_id]
```

| Language/Framework | Route definition | Request validation | Response |
|---------------------|-------------------|----------------------|----------|
| Python (FastAPI) | `@app.get("/path")` | Pydantic models | return dict/model, auto-JSON |
| JS (Express) | `app.get("/path", handler)` | manual or Zod/Joi | `res.json({...})` |
| Java (Spring) | `@GetMapping("/path")` | `@Valid` + DTO class | return object, auto-serialized |
| Go (net/http or Gin) | `router.GET("/path", handler)` | manual struct binding | `c.JSON(200, obj)` |
| Rust (Axum) | `.route("/path", get(handler))` | typed extractors | `Json(obj)` return |

---

## Chapter 10 — Async with Semaphore: Bounded Concurrency (Advanced)

**The idea:** Backend services often need to call many external things at once (APIs, databases) without overwhelming them. A semaphore is a counter that only lets N operations run concurrently — everything else waits its turn. This exact concurrency pattern appears, almost line-for-line, in every language with async support.

**Local example (Python 3.11+, aiohttp).** A limit of two means at most two requests in flight. Ten quick requests can still start in one second. A quota on starts per second requires a separate rate limiter. Keep one session open until the whole group finishes or cancels.

```python local
import asyncio
import aiohttp

async def fetch_all(urls: list[str], max_concurrent: int) -> list[tuple[str, int]]:
    if type(max_concurrent) is not int or max_concurrent < 1:
        raise ValueError("Use a positive concurrency limit")
    sem = asyncio.Semaphore(max_concurrent)
    timeout = aiohttp.ClientTimeout(total=10)
    async with aiohttp.ClientSession(timeout=timeout) as session:
        async def fetch_one(url):
            async with sem:
                async with session.get(url) as response:
                    return url, response.status

        async with asyncio.TaskGroup() as group:
            jobs = [group.create_task(fetch_one(url)) for url in urls]
        return [job.result() for job in jobs]
```

**Measure the difference.** Predict the peak and the number of starts in the first second. Increase the sleep to 0.3 and compare. Event loop timing varies by machine.

```python
import asyncio
from time import monotonic

async def measure():
    limit = asyncio.Semaphore(2)
    starts = []
    active = peak = 0
    async def job():
        nonlocal active, peak
        async with limit:
            starts.append(monotonic())
            active += 1
            peak = max(peak, active)
            try:
                await asyncio.sleep(0.01)
            finally:
                active -= 1
    await asyncio.gather(*(job() for _ in range(10)))
    assert peak <= 2 and active == 0
    print("peak", peak, "starts in first second", sum(t - starts[0] < 1 for t in starts))

await measure()
```

Practise offline with a simulated request that yields control using `await asyncio.sleep(0)`.

**→ Challenge: Async Fetch Pattern**

| Language | Semaphore | Await | Gather |
|----------|-----------|-------|--------|
| Python | `asyncio.Semaphore(n)` | `async with sem` | `asyncio.gather(*tasks)` |
| JS | `new Semaphore(n)` (library) | `await` | `Promise.all(tasks)` |
| Rust | `tokio::sync::Semaphore::new(n)` | `.acquire().await` | `futures::future::join_all(tasks)` |
| Kotlin | `Semaphore(n)` | `await` | `coroutineScope { async { } }` |
| Go | buffered channel used as a semaphore | goroutine + channel receive | `sync.WaitGroup` |

---

## Chapter 11 — Databases: Connections, Queries, and Transactions (Advanced)

**The idea:** Talking to a database is a pattern of its own: open a connection (or pool of connections), run a parameterized query (never string-concatenate user input — that's SQL injection), and wrap multi-step writes in a transaction so they succeed or fail together.

```python
import sqlite3
from contextlib import closing

def transfer_funds(db, source, target, cents):
    if any(type(x) is not int for x in (source, target, cents)) or cents <= 0 or source == target:
        raise ValueError("Invalid transfer")
    with db:
        debit = db.execute(
            "UPDATE accounts SET balance=balance-? WHERE id=? AND balance>=?",
            (cents, source, cents))
        if debit.rowcount != 1:
            raise ValueError("Source missing or funds insufficient")
        credit = db.execute(
            "UPDATE accounts SET balance=balance+? WHERE id=?", (cents, target))
        if credit.rowcount != 1:
            raise ValueError("Destination missing")

with closing(sqlite3.connect(":memory:")) as db:
    db.executescript("""
        CREATE TABLE accounts(id INTEGER PRIMARY KEY, balance INTEGER NOT NULL
            CHECK(typeof(balance)='integer' AND balance >= 0));
        INSERT INTO accounts VALUES (1,100),(2,20);
    """)
    for args in [(1,3,30), (1,2,101), (3,2,1), (1,1,1), (1,2,0),
                 (1,2,-1), (1,2,1.5), (1,2,True), (1,2,30)]:
        success = args == (1,2,30)
        try:
            transfer_funds(db, *args)
        except ValueError:
            assert not success
        else:
            assert success
        balances = [r[0] for r in db.execute("SELECT balance FROM accounts ORDER BY id")]
        assert balances == ([70, 50] if success else [100, 20])
        assert sum(balances) == 120
        print(args, balances)
```

An UPDATE can succeed while changing zero rows. Both writes must affect exactly one account. Raising inside the connection context rolls back the debit if the destination is absent. Use integer minor units and a fresh connection with default transaction handling for this exercise. The connection context commits or rolls back the transaction. The outer closing context releases the connection.

Notice the `?` placeholders — parameterized queries are how you avoid SQL injection in every language.

| Language | Connection pool | Parameterized query | Transaction |
|----------|------------------|------------------------|-------------|
| Python | SQLAlchemy `engine`, `asyncpg.Pool` | `?` or `%s` placeholders | `conn.begin()` / `try/except` + commit/rollback |
| JS (Node) | `pg.Pool` | `$1, $2` (Postgres) | `BEGIN` / `COMMIT` / `ROLLBACK` |
| Java | HikariCP + JDBC | `PreparedStatement` with `?` | `conn.setAutoCommit(false)` |
| Go | `database/sql` pool | `?` or `$1` placeholders | `tx, _ := db.Begin()` |
| Rust | `sqlx::Pool` | compile-time checked `$1` queries | `tx = pool.begin().await?` |

---

## Chapter 12 — Testing Backend Code (Advanced)

**The idea:** Tests are executable proof that your code does what you think it does. Every language has a similar three-part structure: arrange (set up data), act (call the function), assert (check the result). Mocking lets you test code that depends on a database or network without needing the real thing.

```python
import pytest
from unittest.mock import MagicMock

def send_welcome_email(user_id: int, mailer) -> bool:
    user = {"id": user_id, "email": "a@example.com"}
    mailer.send(user["email"], "Welcome!")
    return True

def test_send_welcome_email_calls_mailer():
    mock_mailer = MagicMock()
    result = send_welcome_email(1, mock_mailer)
    mock_mailer.send.assert_called_once_with("a@example.com", "Welcome!")
    assert result is True
```

| Language | Test framework | Assertion | Mocking |
|----------|-----------------|-----------|----------|
| Python | `pytest` / `unittest` | `assert x == y` | `unittest.mock.MagicMock` |
| JS | Jest / Vitest | `expect(x).toBe(y)` | `jest.fn()` |
| Java | JUnit | `assertEquals(y, x)` | Mockito `mock(Class.class)` |
| Go | `testing` package | `if x != y { t.Fail() }` | hand-rolled interfaces or `gomock` |
| Rust | built-in `#[test]` | `assert_eq!(x, y)` | trait objects + test doubles |

---

## Chapter 13 — Deployment Shape: Config, Logging, and Health Checks (Advanced)

**The idea:** A backend service isn't done when it runs locally — it needs to read config from the environment (never hardcode secrets), log in a structured way ops teams can search, and expose a health check endpoint so orchestrators (Docker, Kubernetes) know it's alive. This "operational skeleton" looks the same everywhere.

```python local
import os
import logging
import json

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("my_service")

DATABASE_URL = os.environ["DATABASE_URL"]
PORT = int(os.environ.get("PORT", 8000))

def log_event(event: str, **fields):
    logger.info(json.dumps({"event": event, **fields}))

# FastAPI example
@app.get("/health")
def health():
    return {"status": "ok"}
```

| Language | Env config | Structured logging | Health endpoint |
|----------|------------|----------------------|-------------------|
| Python | `os.environ` | `logging` + JSON formatter, or `structlog` | `/health` route returning 200 |
| JS (Node) | `process.env` | `pino` / `winston` | Express route returning 200 |
| Java | `System.getenv()` / Spring `@Value` | SLF4J + Logback (JSON encoder) | Spring Actuator `/actuator/health` |
| Go | `os.Getenv` | `slog` (structured logging, stdlib) | manual `/healthz` handler |
| Rust | `std::env::var` | `tracing` crate | Axum/Actix `/health` route |

---

## Chapter 14 — The Polyglot Reflex (Wrap-up)

When you encounter a problem in a new language, ask, in order:

1. **Control flow** — where are if/for/while/match?
2. **Collections** — what's the list/array/vector/map API?
3. **Errors** — exceptions, or explicit return values (Go/Rust style)?
4. **Functions** — are they first-class? Is there a closure/decorator equivalent?
5. **Async** — what's the promise/future/semaphore/channel primitive?
6. **I/O boundary** — how does this language talk to a database, an API, the filesystem?

The logic is the same — only the spelling, and occasionally the philosophy (exceptions vs. explicit errors), changes.

---

## Suggested learning path

| Stage | Chapters | Goal |
|-------|----------|------|
| Beginner | 1–4 | Comfortable reading/writing basic Python; recognize the same shapes elsewhere |
| Intermediate | 5–8 | Can structure a small multi-file Python project with classes and dependencies |
| Advanced | 9–13 | Can build, test, and deploy a small real backend service in Python — and describe how it'd differ in another language |

### Independent assessment — Service Response Adapter

Translate two response contracts while preserving order and distinguishing empty values from failures. Work from the brief without hints. Pass every case, including edge cases, to earn assessment credit. This project is optional for course progression.

**→ Challenge: Service Response Adapter**
