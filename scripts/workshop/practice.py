"""Standard-library exercises for the local backend workshop."""

chapters = {}


def chapter(key, title, focus):
    global steps
    steps = []
    chapters[key] = dict(title=title, focus=focus, steps=steps)


def task(title, signature, brief, code, *cases):
    """Each case is one positional argument, or a tuple of arguments."""
    assert len(cases) >= 5, title
    steps.append(dict(title=title, signature=signature, brief=brief, code=code,
                      cases=[list(c) if isinstance(c, tuple) else [c] for c in cases]))


chapter("13b", "Live connections", "Work through the messages a WebSocket handler receives.")

task("Room names", "room(path)", "Return the room in /live/<room>. Require one nonempty segment without extra slashes. Return None for other paths.",
     """parts = path.split('/')
if len(parts) == 3 and parts[:2] == ['', 'live'] and parts[2]:
    return parts[2]
return None""", "/live/art", "", "/live/x", "/live/", "/live/art/2", "/old/art")

task("Join and leave", "online(events)", "Each [action, name] is join or leave. Return sorted connected names. Repeated actions are harmless.",
     """members = set()
for action, name in events:
    if action == 'join':
        members.add(name)
    else:
        members.discard(name)
return sorted(members)""", [["join","Jo"],["leave","Jo"]], [], [["join","A"]], [["leave","A"]], [["join","Z"],["join","Z"],["join","A"]])

task("Fan out a message", "recipients(rooms, sender)", "A dictionary maps connected names to rooms. Return sorted names in the sender's room, excluding the sender. An unknown sender reaches nobody.",
     """if sender not in rooms:
    return []
return sorted(n for n,r in rooms.items() if n != sender and r == rooms[sender])""",
     ({"a":1,"b":1,"c":2},"a"), ({},"a"), ({"a":1},"a"), ({"x":1},"a"), ({"z":0,"b":0,"a":0},"z"))

task("Heartbeat watch", "stale(last, now, limit)", "Given last heartbeat seconds by client, list sorted names silent for strictly more than limit seconds.",
     "return sorted(k for k,t in last.items() if now-t > limit)",
     ({"a":1,"b":8},10,5), ({},0,0), ({"u":0},1,0), ({"u":5},10,5), ({"b":0,"a":0,"c":3},4,2))

task("Reconnect replay", "replay(frames, after)", "Frames are [integer sequence, text]. Return those after the acknowledged sequence in sequence order. On a duplicate sequence keep its first text.",
     """first = {}
for seq, text in frames:
    if seq > after:
        first.setdefault(seq, text)
return [[n, first[n]] for n in sorted(first)]""",
     ([[2,"a"],[3,"b"]],1), ([],0), ([[1,"a"]],0), ([[1,"a"]],1), ([[4,"a"],[2,"b"],[4,"c"]],1))


chapter("17", "Caches and workers", "Model expiry, job queues and safe retries with a virtual clock.")

task("Cache scope", "key(team, item)", "Return a compact JSON array string containing team and item in order, with no separator spaces. Keep Unicode literal so separator characters inside names cannot collide.",
     """import json
return json.dumps([team,item], separators=(',', ':'), ensure_ascii=False)""",
     ("tea","1"), ("",""), ("x",""), ("a:b","c"), ("a","b:c"), ("é",'"'))

task("Expiry clock", "remaining(saved, ttl, now)", "Return whole seconds left on a cached value. All inputs are integer seconds and now is at least saved. Never return negative time.",
     "return max(0, saved + ttl - now)", (4,10,7), (0,0,0), (0,1,0), (3,3,6), (1,3,10))

task("Read through", "read(cache, key, fresh)", "Return [value, source] using source 'cache' if key exists, otherwise 'origin' with fresh. Cached null and zero count as hits.",
     """if key in cache:
    return [cache[key], 'cache']
return [fresh, 'origin']""", ({"a":4},"a",2), ({},"b",0), ({"x":1},"y",2), ({"x":0},"x",5), ({"x":None},"x",3))

task("Purge a namespace", "purge(keys, team)", "Remove keys starting with team followed by a colon. Preserve order and other teams with similar names.",
     "return [k for k in keys if not k.startswith(team + ':')]",
     (["a:1","b:1"],"a"), ([],"a"), (["t:1"],"t"), (["a"],"a"), (["ab:1","a:2","ba:1"],"a"))

task("Pending jobs", "pending(jobs, done)", "Return distinct job IDs in arrival order, skipping completed IDs.",
     """finished = set(done)
return [j for j in dict.fromkeys(jobs) if j not in finished]""",
     ([2,3,4],[3]), ([],[]), ([1],[]), ([1],[1]), ([3,1,3,2,1],[2]))

task("Worker leases", "claim(rows, now)", "Rows are [job, lease_end]. None means never claimed. Return the first available job in queue order, including leases ending now, or None.",
     """for job, end in rows:
    if end is None or end <= now:
        return job
return None""", ([["a",6],["b",1]],4), ([],0), ([["a",None]],3), ([["a",3]],3), ([["z",7],["b",0],["a",None]],1))

task("Retry destination", "route(failures, limit)", "For [job, failure count] rows return a dictionary with retry and dead lists in input order. The limit is the first count sent to dead.",
     """out = {'retry': [], 'dead': []}
for job, count in failures:
    out['dead' if count >= limit else 'retry'].append(job)
return out""", ([["a",1],["b",4]],3), ([],1), ([["a",1]],2), ([["b",3]],3), ([["z",4],["a",2],["b",5]],3))

task("Coalesce loads", "misses(requests, ttl)", "Chronological [second, key] reads miss on first access and at or after expiry. A miss stores the value for ttl seconds. Hits never refresh it. Return miss rows.",
     """expires = {}
out = []
for t,k in requests:
    if k not in expires or expires[k] <= t:
        out.append([t,k])
        expires[k] = t + ttl
return out""", ([[0,"a"],[2,"a"]],3), ([],1), ([[0,"a"]],0), ([[1,"a"],[1,"a"]],0), ([[0,"a"],[1,"b"],[2,"a"],[3,"a"]],3))


chapter("18", "API contracts", "Design predictable resource URLs, filters, versions and retries.")

task("Resource path", "path(name)", "Return /items/ followed by one URL-encoded segment. Encode slashes and use percent escapes for spaces.",
     """from urllib.parse import quote
return '/items/' + quote(name, safe='')""", "tea cup", "", "x", "a/b", "é?#")

task("Query lists", "params(query)", "Parse a query string without the question mark into a dictionary of lists. Keep blank values and repeated fields.",
     """from urllib.parse import parse_qs
return parse_qs(query, keep_blank_values=True)""", "a=1&b=2", "", "a=x", "a=", "q=a+b&q=c%2Bd&empty")

task("Version choice", "version(client, server)", "Return the largest shared integer API version or None if there is no match.",
     "return max(set(client).intersection(server), default=None)",
     ([1,2],[2,3]), ([],[]), ([1],[1]), ([1],[2]), ([10,1,2],[2,10,10]))

task("Fields projection", "project(rows, fields)", "Return one dictionary per record retaining only requested keys that exist. Keep explicit nulls.",
     "return [{k:r[k] for k in fields if k in r} for r in rows]",
     ([{"a":1,"b":2}],["b"]), ([],[]), ([{}],["a"]), ([{"a":1}],[]), ([{"a":None},{"b":2}],["a","a"]))

task("Conditional read", "status(tag, header)", "Given a current quoted entity tag and an If-None-Match value, return 304 on * or an exact comma-separated tag match after trimming. Otherwise return 200. Tags contain no commas.",
     """options = [v.strip() for v in header.split(',')]
return 304 if '*' in options or tag in options else 200""",
     ('"a"','"b", "a"'), ('"a"',''), ('"a"','"a"'), ('"a"','*'), ('"a"','"aa"'))

task("Write conflict", "revision(current, edits)", "Each proposed edit supplies its expected integer revision. Accept only exact matches and increment current after success. Return [final revision, accepted booleans].",
     """accepted = []
for rev in edits:
    accepted.append(rev == current)
    if rev == current:
        current += 1
return [current, accepted]""", (2,[2,3]), (0,[]), (1,[0]), (0,[0]), (4,[4,4,6,5]))

task("Cursor window", "window(rows, cursor, limit)", "Rows are unique [timestamp, id] pairs. Return up to limit rows in ascending pair order strictly after cursor. None starts at the beginning.",
     "return [r for r in sorted(rows) if cursor is None or r > cursor][:limit]",
     ([[3,1],[1,2]],None,1), ([],None,2), ([[0,0]],None,1), ([[1,1]],[1,1],3), ([[2,1],[1,4],[1,3]],[1,3],2))

task("Rate window", "allowed(times, limit, span)", "At each ascending request second t accept only if fewer than limit previous accepted times are in (t-span, t]. Count duplicates separately. Return booleans. Span is positive.",
     """from collections import deque
q = deque()
out = []
for t in times:
    while q and q[0] <= t-span:
        q.popleft()
    out.append(len(q) < limit)
    if out[-1]:
        q.append(t)
return out""", ([0,1,2,6],2,5), ([],1,1), ([0],0,2), ([1,4],1,3), ([1,1,2,4,4],2,3))


chapter("19", "Signals and logs", "Turn event streams into useful reports for an operator.")

task("Status buckets", "buckets(codes)", "Count HTTP codes by family, using text keys like 2xx. Ignore integers outside 100–599.",
     """from collections import Counter
return dict(Counter(f'{c//100}xx' for c in codes if 100 <= c <= 599))""",
     [201,204,502], [], [400], [99,100,599,600], [0,301,399,500])

task("Public log fields", "public(rows)", "Keep only request_id, path and ms on each log dictionary, omitting missing keys. Return the cleaned rows.",
     "return [{k:v for k,v in r.items() if k in ('request_id','path','ms')} for r in rows]",
     [{"path":"/","note":"x"}], [], [{}], [{"ms":0}], [{"request_id":"A","Path":1,"meta":{"path":2}}])

task("Slow paths", "slow(rows, threshold)", "Return sorted unique paths where at least one [path, duration] reaches threshold milliseconds.",
     "return sorted({p for p,d in rows if d >= threshold})",
     ([["a",5],["b",1]],3), ([],1), ([["a",0]],1), ([["a",1]],1), ([["z",3],["a",4],["z",2]],2))

task("Nearest-rank latency", "percentile(values, p)", "Return the value at one-based rank ceil(p × count / 100) after sorting. p ranges from 1 to 100. Empty input gives None.",
     """from math import ceil
return sorted(values)[ceil(p*len(values)/100)-1] if values else None""",
     ([8,1,4],50), ([],95), ([9],1), ([8,2],100), ([4,3,1,2],50))

task("Trace durations", "durations(events)", "Time-ordered [id, kind, ms] events use start and end. Pair each end with the latest unmatched start of that id, then forget the start. Return [id, elapsed] in completion order. Ignore unmatched ends.",
     """starts = {}
out = []
for key, kind, t in events:
    if kind == 'start':
        starts[key] = t
    elif key in starts:
        out.append([key,t-starts.pop(key)])
return out""", [[1,"start",2],[1,"end",7]], [], [[1,"end",1]], [[1,"start",0],[1,"end",0]], [[1,"start",1],[2,"start",2],[2,"end",4],[2,"end",5],[1,"end",6]])

task("Incident intervals", "incidents(flags)", "True means an unhealthy probe. Return [start, stop] for each consecutive unhealthy run of at least two probes. Use zero-based positions and an exclusive stop.",
     """out = []
start = 0
for i, bad in enumerate(flags + [False]):
    if not bad:
        if i-start >= 2:
            out.append([start,i])
        start = i+1
return out""", [False,True,True,False], [], [True], [True,True], [True,False,True,True,True,False,True,True])


chapter("20", "Runtime settings", "Build predictable configuration and package checks without touching your environment.")

task("Layer settings", "settings(defaults, env, cli)", "Merge dictionaries with command options overriding environment values and environment overriding defaults. Ignore None at every layer.",
     "return {k:v for source in (defaults, env, cli) for k,v in source.items() if v is not None}",
     ({"p":1},{"p":2},{"p":3}), ({},{},{}), ({"x":1},{},{}), ({},{"x":0},{"x":None}), ({"a":1},{"a":False},{"b":""}))

task("Port parser", "port(text)", "Accept ASCII digit strings for ports 1 through 65535. Return the integer, otherwise None. Leading zeroes are allowed.",
     """if not (text.isascii() and text.isdigit()):
    return None
digits = text.lstrip('0')
if digits and len(digits) <= 5 and int(digits) <= 65535:
    return int(digits)
return None""", "8080", "", "1", "65535", "65536", " 8", "0000", "０")

task("Package spelling", "package(name)", "Lowercase a distribution name and replace each run of dots, underscores or hyphens with one hyphen.",
     """import re
return re.sub(r'[-_.]+', '-', name.lower())""", "Tea_Tools", "", "A", "v.1", "A..__-B")

task("Release ordering", "releases(tags)", "Sort dot-separated integer versions in ascending numeric order. Missing trailing components count as zero. Keep input order on ties.",
     """def key(tag):
    nums = list(map(int, tag.split('.')))
    while nums and nums[-1] == 0:
        nums.pop()
    return nums
return sorted(tags,key=key)""", ["2.0","1.10","1.3"], [], ["1"], ["1.0","1"], ["0.0","0","1.10","1.2","1.2.0"])

task("Dependency rounds", "rounds(graph)", "Each package maps to a list of prerequisite names in the graph. Return sorted groups that can install together in successive rounds. Return None for any cycle.",
     """done = set()
out = []
while len(done) < len(graph):
    ready = sorted(k for k,v in graph.items() if k not in done and set(v) <= done)
    if not ready:
        return None
    out.append(ready)
    done.update(ready)
return out""", {"b":["a"],"a":[]}, {}, {"a":[]}, {"a":["a"]}, {"c":["a","b"],"b":[],"a":[]}, {"a":["b"],"b":["a"],"c":[]})


chapter("21", "Django view logic", "Practise plain Python helpers before wiring them into a Django application.")

task("Template context", "context(name)", "Return a dictionary with greeting set to Hello, followed by one space and the trimmed name. Blank input uses Guest.",
     "return {'greeting': 'Hello, ' + (name.strip() or 'Guest')}", " Jo ", "", "A", "  ", "Ana B")

task("Trailing slash", "canonical(url)", "For a local path with optional query, ensure exactly one trailing slash before the query. Empty path becomes /. Keep query text unchanged.",
     """path, sep, query = url.partition('?')
return path.rstrip('/') + '/' + sep + query""", "/shop?q=1", "", "/a", "/", "/a///?dest=/b/")

task("Detail route", "detail(path)", "Match /books/<ASCII digits>/ exactly. Return the captured digits as text, including leading zeros, or None.",
     """import re
match = re.fullmatch(r'/books/([0-9]+)/', path)
return match[1] if match else None""", "/books/12/", "", "/books/0/", "/books/3", "/books/01/edit/", "/books/007/")

task("Method dispatch", "dispatch(method, views)", "Map upper-case method names to handler labels. Return the direct label, falling back from HEAD to GET, otherwise return '405'.",
     """if method == 'HEAD' and method not in views:
    method = 'GET'
return views.get(method, '405')""", ("GET",{"GET":"index"}), ("GET",{}), ("HEAD",{"GET":"list"}), ("POST",{"GET":"x"}), ("HEAD",{"GET":"x","HEAD":"own"}))

task("Form cleanup", "clean(fields)", "For string fields trim values and omit empty results. Lowercase email only. Return the cleaned dictionary.",
     """out = {}
for k,v in fields.items():
    text = v.strip()
    if text:
        out[k] = text.lower() if k == 'email' else text
return out""", {"name":" Jo ","email":"A@B"}, {}, {"name":"A"}, {"email":" "}, {"name":"A B","Email":" A "})

task("Flash inbox", "consume(messages, limit)", "Return a dictionary with shown and remaining lists, consuming at most limit messages from the front. Limit is nonnegative.",
     "return {'shown':messages[:limit], 'remaining':messages[limit:]}",
     (["a","b"],1), ([],1), (["a"],1), (["x"],0), (["b","a","b"],9))

task("Template lookup", "template(candidates, folders)", "Try candidate names in order, checking every folder list for each name. Return [name, zero-based folder index] on first match or None.",
     """for name in candidates:
    for i,folder in enumerate(folders):
        if name in folder:
            return [name,i]
return None""", (["x","y"],[["y"]]), ([],[]), (["a"],[["a"]]), (["x"],[[]]), (["a","b"],[["b"],["a"]]))

task("Slug collisions", "slugs(titles)", "For ASCII titles lowercase and join runs of letters or digits with hyphens. Use item for empty results. Add -2, -3 and so on until each slug is unused, including earlier generated suffixes.",
     """import re
out = []
used = set()
for text in titles:
    base = '-'.join(re.findall('[a-z0-9]+',text.lower())) or 'item'
    value = base
    n = 2
    while value in used:
        value = f'{base}-{n}'
        n += 1
    used.add(value)
    out.append(value)
return out""", ["Blue sky","Blue Sky"], [], ["Hello!"], ["!!!"], ["x","x-2","X","x 2","x"])


chapter("22", "Model queries", "Predict the rows a query should return before writing ORM expressions.")

task("Published only", "published(rows)", "Return IDs from [id, published boolean] rows where the flag is true, preserving order.",
     "return [key for key, flag in rows if flag]", [[3,True],[1,False]], [], [[2,True]], [[0,False]], [[2,True],[1,True]])

task("Case-insensitive lookup", "matching(names, term)", "Return names containing the term using Unicode casefold on both sides. Keep original spellings and order.",
     "return [n for n in names if term.casefold() in n.casefold()]",
     (["Tea","Coffee"],"TE"), ([],"a"), (["A"],"a"), (["X"],""), (["Straße","road"],"SS"))

task("Foreign keys", "orphans(ids, rows)", "List child IDs whose parent is unknown in [child, parent] rows. None is allowed as no parent. Preserve order.",
     """known = set(ids)
return [c for c,p in rows if p is not None and p not in known]""",
     ([1],[[7,2],[8,1]]), ([],[]), ([],[[1,None]]), ([0],[[1,0]]), ([1],[[2,0],[3,None],[4,9]]))

task("Unique pairs", "conflicts(rows)", "Report zero-based row numbers that repeat an earlier [school, roll] combination. Report all later occurrences.",
     """seen = set()
out = []
for i,row in enumerate(rows):
    pair = tuple(row)
    if pair in seen:
        out.append(i)
    seen.add(pair)
return out""", [["A",1],["A",1]], [], [["X",0]], [["a",1],["b",1]], [["a",0],["a",0],["a",0]])

task("Rank shelves", "shelves(rows)", "Given [id, likes] sort by likes descending and id ascending, returning IDs only.",
     "return [k for k,n in sorted(rows,key=lambda row:(-row[1],row[0]))]",
     [[1,2],[3,4]], [], [[1,0]], [[2,3],[1,3]], [[4,1],[9,2],[3,2]])

task("Annotate writers", "counts(writers, books)", "For each writer ID in order return [writer, book count]. Books contain writer IDs. Include zero counts.",
     """from collections import Counter
totals = Counter(books)
return [[w,totals[w]] for w in writers]""",
     ([1,2],[1,1]), ([],[]), ([1],[1]), ([1],[]), ([2,1],[9,1,2,1]))

task("Prefetch tags", "tags(ids, links)", "Group [post, tag] links by post in one pass. For each requested post return its tag list in first-seen order without duplicates. Missing posts get [].",
     """index = {}
for post, tag in links:
    index.setdefault(post, {})[tag] = True
return [list(index.get(p, {})) for p in ids]""",
     ([1,2],[[1,"a"],[2,"b"]]), ([],[]), ([1],[]), ([1,1],[[1,"x"]]), ([2,1],[[1,"z"],[1,"a"],[1,"z"],[3,"q"]]))

task("Cascade preview", "cascade(root, edges)", "Edges are [parent, child]. Return sorted IDs deleted with root, including root. Follow descendants and visit shared children and cycles only once.",
     """children = {}
for a,b in edges:
    children.setdefault(a, []).append(b)
stack, seen = [root], set()
while stack:
    node = stack.pop()
    if node not in seen:
        seen.add(node)
        stack.extend(children.get(node, []))
return sorted(seen)""",
     (1,[[1,2],[2,3]]), (0,[]), (1,[[2,1]]), (3,[[3,3]]), (1,[[1,2],[2,1],[1,3],[3,2]]))


chapter("23", "REST responses", "Specify serializer rules and collection responses for a small library API.")

task("Read-only fields", "writable(data)", "Keep only title and pages for a write operation. Return a new dictionary, ignoring id and all other fields.",
     "return {k:data[k] for k in ('title','pages') if k in data}",
     {"id":1,"title":"A"}, {}, {"pages":2}, {"pages":0}, {"id":1,"Title":"x","title":""})

task("Required fields", "missing(data, partial)", "On full writes list absent keys in title, pages order. A present null counts as supplied. Partial writes require no keys.",
     "return [] if partial else [k for k in ('title','pages') if k not in data]",
     ({"title":"X"},False), ({},False), ({"pages":5},False), ({},True), ({"pages":None,"title":None},False))

task("Pages validator", "valid_pages(value)", "Return True only for actual integers between 1 and 5000 inclusive. Exclude booleans.",
     "return type(value) is int and 1 <= value <= 5000", 120, None, 1, 5000, True, 5001, "4")

task("View permissions", "permit(method, owner, user)", "GET and HEAD are public. PUT and DELETE require a matching non-null user and owner. Deny all other methods.",
     """if method in ('GET','HEAD'):
    return True
return method in ('PUT','DELETE') and user is not None and user == owner""",
     ("PUT",1,1), ("GET",None,None), ("DELETE",1,2), ("PUT",None,None), ("PATCH",1,1), ("DELETE",0,0))

task("Serializer errors", "errors(rows)", "Convert [index, field, message] rows to a dictionary keyed by index as text, then field, then a list of messages in arrival order.",
     """out = {}
for i,k,msg in rows:
    out.setdefault(str(i),{}).setdefault(k,[]).append(msg)
return out""", [[0,"a","missing"],[1,"b","short"]], [], [[0,"a","bad"]], [[0,"x",""]], [[1,"a","X"],[1,"b","Y"],[1,"a","Z"]])

task("Best format", "format_for(types)", "Choose the first supported response type in client order. Accept application/json or text/csv literally. */* selects application/json. No match gives None.",
     """for t in types:
    if t == '*/*':
        return 'application/json'
    if t in ('application/json','text/csv'):
        return t
return None""", ["text/plain","text/csv"], [], ["application/json"], ["*/*"], ["text/csv","*/*"], ["text/html"])

task("Offset links", "links(count, offset, size)", "Return [previous offset, next offset] or None per unavailable direction. Offset is nonnegative, size positive. Clamp previous to zero. Next must point inside count.",
     """prev = max(0,offset-size) if offset else None
nxt = offset+size
return [prev, nxt if nxt < count else None]""",
     (25,10,10), (0,0,5), (1,0,1), (20,10,10), (12,2,5))

task("Atomic bulk edit", "edit(records, patches)", "Records map text IDs to titles. Patches are [id, new title] pairs. Return an updated copy only if every ID exists, no ID repeats and every trimmed title is nonempty. Otherwise return the original records unchanged.",
     """result = records.copy()
seen = set()
for key,title in patches:
    if key not in records or key in seen or not title.strip():
        return records
    seen.add(key)
    result[key] = title.strip()
return result""", ({"a":"x"},[["a"," y "]]), ({},[]), ({"a":"x"},[["b","z"]]), ({"a":"x"},[["a"," "]]), ({"a":"x"},[["a","b"],["a","c"]]))


chapter("24", "Django application behavior", "Reason about middleware, transactions and query costs across a complete request.")

task("Middleware order", "trace(names)", "Return in:<name> labels in request order, then view, then out:<name> labels in reverse order.",
     "return ['in:'+n for n in names] + ['view'] + ['out:'+n for n in reversed(names)]",
     ["log","time"], [], ["auth"], [""], ["x","x","y"])

task("Skip paths", "tracked(paths)", "Exclude exactly /health and the /static/ subtree from request tracking. Return all other paths unchanged in order.",
     "return [p for p in paths if p != '/health' and not p.startswith('/static/')]",
     ["/","/health"], [], ["/static/app.js"], ["/static"], ["/healthcheck","/health/","/staticx/"])

task("Query budget", "over_budget(rows, limit)", "Rows are [view, count]. Return sorted views whose combined query count exceeds the inclusive limit.",
     """totals = {}
for name,n in rows:
    totals[name] = totals.get(name,0)+n
return sorted(k for k,v in totals.items() if v > limit)""",
     ([["a",4],["b",1]],2), ([],0), ([["x",1]],0), ([["x",3]],3), ([["z",2],["a",4],["z",2]],3))

task("Created signal", "notify(events)", "Each save is [id, created, raw]. List IDs with created true and raw false in input order. Keep multiple genuine creations.",
     "return [k for k,created,raw in events if created and not raw]",
     [[1,True,False],[2,False,False]], [], [[1,True,True]], [[0,True,False]], [[1,True,False],[1,True,False]])

task("Commit hooks", "hooks(events)", "Each string other than commit or rollback queues a callback name. Commit emits queued names in order and clears the queue. Rollback discards them. Return emitted names only.",
     """pending, out = [], []
for e in events:
    if e == 'commit':
        out.extend(pending)
        pending.clear()
    elif e == 'rollback':
        pending.clear()
    else:
        pending.append(e)
return out""", ["a","b","commit"], [], ["a"], ["commit","rollback"], ["a","rollback","b","commit","commit","c"])

task("Locale cache", "invalidate(keys, post)", "Keys are [post id, locale, version]. Return all keys except those for the given post, in input order, across every locale and version.",
     "return [row for row in keys if row[0] != post]",
     ([[1,"ta",1],[2,"en",1]],1), ([],1), ([[0,"en",1]],0), ([[1,"ta",1]],2), ([[1,"en",2],[1,"ta",1],[11,"en",1]],1))

task("Request waterfall", "waterfall(layers, stop)", "Layers have unique names. Append enter:<name> until the stop layer responds, inclusive. If no layer matches append view. Then append leave:<name> in reverse for entered layers only. Return the labels.",
     """entered, out = [], []
for name in layers:
    entered.append(name)
    out.append('enter:'+name)
    if name == stop:
        break
else:
    out.append('view')
return out + ['leave:'+n for n in reversed(entered)]""",
     (["a","b","c"],"b"), ([],None), (["a"],"a"), (["a"],None), (["a","b"],"x"))

task("Nested savepoints", "committed(events)", "A valid nested event stream uses begin, commit and rollback plus change names. Inner commits merge into their parent. Rollback removes that level. Return names surviving outer commits in order. Ignore unfinished transactions. All changes occur inside transactions.",
     """stack = [[]]
for event in events:
    if event == 'begin':
        stack.append([])
    elif event == 'commit':
        changes = stack.pop()
        stack[-1].extend(changes)
    elif event == 'rollback':
        stack.pop()
    else:
        stack[-1].append(event)
return stack[0]""",
     ["begin","x","commit"], [], ["begin","x"], ["begin","commit"], ["begin","begin","x","commit","rollback"], ["begin","a","begin","b","rollback","c","commit"])
