/**
 * Step-through visualiser for Python and Java code blocks. Java passes `lang: 'java'`.
 *
 * The parent page runs the code once in the shared Pyodide runner (tracePython in
 * executor.js) and passes the recorded steps here. This module only builds the
 * HTML for the sandboxed preview iframe: code with the current line highlighted,
 * the variables in memory, the output so far, and a one-line plain-English story
 * of what the step did. Learners press ▶ to walk through the program.
 */

const CSS = [
  '*{box-sizing:border-box}',
  '.charts{display:flex;flex-wrap:wrap;gap:10px;padding:6px 10px 12px}','.charts img{max-width:100%;height:auto;background:#fff;border-radius:8px;border:1px solid #262a38}',
  'body{margin:0;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:#11131a;color:#e4e7ef}',
  '.bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 10px;background:#181b25;border-bottom:1px solid #262a38}',
  '.bar button{background:#232838;color:#e4e7ef;border:1px solid #33394d;border-radius:6px;padding:4px 10px;font:inherit;cursor:pointer}',
  '.bar button:hover{border-color:#35d999}',
  '.bar button.play{background:#35d999;color:#0b0d12;border-color:#35d999;font-weight:700}',
  '.bar input[type=range]{flex:1;min-width:90px;accent-color:#35d999}',
  '.count{color:#8a93a3;font-size:12px;white-space:nowrap}',
  '.story{padding:8px 12px;background:#14261f;border-bottom:1px solid #1f3a2f;color:#b8f5d8;font-family:system-ui,sans-serif;font-size:13.5px;min-height:36px}',
  '.story b{color:#fff}',
  '.grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:0}',
  '@media (max-width:560px){.grid{grid-template-columns:1fr}}',
  '.pane{padding:8px 0;overflow:auto;max-height:440px}',
  '.pane+.pane{border-left:1px solid #262a38}',
  '@media (max-width:560px){.pane+.pane{border-left:0;border-top:1px solid #262a38}}',
  '.label{font:600 10px/1 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#6f788a;padding:2px 12px 8px}',
  '.ln{display:flex;padding:0 10px 0 0;min-height:20px}',
  '.ln .c{flex:1;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere}',
  '.ln .n{width:34px;text-align:right;color:#4d5568;padding-right:10px;flex:none;user-select:none}',
  '.ln .a{width:16px;flex:none;color:#35d999}',
  '.ln.cur{background:rgba(53,217,153,.14)}',
  '.ln.prev{background:rgba(138,147,163,.07)}',
  '.ln.err{background:rgba(243,139,168,.16)}',
  '.frame{margin:0 10px 10px;border:1px solid #2b3144;border-radius:8px;overflow:hidden}',
  '.frame h4{margin:0;padding:5px 10px;background:#1c2030;font:600 11px/1.4 system-ui,sans-serif;color:#a9b1c3}',
  '.frame.top h4{color:#35d999}',
  '.var{display:flex;align-items:flex-start;gap:8px;padding:5px 10px;border-top:1px solid #222738}',
  '.var.chg{background:rgba(255,209,102,.12);animation:pulse .6s}',
  '@keyframes pulse{from{background:rgba(255,209,102,.35)}to{background:rgba(255,209,102,.12)}}',
  '.k{color:#ffd166;font-weight:700;min-width:54px}',
  '.t{font:10px/1.8 system-ui,sans-serif;color:#7d869a;min-width:34px}',
  '.v{display:inline-flex;flex-wrap:wrap;gap:4px;align-items:center}',
  '.pill{padding:1px 9px;border-radius:999px;color:#0b0d12;font-weight:600}',
  '.p-str{background:#a6e3a1}.p-int,.p-float{background:#89b4fa}.p-bool{background:#fab387}.p-NoneType{background:#6c7086;color:#fff}',
  '.p-other{background:#cba6f7}.p-char{background:#94e2d5}',
  '.box{display:inline-flex;flex-wrap:wrap;gap:3px;padding:3px 5px;border:1px solid #cba6f7;border-radius:6px;background:rgba(203,166,247,.08)}',
  '.box .i{display:inline-flex;flex-direction:column;align-items:center}',
  '.box .ix{font-size:9px;color:#6f788a}',
  '.box.set{border-style:dashed}.box.dict{border-color:#ffd166;background:rgba(255,209,102,.06)}',
  '.kv{display:inline-flex;gap:3px;align-items:center}',
  '.ret{margin:0 10px 10px;padding:6px 10px;border-radius:8px;background:#1d2a22;color:#b8f5d8;font-family:system-ui,sans-serif}',
  '.out{margin:0;padding:8px 12px;white-space:pre-wrap;color:#a6e3a1;min-height:30px;max-height:160px;overflow:auto;border-top:1px solid #262a38}',
  '.errbox{margin:8px 10px;padding:8px 10px;border-radius:8px;background:rgba(243,139,168,.12);border:1px solid rgba(243,139,168,.4);color:#ffd3dd;font-family:system-ui,sans-serif}',
  '.errbox b{color:#ff8fab}',
  '.empty{color:#6f788a;font-style:italic;padding:0 12px}'
].join('');

const JAVA_HELP = {
  NullPointerException: 'The variable holds null: no object at all. Give it a value before you use it, or check for null first.',
  ArrayIndexOutOfBoundsException: 'That box does not exist. Positions start at 0 and end at length - 1.',
  IndexOutOfBoundsException: 'That position does not exist. Lists start at 0 and end at size() - 1.',
  StringIndexOutOfBoundsException: 'That position does not exist. Text starts at 0 and ends at length() - 1.',
  ArithmeticException: 'You divided a whole number by zero, which has no answer.',
  NumberFormatException: 'That text is not a number, so it cannot be converted.',
  InputMismatchException: 'The program wanted a number, but the input was something else.',
  NoSuchElementException: 'There was nothing left to read. Check that something is there first.',
  ClassCastException: 'The object is of another class. Check with instanceof before you cast.',
  UnsupportedOperationException: 'This list cannot change. List.of(...) and toList() make fixed lists. Use new ArrayList<>(...) for one that can.',
  ConcurrentModificationException: 'The list changed while a for-each loop was walking through it. Use removeIf(...) instead.',
  StackOverflowError: 'The method called itself without end. A recursive method needs a case that stops.',
  Timeout: 'The program took too long, so it was stopped. Check that your loop can end.'
};

/** Friendly one-line explanations for the errors beginners hit most. */
const ERROR_HELP = {
  NameError: 'Python does not know this name yet. Check the spelling, or create the variable before you use it.',
  SyntaxError: 'Python could not read this line. Look for a missing colon, bracket or quote.',
  IndentationError: 'The spaces at the start of a line are off. Lines inside if/for/def must be indented the same amount.',
  TypeError: 'Two values of types that do not mix were combined (for example text + number). Convert one with str() or int().',
  ZeroDivisionError: 'You divided by zero, which has no answer.',
  IndexError: 'You asked for a position that does not exist. Lists start at 0 and end at len(list) - 1.',
  KeyError: 'That key is not in the dictionary. Use .get(key) to read it safely.',
  ValueError: 'The type is right but the value is not usable, like int("abc").',
  AttributeError: 'This value does not have that method or property. Check its type.',
  ModuleNotFoundError: 'This package is not available in the browser.',
  StepLimit: 'The program kept running for a long time, so it was stopped. Check that your loop can end.',
  Timeout: 'The program took too long, so it was stopped. Check that your loop can end.'
};

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/**
 * A message in the preview frame. `page: true` uses the page's own colours, for the large
 * challenge pane, where an almost empty dark frame looks broken.
 */
function noticeDoc(html, opts, script) {
  const light = opts && opts.page && document.documentElement.getAttribute('data-theme') !== 'dark';
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + CSS +
    '.ph{padding:18px 16px;font:15px/1.5 system-ui,sans-serif;color:' + (light ? '#3F4652' : '#c3cad8') + '}.ph b{color:' + (light ? '#0B7A55' : '#35d999') + '}' +
    '.ph button{display:block;margin-top:12px;min-height:44px;padding:0 18px;border:0;border-radius:12px;background:#12C487;color:#062A1C;font:700 15px system-ui,sans-serif;cursor:pointer}' +
    '.ph small{display:block;overflow-wrap:anywhere;margin-top:4px;font-size:13px;opacity:.8}' +
    '.spin{display:inline-block;width:14px;height:14px;margin-right:9px;vertical-align:-2px;border:2.5px solid rgba(128,140,160,.35);border-top-color:#12C487;border-radius:50%;animation:sp .8s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}' +
    (opts && opts.page ? 'body{background:transparent}' : '') + '</style></head><body>' +
    '<div class="ph" role="status">' + html + '</div><script>' + (script || '') +
    ';function h(){parent.postMessage({gcVizHeight:document.querySelector(".ph").offsetHeight},"*")}h();addEventListener("resize",h);<\/script></body></html>';
}

/** Shown before the learner presses Run. */
export function pyVizPlaceholderDoc(message, opts) {
  return noticeDoc(message || '<b>▶ Run</b> to run this code as real Python and watch it step by step.', opts);
}

/** Shown while Python starts. The text changes when it takes long, so it never looks stuck. */
export function pyVizLoadingDoc(opts) {
  const java = !!(opts && opts.lang === 'java');
  const php = !!(opts && opts.lang === 'php'), go = !!(opts && opts.lang === 'go');
  const name = java ? 'Java' : php ? 'PHP' : go ? 'Go' : opts && opts.lang === 'sql' ? 'the database' : 'Python';
  return noticeDoc('<span class="spin"></span><span id="m">Starting ' + name + '…</span><small id="s">The first run takes a few seconds.</small>', opts,
    'function say(t,m,s){setTimeout(function(){document.getElementById("m").textContent=m;document.getElementById("s").textContent=s;h()},t)}' +
    'say(8000,"Still loading ' + name + '…","The first time it downloads about ' + (java ? 4 : php ? 5 : go ? 18 : 10) + ' MB. After that it is quick.");' +
    'say(25000,"Your internet looks slow…","Keep this page open. You can read on while it loads.")');
}

/** Python did not load: say so and offer another try (the frame's gcRetry runs it). */
function failDoc(msg, opts) {
  return noticeDoc('📡 <b>' + (opts.lang === 'java' ? 'Java' : 'Python') + ' could not load.</b> Your code is fine and still here. Check your internet, then try again.' + (opts.lang === 'java' ? ' Java needs an up-to-date browser.' : '') + '<small>' + esc(msg) + '</small>' +
    '<button type="button" onclick="parent.postMessage({gcVizRetry:true},\'*\')">↻ Try again</button>', opts);
}

/** Charts the program drew (matplotlib figures, sent back as PNG). */
function chartImages(images) {
  if (!Array.isArray(images) || !images.length) return '';
  return '<div class="label" style="padding-top:8px">Charts</div><div class="charts">' + images.filter(function (b) { return /^[A-Za-z0-9+/=]+$/.test(b); }).map(function (b, k) {
    return '<img alt="Chart ' + (k + 1) + ' drawn by this code" src="data:image/png;base64,' + b + '">';
  }).join('') + '</div>';
}

/** Full visualiser document for a finished trace. */
export function pyVizDoc(code, result, opts) {
  opts = opts || {};
  if (result.error && result.error.type === 'EngineError') return failDoc(result.error.msg, opts);
  const data = { code: code, steps: result.steps || [], output: result.output || '', error: result.error || null, help: opts.lang === 'java' ? JAVA_HELP : ERROR_HELP, java: opts.lang === 'java', cut: !!result.cut, autoplay: !!opts.autoplay, speed: opts.speed || 0 };
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + CSS + '</style></head><body>' +
    '<div class="bar">' +
    '<button id="first" title="First step">⏮</button><button id="back" title="Previous step">◀</button>' +
    '<button id="play" class="play" title="Play">▶ Play</button>' +
    '<button id="next" title="Next step">▶</button><button id="last" title="Last step">⏭</button>' +
    '<input id="slider" type="range" min="0" value="0" aria-label="Step"><span class="count" id="count"></span></div>' +
    '<div class="story" id="story"></div>' +
    '<div class="grid"><div class="pane"><div class="label">Your code</div><div id="code"></div></div>' +
    '<div class="pane"><div class="label">Memory (variables right now)</div><div id="mem"></div></div></div>' +
    '<div class="label" style="padding-top:8px">Output so far</div><pre class="out" id="out"></pre><div id="err"></div>' +
    chartImages(result.images) +
    // If the player itself breaks, still show what the program printed.
    '<script>try{(' + vizMain.toString() + ')(' + json + ');}catch(e){document.getElementById("story").textContent="The step view could not open. The output is below.";document.getElementById("out").textContent=' + JSON.stringify(data.output).replace(/</g, '\\u003c') + ';}<\/script></body></html>';
}

/** Runs inside the preview iframe. Must not reference anything outside itself. */
function vizMain(D) {
  var lines = D.code.replace(/\n$/, '').split('\n');
  var steps = D.steps;
  var N = steps.length;
  var i = N ? N - 1 : 0;
  var timer = null;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function txt(v) {
    if (!v) return '';
    if (v.items) return (v.t === 'tuple' ? '(' : v.t === 'list' ? '[' : '{') + v.items.map(txt).join(', ') + (v.more ? ', …' : '') + (v.t === 'tuple' ? ')' : v.t === 'list' ? ']' : '}');
    if (v.pairs) return '{' + v.pairs.map(function (p) { return txt(p[0]) + ': ' + txt(p[1]); }).join(', ') + '}';
    if (v.obj) return v.n + '(' + v.obj.map(function (p) { return p[0] + '=' + txt(p[1]); }).join(', ') + ')';
    if (v.t === 'str') return '"' + v.v + '"';
    if (v.t === 'char') return "'" + v.v + "'";
    if (D.java) return String(v.v);
    if (v.t === 'bool') return v.v ? 'True' : 'False';
    if (v.t === 'NoneType') return 'None';
    return String(v.v);
  }
  function pill(v) {
    if (v.items) {
      return '<span class="box ' + (v.t === 'set' || v.t === 'frozenset' ? 'set' : '') + '">' + v.items.map(function (x, k) {
        return '<span class="i">' + pill(x) + (v.t === 'list' || v.t === 'tuple' ? '<span class="ix">' + k + '</span>' : '') + '</span>';
      }).join('') + (v.more ? '<span class="ix">+' + v.more + ' more</span>' : '') + (v.items.length ? '' : '<span class="ix">empty</span>') + '</span>';
    }
    if (v.pairs) {
      return '<span class="box dict">' + v.pairs.map(function (p) { return '<span class="kv">' + pill(p[0]) + ':' + pill(p[1]) + '</span>'; }).join('') + (v.pairs.length ? '' : '<span class="ix">empty</span>') + '</span>';
    }
    if (v.obj) {
      return '<span class="box">' + v.obj.map(function (p) { return '<span class="kv"><span class="t">.' + esc(p[0]) + '</span>' + pill(p[1]) + '</span>'; }).join('') + '</span>';
    }
    var cls = ['str', 'int', 'float', 'bool', 'NoneType', 'char'].indexOf(v.t) !== -1 ? v.t : 'other';
    return '<span class="pill p-' + cls + '">' + esc(txt(v)) + '</span>';
  }
  function varsOf(step) {
    var m = {};
    if (!step) return m;
    step.stack.forEach(function (f) { f.vars.forEach(function (kv) { m[f.name + '|' + kv[0]] = txt(kv[1]); }); });
    return m;
  }
  function narrate(k) {
    var s = steps[k];
    if (!s) return '';
    var prev = k > 0 ? steps[k - 1] : null;
    var before = varsOf(prev), now = varsOf(s);
    var bits = [];
    var top = s.stack[s.stack.length - 1];
    var prevTop = prev ? prev.stack[prev.stack.length - 1] : null;
    if (prev && s.stack.length > prev.stack.length) bits.push('📞 Calling <b>' + esc(top.name) + '</b>');
    Object.keys(now).forEach(function (key) {
      var name = key.split('|')[1];
      if (!(key in before)) { if (now[key].slice(-3) !== '()' || !prev) bits.push('🆕 <b>' + esc(name) + '</b> = ' + esc(now[key])); }
      else if (before[key] !== now[key]) bits.push('✏️ <b>' + esc(name) + '</b> changed: ' + esc(before[key]) + ' → ' + esc(now[key]));
    });
    var printed = D.output.slice(prev ? prev.olen : 0, s.olen).replace(/\n$/, '');
    if (printed) bits.push('🖨️ printed <b>' + esc(printed.length > 60 ? printed.slice(0, 60) + '…' : printed) + '</b>');
    if (s.ev === 'return' && s.ret) bits.push('↩️ <b>' + esc(top.name) + '</b> gives back ' + esc(txt(s.ret)));
    if (prevTop && s.stack.length < prev.stack.length) bits.push('🔙 back in <b>' + esc(top.name) + '</b>');
    var head = prev ? '<b>Line ' + prev.line + '</b> ran' : '🚀 Program starts';
    if (prev && !bits.length) bits.push('nothing in memory changed');
    var next = s.ev === 'line' ? ' &nbsp;➜ next: line ' + s.line : (s.ev === 'return' && s.stack.length === 1 ? ' &nbsp;🏁 program finished' : '');
    return head + (bits.length ? ': ' + bits.join(' · ') : '') + next;
  }
  function render() {
    var s = steps[i];
    var prev = i > 0 ? steps[i - 1] : null;
    $('count').textContent = N ? 'Step ' + (i + 1) + ' of ' + N : 'No steps';
    $('slider').max = Math.max(0, N - 1); $('slider').value = i;
    $('story').innerHTML = N ? narrate(i) + (D.cut && i === N - 1 ? ' &nbsp;⏩ The steps stop here, but the program ran to its end.' : '') : (D.error ? 'The code stopped before the first step.' : 'Nothing to step through.');
    var errLine = D.error && i === N - 1 ? D.error.line : 0;
    $('code').innerHTML = lines.map(function (l, k) {
      var n = k + 1;
      var cls = s && s.line === n ? 'cur' : (prev && prev.line === n ? 'prev' : '');
      if (errLine === n) cls = 'err';
      return '<div class="ln ' + cls + '"><span class="n">' + n + '</span><span class="a">' + (s && s.line === n ? '➜' : '') + '</span><span class="c">' + esc(l) + '</span></div>';
    }).join('');
    var before = varsOf(prev);
    $('mem').innerHTML = s ? s.stack.map(function (f, fi) {
      var rows = f.vars.map(function (kv) {
        var key = f.name + '|' + kv[0];
        var changed = prev && before[key] !== txt(kv[1]);
        return '<div class="var' + (changed ? ' chg' : '') + '"><span class="k">' + esc(kv[0]) + '</span><span class="t">' + esc(kv[1].n || kv[1].t) + '</span><span class="v">' + pill(kv[1]) + '</span></div>';
      }).join('');
      return '<div class="frame' + (fi === s.stack.length - 1 ? ' top' : '') + '"><h4>' + esc(f.name) + '</h4>' + (rows || '<div class="var"><span class="empty">no variables yet</span></div>') + '</div>';
    }).join('') + (s.ev === 'return' && s.ret ? '<div class="ret">↩️ returns ' + pill(s.ret) + '</div>' : '') : '<div class="empty">Nothing in memory.</div>';
    $('out').textContent = s ? D.output.slice(0, s.olen) : D.output;
    if (i === N - 1 || !N) $('out').textContent = D.output;
    var e = D.error;
    $('err').innerHTML = e && (i === N - 1 || !N) ? '<div class="errbox"><b>' + esc(e.type) + (e.line ? ' on line ' + e.line : '') + (e.msg ? ':' : '') + '</b> ' + esc(e.msg) + (e.help ? '<br>💡 ' + e.help : D.help[e.type] ? '<br>💡 ' + esc(D.help[e.type]) : '') + (e.more ? '<br>There ' + (e.more > 1 ? 'are ' + e.more + ' more errors' : 'is 1 more error') + '. Fix this one first: the others often disappear.' : '') + '</div>' : '';
    // Keep the current line in view by scrolling only the code pane, never the page.
    var cur = document.querySelector('.ln.cur');
    var pane = cur && cur.closest('.pane');
    if (pane) {
      var top = cur.offsetTop - pane.offsetTop;
      if (top < pane.scrollTop + 24 || top > pane.scrollTop + pane.clientHeight - 40) pane.scrollTop = Math.max(0, top - pane.clientHeight / 3);
    }
    sendHeight();
  }
  // Tell the page how tall this visualiser is so the frame fits it (no inner scrollbars,
  // no empty space). Only ever grows, so the page does not jump while it plays.
  var sentH = 0;
  function sendHeight() {
    var h = document.body.scrollHeight;
    if (h > sentH) { sentH = h; try { parent.postMessage({ gcVizHeight: h }, '*'); } catch (e) { } }
  }
  window.addEventListener('resize', function () { sentH = 0; sendHeight(); });
  function go(k) { i = Math.max(0, Math.min(N - 1, k)); render(); }
  function stop() { if (timer) { clearInterval(timer); timer = null; $('play').textContent = '▶ Play'; } }
  $('first').onclick = function () { stop(); go(0); };
  $('back').onclick = function () { stop(); go(i - 1); };
  $('next').onclick = function () { stop(); go(i + 1); };
  $('last').onclick = function () { stop(); go(N - 1); };
  $('slider').oninput = function () { stop(); go(+this.value); };
  $('play').onclick = function () {
    if (timer) { stop(); return; }
    if (i >= N - 1) go(0);
    $('play').textContent = '⏸ Pause';
    timer = setInterval(function () { if (i >= N - 1) { stop(); return; } go(i + 1); }, D.speed || 750);
  };
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowRight') { stop(); go(i + 1); }
    if (ev.key === 'ArrowLeft') { stop(); go(i - 1); }
  });
  // Short programs play themselves from line 1, so the learner sees the code run.
  // Long ones open on the final state; Play replays them.
  // The final step is the tallest, so measure it first and the frame never jumps while playing.
  render();
  if (N > 1 && (D.autoplay || N <= 40) && !D.error) { i = 0; render(); $('play').onclick(); }
}

/**
 * Frames that show the visualiser report their height with postMessage. Resize the
 * matching iframe so it fits its content: no scrollbar inside, no blank space below.
 */
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function' && !window.__gcVizHeight) {
  window.__gcVizHeight = true;
  window.addEventListener('message', function (e) {
    const h = e.data && e.data.gcVizHeight;
    const retry = !!(e.data && e.data.gcVizRetry);
    if ((typeof h !== 'number' && !retry) || !e.source) return;
    const frames = document.getElementsByTagName('iframe');
    for (let k = 0; k < frames.length; k++) {
      if (frames[k].contentWindow === e.source) {
        if (retry) { if (frames[k].gcRetry) frames[k].gcRetry(); return; }
        if (frames[k].dataset.vizFill === '1') return;
        frames[k].style.height = Math.min(Math.ceil(h) + 2, 1400) + 'px';
        return;
      }
    }
  });
}
