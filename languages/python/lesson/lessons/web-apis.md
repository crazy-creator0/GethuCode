# Python Web and APIs

## Before Chapter 13 — FastAPI recap

Review Chapter 12 before continuing. You should be able to register a route, validate a request body with Pydantic and test a response with TestClient. If you need a refresher, revisit API Basics and Canvas API in Python Core.

**How to practise** — Exercise cards open graded tasks. Local practice uses your own environment and does not affect your score. Work in a virtual environment with Python 3.11 or newer. Use fictional data and local test services. When a lab uses a database, worker or external service, start with a test double and run the integration step only in a disposable environment.

Chapter 13 explains when to use `async def` and how to avoid blocking other requests.

## Chapter 13 — Async Programming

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

---

**→ Challenge: Chapter 13 Knowledge Check — Concurrency & Asyncio**

## Chapter 13B — WebSockets & Real-Time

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

---

**→ Challenge: Chapter 14 Knowledge Check — Security & Best Practices**

## Chapter 15 — Production & DevOps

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

```python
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

# Unit 6 · Django Path (Ch 21–24)
<!-- STATUS: DONE -->

The same Canvas Gallery app from Unit 4/5, rebuilt on Django — a side-by-side second path to backend mastery.
Prerequisites: Ch 6 (OOP), Ch 10 (SQL & ORM concepts), Ch 12 (FastAPI, for comparison).

---

## Chapter 21 — Django Fundamentals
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
