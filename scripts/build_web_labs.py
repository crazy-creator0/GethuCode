"""One exercise for every lab of Python Web and APIs that had none: python scripts/build_web_labs.py .

Every solution must pass, every starter and every `wrong` change must fail.
"""
import asyncio
import sys
from exercise_builder import add_lab, add_question, main

SPECS = []


def lab(*args, **kwargs):
    add_lab(SPECS, *args, **kwargs)


def question(*args):
    add_question(SPECS, *args)


# ---------- Chapter 13 ----------
lab('python-c13-together', 'All Cups at the Same Time', 'easy', 'asyncio, gather, TaskGroup',
    'Five requests of one second each take five seconds one after the other, and one second together.',
    '''
`brew(name)` is an async function and needs some time. Write `brew_all(brew, names)`.

- Start **all** cups at the same time and wait for them.
- Return the results in the order of `names`, no matter which cup is ready first.

`run` is ready. It shows the results, the order in which the cups were ready, and how many were brewing at the same time.
''',
    'async def run(cups: list) -> dict:',
    '''
import asyncio

async def brew_all(brew, names: list) -> list:
    # your code here
    pass
''',
    '''
import asyncio

async def brew_all(brew, names: list) -> list:
    return await asyncio.gather(*(brew(name) for name in names))
''',
    [([[['tea', 3], ['coffee', 1], ['milk', 2]]], 'the first cup is ready last'), ([[['tea', 1]]], 'one cup'), ([[]], 'no cups'),
     ([[['a', 5], ['b', 4], ['c', 3], ['d', 2], ['e', 1]]], 'five cups, ready in the opposite order')],
    ['`await brew(name)` inside a loop waits for each cup before the next one starts.',
     '`asyncio.gather(*(...))` starts all of them. The star turns the generator into single arguments.',
     'With `asyncio.TaskGroup()` it also works: keep the tasks in a list and read `task.result()` afterwards.'],
    '`gather` keeps the order of its arguments. The order in which the work is finished does not matter for the result.',
    ready='''
async def run(cups: list) -> dict:
    steps, ready, busy, most = dict(cups), [], 0, 0

    async def brew(name):
        nonlocal busy, most
        busy += 1
        most = max(most, busy)
        for _ in range(steps[name]):
            await asyncio.sleep(0)
        busy -= 1
        ready.append(name)
        return f"{name} is ready"

    results = await brew_all(brew, [name for name, _ in cups])
    return {"results": list(results), "ready first": ready, "at the same time": most}
''',
    wrong=[('await asyncio.gather(*(brew(name) for name in names))', '[await brew(name) for name in names]')])

lab('python-c13-limit', 'Two Stoves Only', 'medium', 'asyncio, semaphore, limits',
    'If you send 1,000 requests at once, the other server blocks you. A semaphore keeps you polite.',
    '''
`cook(name)` is an async function. Kavi has only a few stoves. Write `cook_all(cook, names, stoves)`.

- Never more than `stoves` dishes cook at the same time, but use **all** stoves while there is work.
- Return the results in the order of `names`.
- `cook` can raise `ValueError` when a dish burns. Its result is then `burnt`, the stove is free again and the others go on.

`run` is ready. It counts how many dishes were cooking at the same time.
''',
    'async def run(dishes: list, stoves: int) -> dict:',
    '''
import asyncio

async def cook_all(cook, names: list, stoves: int) -> list:
    # your code here
    pass
''',
    '''
import asyncio

async def cook_all(cook, names: list, stoves: int) -> list:
    free = asyncio.Semaphore(stoves)

    async def one(name):
        async with free:
            try:
                return await cook(name)
            except ValueError:
                return "burnt"

    return await asyncio.gather(*(one(name) for name in names))
''',
    [([['dosa', 'idli', 'vada', 'puri'], 2], 'four dishes, two stoves'), ([['dosa', 'idli', 'vada'], 1], 'one stove'),
     ([['dosa', 'burnt toast', 'idli', 'burnt rice', 'vada'], 2], 'a burnt dish frees its stove'), ([['dosa'], 5], 'more stoves than dishes'),
     ([[], 2], 'nothing to cook')],
    ['Create **one** `asyncio.Semaphore(stoves)` for all dishes, not one for each dish.',
     '`async with free:` waits for a stove and gives it back at the end, even after an error.',
     'Cook inside a small async function and start all of them with `gather`.'],
    'All tasks start, but only as many as there are stoves get past `async with`. Because `async with` always gives the permit back, a burnt dish never blocks a stove.',
    ready='''
async def run(dishes: list, stoves: int) -> dict:
    busy = most = 0

    async def cook(name):
        nonlocal busy, most
        busy += 1
        most = max(most, busy)
        try:
            for _ in range(len(name)):
                await asyncio.sleep(0)
            if "burnt" in name:
                raise ValueError("too hot")
            return f"{name} ready"
        finally:
            busy -= 1

    results = await cook_all(cook, dishes, stoves)
    return {"results": list(results), "at the same time": most, "still cooking": busy}
''',
    wrong=[('        async with free:\n', '        if True:\n'), ('Semaphore(stoves)', 'Semaphore(1)'),
           ('        async with free:\n', '        async with asyncio.Semaphore(stoves):\n'), ('    return await asyncio.gather(*(one(name) for name in names))', '    return [await one(name) for name in names]')])

question('python-c13-tools', 'Fifty Photos to Resize', 'medium', 'threads, processes, GIL',
         'The wrong tool makes the program more complicated and not one second faster.',
         '''
Kavi's program downloads 50 photos and then makes each one smaller. The download waits for the network. Making a photo smaller is pure calculation in Python and takes 2 seconds for each photo. The computer has 8 cores.

Which plan is the fastest?
''',
         ['Threads for the downloads, a ProcessPoolExecutor for the resizing',
          'Threads for both, because 50 threads share the 8 cores and calculate at the same time',
          'asyncio for both, because one event loop can run thousands of calculations at once',
          'Processes for the downloads, and threads with a Lock for the resizing'],
         'While a thread waits for the network, the others can run, so threads (or asyncio) help with downloads. For calculations in Python the GIL lets only one thread run at a time. Processes have their own Python each, so 8 of them really use 8 cores.')

lab('python-c13b-echo', 'The Echo Counter', 'medium', 'WebSocket, async for, connections',
    'A WebSocket stays open. Your code does not answer one request, it holds a conversation.',
    '''
Write `handler(websocket)` for a WebSocket server.

- Read the messages with `async for message in websocket`.
- Answer every message with `await websocket.send(...)`: `1: hello`, `2: tea`, and so on. **Every connection** counts from 1.
- After the message `bye`, send `Goodbye` and stop. Do not read any further.

`run` is ready. It connects several visitors at the same time and shows what each one received.
''',
    'async def run(visitors: list) -> list:',
    '''
import asyncio

async def handler(websocket) -> None:
    # your code here
    pass
''',
    '''
import asyncio

async def handler(websocket) -> None:
    number = 0
    async for message in websocket:
        if message == "bye":
            await websocket.send("Goodbye")
            return
        number += 1
        await websocket.send(f"{number}: {message}")
''',
    [([[['hello', 'tea']]], 'one visitor'), ([[['a', 'b', 'c'], ['x', 'y']]], 'every connection counts for itself'),
     ([[['hello', 'bye', 'still there?']]], 'nothing after bye'), ([[[], ['bye']]], 'a visitor who says nothing')],
    ['A local variable in `handler` belongs to one connection. A global one would be shared by all.',
     '`return` ends the handler, and the server closes the connection.'],
    'The server calls `handler` once for each connection, so every call has its own variables. While one visitor is quiet, `async for` waits and the others are served.',
    ready='''
class FakeSocket:
    """Behaves like a connection of the websockets package."""
    def __init__(self, messages):
        self.messages, self.sent = list(messages), []

    def __aiter__(self):
        return self

    async def __anext__(self):
        await asyncio.sleep(0)
        if not self.messages:
            raise StopAsyncIteration
        return self.messages.pop(0)

    async def send(self, text):
        await asyncio.sleep(0)
        self.sent.append(text)

async def run(visitors: list) -> list:
    sockets = [FakeSocket(messages) for messages in visitors]
    await asyncio.gather(*(handler(socket) for socket in sockets))
    return [{"received": socket.sent, "not read": len(socket.messages)} for socket in sockets]
''',
    wrong=[('            return\n', '            continue\n'), ('    number = 0\n', '    global number\n    number = globals().get("number", 0)\n'),
           ('            await websocket.send("Goodbye")\n', '')])

lab('python-c13b-room', 'The Chat Room', 'hard', 'WebSocket, broadcast, disconnect',
    'Phones lose their connection all the time. One dead phone must not stop the message for the others.',
    '''
Write the class `Room`.

- `join(client)` and `leave(client)`. Leaving twice is not an error.
- `await broadcast(sender, text)`: sends the text to all clients in the room **except** the sender.
- If `client.send(text)` raises `ConnectionError`, take this client out of the room. All others still get the message.

`run` is ready. The steps are: `join A`, `leave A`, `lose A` (the phone of A loses its connection) and `A: text`.
''',
    'async def run(steps: list) -> dict:',
    '''
class Room:
    # your code here
    pass
''',
    '''
class Room:
    def __init__(self):
        self.clients = []

    def join(self, client):
        self.clients.append(client)

    def leave(self, client):
        if client in self.clients:
            self.clients.remove(client)

    async def broadcast(self, sender, text):
        for client in list(self.clients):
            if client is sender:
                continue
            try:
                await client.send(text)
            except ConnectionError:
                self.leave(client)
''',
    [([['join A', 'join B', 'A: hello']], 'B gets it, A does not'), ([['join A', 'join B', 'join C', 'lose B', 'A: hi', 'A: again']], 'a lost phone is taken out once'),
     ([['join A', 'join B', 'leave B', 'leave B', 'A: anyone?']], 'leaving twice'), ([['join A', 'A: hello?']], 'alone in the room'),
     ([['join A', 'join B', 'join C', 'join D', 'lose B', 'lose C', 'A: hi']], 'two lost phones, one after the other')],
    ['Go through a **copy** of the clients: `for client in list(self.clients)`. The loop would skip one if you remove a client while it runs.',
     'Put the `try` inside the loop, around one `send`.', '`list.remove` raises an error when the client is not there. Check it first, or use a set with `discard`.'],
    'The try block belongs around one single client. So one lost phone costs nobody else the message, and it is not tried again next time.',
    ready='''
class Client:
    def __init__(self, name):
        self.name, self.lost, self.tries, self.got = name, False, 0, []

    async def send(self, text):
        self.tries += 1
        if self.lost:
            raise ConnectionError("phone is gone")
        self.got.append(text)

async def run(steps: list) -> dict:
    room, clients = Room(), {}
    for step in steps:
        if ": " in step:
            name, text = step.split(": ")
            await room.broadcast(clients[name], text)
            continue
        word, name = step.split()
        client = clients.setdefault(name, Client(name))
        if word == "lose":
            client.lost = True
        else:
            getattr(room, word)(client)
    return {name: {"got": client.got, "tries": client.tries} for name, client in clients.items()}
''',
    wrong=[('list(self.clients)', 'self.clients'), ('            if client is sender:\n                continue\n', ''),
           ('                self.leave(client)', '                pass'), ('                self.leave(client)', '                return'),
           ('        if client in self.clients:\n            self.clients.remove(client)', '        self.clients.remove(client)')])

lab('python-c13b-stream', 'Send One at a Time', 'medium', 'gRPC streaming, generators, yield',
    'With 100,000 canvases a list fills the memory. A stream sends the first one at once.',
    '''
In gRPC a method such as `rpc ListCanvases (ListRequest) returns (stream CanvasResponse)` is a **generator** in Python: it sends each answer with `yield`.

Write `list_canvases(rows, tag)`.

- `rows` gives the rows from the database, one after the other: dictionaries with `id`, `title` and `tags`.
- Send `{"id": ..., "title": ...}` for every canvas that has the tag. In proto3 a text that was not set is `""`. So an empty tag means: all canvases.
- Read only as many rows as you need. If the client stops after two answers, the rest of the table must not be read.

`run` is ready. It takes only the first answers and counts the rows that were read.
''',
    'def run(table: list, tag: str, wanted: int) -> dict:',
    '''
from itertools import islice

def list_canvases(rows, tag: str):
    # your code here
    pass
''',
    '''
from itertools import islice

def list_canvases(rows, tag: str):
    for row in rows:
        if not tag or tag in row["tags"]:
            yield {"id": row["id"], "title": row["title"]}
''',
    [([[['Sun', ['sky']], ['Waves', ['sea']], ['Rain', ['sky']], ['Snow', ['sky']]], 'sky', 2], 'the last row is never read'),
     ([[['Sun', ['sky']], ['Waves', ['sea']]], '', 5], 'no tag means all'), ([[['Sun', ['sky']], ['Waves', ['sea']]], 'hills', 5], 'nothing found'),
     ([[], 'sky', 3], 'an empty gallery ends at once'), ([[['Skyline', ['city']], ['Dawn', ['sky', 'red']]], 'sky', 1], 'the title does not count')],
    ['Use `yield` in the loop. Do not build a list first.', 'In proto3 `""` cannot be told apart from "not set", so check `if not tag`.'],
    'A generator runs only as far as somebody asks. gRPC takes one answer after the other and sends it, so the client sees the first canvas while the server is still reading.',
    ready='''
def run(table: list, tag: str, wanted: int) -> dict:
    read = 0

    def rows():
        nonlocal read
        for number, (title, tags) in enumerate(table, start=1):
            read += 1
            yield {"id": number, "title": title, "tags": tags}

    return {"answers": list(islice(list_canvases(rows(), tag), wanted)), "rows read": read}
''',
    wrong=[('for row in rows', 'for row in list(rows)'), ('not tag or ', ''), ('row["tags"]', 'row["title"].lower()')])

# ---------- Chapter 14 ----------
lab('python-c14-login', 'A Login That Gives Nothing Away', 'medium', 'password hashing, getpass, safe messages',
    '"User not found" tells an attacker which names exist. Good logins say the same thing every time.',
    '''
Write `login(users, name, ask)`.

- Ask for the password with `ask("Password: ")`, exactly **once**. In a real program `ask` is `getpass`.
- `users[name]` is `(salt, saved_hash)`. The ready function `make_hash(password, salt)` calculates the hash. Compare with `hmac.compare_digest`.
- Correct: return `Welcome, <name>`.
- Wrong password **or** unknown name: return the same text, `Wrong name or password`. Ask for the password in both cases.

`run` is ready. The only user is `meena` with the password `chai-42`.
''',
    'def run(name: str, typed: str) -> dict:',
    '''
import hashlib
import hmac

def make_hash(password: str, salt: str) -> str:
    # Hashing 1,000 times makes guessing slow. The browser's Python has no pbkdf2, argon2 or bcrypt.
    result = salt + password
    for _ in range(1000):
        result = hashlib.sha256((salt + result).encode()).hexdigest()
    return result

def login(users: dict, name: str, ask) -> str:
    # your code here
    pass
''',
    '''
import hashlib
import hmac

def make_hash(password: str, salt: str) -> str:
    # Hashing 1,000 times makes guessing slow. The browser's Python has no pbkdf2, argon2 or bcrypt.
    result = salt + password
    for _ in range(1000):
        result = hashlib.sha256((salt + result).encode()).hexdigest()
    return result

def login(users: dict, name: str, ask) -> str:
    password = ask("Password: ")
    salt, saved = users.get(name, ("no-such-user", ""))
    if hmac.compare_digest(make_hash(password, salt), saved):
        return f"Welcome, {name}"
    return "Wrong name or password"
''',
    [(['meena', 'chai-42'], 'the right password'), (['meena', 'chai-43'], 'a wrong password'), (['ravi', 'chai-42'], 'an unknown name'),
     (['meena', ''], 'an empty password'), (['', ''], 'nothing at all')],
    ['Ask first, then look for the user. So both cases look the same from outside.',
     '`users.get(name, ("no-such-user", ""))` gives an unknown name a pair that never fits.',
     'Never print or return the password, not even in an error text.'],
    'Both failures ask the same question, calculate one hash and give the same answer. An attacker learns nothing about the names. In production use argon2 or bcrypt with a slow setting, as in Lab 14.4.',
    ready='''
def run(name: str, typed: str) -> dict:
    asked = []

    def ask(question):
        asked.append(question)
        return typed

    users = {"meena": ("s4lt", make_hash("chai-42", "s4lt"))}
    answer = login(users, name, ask)
    return {"answer": answer, "asked": asked}
''',
    wrong=[('    password = ask("Password: ")\n', '    if name not in users:\n        return "Wrong name or password"\n    password = ask("Password: ")\n'),
           ('return "Wrong name or password"', 'return "Wrong password" if name in users else "Wrong name or password"'),
           ('hmac.compare_digest(make_hash(password, salt), saved)', 'name in users'), ('("no-such-user", "")', '("no-such-user", make_hash(password, "no-such-user"))')])

lab('python-c14-ssrf', 'May the Server Open This Link', 'hard', 'SSRF, IP addresses, URLs',
    'Your server can reach machines that a visitor cannot. If it opens every link, the visitor can reach them too.',
    '''
Visitors can send a link and the server loads the picture. Write `is_safe_url(url, resolve)`.

`resolve(host)` returns the IP address of a host as text, or raises `OSError` if there is none. The link is safe only if:

1. it starts with `http` or `https`
2. it has a host, and `resolve` finds an address
3. the address is a public one. Not public are for example `127.0.0.1`, `10.0.0.5`, `192.168.1.1`, `169.254.169.254` and `::1`.

Check the **address**, not the name: `pictures.example` can point to your own network. `run` is ready. It knows a few names.
''',
    'def run(urls: list) -> list:',
    '''
import ipaddress
from urllib.parse import urlsplit

def is_safe_url(url: str, resolve) -> bool:
    # your code here
    pass
''',
    '''
import ipaddress
from urllib.parse import urlsplit

def is_safe_url(url: str, resolve) -> bool:
    parts = urlsplit(url)
    if parts.scheme not in ("http", "https") or not parts.hostname:
        return False
    try:
        address = ipaddress.ip_address(resolve(parts.hostname))
    except (OSError, ValueError):
        return False
    return address.is_global
''',
    [([['https://images.example/tea.png', 'http://localhost/admin']], 'a normal picture and your own server'),
     ([['http://169.254.169.254/keys', 'http://10.0.0.5:6379/', 'http://192.168.1.1/', 'http://[::1]/']], 'addresses inside the network'),
     ([['https://trick.example/tea.png']], 'a harmless name with an inside address'),
     ([['file:///etc/passwd', 'ftp://images.example/a', 'https:///tea.png', 'tea.png']], 'wrong scheme or no host'),
     ([['https://nobody.example/', 'https://images.example@127.0.0.1/tea.png']], 'no address, and a user name that looks like a host'),
     ([['HTTPS://IMAGES.example:443/tea.png']], 'capital letters are the same host')],
    ['`urlsplit(url)` has `.scheme` and `.hostname`. `.hostname` leaves out the port and the user name, and is in small letters.',
     '`ipaddress.ip_address(text).is_global` is true only for public addresses.', '`resolve` can raise `OSError`. Then the answer is `False`.'],
    'The name says nothing, only the address counts. In the real request also switch off redirects, and connect to the address that you checked. Otherwise the answer of the DNS server can change between the check and the request.',
    ready='''
NAMES = {"images.example": "93.184.215.14", "trick.example": "10.0.0.7", "localhost": "127.0.0.1"}

def run(urls: list) -> list:
    def resolve(host):
        if host in NAMES:
            return NAMES[host]
        try:
            return str(ipaddress.ip_address(host))
        except ValueError:
            raise OSError("host not found") from None

    return [is_safe_url(url, resolve) for url in urls]
''',
    wrong=[('return address.is_global', 'return not address.is_loopback'), ('except (OSError, ValueError)', 'except ValueError'),
           ('parts.scheme not in ("http", "https") or ', ''), ('address.is_global', 'parts.hostname not in ("localhost", "127.0.0.1", "10.0.0.5", "192.168.1.1", "169.254.169.254", "::1")'),
           ('parts.hostname', 'parts.netloc')])

lab('python-c14-audit', 'Which Packages Have Holes', 'medium', 'dependency audit, versions, security',
    'Most break-ins use old holes in old packages. The update was often there for months.',
    '''
`pip-audit` compares your packages with a list of known holes. Write a small one: `audit(installed, holes)`.

- `installed`: name to version, for example `{"jinja2": "3.1.2"}`
- `holes`: a list of `[name, fixed_in, id]`. A version **lower** than `fixed_in` has the hole.

Return one entry `[name, version, update_to, ids]` for each package with holes, sorted by name. `update_to` is the version that fixes **all** holes of this package. `ids` are sorted.

Compare versions as numbers: `1.10.0` is newer than `1.9.0`. A shorter version is filled up with zeros: `2.1` is the same as `2.1.0`. There are no letters in the versions.
''',
    'def audit(installed: dict, holes: list) -> list:',
    '''
def audit(installed: dict, holes: list) -> list:
    # your code here
    pass
''',
    '''
def number(version: str) -> list:
    parts = [int(part) for part in version.split(".")]
    while parts and parts[-1] == 0:
        parts.pop()
    return parts

def audit(installed: dict, holes: list) -> list:
    found = []
    for name, version in sorted(installed.items()):
        open_holes = [(fixed, ident) for package, fixed, ident in holes
                      if package == name and number(version) < number(fixed)]
        if open_holes:
            update = max((fixed for fixed, _ in open_holes), key=number)
            found.append([name, version, update, sorted(ident for _, ident in open_holes)])
    return found
''',
    [([{'jinja2': '3.1.2', 'flask': '3.0.0'}, [['jinja2', '3.1.4', 'H-1']]], 'one package with a hole'),
     ([{'jinja2': '1.9.0'}, [['jinja2', '1.10.0', 'H-1'], ['jinja2', '1.9.5', 'H-2']]], 'two holes, one update for both'),
     ([{'jinja2': '1.10.0'}, [['jinja2', '1.9.0', 'H-1']]], '1.10 is newer than 1.9'),
     ([{'django': '2.1'}, [['django', '2.1.0', 'H-1']]], '2.1 is the same as 2.1.0'),
     ([{'b': '1.0', 'a': '1.0'}, [['b', '2.0', 'H-2'], ['a', '1.0.1', 'H-9'], ['c', '9.0', 'H-3']]], 'sorted, and a package you do not have'),
     ([{}, [['a', '1.0', 'H-1']]], 'nothing installed')],
    ['`"1.10.0" < "1.9.0"` is true for text. Turn `"1.10.0"` into `[1, 10, 0]`.',
     'Python compares lists number by number. Remove zeros at the end, so that `[2, 1]` and `[2, 1, 0]` are equal.',
     '`max(versions, key=number)` finds the update that fixes everything.'],
    'A real audit does the same with a public list of holes. Run it in CI, so you hear about a new hole even in a week in which you change nothing.',
    wrong=[('number(version) < number(fixed)', 'version < fixed'), ('number(version) < number(fixed)', 'number(version) <= number(fixed)'),
           ('    while parts and parts[-1] == 0:\n        parts.pop()\n', ''), ('update = max(', 'update = min(')])

lab('python-c14-csp', 'What the Browser Will Load', 'hard', 'content security policy, headers, XSS',
    'If somebody smuggles a script into your page, the policy is the last lock on the door.',
    '''
Work like the browser. Write `allowed(policy, kind, source)`.

`policy` is the text of the header: directives with `;` between them, such as `default-src 'self'; img-src 'self' data:`. `kind` is for example `script-src`. `source` is one of:

- `self`: a file from your own site
- `inline`: a script or style that stands in the HTML
- `data:`: a picture as text
- an address such as `https://cdn.example`

The rules:

1. Use the directive for `kind`. If it is missing, use `default-src`. If that is missing too, everything is allowed.
2. `'self'` allows `self`, `'unsafe-inline'` allows `inline`, `data:` and addresses must be there word for word.
3. `'none'` allows nothing.
''',
    'def allowed(policy: str, kind: str, source: str) -> bool:',
    '''
def allowed(policy: str, kind: str, source: str) -> bool:
    # your code here
    pass
''',
    '''
def allowed(policy: str, kind: str, source: str) -> bool:
    rules = {}
    for part in policy.split(";"):
        words = part.split()
        if words:
            rules[words[0]] = words[1:]
    wanted = {"self": "'self'", "inline": "'unsafe-inline'"}.get(source, source)
    if kind in rules:
        return wanted in rules[kind]
    if "default-src" in rules:
        return wanted in rules["default-src"]
    return True
''',
    [(["default-src 'self'; img-src 'self' data:", 'img-src', 'data:'], 'a picture as text is allowed'),
     (["default-src 'self'; img-src 'self' data:", 'script-src', 'inline'], 'the smuggled script is blocked'),
     (["default-src 'self'; script-src https://cdn.example", 'script-src', 'self'], 'default-src does not add anything'),
     (["default-src 'self'; script-src https://cdn.example;", 'script-src', 'https://cdn.example'], 'the address is on the list'),
     (["script-src 'self'", 'img-src', 'https://evil.example'], 'no rule for pictures at all'),
     (["default-src 'none'", 'style-src', 'self'], 'nothing is allowed'),
     (["default-src 'self'; style-src 'self' 'unsafe-inline'", 'style-src', 'inline'], 'inline styles are allowed'),
     (["script-src https://cdn.example.org", 'script-src', 'https://cdn.example'], 'a similar address does not count')],
    ['Turn the text into a dictionary first: cut at `;`, then `split()` the words.',
     'If a directive for `kind` exists, only that one counts. Do not look into `default-src` as well.',
     'Compare whole words: `wanted in list_of_words`, not `wanted in text`.'],
    'The most common surprise: `script-src` replaces `default-src`, it does not add to it. And as long as `script-src` has no `unsafe-inline`, a smuggled script stays plain text.',
    wrong=[('return wanted in rules[kind]', 'return wanted in rules[kind] + rules.get("default-src", [])'), ('return wanted in rules[kind]', 'return wanted in " ".join(rules[kind])'),
           ('    return True', '    return False'), ('        if words:\n            rules', '        if True:\n            rules')])

# ---------- Chapter 15 ----------
lab('python-c15-pipeline', 'May It Go Live', 'hard', 'CI/CD, jobs, dependencies',
    'A pipeline is only safe if a red test really stops the deployment.',
    '''
Work like GitHub Actions. Write `run_pipeline(jobs, branch, broken)`.

`jobs` is in the right order: name to `{"needs": [...], "only_on": "main"}`. Both keys can be missing. Return a dictionary, name to status:

- `skipped`: `only_on` names another branch, or one of the jobs in `needs` has **not** finished with `success`
- `failure`: the job runs, and its name is in `broken`
- `success`: everything else
''',
    'def run_pipeline(jobs: dict, branch: str, broken: list) -> dict:',
    '''
def run_pipeline(jobs: dict, branch: str, broken: list) -> dict:
    # your code here
    pass
''',
    '''
def run_pipeline(jobs: dict, branch: str, broken: list) -> dict:
    status = {}
    for name, job in jobs.items():
        wrong_branch = job.get("only_on", branch) != branch
        if wrong_branch or any(status[needed] != "success" for needed in job.get("needs", [])):
            status[name] = "skipped"
        elif name in broken:
            status[name] = "failure"
        else:
            status[name] = "success"
    return status
''',
    [([{'test': {}, 'deploy': {'needs': ['test'], 'only_on': 'main'}}, 'main', []], 'everything is green'),
     ([{'test': {}, 'deploy': {'needs': ['test'], 'only_on': 'main'}}, 'main', ['test']], 'a red test stops the deployment'),
     ([{'test': {}, 'deploy': {'needs': ['test'], 'only_on': 'main'}}, 'new-menu', []], 'another branch never goes live'),
     ([{'lint': {}, 'test': {}, 'build': {'needs': ['lint', 'test']}, 'deploy': {'needs': ['build']}}, 'main', ['lint']], 'a skipped job skips the next one too'),
     ([{'lint': {}, 'deploy': {'needs': ['lint'], 'only_on': 'main'}}, 'fix', ['deploy']], 'a broken job that does not run')],
    ['Go through the jobs in order and save each status. So you can look up the ones in `needs`.',
     'Check for `!= "success"`. If you only look for `failure`, a skipped job lets the next one through.'],
    '`needs: [quality]` and `if: github.ref == ...` in the workflow do exactly this. A skipped job is not a success, so nothing behind it goes live.',
    wrong=[('status[needed] != "success"', 'status[needed] == "failure"'), ('any(status', 'all(status'), ('wrong_branch or ', '')])

# ---------- Chapter 16 ----------
question('python-c16-parts', 'Who Knows the Password', 'easy', 'fullstack, frontend, backend, secrets',
         'Everything in the frontend can be read by every visitor. This decides where each piece of code belongs.',
         '''
A Vue page shows the canvases of a user. The data is in PostgreSQL. A new colleague wants to put the database password into the Vue code, "so that we save one request".

What is right?
''',
         ['The page asks the backend for JSON. Only the backend knows the database password',
          'It is fine if the password is in an environment variable while the Vue page is built',
          'It is fine as long as the page is loaded over HTTPS, because then nobody can read the code',
          'The page may connect directly if CORS in the backend allows only its own address'],
         'The code of the page runs on the computer of the visitor, who can read all of it in the browser. A variable that is used during the build ends up in this code too. HTTPS protects the way, not the content, and CORS has nothing to do with the database.')

lab('python-c16-cors', 'Which Site May Ask', 'medium', 'CORS, headers, origins',
    'CORS errors cost every beginner a whole evening. After this exercise you know what the browser is looking for.',
    '''
The browser sends the header `Origin` with the address of the page that asks. Your server answers which page may read the reply. Write `cors_headers(origin, allowed)`. It returns a dictionary of headers.

If the origin is in the list `allowed`, exactly:

- `Access-Control-Allow-Origin`: this origin
- `Access-Control-Allow-Credentials`: `true`
- `Vary`: `Origin`

For any other origin, or no origin (`None`), return only `Vary`. The browser then blocks the reply.

`https` and `http`, another port, or another ending are all **different** origins. If somebody puts `*` into the list, raise `ValueError`: together with a login this is forbidden.
''',
    'def run(origins: list, allowed: list) -> list:',
    '''
def cors_headers(origin: str | None, allowed: list) -> dict:
    # your code here
    pass
''',
    '''
def cors_headers(origin: str | None, allowed: list) -> dict:
    if "*" in allowed:
        raise ValueError("list the origins one by one")
    headers = {"Vary": "Origin"}
    if origin in allowed:
        headers["Access-Control-Allow-Origin"] = origin
        headers["Access-Control-Allow-Credentials"] = "true"
    return headers
''',
    [([['http://localhost:5173', 'http://localhost:8000'], ['http://localhost:5173']], 'another port is another origin'),
     ([['https://kavi.example.evil.test', 'http://kavi.example'], ['https://kavi.example']], 'similar addresses are refused'),
     ([[None], ['https://kavi.example']], 'a request without an origin'), ([['https://kavi.example'], ['*']], 'the star is refused'),
     ([['https://b.example'], ['https://a.example', 'https://b.example']], 'the answer names only the one that asked')],
    ['`origin in allowed` compares whole entries. `startswith` would let `https://kavi.example.evil.test` in.',
     'Send back one origin, never the whole list. The browser accepts only one.'],
    '`CORSMiddleware` does this for you. CORS protects the visitor: another site cannot read answers with their login. It does not protect the server, because curl does not care about CORS.',
    ready='''
def run(origins: list, allowed: list) -> list:
    try:
        return [cors_headers(origin, allowed) for origin in origins]
    except ValueError:
        return ["refused: *"]
''',
    wrong=[('if origin in allowed:', 'if origin and any(origin.startswith(a) for a in allowed):'), ('    if "*" in allowed:\n        raise ValueError("list the origins one by one")\n', ''),
           ('= origin\n', '= ", ".join(allowed)\n'), ('headers = {"Vary": "Origin"}', 'headers = {}')])

lab('python-c16-mine', 'Only My Canvases', 'medium', 'authentication, authorization, JSON',
    'Forgetting one filter shows every customer the data of all others. This is the most common hole in APIs.',
    '''
Write `list_canvases(token, tokens, canvases)`, the function behind `GET /api/canvases`. It returns `[status, body]`.

- `tokens`: token to user number. An unknown or missing token (`None`): `[401, {"detail": "Please log in"}]`.
- `canvases`: a list of dictionaries with `id`, `user_id`, `title` and `content`. Return **only** those of this user, in the same order.
- Every canvas in the answer has `id`, `title` and `preview`: the first 10 characters of the content. Nothing else.

A user without canvases gets `[200, []]`. That is not an error.
''',
    'def list_canvases(token: str | None, tokens: dict, canvases: list) -> list:',
    '''
def list_canvases(token: str | None, tokens: dict, canvases: list) -> list:
    # your code here
    pass
''',
    '''
def list_canvases(token: str | None, tokens: dict, canvases: list) -> list:
    if token not in tokens:
        return [401, {"detail": "Please log in"}]
    user_id = tokens[token]
    return [200, [{"id": c["id"], "title": c["title"], "preview": c["content"][:10]}
                  for c in canvases if c["user_id"] == user_id]]
''',
    [(['t-ana', {'t-ana': 1, 't-jo': 2}, [{'id': 5, 'user_id': 1, 'title': 'Sky', 'content': '*** blue ***'}, {'id': 6, 'user_id': 2, 'title': 'Secret', 'content': 'x'}]], 'only the canvas of Ana'),
     (['wrong', {'t-ana': 1}, [{'id': 5, 'user_id': 1, 'title': 'Sky', 'content': 'blue'}]], 'an unknown token'),
     ([None, {'t-ana': 1}, []], 'no token'), (['t-jo', {'t-ana': 1, 't-jo': 2}, [{'id': 5, 'user_id': 1, 'title': 'Sky', 'content': 'blue'}]], 'nothing yet'),
     (['t-zero', {'t-zero': 0}, [{'id': 1, 'user_id': 0, 'title': 'First', 'content': ''}]], 'user number 0 is a user too')],
    ['Check `token not in tokens`. `if not tokens.get(token)` would send user number 0 away.',
     'Build each answer by hand with three keys. If you return the whole dictionary, `user_id` and the full content go out.'],
    'Who are you (401) and what is yours (the filter) are two different questions. The filter always uses the user of the token, never a number that the client sends.',
    wrong=[(' if c["user_id"] == user_id', ''), ('token not in tokens', 'not tokens.get(token)'), ('[:10]', ''), ('"title": c["title"], ', '"title": c["title"], "user_id": c["user_id"], ')])

lab('python-c16-request', 'Build the Request', 'easy', 'HTTP headers, JSON, bearer token',
    'curl, requests and fetch all send the same few lines. If you can build them, you can debug any API.',
    '''
Write `build_request(method, path, token=None, body=None)`. It returns the request as a dictionary with `method`, `url`, `headers` and `body`.

- `url`: `http://localhost:8000/api` and then the path
- The method in capital letters
- With a token: the header `Authorization` with `Bearer <token>`. Without a token this header is **missing**.
- With a body: the header `Content-Type` with `application/json`, and the body as JSON text. Without a body the header is missing, and `body` is `None`.

An empty dictionary is also a body.
''',
    'def build_request(method: str, path: str, token: str | None = None, body: dict | None = None) -> dict:',
    '''
import json

def build_request(method: str, path: str, token: str | None = None, body: dict | None = None) -> dict:
    # your code here
    pass
''',
    '''
import json

def build_request(method: str, path: str, token: str | None = None, body: dict | None = None) -> dict:
    headers = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    if body is not None:
        headers["Content-Type"] = "application/json"
    return {"method": method.upper(), "url": "http://localhost:8000/api" + path, "headers": headers,
            "body": None if body is None else json.dumps(body)}
''',
    [(['get', '/canvases', 'demo'], 'read with a token'), (['POST', '/auth/login', None, {'email': 'ana@example.com'}], 'log in without a token'),
     (['post', '/canvases', 'demo', {'word': 'Python', 'tags': []}], 'token and body'), (['GET', '/health'], 'neither'),
     (['POST', '/canvases/1/copy', 'demo', {}], 'an empty body is a body')],
    ['Start with `headers = {}` and add only what you need.', '`json.dumps(body)` gives JSON text. `str(body)` gives Python text with single quotes, which no server can read.',
     '`if body:` is false for `{}`. Use `if body is not None:`.'],
    'With `requests.post(url, json=body, headers=headers)` the library builds the body and the `Content-Type` for you. The token is always your job.',
    wrong=[('body is not None', 'body'), ('json.dumps(body)', 'str(body)'), ('    if token:\n        headers', '    if True:\n        headers'), ('method.upper()', 'method')])

lab('python-c16-session', 'Log In, Then Work', 'medium', 'login flow, tokens, error handling',
    'Almost every script for a real API starts like this: log in, keep the token, send it with every request.',
    '''
`api(method, path, token, body)` sends a request and returns `(status, data)`. Write `upload(api, email, password, titles)`.

1. `POST /auth/login` with the token `None` and the body `{"email": ..., "password": ...}`. With the status 200 the answer has the key `access_token`.
2. If the login fails, return `["login failed"]` and send nothing else.
3. Send `POST /canvases` with the token and `{"title": ...}` for every title. Collect for each one `created 1` with the `id` from the answer (status 201), or `Sky: failed with 422` with the title and the status.
4. With the status 401 the token is no longer valid. Add `please log in again` to the list and stop.

`run` is ready. The server accepts each token only for a few uploads.
''',
    'def run(password: str, titles: list, token_lasts: int) -> dict:',
    '''
def upload(api, email: str, password: str, titles: list) -> list:
    # your code here
    pass
''',
    '''
def upload(api, email: str, password: str, titles: list) -> list:
    status, data = api("POST", "/auth/login", None, {"email": email, "password": password})
    if status != 200:
        return ["login failed"]
    token, out = data["access_token"], []
    for title in titles:
        status, data = api("POST", "/canvases", token, {"title": title})
        if status == 201:
            out.append(f"created {data['id']}")
        elif status == 401:
            out.append("please log in again")
            break
        else:
            out.append(f"{title}: failed with {status}")
    return out
''',
    [(['secret123', ['Sky', 'Sea'], 9], 'two uploads'), (['wrong', ['Sky'], 9], 'a wrong password sends nothing else'),
     (['secret123', ['Sky', 'x' * 21, 'Sea'], 9], 'one bad title does not stop the others'), (['secret123', ['A', 'B', 'C', 'D'], 2], 'the token runs out'),
     (['secret123', [], 9], 'nothing to upload')],
    ['Log in once, before the loop. Keep `data["access_token"]` in a variable.',
     'Three cases after each upload: 201, 401 and everything else. Only 401 ends the loop.'],
    'A 422 is about one title, so the others go on. A 401 is about you, so every further request would fail too. Different errors need different reactions.',
    ready='''
def run(password: str, titles: list, token_lasts: int) -> dict:
    calls, created = [], []

    def api(method, path, token, body):
        calls.append(f"{method} {path}")
        if path == "/auth/login":
            if token is None and body == {"email": "ana@example.com", "password": "secret123"}:
                return 200, {"access_token": "demo", "token_type": "bearer"}
            return 401, {"detail": "Invalid credentials"}
        if token != "demo" or calls.count("POST /canvases") > token_lasts:
            return 401, {"detail": "Token expired"}
        if not body["title"] or len(body["title"]) > 20:
            return 422, {"detail": "title is too long"}
        created.append(body["title"])
        return 201, {"id": len(created), "title": body["title"]}

    return {"answer": upload(api, "ana@example.com", password, titles), "calls": len(calls), "saved": created}
''',
    wrong=[('            break\n', ''), ('        return ["login failed"]\n', '        data = {"access_token": None}\n'),
           ('            out.append(f"{title}: failed with {status}")', '            out.append(f"{title}: failed with {status}")\n            break')])

lab('python-c16-gallery', 'A Gallery Without JavaScript', 'medium', 'server-side rendering, HTML escaping, forms',
    'Many internal tools need no JavaScript framework. Python sends finished HTML, and forms do the rest.',
    '''
Write the two functions behind a small gallery.

`create(titles, form)`: the title is `form["title"]` without spaces around it. If the key is missing, or the title is empty or longer than 20 characters, change nothing and return 422. Otherwise add it and return 303. That tells the browser to load the page again.

`page(titles)` returns the HTML:

- Without titles: `<p>No canvases yet</p>`
- Otherwise: `<ul><li>Sky</li><li>Sea</li></ul>`, without spaces or line breaks between the tags.
- Titles come from visitors. Use `html.escape`, so that a title such as `<script>` is shown and not run.

`run` is ready. It sends the forms and then loads the page.
''',
    'def run(forms: list) -> dict:',
    '''
from html import escape

def create(titles: list, form: dict) -> int:
    # your code here
    pass

def page(titles: list) -> str:
    # your code here
    pass
''',
    '''
from html import escape

def create(titles: list, form: dict) -> int:
    title = form.get("title", "").strip()
    if not title or len(title) > 20:
        return 422
    titles.append(title)
    return 303

def page(titles: list) -> str:
    if not titles:
        return "<p>No canvases yet</p>"
    return "<ul>" + "".join(f"<li>{escape(title)}</li>" for title in titles) + "</ul>"
''',
    [([[{'title': 'Sky'}, {'title': ' Sea '}]], 'two canvases'), ([[]], 'an empty gallery'), ([[{'title': '   '}, {}, {'title': 'x' * 21}]], 'nothing is added'),
     ([[{'title': '<script>x</script>'}]], 'a dangerous title is only text'), ([[{'title': '<b>&</b>'}, {'title': '<b>&</b>'}]], 'special characters'),
     ([[{'title': ' ' + 'x' * 20 + ' '}]], 'exactly 20 characters')],
    ['Save the title as the visitor wrote it. Escape it only when you write HTML.', '`"".join(...)` puts the list entries together without a space.'],
    'Jinja2 escapes by itself in `.html` templates. Here you saw what it saves you from. The status 303 after a form means that pressing F5 does not send the form a second time.',
    ready='''
def run(forms: list) -> dict:
    titles = []
    statuses = [create(titles, form) for form in forms]
    return {"status": statuses, "page": page(titles)}
''',
    wrong=[('{escape(title)}', '{title}'), ('titles.append(title)', 'titles.append(escape(title))'), ('.strip()', ''), ('len(title) > 20', 'len(title) >= 20')])

# ---------- Chapter 17 ----------
lab('python-c17-outage', 'The Cache Is Down', 'medium', 'cache, fallback, error handling',
    'A cache makes a shop faster. It must never be the reason why the shop is closed.',
    '''
Write `get_menu(cache, read)`. `cache` has `cache.get(key)` and `cache.set(key, value)`. `read()` asks the database.

1. Look into the cache under the key `menu`. If something is there, return it. `None` means: not there. An empty menu `[]` **is** something.
2. Otherwise ask the database, save the answer in the cache and return it.
3. Every call of the cache can raise `ConnectionError`. Then go on without the cache. The visitor must not notice.
4. An error of the database must go through. Do not hide it. And never ask the database twice for one visitor.

`run` is ready. For each visitor it says whether the cache works: `up`, `down`, or `full` (reading works, saving does not).
''',
    'def run(states: list, menu) -> dict:',
    '''
def get_menu(cache, read) -> list:
    # your code here
    pass
''',
    '''
def get_menu(cache, read) -> list:
    try:
        saved = cache.get("menu")
    except ConnectionError:
        saved = None
    if saved is not None:
        return saved
    menu = read()
    try:
        cache.set("menu", menu)
    except ConnectionError:
        pass
    return menu
''',
    [([['up', 'up', 'up'], ['tea', 'bun']], 'the database is asked only once'), ([['down', 'down'], ['tea']], 'without a cache it still works'),
     ([['full', 'full', 'up', 'up'], ['tea']], 'saving fails twice'), ([['up', 'up'], []], 'an empty menu is remembered too'),
     ([['up'], None], 'the database is down'), ([['down'], None], 'both are down')],
    ['Two small `try` blocks: one around `get`, one around `set`. `read()` stands between them, in neither.',
     'Check `saved is not None`. `if saved:` would ask the database again for an empty menu.'],
    'Only the calls of the cache are in a `try`, so an error of the database stays visible. A real client also needs a short time limit, otherwise every visitor waits for a cache that does not answer.',
    ready='''
def run(states: list, menu) -> dict:
    saved, reads, state = {}, 0, "up"

    class Cache:
        def get(self, key):
            if state == "down":
                raise ConnectionError("cache is down")
            return saved.get(key)

        def set(self, key, value):
            if state != "up":
                raise ConnectionError("cannot save")
            saved[key] = value

    def read():
        nonlocal reads
        reads += 1
        if menu is None:
            raise ConnectionError("database is down")
        return menu

    answers = []
    for state in states:
        try:
            answers.append(get_menu(Cache(), read))
        except ConnectionError as error:
            answers.append(str(error))
    return {"answers": answers, "database asked": reads}
''',
    wrong=[('saved is not None', 'saved'), ('    try:\n        cache.set("menu", menu)\n    except ConnectionError:\n        pass\n', '    cache.set("menu", menu)\n'),
           ('    try:\n        cache.set("menu", menu)\n    except ConnectionError:\n        pass\n', ''),
           ('    menu = read()\n    try:\n', '    try:\n        menu = read()\n'), ('    try:\n        saved = cache.get("menu")\n    except ConnectionError:\n        saved = None\n', '    saved = cache.get("menu")\n')])

# ---------- Chapter 18 ----------
lab('python-c18-samekey', 'Same Key, Other Order', 'medium', 'idempotency, status codes, API design',
    'A phone sends an order again when the network is bad. The key makes sure that nobody pays twice.',
    '''
Every order comes with an `Idempotency-Key`. Write `buy(saved, key, order, create)`. It returns `[status, body]`.

- `create(order)` makes the order and returns its body. It raises `KeyError` for an unknown item.
- **New key:** create the order, remember it in the dictionary `saved` and return `[201, body]`.
- **Same key, same order:** return the first answer again. Do not create anything.
- **Same key, other order:** return `[422, {"detail": "key was used for another order"}]`.
- **Unknown item:** return `[404, {"detail": "unknown item"}]`. The key stays free and can be used again.

You decide what you save in `saved`. `run` is ready.
''',
    'def run(requests: list) -> dict:',
    '''
def buy(saved: dict, key: str, order: dict, create) -> list:
    # your code here
    pass
''',
    '''
def buy(saved: dict, key: str, order: dict, create) -> list:
    if key in saved:
        first_order, answer = saved[key]
        if first_order != order:
            return [422, {"detail": "key was used for another order"}]
        return answer
    try:
        body = create(order)
    except KeyError:
        return [404, {"detail": "unknown item"}]
    answer = [201, body]
    saved[key] = (dict(order), answer)
    return answer
''',
    [([[['k1', 'tea', 1], ['k1', 'tea', 1]]], 'sent twice, ordered once'), ([[['k1', 'tea', 1], ['k1', 'bun', 1], ['k1', 'tea', 1]]], 'another order with the same key'),
     ([[['k1', 'tea', 1], ['k1', 'tea', 2]]], 'another number is another order'), ([[['k1', 'gold', 1], ['k1', 'tea', 1]]], 'a failed order does not use up the key'),
     ([[['k1', 'tea', 1], ['k2', 'tea', 1]]], 'two keys are two orders')],
    ['Save two things for each key: the order and the answer.', 'Save only after `create` has worked. So a failed order leaves the key free.'],
    'Without the comparison the customer orders a bun and gets a receipt for tea. In a real shop `saved` is in the database, in the same transaction as the order. Otherwise two requests at the same moment can both get through.',
    ready='''
def run(requests: list) -> dict:
    saved, orders = {}, []

    def create(order):
        price = {"tea": 15, "bun": 20}[order["item"]]
        orders.append(order["item"])
        return {"id": len(orders), "item": order["item"], "total": price * order["qty"]}

    answers = [buy(saved, key, {"item": item, "qty": qty}, create) for key, item, qty in requests]
    return {"answers": answers, "orders": orders}
''',
    wrong=[('        if first_order != order:\n            return [422, {"detail": "key was used for another order"}]\n', ''),
           ('first_order != order', 'first_order["item"] != order["item"]'),
           ('        return [404, {"detail": "unknown item"}]', '        saved[key] = (dict(order), [404, {"detail": "unknown item"}])\n        return [404, {"detail": "unknown item"}]')])

# ---------- Chapter 19 ----------
lab('python-c19-probe', 'Alive or Ready', 'medium', 'health checks, readiness, monitoring',
    'With the wrong check the platform restarts a healthy program again and again, while the real problem is the database.',
    '''
Write `ready(checks, needed)`. `checks` is a dictionary: name to function. A function that raises an error means that this part is down.

Return `{"status": ..., "checks": {...}, "log": [...]}`.

- `checks`: `ok` or `failed` for **every** part, also after one has failed. The visitor sees this, so it must not contain an error text.
- `log`: the details for you, one line for each failed part: `redis: ConnectionError: no answer`
- `status`: 503 if a part in `needed` has failed, otherwise 200. If a needed part is not in `checks` at all, it counts as failed and stands in `checks` too. The log line is then `database: no check`.

`run` is ready. A part with the text `ok` works, every other text is its error.
''',
    'def run(parts: dict, needed: list) -> dict:',
    '''
def ready(checks: dict, needed: list) -> dict:
    # your code here
    pass
''',
    '''
def ready(checks: dict, needed: list) -> dict:
    results, log = {}, []
    for name, check in checks.items():
        try:
            check()
            results[name] = "ok"
        except Exception as error:
            results[name] = "failed"
            log.append(f"{name}: {type(error).__name__}: {error}")
    for name in needed:
        if name not in results:
            results[name] = "failed"
            log.append(f"{name}: no check")
    bad = any(results[name] == "failed" for name in needed)
    return {"status": 503 if bad else 200, "checks": results, "log": log}
''',
    [([{'database': 'ok', 'redis': 'no answer'}, ['database']], 'the shop works without redis'),
     ([{'database': 'password kavi123 is wrong', 'redis': 'ok'}, ['database']], 'the visitor does not see the error text'),
     ([{'database': 'ok', 'redis': 'ok'}, ['database', 'redis']], 'everything works'),
     ([{'redis': 'ok'}, ['database']], 'somebody forgot the check'), ([{'database': 'a', 'redis': 'b'}, []], 'nothing is needed')],
    ['Put the `try` inside the loop, so that every part is checked.', '`type(error).__name__` is the name of the error, `error` is its text.',
     'Only the names in `needed` decide about the status.'],
    'Only what you cannot work without decides about 503. The platform then sends no visitors for a while. The details go into the log, because error texts can contain addresses and passwords.',
    ready='''
def run(parts: dict, needed: list) -> dict:
    def make(text):
        def check():
            if text != "ok":
                raise ConnectionError(text)
        return check

    return ready({name: make(text) for name, text in parts.items()}, needed)
''',
    wrong=[('results[name] = "failed"\n            log.append(f"{name}: {type', 'results[name] = str(error)\n            log.append(f"{name}: {type'),
           ('for name in needed)\n    return', 'for name in results)\n    return'), ('            log.append(f"{name}: {type(error).__name__}: {error}")', '            log.append(f"{name}: {error}")'),
           ('    for name in needed:\n        if name not in results:\n            results[name] = "failed"\n            log.append(f"{name}: no check")\n', '    needed = [name for name in needed if name in results]\n')])

lab('python-c19-count', 'Count the Cups', 'medium', 'metrics, counters, labels',
    'A wrong number on the dashboard is worse than no number: people believe it.',
    '''
Prometheus counts with counters. Write the class `Counter`.

- `inc(amount=1, **labels)` adds. Every set of labels has its own number. The order of the labels does not matter. A counter never goes down: raise `ValueError` for an amount below 0.
- `text(name)` returns the lines for `/metrics`, **sorted**: `sold_total{item="tea",size="big"} 3`. The labels are sorted by name. Without labels: `sold_total 3`.

Then write `sell(counter, done, order)`. It counts `order["qty"]` with the label `item`, but the same order (`order["id"]`) only **once**, even if it is sent twice. `done` is a set that you can use.

`run` is ready.
''',
    'def run(orders: list, extra: list) -> list:',
    '''
class Counter:
    # your code here
    pass

def sell(counter: Counter, done: set, order: dict) -> None:
    # your code here
    pass
''',
    '''
class Counter:
    def __init__(self):
        self.values = {}

    def inc(self, amount=1, **labels):
        if amount < 0:
            raise ValueError("a counter only goes up")
        key = tuple(sorted(labels.items()))
        self.values[key] = self.values.get(key, 0) + amount

    def text(self, name):
        lines = []
        for labels, value in self.values.items():
            inside = ",".join(f'{key}="{label}"' for key, label in labels)
            lines.append(f"{name}{{{inside}}} {value}" if inside else f"{name} {value}")
        return sorted(lines)

def sell(counter: Counter, done: set, order: dict) -> None:
    if order["id"] in done:
        return
    done.add(order["id"])
    counter.inc(order["qty"], item=order["item"])
''',
    [([[[1, 'tea', 2], [2, 'bun', 1], [3, 'tea', 1]], []], 'one number for each item'), ([[[1, 'tea', 2], [1, 'tea', 2]], []], 'sent twice, counted once'),
     ([[], [[1, {'size': 'big', 'item': 'tea'}], [2, {'item': 'tea', 'size': 'big'}]]], 'the order of the labels does not matter'),
     ([[], [[1, {}], [1, {}]]], 'no labels'), ([[], [[2, {}], [-1, {}]]], 'never down')],
    ['`tuple(sorted(labels.items()))` can be the key of a dictionary and is the same for every order.',
     'In an f-string two braces `{{` give one brace in the text.', 'Look into `done` first, then add the id, then count.'],
    'Labels should have few values: the item, the route, the status. Never use the order number or the user as a label. Each new value makes a new line, and Prometheus gets slow.',
    ready='''
def run(orders: list, extra: list) -> list:
    counter, done = Counter(), set()
    for ident, item, qty in orders:
        sell(counter, done, {"id": ident, "item": item, "qty": qty})
    for amount, labels in extra:
        try:
            counter.inc(amount, **labels)
        except ValueError:
            counter.inc(refused="yes")
    return counter.text("sold_total")
''',
    wrong=[('tuple(sorted(labels.items()))', 'tuple(labels.items())'), ('    done.add(order["id"])\n', ''), ('counter.inc(order["qty"]', 'counter.inc(1'),
           ('        if amount < 0:\n            raise ValueError("a counter only goes up")\n', ''), ('return sorted(lines)', 'return lines')])

# ---------- Chapter 20 ----------
lab('python-c20-example', 'Is the Example File Complete', 'medium', 'configuration, secrets, developer experience',
    'A new colleague copies `.env.example`, starts the program, and it crashes because one line is missing. A small check prevents that.',
    '''
`.env` has your real settings and is not in Git. `.env.example` is in Git and shows which settings exist. Write `compare(env, example)`. Both are the text of a file. Return:

- `"missing"`: names that are in `.env`, but not in the example
- `"old"`: names that are only in the example
- `"leaked"`: names whose value in the example is **the same** as in `.env`, when the name contains `KEY`, `PASSWORD`, `SECRET` or `TOKEN` and the value is not empty

All three lists are sorted. One line is `NAME=value`. Only the **first** `=` counts, the value can contain more. Ignore empty lines, lines that start with `#`, and spaces at the ends of names and values.
''',
    'def compare(env: str, example: str) -> dict:',
    '''
def compare(env: str, example: str) -> dict:
    # your code here
    pass
''',
    '''
SECRET_WORDS = ("KEY", "PASSWORD", "SECRET", "TOKEN")

def read(text: str) -> dict:
    values = {}
    for line in text.splitlines():
        line = line.strip()
        if line and not line.startswith("#"):
            name, _, value = line.partition("=")
            values[name.strip()] = value.strip()
    return values

def compare(env: str, example: str) -> dict:
    real, shown = read(env), read(example)
    leaked = [name for name, value in real.items()
              if value and shown.get(name) == value and any(word in name for word in SECRET_WORDS)]
    return {"missing": sorted(real.keys() - shown.keys()), "old": sorted(shown.keys() - real.keys()), "leaked": sorted(leaked)}
''',
    [(['PORT=8000\nAPI_KEY=abc123\nREDIS_URL=redis://localhost\n', 'PORT=8000\nAPI_KEY=change-me\n'], 'one name is missing'),
     (['DB_PASSWORD=chai-42\nPORT=8000\n', 'DB_PASSWORD=chai-42\nPORT=8000\n'], 'a real password in the example'),
     (['# my settings\n\n PORT = 8000 \n', '# copy this file\nPORT=8000\nDEBUG=1\n'], 'comments, spaces and an old name'),
     (['APP_TOKEN=a=b\nMAIL_KEY=x=1\n', 'APP_TOKEN=a=c\nMAIL_KEY=change-me\n'], 'a value can contain ='), (['SECRET_KEY=\n', 'SECRET_KEY=\n'], 'an empty value is not a leak'), (['', ''], 'two empty files')],
    ['`line.partition("=")` cuts at the first `=` and always gives three parts.', '`real.keys() - shown.keys()` gives the names that are only in the first dictionary.',
     'Write one function that reads a file, and use it twice.'],
    'Run such a check in CI or in pre-commit. Then the example file is right on the day your new colleague needs it, and no real secret slips into Git.',
    wrong=[('line.partition("=")', 'line.rpartition("=")'), ('if value and shown', 'if shown'), (' and any(word in name for word in SECRET_WORDS)', ''),
           ('not line.startswith("#")', 'True')])

lab('python-c20-ignore', 'What Goes Into the Commit', 'medium', 'git, gitignore, fnmatch',
    'One forgotten line in `.gitignore`, and 9,000 files of `.venv` or a password are in the history for ever.',
    '''
Work like `git add .`: write `to_commit(files, ignore)`. It returns the files that Git would add, in the same order. `ignore` holds the lines of `.gitignore`. Use these simple rules:

- An empty line, or a line that starts with `#`, does nothing.
- `.venv/` with a slash at the end: ignores everything **inside** a folder with this name, at any depth. A **file** with this name stays.
- Everything else, such as `*.sqlite3` or `.env`: ignores a file **or** a folder whose name fits the pattern, at any depth. `*` stands for any text.

A pattern must fit the **whole** name: `.env` does not ignore `.env.example`.
''',
    'def to_commit(files: list, ignore: list) -> list:',
    '''
from fnmatch import fnmatchcase

def to_commit(files: list, ignore: list) -> list:
    # your code here
    pass
''',
    '''
from fnmatch import fnmatchcase

def ignored(path: str, pattern: str) -> bool:
    names = path.split("/")
    if pattern.endswith("/"):
        names.pop()
        pattern = pattern.rstrip("/")
    return any(fnmatchcase(name, pattern) for name in names)

def to_commit(files: list, ignore: list) -> list:
    patterns = [line for line in ignore if line and not line.startswith("#")]
    return [path for path in files if not any(ignored(path, pattern) for pattern in patterns)]
''',
    [([['app.py', '.env', '.venv/bin/python', 'shop.sqlite3'], ['.venv/', '.env', '*.sqlite3']], 'the usual lines'),
     ([['.env.example', 'environment.py', 'config/.env'], ['.env']], 'only the whole name counts, at any depth'),
     ([['app/__pycache__/a.pyc', 'app/main.py', '__pycache__'], ['__pycache__/']], 'a folder at any depth, but not a file'),
     ([['app.py', '# note'], ['', '# note']], 'comments do nothing'), ([['logs/a.txt', 'a.log', 'notes/logs'], ['logs']], 'without a slash: folder or file'),
     ([['a.py'], []], 'nothing to ignore')],
    ['`path.split("/")` gives the names of all folders, and at the end the name of the file.',
     'For a pattern with `/` at the end leave out the last name. It is the file.', '`fnmatchcase(".env.example", ".env")` is false, because the whole name must fit.'],
    'Git knows more rules, such as `!` and `**`. And important: `.gitignore` only works for files that Git does not know yet. For a file that is already in the history, use `git rm --cached`. A password that was pushed must be changed.',
    wrong=[('        names.pop()\n', ''), ('for name in names)', 'for name in names[-1:])'), ('fnmatchcase(name, pattern)', '(pattern.strip("*") in name)'), (' and not line.startswith("#")', '')])

# ---------- Chapter 21 ----------
question('python-c21-app', 'No Changes Detected', 'easy', 'Django apps, INSTALLED_APPS, migrations',
         'Every Django beginner meets this message in the first week. Now you will know it at once.',
         '''
You ran `python manage.py startapp menu` and wrote the model `Item` in `menu/models.py`. Then:

```text
$ python manage.py makemigrations
No changes detected
```

The model has no mistake. What is missing?
''',
         ['menu is not in INSTALLED_APPS, so Django does not look into the folder',
          'You have to run python manage.py migrate first, because it creates the migration files',
          'The server is not running. makemigrations asks the running server for the models',
          'The app needs its own manage.py, because every app is a separate project'],
         'Django reads only the apps in `INSTALLED_APPS`. After you add `"menu"`, `makemigrations` finds the model and writes a file into `menu/migrations/`. Then `migrate` changes the database. No server is needed for either of them.')

# ---------- Chapter 22 ----------
lab('python-c22-admin', 'The Free Admin Page', 'medium', 'Django admin, list_display, search, filters',
    'The admin saves weeks of work. If you know what its settings do, you set it up in five minutes.',
    '''
Work like the list page of the Django admin. Write `change_list(rows, options, search="", filters=None)`.

`options` has the same names as a `ModelAdmin`, and each one can be missing:

- `list_display`: the columns. Return for every row a list with these values. If it is missing, show only `name`.
- `search_fields`: `search` must be a part of at least one of these fields. Capital letters do not matter. Without `search_fields` there is no search box, so `search` changes nothing.
- `list_filter`: the fields that can be filtered. `filters` is for example `{"category": "Drinks"}`, and every filter must fit. A filter for a field that is not in `list_filter` raises `ValueError`.

`run` is ready. It returns `not allowed` for the `ValueError`.
''',
    'def run(options: dict, search: str, filters: dict) -> list:',
    '''
def change_list(rows: list, options: dict, search: str = "", filters: dict | None = None) -> list:
    # your code here
    pass
''',
    '''
def change_list(rows: list, options: dict, search: str = "", filters: dict | None = None) -> list:
    filters = filters or {}
    if set(filters) - set(options.get("list_filter", [])):
        raise ValueError("this field cannot be filtered")
    fields = options.get("search_fields", [])
    out = []
    for row in rows:
        if fields and not any(search.lower() in str(row[field]).lower() for field in fields):
            continue
        if any(row[field] != value for field, value in filters.items()):
            continue
        out.append([row[column] for column in options.get("list_display", ["name"])])
    return out
''',
    [([{'list_display': ['name', 'price'], 'search_fields': ['name']}, 'TEA', {}], 'search without capital letters'),
     ([{'list_display': ['name'], 'list_filter': ['category', 'available']}, '', {'category': 'Drinks', 'available': True}], 'two filters'),
     ([{}, 'tea', {}], 'no settings: only names, no search'), ([{'list_filter': ['category']}, '', {'price': 12}], 'a filter that is not allowed'),
     ([{'search_fields': ['name', 'category'], 'list_display': ['name']}, 'snack', {}], 'the text is in another field'),
     ([{'search_fields': ['name'], 'list_filter': ['category'], 'list_display': ['price', 'name']}, 'a', {'category': 'Snacks'}], 'search and filter together')],
    ['`options.get("list_display", ["name"])` gives a value even if the setting is missing.',
     'For the search one field is enough (`any`). For the filters all must fit.', 'Compare `search.lower()` with `str(row[field]).lower()`.'],
    'This is what the admin does with your settings, but in SQL. That is also why `search_fields` on a big table without an index is slow.',
    ready='''
ROWS = [
    {"name": "Masala tea", "price": 15, "category": "Drinks", "available": True},
    {"name": "Coffee", "price": 18, "category": "Drinks", "available": False},
    {"name": "Vada", "price": 10, "category": "Snacks", "available": True},
    {"name": "Bun", "price": 20, "category": "Snacks", "available": True},
]

def run(options: dict, search: str, filters: dict) -> list:
    try:
        return change_list(ROWS, options, search, filters)
    except ValueError:
        return ["not allowed"]
''',
    wrong=[('if fields and not any', 'if not any'), ('search.lower()', 'search'), ('if any(row[field] != value', 'if all(row[field] != value'),
           ('    if set(filters) - set(options.get("list_filter", [])):\n        raise ValueError("this field cannot be filtered")\n', '')])

# ---------- Chapter 24 ----------
lab('python-c24-guard', 'Build assertNumQueries', 'hard', 'context managers, query counting, tests',
    'One line in a test stops the slow page next year, when somebody removes `select_related`.',
    '''
Django has `with self.assertNumQueries(1): ...`. Build it yourself: the class `assert_num_queries(db, expected)` for `with`.

- `db.queries` is a list. The database adds every query to it. It can already have entries **before** your block, and these do not count.
- After the block: if the number of queries in the block is not `expected`, raise `AssertionError` with the text `expected 1 queries, got 3: SELECT a, SELECT b, SELECT c`. Without queries: `expected 1 queries, got 0`.
- If the block itself raises an error, let **this** error through. Do not check the number.

`run` is ready.
''',
    'def run(before: list, block: list, expected: int) -> str:',
    '''
class assert_num_queries:
    # your code here
    pass
''',
    '''
class assert_num_queries:
    def __init__(self, db, expected: int):
        self.db = db
        self.expected = expected

    def __enter__(self):
        self.start = len(self.db.queries)
        return self

    def __exit__(self, kind, error, traceback):
        if kind is not None:
            return False
        queries = self.db.queries[self.start:]
        if len(queries) != self.expected:
            message = f"expected {self.expected} queries, got {len(queries)}"
            raise AssertionError(message + (": " + ", ".join(queries) if queries else ""))
        return False
''',
    [([[], ['SELECT items'], 1], 'one query, as expected'), ([[], ['SELECT items', 'SELECT category 1', 'SELECT category 2'], 1], 'the N+1 problem is found'),
     ([['SELECT user', 'SELECT session'], ['SELECT items'], 1], 'queries before the block do not count'), ([[], [], 1], 'too few is wrong too'),
     ([[], ['SELECT items', 'error', 'SELECT more'], 5], 'the real error is not hidden'), ([['SELECT user'], [], 0], 'no query expected, none made')],
    ['`__enter__` remembers how many queries there are. `__exit__` looks at the ones that came after.',
     '`__exit__(self, kind, error, traceback)` gets three `None` when all went well.', 'If `__exit__` returns `True`, the error of the block is swallowed. Return `False`.'],
    '`__enter__` and `__exit__` are the two halves of `with`. The rule "an error in the block goes first" matters: otherwise you read "wrong number of queries" and search in the wrong place.',
    ready='''
class Database:
    def __init__(self):
        self.queries = []

def run(before: list, block: list, expected: int) -> str:
    db = Database()
    db.queries += before
    try:
        with assert_num_queries(db, expected):
            for query in block:
                if query == "error":
                    raise ValueError("bad form")
                db.queries.append(query)
    except AssertionError as error:
        return "test failed: " + str(error)
    except ValueError as error:
        return "error in the block: " + str(error)
    return "test passed"
''',
    wrong=[('self.start = len(self.db.queries)', 'self.start = 0'), ('        if kind is not None:\n            return False\n', ''),
           ('        if kind is not None:\n            return False\n', '        if kind is not None:\n            return True\n'), ('len(queries) != self.expected', 'len(queries) > self.expected')])

lab('python-c24-deploy', 'Before the Doors Open', 'medium', 'Django settings, security, deployment',
    'The five most expensive Django mistakes are all lines in `settings.py`.',
    '''
Work like `python manage.py check --deploy`. Write `check_deploy(settings)`. `settings` is a dictionary. Return the names of the settings that have a problem, in **this** order:

1. `DEBUG`: must be `False`. If it is missing, it is fine: `False` is Django's normal value.
2. `SECRET_KEY`: must have at least 50 characters and must not start with `django-insecure-`
3. `ALLOWED_HOSTS`: must not be empty, and must not contain `*`
4. `DATABASES`: the `ENGINE` of `default` must not end with `sqlite3`
5. `SECURE_SSL_REDIRECT`, `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`: each must be `True`

A setting that is missing is a problem, except `DEBUG`.
''',
    'def check_deploy(settings: dict) -> list:',
    '''
def check_deploy(settings: dict) -> list:
    # your code here
    pass
''',
    '''
def check_deploy(settings: dict) -> list:
    key = settings.get("SECRET_KEY", "")
    hosts = settings.get("ALLOWED_HOSTS", [])
    engine = settings.get("DATABASES", {}).get("default", {}).get("ENGINE", "sqlite3")
    problems = {
        "DEBUG": settings.get("DEBUG", False) is not False,
        "SECRET_KEY": len(key) < 50 or key.startswith("django-insecure-"),
        "ALLOWED_HOSTS": not hosts or "*" in hosts,
        "DATABASES": engine.endswith("sqlite3"),
    }
    for name in ("SECURE_SSL_REDIRECT", "SESSION_COOKIE_SECURE", "CSRF_COOKIE_SECURE"):
        problems[name] = settings.get(name) is not True
    return [name for name, bad in problems.items() if bad]
''',
    [([{'DEBUG': True, 'SECRET_KEY': 'django-insecure-' + 'x' * 50, 'ALLOWED_HOSTS': [], 'DATABASES': {'default': {'ENGINE': 'django.db.backends.sqlite3'}}}], 'a fresh project'),
     ([{'DEBUG': False, 'SECRET_KEY': 'k' * 50, 'ALLOWED_HOSTS': ['kavi.example'], 'DATABASES': {'default': {'ENGINE': 'django.db.backends.postgresql'}}, 'SECURE_SSL_REDIRECT': True, 'SESSION_COOKIE_SECURE': True, 'CSRF_COOKIE_SECURE': True}], 'ready for visitors'),
     ([{'SECRET_KEY': 'k' * 49, 'ALLOWED_HOSTS': ['kavi.example', '*'], 'DATABASES': {'default': {'ENGINE': 'django.db.backends.postgresql'}}, 'SECURE_SSL_REDIRECT': True, 'SESSION_COOKIE_SECURE': True, 'CSRF_COOKIE_SECURE': False}], 'a short key, a star, and one cookie'),
     ([{}], 'nothing is set'), ([{'DEBUG': 'False', 'SECRET_KEY': 'k' * 60, 'ALLOWED_HOSTS': ['a.example'], 'DATABASES': {'default': {'ENGINE': 'django.db.backends.postgresql'}}, 'SECURE_SSL_REDIRECT': True, 'SESSION_COOKIE_SECURE': True, 'CSRF_COOKIE_SECURE': True}], 'the text "False" is true for Python')],
    ['Use `settings.get(name, ...)` with a value that fits, so that a missing setting raises no error.',
     'From the environment everything comes as text, and `"False"` is true. Check `is not False`.'],
    'The last test is a real classic: `DEBUG = os.environ["DEBUG"]` gives the text `"False"`, and the error page is open for everybody. Compare it instead: `os.environ.get("DEBUG") == "1"`.',
    wrong=[('settings.get("DEBUG", False) is not False', 'settings.get("DEBUG") is True'), ('len(key) < 50', 'len(key) < 49'), (' or "*" in hosts', ''),
           ('settings.get("DEBUG", False)', 'settings.get("DEBUG")'), ('.get("ENGINE", "sqlite3")', '.get("ENGINE", "")')])

question('python-c24-choice', 'Django or FastAPI', 'easy', 'framework choice, Django, FastAPI',
         'In interviews and in the first week at work somebody will ask you this. The answer depends on the job.',
         '''
A school needs a website in four weeks: teachers log in, enter marks in forms, and the office corrects data in an admin area. Everything is saved in PostgreSQL. No other service is involved.

Which choice fits best, and why?
''',
         ['Django, because login, forms, admin and the database layer are already there',
          'FastAPI, because async makes the forms and the admin area much faster',
          'FastAPI, because Django cannot use PostgreSQL without extra services',
          'Django, because FastAPI cannot check the data that visitors send to it'],
         'Users, forms, an admin area and a database on day one: that is exactly what Django brings along. FastAPI also checks data (with Pydantic) and is a good choice for a lean API with many slow calls to other services. Django works with PostgreSQL out of the box.')


async def build():
    await main(sys.argv[1] if len(sys.argv) > 1 else '.', SPECS, 'python-pt3', 'labs')


if __name__ == '__main__' and sys.platform != 'emscripten':
    asyncio.run(build())
