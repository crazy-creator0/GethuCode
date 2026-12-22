"""Server-free Web and APIs exercises."""
import sys
from exercise_builder import main, add_problem

SPECS = []
levels = ['easy', 'easy', 'medium', 'medium', 'hard']


def problem(*args, **kwargs):
    add_problem(SPECS, chapter, levels, *args, **kwargs)
    if chapter == 13:
        for key in ('sig', 'starter', 'sol'):
            SPECS[-1][key] = 'async ' + SPECS[-1][key]


async def build():
    await main(sys.argv[1], SPECS, 'python-pt3', 'web')


chapter = 13
problem("Yielding Counter",
        'Async programs stay responsive only when each task gives others a turn.', "ticks(labels)", "asyncio, cooperative scheduling",
        "A status panel yields control after each label.",
        "In an async function append each label with its one-based position as `[position, label]`, awaiting `asyncio.sleep(0)` after each append. Return the list.",
        "import asyncio\nout = []\nfor i,label in enumerate(labels,1):\n    out.append([i,label])\n    await asyncio.sleep(0)\nreturn out",
        [['tea','bus'],[],['x'],[''],['a','a','b']],
        "Yield without a wall-clock delay.",
        "Enumerate from one to avoid shifting positions. A zero sleep lets other tasks run.")

problem("Receipt Jobs",
        'Pages load faster when independent requests run together.', "jobs(amounts)", "asyncio, gather",
        "A kiosk validates receipts concurrently.",
        "Use gather with one coroutine per signed amount. Return a list in input order with `paid` for positive, `free` for zero and `refund` for negative.",
        "import asyncio\nasync def status(n):\n    await asyncio.sleep(0)\n    return 'paid' if n > 0 else 'free' if n == 0 else 'refund'\nreturn await asyncio.gather(*(status(n) for n in amounts))",
        [[1,-1,0],[],[3],[0],[-2,0,2,-2]],
        "Give zero its own status.",
        "Gather returns results in submission order. Test zero separately from paid receipts.",
        fix=("n > 0", "n >= 0"))

problem("Partial Feed",
        'One failed service should not blank out the whole dashboard.', "feed(raw)", "asyncio, exception isolation",
        "A dashboard must survive malformed numeric feeds.",
        "Convert each string with int in a separate coroutine. Use gather to return integers or `None` at failed positions.",
        "import asyncio\nasync def parse(x):\n    return int(x)\nvalues = await asyncio.gather(*(parse(x) for x in raw), return_exceptions=True)\nreturn [None if isinstance(x,Exception) else x for x in values]",
        [['2','bad','3'],[],['1'],[''],['-1','1.5','0']],
        "Collect failures with successful results.",
        "Enable return_exceptions to keep all positions. Replace exceptions only after gathering.",
        extend=("import asyncio\nasync def parse(x):\n    return int(x)\nreturn await asyncio.gather(*(parse(x) for x in raw))", "handles valid inputs only"))

problem("Deadline Board",
        'Every network call needs a time limit so that users are not left waiting.', "deadlines(delays, limit)", "asyncio, timeouts",
        "An offline simulator measures request delays in virtual ticks.",
        "Run one coroutine per delay, where a tick is one `asyncio.sleep(0)`. Return the delay if it is at most `limit`, otherwise the text `timeout`. Never wait in real time.",
        "import asyncio\nasync def run(delay):\n    for _ in range(min(delay, limit)):\n        await asyncio.sleep(0)\n    if delay > limit:\n        raise TimeoutError\n    return delay\nresults = await asyncio.gather(*(run(d) for d in delays), return_exceptions=True)\nreturn ['timeout' if isinstance(x,TimeoutError) else x for x in results]",
        [([1,4,2],2),([],1),([1],2),([0],0),([3,0,3,2],3)],
        "Separate virtual ticks from elapsed time.",
        "Count only ticks within budget. Returning exceptions as results keeps slow jobs from hiding fast ones.")

problem("Cancelled Previews",
        'Cancelling work nobody needs saves data, battery and server cost.', "previews(names, cancelled)", "asyncio, cancellation",
        "A user closes selected image previews before loading begins.",
        "Schedule one task per name, cancel the specified zero-based positions before yielding and return remaining names in order. Ignore invalid and repeated positions.",
        "import asyncio\nasync def load(name):\n    await asyncio.sleep(0)\n    return name\ntasks = [asyncio.create_task(load(n)) for n in names]\nfor i in set(cancelled):\n    if 0 <= i < len(tasks):\n        tasks[i].cancel()\nresults = await asyncio.gather(*tasks,return_exceptions=True)\nreturn [v for v in results if not isinstance(v,asyncio.CancelledError)]",
        [(['a','b','c'],[1]),([],[]),(['a'],[]),(['b'],[0]),(['a','a','z'],[0,0,-1,3])],
        "Cancel by position rather than name.",
        "Create all tasks before yielding. Gather cancelled results too and filter by the cancellation type.")


chapter = 14
problem("Public Profile",
        'Choosing what to show is safer than listing what to hide.', "profile(record)", "allowlists, response shaping",
        "A class directory publishes only public profile fields.",
        "Return a dictionary with only the `display` and `avatar` fields. Leave out a field that is missing, but keep it if its value is `None`. Ignore every other key.",
        "return {k:record[k] for k in ('display','avatar') if k in record}",
        [{'display':'Jo','private':'x'},{},{'avatar':'a'},{'avatar':None},{'Display':'Jo','display':'','other':1}],
        "Start with permitted keys.",
        "Check membership before reading a field. A null value is different from an absent key.")

problem("Strict Quantity",
        'A server must check types itself because anyone can send any JSON.', "quantity(value)", "validation, types",
        "An order endpoint accepts whole quantities only.",
        "Return `True` only for actual integers from 1 through 50, excluding booleans and text.",
        "return type(value) is int and 1 <= value <= 50",
        [12,None,1,50,True],
        "Boolean values can look like integers.",
        "Check the exact type before the numeric range. This also prevents coercing text.",
        fix=("type(value) is int", "isinstance(value, int)"),
        more=[(0, "Just below the range"), (51, "Just above the range"), ('12', "Number as text")])

problem("Class Notices",
        'Every query must return only what this user is allowed to see.', "notices(user, rows)", "authorization, filtering",
        "A school shows notices to their intended audience.",
        "User is a class name or `None` for a guest. Each `[title, audience]` is public when audience is `None`. Return public and matching titles in order.",
        "return [title for title,group in rows if group is None or group == user]",
        [('A',[['Open',None],['Exam','A'],['Lab','B']]),(None,[]),('B',[['x','B']]),(None,[['y',None],['x','A']]),('A',[['a','AA'],['b','A']])],
        "Check audience equality.",
        "A public notice has no group restriction. All other groups require an exact match.",
        extend=("return [t for t,g in rows if g is None]", "shows public notices only"))

problem("Field Errors",
        'People fix a form faster when all the mistakes are shown at once.', "field_errors(data)", "schema validation, error reporting",
        "A form reports all invalid fields together.",
        "Return the names of the invalid fields, `name` before `age`. `name` must be nonblank text and `age` must be an integer from 5 to 18 excluding booleans. Missing fields fail.",
        "errors = []\nname = data.get('name')\nage = data.get('age')\nif not isinstance(name,str) or not name.strip():\n    errors.append('name')\nif type(age) is not int or not 5 <= age <= 18:\n    errors.append('age')\nreturn errors",
        [{'name':'Jo','age':11},{},{'name':'M'},{'name':'A','age':18},{'age':'10','name':'   '}],
        "Validate fields independently.",
        "Check type before using string or comparison operations. Append errors in schema order.",
        more=[({'name':'Jo','age':5}, "Youngest allowed"), ({'name':'Jo','age':4}, "Too young"),
              ({'name':'Jo','age':19}, "Too old"), ({'name':'Jo','age':True}, "Boolean age")])

problem("Team File Access",
        'Broken access control is one of the most common security holes on the web.', "access(actor, files)", "authorization, precedence",
        "A school drive protects archived and private documents.",
        "Actor is `[name, team, role]` or `None`. Files are `[id, owner, team, archived]`. Guests see nothing. Owners see their own files including archives. Editors also see unarchived files on their own team. Return visible IDs in order.",
        "if actor is None:\n    return []\nname,team,role = actor\nreturn [fid for fid,owner,group,archived in files if owner == name or (role == 'editor' and team == group and not archived)]",
        [(['a','red','editor'],[[1,'b','red',False],[2,'a','blue',True]]),(None,[]),(['a','t','reader'],[[1,'a','t',False]]),(None,[[1,'a','t',False]]),(['x','t','editor'],[[1,'b','t',True],[2,'c','u',False],[3,'x','u',True]])],
        "Separate ownership from editorial rights.",
        "Return early for guests. Apply team and archive restrictions together only to the editor path.",
        more=[((['a','red','reader'],[[1,'b','red',False],[2,'a','red',True]]), "Reader sees no team files")])


chapter = 15
problem("Health Rollup",
        'Uptime dashboards are built by counting status codes.', "health(codes)", "monitoring, HTTP status",
        "A dashboard counts healthy responses.",
        "Return how many integer status codes are in the 200 through 299 range.",
        "return sum(200 <= code < 300 for code in codes)",
        [[200,404,204],[],[201],[199,200,299,300],[301,503,202]],
        "Use a half-open interval.",
        "Include 200 and stop before 300. Each true comparison adds one.")

problem("Feature Switch",
        'Settings arrive as text, and the text "false" must not switch a feature on.', "enabled(value)", "configuration, parsing",
        "A deployment reads an optional text flag.",
        "Return `True` only for `yes`, `true` or `1`, ignoring case and surrounding whitespace. `None` means disabled.",
        "return (value or '').strip().lower() in ('yes','true','1')",
        [' YES ',None,'1','','false'],
        "Normalize before matching.",
        "Default missing text to the empty string. Compare whole values to avoid accepting partial matches.",
        fix=(".strip()", ""))

problem("Compact Events",
        'Log tools can search JSON lines but not free text.', "events(rows)", "JSON, structured logging",
        "An operator exports one compact JSON line per request.",
        "For `[path, status]` rows return a list of JSON strings with sorted keys path and status, no separator spaces and literal Unicode characters.",
        "import json\nreturn [json.dumps({'path':p,'status':s}, sort_keys=True, separators=(',',':'), ensure_ascii=False) for p,s in rows]",
        [[['/tea',200],['/cup',404]],[],[['/',204]],[['',500]],[['/é"',400],['/a\nb',201]]],
        "Use the JSON encoder for escaping.",
        "Specify compact separators and Unicode output. The encoder escapes embedded line breaks safely.",
        extend=("return [p for p,s in rows]", "exports only paths"))

problem("Restart Budget",
        'Servers that keep restarting need a person, and this rule raises the alarm.', "restart(times, window)", "monitoring, sliding window",
        "A supervisor flags three restarts within a time window.",
        "`times` holds restart times in seconds, in ascending order. Return the first time at which three restarts have happened within `window` seconds, counting both ends. Return `None` if that never happens. Restarts at the same second count separately.",
        "for i in range(2,len(times)):\n    if times[i]-times[i-2] <= window:\n        return times[i]\nreturn None",
        [([1,2,4,9],4),([],2),([1],0),([1,3,6],5),([2,2,2],0)],
        "Check the third most recent event.",
        "Three consecutive times suffice for the earliest match. Equality includes the left boundary.",
        more=[(([0,10,11,30],5), "Two close restarts are not three")])

problem("Retry Clock",
        'Waiting longer after each failure gives a busy server time to recover.', "retry(codes, retries, cap)", "backoff, fake clock",
        "A test clock records retry times without sleeping.",
        "`codes` lists the status each attempt would get. The first attempt is at second 0. Retry only after 429 or 500 to 599, at most `retries` extra times. Wait 1, 2, 4 and so on seconds before each retry, but never more than `cap`. Return a `[time, code]` pair for each attempt made.",
        "now = 0\nout = []\nfor i,code in enumerate(codes[:retries+1]):\n    out.append([now,code])\n    if code != 429 and not 500 <= code <= 599:\n        break\n    now += min(cap, 2**i)\nreturn out",
        [([503,429,200],3,5),([],1,2),([200],4,2),([500,200],0,1),([500,500,500,404,200],5,2)],
        "Separate the attempt from the next delay.",
        "Advance only after a retryable status. Cap each delay individually before adding it to the clock.",
        more=[(([599,499,200],3,4), "Highest retryable code"), (([600,200],3,4), "Just above the 5xx range")])


chapter = 16
problem("Search Payload",
        'Skipping blank searches saves needless server calls.', "payload(text)", "request shaping, strings",
        "A search box sends a query only for nonblank text.",
        "Return a dictionary with q set to trimmed text, or an empty dictionary for blank text.",
        "return {'q':text.strip()} if text.strip() else {}",
        [' tea ','','x','  ','a  b'],
        "Trim only the edges.",
        "Test the trimmed string before creating a key. Inner spaces remain intact.")

problem("Response Banner",
        'Clear messages after a save tell people whether their work is safe.', "banner(reply)", "response handling, dictionaries",
        "A client displays a message after a save.",
        "Return `Saved` when `ok` is exactly `True`. Otherwise return the `error` text, or `Try again` if it is missing or empty.",
        "if reply.get('ok') is True:\n    return 'Saved'\nreturn reply.get('error') or 'Try again'",
        [{'ok':False,'error':'Busy'},{},{'ok':True},{'error':''},{'ok':'false','error':'Denied'}],
        "Check for an actual boolean.",
        "Use identity to check success. Fall back when the error string is empty.",
        fix=("is True", "!= False"))

problem("Page Envelope",
        'Long lists are sent page by page, and the client must know when to stop.', "page(items, start, size)", "pagination, JSON",
        "A list endpoint returns a slice and a continuation offset.",
        "For nonnegative start and positive size return a dictionary. `items` is the page that begins at `start`. `next` is `start + size` if more items remain, else `None`.",
        "end = start+size\nreturn {'items':items[start:end], 'next':end if end < len(items) else None}",
        [([1,2,3],0,2),([],0,1),([1],0,2),([1,2],0,2),([1,2],4,1)],
        "Check for an item past the page.",
        "The slice end is exclusive. An end equal to the length means there is no next page.",
        extend=("return {'items':items[start:start+size]}", "returns only page contents"))

problem("Request Patches",
        "Sending only the changes avoids overwriting someone else's edits.", "changes(before, after)", "JSON, partial updates",
        "An editor sends only changed fields.",
        "Return a dictionary with each key of `after` that is new or has a new value, plus `None` for each key that was removed. A new key counts even if its value is `None`. Values are text or `None`.",
        "patch = {k:v for k,v in after.items() if k not in before or before[k] != v}\npatch.update({k:None for k in before if k not in after})\nreturn patch",
        [({'a':'x','b':'y'},{'a':'z'}),({},{}),({},{'a':'x'}),({'x':None},{'x':None}),({'a':'x'},{'b':None})],
        "Test membership separately from value.",
        "Compare keys present in the new state first. A second pass adds deletions without confusing missing fields with nulls.")

problem("Stale Reply Guard",
        'Without this check, a slow old search can replace the newest results.', "replies(events)", "race conditions, state",
        "Search responses may arrive after a newer request.",
        "Each event is `[kind, id, text]`, where kind is `start` or `finish`. A start always has a new id and makes older requests stale, but does not change the screen. A finish shows its text only if it is the first finish for the latest started id. The screen starts empty. Return the text on screen after each event.",
        "pending = None\ndisplay = ''\nout = []\nfor kind,key,text in events:\n    if kind == 'start':\n        pending = key\n    elif pending == key:\n        display = text\n        pending = None\n    out.append(display)\nreturn out",
        [[['start',1,''],['finish',1,'tea']],[],[['finish',4,'old']],[['start',0,''],['finish',0,'x']],[['start',1,''],['start',2,''],['finish',1,'a'],['finish',2,'b'],['finish',2,'c'],['start',3,'']]],
        "Remember just the pending request.",
        "Starting overwrites the pending id. Clearing it on success blocks repeated replies while preserving the display.")

