# Python Web and APIs

## Before Chapter 13 — FastAPI recap

Review Chapter 12 before continuing. You should be able to register a route, validate a request body with Pydantic and test a response with TestClient. If you need a refresher, revisit API Basics and Canvas API in Python Core.

**How to practise** — Exercise cards open graded tasks. Local practice uses your own environment and does not affect your score. Work in a virtual environment with Python 3.11 or newer. Use fictional data and local test services. When a lab uses a database, worker or external service, start with a test double and run the integration step only in a disposable environment.

Chapter 13 explains when to use `async def` and how to avoid blocking other requests.

## Chapter 13 — Async Programming

**Backend workshop** — Follow the event loop, then try two scheduled tasks in your editor. [Visual guides](./backend/index.html#flow)

Concepts in this chapter: `asyncio`, `async`/`await`, `async for`, `async with`, `asyncio.gather`, `TaskGroup`, `timeout`, `to_thread`, `Semaphore`

### Lab 13.1 — async/await Basics

Async functions run concurrently, not in parallel:

```python
import asyncio

async def fetch_data(url):
    await asyncio.sleep(1)  # simulate IO
    return f"data from {url}"

async def main():
    result = await fetch_data("https://example.com")
    print(result)

asyncio.run(main())
```

**Mini-Lab:** Write 3 async functions that each sleep a different amount and return a message. Run them sequentially vs concurrently to see the time difference.

**→ Challenge: Async Basics**

### Lab 13.2 — Concurrency: gather & TaskGroup

Run multiple tasks concurrently:

```python
async def main():
    results = await asyncio.gather(
        fetch_data("url1"),
        fetch_data("url2"),
        fetch_data("url3"),
    )

    # TaskGroup (3.11+):
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(fetch_data("url1"))
        t2 = tg.create_task(fetch_data("url2"))
```

**Mini-Lab:** Use `asyncio.gather` to render 5 canvases concurrently, each with a simulated delay.

**Local practice — Concurrent Renderer**

Simulate five render jobs with different delays. Record the order in which they finish. Check that the results from gather still follow the original word order even if the last job finishes first.

### Lab 13.3 — Advanced Patterns

Semaphore for rate limiting, to_thread for CPU-bound work:

```python
sem = asyncio.Semaphore(3)

async def limited_fetch(url):
    async with sem:
        return await fetch_data(url)

def cpu_intensive(data):
    return sum(data)

async def main():
    result = await asyncio.to_thread(cpu_intensive, range(1000000))
```

**Mini-Lab:** Write a function that processes 10 items with a Semaphore(2) to limit concurrency, timing each batch.

**Local practice — Semaphore Limiter**

Increment an active counter inside the semaphore and decrement it in a finally block. With ten tasks and two permits, the peak should reach two and the final count should be zero. Repeat with one permit.

### Lab 13.3B — Threads and Processes

`asyncio` runs many waiting tasks on **one** thread. Python has two more ways to do several things at once.

| Tool | Runs | Best for | Watch out |
|---|---|---|---|
| `asyncio` | many tasks, one thread | thousands of network waits | every library must be async |
| `threading` / `ThreadPoolExecutor` | several threads, one process | waiting on files, sockets, old blocking libraries | shared data needs a `Lock` |
| `multiprocessing` / `ProcessPoolExecutor` | several processes, several CPU cores | heavy maths, image work | data is copied between processes |

**Why threads do not speed up maths.** Standard CPython has the **GIL**: only one thread runs Python code at a time. Threads still help while waiting, because a waiting thread lets the others run. For CPU-heavy work, use processes. (Python 3.13+ has an optional build without the GIL.)

The browser runs Python on a single thread, so these examples are for your PC.

```python local
import time
from concurrent.futures import ThreadPoolExecutor

def fetch(shop):
    time.sleep(1)          # pretend network wait
    return f"{shop}: menu ready"

start = time.perf_counter()
with ThreadPoolExecutor(max_workers=3) as pool:
    for line in pool.map(fetch, ["Kavi", "Ravi", "Meena"]):
        print(line)
print(round(time.perf_counter() - start, 1), "seconds")   # about 1, not 3
```

**A race and its fix.** Two threads doing `count += 1` can lose updates, because read, add and store are separate steps. A `Lock` lets one thread at a time through.

```python local
import threading

count = 0
lock = threading.Lock()

def sell(n):
    global count
    for _ in range(n):
        with lock:
            count += 1

threads = [threading.Thread(target=sell, args=(100_000,)) for _ in range(4)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(count)    # always 400000 with the lock
```

**Processes for CPU work.** Each process has its own Python and its own GIL. The `if __name__ == "__main__":` guard is required on Windows.

```python local
from concurrent.futures import ProcessPoolExecutor

def slow_square(n):
    return sum(i * i for i in range(n))

if __name__ == "__main__":
    with ProcessPoolExecutor() as pool:
        print(list(pool.map(slow_square, [2_000_000] * 4)))
```

In an async app, call blocking code with `await asyncio.to_thread(func, arg)` so the event loop keeps serving other requests.

| Real code | Choice |
|---|---|
| Download 50 images | threads or `asyncio` |
| Resize 50 images | processes |
| FastAPI route that must call a blocking library | `asyncio.to_thread` |
| Background job queue across servers | Celery or RQ (Chapter 17) |

> [!mistake]
> - Expecting threads to make number crunching faster. Measure first.
> - Sharing a list or counter between threads without a lock.
> - Forgetting `join()`, so the program prints before threads finish.
> - Starting processes without the `__main__` guard on Windows creates processes again and again.

> [!ivlothaan]
> Waiting work: threads or asyncio. Heavy maths: processes. Shared data: lock it.

> [!try]
> On your PC, remove the `with lock:` line, run the race example a few times and record the counts. Then put it back.

---

### Animlab: Async Canvas Renderer

Render multiple canvases concurrently using asyncio. TaskGroup manages task lifetimes; Semaphore limits simultaneous work (not requests per second). The browser challenge uses cooperative async work. In local Python, `asyncio.to_thread` can offload blocking I/O; it does not generally speed up CPU-bound Python code.

```python
import asyncio

async def render_one(word, sem):
    async with sem:
        await asyncio.sleep(0)
        return {"word": word, "canvas": f"[{word.upper()}]"}

async def render_gallery(words: list[str], max_concurrent: int = 3) -> list[dict]:
    if max_concurrent < 1:
        raise ValueError("max_concurrent must be positive")
    sem = asyncio.Semaphore(max_concurrent)
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(render_one(word, sem)) for word in words]
    return [task.result() for task in tasks]
```

**→ Challenge: Async Canvas Renderer**

Try repeated words and an empty list. Compare limits of 1 and 3. The results should stay in input order even when several tasks run together. A limit of 0 should raise `ValueError`.

### Lab 13.4 — Workshop: What can run while we wait?

> [!tip]
> This workshop was written for files on your PC. On this page you can still press Run: each block runs with the blocks above it already loaded, so imports of your own files are shown as comments. Blocks marked "Run on your PC" need Python installed locally.

**Goal** — Decide which operations can overlap, keep the event loop responsive, and prove that a cancelled or competing task leaves shared state consistent. You will build a small asynchronous program without external services.

Review [exception handling](python-08-error-handling-logging.md) and [testing](python-11-testing.md). Use a new folder. Run each file with `python filename.py` or `py -3.12 filename.py` on Windows.

#### 1. Draw the dependencies before writing code

Kavi's order screen waits for a menu and a delivery estimate. The menu takes about 300 ms. The estimate needs only the customer's postcode and takes 200 ms. Displaying a final quote requires both.

Think of one cook who starts the rice, then makes tea while the rice steams. The cook can switch jobs during a wait. If the cook spends all their time chopping, the next job must wait.

```text
Time in ms          0        100      200      300      400      500
Sequential menu     [--------------------------]
           estimate                            [-----------------]
           quote                                                 ↑
Concurrent menu     [--------------------------]
           estimate [-----------------]
           quote                               ↑
```

**Predict** — What if the estimate also needs the total weight returned by the menu service? Redraw the arrows. Which part of the 200 ms saving is still possible?

Concurrency means tasks can make progress during overlapping periods. Parallelism means work actually runs at the same instant, for example on separate CPU cores. One event-loop thread can coordinate many waiting tasks while executing only one piece of Python code at a time.

#### 2. Measure sequential and concurrent waits

Save as **timing.py**. The sleeps stand in for services waiting for a response. No network is involved.

```python
import asyncio
from time import perf_counter

async def fetch(label, delay):
    print("start", label)
    await asyncio.sleep(delay)
    print("finish", label)
    return label

async def main():
    start = perf_counter()
    menu = await fetch("menu", 0.30)
    estimate = await fetch("estimate", 0.20)
    print("sequential", menu, estimate, round(perf_counter() - start, 3))

    start = perf_counter()
    results = await asyncio.gather(fetch("menu", 0.30), fetch("estimate", 0.20))
    print("concurrent", results, round(perf_counter() - start, 3))

asyncio.run(main())
```

Write down the predicted start order, finish order and result order separately. Run it twice. Expect roughly 0.50 seconds followed by 0.30 seconds on an idle machine. Scheduling overhead varies. The estimate normally finishes first in the concurrent version. The result list follows the argument order.

- Calling an **async def** function creates a coroutine object. Its body has not yet run.
- **await** waits for a result. When the operation needs to suspend, the event loop can run another ready task. An already available result may require no suspension.
- **create_task** schedules a coroutine. Keep its task object so you can await its result or cancel it.
- **asyncio.run** owns the loop for this script. Inside a running async handler, await the work directly.

**JavaScript connection** — Both environments can resume work after an asynchronous wait. Calling a JavaScript async function starts its body immediately through the first suspension. Calling a Python async function produces a coroutine that still needs to be awaited or scheduled.

#### 3. Diagnose a frozen event loop

Save as **heartbeat.py**. One task reports progress. The other represents a legacy function that blocks its calling thread.

```python
import asyncio
import time

async def heartbeat(events):
    events.append("ready")
    await asyncio.sleep(0.02)
    events.append("tick")

async def observe(offload):
    events = []
    beat = asyncio.create_task(heartbeat(events))
    await asyncio.sleep(0)
    if offload:
        await asyncio.to_thread(time.sleep, 0.12)
    else:
        time.sleep(0.12)
    events.append("work finished")
    await beat
    return events

async def main():
    print("blocking", await observe(False))
    print("offloaded", await observe(True))

asyncio.run(main())
```

The zero-second sleep gives the heartbeat a chance to start. During the blocking call the loop cannot resume the heartbeat. With the worker thread, the tick normally appears before work finishes. Use this trace for observation. A busy machine can change timings.

| Operation | Effect on the event-loop thread | Choice |
| --- | --- | --- |
| await asyncio.sleep(1) | Suspends the current task | Use for a cooperative delay |
| time.sleep(1) | Stops the thread | Keep it off the loop |
| Ordinary blocking file read | May stall other tasks | Consider asyncio.to_thread for blocking I/O |
| Long pure Python computation | Occupies the thread | Measure first, then consider a process pool |
| Awaiting an async network client | Other tasks can run while I/O waits | Set a deadline and limit concurrent requests |

Moving blocking I/O to a thread keeps the loop responsive. Cancelling the waiting task does not forcibly stop a function already running in that thread. Plan for work that may finish after the caller leaves.

#### 4. Decide what happens when one task fails

Suppose the order screen cannot give a quote without both results. Should the other lookup continue if one fails?

| Tool | When a child raises a normal exception |
| --- | --- |
| asyncio.gather with default settings | Propagates the first exception. Other submitted tasks can continue. |
| asyncio.gather with return_exceptions=True | Collects failures alongside results. The caller must examine each one. |
| asyncio.TaskGroup | Cancels unfinished siblings, waits for cleanup and reports failures together in an exception group. |

Save as **counter.py**. Later sections append to this file. Each lookup is a function you can replace with a controlled test double.

```python
import asyncio

async def quote(get_menu, get_estimate):
    async with asyncio.TaskGroup() as group:
        menu = group.create_task(get_menu())
        estimate = group.create_task(get_estimate())
    return menu.result() + estimate.result()

async def within(seconds, operation):
    async with asyncio.timeout(seconds):
        return await operation()

async def limited_map(values, operation, limit):
    if type(limit) is not int or limit < 1:
        raise ValueError("Use a positive worker limit")
    slots = asyncio.Semaphore(limit)

    async def one(value):
        async with slots:
            return await operation(value)

    async with asyncio.TaskGroup() as group:
        tasks = [group.create_task(one(value)) for value in values]
    return [task.result() for task in tasks]
```

The group waits at the end of the async with block. Reading results after that point is safe on successful exit. To handle grouped service failures selectively, use `except* OSError` around the call and let unrelated errors propagate.

A semaphore limits entries to the protected block. For a limit of two and five requests, at most two operations are inside it at once. This example still creates five tasks. For a very large input stream, use a bounded queue and a fixed number of workers to limit memory too.

**Deadlines and cleanup**

Save as **deadline.py**. Predict the order of the last two print statements.

```python
import asyncio
# On your PC this file starts with: from counter import within

async def wait_for_supplier():
    print("started")
    try:
        await asyncio.Event().wait()
    finally:
        print("released")

async def main():
    try:
        await within(0.05, wait_for_supplier)
    except TimeoutError:
        print("estimate unavailable")

asyncio.run(main())
```

The event is never set. At the deadline the timeout context requests cancellation. The suspended operation runs its finally block. The context converts its cancellation into TimeoutError, which the caller catches outside the context. Expect “released” before “estimate unavailable”.

**Reason about failure.** Cancellation is cooperative. If you catch CancelledError to perform cleanup, normally re-raise it. A timeout cannot guarantee that a remote write was undone. Before retrying an order, first determine whether the original operation committed.

#### 5. Reproduce a race without guessing a delay

Two customers request the last lunch. Each reads stock before either changes it. A test must force that sequence to happen reliably. Append this block to **counter.py**.

```python
class Stock:
    def __init__(self):
        self.left = 1
        self.lock = asyncio.Lock()

    async def unsafe(self, both_ready):
        available = self.left
        await both_ready.wait()
        if available == 0:
            return False
        self.left = available - 1
        return True

    async def reserve(self):
        async with self.lock:
            if self.left == 0:
                return False
            self.left -= 1
            return True
```

Save as **race.py** and run it. The barrier opens when both tasks have arrived.

```python
import asyncio
# On your PC this file starts with: from counter import Stock

async def main():
    stock = Stock()
    gate = asyncio.Barrier(2)
    answers = await asyncio.gather(stock.unsafe(gate), stock.unsafe(gate))
    print("unsafe", answers, stock.left)

    stock = Stock()
    answers = await asyncio.gather(stock.reserve(), stock.reserve())
    print("protected", answers, stock.left)

asyncio.run(main())
```

| Step | Customer A | Customer B | Shared stock |
| --- | --- | --- | ---: |
| Read | Sees 1 | Sees 1 | 1 |
| Both reach barrier | Holds a local 1 | Holds a local 1 | 1 |
| First task finishes | One task approves | Other still holds 1 | 0 |
| Second task finishes | Both approved | Both approved | 0 |

The final count looks correct in both versions. Only the number of approvals exposes the bug. Test the stronger rule **approved units + remaining stock = starting stock**.

The protected method checks and subtracts together. In this short example there is no suspension between those two operations, so they already run together on one event-loop thread. The lock makes the shared boundary explicit for cooperating callers. Never put the two-party barrier inside this lock. The first task would hold the lock while waiting for a second task that cannot enter.

An asyncio lock coordinates tasks sharing that lock on one loop. Separate server processes need a shared storage rule, such as the [conditional database update in Chapter 16](python-16-fullstack-bridge.md).

#### 6. Test the sequence, not the stopwatch

Save as **test_counter.py**. Run `python -m unittest -v test_counter`. Each test gets its own event loop. Events and barriers control progress. The two-second limits on coordination are safety guards so a broken program cannot wait forever in those examples.

```python
import asyncio
import unittest
# On your PC this file starts with: from counter import Stock, limited_map, quote, within

class CounterTests(unittest.IsolatedAsyncioTestCase):
    async def test_lookups_overlap(self):
        gate = asyncio.Barrier(2)

        async def lookup(value):
            await gate.wait()
            return value

        async with asyncio.timeout(2):
            result = await quote(lambda: lookup(1500), lambda: lookup(200))
        self.assertEqual(result, 1700)

    async def test_sibling_cleanup(self):
        started = asyncio.Event()
        released = asyncio.Event()

        async def slow():
            started.set()
            try:
                await asyncio.Event().wait()
            finally:
                released.set()

        async def broken():
            await started.wait()
            raise OSError("offline")

        async with asyncio.timeout(2):
            with self.assertRaises(ExceptionGroup) as caught:
                await quote(slow, broken)
        self.assertEqual(len(caught.exception.exceptions), 1)
        self.assertIsInstance(caught.exception.exceptions[0], OSError)
        self.assertTrue(released.is_set())

    async def test_timeout_cleans_up(self):
        events = []

        async def wait():
            try:
                await asyncio.Event().wait()
            finally:
                events.append("released")

        with self.assertRaises(TimeoutError):
            await within(0, wait)
        self.assertEqual(events, ["released"])

    async def test_external_cancellation_propagates(self):
        ready = asyncio.Event()

        async def wait():
            ready.set()
            await asyncio.Event().wait()

        async with asyncio.timeout(2):
            task = asyncio.create_task(within(60, wait))
            await ready.wait()
            task.cancel()
            with self.assertRaises(asyncio.CancelledError):
                await task

    async def test_limit_and_result_order(self):
        active = peak = 0

        async def double(value):
            nonlocal active, peak
            active += 1
            peak = max(peak, active)
            try:
                await asyncio.sleep(0)
                return value * 2
            finally:
                active -= 1

        result = await limited_map([3, 1, 4, 2], double, 2)
        self.assertEqual(result, [6, 2, 8, 4])
        self.assertEqual((active, peak), (0, 2))

    async def test_invalid_limit(self):
        for limit in (0, -1, True):
            with self.assertRaises(ValueError):
                await limited_map([], asyncio.sleep, limit)

    async def test_race_is_reproducible(self):
        stock = Stock()
        gate = asyncio.Barrier(2)
        async with asyncio.timeout(2):
            answers = await asyncio.gather(stock.unsafe(gate), stock.unsafe(gate))
        self.assertEqual((sum(answers), stock.left), (2, 0))

    async def test_only_one_reservation(self):
        stock = Stock()
        answers = await asyncio.gather(*(stock.reserve() for _ in range(20)))
        self.assertEqual(sum(answers), 1)
        self.assertEqual(stock.left, 0)
```

Expect eight passes. The seventh test deliberately documents the unsafe behavior. Keep it separate from the eighth test, which enforces correct behavior. The overlap test would time out if the lookups ran one after another. A timeout of zero in the cleanup test schedules cancellation at the next opportunity for the loop to run.

**Four independent drills**

1. **Predict.** Replace the two concurrent calls in timing.py with a task started early and a second coroutine awaited directly. Draw when the first task can begin. Verify the sequence.
2. **Debug.** Change the semaphore to use a limit of one regardless of the argument. Explain why the output values can be correct while the peak activity test fails. Restore it.
3. **Recover.** Build a dashboard where an unavailable delivery estimate leaves the menu visible. Keep an estimate of zero distinct from an unavailable estimate. Decide how callers learn about a failed menu lookup.
4. **Cancel.** Start three tasks waiting for an event. Cancel one, release the others and prove that all three cleanup blocks ran. Assert the exact number of successful results.

#### 7. Blank-editor assessment · A school results dashboard

A teacher needs attendance, assignment marks and a classroom notice. Attendance and marks can load independently. The final report needs both. A missing notice should never hide the report.

Close the examples. Draw the dependency graph and define what a partial result looks like. Use simulated services with events instead of real student records or network calls.

- Demonstrate independent work overlapping. Prove the report waits for both required inputs.
- Let the notice time out without losing the report. Explain why an empty notice and a timed-out notice are different.
- Limit simultaneous student lookups to three. Preserve the original roster order even when lookups finish out of order.
- Cancel the whole report when the teacher leaves. Verify every started operation releases its resources and no unfinished background work remains.
- Change the rule so marks require a class ID from attendance. Redraw the graph and adapt the tests before changing the implementation.

**Pass when** you can demonstrate success, partial failure and cancellation without relying on a lucky sleep duration. Explain one place where sequential execution is required.

**Recall tomorrow** — When can an await let another task run? What is the difference between scheduling a task and waiting for it? Why can two successful reservations be a bug when stock never became negative?

**References**

- [Python 3.12 coroutines, tasks, cancellation and timeouts](https://docs.python.org/3.12/library/asyncio-task.html)
- [Python synchronization primitives](https://docs.python.org/3.12/library/asyncio-sync.html) and [asynchronous unit tests](https://docs.python.org/3.12/library/unittest.html#unittest.IsolatedAsyncioTestCase)

#### Go deeper: Practice ladder

Five problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Yielding Counter**

**→ Challenge: Receipt Jobs**

**→ Challenge: Partial Feed**

**→ Challenge: Deadline Board**

**→ Challenge: Cancelled Previews**

---

**→ Challenge: Chapter 13 Knowledge Check — Concurrency & Asyncio**

## Chapter 13B — WebSockets & Real-Time

**Backend workshop** — Practise heartbeat and reconnect logic, then build a WebSocket server. [Live connections](./backend/index.html#13b) · [Live classroom board](./backend/index.html#socket)

Concepts in this chapter: `websockets`, async message handling, broadcast pattern, connection lifecycle

### Lab 13B.1 — WebSocket Server

The `websockets` library provides async WebSocket server/client:

```python local
import asyncio
import websockets

async def handler(websocket):
    async for message in websocket:
        response = f"Echo: {message}"
        await websocket.send(response)

async def main():
    async with websockets.serve(handler, "localhost", 8765):
        await asyncio.Future()  # run forever

asyncio.run(main())
```

**Mini-Lab:** Create a WebSocket echo server. Connect with `websockets.connect("ws://localhost:8765")`, send a message, verify the echo response.

### Lab 13B.2 — Broadcast Pattern

Real-time apps need to broadcast messages to all connected clients:

```python
connected = set()

async def handler(websocket):
    connected.add(websocket)
    try:
        async for message in websocket:
            # Broadcast to all other clients
            websockets.broadcast(connected - {websocket}, message)
    finally:
        connected.remove(websocket)

async def main():
    async with websockets.serve(handler, "localhost", 8765):
        await asyncio.Future()
```

The `websockets.broadcast()` efficiently sends the same message to multiple clients without serializing it separately for each.

**Mini-Lab:** Build a chat room where every connected client receives messages from all other clients.

**Local practice — Real-Time Chat**

Start a local WebSocket server and connect two test clients. Send one message from A and verify B receives it once. Disconnect B, send again and confirm the server removes B from the active set.

### Lab 13B.3 — gRPC: High-Performance RPC

gRPC uses Protocol Buffers for typed, fast, cross-language service calls — ideal for microservice-to-microservice communication:

```protobuf
// canvas.proto
syntax = "proto3";

service CanvasService {
  rpc CreateCanvas (CreateRequest) returns (CanvasResponse);
  rpc GetCanvas (GetRequest) returns (CanvasResponse);
  rpc ListCanvases (ListRequest) returns (stream CanvasResponse);
}

message CreateRequest {
  string title = 1;
  string content = 2;
  repeated string tags = 3;
}

message CanvasResponse {
  int32 id = 1;
  string title = 2;
  string content = 3;
  repeated string tags = 4;
}

message GetRequest {
  int32 id = 1;
}

message ListRequest {
  string tag = 1;
}
```

Generate Python code from the proto file:

```bash
pip install grpcio grpcio-tools
python -m grpc_tools.protoc -I. --python_out=. --grpc_python_out=. canvas.proto
```

Server implementation:

```python local
import grpc
from concurrent import futures
import canvas_pb2
import canvas_pb2_grpc

class CanvasServicer(canvas_pb2_grpc.CanvasServiceServicer):
    def CreateCanvas(self, request, context):
        canvas = db_create(request.title, request.content, list(request.tags))
        return canvas_pb2.CanvasResponse(
            id=canvas.id, title=canvas.title,
            content=canvas.content, tags=canvas.tags
        )

    def ListCanvases(self, request, context):
        canvases = db_list(tag=request.tag if request.tag else None)
        for c in canvases:
            yield canvas_pb2.CanvasResponse(
                id=c.id, title=c.title, content=c.content, tags=c.tags
            )

server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
canvas_pb2_grpc.add_CanvasServiceServicer_to_server(CanvasServicer(), server)
server.add_insecure_port("[::]:50051")
server.start()
server.wait_for_termination()
```

Client:

```python local
channel = grpc.insecure_channel("localhost:50051")
stub = canvas_pb2_grpc.CanvasServiceStub(channel)

response = stub.GetCanvas(canvas_pb2.GetRequest(id=1))
print(response.title)

# Streaming response:
for canvas in stub.ListCanvases(canvas_pb2.ListRequest(tag="python")):
    print(canvas.title)
```

**gRPC vs REST:** gRPC is faster (HTTP/2, binary), typed (protobuf schema), supports streaming, but is less human-readable than REST/JSON. Use gRPC for internal services, REST/GraphQL for external APIs.

**Mini-Lab:** Define a proto service for a gallery with `CreateCanvas` and `ListCanvases` (streaming). Generate the stubs, implement the server, and write a client that creates 3 canvases and lists them.

**Local practice — gRPC Gallery**

Generate both stubs from the same proto file. On localhost, create two canvases and consume the listing stream. Check that each returned ID appears once and that an empty gallery closes its stream cleanly.

---

## Chapter 14 — Security

**Backend workshop** — Follow a member from sign-in to an ownership check. Select Sign-in and permissions. [Visual guides](./backend/index.html#flow)

Concepts in this chapter: SQL injection prevention, input validation, SSRF prevention, secret management, dependency auditing, CSP, CORS

### Lab 14.1 — Injection Prevention

Never build SQL with string formatting — always use parameterized queries:

```python
import sqlite3

conn = sqlite3.connect(":memory:")
cursor = conn.cursor()
cursor.execute("CREATE TABLE users (name TEXT, role TEXT)")
cursor.executemany("INSERT INTO users VALUES (?, ?)", [("Ravi", "staff"), ("Kavi", "admin")])

name = "x' OR '1'='1"          # what an attacker types into the search box

# BAD — SQL injection vulnerability: the input becomes part of the SQL
query = f"SELECT * FROM users WHERE name = '{name}'"
print("BAD :", cursor.execute(query).fetchall())     # returns EVERY user!

# GOOD — parameterized: the input is only ever treated as a value
query = "SELECT * FROM users WHERE name = ?"
print("GOOD:", cursor.execute(query, (name,)).fetchall())   # returns nothing
```

**Mini-Lab:** Fix a vulnerable query function that concatenates user input directly into SQL.

**Local practice — Injection Guard**

In a temporary SQLite database, add two products including "Chef's knife". Look up the quoted name with a bound parameter. Expect one exact match. A missing name should return no rows.

### Lab 14.1B — Password Input & Secure Handling

Never echo passwords on screen. Python's `getpass` module hides input:

```python local
from getpass import getpass

password = getpass("Enter password: ")
# Typing shows nothing — not even asterisks
```

Always hash passwords before storing — never store plaintext:

```python
import hashlib
import os

def hash_password(password: str) -> tuple[str, str]:
    salt = os.urandom(32).hex()
    hashed = hashlib.sha256((salt + password).encode()).hexdigest()
    return salt, hashed

def verify_password(password: str, salt: str, hashed: str) -> bool:
    return hashlib.sha256((salt + password).encode()).hexdigest() == hashed

salt, hashed = hash_password("secret123")
print(verify_password("secret123", salt, hashed))  # True
print(verify_password("wrong", salt, hashed))       # False
```

In production, use `passlib` with bcrypt or argon2 (already introduced in Lab 14.4). The principle is the same: salt + slow hash, never reversible.

**Mini-Lab:** Write a `login()` function that uses `getpass` for the password, verifies against a stored hash (hardcode a pre-hashed password for testing), and returns `True`/`False`.

**Local practice — Secure Password**

Use a mock prompt and a fictional account in a local unit test. Confirm the verifier receives the sample value, failure returns a generic message and captured output contains no password text.

### Lab 14.2 — Input Validation & Secrets

Validate all inputs, keep secrets out of code:

```python
from pydantic import BaseModel, Field

class CanvasRequest(BaseModel):
    word: str = Field(min_length=1, max_length=50, pattern=r"^[a-zA-Z ]+$")

# Secrets from environment:
import os
os.environ.setdefault("DATABASE_URL", "sqlite:///demo.db")   # on a server this is set outside the code
DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise ValueError("DATABASE_URL not set")
print("DB:", DATABASE_URL)
print(CanvasRequest(word="Hello World"))
try:
    CanvasRequest(word="DROP TABLE;")
except Exception as e:
    print("rejected:", type(e).__name__)
```

**Mini-Lab:** Add input validation to a function that takes a filename — reject paths with `..` or `/` to prevent path traversal.

**Local practice — Validation Shield**

Test a filename validator with "sky.png", an empty string and a nested filename. Only "sky.png" should be accepted. Check that invalid input stops processing before a file is opened.

### Lab 14.2B — SSRF Prevention

SSRF (Server-Side Request Forgery) happens when your backend fetches a URL that *the user controls* — e.g. "import a canvas from this link." An attacker can point that URL at your internal network (`http://169.254.169.254/`, `http://localhost:6379`, private IPs) instead of the public internet:

```python local
import ipaddress
import socket
from urllib.parse import urlparse

BLOCKED_HOSTS = {"localhost", "127.0.0.1", "0.0.0.0"}

def is_safe_url(url: str) -> bool:
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        return False
    if parsed.hostname in BLOCKED_HOSTS:
        return False
    try:
        ip = ipaddress.ip_address(socket.gethostbyname(parsed.hostname))
    except (socket.gaierror, ValueError):
        return False
    # Reject private, loopback, and link-local ranges (cloud metadata endpoints live here):
    if ip.is_private or ip.is_loopback or ip.is_link_local:
        return False
    return True

@app.post("/canvases/import")
def import_from_url(url: str):
    if not is_safe_url(url):
        raise HTTPException(status_code=400, detail="URL not allowed")
    response = httpx.get(url, timeout=5, follow_redirects=False)  # no redirects — they can bypass the check
    return {"canvas": response.text}
```

The two things people forget: **disable redirect-following** (a safe URL can redirect to an internal one), and **resolve the hostname before connecting**, not after — DNS can change between the check and the request (a "TOCTOU" gap), so pin the resolved IP for the actual request in anything security-sensitive.

**Mini-Lab:** Write `is_safe_url(url)` and use it to guard an "import canvas from URL" endpoint. Write tests confirming it blocks `http://localhost/`, `http://169.254.169.254/`, and a redirect chain, while allowing a normal public URL.

**Local practice — SSRF Guard**

Replace the HTTP client with a mock. Configure a single allowed host, images.example, and test the documented URL policy without making any requests. Confirm a disallowed origin never reaches the mock client.

### Lab 14.3 — Dependency Auditing

Scan dependencies for known vulnerabilities:

```bash
pip install safety
safety check
pip install pip-audit
pip-audit
```

Integrate into CI/CD pipeline:

```yaml
- name: Security audit
  run: pip-audit
```

**Mini-Lab:** Run `pip-audit` on a project and interpret the output (or simulate the audit check in code).

**Local practice — Security Audit**

Run pip-audit in the isolated practice environment. Record the package, installed version and suggested update for one finding, or record a clean report. Repeat after the update and run the project tests.

### Animlab: Secure Gallery

Harden the Canvas API: parameterized queries everywhere, input validation with Pydantic, secrets via environment variables (never hardcoded), CORS whitelist, dependency audit CI step.

```python
import sqlite3
from pydantic import BaseModel, Field

conn = sqlite3.connect(":memory:")
cursor = conn.cursor()
cursor.execute("CREATE TABLE canvases (title TEXT)")
cursor.executemany("INSERT INTO canvases VALUES (?)", [("Sunset",), ("Sun Temple",), ("River",)])

# Every input MUST be validated:
class SearchRequest(BaseModel):
    q: str = Field(min_length=1, max_length=100)

search = SearchRequest(q="Sun").q

# Every DB query MUST use parameterized values:
cursor.execute("SELECT * FROM canvases WHERE title LIKE ?", (f"%{search}%",))
print(cursor.fetchall())
```

**→ Challenge: Secure Gallery**

### Lab 14.4 — JWT Authentication

Add token-based auth to the Canvas API using `python-jose` and `passlib`:

```python local
from jose import JWTError, jwt
from passlib.context import CryptContext
from datetime import datetime, timedelta

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.getenv("JWT_SECRET", "change-me-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    to_encode.update({"exp": datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = get_user_by_id(user_id)
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# Protected endpoint
@app.get("/users/me")
def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user
```

**Mini-Lab:** Add a login endpoint that verifies credentials, returns a JWT, and protects the create/delete canvas endpoints with `Depends(get_current_user)`.

**Local practice — JWT Auth Service**

With a local test client and synthetic accounts, check that unauthenticated creation fails and a valid test session can create a canvas. Confirm listing still works after the test session expires.

### Lab 14.5 — Content Security Policy

CSP is a response header that tells the browser which sources of scripts, styles, and images it's allowed to load — it's the main defense against XSS actually running even if malicious content sneaks into a page:

```python local
@app.middleware("http")
async def add_security_headers(request, call_next):
    response = await call_next(request)
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self'; "
        "style-src 'self' 'unsafe-inline'; "
        "img-src 'self' data:; "
        "connect-src 'self'"
    )
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    return response
```

Reading the policy: `default-src 'self'` means "only load from our own origin unless overridden," `script-src 'self'` blocks any inline `<script>` or third-party JS, and `img-src 'self' data:` allows same-origin images plus inline base64 images. Start strict and loosen only the directives you actually need — a CSP with `unsafe-inline` on `script-src` defeats most of its own purpose.

**Mini-Lab:** Add a CSP header to the canvas API's frontend-serving route that allows scripts and styles only from the app's own origin, then verify in the browser dev tools that a test inline `<script>` gets blocked.

**Local practice — CSP Lockdown**

Inspect the response headers from the local frontend route. Compare script-src and style-src with the policy you configured. Verify the page still loads its own assets and note any policy errors in the browser console.

### Lab 14.6 — Workshop: Who can see this receipt?

> [!tip]
> This workshop was written for files on your PC. On this page you can still press Run: each block runs with the blocks above it already loaded, so imports of your own files are shown as comments. Blocks marked "Run on your PC" need Python installed locally.

**Goal** — Write and test a rule that protects a private record even when the interface makes a mistake. You will use functions, dictionaries, exceptions and tests. Review [HTTP and FastAPI](python-12-http-fastapi.md) for request basics and [SQL and databases](python-10-sql-databases.md) for row selection.

#### 1. Decide the rule before writing code

Meena checks receipt 41 on a shared tablet, signs out and hands it to Ravi. Ravi signs in. The browser still has a bookmark for receipt 41. What should happen when he opens it?

On paper, complete this grid. Decide separately whether each person may **read** and **mark as collected**. The shop lets customers read their own receipts. Only the assigned clerk can confirm collection. The clerk needs to confirm a handover without seeing the customer's full receipt.

| Person | Read receipt 41 | Confirm collection |
| --- | --- | --- |
| Signed-out visitor | ? | ? |
| Meena, owner | ? | ? |
| Ravi, another customer | ? | ? |
| Leela, assigned clerk | ? | ? |
| Arun, clerk on another shift | ? | ? |

**Authentication** establishes who is making the request. **Authorization** decides whether that person may perform this action on this record. Ravi can pass the first check and fail the second. A hidden button helps navigation. Only the server can enforce the rule for everyone.

```text
Sign in    name + password → verify stored hash → issue fresh session ID
Request    session ID → valid session? → account → action + receipt
                               |                         |
                               no                        rule missing or false
                               ↓                         ↓
                           sign in again              deny, no write

Allowed    read → return public receipt fields
           collect → change collection state, return confirmation
```

**Prediction** — What if the owner is also a clerk? Our rule requires assignment for collection. Being the owner alone grants no collection permission.

#### 2. Run a password check locally

In a new folder, use an isolated Python environment. These commands use PowerShell. On macOS or Linux, use `python3 -m venv .venv` and `source .venv/bin/activate` for the first two steps.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install argon2-cffi==25.1.0
```

Save as **password_demo.py** and run `python password_demo.py`. Use the fictional sample only. Do not enter personal credentials.

```python local
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

hasher = PasswordHasher()

def matches(stored, submitted):
    try:
        return hasher.verify(stored, submitted)
    except VerifyMismatchError:
        return False

if __name__ == "__main__":
    sample = "fictional example for this lab only"
    first = hasher.hash(sample)
    second = hasher.hash(sample)
    print(first == second)
    print(matches(first, sample))
    print(matches(first, "a different classroom example"))
```

Predict the three lines before running. Expect False, True, False. The library generates a random salt when hashing. The encoded result includes the salt and settings needed for verification. Repeating hash and comparing strings would reject a correct password.

At registration, save the encoded hash. At sign-in, ask the library to verify it. On successful verification, check whether the library recommends rehashing to update old settings. A malformed stored hash needs internal investigation. Return a generic error to the client and keep secrets out of logs.

**Pause** — Why should the receipt handler never need the customer's password? Sketch the smallest piece of information it needs from sign-in.

#### 3. Trace a session and a permission check

Save the following as **shop_access.py** next to password_demo.py. This is an in-memory model of server decisions. It runs without a network. The caller supplies a simulated clock so tests can reach expiry instantly. In a web application the server supplies time and loads accounts and assignments from trusted storage.

```python
from secrets import token_urlsafe
# On your PC this file starts with: from password_demo import hasher, matches

class SignedOut(Exception):
    pass

class Unavailable(Exception):
    pass

class Shop:
    def __init__(self):
        self.accounts = {}
        self.sessions = {}
        self.receipts = {
            41: {"owner": "Meena", "clerk": "Leela", "total": 3000, "collected": False},
            42: {"owner": "Ravi", "clerk": "Arun", "total": 1500, "collected": False},
        }
        self.dummy_hash = hasher.hash(token_urlsafe(32))

    def register(self, name, password):
        if name in self.accounts:
            raise ValueError("Account already exists")
        self.accounts[name] = hasher.hash(password)

    def login(self, name, password, now):
        stored = self.accounts.get(name, self.dummy_hash)
        if not matches(stored, password) or name not in self.accounts:
            raise SignedOut("Sign-in failed")
        token = token_urlsafe(32)
        self.sessions[token] = (name, now + 900)
        return token

    def logout(self, token):
        self.sessions.pop(token, None)

    def identity(self, token, now):
        session = self.sessions.get(token)
        if session is None or now >= session[1]:
            self.logout(token)
            raise SignedOut("Sign in again")
        return session[0]

    def handle(self, token, action, receipt_id, now):
        name = self.identity(token, now)
        row = self.receipts.get(receipt_id)
        if row is None:
            raise Unavailable("Receipt unavailable")
        if action == "read" and row["owner"] == name:
            return {"total": row["total"], "collected": row["collected"]}
        if action == "collect" and row["clerk"] == name:
            row["collected"] = True
            return {"collected": True}
        raise Unavailable("Receipt unavailable")
```

**Read it in request order**

1. Sign-in verifies a password. For an unknown account it still performs a verification using a dummy hash. Both failure paths give the same message. This does not guarantee identical timing.
2. A fresh random session ID points to a server-side account and an absolute expiry. The 900 seconds are a classroom choice. A session created at time 100 expires at 1000, including that exact instant.
3. The handler gets the account from the session. The caller can select a receipt and action. The caller cannot supply who owns it or which clerk is assigned.
4. Each permitted branch returns only the required fields. Unknown actions and unrecognized permissions fall through to denial. Missing and inaccessible receipts share the same outward error.
5. Logout removes that session. This lab permits several active sessions per account. Signing out on one device leaves a different session active.

**Limits** — These are prearranged demo names. In production use stable account IDs and a trusted enrollment process. Letting anyone register a name already assigned to a receipt would defeat the policy. Registration here is fixture setup only. The example omits persistent storage, browser controls, rate limiting and concurrent updates. Never expose it as an authentication service.

#### 4. Test both the answer and the side effects

Save as **test_shop.py**. Run `python -m unittest -v test_shop` from the same folder. Each test starts fresh. The password checks deliberately take time.

```python
import unittest
from copy import deepcopy
# On your PC this file starts with: from shop_access import Shop, SignedOut, Unavailable

class AccessTests(unittest.TestCase):
    def setUp(self):
        self.shop = Shop()
        for person in ("Meena", "Ravi", "Leela", "Arun"):
            self.shop.register(person, "demo only " + person)

    def sign_in(self, person):
        return self.shop.login(person, "demo only " + person, 100)

    def test_owner_sees_only_public_fields(self):
        result = self.shop.handle(self.sign_in("Meena"), "read", 41, 101)
        self.assertEqual(result, {"total": 3000, "collected": False})

    def test_assigned_clerk_can_confirm(self):
        result = self.shop.handle(self.sign_in("Leela"), "collect", 41, 101)
        self.assertEqual(result, {"collected": True})
        self.assertTrue(self.shop.receipts[41]["collected"])
        self.assertFalse(self.shop.receipts[42]["collected"])

    def test_denied_operations_preserve_records(self):
        before = deepcopy(self.shop.receipts)
        for person, action, number in [
            ("Ravi", "read", 41), ("Meena", "collect", 41),
            ("Arun", "collect", 41), ("Leela", "read", 41),
            ("Leela", "collect", 42), ("Meena", "read", 99),
            ("Meena", "delete", 41),
        ]:
            with self.subTest(person=person, action=action, number=number):
                token = self.sign_in(person)
                with self.assertRaises(Unavailable):
                    self.shop.handle(token, action, number, 101)
                self.assertEqual(self.shop.receipts, before)

    def test_expiry_boundary(self):
        token = self.sign_in("Meena")
        self.assertEqual(self.shop.handle(token, "read", 41, 999)["total"], 3000)
        with self.assertRaises(SignedOut):
            self.shop.handle(token, "read", 41, 1000)

    def test_logout_and_missing_session(self):
        token = self.sign_in("Leela")
        self.shop.logout(token)
        for value in (token, None):
            with self.assertRaises(SignedOut):
                self.shop.handle(value, "collect", 41, 102)
        self.assertFalse(self.shop.receipts[41]["collected"])

    def test_failed_login_creates_no_session(self):
        for person in ("Meena", "Unknown"):
            with self.assertRaisesRegex(SignedOut, "Sign-in failed"):
                self.shop.login(person, "incorrect demo value", 100)
        self.assertEqual(self.shop.sessions, {})
```

Expect six passing tests. Check your opening grid against the two allowed actions. Why use a deep copy? Copying only the outer dictionary leaves both copies pointing at the same nested rows. A changed value could appear on both sides of the comparison.

**Debugging task** — A teammate claims a test for an exception proves the database stayed unchanged. Write a small local test with a dictionary that changes before a function raises. Show why you need a separate state assertion. Then write a test for two valid sessions where signing out of one leaves the other usable.

#### 5. Connect the model to a real website

A session ID is a bearer secret. Whoever presents a valid one may be treated as the signed-in person. For a real application use a maintained framework or identity provider for sessions, account recovery and browser protections.

| Decision | What to check before release |
| --- | --- |
| Transport | Use HTTPS throughout. Set Secure on session cookies to limit transmission to secure connections. |
| Browser storage | HttpOnly prevents scripts from reading the cookie directly. JavaScript can read localStorage. Keep session IDs out of localStorage, URLs and logs. |
| Cross-site requests | Choose SameSite to match the site's navigation needs. Use the framework's CSRF protection for state changes when credentials are sent automatically. Keep GET read-only. |
| Session lifecycle | Issue a fresh ID after sign-in and privilege changes. Enforce expiry on the server. Revoke on logout and clear the browser cookie. |
| Sign-in attempts | Apply throttling, monitor failures and plan safe recovery. Avoid revealing whether an account exists in public responses. |
| Database access | Bind values separately and scope each query to the authenticated account or permitted assignment. Check affected rows before reporting success. |

**Cookie, session or token?** A cookie transports a value. Our session ID points to server-side state. A signed JWT can carry claims such as an account ID, audience and expiry. A signature protects integrity, while the contents may remain readable. Use a supported verifier and check issuer, audience and expiry. Current permissions still matter. A refresh token can obtain a new access token and needs its own secure storage and revocation policy. This lab needs neither JWTs nor refresh tokens.

**HTTP translation** — A web adapter can map SignedOut to 401 with an appropriate authentication challenge. It can return 403 for a known but forbidden operation, or use 404 consistently for unavailable private records to avoid revealing their existence. Keep technical details in restricted diagnostics. After logout, avoid displaying a cached private receipt on the shared tablet. A server denial cannot erase content already displayed.

#### 6. Four independent checks

Close the worked code. For each requirement, name the trusted source of the decision, write the smallest useful test and explain the expected result.

1. **Ownership** — Design a private receipt list for Ravi. Show that the list and the individual receipt route agree on which records he may read.
2. **SQL** — Store a fictional customer named O'Neil with a bound parameter. Read it back exactly. Explain why binding a value cannot decide whether the viewer owns the row.
3. **Display** — A receipt note contains the literal text `<b>pickup</b>`. Display it as plain text using a text node or textContent. Verify that the note creates no bold element.
4. **Sign-out** — Return to the shared tablet. Draw what happens when Meena signs out and Ravi opens the old bookmark. Include the server response and the visible screen.

#### 7. Blank-editor assessment · School project feedback

A student can read their own feedback after publication. An assigned reviewer can edit a draft and publish it. Other reviewers cannot act on the draft. Published feedback is read-only for everyone.

Start with a permission grid and a diagram of the draft and published states. Use fictional accounts and a local test fixture. Write the policy yourself. Use a library for password handling if you include sign-in.

- Test two students and two reviewers. Include a missing record, a signed-out visitor and an unknown action.
- Demonstrate that publication changes what the student can see. Verify an edit rejected after publication leaves the original feedback intact.
- Reassign a draft while the first reviewer remains signed in. Prove the next edit uses the current assignment.
- Explain which rules belong to the server and which interface changes help users understand a refusal.

**Pass when** you can demonstrate an allowed action, a denied action with unchanged data, and a permission change during an active session. Explain why rerunning only the sign-in test would miss the last case.

**Recall tomorrow** — Without looking at the example, draw the boundary between a password hash, a session ID and a permission check. Which one changes when the assigned reviewer changes?

**References**

- [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) and [argon2-cffi API](https://argon2-cffi.readthedocs.io/en/stable/api.html)
- [OWASP authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) and [session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

#### Go deeper: Practice ladder

Five problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Public Profile**

**→ Challenge: Strict Quantity**

**→ Challenge: Class Notices**

**→ Challenge: Field Errors**

**→ Challenge: Team File Access**

---

**→ Challenge: Chapter 14 Knowledge Check — Security & Best Practices**

## Chapter 15 — Production & DevOps

**Backend workshop** — Implement latency reporting with environment settings and JSON logs. [Service health monitor](./backend/index.html#health)

Concepts in this chapter: `logging.dictConfig`, structured JSON logging, `pydantic-settings`, `pyproject.toml`, Docker multi-stage, GitHub Actions, profiling (`cProfile`, `timeit`)

### Lab 15.1 — Structured Logging

Move beyond print — production logging with dictConfig:

```python
import logging.config

LOGGING_CONFIG = {
    "version": 1,
    "formatters": {
        "json": {
            "format": '{"time":"%(asctime)s","level":"%(levelname)s","name":"%(name)s","message":"%(message)s"}',
        },
    },
    "handlers": {
        "console": {"class": "logging.StreamHandler", "formatter": "json"},
    },
    "root": {"level": "INFO", "handlers": ["console"]},
}

logging.config.dictConfig(LOGGING_CONFIG)
logger = logging.getLogger(__name__)
```

**Mini-Lab:** Configure structured JSON logging for the canvas API — include request_id, word, and render_time_ms in each log entry.

**Local practice — Log Config**

Record two renders with distinct request IDs. Parse each line with json.loads and verify its request ID, word and nonnegative render_time_ms. Include a word containing a quote.

### Lab 15.2 — Configuration with pydantic-settings

Environment-based configuration:

```python local
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str = "sqlite:///gallery.db"
    log_level: str = "INFO"
    max_canvas_size: int = 100
    cors_origins: list[str] = ["http://localhost:5173"]

    class Config:
        env_file = ".env"

settings = Settings()
```

**Mini-Lab:** Create a Settings class with database URL, API key (secret), and debug mode. Load from `.env`.

**Local practice — Config Manager**

In a temporary project, load a fictional database URL and debug flag from a .env file. Override the flag in the process environment. Confirm that the override wins and the sample secret never appears in the log.

### Lab 15.3 — Packaging & Docker

Package with `pyproject.toml`:

```toml
[build-system]
requires = ["setuptools>=68.0"]
build-backend = "setuptools.build_meta"

[project]
name = "canvas-service"
version = "1.0.0"
dependencies = [
    "fastapi>=0.110",
    "sqlalchemy>=2.0",
    "pydantic-settings>=2.0",
]
```

Multi-stage Docker build:

```dockerfile
FROM python:3.12-slim AS builder
COPY pyproject.toml .
RUN pip install .

FROM python:3.12-slim
COPY --from=builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY app/ /app
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0"]
```

**Mini-Lab:** Write a GitHub Actions workflow that runs lint (ruff), type-check (mypy), and tests on every push.

**Local practice — Package & Deploy**

Build the sample image locally and start it on a loopback port. Request the health endpoint, expect HTTP 200 and check the JSON status. Stop the test container when finished. No public deployment is needed.

### Lab 15.3B — CI/CD Pipeline Deep Dive

A production CI/CD pipeline runs lint → typecheck → test → build → audit → deploy on every push:

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install uv && uv pip install -r requirements.txt
      - run: ruff check .
      - run: ruff format --check .
      - run: mypy app/
      - run: pytest --cov=app --cov-fail-under=80
      - run: pip-audit

  deploy:
    needs: [quality]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build & Push Docker
        run: |
          docker build -t canvas-api:${{ github.sha }} .
          echo "${{ secrets.DOCKER_PASSWORD }}" | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
          docker push canvas-api:${{ github.sha }}
      - name: Deploy to Server
        run: |
          ssh deploy@${{ secrets.HOST }} "docker pull canvas-api:${{ github.sha }} && docker compose up -d"
```

**Environment promotion** — each stage gets different config:

```text
dev:    .env.dev    → lint + typecheck + test
staging: .env.staging → integration tests + audit
prod:   .env.prod   → smoke tests + deploy
```

Use deployment environments on GitHub to require approval before production:

```yaml
environment: production
```

**Mini-Lab:** Write a CI workflow that runs lint (ruff) and tests (pytest) on pull requests, and only runs type-check (mypy) on pushes to main. Add a deployment job that requires manual approval.

**Local practice — CI/CD Pipeline**

Sketch the jobs expected for a pull request and a push to main. Parse the workflow YAML and check both triggers. Confirm lint and tests run for a pull request while the push also includes type checking.

### Lab 15.4 — Profiling: Finding the Slow Path

Before optimizing anything, measure it. `timeit` compares small snippets; `cProfile` shows where a whole function spends its time:

```python
import timeit

# Compare two ways of building the same string:
concat_time = timeit.timeit(
    "s = ''\nfor c in 'hello world': s += c", number=100_000
)
join_time = timeit.timeit(
    "''.join(c for c in 'hello world')", number=100_000
)
print(f"concat: {concat_time:.3f}s  join: {join_time:.3f}s")
```

`cProfile` profiles an entire call tree and ranks functions by time spent:

```python
import cProfile
import pstats

def ascii_canvas(word: str) -> str:
    border = "+" + "-" * (len(word) + 2) + "+"
    return "\n".join([border, f"| {word} |", border])

def render_gallery(words: list[str]) -> list[str]:
    return [ascii_canvas(w) for w in words]

profiler = cProfile.Profile()
profiler.enable()
gallery = render_gallery(["Python"] * 100)
profiler.disable()
assert len(gallery) == 100
assert gallery[0] == "+--------+\n| Python |\n+--------+"

stats = pstats.Stats(profiler).sort_stats("cumulative")
stats.print_stats(10)  # top 10 slowest calls
```

Look for 1,000 calls to `ascii_canvas`. The `tottime` column excludes time in called functions. The `cumtime` column includes them, so adding cumulative times together would count some work twice. Here is an illustrative excerpt. Your timings will vary.

```text
   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
     1000    0.012    0.000    0.045    0.000 canvas.py:5(ascii_canvas)
     1000    0.008    0.000    0.008    0.000 {method 'join' of 'str' objects}
```

Profile in production sparingly and never on every request — `cProfile` adds real overhead. For ongoing production timing, prefer the lightweight span-based tracing from Chapter 19 instead.

**Mini-Lab:** Predict how many calls to `ascii_canvas` you would save by caching identical inputs. Compare 1,000 copies of one word with 1,000 distinct words. Clear the cache between workloads.

**Local practice — Profiler**

Profile 1,000 renders, record the slowest function by cumulative time and compare two implementations on the same inputs. Assert identical output before comparing the median of five timing runs.

#### Go deeper: Practice ladder

Five problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Health Rollup**

**→ Challenge: Feature Switch**

**→ Challenge: Compact Events**

**→ Challenge: Restart Budget**

**→ Challenge: Retry Clock**

### Animlab: Canvas Service Deployment

Package the entire canvas system as a production service. Structured JSON logging, environment-based config with pydantic-settings, Docker multi-stage build, GitHub Actions CI/CD pipeline (lint → typecheck → test → audit → build), profiling benchmarks.

```python
# One command to start the complete service:
# docker compose up

# One CI pipeline to verify everything:
# .github/workflows/ci.yml
```

**→ Challenge: Canvas Service Deployment**

---

**→ Challenge: Chapter 15 Knowledge Check — Logging & Observability**

## Chapter 16 — Fullstack Bridge: Frontend Meets Backend

**Backend workshop** — Send an order, inspect the response and change the quantity. [HTTP simulator](./backend/index.html#http) · [Build the local API](./backend/index.html#orders)

This chapter brings the frontend and backend together. Your Python backend serves data; a frontend (HTML/JS) consumes it. You build both sides and the bridge between them — then the remaining chapters layer on caching, API design, observability, and tooling to take the service to production scale.

### The Bridge Pattern

```text
[Vue/React SPA]  ←→  [FastAPI Backend]  ←→  [PostgreSQL]
       │                     │
       │   CORS headers      │   ORM models
       │   JWT in headers    │   Parameterized queries
       │   JSON responses    │   Migration scripts
       ▼                     ▼
  Browser runtime        Server runtime
```

### CORS Configuration

Your frontend on `localhost:5173` cannot talk to your backend on `localhost:8000` without explicit permission:

```python local
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:5173")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Fullstack Data Flow

```python local
# 1. Frontend sends request with JWT
# 2. Backend validates token
# 3. Backend queries database
# 4. Backend returns JSON
# 5. Frontend renders the response

@app.get("/api/canvases")
def list_canvases(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    canvases = db.query(Canvas).filter(Canvas.user_id == current_user.id).all()
    return [{"id": c.id, "title": c.title, "preview": c.content[:50]} for c in canvases]
```

### Frontend Integration (curl / Python requests)

Test the bridge from the command line or a Python script — no browser needed:

```bash
# Get a JWT token
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "ana@example.com", "password": "secret123"}'

# Create a canvas with the token
curl -X POST http://localhost:8000/api/canvases \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"word": "Python", "style": "box"}'
```

```python local
import requests

API = "http://localhost:8000"

# Login
resp = requests.post(f"{API}/api/auth/login", json={
    "email": "ana@example.com", "password": "secret123"
})
token = resp.json()["access_token"]
headers = {"Authorization": f"Bearer {token}"}

# List canvases
resp = requests.get(f"{API}/api/canvases", headers=headers)
print(resp.json())

# Create a canvas
resp = requests.post(f"{API}/api/canvases",
    json={"word": "Python", "style": "box"}, headers=headers)
print(resp.status_code)  # 201
```

### Lab 16.1 — Auth Flow Integration

```python local
# backend — login endpoint returns JWT
@app.post("/api/auth/login")
def login(email: str, password: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}
```

```python local
import requests

def login(email: str, password: str) -> str:
    resp = requests.post("http://localhost:8000/api/auth/login",
        json={"email": email, "password": password})
    resp.raise_for_status()
    return resp.json()["access_token"]

# Usage
token = login("ana@example.com", "secret123")
print(token)  # JWT string
```

**Mini-Lab:** Write a Python script that logs in, stores the token, then uses it to list canvases and create a new one — all with `requests` and proper error handling.

**Local practice — Auth Bridge**

Use a fake HTTP client that records outgoing headers. With the sample token `demo`, check that the next request carries `Authorization: Bearer demo`. With no token, omit the header.

### Lab 16.2 — Fullstack Feature: Gallery App

Build a complete gallery where users log in, create ASCII canvases, browse their gallery, and delete canvases.

```text
# Backend API surface
POST   /api/auth/register    # Create account
POST   /api/auth/login       # Get JWT
GET    /api/canvases         # List my canvases
POST   /api/canvases         # Create canvas
DELETE /api/canvases/{id}    # Delete canvas
```

```python local
# Fullstack app structure (Python + HTML)
# backend/
#   main.py          — FastAPI app with all routes
#   models.py        — SQLAlchemy models
#   auth.py          — JWT + password hashing
# frontend/
#   templates/       — Jinja2 templates (SSR) or static HTML
#   static/
#     app.py         — htmx-powered UI (no JS build step)
```

For a Python-first fullstack, pair FastAPI with **Jinja2 templates** (SSR) or **htmx** (minimal JS, server-driven UI). This avoids any Node.js dependency in the frontend:

```python local
from fastapi import Request
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse

templates = Jinja2Templates(directory="frontend/templates")

@app.get("/gallery", response_class=HTMLResponse)
def gallery_page(request: Request):
    canvases = list_canvases()
    return templates.TemplateResponse("gallery.html", {
        "request": request, "canvases": canvases
    })
```

**Mini-Lab:** Build the gallery as a Python-only stack: FastAPI backend + Jinja2 templates for server-rendered HTML. Create a gallery page that lists canvases, a form to create new ones, and a delete button — no JavaScript framework needed.

**Local practice — Fullstack Gallery App**

Run the FastAPI and Jinja2 example locally. Start with an empty gallery, submit "Sky" through the form, then reload the listing. Confirm the new canvas appears once and an invalid submission adds nothing.

### Lab 16.3 — Error Handling Across the Bridge

Errors must flow cleanly from database → backend → frontend → user:

```python local
# Backend: structured error responses
class AppError(Exception):
    def __init__(self, message: str, status: int = 400):
        self.message = message
        self.status = status

@app.exception_handler(AppError)
def app_error_handler(request, exc):
    return JSONResponse(status_code=exc.status, content={"error": exc.message})

# Usage in routes
raise AppError("Canvas not found", 404)
```

```python local
import requests

class APIError(Exception):
    def __init__(self, message: str, status: int):
        self.message = message
        self.status = status

def api_call(url: str, method: str = "GET", **kwargs) -> dict:
    try:
        resp = requests.request(method, url, **kwargs)
        if not resp.ok:
            body = resp.json() if resp.text else {}
            raise APIError(body.get("error", f"HTTP {resp.status}"), resp.status)
        return resp.json()
    except requests.ConnectionError:
        raise APIError("Network error — is the server running?", 0)

# Usage
try:
    canvases = api_call("http://localhost:8000/api/canvases",
                        headers={"Authorization": f"Bearer {token}"})
    print(canvases)
except APIError as e:
    print(f"Error ({e.status}): {e.message}")
```

**Mini-Lab:** Wrap the gallery API calls in a `safe_api_call(url, token)` function that catches network errors, expired tokens (401 → re-login), and validation errors (422 → print field messages) — all in Python, no browser.

**Local practice — Resilient Bridge**

Use a fake client to return 401, 422 and a connection failure in separate runs. Check that your Python client asks for a new login, lists the validation errors and reports a network problem, respectively.

**Browser exercise — JavaScript**

Now implement the client side of the same API in JavaScript. A header is a plain object such as `{Authorization: 'Bearer ' + token}`. Use `JSON.stringify(body)` to turn a request body into text. The exercise uses a temporary object for storage and makes no live requests.

**→ Challenge: Fullstack Bridge**

---

### Lab 16.4 — Workshop: From a click to a committed order

> [!tip]
> This workshop was written for files on your PC. On this page you can still press Run: each block runs with the blocks above it already loaded, so imports of your own files are shown as comments. Blocks marked "Run on your PC" need Python installed locally.

**Build** a page that reads a menu, submits a quantity and displays a receipt. **Prove** that two tabs can show the same last item while only one purchase succeeds. Then apply the idea to a different problem from an empty editor.

Review [SQL transactions](python-10-sql-databases.md), [HTTP and FastAPI](python-12-http-fastapi.md) and [permissions](python-14-security-authentication.md). You will use HTML forms, JavaScript promises and Python functions.

#### 1. Predict the result

At 12:04 two customers see one idli left. One clicks Order while the other is still deciding. Both screens say “1 available”. Which part of the system can safely promise a sale?

Draw two columns, one per tab. Write the quantity each sees before either clicks. Now draw one shared stock counter beneath them. Decide where the check for sufficient stock must happen.

```text
Browser                    FastAPI                       SQLite
   | GET /api/items           |                             |
   |------------------------->| SELECT menu --------------->|
   |<----- 200 + list --------|<----------- snapshot -------|
   |                          |                             |
   | POST /api/orders         |                             |
   | item_id + quantity ----->| validate input              |
   |                          | UPDATE if enough stock ---->|
   |                          |   0 rows → 409, no receipt  |
   |                          |   1 row  → INSERT receipt   |
   |                          |<----------- commit ---------|
   |<----- 201 + receipt -----|                             |
```

A menu is a snapshot. The server checks the requested quantity again in the same SQL statement that subtracts it. A disabled button helps one user avoid a second click. It cannot coordinate two browsers.

#### 2. Agree on the contract

| Request | Response | Browser decision |
| --- | --- | --- |
| GET /api/items | 200 and an array | Show available dishes or an empty state |
| POST /api/orders with `{"item_id":2,"quantity":1}` | 201 and a receipt | Display order number and total, refresh stock |
| Unknown item | 404 | Refresh the menu |
| Insufficient stock | 409 | Explain the conflict and refresh the menu |
| Invalid fields or quantity | 422 | Keep the form available for correction |
| Connection lost during submission | No dependable response | Report uncertainty and avoid automatic resubmission |

Success returns `order_id` and `total_paise`. Expected errors use a text field named `detail`. The page sends no price. A Python model validates the JSON shape and the database supplies the current price.

#### 3. Create the server

Use a new folder. In PowerShell, run the following commands. On macOS or Linux use `python3 -m venv .venv` and `source .venv/bin/activate` for the first two commands.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install fastapi==0.168.3 pydantic==2.14.4 uvicorn==0.58.0
```

Save as **main.py**. On first run, it creates **shop.sqlite3** beside the script. The initial data survives reloads, including when all stock reaches zero.

```python local
import sqlite3
from contextlib import closing
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI()
folder = Path(__file__).resolve().parent

def connect():
    db = sqlite3.connect(folder / "shop.sqlite3")
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db

with closing(connect()) as db, db:
    db.executescript("""
        CREATE TABLE IF NOT EXISTS items (
            id INTEGER PRIMARY KEY, name TEXT NOT NULL,
            price INTEGER NOT NULL CHECK(price >= 0),
            stock INTEGER NOT NULL CHECK(stock >= 0)
        );
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY,
            item_id INTEGER NOT NULL REFERENCES items(id),
            qty INTEGER NOT NULL CHECK(qty BETWEEN 1 AND 10),
            total INTEGER NOT NULL CHECK(total >= 0)
        );
        INSERT OR IGNORE INTO items VALUES (1,'Tea',1500,3), (2,'Idli',2500,1);
    """)

class Order(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    item_id: int = Field(gt=0, le=9223372036854775807)
    quantity: int = Field(ge=1, le=10)

@app.exception_handler(RequestValidationError)
async def invalid_request(request, exc):
    return JSONResponse(status_code=422, content={
        "detail": "Send an item ID and a whole quantity from 1 to 10."
    })

@app.get("/")
def page():
    return FileResponse(folder / "index.html")

@app.get("/api/items")
def menu():
    with closing(connect()) as db:
        rows = db.execute("""
            SELECT id, name, price AS price_paise, stock
            FROM items WHERE stock > 0 ORDER BY id
        """)
        return [dict(row) for row in rows]

@app.post("/api/orders", status_code=201)
def order(body: Order):
    q, item = body.quantity, body.item_id
    with closing(connect()) as db, db:
        changed = db.execute("""
            UPDATE items SET stock = stock - ?
            WHERE id = ? AND stock >= ?
        """, (q, item, q))
        row = db.execute("SELECT price FROM items WHERE id = ?", (item,)).fetchone()
        if row is None:
            raise HTTPException(404, "Item unavailable.")
        if changed.rowcount != 1:
            raise HTTPException(409, "Insufficient stock.")
        total = q * row["price"]
        saved = db.execute(
            "INSERT INTO orders(item_id, qty, total) VALUES (?, ?, ?)",
            (item, q, total),
        )
        receipt = {"order_id": saved.lastrowid, "total_paise": total}
    return receipt
```

**Read the transaction from the inside out.** Each request opens a connection. The inner database context commits on success or rolls back on an exception. The outer closing context then releases the connection. A receipt leaves the function only after commit. The large ID limit matches SQLite's signed 64-bit integer range.

**Stop and trace** — Imagine the update succeeds but the receipt insert fails. Which line starts the write transaction? Where would you put a test to prove stock was restored? Why would an early commit after the UPDATE be a mistake?

#### 4. Create the browser page

Save as **index.html** in the same folder. First read the form, then loadMenu, then the submit handler. Find where a string from an input becomes a JSON number.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kavi's lunch counter</title>
  <style>
    body { font: 1.1rem/1.5 system-ui; color: #18312b; background: #f3f6ee;
           max-width: 32rem; margin: 6vh auto; padding: 1rem; }
    form { display: grid; gap: .75rem; background: white; padding: 1.25rem; }
    select, input, button { font: inherit; padding: .6rem; min-width: 0; }
    button { background: #145543; color: white; border: 0; cursor: pointer; }
    button:disabled { background: #596761; cursor: default; }
    #result { font-weight: bold; }
  </style>
</head>
<body>
  <main>
    <h1>Kavi's lunch counter</h1>
    <p id="menuState" role="status"></p>
    <form id="order">
      <label for="dish">Dish</label>
      <select id="dish" required></select>
      <label for="qty">Quantity (1–10)</label>
      <input id="qty" type="number" min="1" max="10" required value="1">
      <button id="send" disabled>Order</button>
    </form>
    <p id="result" role="status"></p>
    <button id="refresh" type="button">Refresh menu</button>
  </main>
  <script>
    const get = id => document.getElementById(id);
    const dish = get("dish"), send = get("send"), refresh = get("refresh");
    const result = get("result"), state = get("menuState");
    const money = paise => "₹" + (paise / 100).toFixed(2);
    let uncertain = false;

    async function loadMenu() {
      refresh.disabled = send.disabled = true;
      state.textContent = "Loading menu…";
      dish.replaceChildren();
      try {
        const response = await fetch("/api/items", { cache: "no-store" });
        if (!response.ok) throw new Error("Menu unavailable");
        const items = await response.json();
        for (const item of items) {
          const label = item.name + " · " + money(item.price_paise)
                      + " · " + item.stock + " available";
          dish.add(new Option(label, item.id));
        }
        state.textContent = items.length ? "Menu loaded." : "Sold out today.";
        send.disabled = uncertain || items.length === 0;
      } catch {
        dish.replaceChildren();
        state.textContent = "Cannot load menu. Try Refresh menu.";
      } finally {
        refresh.disabled = false;
      }
    }

    get("order").addEventListener("submit", async event => {
      event.preventDefault();
      if (send.disabled) return;
      send.disabled = refresh.disabled = true;
      result.textContent = "Submitting…";
      try {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            item_id: Number(dish.value),
            quantity: get("qty").valueAsNumber
          })
        });
        const data = await response.json();
        if (response.status === 201) {
          result.textContent = "Order #" + data.order_id + " · " + money(data.total_paise);
        } else if ([404, 409, 422].includes(response.status)) {
          result.textContent = data.detail;
        } else {
          throw new Error("Unexpected response");
        }
      } catch {
        uncertain = true;
        result.textContent = "Order status unknown. Check with the counter before retrying.";
      }
      await loadMenu();
    });

    refresh.addEventListener("click", loadMenu);
    loadMenu();
  </script>
</body>
</html>
```

**Why two status messages?** A successful purchase can be followed by a failed menu refresh. If both operations share one message, the customer may see an error and buy twice. The receipt stays visible while the menu reloads. On an uncertain result the submit button stays disabled for this page instance. A reload resets that safeguard. Production systems need durable duplicate protection and a way to look up the original request.

#### 5. Run it and collect evidence

From your project folder, run `python -m uvicorn main:app --host 127.0.0.1 --port 8000`. Open [the lunch counter](http://127.0.0.1:8000/) through the server. Opening index.html directly skips the server origin the relative URLs depend on.

Use a fresh lab folder for the sequence below. Open the browser's Network panel and write your predicted status, stock and number of receipts before each action.

1. Open two tabs before ordering. In both tabs select Idli. Submit in tab A only. Look for POST 201 followed by GET 200. The receipt should show ₹25.00.
2. Without refreshing tab B, submit its old selection. Expect 409 and a refreshed list with only tea. Which tab had incorrect information when it loaded?
3. In [the API explorer](http://127.0.0.1:8000/docs), submit quantity 0 for tea. The browser form would have stopped you earlier. Confirm that the API independently returns 422. Try item 99 with quantity 1 for a 404.
4. Order three teas in tab A. Confirm a ₹45.00 receipt and a sold-out message. Reload the page. Does the empty state survive?
5. Stop the server with Ctrl+C. Use Refresh menu on the still-open page. Compare this failure with the successful empty list in step 4. Restart the server and refresh the menu again.

Save this independent inspection as **inspect_orders.py** beside main.py. Run `python inspect_orders.py` from that folder. The connection opens the existing database read-only.

```python local
import sqlite3
from contextlib import closing

with closing(sqlite3.connect("file:shop.sqlite3?mode=ro", uri=True)) as db:
    print(db.execute("SELECT id, stock FROM items ORDER BY id").fetchall())
    print(db.execute("SELECT item_id, qty, total FROM orders ORDER BY id").fetchall())
```

After the sequence, expect `[(1, 0), (2, 0)]` and `[(2, 1, 2500), (1, 3, 4500)]`. Each failed order should leave the database unchanged. To repeat from scratch, copy only main.py, index.html and inspect_orders.py into another empty folder.

#### 6. Debug the boundary

**Why did fetch reach the success path on a 409?** A completed HTTP exchange gives fetch a Response even when the server refuses a request. Check the status before displaying a receipt. Network failures can reject the promise. An interrupted response alone cannot tell you whether the database committed.

**Why does the same code fail on a separate frontend port?** An origin includes scheme, host and port. The current relative URLs always target the page's own origin. Moving the page to port 5173 means a relative request goes to 5173. First check the actual request URL.

| Observation | What to investigate |
| --- | --- |
| Frontend server returns HTML for /api/items | Configure a development proxy for /api or target the API origin explicitly |
| OPTIONS reaches the API but no POST follows | For a cross-origin JSON POST the browser can preflight the request. Check the permitted frontend origin, method and headers. |
| POST returns 422 | Inspect the JSON fields and types. Verify that quantity is a number. |
| GET returns 200 and an empty array | The request worked. Check stock before changing the network code. |

If adding cookie sessions later, cross-origin fetch may require `credentials: "include"`, an explicit permitted origin and credential support on the server. Cookie policy still applies. Keep framework CSRF protection and enforce authorization on every private operation. CORS governs browser access to responses and cannot establish user identity.

**Local scope** — This example has no accounts, payment, private receipt lookup or automatic retry. Keep it on loopback with fictional data. The two-tab exercise demonstrates stale reads. It does not measure production capacity.

#### 7. Independent assessment · Workshop seats

Close the worked files. A school offers workshops with limited seats. A student may reserve one or two seats. The schedule should keep full workshops visible but disable booking for them.

- Sketch the API before coding. Define the request, success response and error behavior. Decide which facts the browser may supply.
- Build the page and database in a new folder. Make the schedule usable by keyboard and announce changes without relying on colour.
- Use two tabs to demonstrate the last-seat conflict. Show both the Network panel and the saved records.
- Simulate an unavailable schedule and explain why the page must distinguish failure from zero scheduled workshops.
- Change the maximum seats per booking to three. Show exactly which checks need updating and why a change in the browser alone is insufficient.

**Pass when** you can build without the worked code, prove that two requests for the last seat create only one reservation, and explain how to recover if the confirmation response disappears.

**Recall tomorrow** — Draw the request path from memory. Mark the moment stock becomes durable. Which browser events prove that the server received the request? Which prove that the customer saw the result?

**References**

- [MDN · Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [FastAPI · Handling errors](https://fastapi.tiangolo.com/tutorial/handling-errors/) and [cross-origin requests](https://fastapi.tiangolo.com/tutorial/cors/)
- [SQLite · Transactions](https://www.sqlite.org/lang_transaction.html)

#### Go deeper: Practice ladder

Five problems, easy to hard. Try each one from a blank editor before you open a hint.

**→ Challenge: Search Payload**

**→ Challenge: Response Banner**

**→ Challenge: Page Envelope**

**→ Challenge: Request Patches**

**→ Challenge: Stale Reply Guard**

### Fullstack Checklist

| Layer | Tool | What It Does |
|-------|------|--------------|
| Backend | FastAPI + Pydantic | API endpoints + validation |
| Auth | python-jose + passlib | JWT tokens + password hashing |
| Database | SQLAlchemy + SQLite/Postgres | ORM models + migrations |
| Frontend | Jinja2 / htmx (or Vue/React) | Server-rendered UI or SPA |
| Bridge | httpx / requests + CORS | HTTP communication + security |
| Errors | Structured JSON + Python try/catch | Consistent error UX |
| Deploy | Docker Compose | One command: everything runs |

---

**→ Challenge: Chapter 16 Knowledge Check — The Fullstack Bridge**

## Chapter 17 — Caching & Background Jobs

**Backend workshop** — Experiment with expiry and retries before starting a real worker thread. [Caches and workers](./backend/index.html#17) · [Background report queue](./backend/index.html#jobs)

Concepts in this chapter: `functools.lru_cache`, Redis basics, cache-aside pattern, cache invalidation, `BackgroundTasks` (FastAPI), Celery task queues, idempotency

### Lab 17.1 — In-Process Caching

`lru_cache` memoizes pure functions in memory — the simplest cache available:

```python
from functools import lru_cache

@lru_cache(maxsize=128)
def expensive_render(word: str, style: str) -> str:
    # simulate slow work
    return ascii_canvas(word)
```

Cache stats and manual clearing:

```python
expensive_render.cache_info()   # CacheInfo(hits=3, misses=1, maxsize=128, currsize=1)
expensive_render.cache_clear()  # reset the cache
```

**Mini-Lab:** Add `@lru_cache` to a function that computes canvas dimensions from a word, and verify with `cache_info()` that repeated calls hit the cache.

**Local practice — Cache Layer**

Clear the cache and request dimensions for "Sky", "Sky" and "Ocean". Check cache_info for one hit and two misses. Clear it again and verify the next lookup misses.

### Lab 17.2 — Redis: The Distributed Cache

`lru_cache` only lives in one process — Redis shares a cache across every worker:

```python local
import redis
import json

r = redis.Redis(host="localhost", port=6379, decode_responses=True)

def get_gallery(user_id: int) -> list[dict]:
    key = f"gallery:{user_id}"
    cached = r.get(key)
    if cached:
        return json.loads(cached)

    data = query_gallery_from_db(user_id)
    r.setex(key, 60, json.dumps(data))  # cache for 60 seconds
    return data

def invalidate_gallery(user_id: int) -> None:
    r.delete(f"gallery:{user_id}")
```

This is the **cache-aside pattern**: check cache → miss → load from source → write back → next read hits cache. Always invalidate on writes.

**Mini-Lab:** Wrap `get_gallery` in a Redis cache-aside pattern with a 60-second TTL, and call `invalidate_gallery` whenever a canvas is created or deleted.

**Local practice — Redis Cache**

On a local test Redis instance, request the same gallery twice and count database reads. Expect one read. Add a canvas, invalidate its gallery key and verify the next request performs a fresh read.

### Lab 17.3 — Background Jobs: BackgroundTasks & Celery

FastAPI's `BackgroundTasks` handles lightweight, fire-and-forget work after a response is sent:

```python local
from fastapi import BackgroundTasks

def send_confirmation_email(email: str, canvas_id: int):
    print(f"Emailing {email}: canvas {canvas_id} created")

@app.post("/api/canvases")
def create_canvas(req: CanvasRequest, background_tasks: BackgroundTasks):
    canvas = save_canvas(req)
    background_tasks.add_task(send_confirmation_email, current_user_email, canvas.id)
    return canvas
```

For heavier or distributed work (retries, scheduling, multiple workers), use Celery with a broker like Redis:

```python local
from celery import Celery

celery_app = Celery("gallery", broker="redis://localhost:6379/0")

@celery_app.task
def render_thumbnail(canvas_id: int):
    canvas = load_canvas(canvas_id)
    thumbnail = generate_thumbnail(canvas)
    save_thumbnail(canvas_id, thumbnail)

# Enqueue from the API:
render_thumbnail.delay(canvas.id)
```

**Mini-Lab:** Use `BackgroundTasks` to log every canvas creation to a file, and a Celery task to generate a thumbnail asynchronously after creation.

**Local practice — Job Queue**

Use a test worker and a temporary log file. Create a canvas and capture its ID. Verify that the response returns before thumbnail generation finishes, then check that both the log and thumbnail refer to the same ID.

### Animlab: Async Gallery Pipeline

Combine everything: cache the gallery listing in Redis with a short TTL, invalidate it on every write, and queue thumbnail generation through Celery so the API responds instantly while heavy work happens in the background.

```python local
@app.post("/api/canvases", status_code=201)
def create_canvas(req: CanvasRequest, background_tasks: BackgroundTasks):
    canvas = save_canvas(req)
    invalidate_gallery(current_user.id)
    render_thumbnail.delay(canvas.id)
    background_tasks.add_task(send_confirmation_email, current_user.email, canvas.id)
    return canvas
```

**Local practice — Async Gallery Pipeline**

Prime the cache for two fictional users. Add one canvas for the first user. Verify only their listing changes, exactly one thumbnail task is queued and the other user's cached listing stays intact. Use a fake mail sender.

---

## Chapter 18 — API Design at Scale

**Backend workshop** — Practise cursor pagination, conditional reads and conflict handling. [API contracts](./backend/index.html#18)

Concepts in this chapter: limit/offset pagination, cursor pagination, API versioning, OpenAPI customization, rate limiting, idempotency keys

### Lab 18.1 — Pagination

Limit/offset is simple but drifts on inserts; cursor pagination is stable for feeds:

```python local
# Limit/offset:
@app.get("/api/canvases")
def list_canvases(limit: int = 20, offset: int = 0, db: Session = Depends(get_db)):
    items = db.query(Canvas).offset(offset).limit(limit).all()
    total = db.query(Canvas).count()
    return {"items": items, "total": total, "limit": limit, "offset": offset}

# Cursor-based (stable under concurrent writes):
@app.get("/api/canvases/feed")
def feed(cursor: int | None = None, limit: int = 20, db: Session = Depends(get_db)):
    query = db.query(Canvas).order_by(Canvas.id.desc())
    if cursor:
        query = query.filter(Canvas.id < cursor)
    items = query.limit(limit).all()
    next_cursor = items[-1].id if items else None
    return {"items": items, "next_cursor": next_cursor}
```

**Mini-Lab:** Add cursor-based pagination to `/api/canvases`, returning a `next_cursor` the client can pass back for the following page.

**Local practice — Pager**

Seed five records with IDs 1 through 5 and request pages of size two in descending order. Follow each cursor. Expect [5, 4], [3, 2] and [1], with no duplicates and no next cursor after the final page.

### Lab 18.2 — Versioning & OpenAPI Docs

URL-path versioning keeps old clients working while you evolve the API:

```python local
from fastapi import APIRouter

v1 = APIRouter(prefix="/api/v1", tags=["v1"])
v2 = APIRouter(prefix="/api/v2", tags=["v2"])

@v1.get("/canvases/{id}")
def get_canvas_v1(id: int):
    return {"id": id, "title": "..."}

@v2.get("/canvases/{id}")
def get_canvas_v2(id: int):
    return {"id": id, "title": "...", "created_at": "...", "tags": []}

app.include_router(v1)
app.include_router(v2)
```

Customize the generated docs with descriptions and examples:

```python local
app = FastAPI(
    title="Canvas Gallery API",
    version="2.0.0",
    description="ASCII art gallery service",
)
```

**Mini-Lab:** Version the canvas API to `v2` by adding a new optional `tags` field, while keeping `v1` responses unchanged for existing clients.

**Local practice — Version Control**

Request one record through versions 1 and 2 of the API. Compare the results. The original version should have no tags key, while the new version should return an empty list when tags are omitted.

### Lab 18.3 — Rate Limiting & Idempotency

Protect endpoints from abuse with per-user rate limits, backed by Redis so it works across multiple server instances:

```python local
import time

def check_rate_limit(user_id: int, limit: int = 10, window: int = 60) -> bool:
    key = f"ratelimit:{user_id}"
    current = r.incr(key)
    if current == 1:
        r.expire(key, window)
    return current <= limit

@app.post("/api/canvases")
def create_canvas(req: CanvasRequest, current_user: User = Depends(get_current_user)):
    if not check_rate_limit(current_user.id):
        raise HTTPException(status_code=429, detail="Rate limit exceeded")
    return save_canvas(req)
```

Idempotency keys prevent duplicate work when a client retries a request:

```python local
@app.post("/api/canvases")
def create_canvas(req: CanvasRequest, idempotency_key: str = Header(...)):
    existing = r.get(f"idem:{idempotency_key}")
    if existing:
        return json.loads(existing)
    result = save_canvas(req)
    r.setex(f"idem:{idempotency_key}", 3600, json.dumps(result))
    return result
```

**Mini-Lab:** Add per-user rate limiting (10 requests/minute) to canvas creation, and support an `Idempotency-Key` header so retried POSTs don't create duplicates.

**Local practice — Rate Limiter**

Use a controllable clock. Repeat one creation with the same idempotency key and verify only one row exists. Separately, send eleven distinct requests in a minute with a limit of ten. Expect HTTP 429 on the last request.

### Animlab: Public API Gateway

Combine pagination, versioning, rate limiting, and idempotency into a public-facing canvas API ready for external developers.

```python local
@v2.get("/canvases")
def list_canvases_v2(cursor: int | None = None, limit: int = 20,
                      current_user: User = Depends(get_current_user)):
    if not check_rate_limit(current_user.id, limit=100, window=60):
        raise HTTPException(status_code=429, detail="Rate limit exceeded")
    # cursor pagination logic here
```

**Local practice — Public API Gateway**

Test a versioned gallery route with a two-item page size. Verify a retried creation returns the same ID, paginated reads contain it once and exhausting one user's quota leaves another user's requests unaffected.

---

## Chapter 19 — Observability & Monitoring

**Backend workshop** — Turn raw events into useful metrics, then expose a health endpoint. [Signals and logs](./backend/index.html#19) · [Service health monitor](./backend/index.html#health)

Concepts in this chapter: liveness/readiness probes, Prometheus metrics, OpenTelemetry tracing, structured error tracking

### Lab 19.1 — Health & Readiness Probes

Liveness answers "is the process alive?"; readiness answers "can it serve traffic right now?":

```python local
@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/ready")
def ready(db: Session = Depends(get_db)):
    try:
        db.execute("SELECT 1")
        r.ping()
    except Exception:
        raise HTTPException(status_code=503, detail="Not ready")
    return {"status": "ready"}
```

**Mini-Lab:** Add a `/ready` endpoint that checks both database and Redis connectivity, returning `503` if either dependency is down.

**Local practice — Probe Builder**

Stub the database and cache checks. Expect readiness status 200 when both pass and 503 when either fails. Confirm the liveness endpoint still answers while a dependency is unavailable.

### Lab 19.2 — Metrics with Prometheus

Expose request counts and latency histograms for scraping:

```python local
from prometheus_fastapi_instrumentator import Instrumentator

Instrumentator().instrument(app).expose(app)
# GET /metrics now returns Prometheus-formatted counters and histograms
```

Custom application metrics:

```python local
from prometheus_client import Counter

canvases_created = Counter("canvases_created_total", "Total canvases created")

@app.post("/api/canvases")
def create_canvas(req: CanvasRequest):
    canvas = save_canvas(req)
    canvases_created.inc()
    return canvas
```

**Mini-Lab:** Expose request-count and latency metrics at `/metrics`, plus a custom counter for canvases created.

**Local practice — Metrics Exporter**

Use an isolated metrics registry. Send three requests including one successful creation. Compare counter deltas before and after the run. Expect three requests, one creation and three recorded durations.

### Lab 19.3 — Distributed Tracing

OpenTelemetry traces a request across function calls and services:

```python local
from opentelemetry import trace

tracer = trace.get_tracer(__name__)

def render_canvas(word: str) -> str:
    with tracer.start_as_current_span("render_canvas") as span:
        span.set_attribute("word", word)
        result = ascii_canvas(word)
        span.set_attribute("output_length", len(result))
        return result
```

**Mini-Lab:** Add a trace span around the canvas render function and export spans to the console to see the timing breakdown.

**Local practice — Trace It**

Use a console or in-memory span exporter. Run one render and inspect its trace. Check that the render span shares the request trace ID and records a start and end time.

### Animlab: Observable Canvas Service

Combine health checks, Prometheus metrics, and tracing so the canvas service is fully visible to an operator watching it in production.

```python local
@app.get("/ready")
def ready(db: Session = Depends(get_db)):
    with tracer.start_as_current_span("readiness_check"):
        # check db + redis, increment health-check counter
        ...
```

**Local practice — Observable Service**

Stop a simulated dependency and issue a request. Collect a failing readiness response, an increased error counter and one trace for the failure. Restore the dependency and verify readiness recovers.

---

## Chapter 20 — Environments, Packaging & Tooling

**Backend workshop** — Check configuration precedence and dependency order. [Runtime settings](./backend/index.html#20)

Concepts in this chapter: `venv`, `uv`/`poetry`, `ruff`, `mypy` configuration, `pre-commit`, dependency pinning, `.env` management

### Lab 20.1 — Virtual Environments

Every project gets an isolated environment so dependencies never collide:

```bash
python -m venv .venv
source .venv/bin/activate      # macOS/Linux
.venv\Scripts\activate         # Windows

pip install fastapi sqlalchemy
pip freeze > requirements.txt
```

**Mini-Lab:** Create an isolated virtual environment for the canvas project, install its dependencies, and freeze them into `requirements.txt`.

**Local practice — Env Isolation**

In a new project folder, create a virtual environment. Record the Python executable path, install the example dependencies and freeze them. Recreate the environment in a second directory and run the same import checks.

### Lab 20.2 — Modern Tooling: uv, ruff, mypy

`uv` installs dependencies dramatically faster than pip; `ruff` lints and formats; `mypy` type-checks:

```bash
uv venv
uv pip install -r requirements.txt
ruff check .
ruff format .
mypy app/
```

Configure them once in `pyproject.toml`:

```toml
[tool.ruff]
line-length = 100
select = ["E", "F", "I"]

[tool.mypy]
strict = true
python_version = "3.12"
```

**Mini-Lab:** Set up `ruff` and `mypy` configuration for the canvas project and fix every issue they report.

**Local practice — Tooling Setup**

Add one unused import and a mismatched return annotation to a disposable example. Run Ruff and mypy. Confirm each tool flags the relevant line, then correct the file and rerun both tools.

### Lab 20.3 — pre-commit Hooks

Catch problems before they're ever committed:

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.5.0
    hooks:
      - id: ruff
      - id: ruff-format
  - repo: local
    hooks:
      - id: pytest
        name: pytest
        entry: pytest
        language: system
        pass_filenames: false
```

```bash
pre-commit install
pre-commit run --all-files
```

**Mini-Lab:** Add a pre-commit hook that blocks a commit if `ruff` fails or any test fails.

**Local practice — Guard the Gate**

In a scratch project, run pre-commit against a file containing a lint error, then against a failing test. Each run should exit with a nonzero status. Fix both and check that the hooks pass.

### Animlab: Developer Experience Kit

Package a complete setup so any new contributor can clone the repo and be productive in minutes — isolated environment, fast installs, linting, type-checking, and pre-commit all wired together.

```bash
# One command to set up everything:
make setup
# → creates venv, installs deps via uv, installs pre-commit hooks
```

**Local practice — Developer Experience Kit**

Start from a fresh local copy of the practice project. Run the documented setup command twice. Verify the same environment can run lint, type checks and tests after both runs. Record any missing setup step.

### Lab 20.4 — Git Essentials

Every software job uses **Git**: it records each change, lets several people work at once, and lets you undo mistakes. GitHub, GitLab and Bitbucket host Git projects online.

| Word | Means |
|---|---|
| Repository (repo) | a project folder whose history Git tracks |
| Commit | a saved snapshot with a message |
| Branch | a separate line of work; `main` is the shared one |
| Remote | the copy on GitHub (usually called `origin`) |
| Pull request (PR) | "please review my branch and merge it into main" |
| Merge conflict | two changes touched the same lines; you choose the result |

**The daily loop** (in a terminal, inside your project folder):

```bash
git clone https://github.com/you/shop-api.git
cd shop-api
git switch -c fix-coupon-case          # new branch for one change
# ... edit files, run the tests ...
git status                             # what changed?
git diff                               # the exact lines
git add app/coupons.py tests/test_coupons.py
git commit -m "Accept coupon codes in any letter case"
git push -u origin fix-coupon-case     # then open a pull request on GitHub
```

After the PR is reviewed and merged:

```bash
git switch main
git pull                               # get everyone's latest work
git branch -d fix-coupon-case
```

**Undo safely.**

| Situation | Command |
|---|---|
| Throw away my edits to one file (not committed) | `git restore app.py` |
| Unstage a file I added by mistake | `git restore --staged app.py` |
| Fix the last commit message (not pushed yet) | `git commit --amend` |
| Undo a commit that is already pushed | `git revert <commit>` (adds a new commit) |
| See history | `git log --oneline --graph` |

**What never goes into Git.** Put these in a `.gitignore` file:

```text
.venv/
__pycache__/
.env
*.sqlite3
.pytest_cache/
```

**Good commit messages** say what changed and why, in one line: "Reject zero-quantity orders", not "fix" or "changes".

> [!mistake]
> - Committing `.env` with passwords. Once pushed, assume the secret is leaked: change it.
> - `git push --force` on a shared branch erases other people's work.
> - Huge commits that mix five changes. Small commits are easy to review and to revert.
> - Working on `main` directly. Use a branch per change.

> [!ivlothaan]
> Branch, change, test, commit, push, pull request, merge, pull. `.gitignore` keeps secrets and junk out.

> [!try]
> Make a folder, `git init`, commit a `hello.py`, change it, and use `git diff` and `git log --oneline` to see both versions.

---

# Unit 6 · Django Path (Ch 21–24)
<!-- STATUS: DONE -->

The same Canvas Gallery app from Unit 4/5, rebuilt on Django — a side-by-side second path to backend mastery.
Prerequisites: Ch 6 (OOP), Ch 10 (SQL & ORM concepts), Ch 12 (FastAPI, for comparison).

---

## Chapter 21 — Django Fundamentals

**Backend workshop** — Build small view helpers and start a local Django app. [Django view logic](./backend/index.html#21) · [Django library](./backend/index.html#shelf)
<!-- STATUS: DONE -->

### 21.1 Project & App Structure
<!-- STATUS: DONE -->

#### Lesson

Django separates a **project** (site-wide config) from **apps** (self-contained features). One project can contain many apps.

```bash
pip install django --break-system-packages
django-admin startproject canvasgallery
cd canvasgallery
python manage.py startapp canvases
```

This generates:

```
canvasgallery/
    manage.py
    canvasgallery/
        settings.py      # site-wide config: DB, installed apps, middleware
        urls.py           # root URL routing
        wsgi.py / asgi.py # deployment entry points
    canvases/
        models.py         # ORM models (like SQLAlchemy models in Ch 10)
        views.py           # request handlers (like FastAPI route functions)
        urls.py             # app-specific routes (you create this)
        admin.py             # register models for the free admin UI
```

Register the app in `settings.py`:

```python
# canvasgallery/settings.py
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "canvases",  # your app
]
```

#### Exercise 21.1 — Scaffold the Canvas Gallery Project

Create a Django project named `canvasgallery` with one app `canvases`. Register the app in `INSTALLED_APPS`. Run `python manage.py runserver` and confirm the default welcome page loads.

<details>
<summary>Solution</summary>

```bash
django-admin startproject canvasgallery
cd canvasgallery
python manage.py startapp canvases
```
```python
# canvasgallery/settings.py
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "canvases",
]
```
```bash
python manage.py runserver
# visit http://127.0.0.1:8000/
```
</details>

---

### 21.2 URLs & Views
<!-- STATUS: DONE -->

#### Lesson

Django views come in two flavors. **Function-based views (FBVs)** are the direct FastAPI equivalent:

```python local
# canvases/views.py
from django.http import JsonResponse

def health_check(request):
    return JsonResponse({"status": "ok"})

def get_canvas(request, canvas_id):
    if canvas_id < 1:
        return JsonResponse({"detail": "Canvas not found"}, status=404)
    return JsonResponse({"id": canvas_id})
```

**Class-based views (CBVs)** group related HTTP methods into one class — useful once a resource needs GET, POST, PUT, DELETE all handled together:

```python local
from django.views import View

class CanvasDetailView(View):
    def get(self, request, canvas_id):
        return JsonResponse({"id": canvas_id})

    def delete(self, request, canvas_id):
        return JsonResponse({"deleted": canvas_id})
```

Wire up URLs in two layers — app-level, then included from the project root:

```python local
# canvases/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path("health/", views.health_check),
    path("canvases/<int:canvas_id>/", views.get_canvas),
]
```

```python local
# canvasgallery/urls.py
from django.urls import path, include

urlpatterns = [
    path("", include("canvases.urls")),
]
```

Compare to FastAPI's `@app.get("/canvases/{canvas_id}")`: Django's `<int:canvas_id>` in the path converter does the same type conversion job as FastAPI's type hint.

#### Exercise 21.2 — Health & Canvas Routes

Build `health_check` (returns `{"status": "ok"}`) and `get_canvas` (returns `{"id": canvas_id}`, 404 if `< 1`) as FBVs, wired through `canvases/urls.py` included into the project root.

<details>
<summary>Solution</summary>

```python local
# canvases/views.py
from django.http import JsonResponse

def health_check(request):
    return JsonResponse({"status": "ok"})

def get_canvas(request, canvas_id):
    if canvas_id < 1:
        return JsonResponse({"detail": "Canvas not found"}, status=404)
    return JsonResponse({"id": canvas_id})
```
```python local
# canvases/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path("health/", views.health_check),
    path("canvases/<int:canvas_id>/", views.get_canvas),
]
```
```python local
# canvasgallery/urls.py
from django.urls import path, include
urlpatterns = [path("", include("canvases.urls"))]
```
</details>

---

### 21.3 Templates
<!-- STATUS: DONE -->

#### Lesson

Django's template engine renders server-side HTML — no separate frontend build step needed for simple apps.

```python local
# canvases/views.py
from django.shortcuts import render

def gallery_page(request):
    canvases = [{"title": "Sunset", "style": "abstract"}, {"title": "Ocean", "style": "realism"}]
    return render(request, "canvases/gallery.html", {"canvases": canvases})
```

```html
<!-- canvases/templates/canvases/gallery.html -->
<h1>Canvas Gallery</h1>
<ul>
  {% for canvas in canvases %}
    <li>{{ canvas.title }} — {{ canvas.style }}</li>
  {% endfor %}
</ul>
```

`{% %}` tags handle logic (loops, conditionals); `{{ }}` interpolates values. Templates auto-escape HTML by default — a key XSS defense (Ch 14) you get for free.

#### Exercise 21.3 — Django Canvas Skeleton

Add a `gallery_page` view rendering a hard-coded list of 3 canvases in a template, looping with `{% for %}` and showing "No canvases yet" if the list is empty (`{% empty %}`).

<details>
<summary>Solution</summary>

```python
def gallery_page(request):
    canvases = [
        {"title": "Sunset", "style": "abstract"},
        {"title": "Ocean", "style": "realism"},
        {"title": "Forest", "style": "impressionist"},
    ]
    return render(request, "canvases/gallery.html", {"canvases": canvases})
```
```html
<h1>Canvas Gallery</h1>
<ul>
  {% for canvas in canvases %}
    <li>{{ canvas.title }} — {{ canvas.style }}</li>
  {% empty %}
    <li>No canvases yet.</li>
  {% endfor %}
</ul>
```
</details>

#### Challenges — Ch 21
<!-- STATUS: DONE -->
- [x] Project Scaffold — 21.1
- [x] URL Router — 21.2
- [x] Template Renderer — 21.3
- [x] Django Canvas Skeleton — 21.3

---

## Chapter 22 — Django Models & the ORM vs SQLAlchemy

**Backend workshop** — Predict the result of each query and create a real model. [Model queries](./backend/index.html#22) · [Django library](./backend/index.html#shelf)
<!-- STATUS: DONE -->

### 22.1 Models & Migrations
<!-- STATUS: DONE -->

#### Lesson

Django models are declarative, like SQLAlchemy models from Ch 10 — but migrations are generated automatically from model changes, no separate Alembic step needed.

```python local
# canvases/models.py
from django.db import models

class Canvas(models.Model):
    title = models.CharField(max_length=80)
    width = models.PositiveIntegerField()
    height = models.PositiveIntegerField()
    style = models.CharField(max_length=40, default="abstract")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
```

```bash
python manage.py makemigrations   # generates the migration file from model diff
python manage.py migrate          # applies it to the database
```

**vs. SQLAlchemy (Ch 10):** SQLAlchemy separates model definition from migration generation (Alembic autogenerate diffs against the DB). Django bakes both into one workflow — faster to iterate, less explicit about what SQL actually runs. Trade-off: SQLAlchemy gives finer control over complex schema changes; Django's migrations are simpler for the 90% case.

#### Exercise 22.1 — Canvas Model & Migration

Define a `Canvas` model matching the fields above. Run `makemigrations` and `migrate`. Confirm the table exists via `python manage.py dbshell` or `python manage.py shell` + `Canvas.objects.create(...)`.

<details>
<summary>Solution</summary>

```python local
from django.db import models

class Canvas(models.Model):
    title = models.CharField(max_length=80)
    width = models.PositiveIntegerField()
    height = models.PositiveIntegerField()
    style = models.CharField(max_length=40, default="abstract")
    created_at = models.DateTimeField(auto_now_add=True)
```
```bash
python manage.py makemigrations canvases
python manage.py migrate
python manage.py shell
>>> from canvases.models import Canvas
>>> Canvas.objects.create(title="Sunset", width=200, height=100)
```
</details>

---

### 22.2 QuerySets & Relationships
<!-- STATUS: DONE -->

#### Lesson

QuerySets are Django's ORM query builder — lazy, chainable, close cousin of SQLAlchemy's `select()`:

```python local
Canvas.objects.all()
Canvas.objects.filter(style="abstract")
Canvas.objects.filter(width__gt=100).order_by("-created_at")
Canvas.objects.get(id=1)          # raises DoesNotExist if missing
Canvas.objects.filter(style="abstract").count()
```

Relationships mirror SQL foreign keys:

```python local
class Artist(models.Model):
    name = models.CharField(max_length=80)

class Canvas(models.Model):
    title = models.CharField(max_length=80)
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name="canvases")
```

```python local
artist = Artist.objects.get(name="Alice")
artist.canvases.all()          # reverse relation via related_name
Canvas.objects.select_related("artist")   # avoids N+1 (see Ch 24.2)
```

#### Exercise 22.2 — Artist/Canvas Relationship

Add an `Artist` model with `name`. Add a `ForeignKey` from `Canvas` to `Artist`. Write a QuerySet that returns all canvases by artists named "Alice", ordered by newest first.

<details>
<summary>Solution</summary>

```python local
class Artist(models.Model):
    name = models.CharField(max_length=80)

class Canvas(models.Model):
    title = models.CharField(max_length=80)
    width = models.PositiveIntegerField()
    height = models.PositiveIntegerField()
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name="canvases")
    created_at = models.DateTimeField(auto_now_add=True)
```
```python local
Canvas.objects.filter(artist__name="Alice").order_by("-created_at")
```
</details>

---

### 22.3 Django Admin
<!-- STATUS: DONE -->

#### Lesson

Register a model and get a full CRUD UI for free — no view, template, or serializer code:

```python local
# canvases/admin.py
from django.contrib import admin
from .models import Canvas, Artist

@admin.register(Canvas)
class CanvasAdmin(admin.ModelAdmin):
    list_display = ("title", "artist", "style", "created_at")
    list_filter = ("style",)
    search_fields = ("title",)

admin.site.register(Artist)
```

```bash
python manage.py createsuperuser
python manage.py runserver
# visit /admin/
```

This is one of Django's biggest wins over FastAPI: internal tools and quick data fixes need zero custom code.

#### Exercise 22.3 — Admin Console for Canvas Gallery

Register `Canvas` and `Artist` in admin. Customize `CanvasAdmin` with `list_display` showing title, artist, style; add `list_filter` on style and `search_fields` on title. Create a superuser and confirm you can create/edit canvases through `/admin/`.

<details>
<summary>Solution</summary>

```python local
from django.contrib import admin
from .models import Canvas, Artist

@admin.register(Canvas)
class CanvasAdmin(admin.ModelAdmin):
    list_display = ("title", "artist", "style", "created_at")
    list_filter = ("style",)
    search_fields = ("title",)

admin.site.register(Artist)
```
</details>

#### Challenges — Ch 22
<!-- STATUS: DONE -->
- [x] Model Migration — 22.1
- [x] QuerySet Explorer — 22.2
- [x] Admin Console — 22.3
- [x] Django Data Layer — 22.1–22.3 combined

---

## Chapter 23 — Django REST Framework

**Backend workshop** — Validate incoming data and test a local REST collection. [REST responses](./backend/index.html#23) · [Django library](./backend/index.html#shelf)
<!-- STATUS: DONE -->

### 23.1 Serializers vs Pydantic
<!-- STATUS: DONE -->

#### Lesson

DRF's `Serializer` does what a Pydantic model does in FastAPI (Ch 12.2): validate input, shape output.

```bash
pip install djangorestframework --break-system-packages
```

```python local
# canvases/serializers.py
from rest_framework import serializers
from .models import Canvas

class CanvasSerializer(serializers.ModelSerializer):
    class Meta:
        model = Canvas
        fields = ["id", "title", "width", "height", "style", "created_at"]

    def validate_width(self, value):
        if value <= 0 or value > 500:
            raise serializers.ValidationError("width must be between 1 and 500")
        return value
```

`ModelSerializer` auto-generates fields from the model (like `CanvasCreate` mirroring your DB model in Ch 10/12). Custom `validate_<field>` methods are the DRF equivalent of Pydantic's `Field(gt=0, le=500)`.

#### Exercise 23.1 — Canvas Serializer

Build a `CanvasSerializer` with fields matching the model, plus a `validate_title` that rejects empty/whitespace-only titles.

<details>
<summary>Solution</summary>

```python local
class CanvasSerializer(serializers.ModelSerializer):
    class Meta:
        model = Canvas
        fields = ["id", "title", "width", "height", "style", "created_at"]

    def validate_title(self, value):
        if not value.strip():
            raise serializers.ValidationError("title cannot be empty")
        return value
```
</details>

---

### 23.2 ViewSets & Routers
<!-- STATUS: DONE -->

#### Lesson

A `ModelViewSet` gives you full CRUD (list, retrieve, create, update, delete) from one class — the DRF equivalent of writing all five FastAPI routes by hand:

```python local
# canvases/views.py
from rest_framework import viewsets
from .models import Canvas
from .serializers import CanvasSerializer

class CanvasViewSet(viewsets.ModelViewSet):
    queryset = Canvas.objects.all()
    serializer_class = CanvasSerializer
```

```python local
# canvasgallery/urls.py
from rest_framework.routers import DefaultRouter
from canvases.views import CanvasViewSet

router = DefaultRouter()
router.register("canvases", CanvasViewSet)

urlpatterns = [
    path("api/", include(router.urls)),
]
```

This auto-generates: `GET/POST /api/canvases/`, `GET/PUT/PATCH/DELETE /api/canvases/{id}/` — the exact route table you hand-wrote in Ch 12.1, generated from two classes.

#### Exercise 23.2 — Full CRUD ViewSet

Wire `CanvasViewSet` through a `DefaultRouter` at `/api/`. Confirm via `curl` or the browsable API that GET, POST, PUT, DELETE all work on `/api/canvases/`.

<details>
<summary>Solution</summary>

```python local
class CanvasViewSet(viewsets.ModelViewSet):
    queryset = Canvas.objects.all()
    serializer_class = CanvasSerializer
```
```python local
router = DefaultRouter()
router.register("canvases", CanvasViewSet)
urlpatterns = [path("api/", include(router.urls))]
```
```bash
curl -X POST http://localhost:8000/api/canvases/ -d "title=Sunset&width=100&height=100"
curl http://localhost:8000/api/canvases/
```
</details>

---

### 23.3 Authentication & Permissions
<!-- STATUS: DONE -->

#### Lesson

DRF permission classes are the ViewSet-level equivalent of FastAPI's `Depends(require_api_key)` from Ch 12.2:

```python local
from rest_framework.permissions import IsAuthenticatedOrReadOnly

class CanvasViewSet(viewsets.ModelViewSet):
    queryset = Canvas.objects.all()
    serializer_class = CanvasSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
```

This means: anyone can GET, only authenticated users can POST/PUT/DELETE. For token-based auth:

```python
# settings.py
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.TokenAuthentication",
    ],
}
```

```bash
python manage.py drf_create_token <username>
curl -H "Authorization: Token abc123..." -X POST http://localhost:8000/api/canvases/ ...
```

#### Exercise 23.3 — Locked-Down Canvas API

Add `IsAuthenticatedOrReadOnly` to `CanvasViewSet`. Enable `TokenAuthentication`. Confirm GET works without a token, but POST returns 401 without one and 201 with a valid token.

<details>
<summary>Solution</summary>

```python local
# settings.py
INSTALLED_APPS += ["rest_framework.authtoken"]
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework.authentication.TokenAuthentication"],
}
```
```python local
from rest_framework.permissions import IsAuthenticatedOrReadOnly

class CanvasViewSet(viewsets.ModelViewSet):
    queryset = Canvas.objects.all()
    serializer_class = CanvasSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
```
</details>

#### Challenges — Ch 23
<!-- STATUS: DONE -->
- [x] Serializer Lab — 23.1
- [x] ViewSet Router — 23.2
- [x] API Guard — 23.3
- [x] DRF Canvas API — 23.1–23.3 combined

---

## Chapter 24 — Django Advanced

**Backend workshop** — Follow a request through middleware and reason about database commits. [Django application behavior](./backend/index.html#24) · [Django library](./backend/index.html#shelf)
<!-- STATUS: DONE -->

### 24.1 Middleware & Signals
<!-- STATUS: DONE -->

#### Lesson

**Middleware** wraps every request/response — the Django equivalent of a FastAPI middleware or a chained `Depends()` applied globally:

```python
# canvases/middleware.py
import time

class TimingMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        start = time.time()
        response = self.get_response(request)
        response["X-Response-Time"] = str(time.time() - start)
        return response
```

```python
# settings.py
MIDDLEWARE = [
    # ...defaults...
    "canvases.middleware.TimingMiddleware",
]
```

**Signals** let code react to model events without coupling — e.g., logging every time a Canvas is created:

```python local
# canvases/signals.py
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Canvas

@receiver(post_save, sender=Canvas)
def log_canvas_created(sender, instance, created, **kwargs):
    if created:
        print(f"New canvas created: {instance.title}")
```

#### Exercise 24.1 — Timing Middleware + Creation Signal

Build `TimingMiddleware` that adds an `X-Response-Time` header. Build a `post_save` signal on `Canvas` that logs `"Canvas created: {title}"` only on creation (not updates).

<details>
<summary>Solution</summary>

See lesson code above — both snippets are the complete solution. Remember to register the middleware in `settings.py` and connect signals in `apps.py`'s `ready()` method:

```python local
# canvases/apps.py
class CanvasesConfig(AppConfig):
    def ready(self):
        import canvases.signals
```
</details>

---

### 24.2 Async Views & ORM Performance
<!-- STATUS: DONE -->

#### Lesson

Django supports `async def` views since 4.1, mirroring Ch 13's async patterns:

```python
async def health_check(request):
    return JsonResponse({"status": "ok"})
```

The bigger issue in Django apps is the **N+1 query problem** — looping over a QuerySet and hitting the DB again per item:

```python local
# BAD: 1 query for canvases + N queries for each artist
for canvas in Canvas.objects.all():
    print(canvas.artist.name)   # separate query every iteration

# GOOD: 1 query total, artist data joined in
for canvas in Canvas.objects.select_related("artist"):
    print(canvas.artist.name)   # no extra query
```

`select_related` (for ForeignKey/OneToOne — SQL JOIN) and `prefetch_related` (for ManyToMany/reverse FK — separate batched query) are Django's answer to the same N+1 problem SQLAlchemy solves with `joinedload`/`selectinload` (Ch 10).

#### Exercise 24.2 — Fix the N+1

Given `Canvas.objects.all()` looped with `.artist.name` access inside, rewrite it using `select_related` to collapse it to one query. Verify with `django.db.connection.queries` (in DEBUG mode) that the query count drops.

<details>
<summary>Solution</summary>

```python local
from django.db import connection, reset_queries
from django.conf import settings
settings.DEBUG = True

reset_queries()
canvases = list(Canvas.objects.select_related("artist"))
for c in canvases:
    _ = c.artist.name
print(len(connection.queries))  # should be 1, not 1 + N
```
</details>

---

### 24.3 Testing Django vs pytest
<!-- STATUS: DONE -->

#### Lesson

Django ships `django.test.TestCase` (built on `unittest`), but `pytest-django` lets you use the pytest style from Ch 11:

```bash
pip install pytest-django --break-system-packages
```

```python local
# test_canvases.py
import pytest
from canvases.models import Canvas, Artist

@pytest.mark.django_db
def test_create_canvas():
    artist = Artist.objects.create(name="Alice")
    canvas = Canvas.objects.create(title="Sunset", width=100, height=100, artist=artist)
    assert canvas.id is not None
    assert canvas.artist.name == "Alice"

@pytest.mark.django_db
def test_canvas_api_create(client):
    response = client.post("/api/canvases/", {"title": "Ocean", "width": 100, "height": 100})
    assert response.status_code in (201, 401)  # 401 if auth required, per 23.3
```

`@pytest.mark.django_db` gives each test a clean, rolled-back transaction — same isolation guarantee as Ch 11's fixtures, without writing them yourself.

#### Exercise 24.3 — Django Test Suite

Write pytest-django tests for: creating a `Canvas` directly via the ORM, retrieving it via `Canvas.objects.get`, and hitting the `/api/canvases/` endpoint from Ch 23.2 with the Django test `client`.

<details>
<summary>Solution</summary>

```python local
import pytest
from canvases.models import Canvas, Artist

@pytest.mark.django_db
def test_create_and_retrieve():
    artist = Artist.objects.create(name="Alice")
    Canvas.objects.create(title="Sunset", width=100, height=100, artist=artist)
    fetched = Canvas.objects.get(title="Sunset")
    assert fetched.width == 100

@pytest.mark.django_db
def test_api_list(client):
    response = client.get("/api/canvases/")
    assert response.status_code == 200
```
</details>

---

### Animlab: Decision Matrix — FastAPI vs Django
<!-- STATUS: DONE -->

| | FastAPI | Django |
|---|---|---|
| Best for | High-perf APIs, microservices, async-heavy I/O | Full-featured monoliths, content-heavy sites, fast internal tooling |
| Validation | Pydantic (Ch 12.2) | DRF Serializers (Ch 23.1) |
| ORM | SQLAlchemy — explicit, flexible (Ch 10) | Django ORM — batteries-included, less boilerplate |
| Admin UI | None built-in | Free, auto-generated (Ch 22.3) |
| Async | Native from the start | Supported since 4.1, still maturing |
| Learning curve | Lower to start, more to assemble yourself | Higher to start, more included out of the box |
| Speed to MVP | Fast for pure APIs | Fast for apps needing auth + admin + templates day one |

**Rule of thumb:** choose FastAPI when you're building a lean API or need max async performance; choose Django when you want auth, admin, and an ORM working together immediately with minimal setup — especially for internal tools or content-driven apps.

#### Challenges — Ch 24
<!-- STATUS: DONE -->
- [x] Middleware & Signals — 24.1
- [x] Async & N+1 Fix — 24.2
- [x] Django Test Suite — 24.3
- [x] Stack Decision — Decision Matrix above

---

### Unit 6 Summary

You now have a full Django "Canvas Gallery" app with: project/app structure, FBV routes, templates (Ch 21); models, migrations, relationships, and a working admin console (Ch 22); a DRF `ModelViewSet` with token auth (Ch 23); and middleware, signals, N+1-safe QuerySets, and a pytest-django test suite (Ch 24) — the same product you built in FastAPI across Ch 12, 15–18, now on the other major Python web stack.

Continue to Polyglot or explore Data Science, which is available after Foundations.

---

### Independent assessment — Gallery Page API

Validate requests, handle gaps in IDs, and distinguish a full final page from a page with more results. Work from the brief without hints. Pass every case, including edge cases, to earn assessment credit. This project is optional for course progression.

**→ Challenge: Gallery Page API**
