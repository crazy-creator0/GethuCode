import { PYTHON_FILES } from './engineHashes.js';
import { guardLoops, LOOP_MESSAGE } from './loopGuard.js';
import { executeHTML, executeDOM } from './htmlgrader.js';
import { canvasHarness } from './canvasHarness.js';
import { deploymentHarness } from './deploymentHarness.js';
import { executeJava } from './java/client.js';
import { runSql, gradeSql } from './sqlrun.js';
import { gradeNode } from './nodekit.js';
import { runnerOf } from './runners.js';
/** Extract the function name from a `function foo(...)` signature string. Defaults to 'solution'. */
export function extractFuncName(signature){
  var match = signature.match(/function\s+([\w$]+)/) || signature.match(/^\s*class\s+(\w+)/) || signature.match(/^\s*(?:const|let|var)\s+(\w+)\s*=/);
  return match ? match[1] : 'solution';
}

/** Python entry point: the last top-level `def`/`async def` in the signature (projects list helpers first). */
export function extractPythonFuncName(signature){
  var re = /^(?:async\s+)?def\s+(\w+)/gm, m, last = null;
  while ((m = re.exec(signature || '')) !== null) last = m[1];
  var cls = /^class\s+(\w+)/m.exec(signature || '');
  return last || (cls ? cls[1] : 'solution');
}

/** True when a challenge is written in Python (graded with Pyodide, not the JS runner). */
export function isJavaChallenge(challenge) {
  return challenge.track === 'java' || challenge.language === 'java';
}

export function isPythonChallenge(challenge){
  if (challenge.language) return challenge.language === 'python';
  var sig = challenge.functionSignature || '';
  if (/^\s*function\s/m.test(sig)) return false;
  return /^python/.test(challenge.track || '') || /^(?:async\s+)?def\s/m.test(sig);
}

/**
 * Code that runs INSIDE the sandboxed runner iframe. It is serialised with
 * Function.prototype.toString, so it must not reference anything outside itself.
 * - user code is loaded with an indirect (global, non-strict) eval, so both
 *   `function f(){}` and `const f = () => {}` work
 * - function inputs arrive as {__wdmFn: source} and are revived here
 * - `runCode` test cases run a snippet with the user's function in scope
 * - promise results are awaited (a rejection is compared to `expected` when tc.error is set)
 */
function codeRunnerMain(DEFAULT_TIMEOUT, MAX_DEPTH) {
  var timeoutId = null;
  var done = false;
  function send(msg) { if (!done) { done = true; window.parent.postMessage(msg, '*'); } }
  function __deepEq(a, b, depth) {
    if (depth > MAX_DEPTH) return false;
    if (a === b) return true;
    if (typeof a === 'number' && typeof b === 'number' && isNaN(a) && isNaN(b)) return true;
    if (a == null || b == null) return a === b;
    if (typeof a !== typeof b) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) if (!__deepEq(a[i], b[i], depth + 1)) return false;
      return true;
    }
    if (typeof a === 'object') {
      var ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      for (var j = 0; j < ka.length; j++) if (!__deepEq(a[ka[j]], b[ka[j]], depth + 1)) return false;
      return true;
    }
    return false;
  }
  function validate(c) {
    var f = ['import ', 'import(', 'require(', 'fetch(', 'XMLHttpRequest', 'WebSocket(', 'importScripts('];
    for (var i = 0; i < f.length; i++) if (c.indexOf(f[i]) !== -1) throw new Error('Forbidden API: ' + f[i]);
  }
  var globalEval = eval;
  function load(code, name) {
    var fn = globalEval(code + '\n;typeof ' + name + ' === "function" ? ' + name + ' : undefined');
    if (typeof fn !== 'function') throw new Error(name + ' is not defined. Keep the function name from the starter code.');
    return fn;
  }
  function revive(v) {
    if (v && typeof v === 'object') {
      if (typeof v.__wdmFn === 'string') return globalEval('(' + v.__wdmFn + ')');
      if (Array.isArray(v)) return v.map(revive);
      var o = {};
      Object.keys(v).forEach(function (k) { o[k] = revive(v[k]); });
      return o;
    }
    return v;
  }
  function safe(v) {
    if (typeof v === 'function') return String(v);
    if (v === undefined) return 'undefined';
    try { return JSON.parse(JSON.stringify(v)); } catch (e) { return String(v); }
  }
  function runOne(fn, funcName, tc) {
    return new Promise(function (resolve) {
      var value;
      try {
        if (tc.runCode) value = new Function(funcName, tc.runCode)(fn);
        else value = fn.apply(null, revive(tc.input || []));
      } catch (e) { resolve({ threw: true, value: e && e.message ? e.message : String(e) }); return; }
      if (value && typeof value.then === 'function') {
        value.then(function (v) { resolve({ value: v }); }, function (e) { resolve({ threw: true, value: e && e.message ? e.message : String(e) }); });
      } else resolve({ value: value });
    });
  }
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.type !== 'runCode') return;
    timeoutId = setTimeout(function () {
      send({ type: 'result', ok: false, results: [], error: 'Execution timed out (infinite loop or a promise that never settles?)' });
    }, d.timeout || DEFAULT_TIMEOUT);
    var fn;
    try { if (!d.raw) validate(d.userCode); fn = load(d.userCode, d.funcName); }
    catch (err) { clearTimeout(timeoutId); send({ type: 'result', ok: false, results: [], error: '' + err.message }); return; }
    var results = [];
    var chain = Promise.resolve();
    d.testCases.forEach(function (tc, i) {
      chain = chain.then(function () {
        window.__loopStopped = false;
        return runOne(fn, d.funcName, tc).then(function (r) {
          if (window.__loopStopped) { results.push({ index: i, pass: false, actual: d.loopMessage, expected: tc.expected, error: true }); return; }
          var pass = tc.error ? (r.threw && (tc.expected == null || __deepEq(r.value, tc.expected, 0))) : (!r.threw && __deepEq(r.value, tc.expected, 0));
          results.push({ index: i, pass: pass, actual: safe(r.value), expected: tc.expected, error: r.threw && !tc.error });
        });
      });
    });
    chain.then(function () {
      clearTimeout(timeoutId);
      send({ type: 'result', ok: results.every(function (r) { return r.pass; }), results: results });
    });
  });
  window.parent.postMessage({ type: 'ready' }, '*');
}

/** Generate the sandboxed iframe HTML for running JavaScript challenge code (runCode messages, deepEq checks, "timed out" guard). */
export function makeCodeRunnerHtml() {
  return '<!DOCTYPE html><html><head><script>' +
    '"use strict";(' + codeRunnerMain.toString() + ')(' + DEFAULT_TIMEOUT_MS + ',' + MAX_RUNNER_DEEP_EQ_DEPTH + ');' +
    '<\/script></head><body></body></html>';
}

/** Functions can't cross postMessage, so send them as source and revive them in the runner. */
function serializeTestCases(testCases) {
  function enc(v) {
    if (typeof v === 'function') return { __wdmFn: v.toString() };
    if (Array.isArray(v)) return v.map(enc);
    if (v && typeof v === 'object') {
      var o = {};
      Object.keys(v).forEach(function (k) { o[k] = enc(v[k]); });
      return o;
    }
    return v;
  }
  return testCases.map(function (tc) {
    var out = {};
    Object.keys(tc).forEach(function (k) { out[k] = k === 'input' ? enc(tc[k]) : tc[k]; });
    return out;
  });
}

/** Generate the sandboxed iframe HTML for running CSS challenge code. */
export function makeCSSRunnerHtml() {
  return '<!DOCTYPE html><html><head><script>' +
  '"use strict";' +
  'var __results=[];var __timedOut=false;var __timeoutId;' +
  'var __cssRules=[];' +
  // A value that does not look like a selector (e.g. 'scale', 'box-shadow') is searched for in the CSS text instead.
  'var __rawCss="";function __isSel(v){return /^[.#@:\\[*]/.test(v)||/[\\s>+~(]/.test(v);}' +
  'function __selMatch(r,sel){return r.selector.split(",").map(function(s){return s.trim();}).some(function(s){return s===sel||s.indexOf(sel+":")!==-1||s.indexOf(sel+" ")!==-1||s.indexOf(sel+".")!==-1||s.indexOf(sel+"#")!==-1||s.indexOf(sel+"[")!==-1;});}' +
  'function __norm(v){return String(v).toLowerCase().replace(/\\s+/g,"").replace(/(^|[^\\d.])0(px|deg|s|%)/g,"$10");}' +
  'function __hasSelector(sel){if(!__isSel(sel))return __rawCss.toLowerCase().indexOf(sel.toLowerCase())!==-1;return __cssRules.some(function(r){return __selMatch(r,sel);});}' +
  'function __hasDeclaration(sel,prop,val){return __cssRules.some(function(r){if(!__selMatch(r,sel))return false;var got=r.style?r.style.getPropertyValue(prop):"";if(!got){var m=r.declarations.split(";").map(function(d){return d.trim();}).filter(function(d){return d.split(":")[0].trim()===prop;})[0];got=m?m.split(":").slice(1).join(":"):"";}if(!got)return false;return !val||__norm(got).indexOf(__norm(val))!==-1;});}' +
  'function __countSelectors(sel){if(!__isSel(sel))return __cssRules.filter(function(r){return (r.selector+"{"+r.declarations+"}").indexOf(sel)!==-1;}).length;return __cssRules.filter(function(r){return __selMatch(r,sel);}).length;}' +
  'function __hasKeyframe(name){return __cssRules.filter(function(r){return r.isKeyframe&&r.selector.split(",").map(function(s){return s.trim();}).some(function(s){return s.indexOf(name)!==-1;});}).length;}' +
  'var __DEEP_EQ_MAX_DEPTH=' + MAX_RUNNER_DEEP_EQ_DEPTH + ';function __deepEq(a,b,depth){if(depth==null)depth=0;if(depth>__DEEP_EQ_MAX_DEPTH)return false;if(a===b)return true;if(a==null||b==null)return a===b;if(typeof a!==typeof b)return false;if(Array.isArray(a)&&Array.isArray(b)){if(a.length!==b.length)return false;for(var i=0;i<a.length;i++)if(!__deepEq(a[i],b[i],depth+1))return false;return true;}if(typeof a==="object"&&a!==null&&b!==null){var ka=Object.keys(a),kb=Object.keys(b);if(ka.length!==kb.length)return false;for(var i=0;i<ka.length;i++){var k=ka[i];if(!__deepEq(a[k],b[k],depth+1))return false;}return true;}return false;}function __validateCode(c){var f=["import ","import(","require(","fetch(","XMLHttpRequest","WebSocket(","importScripts("];for(var i=0;i<f.length;i++){if(c.indexOf(f[i])!==-1)throw new Error("Forbidden API: "+f[i]);}}function __load(code,name){var __g=(0,eval);var f=__g(code+"\\n;typeof "+name+"===\\"function\\"?"+name+":undefined");if(typeof f!=="function")throw new Error(name+" is not defined. Keep the function name from the starter code.");return f;}' +
  'window.addEventListener("message",function(e){' +
    'var d=e.data;' +
          'if(d.type==="runCSS"){' +
      'clearTimeout(__timeoutId);__results=[];__cssRules=[];__timedOut=false;' +
      '__timeoutId=setTimeout(function(){__timedOut=true;window.parent.postMessage({type:"result",ok:false,results:[],error:"Execution timed out"},"*");},d.timeout||' + DEFAULT_TIMEOUT_MS + ');' +
      'try{' +
        '__validateCode(d.userCode);' +
        'var __fn=__load(d.userCode,d.funcName);' +
        'try{' +
          'var __raw=__fn();' +
          'if(typeof __raw!=="string")throw new Error("getStyles() must return a CSS string");' +
          'var __style=document.createElement("style");' +
          '__style.textContent=__raw;__rawCss=__raw;' +
          'document.head.appendChild(__style);' +
          'var __sheet=document.styleSheets[document.styleSheets.length-1];' +
          'for(var __i=0;__i<__sheet.cssRules.length;__i++){' +
            'var __rule=__sheet.cssRules[__i];' +
            'if(__rule.type===CSSRule.STYLE_RULE){' +
              '__cssRules.push({selector:__rule.selectorText,declarations:__rule.style.cssText,style:__rule.style,type:"style"});' +
            '}else if(__rule.type===CSSRule.KEYFRAMES_RULE){' +
              'var kf="";' +
              'for(var j=0;j<__rule.cssRules.length;j++){kf+=__rule.cssRules[j].keyText+"{"+__rule.cssRules[j].style.cssText+"}";}' +
              '__cssRules.push({selector:"@keyframes "+__rule.name,declarations:kf,isKeyframe:true,type:"keyframes"});' +
            '}else if(__rule.type===CSSRule.MEDIA_RULE){' +
              'var mb="";' +
              'for(var j=0;j<__rule.cssRules.length;j++){if(__rule.cssRules[j].type===CSSRule.STYLE_RULE){mb+=__rule.cssRules[j].selectorText+"{"+__rule.cssRules[j].style.cssText+"}";}}' +
              '__cssRules.push({selector:"@media "+__rule.conditionText,declarations:mb});' +
            '}' +
          '}' +
        '}catch(e){__results.push({index:0,pass:false,actual:""+e.message,expected:"valid CSS",error:true});}' +
        'function __cmpCount(cnt,op,val){switch(op){case"===":return cnt===val;case"!==":return cnt!==val;case">":return cnt>val;case"<":return cnt<val;case">=":return cnt>=val;case"<=":return cnt<=val;default:return cnt!==val;}}' +
        'd.testCases.forEach(function(tc,i){' +
          'if(tc.cssChecks){' +
            'try{' +
              'var __pass=true;var __detail="";' +
              'tc.cssChecks.forEach(function(chk){' +
                'var valStr=String(chk.value);' +
                'if(chk.type==="hasSelector"){if(!__hasSelector(valStr)){__pass=false;__detail+="Missing selector: "+valStr+"\\\\n";}}' +
                'else if(chk.type==="hasDeclaration"){if(!__hasDeclaration(String(chk.selector),String(chk.property),chk.value==null?"":String(chk.value))){__pass=false;__detail+="Missing "+chk.property+": "+JSON.stringify(chk.value)+" in "+JSON.stringify(chk.selector)+"\\\\n";}}' +
                'else if(chk.type==="hasKeyframe"){if(!__hasKeyframe(valStr)){__pass=false;__detail+="Missing @keyframes "+valStr+"\\\\n";}}' +
                'else if(chk.type==="countSelectors"){var cnt=__countSelectors(valStr);if(!__cmpCount(cnt,chk.op||"!==",chk.count)){__pass=false;__detail+="Expected "+chk.count+" selectors matching "+valStr+", got "+cnt+"\\\\n";}}' +
              '});' +
              '__results.push({index:i,pass:__pass,actual:__detail||"all checks passed",expected:"all "+tc.cssChecks.length+" checks"});' +
            '}catch(e){__results.push({index:i,pass:false,actual:""+e.message,expected:"valid CSS",error:true});}' +
          '}else{' +
            'try{' +
              'var __actual=__fn.apply(null,JSON.parse(JSON.stringify(tc.input||[])));' +
              '__results.push({index:i,pass:__deepEq(__actual,tc.expected),actual:__actual,expected:tc.expected});' +
            '}catch(e){__results.push({index:i,pass:false,actual:""+e.message,expected:tc.expected,error:true});}' +
          '}' +
        '});' +
        'if(!__timedOut){' +
          'var __ok=__results.every(function(r){return r.pass;});' +
          'window.parent.postMessage({type:"result",ok:__ok,results:__results},"*");' +
        '}' +
      '}catch(e){' +
        'window.parent.postMessage({type:"result",ok:false,results:[],error:""+e.message},"*");' +
      '}' +
    '}' +
  '});' +
  'window.parent.postMessage({type:"ready"},"*");' +
  '<\/script></head><body></body></html>';
}

function executeInSandbox(runnerHtml, params, timeoutMs) {
  timeoutMs = timeoutMs || 3000;
  return new Promise(function(resolve) {
    var iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.setAttribute('sandbox', 'allow-scripts');
    document.body.appendChild(iframe);

    var blob = new Blob([runnerHtml], { type: 'text/html' });
    var url = URL.createObjectURL(blob);
    iframe.src = url;

    var timedOut = false;
    var timer = setTimeout(function() {
      timedOut = true;
      cleanup();
      resolve({ ok: false, results: [], error: 'Execution timed out' });
    }, timeoutMs);

    function cleanup() {
      window.removeEventListener('message', msgHandler);
      URL.revokeObjectURL(url);
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }

    var expectedOrigin = 'null';

    function msgHandler(e) {
      if (e.source !== iframe.contentWindow) return;
      if (e.origin !== expectedOrigin) return;
      if (e.data.type === 'ready') {
        params.timeout = timeoutMs;
        // sandboxed iframe has an opaque origin, so '*' is the only valid target
        iframe.contentWindow.postMessage(params, '*');
      } else if (e.data.type === 'result') {
        clearTimeout(timer);
        if (!timedOut) {
          resolve({ ok: e.data.ok, results: e.data.results, error: e.data.error });
        }
        cleanup();
      }
    }
    window.addEventListener('message', msgHandler);
  });
}

var CODE_RUNNER_HTML = null;
var CSS_RUNNER_HTML = null;

function getCodeRunnerHtml() {
  if (!CODE_RUNNER_HTML) CODE_RUNNER_HTML = makeCodeRunnerHtml();
  return CODE_RUNNER_HTML;
}

function getCSSRunnerHtml() {
  if (!CSS_RUNNER_HTML) CSS_RUNNER_HTML = makeCSSRunnerHtml();
  return CSS_RUNNER_HTML;
}

export const DEFAULT_TIMEOUT_MS = 3000;
export const MAX_CODE_LENGTH = 50000;
export const MAX_RUNNER_DEEP_EQ_DEPTH = 50;

var FORBIDDEN_PATTERNS = [
  /\bimport\s*[`'"(\/]/,
  /\brequire\s*\(/,
  /\bfetch\s*\(/,
  /\bXMLHttpRequest\b/,
  /\bWebSocket\s*\(/,
  /\bimportScripts\s*\(/,
];

function validateUserCode(code) {
  for (var i = 0; i < FORBIDDEN_PATTERNS.length; i++) {
    if (FORBIDDEN_PATTERNS[i].test(code)) {
      return { ok: false, error: 'Code contains forbidden API calls (network/module APIs are not allowed in challenge code)' };
    }
  }
  return null;
}

/** Execute JavaScript challenge code in a sandboxed iframe with test cases. Returns { ok, results, error }. */
export function executeCode(userCode, testCases, funcName, timeoutMs, opts) {
  timeoutMs = timeoutMs || DEFAULT_TIMEOUT_MS;
  return executeInSandbox(getCodeRunnerHtml(), {
    type: 'runCode',
    userCode: opts && opts.raw ? userCode : guardLoops(userCode, { limitMs: 1500 }),
    loopMessage: LOOP_MESSAGE,
    testCases: serializeTestCases(testCases),
    funcName: funcName,
    raw: !!(opts && opts.raw)
  }, timeoutMs).then(function(data) {
    if (data.error) {
      return {
        ok: false,
        error: data.error,
        results: testCases.map(function(tc, i) {
          return { index: i, pass: false, actual: data.error, expected: tc.expected, error: true };
        })
      };
    }
    return { ok: data.ok, results: data.results };
  });
}

/** Execute CSS challenge code in a sandboxed iframe with test cases. Returns { ok, results, error }. */
export function executeCSS(userCode, testCases, funcName, timeoutMs) {
  timeoutMs = timeoutMs || DEFAULT_TIMEOUT_MS;
  return executeInSandbox(getCSSRunnerHtml(), {
    type: 'runCSS',
    userCode: guardLoops(userCode, { limitMs: 1500 }),
    testCases: testCases,
    funcName: funcName
  }, timeoutMs).then(function(data) {
    if (data.error) {
      return {
        ok: false,
        error: data.error,
        results: testCases.map(function(tc, i) {
          return { index: i, pass: false, actual: data.error, expected: tc.expected, error: true };
        })
      };
    }
    return { ok: data.ok, results: data.results };
  });
}

export var PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.26.1/full/';
var PY_LOAD_TIMEOUT_MS = 60000;
var PY_RUN_TIMEOUT_MS = 8000;

/** Python test harness, run inside Pyodide. Reads the job from __wdm_job, returns JSON. */
var PY_HARNESS = [
  'import json, inspect, io, contextlib, itertools',
  'import os as _wdm_os',
  '_wdm_os.environ.setdefault("MPLBACKEND", "Agg")',
  '_job = json.loads(__wdm_job)',
  canvasHarness,
  deploymentHarness,
  `def _repeat_case(ns, fn, n):
    original = getattr(fn, "__wrapped__", None)
    if not callable(original) or fn.__name__ != "square" or original(n) != n * n:
        raise AssertionError("Decorate square with @repeat(3) and preserve its metadata")
    for times in (0, 1, 2, 4):
        calls = []
        def counter(value):
            """Report a different result on every invocation."""
            calls.append(value)
            return len(calls)
        repeated = ns["repeat"](times)(counter)
        if (getattr(repeated, "__wrapped__", None) is not counter or
                repeated.__name__ != counter.__name__ or repeated.__doc__ != counter.__doc__):
            raise AssertionError("Use functools.wraps on the wrapper")
        if repeated(n) != list(range(1, times + 1)) or calls != [n] * times:
            raise AssertionError("Call the function once per repetition and collect each result in order")
    return fn(n)`,
  `def _decorator_studio(ns, fn, word):
    def sample(word):
        """A different function to check that decorators use its result."""
        return word.upper() + "!"
    def emphasize(text): return f"*** {text} ***"
    def double(text): return text + "\\n" + text
    def frame(text): return "╔═══╗\\n" + text + "\\n╚═══╝"
    layers = [("emphasize", emphasize), ("double", double), ("frame", frame)]
    expected = [word]
    for name, transform in layers:
        decorate = ns.get(name)
        if not callable(decorate): raise TypeError(f"Define the {name} decorator")
        wrapped = decorate(sample)
        if (getattr(wrapped, "__wrapped__", None) is not sample or
                wrapped.__name__ != sample.__name__ or wrapped.__doc__ != sample.__doc__):
            raise AssertionError(f"Use functools.wraps in {name} to preserve metadata")
        if wrapped(word) != transform(sample(word)):
            raise AssertionError(f"{name} must transform the wrapped function's result")
        expected.append(transform(expected[-1]))
    current = fn
    for name, _ in reversed(layers):
        if getattr(current, "__name__", None) != "base" or not hasattr(current, "__wrapped__"):
            raise AssertionError(f"Check the {name} layer and functools.wraps")
        if current(word) != expected.pop():
            raise AssertionError(f"Check the output and order of the {name} layer")
        current = current.__wrapped__
    if hasattr(current, "__wrapped__") or current(word) != word:
        raise AssertionError("Start with an undecorated base that returns word")
    return fn(word)`,
  `def _login_case(ns, fn, args):
    import sqlite3
    username, password = args
    accounts = [(1, "river", "record-A"), (2, "O'Neil", "record-B")]
    calls = []
    def verify_password(candidate, record):
        calls.append((candidate, record))
        return (candidate, record) in [("sample-A", "record-A"), ("sample-B", "record-B")]
    class LoginCursor(sqlite3.Cursor):
        used = False
        def execute(self, sql, params=()):
            values = list(params.values()) if isinstance(params, dict) else list(params)
            if values != [username] or password in sql or username in sql:
                raise AssertionError("Bind just the username separately from SQL")
            self.used = True
            return super().execute(sql, params)
    with contextlib.closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE TABLE users(id INTEGER PRIMARY KEY, username TEXT UNIQUE, password_hash TEXT)")
        db.executemany("INSERT INTO users VALUES (?, ?, ?)", accounts)
        db.execute("PRAGMA query_only = ON")
        cursor = db.cursor(LoginCursor)
        ns["verify_password"] = verify_password
        result = fn(cursor, username, password)
        if not cursor.used: raise AssertionError("Use the supplied cursor")
        if calls != [(password, record) for _, user, record in accounts if user == username]:
            raise AssertionError("Verify the submitted password against the matching record")
        return result`,
  `def _mock_test(ns, test, field):
    import pytest, requests
    def blocked(*args, **kwargs):
        raise RuntimeError("Replace requests.get with monkeypatch before calling get_user")
    def run(broken):
        calls = []
        with pytest.MonkeyPatch.context() as patch:
            patch.setattr(requests, "get", blocked)
            def get_user(user_id):
                if requests.get is blocked: return blocked()
                calls.append(user_id)
                base = "https://other.example.com" if broken and field == "url" else "https://api.example.com"
                data = requests.get(f"{base}/users/{user_id}").json()
                if not isinstance(data, dict) or not {"id", "name"} <= data.keys():
                    raise TypeError("Mock a JSON object with id and name")
                if broken and field != "url": return {**data, field: None}
                return data
            patch.setitem(ns, "get_user", get_user)
            test(patch)
            if not calls: raise RuntimeError("Call get_user inside the test")
    run(False)
    try: run(True)
    except AssertionError: return True
    raise AssertionError("Your test missed a wrong " + field)`,
  `def _discount_test(ns, test, target):
    original = ns["calculate_discount"]
    test()
    try:
        for offset in [1e-9, 1]:
            def discount(price, percent):
                delta = offset if [price, percent] == target else 0
                return price * (1 - percent / 100) + delta
            ns["calculate_discount"] = discount
            try:
                test()
            except AssertionError:
                if offset == 1: return True
                raise AssertionError("Use pytest.approx to allow small rounding differences")
        raise AssertionError(f"Your test missed an incorrect result for {target}")
    finally:
        ns["calculate_discount"] = original`,
  `def _insert_user(fn, tc):
    import sqlite3
    with contextlib.closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE TABLE users(id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, age INTEGER NOT NULL CHECK(age >= 0))")
        rows = tc["insertRows"].copy()
        db.executemany("INSERT INTO users(name, age) VALUES (?, ?)", rows)
        db.commit()
        events = []
        db.set_trace_callback(lambda sql: events.append(sql.strip().upper()))
        value = fn(db, *tc["input"])
        operation = "ROLLBACK" if tc["expected"] == -1 else "COMMIT"
        if db.in_transaction or operation not in events:
            raise AssertionError("Finish the transaction with " + operation)
        if operation == "COMMIT": rows.append(tc["input"])
        if [list(row) for row in db.execute("SELECT name, age FROM users ORDER BY id")] != rows:
            raise AssertionError("Check the rows left in users")
        return value
def _query_users(fn, tc):
    import sqlite3
    class QueryCursor(sqlite3.Cursor):
        bound = False
        def execute(self, sql, params=()):
            values = params.values() if isinstance(params, dict) else params
            if tc["input"][0] in values: self.bound = True
            return super().execute(sql, params)
    with contextlib.closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE TABLE users (name TEXT, age INTEGER)")
        db.executemany("INSERT INTO users VALUES (?, ?)", tc["userRows"])
        cursor = db.cursor(QueryCursor)
        result = fn(cursor, *tc["input"])
        if not cursor.bound: raise AssertionError("Pass min_age as a parameter to cursor.execute")
        return result`,
  `async def _bounded_tasks(ns, fn, args, require_group):
    import asyncio, types
    words, limit = args[0], args[1] if len(args) > 1 else 3
    if limit < 1:
        try: await fn(*args)
        except ValueError: return "ValueError"
        raise AssertionError("Reject a nonpositive limit with ValueError")
    active = peak = started = 0
    class ObservedSemaphore(asyncio.Semaphore):
        async def acquire(self):
            nonlocal active, peak
            ok = await super().acquire()
            active += 1
            peak = max(active, peak)
            return ok
        def release(self):
            nonlocal active
            active -= 1
            return super().release()
    class ObservedGroup(asyncio.TaskGroup):
        def create_task(self, *args, **kwargs):
            nonlocal started
            started += 1
            return super().create_task(*args, **kwargs)
    proxy = types.SimpleNamespace(**vars(asyncio))
    proxy.Semaphore, proxy.TaskGroup = ObservedSemaphore, ObservedGroup
    originals = {}
    for name, obj in list(ns.items()):
        for target, replacement in [(asyncio, proxy), (asyncio.Semaphore, ObservedSemaphore), (asyncio.TaskGroup, ObservedGroup)]:
            if obj is target:
                originals[name] = obj
                ns[name] = replacement
    try:
        result = await fn(*args)
        if require_group and started != len(words): raise AssertionError("Create one TaskGroup task per word")
        if active or peak != min(limit, len(words)):
            raise AssertionError("Share the semaphore and yield while holding it")
        return result
    finally:
        ns.update(originals)`,
  `async def _api_scenario(code, requests, models):
    from fastapi import FastAPI
    from pydantic import BaseModel
    scope = {"__name__": "__wdm_solution__"}
    exec(compile(code, "solution.py", "exec"), scope)
    app = scope["app"]
    if not isinstance(app, FastAPI) or not all(issubclass(scope[k], BaseModel) for k in models):
        raise TypeError("Use FastAPI and Pydantic models for " + " and ".join(models))
    results = []
    for method, path, *payload in requests:
        messages = []
        async def receive():
            return {"type": "http.request", "body": json.dumps(payload[0]).encode() if payload else b"", "more_body": False}
        async def send(message):
            messages.append(message)
        await app({"type": "http", "asgi": {"version": "3.0"}, "http_version": "1.1",
                   "method": method, "path": path.partition("?")[0], "scheme": "http",
                   "query_string": path.partition("?")[2].encode(),
                   "headers": [(b"content-type", b"application/json"), (b"host", b"testserver")]}, receive, send)
        status = messages[0]["status"]
        body = b"".join(m.get("body", b"") for m in messages)
        if status == 204 and body: raise AssertionError("204 requires an empty body")
        results.append([status] if status >= 400 else [status, json.loads(body) if body else None])
    return results`,
  `def _score_tests(ns, fn, tc):
    import ast
    functions = [node for node in ast.parse(_job["code"]).body
                 if isinstance(node, ast.FunctionDef) and node.name.startswith("test_")]
    tests = {ns[node.name] for node in functions if any(isinstance(n, ast.Assert) for n in ast.walk(node))}
    if len(tests) < tc["learnerTests"]:
        raise AssertionError("Write three distinct test functions with assertions")
    for test in tests:
        test()
    group = tc["scoreGroup"]
    for field in (["empty"] if group == "empty" else ["min", "max", "avg", "count"]):
        def changed(scores):
            value = fn(scores)
            kind = "empty" if not scores else "single" if len(scores) == 1 else "multiple"
            if kind != group: return value
            if not scores: return {}
            return {**value, field: value[field] + 1}
        ns["analyze_scores"] = changed
        try:
            for test in tests:
                try:
                    test()
                except AssertionError:
                    break
            else:
                raise AssertionError(f"Your tests missed an incorrect {field} result for {group} input")
        finally:
            ns["analyze_scores"] = fn
    return True`,
  `def _secure_gallery(ns, fn, tc):
    import os
    name, filename, origin = tc["input"]
    mode = tc["configCase"]
    config = {"DATABASE_URL": "sqlite:///lesson.db", "SECRET_KEY": "sample-only"}
    for key, suffix in [("DATABASE_URL", "Url"), ("SECRET_KEY", "Secret")]:
        if mode == "missing" + suffix: config.pop(key)
        if mode == "empty" + suffix: config[key] = ""
    keys = ("DATABASE_URL", "SECRET_KEY")
    old = {key: os.environ.get(key) for key in keys}
    try:
        for key in keys: os.environ.pop(key, None)
        os.environ.update(config)
        rows = _sqlite_studio(ns, ns["search_products"], [name], search=True)
        products = [dict(id=1, name="Widget", price=9.99), dict(id=2, name="Gadget", price=24.99)]
        if rows != [row for row in products if row["name"] == name]:
            raise AssertionError("Return matching products as dictionaries")
        if ns["validate_filename"](filename) is not tc["expected"]["validation_secure"]:
            raise AssertionError("Review the filename rules")
        check = ns["check_cors_origin"]
        if check(origin, ["*"]) is not False or check("https://demo.test", ["https://demo.test"]) is not True:
            raise AssertionError("Use exact origins from the supplied list")
        try:
            loaded = ns["load_config"]()
        except ValueError:
            if mode == "complete": raise
        else:
            if mode != "complete" or loaded != {"database_url": config["DATABASE_URL"], "secret_configured": True}:
                raise AssertionError("Check missing configuration and keep secret text private")
        result = fn(name, filename, origin)
        if any(os.environ.get(k) != config.get(k) for k in keys):
            raise AssertionError("Do not modify the environment")
        return result
    finally:
        for key, value in old.items():
            if value is None: os.environ.pop(key, None)
            else: os.environ[key] = value
def _sqlite_studio(ns, fn, args, search=False):
    import sqlite3
    original = sqlite3.connect
    connections, statements = [], []
    class Cursor(sqlite3.Cursor):
        def execute(self, sql, parameters=()):
            statements.append((sql.strip().lower(), bool(parameters)))
            return super().execute(sql, parameters)
        def executemany(self, sql, parameters):
            statements.append((sql.strip().lower(), True))
            return super().executemany(sql, parameters)
    class Database(sqlite3.Connection):
        closed = False
        def cursor(self, factory=Cursor):
            return super().cursor(factory)
        def execute(self, *args):
            return self.cursor().execute(*args)
        def executemany(self, *args):
            return self.cursor().executemany(*args)
        def close(self):
            if not self.closed:
                cur = super().cursor()
                cur.row_factory = None
                self.schema = [(r[1].lower(), r[2].upper(), r[3], r[5]) for r in cur.execute("PRAGMA table_info(products)")]
                self.closed = True
            super().close()
    def connect(database, *options, **kwargs):
        if database != ":memory:":
            raise ValueError("Use a fresh :memory: database")
        conn = original(database, *options, factory=Database, **kwargs)
        connections.append(conn)
        return conn
    aliases = [key for key, value in ns.items() if value is original]
    try:
        sqlite3.connect = connect
        for key in aliases: ns[key] = connect
        result = fn(*args)
        if len(connections) != 1 or not connections[0].closed:
            raise AssertionError("Open one SQLite connection and close it when finished")
        if search:
            reads = [bound for sql, bound in statements if sql.startswith("select")]
            if not reads or not all(reads): raise AssertionError("Bind the product name as a parameter")
            return result
        schema = connections[0].schema
        if sorted(schema) != [("id", "INTEGER", 0, 1), ("name", "TEXT", 1, 0), ("price", "REAL", 0, 0)]:
            raise AssertionError("Check the products table columns, primary key and NOT NULL constraint")
        for verb in ("insert", "select"):
            if verb == "insert" and args and args[0] == []: continue
            params = [bound for sql, bound in statements if sql.startswith(verb)]
            if not params or not all(params):
                raise AssertionError("Use parameterized " + verb.upper() + " statements")
        return result
    finally:
        sqlite3.connect = original
        for key in aliases: ns[key] = original
        for conn in connections:
            if not conn.closed: sqlite3.Connection.close(conn)`,
  `def _pipeline(ns, items, expected):
    import logging
    base, parse, invalid = ns["DataError"], ns["ParseError"], ns["ValidationError"]
    if not issubclass(base, Exception) or not all(issubclass(t, base) for t in (parse, invalid)) or len({base, parse, invalid}) != 3:
        raise TypeError("Define distinct ParseError and ValidationError subclasses of DataError")
    errors = []
    for item in items:
        if item and len(item) <= 10:
            if ns["process_one"](item) != item.upper():
                raise AssertionError("process_one must uppercase valid items")
            continue
        error = (invalid, f"Item too long: {item}") if item else (parse, "Empty item")
        errors.append(error)
        try:
            ns["process_one"](item)
        except base as exc:
            if (type(exc), str(exc)) != error:
                raise AssertionError("Check the exception type and message for " + repr(item))
        else:
            raise AssertionError("process_one should reject " + repr(item))
    warnings = []
    class Capture(logging.Handler):
        def emit(self, record):
            if record.levelno == logging.WARNING:
                warnings.append(record.getMessage())
    capture = Capture()
    logging.root.addHandler(capture)
    try:
        try:
            result = ns["process_batch"](items.copy())
        except ExceptionGroup as group:
            actual = [(type(e), str(e)) for e in group.exceptions]
            if group.message != "Batch processing failed" or actual != errors:
                raise AssertionError("Group every failure in input order with the required message")
        else:
            if errors or result != expected:
                raise AssertionError("process_batch must raise for invalid batches and return all valid results otherwise")
        if len(warnings) != len(errors) or any(msg not in warning for (_, msg), warning in zip(errors, warnings)):
            raise AssertionError("Log one warning per failure in input order")
        return ns["safe_process"](items.copy())
    finally:
        logging.root.removeHandler(capture)`,
  'def _norm(v):',
  '    if isinstance(v, (list, tuple)): return [_norm(x) for x in v]',
  '    if isinstance(v, (set, frozenset)):',
  '        try: return sorted(_norm(x) for x in v)',
  '        except TypeError: return [_norm(x) for x in v]',
  '    if isinstance(v, dict): return {str(k): _norm(x) for k, x in v.items()}',
  '    if v is None or isinstance(v, (bool, int, float, str)): return v',
  '    if type(v).__module__.startswith("pandas") and hasattr(v, "to_dict"): return _norm(v.to_dict())',
  '    if hasattr(v, "tolist"): return _norm(v.tolist())',
  '    return repr(v)',
  'async def _main():',
  '    if any(t.get("canvasTest") or t.get("emailTest") for t in _job["tests"]): return _grade_pytest(_job)',
  '    ns = {"__name__": "__wdm_solution__"}',
  '    try:',
  '        with contextlib.redirect_stdout(io.StringIO()):',
  '            exec(compile(_job["code"], "solution.py", "exec"), ns)',
  '    except BaseException as e:',
  '        return {"error": type(e).__name__ + ": " + str(e)}',
  '    fn = ns.get(_job["name"])',
  '    if not callable(fn):',
  '        return {"error": _job["name"] + " is not defined. Keep the function name from the starter code."}',
  '    results = []',
  '    for i, tc in enumerate(_job["tests"]):',
  '        try:',
  '            with contextlib.redirect_stdout(io.StringIO()):',
  '                if tc.get("preserveInput"): original = json.dumps(tc["input"])',
  '                if tc.get("variableItems"):',
  '                    if not any(p.kind == inspect.Parameter.VAR_POSITIONAL for p in inspect.signature(fn).parameters.values()):',
  '                        raise TypeError("Use a starred parameter for the positional items")',
  '                if tc.get("repeatDecorator"):',
  '                    v = _repeat_case(ns, fn, *tc["input"])',
  '                elif tc.get("divisionErrors"):',
  '                    # Exercise the exception path even when the divisor looks nonzero.',
  '                    class Dividend(float):',
  '                        def __truediv__(self, divisor): raise error',
  '                    for error in (ZeroDivisionError(), TypeError(), OverflowError()):',
  '                        try: handled = fn(Dividend(1), 2)',
  '                        except Exception as exc:',
  '                            if isinstance(error, ZeroDivisionError):',
  '                                raise AssertionError("Catch ZeroDivisionError from the division itself") from exc',
  '                            if exc is not error: raise AssertionError("Propagate unrelated errors unchanged") from exc',
  '                        else:',
  '                            if not isinstance(error, ZeroDivisionError) or handled is not None:',
  '                                raise AssertionError("Return None only for ZeroDivisionError")',
  '                    v = fn(*tc["input"])',
  '                elif "call" in tc:',
  '                    # An expression, for tests that hand a function to the learner\'s function.',
  '                    v = eval(tc["call"], ns)',
  '                elif tc.get("wordLengths"):',
  '                    import typing',
  '                    hints = typing.get_type_hints(fn, ns)',
  '                    parameter = next(iter(inspect.signature(fn).parameters), None)',
  '                    words, result = hints.get(parameter), hints.get("return")',
  '                    if typing.get_origin(words) is not list or typing.get_args(words) != (str,):',
  '                        raise TypeError("Annotate the input as list[str]")',
  '                    if typing.get_origin(result) is not dict or typing.get_args(result) != (str, int):',
  '                        raise TypeError("Annotate the return type as dict[str, int]")',
  '                    v = fn(*tc["input"])',
  '                    if not isinstance(v, dict) or any(type(n) is not int for n in v.values()):',
  '                        raise TypeError("Return a dictionary of integer lengths")',
  '                elif tc.get("decoratorStudio"):',
  '                    v = _decorator_studio(ns, fn, *tc["input"])',
  '                elif tc.get("loginFixture"):',
  '                    v = _login_case(ns, fn, tc["input"])',
  '                elif "logFields" in tc:',
  '                    from datetime import datetime, timezone, timedelta',
  '                    def sorted_object(pairs):',
  '                        keys = [k for k, _ in pairs]',
  '                        if keys != sorted(set(keys)): raise AssertionError("Sort JSON keys and avoid duplicates")',
  '                        return dict(pairs)',
  '                    start = datetime.now(timezone.utc) - timedelta(seconds=1)',
  '                    line = fn(*tc["input"], **tc["logFields"])',
  '                    end = datetime.now(timezone.utc) + timedelta(seconds=1)',
  '                    if not isinstance(line, str) or len(line.splitlines()) != 1: raise TypeError("Return one JSON line")',
  '                    v = json.loads(line, object_pairs_hook=sorted_object)',
  '                    stamp = datetime.fromisoformat(v.pop("timestamp"))',
  '                    if stamp.utcoffset() != timedelta(0) or not start <= stamp <= end:',
  '                        raise AssertionError("Include a current ISO 8601 UTC timestamp")',
  '                elif "environment" in tc:',
  '                    import os',
  '                    saved = os.environ.copy()',
  '                    try:',
  '                        os.environ.clear()',
  '                        os.environ.update(tc["environment"])',
  '                        try: v = fn(*tc["input"])',
  '                        except ValueError:',
  '                            if tc.get("raises") != "ValueError": raise',
  '                            v = "ValueError"',
  '                        else:',
  '                            if tc.get("raises"): raise AssertionError("Raise ValueError for invalid settings")',
  '                        if dict(os.environ) != tc["environment"]: raise AssertionError("Leave the environment unchanged")',
  '                    finally:',
  '                        os.environ.clear()',
  '                        os.environ.update(saved)',
  '                elif "mockCase" in tc:',
  '                    v = _mock_test(ns, fn, tc["mockCase"])',
  '                elif "discountCase" in tc:',
  '                    v = _discount_test(ns, fn, tc["discountCase"])',
  '                elif "reportTables" in tc:',
  '                    import sqlite3',
  '                    with contextlib.closing(sqlite3.connect(":memory:")) as db:',
  '                        db.execute("CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT)")',
  '                        db.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, amount REAL)")',
  '                        db.executemany("INSERT INTO customers VALUES (?, ?)", tc["reportTables"]["customers"])',
  '                        db.executemany("INSERT INTO orders VALUES (?, ?, ?)", tc["reportTables"]["orders"])',
  '                        v = fn(db.cursor())',
  '                elif "insertRows" in tc:',
  '                    v = _insert_user(fn, tc)',
  '                elif "userRows" in tc:',
  '                    v = _query_users(fn, tc)',
  '                elif tc.get("deployment"):',
  '                    v = _deployment(ns, tc["deployment"])',
  '                elif tc.get("configCase"):',
  '                    v = _secure_gallery(ns, fn, tc)',
  '                elif tc.get("asyncGallery") or tc.get("simulatedFetch"):',
  '                    v = await _bounded_tasks(ns, fn, tc["input"], tc.get("asyncGallery"))',
  '                elif tc.get("apiScenario"):',
  '                    v = await _api_scenario(_job["code"], tc["input"], tc.get("models", ["CanvasCreate", "CanvasResponse"]))',
  '                elif tc.get("apiRoute"):',
  '                    from fastapi import FastAPI',
  '                    app = ns["app"]',
  '                    if not isinstance(app, FastAPI): raise TypeError("Create a FastAPI app")',
  '                    path = tc["apiRoute"]',
  '                    route = next((r for r in app.routes if r.path == path and "GET" in r.methods), None)',
  '                    if route is None or route.endpoint is not ns[path[1:]]:',
  '                        raise AssertionError("Register the required GET handler for " + path)',
  '                    params = route.dependant.query_params',
  '                    if path == "/echo" and not any(p.alias == "text" and p.required and p.type_ is str for p in params):',
  '                        raise AssertionError("Require a string query parameter named text")',
  '                    v = route.endpoint(*tc["input"])',
  '                    if inspect.isawaitable(v): v = await v',
  '                elif tc.get("galleryCase"):',
  '                    from sqlalchemy.orm import Session',
  '                    model, engine = ns["Artwork"], ns["engine"]',
  '                    if engine.url.database != ":memory:" or engine.echo or model.__table__.c.title.nullable:',
  '                        raise AssertionError("Use in-memory SQLite, echo=False and a non-null title")',
  '                    if not callable(ns.get("seed_gallery")): raise TypeError("Define seed_gallery()")',
  '                    with Session(engine) as session:',
  '                        if session.query(model).count() != 3: raise AssertionError("Seed the three artworks once")',
  '                        if tc.get("extraArtwork"):',
  '                            session.add(model(title="Autumn", artist="Sam", year=1750))',
  '                            session.commit()',
  '                    try:',
  '                        v = fn(*tc["input"])',
  '                    finally:',
  '                        if tc.get("extraArtwork"):',
  '                            with Session(engine) as session:',
  '                                session.query(model).filter_by(title="Autumn").delete()',
  '                                session.commit()',
  '                elif tc.get("sqliteStudio"):',
  '                    v = _sqlite_studio(ns, fn, tc["input"])',
  '                elif tc.get("pipelineCase"):',
  '                    v = _pipeline(ns, tc["input"][0], tc["expected"])',
  '                elif "learnerTests" in tc:',
  '                    v = _score_tests(ns, fn, tc)',
  '                elif "characterCase" in tc:',
  '                    from dataclasses import is_dataclass',
  '                    name, kind, strength, speed, intelligence, damage = tc["input"]',
  '                    cls = ns[{"warrior": "Warrior", "mage": "Mage", "archer": "Archer", "base": "Character"}[kind]]',
  '                    base, Stats = ns["Character"], ns["Stats"]',
  '                    if not is_dataclass(Stats) or not issubclass(cls, base):',
  '                        raise TypeError("Use a Stats dataclass and inherit from Character")',
  '                    if not isinstance(base.alive, property): raise TypeError("Use @property for alive")',
  '                    defaults = Stats()',
  '                    if (defaults.strength, defaults.speed, defaults.intelligence) != (10, 10, 10):',
  '                        raise AssertionError("Each stat should default to 10")',
  '                    stats = ns["Stats"](strength, speed, intelligence)',
  '                    character = cls(name, stats)',
  '                    peer = base("Peer", defaults)',
  '                    if character.name != name or character.stats != stats or character.health != 100 or character.alive is not True:',
  '                        raise AssertionError("Preserve name and stats and start alive with 100 health")',
  '                    total = strength + speed + intelligence',
  '                    if (character < peer, peer < character) != (total < 30, 30 < total):',
  '                        raise AssertionError("Compare characters by total stats using strict less-than")',
  '                    attack = character.attack()',
  '                    character.take_damage(damage)',
  '                    if peer.health != 100 or type(attack) is not int or type(character.alive) is not bool:',
  '                        raise AssertionError("Keep health independent, return integer damage and Boolean alive")',
  '                    v = {"alive": character.alive, "attack": attack, "health_after_hit": character.health}',
  '                elif "textArtCase" in tc:',
  '                    text, style, width, height = tc["input"]',
  '                    import typing',
  '                    config, protocol = ns["Config"], ns["Renderable"]',
  '                    if not typing.is_typeddict(config) or not {"width", "height"} <= config.__optional_keys__:',
  '                        raise TypeError("Config must be a TypedDict with optional width and height")',
  '                    hints = typing.get_type_hints(config, ns)',
  '                    if hints.get("width") is not int or hints.get("height") is not int or hints.get("style") != typing.Literal["minimal", "detailed", "full"]:',
  '                        raise TypeError("Check the Config field types and style choices")',
  '                    if not getattr(protocol, "_is_protocol", False) or typing.get_type_hints(protocol.render, ns).get("return") is not str:',
  '                        raise TypeError("Declare Renderable as a Protocol with render(self) -> str")',
  '                    annotations = typing.get_type_hints(fn, ns)',
  '                    items = annotations.get(next(iter(inspect.signature(fn).parameters)))',
  '                    if typing.get_origin(items) is not list or getattr(typing.get_args(items)[0], "__bound__", None) is not protocol or annotations.get("return") != list[str]:',
  '                        raise TypeError("Use list[T] with T bound to Renderable and return list[str]")',
  '                    class Label:',
  '                        def render(self): return "label"',
  '                    art = ns["TextArt"](text, {"style": style, "width": width, "height": height})',
  '                    if fn([]) != [] or fn([Label(), art]) != ["label", art.render()]:',
  '                        raise AssertionError("Render every object in order, including non-TextArt objects")',
  '                    lines = ns["TextArt"](text, {"style": "full"}).render().splitlines()',
  '                    if len(lines) != 24 or any(len(line) != 80 for line in lines):',
  '                        raise AssertionError("Default to width 80 and height 24")',
  '                    v = fn([art])',
  '                elif "directoryFixture" in tc:',
  '                    import tempfile, pathlib',
  '                    with tempfile.TemporaryDirectory() as tmp:',
  '                        for name, content in tc["directoryFixture"].items():',
  '                            target = (pathlib.Path(tmp) / name).resolve()',
  '                            if not target.is_relative_to(pathlib.Path(tmp).resolve()): raise ValueError("Invalid fixture path")',
  '                            target.parent.mkdir(parents=True, exist_ok=True)',
  '                            target.write_bytes(content.encode("utf-8"))',
  '                        v = fn(tmp)',
  '                        if inspect.isawaitable(v): v = await v',
  '                        if tc.get("sortedCategories") and list(v["categories"]) != sorted(v["categories"]):',
  '                            raise AssertionError("Return categories in alphabetical order")',
  '                elif "csvFixture" in tc:',
  '                    import tempfile, pathlib',
  '                    with tempfile.TemporaryDirectory() as tmp:',
  '                        source = pathlib.Path(tmp) / "input.csv"',
  '                        destination = pathlib.Path(tmp) / "output.json"',
  '                        source.write_text(tc["csvFixture"], encoding="utf-8")',
  '                        v = fn(str(source), str(destination))',
  '                        if inspect.isawaitable(v): v = await v',
  '                        if type(v) is not int: raise TypeError("Return the integer row count")',
  '                        if not destination.is_file(): raise AssertionError("Write the JSON file at json_path")',
  '                        output = destination.read_text(encoding="utf-8").strip()',
  '                        rows = json.loads(output)',
  '                        if rows and output not in (json.dumps(rows, indent=2, ensure_ascii=ascii_only) for ascii_only in (True, False)):',
  '                            raise AssertionError("Write JSON using indent=2")',
  '                        v = {"count": v, "rows": rows}',
  '                else:',
  '                    v = fn(*tc.get("input", []))',
  '                    if inspect.isawaitable(v): v = await v',
  '                if tc.get("bookMethods"):',
  '                    if not inspect.isclass(fn) or not isinstance(v, fn):',
  '                        raise TypeError("Define Book as a class that creates Book instances")',
  '                    other = fn("Another title", "Another author", 42)',
  '                    if other is v or [v.title, v.author, v.pages] != tc["input"]:',
  '                        raise AssertionError("Store title, author and pages separately on each Book")',
  '                    if type(v).__str__ is object.__str__:',
  '                        raise TypeError("Implement Book.__str__")',
  '                    long_book = v.is_long()',
  '                    if not isinstance(long_book, bool): raise TypeError("is_long() must return a bool")',
  '                    v = [str(v), long_book]',
  '                if "callResult" in tc:',
  '                    if not callable(v): raise TypeError("Expected a callable result")',
  '                    calls = []',
  '                    for args in tc["callResult"]:',
  '                        result = v(*args)',
  '                        if inspect.isawaitable(result): result = await result',
  '                        calls.append(_norm(result))',
  '                    v = calls',
  '                if inspect.isgenerator(v): v = list(itertools.islice(v, 1000))',
  '                if tc.get("preserveInput") and json.dumps(tc["input"]) != original:',
  '                    raise AssertionError("Leave the input unchanged. Work on a copy if needed.")',
  '            results.append({"index": i, "actual": _norm(v)})',
  '        except BaseException as e:',
  '            results.append({"index": i, "threw": True, "actual": type(e).__name__ + ": " + str(e)})',
  '    return {"results": results}',
  'json.dumps(await _main())'
].join('\n');

/** Step tracer for lesson code: records every line run, the variables in each frame, and output so far. */
var PY_TRACE = [
  "import sys, json, io, builtins, types, traceback, ast, inspect",
  "_job = json.loads(__wdm_job)",
  "_MAX = 1500",
  "_steps = []",
  "_out = io.StringIO()",
  "_inputs = []  # filled after the prelude, so earlier blocks cannot eat these answers",
  "def _short(v, depth=0):",
  "    try:",
  "        if v is None or isinstance(v, (bool, int, float)): return {\"t\": type(v).__name__, \"v\": str(v) if isinstance(v, float) and v - v != 0 else v}",
  "        if isinstance(v, str): return {\"t\": \"str\", \"v\": v if len(v) <= 200 else v[:200] + \"\u2026\"}",
  "        if depth >= 2: return {\"t\": type(v).__name__, \"v\": repr(v)[:80]}",
  "        if isinstance(v, (list, tuple, set, frozenset)):",
  "            items = list(v)[:20]",
  "            if isinstance(v, (set, frozenset)):",
  "                try: items = sorted(items)",
  "                except Exception: pass",
  "            return {\"t\": type(v).__name__, \"items\": [_short(x, depth + 1) for x in items], \"more\": max(0, len(v) - 20)}",
  "        if isinstance(v, dict):",
  "            ks = list(v.items())[:20]",
  "            return {\"t\": \"dict\", \"pairs\": [[_short(k, depth + 1), _short(x, depth + 1)] for k, x in ks], \"more\": max(0, len(v) - 20)}",
  "        if isinstance(v, types.FunctionType): return {\"t\": \"function\", \"v\": v.__name__ + \"()\"}",
  "        if isinstance(v, type): return {\"t\": \"class\", \"v\": v.__name__}",
  "        if hasattr(v, \"__dict__\") and not isinstance(v, types.ModuleType) and getattr(type(v), \"__module__\", \"\") in (\"__main__\", \"builtins\", \"types\"):",
  "            attrs = {k: x for k, x in vars(v).items() if not k.startswith(\"_\")}",
  "            return {\"t\": type(v).__name__, \"obj\": [[k, _short(x, depth + 1)] for k, x in list(attrs.items())[:12]], \"v\": repr(v)[:80]}",
  "        return {\"t\": type(v).__name__, \"v\": repr(v)[:120]}",
  "    except Exception as e:",
  "        return {\"t\": \"?\", \"v\": \"<unprintable>\"}",
  "def _vars(f):",
  "    out = []",
  "    for k, x in list(f.f_locals.items()):",
  "        if k.startswith(\"_\") or isinstance(x, types.ModuleType): continue",
  "        if f.f_code.co_name == \"<module>\" and k in (\"In\", \"Out\", \"input\"): continue",
  "        if f.f_code.co_name == \"<module>\" and k in _hide: continue",
  "        out.append([k, _short(x)])",
  "    return out",
  "class _Stop(Exception): pass",
  "def _tracer(frame, event, arg):",
  "    if frame.f_code.co_filename != \"<lesson>\": return None",
  "    if event in (\"line\", \"return\", \"exception\"):",
  "        if len(_steps) >= _MAX: raise _Stop()",
  "        stack = []",
  "        f = frame",
  "        while f is not None and f.f_code.co_filename == \"<lesson>\":",
  "            stack.append({\"name\": \"main program\" if f.f_code.co_name == \"<module>\" else f.f_code.co_name + \"()\", \"vars\": _vars(f)})",
  "            f = f.f_back",
  "        st = {\"line\": frame.f_lineno, \"ev\": event, \"stack\": stack[::-1], \"olen\": len(_out.getvalue())}",
  "        if event == \"return\" and frame.f_code.co_name != \"<module>\": st[\"ret\"] = _short(arg)",
  "        _steps.append(st)",
  "    return _tracer",
  "def _input(prompt=\"\"):",
  "    sys.stdout.write(str(prompt))",
  "    val = _inputs.pop(0) if _inputs else \"\"",
  "    sys.stdout.write(val + \"\\n\")",
  "    return val",
  "_err = None",
  "_hide = set()",
  "_g = {\"__name__\": \"__main__\", \"input\": _input}",
  "_old = sys.stdout",
  "# Charts: draw off-screen and send finished figures back as PNG images.",
  "import os as _os, warnings as _warnings",
  "_os.environ.setdefault(\"MPLBACKEND\", \"Agg\")",
  "_warnings.filterwarnings(\"ignore\", message=\".*non-GUI backend.*\")",
  "def _figs(keep):",
  "    _plt = sys.modules.get(\"matplotlib.pyplot\")",
  "    res = []",
  "    if _plt is None: return res",
  "    try:",
  "        import base64",
  "        for _num in (_plt.get_fignums() if keep else []):",
  "            _buf = io.BytesIO()",
  "            _plt.figure(_num).savefig(_buf, format=\"png\", dpi=90, bbox_inches=\"tight\")",
  "            res.append(base64.b64encode(_buf.getvalue()).decode())",
  "        _plt.close(\"all\")",
  "    except BaseException:",
  "        pass",
  "    return res",
  "# asyncio.run(main()) cannot start a loop inside the browser's running loop, so a top-level",
  "# asyncio.run(x) statement is run as `await x` instead (same result, line numbers unchanged).",
  "def _program(_src, _name):",
  "    _tree = ast.parse(_src, _name)",
  "    for _n in _tree.body:",
  "        if isinstance(_n, ast.Expr) and isinstance(_n.value, ast.Call) and ast.unparse(_n.value.func) == \"asyncio.run\" and _n.value.args:",
  "            _n.value = ast.copy_location(ast.Await(_n.value.args[0]), _n.value)",
  "    ast.fix_missing_locations(_tree)",
  "    return compile(_tree, _name, \"exec\", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)",
  "# Run only the selected earlier examples, stopping on the first failure.",
  "sys.stdout = io.StringIO()",
  "_setup_error = None",
  "for _i, _pre in enumerate(_job.get('prelude') or [], 1):",
  "    try:",
  "        _setup = eval(_program(_pre, '<prelude>'), _g)",
  "        if inspect.iscoroutine(_setup): await _setup",
  "    except BaseException as _failure:",
  "        _label = _pre.splitlines()[0][2:] if _pre.startswith('# Earlier example ') else f'Setup {_i}'",
  "        _setup_error = f'{_label} failed: {type(_failure).__name__}: {_failure}'",
  "        break",
  "_figs(False)",
  "_inputs[:] = list(_job.get(\"inputs\") or [])",
  "sys.stdout = _out",
  "try:",
  "    if _setup_error: raise RuntimeError(_setup_error)",
  "    _code = _program(_job[\"code\"], \"<lesson>\")",
  "    # Names from earlier blocks stay hidden in the memory panel unless this block uses them.",
  "    _used = set()",
  "    _todo = [_code]",
  "    while _todo:",
  "        _c = _todo.pop()",
  "        _used.update(_c.co_names); _used.update(_c.co_varnames)",
  "        _todo.extend(x for x in _c.co_consts if isinstance(x, types.CodeType))",
  "    _hide = set(_g) - _used",
  "    sys.settrace(_tracer)",
  "    try:",
  "        _r = eval(_code, _g)",
  "        if inspect.iscoroutine(_r):",
  "            await _r",
  "    finally:",
  "        sys.settrace(None)",
  "except _Stop:",
  "    _err = {\"type\": \"StepLimit\", \"msg\": \"Stopped after \" + str(_MAX) + \" steps (is there an endless loop?)\", \"line\": _steps[-1][\"line\"] if _steps else 0}",
  "except SyntaxError as e:",
  "    _err = {\"type\": \"SyntaxError\", \"msg\": str(e.msg), \"line\": e.lineno or 0}",
  "except BaseException as e:",
  "    tb = traceback.extract_tb(e.__traceback__)",
  "    ln = 0",
  "    for fr in tb:",
  "        if fr.filename == \"<lesson>\": ln = fr.lineno",
  "    _err = {\"type\": type(e).__name__, \"msg\": str(e), \"line\": ln}",
  "finally:",
  "    sys.stdout = _old",
  "json.dumps({\"steps\": _steps, \"output\": _out.getvalue(), \"error\": _err, \"images\": _figs(True)})"
].join('\n');

/** Runs inside the Python runner iframe (serialised with toString). */
function pythonRunnerMain(BASE, HARNESS, TRACE, FILES) {
  const loaded = new Map();
  async function loadExtras(kind) {
    const dependencies = { api: ['pydantic', 'idna', 'ssl'], canvas: ['pytest', 'packaging'], deployment: ['pydantic', 'pyyaml'] };
    await py.loadPackage(dependencies[kind]);
    const wheels = kind === 'deployment' ? [
      ['e8/4f/aad03d5f711717d94d7de9684cb542343b392df1ad6889118636674fc983/pydantic_settings-2.3.4-py3-none-any.whl', 'Ea2LrLaKBF8A5Phix6cYyKnsdmqo/Uwy45oFlLIHtTo='],
      ['6a/3e/b68c118422ec867fa7ab88444e1274aa40681c606d59ac27de5a5588f082/python_dotenv-1.0.1-py3-none-any.whl', '97Y+9Q8baQ3d9VDQNJe2bWCTk7QLVk7Q1nSQmmjr8Wo=']
    ] : kind === 'api' ? [
      ['53/50/b1222562c6d270fea83e9c9075b8e8600b8479150a18e4516a6138b980d1/fastapi-0.115.14-py3-none-any.whl', 'bAyL+UIL1Y9WXlhQNtlxhyRytPfT9sc7aY4Qz/3vs8o='],
      ['8b/0c/9d30a4ebeb6db2b25a841afbb80f6ef9a854fc3b41be131d249a977b4959/starlette-0.46.2-py3-none-any.whl', 'WVYzzon4/6caAVyu00pbLcHAzbPw8fvR5pM5zyq+7DU='],
      ['a1/ee/48ca1a7c89ffec8b6a0c5d02b89c305671d5ffd8d3c94acf8b8c408575bb/anyio-4.9.0-py3-none-any.whl', 'n3bVQcrW42r3vrYul4h287QePgTywfvwiEYEwKnE2Tw='],
      ['e9/44/75a9c9421471a6c4805dbf2356f7c181a29c1879239abab1ea2cc8f38b40/sniffio-1.3.1-py3-none-any.whl', 'L22kGNHx4P3dhER49BaA55TmBRkVeRoDT/ZeXxAFJaI=']
    ] : [
      ['32/46/9cb0e58b2deb7f82b84065f37f3bffeb12413f947f9388e4cac22c4621ce/sortedcontainers-2.4.0-py2.py3-none-any.whl', 'oWPcrt4PHAIUhelXo5JFGQ50JJiX4q5LKqOFldsjfuA='],
      ['c5/91/c0a154a9fed82c01ac1490f7be112dbf1fb03f3a062158b0e4be7edfa66d/hypothesis-6.112.2-py3-none-any.whl', 'kUtV91t8b2U802/vZrYadzpRweNjk5/LwCFnc/9O4Nk=']
    ];
    for (const [path, digest] of wheels) {
      const response = await fetch('https://files.pythonhosted.org/packages/' + path, { integrity: 'sha256-' + digest });
      if (!response.ok) throw new Error('Failed to load ' + path.split('/').pop());
      py.unpackArchive(await response.arrayBuffer(), 'zip', { extractDir: '/challenge-packages' });
    }
    py.runPython("import sys; sys.path.insert(0, '/challenge-packages') if '/challenge-packages' not in sys.path else None");
  }
  var py = null;
  // A sandboxed (opaque-origin) frame throws on storage access, and Pyodide touches it, so give it an in-memory stand-in.
  ['sessionStorage', 'localStorage'].forEach(function (name) {
    try { void window[name]; } catch (e) {
      var data = {};
      var mem = { getItem: function (k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; }, setItem: function (k, v) { data[k] = String(v); }, removeItem: function (k) { delete data[k]; }, clear: function () { data = {}; }, key: function (i) { return Object.keys(data)[i] || null; } };
      Object.defineProperty(mem, 'length', { get: function () { return Object.keys(data).length; } });
      try { Object.defineProperty(window, name, { value: mem, configurable: true }); } catch (e2) { /* ignore */ }
    }
  });
  // Built with new Function so bundlers don't rewrite this dynamic import.
  var dynamicImport = new Function('u', 'return import(u)');
  Promise.all(Object.keys(FILES).map(function (path) { // the same check as checkFiles.js; this function runs from its text
    return fetch(BASE + path, { integrity: 'sha256-' + FILES[path] }).then(function (r) {
      if (!r.ok) throw new Error('Download failed (' + r.status + ')');
      return r.arrayBuffer();
    });
  })).then(function () { return dynamicImport(BASE + 'pyodide.mjs'); }).then(function (m) {
    return m.loadPyodide({ indexURL: BASE });
  }).then(function (p) {
    py = p;
    window.parent.postMessage({ type: 'ready' }, '*');
  }).catch(function (e) {
    window.parent.postMessage({ type: 'loadError', error: 'Could not load the Python engine: ' + (e && e.message ? e.message : e) }, '*');
  });
  // One job at a time: two quick runs must not overwrite each other's __wdm_job while packages load.
  let turn = Promise.resolve();
  function runInTurn(id, job, program) {
    const run = turn.then(function () {
      py.globals.set('__wdm_job', JSON.stringify(job));
      window.parent.postMessage({ type: 'started', id }, '*');
      return py.runPythonAsync(program);
    });
    turn = run.catch(function () {});
    return run;
  }
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || !py) return;
    if (d.type === 'tracePython') {
      py.loadPackagesFromImports((d.prelude || []).join('\n') + '\n' + d.code).catch(function () {}).then(function () {
        return runInTurn(d.id, { code: d.code, inputs: d.inputs || [], prelude: d.prelude || [] }, TRACE);
      }).then(function (out) {
        window.parent.postMessage({ type: 'result', id: d.id, data: JSON.parse(out) }, '*');
      }).catch(function (err) {
        window.parent.postMessage({ type: 'result', id: d.id, data: { steps: [], output: '', error: { type: 'Error', msg: String(err && err.message ? err.message : err), line: 0 } } }, '*');
      });
      return;
    }
    if (d.type !== 'runPython') return;
    // Fetch Pyodide packages the code imports (e.g. sqlite3); unknown imports surface as ModuleNotFoundError.
    const kind = d.testCases.some(test => test.deployment) ? 'deployment'
      : d.testCases.some(test => test.canvasTest) ? 'canvas'
      : d.testCases.some(test => test.apiRoute || test.apiScenario) ? 'api' : null;
    if (kind && !loaded.has(kind)) {
      loaded.set(kind, loadExtras(kind).catch(err => { loaded.delete(kind); throw err; }));
    }
    const imports = d.testCases.some(test => test.loginFixture || test.userRows || test.insertRows || test.reportTables) ? 'import sqlite3\n' + d.userCode : d.userCode;
    const packages = kind ? loaded.get(kind) : d.testCases.some(test => test.mockCase)
      ? py.loadPackage(['pytest', 'packaging', 'requests']) : d.testCases.some(test => test.discountCase || test.emailTest)
      ? py.loadPackage(['pytest', 'packaging']) : py.loadPackagesFromImports(imports).catch(function () {});
    let setup = true; // until the packages are in, a failure is the network's, not the learner's
    packages.then(function () {
      setup = false;
      return runInTurn(d.id, { code: d.userCode, name: d.funcName, tests: d.testCases }, HARNESS);
    }).then(function (out) {
      let data;
      try { data = JSON.parse(out); } catch (e) { throw new Error('Your function returned a value that cannot be checked, such as infinity or nan.'); }
      window.parent.postMessage({ type: 'result', id: d.id, data: data }, '*');
    }).catch(function (err) {
      window.parent.postMessage({ type: 'result', id: d.id, data: { setup: setup, error: String(err && err.message ? err.message : err) } }, '*');
    });
  });
}

function makePythonRunnerHtml(base) {
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><script>"use strict";(' + pythonRunnerMain.toString() + ')(' +
    JSON.stringify(base) + ',' + JSON.stringify(PY_HARNESS).replace(/</g, '\\u003c') + ',' + JSON.stringify(PY_TRACE).replace(/</g, '\\u003c') + ',' + JSON.stringify(PYTHON_FILES) + ');<\/script></head><body></body></html>';
}

/** Loose equality for Python results: ints vs floats and tiny float error are tolerated. */
function pyEqual(a, b, depth) {
  depth = depth || 0;
  if (depth > MAX_RUNNER_DEEP_EQ_DEPTH) return false;
  if (typeof a === 'number' && typeof b === 'number') return a === b || Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  if (a === b) return true;
  if (a == null || b == null || typeof a !== typeof b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every(function (x, i) { return pyEqual(x, b[i], depth + 1); });
  if (typeof a === 'object') {
    var ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every(function (k) { return pyEqual(a[k], b[k], depth + 1); });
  }
  return false;
}

var pyRunner = null; // { iframe, ready: Promise, handlers }
var pyJobId = 0;

/** Stops one engine. A newer engine that already replaced it stays alive. */
function destroyPyRunner(runner) {
  if (runner.worker) runner.worker.terminate();
  else {
    window.removeEventListener('message', runner.onMessage);
    if (runner.iframe.parentNode) runner.iframe.parentNode.removeChild(runner.iframe);
  }
  URL.revokeObjectURL(runner.url);
  if (pyRunner === runner) pyRunner = null;
  Object.values(runner.jobs).forEach(function (job) { job.crash('The Python engine was restarted. Run your code again.'); });
}

/** Worker version of the runner: Pyodide loads and runs off the page's main thread, so the page never freezes. */
function makePythonRunnerWorker(base) {
  return '"use strict";var window=self;self.parent={postMessage:function(m){self.postMessage(m);}};(' + pythonRunnerMain.toString() + ')(' +
    JSON.stringify(base) + ',' + JSON.stringify(PY_HARNESS) + ',' + JSON.stringify(PY_TRACE) + ',' + JSON.stringify(PYTHON_FILES) + ');';
}

/**
 * One long-lived Python engine, reused between runs (loading takes seconds). It lives in a Web Worker
 * so loading Pyodide and running code never block scrolling or typing, and an endless loop can be
 * stopped by terminating the worker. Browsers without workers fall back to a sandboxed iframe.
 */
function getPyRunner() {
  if (pyRunner) return pyRunner;
  var base = (typeof window !== 'undefined' && window.__WDM_PYODIDE_BASE) || PYODIDE_BASE;
  var runner = { jobs: {} };
  var settle;
  runner.ready = new Promise(function (resolve, reject) {
    var t = setTimeout(function () { reject(Object.assign(new Error('The Python engine took too long to load.'), { slow: true })); }, PY_LOAD_TIMEOUT_MS);
    settle = function (data) {
      if (!data) return;
      if (data.type === 'ready') { clearTimeout(t); resolve(); }
      else if (data.type === 'loadError') {
        clearTimeout(t);
        reject(new Error(data.error));
        Object.values(runner.jobs).forEach(function (job) { job.crash(data.error); }); // it broke after loading
      } else if (runner.jobs[data.id]) {
        if (data.type === 'started') runner.jobs[data.id].started();
        else if (data.type === 'result') runner.jobs[data.id].done(data.data);
      }
    };
  });
  var worker = null;
  if (typeof Worker !== 'undefined' && !window.__WDM_PY_IFRAME) {
    try {
      runner.url = URL.createObjectURL(new Blob([makePythonRunnerWorker(base)], { type: 'text/javascript' }));
      worker = new Worker(runner.url);
    } catch (e) { worker = null; }
  }
  if (worker) {
    runner.worker = worker;
    worker.onmessage = function (e) { settle(e.data); };
    worker.onerror = function (e) { settle({ type: 'loadError', error: 'Could not start the Python engine: ' + (e && e.message ? e.message : 'worker error') }); };
    runner.post = function (msg) { worker.postMessage(msg); };
  } else {
    var iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.setAttribute('sandbox', 'allow-scripts');
    runner.url = URL.createObjectURL(new Blob([makePythonRunnerHtml(base)], { type: 'text/html' }));
    runner.iframe = iframe;
    runner.onMessage = function (e) { if (e.source === iframe.contentWindow) settle(e.data); };
    window.addEventListener('message', runner.onMessage);
    runner.post = function (msg) { iframe.contentWindow.postMessage(msg, '*'); };
    iframe.src = runner.url;
    document.body.appendChild(iframe);
  }
  pyRunner = runner;
  return runner;
}

/** Start loading Python in the background (no-op if it is already loading), so the first ▶ Run is quick. */
export function warmPython() {
  try {
    var c = typeof navigator !== 'undefined' && navigator.connection;
    if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return;
    loadedPyRunner().catch(function () { /* the next ▶ Run tries again and shows the problem */ });
  } catch (e) { /* ignore */ }
}

/** A loaded engine. A failed download gets one more try, because mobile networks drop requests. */
async function loadedPyRunner() {
  for (let attempt = 0; ; attempt++) {
    const runner = getPyRunner();
    try {
      await runner.ready;
      return runner;
    } catch (err) {
      destroyPyRunner(runner);
      if (attempt || err.slow) throw err;
      await new Promise(function (r) { setTimeout(r, 1200); });
    }
  }
}

/**
 * Sends one job to the engine. Resolves { data }, or { fail } with 'timeout' (the code ran too long)
 * or 'engine' (Python or a package did not load, or the engine crashed) and a message.
 * The clock for the code starts only after its packages are downloaded.
 */
async function runPyJob(message, runMs) {
  let runner;
  try { runner = await loadedPyRunner(); } catch (err) { return { fail: 'engine', msg: err.message }; }
  return new Promise(function (resolve) {
    const id = ++pyJobId;
    let timer;
    const end = function (result, broken) {
      clearTimeout(timer);
      delete runner.jobs[id];
      if (broken) destroyPyRunner(runner); // a busy or crashed engine cannot be reused
      resolve(result);
    };
    timer = setTimeout(function () { end({ fail: 'engine', msg: 'The Python packages took too long to download.' }, true); }, PY_LOAD_TIMEOUT_MS);
    runner.jobs[id] = {
      started: function () {
        clearTimeout(timer);
        timer = setTimeout(function () { end({ fail: 'timeout' }, true); }, runMs);
      },
      done: function (data) { end({ data }); },
      crash: function (msg) { end({ fail: 'engine', msg }, true); }
    };
    runner.post({ ...message, id });
  });
}

/**
 * Run lesson code step by step. Resolves { steps, output, error } where each step has
 * the line number, the call stack with variables, and how much output existed then.
 */
export function tracePython(code, inputs, timeoutMs, prelude) {
  return runPyJob({ type: 'tracePython', code, inputs: inputs || [], prelude: prelude || [] }, timeoutMs || 15000).then(function (r) {
    if (r.data) return r.data;
    return { steps: [], output: '', error: r.fail === 'timeout'
      ? { type: 'Timeout', msg: 'The code ran too long (endless loop?)', line: 0 }
      : { type: 'EngineError', msg: r.msg, line: 0 } };
  });
}

/** Execute Python challenge code with Pyodide. Returns { ok, results, error }; `engineError` when Python itself did not load. */
export function executePython(userCode, testCases, funcName, timeoutMs) {
  function fail(msg) {
    return { ok: false, error: msg, results: testCases.map(function (tc, i) { return { index: i, pass: false, actual: msg, expected: tc.expected, error: true }; }) };
  }
  return runPyJob({ type: 'runPython', userCode, funcName, testCases }, timeoutMs || PY_RUN_TIMEOUT_MS).then(function (r) {
    if (r.fail === 'timeout') return fail('Execution timed out (infinite loop?)');
    if (r.fail) return { ...fail(r.msg), engineError: true };
    if (r.data.error) return { ...fail(r.data.error), engineError: !!r.data.setup };
    const results = r.data.results.map(function (x) {
      const tc = testCases[x.index];
      return { index: x.index, pass: !x.threw && pyEqual(x.actual, tc.expected), actual: x.actual, expected: tc.expected, error: !!x.threw };
    });
    return { ok: results.every(function (x) { return x.pass; }), results: results };
  });
}

/** Run SQL on a fresh practice database and return its result tables (see sqlrun.js). */
export function runSqlPreview(sql, seed) {
  return runSql(executePython, sql, seed);
}

/** Execute a challenge (code or CSS type) with user code. Validates length and returns { ok, results, error }. */
export function executeChallenge(challenge, userCode){
  if (!challenge.testCases || challenge.testCases.length === 0){
    return Promise.resolve({ ok: false, results: [] });
  }
  if (userCode.length > MAX_CODE_LENGTH) {
    return Promise.resolve({ ok: false, results: [], error: 'Code exceeds maximum length of ' + MAX_CODE_LENGTH + ' characters' });
  }
  if (challenge.type === 'code' && isJavaChallenge(challenge)) return executeJava(userCode, challenge.testCases);
  if (challenge.type === 'code' && isPythonChallenge(challenge)) {
    // Python may use `import`; the sandboxed iframe is the security boundary.
    return executePython(userCode, challenge.testCases, extractPythonFuncName(challenge.functionSignature),
      challenge.track === 'python-pt4' || challenge.testCases.some(test => test.emailTest || test.mockCase || test.discountCase || test.deployment || test.canvasTest || test.apiRoute || test.apiScenario) ? 60000 : PY_RUN_TIMEOUT_MS);
  }
  if (challenge.type === 'html-code') {
    // A real page, checked in a script-free sandbox (see htmlgrader.js).
    return executeHTML(userCode, challenge.testCases, 5000, { quality: challenge.quality, track: challenge.track });
  }
  if (challenge.type === 'react-code') {
    // JSX compiled in the TypeScript worker, then rendered with React in the DOM sandbox.
    return executeReact(challenge, userCode);
  }
  if (runnerOf(challenge)) return runnerOf(challenge).grade(userCode, challenge.testCases);
  if (challenge.type === 'node-code') return gradeNode(executeCode, challenge, userCode);
  if (challenge.type === 'sql-code') return gradeSql(executePython, challenge, userCode);
  if (challenge.type === 'dom-code') {
    // The learner's JavaScript on a fixed page, checked inside a script-only sandbox.
    return executeDOM(challenge.html || '', userCode, challenge.testCases);
  }
  if (challenge.type === 'ts-code') {
    // Checked by the real TypeScript compiler (strict), then the emitted JavaScript runs the tests.
    return executeTS(challenge, userCode);
  }
  var validationError = validateUserCode(userCode);
  if (validationError) {
    return Promise.resolve(validationError);
  }
  if (challenge.type === 'css-code') {
    var funcName = extractFuncName(challenge.functionSignature || 'function getStyles()');
    return executeCSS(userCode, challenge.testCases, funcName);
  }
  if (challenge.type !== 'code'){
    return Promise.resolve({ ok: false, results: [] });
  }
  if (challenge.id === 'python-c16-bridge') {
    // Evaluate all five helpers together so lexical declarations and the shared store survive between cases.
    const adapter = `
function __runBridgeCase(name, ...args) {
  if (name === 'storeToken') {
    storeToken(...args);
    return [__storage.auth_token, getStoredToken()];
  }
  return ({ createAuthHeader, handleResponse, buildConfig, getStoredToken })[name](...args);
}`;
    const cases = challenge.testCases.map(tc => ({ ...tc, input: [tc.entryPoint, ...tc.input] }));
    return executeCode(userCode + '\n' + adapter, cases, '__runBridgeCase');
  }
  return executeCode(userCode, challenge.testCases, extractFuncName(challenge.functionSignature));
}

/**
 * TypeScript exercises. Test cases are either type tests ({ types: 'code using the learner\'s
 * types', expectError, description }) or normal runtime tests ({ input | runCode, expected }).
 * A first result checks the learner's code has no type errors (strict mode).
 */
export async function executeTS(challenge, userCode) {
  var tcs = challenge.testCases || [];
  var res;
  try {
    var mod = await import('./tsclient.js');
    var typeIdx = [];
    var snippets = [];
    tcs.forEach(function (tc, i) { if (tc.types != null) { typeIdx.push(i); snippets.push(tc.types); } });
    var srcIdx = [];
    tcs.forEach(function (tc, i) { if (tc.source != null) srcIdx.push(i); });
    res = await mod.tsCheck(userCode, snippets);
    var results = new Array(tcs.length);
    typeIdx.forEach(function (i, k) {
      var errs = res.tests[k].errors;
      var tc = tcs[i];
      var pass = tc.expectError ? errs.length > 0 : errs.length === 0;
      results[i] = {
        index: i, pass: pass, actual: errs.length ? errs[0].message : 'no error', expected: tc.description,
        hint: pass ? '' : tc.expectError ? 'TypeScript accepted this, but it should be an error. Make your types stricter.' : 'TypeScript error here: ' + errs[0].message.split('\n')[0]
      };
    });
    srcIdx.forEach(function (i) {
      // Source checks: the code must (or must not) contain a pattern, e.g. a // @ts-expect-error line.
      var tc = tcs[i];
      var has = new RegExp(tc.source, 'm').test(userCode);
      var pass = tc.not ? !has : has;
      results[i] = { index: i, pass: pass, actual: has ? 'found' : 'not found', expected: tc.description, hint: pass ? '' : (tc.hint || tc.description) };
    });
    var runIdx = [];
    tcs.forEach(function (tc, i) { if (tc.types == null && tc.source == null) runIdx.push(i); });
    if (runIdx.length) {
      var bad = validateUserCode(res.js);
      if (bad) return bad;
      var run = await executeCode(res.js, runIdx.map(function (i) { return tcs[i]; }), extractFuncName(challenge.functionSignature || ''));
      runIdx.forEach(function (i, k) {
        var r = run.results && run.results[k];
        results[i] = r ? Object.assign({}, r, { index: i }) : { index: i, pass: false, actual: run.error || 'did not run', expected: tcs[i].expected, error: true };
      });
    }
    var errs = res.errors || [];
    var compile = {
      index: tcs.length, pass: errs.length === 0 || !!challenge.allowTypeErrors, actual: errs.length + ' type error(s)', expected: 'no type errors',
      hint: errs.slice(0, 3).map(function (e) { return 'Line ' + e.line + ': ' + e.message.split('\n')[0]; }).join('\n'),
      label: 'TypeScript (strict) finds no errors in your code'
    };
    var all = [compile].concat(results);
    return { ok: all.every(function (r) { return r.pass; }), results: all, tsErrors: errs };
  } catch (e) {
    return { ok: false, results: [], error: 'TypeScript checker: ' + (e && e.message || e) };
  }
}

/** React exercises: compile the JSX, render <App /> into #root, then run the DOM checks. */
export async function executeReact(challenge, userCode) {
  try {
    var rr = await import('./reactrun.js');
    var prep = await rr.prepareReact(userCode);
    if (prep.errors.length) {
      var e0 = prep.errors[0];
      return { ok: false, results: [], error: 'Syntax error on line ' + e0.line + ': ' + e0.message.split('\n')[0] };
    }
    var hg = await import('./htmlgrader.js');
    return hg.executeDOM('<div id="root"></div>' + (challenge.html || ''), prep.js, challenge.testCases, 8000, { head: rr.reactHead(), src: userCode });
  } catch (e) {
    return { ok: false, results: [], error: 'Could not run your React code: ' + (e && e.message || e) };
  }
}
