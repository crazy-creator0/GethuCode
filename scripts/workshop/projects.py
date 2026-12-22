"""Local projects. Each checkpoint adds a file or appends to an earlier file."""
from textwrap import dedent

projects = {}
api = "fastapi==0.168.4\nhttpx==0.29.0\nuvicorn==0.58.0\n"
serve = "python -m uvicorn app:app --host 127.0.0.1 --port 8000"


def project(key, title, focus, requirements, run, try_it, files=None):
    global steps
    steps = []
    projects[key] = dict(title=title, focus=focus, requirements=requirements, steps=steps,
                         run=run, tryIt=try_it, files=files or {})


def step(title, path, brief, code, check, sample):
    steps.append(dict(title=title, file=path, brief=brief, code=dedent(code).strip(),
                      test=dedent(check).strip(), sample=sample))


project("orders", "Tea stall API", "Build a FastAPI checkout with persistent SQLite stock.",
        api, serve, "Open http://127.0.0.1:8000/docs and send POST /orders with quantity 2. GET /stock should fall from 5 to 3 on a fresh database. Restart and check again.")

step("Create the stock table", "store.py",
     "Define connect(path). Open SQLite, create stock(id INTEGER PRIMARY KEY, units INTEGER NOT NULL) if missing, seed row 1 with five units just once, commit and return the connection.",
     '''
     import sqlite3

     def connect(path):
         db = sqlite3.connect(path)
         db.execute("CREATE TABLE IF NOT EXISTS stock(id INTEGER PRIMARY KEY, units INTEGER NOT NULL)")
         db.execute("INSERT OR IGNORE INTO stock VALUES (1, 5)")
         db.commit()
         return db
     ''',
     '''
     from store import connect
     db = connect("check.db")
     assert db.execute("SELECT units FROM stock WHERE id=1").fetchone() == (5,)
     db.execute("UPDATE stock SET units=4")
     db.commit()
     db.close()
     db = connect("check.db")
     assert db.execute("SELECT units FROM stock").fetchall() == [(4,)]
     db.close()
     ''', "A new connection starts with 5 units. After saving 4, reopening still gives 4.")

step("Reserve atomically", "store.py",
     "Add reserve(db, quantity). Reject nonpositive amounts. Use one conditional UPDATE to deduct only when sufficient stock exists. Commit the transaction and return a boolean.",
     '''
     def reserve(db, quantity):
         if quantity <= 0:
             return False
         with db:
             cursor = db.execute(
                 "UPDATE stock SET units=units-? WHERE id=1 AND units>=?",
                 (quantity, quantity))
         return cursor.rowcount == 1
     ''',
     '''
     from store import connect, reserve
     db = connect(":memory:")
     assert not reserve(db, -1)
     assert reserve(db, 4)
     assert not reserve(db, 2)
     assert reserve(db, 1)
     assert not reserve(db, 1)
     assert db.execute("SELECT units FROM stock").fetchone() == (0,)
     db.close()
     ''', "From 5 units, requests for 4, 2, 1, 1 give True, False, True, False.")

step("Serve two routes", "app.py",
     "Create FastAPI app. GET /stock returns units. POST /orders accepts a strict positive integer quantity, returns 201 with total_paise at 1250 per unit, 409 when unavailable and 422 for invalid input. Open shop.db per request and close it.",
     '''
     from contextlib import closing
     from fastapi import FastAPI, HTTPException
     from pydantic import BaseModel, Field
     from store import connect, reserve

     app = FastAPI()

     class Order(BaseModel):
         quantity: int = Field(strict=True, gt=0)

     @app.get("/stock")
     def stock():
         with closing(connect("shop.db")) as db:
             return {"units": db.execute("SELECT units FROM stock WHERE id=1").fetchone()[0]}

     @app.post("/orders", status_code=201)
     def order(data: Order):
         with closing(connect("shop.db")) as db:
             if not reserve(db, data.quantity):
                 raise HTTPException(409, "Insufficient stock")
         return {"total_paise": 1250 * data.quantity}
     ''',
     '''
     from app import app
     from fastapi.testclient import TestClient
     with TestClient(app) as c:
         assert c.get("/stock").json() == {"units":5}
         for qty in (0, True, "2"):
             assert c.post("/orders", json={"quantity":qty}).status_code == 422
         r = c.post("/orders", json={"quantity":5})
         assert r.status_code == 201 and r.json() == {"total_paise":6250}
         assert c.post("/orders", json={"quantity":1}).status_code == 409
         assert c.get("/stock").json() == {"units":0}
     ''', 'POST /orders with {"quantity": 5} gives 201 and {"total_paise": 6250}. A second purchase gives 409.')


project("socket", "Live classroom board", "Exchange messages over an actual WebSocket and preserve sequence numbers per connection.",
        api + "websockets==17.4\n", serve, "Keep the server running. In another activated terminal in the same folder run python client.py. Expect two numbered messages.")

step("Validate a frame", "frames.py",
     "Write frame(seq, text). Trim text. Return a dictionary with seq and text, or only error set to 'blank' for whitespace.",
     '''
     def frame(seq, text):
         text = text.strip()
         return {"seq": seq, "text": text} if text else {"error": "blank"}
     ''',
     '''
     from frames import frame
     assert frame(7, " hi ") == {"seq":7,"text":"hi"}
     assert frame(2, " ") == {"error":"blank"}
     ''', "frame(7, ' hi ') returns {'seq': 7, 'text': 'hi'}.")

step("Keep a socket open", "app.py",
     "Create FastAPI app with WebSocket /board. Accept connections, receive text until disconnect, and send frame results as JSON. Start each connection at 1. Count only valid messages.",
     '''
     from fastapi import FastAPI, WebSocket, WebSocketDisconnect
     from frames import frame

     app = FastAPI()

     @app.websocket("/board")
     async def board(ws: WebSocket):
         await ws.accept()
         seq = 1
         try:
             while True:
                 payload = frame(seq, await ws.receive_text())
                 await ws.send_json(payload)
                 if "seq" in payload:
                     seq += 1
         except WebSocketDisconnect:
             return
     ''',
     '''
     from fastapi.testclient import TestClient
     from app import app
     with TestClient(app) as c:
         for _ in range(2):
             with c.websocket_connect("/board") as ws:
                 for text, seq in [("one",1),(" ",None),("two",2)]:
                     ws.send_text(text)
                     result = ws.receive_json()
                     assert result == ({"error":"blank"} if seq is None else {"seq":seq,"text":text})
     ''', 'Send one, a blank, then two. The valid replies have sequence numbers 1 and 2.')

step("Write the client", "client.py",
     "Write exchange(ws) for a synchronous WebSocket. Send hello then ready, decoding each JSON reply before sending the next message. Return the replies. When run directly, connect to ws://127.0.0.1:8000/board and print them.",
     '''
     import json
     from websockets.sync.client import connect

     def exchange(ws):
         replies = []
         for text in ("hello", "ready"):
             ws.send(text)
             replies.append(json.loads(ws.recv()))
         return replies

     if __name__ == "__main__":
         with connect("ws://127.0.0.1:8000/board") as ws:
             print(exchange(ws))
     ''',
     '''
     from client import exchange
     from fastapi.testclient import TestClient
     from app import app
     with TestClient(app) as c, c.websocket_connect("/board") as ws:
         class Adapter:
             send = ws.send_text
             recv = ws.receive_text
         assert exchange(Adapter()) == [{"seq":1,"text":"hello"},{"seq":2,"text":"ready"}]
     ''', "[{'seq': 1, 'text': 'hello'}, {'seq': 2, 'text': 'ready'}]")


project("jobs", "Background report queue", "Use a queue, worker thread and expiring cache to build reports once.",
        "", "python worker.py", "Expect two builds from three requests. Change the final timestamp to 4 and check how the cache changes.")

step("Collect fresh work", "worker.py",
     "Implement schedule(events, ttl). Given chronological [second, name] requests, return a list of names that need builds. Requests before expiry reuse the earlier build. A hit never extends the expiry.",
     '''
     def schedule(events, ttl):
         expires = {}
         work = []
         for t, name in events:
             if name not in expires or t >= expires[name]:
                 work.append(name)
                 expires[name] = t + ttl
         return work
     ''',
     '''
     from worker import schedule
     assert schedule([], 5) == []
     assert schedule([(0,"a"),(2,"a"),(4,"b"),(5,"a")], 5) == ["a","b","a"]
     assert schedule([(0,"a"),(0,"a")], 0) == ["a","a"]
     ''', "Requests for tea at seconds 0, 2 and 5 with TTL 5 produce two jobs.")

step("Consume jobs safely", "worker.py",
     "Implement consume(queue, build, results). Process names until None. Append the build return value, or 'failed' on ValueError. Call task_done for every item including the stop signal.",
     '''
     def consume(queue, build, results):
         while True:
             name = queue.get()
             try:
                 if name is None:
                     return
                 results.append(build(name))
             except ValueError:
                 results.append("failed")
             finally:
                 queue.task_done()
     ''',
     '''
     from queue import Queue
     from worker import consume
     q, out = Queue(), []
     for n in ("1","x","2",None):
         q.put(n)
     consume(q, int, out)
     assert out == [1,"failed",2] and q.unfinished_tasks == 0
     ''', "With int as the builder, '1', 'x', '2' give [1, 'failed', 2].")

step("Run a background thread", "worker.py",
     "Write run(events, ttl, build). Start a worker thread using consume. Enqueue scheduled jobs then None, wait for completion and return the list. When run directly print the uppercased report names for tea at seconds 0, 2 and 5 with TTL 5.",
     '''
     from queue import Queue
     from threading import Thread

     def run(events, ttl, build):
         q, results = Queue(), []
         thread = Thread(target=consume, args=(q, build, results))
         thread.start()
         for name in schedule(events, ttl):
             q.put(name)
         q.put(None)
         q.join()
         thread.join()
         return results

     if __name__ == "__main__":
         print(run([(0,"tea"),(2,"tea"),(5,"tea")], 5, str.upper))
     ''',
     '''
     from worker import run
     from threading import current_thread
     owner = current_thread()
     def build(name):
         return [name,current_thread() != owner]
     assert run([(0,"a"),(2,"a"),(3,"b")],5,build) == [["a",True],["b",True]]
     assert run([],1,build) == []
     ''', "['TEA', 'TEA']")


project("health", "Service health monitor", "Read runtime configuration, calculate latency and expose an HTTP health report.",
        api, serve, "Open http://127.0.0.1:8000/health?ms=20&ms=400 and inspect the response. Set MAX_MS to 500 in the terminal environment, restart and compare.")

step("Read a threshold", "metrics.py",
     "Implement threshold(env). Parse MAX_MS as a positive whole number, defaulting to 250 if missing. Raise ValueError for invalid values.",
     '''
     def threshold(env):
         value = int(env.get("MAX_MS", "250"))
         if value <= 0:
             raise ValueError("Use a positive MAX_MS")
         return value
     ''',
     '''
     from metrics import threshold
     assert threshold({}) == 250 and threshold({"MAX_MS":"50"}) == 50
     for raw in ("0","oops","-1"):
         try:
             threshold({"MAX_MS":raw})
         except ValueError:
             continue
         raise AssertionError(raw)
     ''', "An empty environment selects 250 ms. MAX_MS=0 raises ValueError.")

step("Summarize probes", "metrics.py",
     "Implement summary(values, limit) returning count, p95 at nearest rank and healthy (p95 at most limit). No samples means p95 None and unhealthy.",
     '''
     import math

     def summary(values, limit):
         n = len(values)
         p95 = sorted(values)[math.ceil(n * .95)-1] if n else None
         return {"count": n, "p95": p95, "healthy": bool(n and p95 <= limit)}
     ''',
     '''
     from metrics import summary
     assert summary([],10) == {"count":0,"p95":None,"healthy":False}
     assert summary(list(range(20,0,-1)),19) == {"count":20,"p95":19,"healthy":True}
     assert summary([4,8],7)["healthy"] is False
     ''', "For 1 through 20 with limit 19, p95 is 19 and healthy is True.")

step("Publish and log", "app.py",
     "Build a FastAPI GET /health route receiving repeated integer ms query parameters. Return summary with status 200 if healthy, otherwise 503. Print the same dictionary as a JSON line.",
     '''
     import json
     import os
     from fastapi import FastAPI, Query
     from fastapi.responses import JSONResponse
     from metrics import summary, threshold

     app = FastAPI()

     @app.get("/health")
     def health(ms: list[int] = Query(default=[])):
         data = summary(ms, threshold(os.environ))
         print(json.dumps(data))
         return JSONResponse(data, status_code=200 if data["healthy"] else 503)
     ''',
     '''
     import os, json, io, contextlib
     from fastapi.testclient import TestClient
     from app import app
     os.environ["MAX_MS"] = "20"
     with TestClient(app) as c:
         for query, status, p95 in [("",503,None),("?ms=20",200,20),("?ms=20&ms=30",503,30)]:
             buf = io.StringIO()
             with contextlib.redirect_stdout(buf):
                 r = c.get("/health"+query)
             assert r.status_code == status and r.json()["p95"] == p95
             assert json.loads(buf.getvalue()) == r.json()
     ''', 'With MAX_MS=20, GET /health?ms=20&ms=30 returns 503 and logs {"count": 2, "p95": 30, "healthy": false}.')



django_files = {
    "manage.py": """import os
import sys
from django.core.management import execute_from_command_line

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "settings")
execute_from_command_line(sys.argv)
""",
    "settings.py": """from pathlib import Path
import secrets

# Local teaching server only. No persistent sessions or production credentials.
SECRET_KEY = secrets.token_hex(32)
ALLOWED_HOSTS = ["127.0.0.1", "localhost", "testserver"]
ROOT_URLCONF = "urls"
INSTALLED_APPS = ["django.contrib.contenttypes", "rest_framework", "shelf"]
DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3",
                         "NAME": Path(__file__).parent / "shelf.sqlite3"}}
REST_FRAMEWORK = {"UNAUTHENTICATED_USER": None, "DEFAULT_AUTHENTICATION_CLASSES": [],
                  "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"]}
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
""",
    "shelf/__init__.py": "",
    "urls.py": "urlpatterns = []\n"
}
setup = """import os, django
os.environ["DJANGO_SETTINGS_MODULE"] = "settings"
django.setup()
from django.core.management import call_command
call_command("migrate", run_syncdb=True, verbosity=0)
from shelf.models import Book
"""

project("shelf", "Django library", "Build a real model, serializer and REST collection on a local SQLite database.",
        "Django==5.2.20\ndjangorestframework==3.18.3\n",
        "python manage.py makemigrations shelf\npython manage.py migrate\npython manage.py runserver 127.0.0.1:8000",
        "Open http://127.0.0.1:8000/books/ for the collection. In another terminal run python manage.py shell -c \"from shelf.models import Book; Book.objects.create(title='Orbit', pages=42)\" and refresh. Check that Orbit appears.", django_files)

step("Model a book", "shelf/models.py",
     "In the supplied shelf app, define a Django Book model with a unique title (CharField, max_length 80) and pages (PositiveIntegerField). The checks build an isolated database. Generate migrations in the final run step.",
     '''
     from django.db import models

     class Book(models.Model):
         title = models.CharField(max_length=80, unique=True)
         pages = models.PositiveIntegerField()
     ''',
     setup + dedent('''
     from django.db import IntegrityError
     Book.objects.create(title="Orbit", pages=42)
     assert Book.objects.get(title="Orbit").pages == 42
     assert Book._meta.get_field("title").max_length == 80
     assert Book._meta.get_field("pages").get_internal_type() == "PositiveIntegerField"
     try:
         Book.objects.create(title="Orbit", pages=12)
     except IntegrityError:
         pass
     else:
         raise AssertionError("Duplicate title accepted")
     '''), "Saving Orbit succeeds once. Saving the same title twice raises IntegrityError.")

step("Validate incoming books", "shelf/serializers.py",
     "Create BookSerializer as a ModelSerializer exposing only id, title and pages. Make id read-only and require at least one page.",
     '''
     from rest_framework import serializers
     from .models import Book

     class BookSerializer(serializers.ModelSerializer):
         pages = serializers.IntegerField(min_value=1)

         class Meta:
             model = Book
             fields = ["id", "title", "pages"]
             read_only_fields = ["id"]
     ''',
     setup + dedent('''
     from shelf.serializers import BookSerializer
     assert not BookSerializer(data={"title":"A","pages":0}).is_valid()
     s = BookSerializer(data={"id":99,"title":"A","pages":1})
     s.is_valid(raise_exception=True)
     s.save()
     assert s.data == {"id":1,"title":"A","pages":1}
     '''), "Zero pages fails validation. A supplied id of 99 is ignored.")

step("List and create", "urls.py",
     "Replace the temporary routes with a DRF ListCreateAPIView at /books/. Order by title. Use BookSerializer for validation and representation. This demo is local only.",
     '''
     from django.urls import path
     from rest_framework.generics import ListCreateAPIView
     from shelf.models import Book
     from shelf.serializers import BookSerializer

     class Books(ListCreateAPIView):
         queryset = Book.objects.order_by("title")
         serializer_class = BookSerializer

     urlpatterns = [path("books/", Books.as_view())]
     ''',
     setup + dedent('''
     from rest_framework.test import APIClient
     c = APIClient()
     assert c.get("/books/").json() == []
     for title in ("Zed","Apple"):
         assert c.post("/books/",{"title":title,"pages":2},format="json").status_code == 201
     assert c.post("/books/",{"title":"Zed","pages":3},format="json").status_code == 400
     assert [r["title"] for r in c.get("/books/").json()] == ["Apple","Zed"]
     '''), "Two valid posts give 201. The repeated title gives 400. GET returns Apple before Zed.")
