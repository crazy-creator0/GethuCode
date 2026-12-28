import { mountJavaDownloads } from './javaDownloads.js';
import { mountJavaModels } from './javaModels.js';
import { LESSON_QUIZZES } from '../data/lessonQuizzes.js';
import { guardLoops, guardHtml } from '../engine/loopGuard.js';
import { setupFor, mountPythonSetup, suggestPythonSetup } from './pythonSetup.js';
import { mountRecall } from './recall.js';
import { mountGlossary } from './glossary.js';
import { loadingNote } from './pages.js';
import { ANIMATION_EXPLORER, getChapterAnimations, getChapterDemo, getChapterMetaphors } from './chapterDemos.js';
import { assistEditor } from './editorAssist.js';
import { esc, renderApp, updateSidebarChapters } from './layout.js';
import { escHtml } from '../utils/dom.js';
import { STATE, LAST_RESULT } from '../engine/app-context.js';
import { VIEW } from '../engine/view-state.js';
import { LESSONS, TUTORIAL_CACHE } from '../data/lessons.js';
import { CHALLENGES } from '../data/catalog.js';
import { getAllChallenges, resolveTrackId } from '../data/challengeLoader.js';
import { exerciseCardHtml } from './exercise.js';
import { TRACKS } from '../data/constants.js';
import { nextPythonTracks, isChallengePassed, isTrackComplete, trackChallenges } from '../engine/core.js';
import { saveProgress } from '../engine/state.js';
import { QUIZ_XP, lessonPoints, quizKey, quizSolved, solveQuiz } from '../engine/quizzes.js';
import { optionOrder } from '../utils/options.js';
import { tracePython, warmPython, runSqlPreview } from '../engine/executor.js';
import { sqlResultDoc } from '../engine/sqlrun.js';
import { nodePreviewDoc } from '../engine/nodekit.js';
import { pyVizDoc, pyVizLoadingDoc, pyVizPlaceholderDoc } from './pyviz.js';
import { pyDemoFor, showPythonDemo } from './pydemo.js';
import { buildLabStepper, chapterLabs, foldDeeper } from './labsteps.js';
import { readyNote } from './readyNote.js';
import { chapterMark } from './sidebar.js';
import { chapterKey, labCounts, labStatus, markLab, nextLab, saveLabIndex } from '../engine/labs.js';
import { mountPlaygrounds } from './playground.js';
import { htmlDemoFor, showHtmlDemo } from './htmldemo.js';
import { openMetaphorList, openMetaphor, METAPHORS } from './metaphor.js';
import { trapFocus, releaseFocus } from '../utils/focus.js';
import { showToast } from '../utils/toast.js';
import { runJava, warmJava } from '../engine/java/client.js';
import { RUNNERS } from '../engine/runners.js';
import { highlightJava } from '../utils/javaHighlight.js';
import { highlightPython } from '../utils/pythonHighlight.js';
import { highlightPhp } from '../utils/phpHighlight.js';
import { highlightGo } from '../utils/goHighlight.js';
import { highlightCsharp } from '../utils/csharpHighlight.js';
import { highlightRuby } from '../utils/rubyHighlight.js';
import { highlightKotlin } from '../utils/kotlinHighlight.js';
import { highlightSwift } from '../utils/swiftHighlight.js';
import { highlightRust } from '../utils/rustHighlight.js';
import { goalLanguage } from '../engine/drill.js';
import { bestVersion, versionsOf } from '../engine/versions.js';
import { currentGoal } from '../data/roadmap.js';
import { languageRow } from './taskLanguages.js';
import { openInLesson, opensInLesson } from './inlineExercise.js';

let READER_STATE = {
  lessonId: null,  // current lesson id string
  chapterIdx: 0      // 0-based index of visible chapter
};

// XP earned this lesson session (quiz answers only)

// ── TUTORIAL_CACHE is declared in lessons.js — DO NOT redeclare ──

// Cache for parsed chapter objects keyed by lessonId (avoid re-parsing markdown)
let CHAPTER_CACHE = {};
// Lab records per lesson, one list per chapter
let LAB_CACHE = {};
const TOC_KEY = 'gethucode.toc'; // 'open' or 'closed'

const FETCH_RETRIES = 3;
const FETCH_RETRY_DELAY_MS = 1000;

function fetchWithRetry(url, retries, delay) {
  retries = retries || FETCH_RETRIES;
  delay = delay || FETCH_RETRY_DELAY_MS;
  return fetch(url).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status + ' loading ' + url);
    return r.text();
  }).catch(function (err) {
    if (retries > 0) {
      return new Promise(function (resolve) {
        setTimeout(function () { resolve(fetchWithRetry(url, retries - 1, delay * 2)); }, delay);
      });
    }
    throw err;
  });
}

function fetchLesson(lessonId) {
  let lesson = LESSONS.find(function (l) { return l.id === lessonId; });
  if (!lesson) return Promise.reject(new Error('Lesson not found: ' + lessonId));

  if (TUTORIAL_CACHE[lessonId]) return Promise.resolve(TUTORIAL_CACHE[lessonId]);

  if (window.location.protocol === 'file:') {
    return Promise.reject(new Error(
      'CORS error: Cannot load tutorial file from disk. ' +
      'Serve the folder with a local HTTP server:\n\n' +
      '  npx serve .\n\n' +
      'Then open http://localhost:3000 (or the URL shown).'
    ));
  }

  return fetchWithRetry(lesson.path)
    .then(function (text) {
      TUTORIAL_CACHE[lessonId] = text;
      return text;
    });
}

// ==================== WATCH MODE ====================
// Opens an interactive sandbox with:
//   - Left: property controls (sliders, toggles, colors, text inputs)
//   - Middle: editable code editor (syncs with controls)
//   - Right: live preview iframe

function showWatchModal(lesson, chapter) {
  if (document.querySelector('.watch-overlay')) return;

  let demo = getChapterDemo(lesson.id, chapter.num);

  let overlay = document.createElement('div');
  overlay.className = 'watch-overlay';

  overlay.innerHTML =
    '<div class="watch-modal">' +
    '<div class="watch-header">' +
    '<span class="watch-title">🎬 ' + esc(lesson.name) + ' — ' + esc(demo.title) + '</span>' +
    '<button class="watch-close" id="watchCloseBtn">✕</button>' +
    '</div>' +
    '<div class="watch-body">' +
    '<div class="watch-left" id="watchLeftPane">' +
    '<div class="watch-props">' +
    '<h4>Properties</h4>' +
    '<div id="watchPropsContainer"><p style="color:var(--text-muted);padding:10px">Loading...</p></div>' +
    '</div>' +
    '</div>' +
    '<div class="watch-middle" id="watchMiddlePane">' +
    '<div class="watch-code-header">Editable Code <span class="watch-code-lang" id="watchCodeLang">' + (demo.lang || 'text') + '</span></div>' +
    '<textarea class="watch-code-editor" id="watchCodeEditor" spellcheck="false" wrap="off"></textarea>' +
    '</div>' +
    '<div class="watch-divider" id="watchDivider"></div>' +
    '<div class="watch-right" id="watchRightPane">' +
    '<div class="watch-preview-header">Live Preview</div>' +
    '<iframe class="watch-preview-iframe" id="watchPreviewIframe" sandbox="allow-scripts"></iframe>' +
    '</div>' +
    '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  trapFocus(overlay);

  let iframe = document.getElementById('watchPreviewIframe');
  let codeEditor = document.getElementById('watchCodeEditor');
  let propsContainer = document.getElementById('watchPropsContainer');
  let lessonId = lesson.id;
  let controls = demo.controls;
  let buildPreview = demo.buildPreview;

  // Populate code editor with starter code
  codeEditor.value = demo.starterCode || '';
  assistEditor(codeEditor, lessonId.startsWith('python') ? 'python' : 'web');

  // Build interactive controls
  propsContainer.innerHTML = '';
  controls.forEach(function (ctrl, i) {
    let row = document.createElement('div');
    row.className = 'watch-prop-row';
    row.innerHTML = '<label class="watch-prop-label">' + esc(ctrl.label) + '<span class="watch-prop-value" id="watchVal_' + i + '">' + esc(ctrl.default) + '</span></label>';

    if (ctrl.type === 'select') {
      let sel = document.createElement('select');
      sel.className = 'watch-prop-input';
      sel.id = 'watchCtrl_' + i;
      ctrl.options.forEach(function (o) {
        let opt = document.createElement('option');
        opt.value = o;
        opt.textContent = o;
        if (o === ctrl.default) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.onchange = function () { controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe); };
      row.appendChild(sel);

    } else if (ctrl.type === 'color') {
      let inp = document.createElement('input');
      inp.type = 'color';
      inp.className = 'watch-prop-input watch-color';
      inp.id = 'watchCtrl_' + i;
      inp.value = ctrl.default;
      inp.oninput = function () { controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe); };
      row.appendChild(inp);

    } else if (ctrl.type === 'range') {
      let rangeWrap = document.createElement('div');
      rangeWrap.style.cssText = 'display:flex;align-items:center;gap:8px';
      let rng = document.createElement('input');
      rng.type = 'range';
      rng.className = 'watch-prop-input watch-range';
      rng.id = 'watchCtrl_' + i;
      rng.min = ctrl.min || '0';
      rng.max = ctrl.max || '100';
      rng.step = ctrl.step || '1';
      rng.value = String(ctrl.default);
      rng.oninput = function () {
        document.getElementById('watchVal_' + i).textContent = rng.value + (ctrl.unit || '');
        controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe);
      };
      rangeWrap.appendChild(rng);
      row.appendChild(rangeWrap);

    } else if (ctrl.type === 'text') {
      let txt = document.createElement('input');
      txt.type = 'text';
      txt.className = 'watch-prop-input';
      txt.id = 'watchCtrl_' + i;
      txt.value = ctrl.default;
      txt.oninput = function () { controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe); };
      row.appendChild(txt);

    } else if (ctrl.type === 'toggle') {
      let tog = document.createElement('label');
      tog.className = 'watch-toggle';
      let cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = 'watchCtrl_' + i;
      cb.checked = ctrl.default === true || ctrl.default === 'true';
      cb.onchange = function () { controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe); };
      tog.appendChild(cb);
      tog.appendChild(document.createElement('span'));
      row.appendChild(tog);
    }
    propsContainer.appendChild(row);
  });

  // Close handlers
  document.getElementById('watchCloseBtn').onclick = function () { releaseFocus(); overlay.remove(); };
  overlay.onclick = function (e) { if (e.target === overlay) { releaseFocus(); overlay.remove(); } };

  // Draggable divider between code editor and preview
  (function () {
    var divider = document.getElementById('watchDivider');
    var middle = document.getElementById('watchMiddlePane');
    var right = document.getElementById('watchRightPane');
    if (!divider || !middle || !right) return;
    var dragging = false;
    divider.addEventListener('mousedown', function (e) {
      dragging = true;
      divider.classList.add('wd-dragging');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      e.preventDefault();
    });
    document.addEventListener('mousemove', function (e) {
      if (!dragging) return;
      var total = middle.offsetWidth + divider.offsetWidth + right.offsetWidth;
      var midW = e.clientX - middle.getBoundingClientRect().left;
      if (midW < 160) midW = 160;
      if (midW > total - 160) midW = total - 160;
      middle.style.flex = '0 0 ' + midW + 'px';
      right.style.flex = '1 1 ' + (total - midW - divider.offsetWidth) + 'px';
    });
    document.addEventListener('mouseup', function () {
      if (dragging) {
        dragging = false;
        divider.classList.remove('wd-dragging');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    });
  })();

  // Code editor ↔ controls bidirectional sync
  codeEditor.oninput = function () {
    // When user types in code editor, update preview directly
    // (do NOT update controls — too lossy)
    updatePreviewFromCode(buildPreview, controls, iframe, codeEditor.value);
  };

  // Initial render
  controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe);
}

function controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe) {
  let vals = controls.map(function (_, i) {
    let el = document.getElementById('watchCtrl_' + i);
    if (!el) return null;
    if (el.type === 'checkbox') return el.checked;
    return el.value;
  });
  updatePreviewFromCode(buildPreview, controls, iframe, null, vals);
}

function updatePreviewFromCode(buildPreview, controls, iframe, directCode, vals) {
  if (!vals) {
    if (directCode != null) {
      let html = typeof buildPreview === 'function' ? buildPreview(controls.map(function () { return ''; }), directCode) : '<html><body><pre>' + escHtml(directCode) + '</pre></body></html>';
      iframe.srcdoc = html;
      return;
    }
  }

  let codeEditor = document.getElementById('watchCodeEditor');
  let code = codeEditor ? codeEditor.value : '';

  let html = typeof buildPreview === 'function' ? buildPreview(vals, code) : '<html><body><pre>' + escHtml(code) + '</pre></body></html>';
  iframe.src = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
}

// ==================== FULL-PAGE ANIMATION LAB ====================
function showAnimationLab(lesson, chapter) {
  if (document.querySelector('.animlab-overlay')) return;
  var overlay = document.createElement('div');
  overlay.className = 'animlab-overlay';

  var isPython = (lesson && lesson.id && lesson.id.startsWith('python')) ||
    (VIEW && VIEW.trackId && VIEW.trackId.startsWith('python')) ||
    (VIEW && VIEW.lessonId && VIEW.lessonId.startsWith('python'));
  if (isPython) {
    // Derive the anchor from the chapter title (e.g. "Chapter 4B — ..." → "#ch4b")
    var animAnchor = '';
    if (chapter && chapter.title) {
      var anchorMatch = chapter.title.match(/Chapter\s+([0-9a-zA-Z]+)/i);
      if (anchorMatch) animAnchor = '#ch' + anchorMatch[1].toLowerCase();
    }
    overlay.innerHTML =
      '<div class="animlab-modal">' +
      '<div class="animlab-header">' +
      '<span class="animlab-title">🧪 Python Animation Lab</span>' +
      '<button class="watch-close animlab-close" id="animlabCloseBtn">✕</button>' +
      '</div>' +
      '<div class="animlab-body" style="padding:0; overflow:hidden;">' +
      '<iframe src="languages/python/lesson/animlab_designs.html' + animAnchor + '" style="width:100%;height:100%;border:none;"></iframe>' +
      '</div></div>';
    document.body.appendChild(overlay);
    document.getElementById('animlabCloseBtn').onclick = function () { releaseFocus(); overlay.remove(); };
    trapFocus(overlay);
    return;
  }

  overlay.innerHTML =
    '<div class="animlab-modal">' +
    '<div class="animlab-header">' +
    '<span class="animlab-title">🧪 Animation Lab</span>' +
    '<button class="watch-close animlab-close" id="animlabCloseBtn">✕</button>' +
    '</div>' +
    '<div class="animlab-body">' +
    '<div class="animlab-left" id="animlabLeft">' +
    '<div class="animlab-left-header">Animations <span class="animlab-left-count" id="animlabCount"></span></div>' +
    '<div class="animlab-help" id="animlabHelp">Click any card to load its animation into the editor. Edit the CSS on the right to tweak values &mdash; preview updates live.</div>' +
    '<div class="animlab-list" id="animlabList"></div>' +
    '</div>' +
    '<div class="animlab-right">' +
    '<div class="animlab-right-top">' +
    '<textarea class="animlab-editor" id="animlabEditor" spellcheck="false" wrap="off"></textarea>' +
    '<div class="animlab-ref-panel" id="animlabRefPanel">' +
    '<div class="animlab-ref-title">Property Reference</div>' +
    '<div class="animlab-ref-item"><div class="animlab-ref-prop">animation-duration</div><div class="animlab-ref-desc">Length of one complete animation cycle.</div><div class="animlab-ref-values"><strong>0.1s–5s:</strong> shorter = snappier, longer = slower/more dramatic</div></div>' +
    '<div class="animlab-ref-item"><div class="animlab-ref-prop">animation-delay</div><div class="animlab-ref-desc">Wait time before the animation begins.</div><div class="animlab-ref-values"><strong>0s–3s:</strong> 0 = immediate, positive values delay the start</div></div>' +
    '<div class="animlab-ref-item"><div class="animlab-ref-prop">animation-timing-function</div><div class="animlab-ref-desc">Speed curve of each animation cycle.</div><div class="animlab-ref-values"><strong>ease</strong> — slow start/end, gentle feel<br><strong>linear</strong> — constant, robotic/smooth<br><strong>ease-in</strong> — slow start, fast finish<br><strong>ease-out</strong> — fast start, slow finish<br><strong>ease-in-out</strong> — slow both ends, polished</div></div>' +
    '<div class="animlab-ref-item"><div class="animlab-ref-prop">animation-iteration-count</div><div class="animlab-ref-desc">Number of times to repeat.</div><div class="animlab-ref-values"><strong>1:</strong> play once, stop. <strong>infinite:</strong> loop forever. <strong>2, 3, ...:</strong> play N times then stop</div></div>' +
    '<div class="animlab-ref-item"><div class="animlab-ref-prop">animation-direction</div><div class="animlab-ref-desc">Which direction each cycle runs.</div><div class="animlab-ref-values"><strong>normal</strong> — 0% → 100% each cycle<br><strong>reverse</strong> — 100% → 0% each cycle<br><strong>alternate</strong> — 0%→100%, then 100%→0%, ping‑pong</div></div>' +
    '</div>' +
    '</div>' +
    '<div class="animlab-controls" id="animlabControls">' +
    '<div class="animlab-ctrl"><label>Duration</label><input type="range" class="animlab-range" id="animlabDur" min="0.1" max="5" step="0.1" value="1"><span class="animlab-val" id="animlabDurVal">1s</span></div>' +
    '<div class="animlab-ctrl"><label>Delay</label><input type="range" class="animlab-range" id="animlabDelay" min="0" max="3" step="0.1" value="0"><span class="animlab-val" id="animlabDelayVal">0s</span></div>' +
    '<div class="animlab-ctrl"><label>Easing</label><select class="animlab-select" id="animlabEasing"><option>ease</option><option>linear</option><option>ease-in</option><option>ease-out</option><option>ease-in-out</option></select></div>' +
    '<div class="animlab-ctrl"><label>Repeat</label><select class="animlab-select" id="animlabRepeat"><option>1</option><option>2</option><option>3</option><option selected>infinite</option></select></div>' +
    '<div class="animlab-ctrl"><label>Direction</label><select class="animlab-select" id="animlabDir"><option>normal</option><option>reverse</option><option>alternate</option></select></div>' +
    '</div>' +
    '<div class="animlab-htmlbar" id="animlabHtmlBar">HTML element: <code id="animlabHtmlCode"></code></div>' +
    '<iframe class="animlab-preview" id="animlabPreview" sandbox="allow-scripts"></iframe>' +
    '</div>' +
    '</div>' +
    '</div>';
  document.body.appendChild(overlay);
  trapFocus(overlay);

  // Close handlers
  document.getElementById('animlabCloseBtn').onclick = function () { releaseFocus(); overlay.remove(); };
  overlay.onclick = function (e) { if (e.target === overlay) { releaseFocus(); overlay.remove(); } };

  var list = document.getElementById('animlabList');
  var editor = document.getElementById('animlabEditor');
  var preview = document.getElementById('animlabPreview');

  // Filter animations based on current chapter context
  var visibleAnimations = ANIMATION_EXPLORER;
  var chapterAnimIds = (lesson && chapter) ? getChapterAnimations(lesson.id, chapter.num) : null;
  if (chapterAnimIds) {
    visibleAnimations = ANIMATION_EXPLORER.filter(function (a) { return chapterAnimIds.indexOf(a.id) !== -1; });
  }
  document.getElementById('animlabCount').textContent = visibleAnimations.length + ' items' + (chapterAnimIds ? ' (Ch ' + chapter.num + ')' : '');
  var helpEl = document.getElementById('animlabHelp');
  if (helpEl && chapterAnimIds) {
    helpEl.textContent = 'Animations relevant to this chapter are shown below. Click any card to load it into the editor.';
  }

  // Control elements
  var durInp = document.getElementById('animlabDur');
  var delayInp = document.getElementById('animlabDelay');
  var easingSel = document.getElementById('animlabEasing');
  var repeatSel = document.getElementById('animlabRepeat');
  var dirSel = document.getElementById('animlabDir');
  var durVal = document.getElementById('animlabDurVal');
  var delayVal = document.getElementById('animlabDelayVal');
  var htmlCode = document.getElementById('animlabHtmlCode');

  // Track parsed parts of the currently loaded animation
  var currentKeyframes = '';
  var currentSelector = '.anim-el';
  var currentAnimName = 'bounce';
  var currentBody = '';

  // Rebuild CSS from the tracked parts + current control values
  function rebuildCSS() {
    var dur = durInp.value, delay = delayInp.value;
    var easing = easingSel.value, repeat = repeatSel.value, dir = dirSel.value;
    var props = '  animation-name: ' + currentAnimName + ';\n' +
      '  animation-duration: ' + dur + 's;\n' +
      '  animation-delay: ' + delay + 's;\n' +
      '  animation-timing-function: ' + easing + ';\n' +
      '  animation-iteration-count: ' + repeat + ';\n' +
      '  animation-direction: ' + dir + ';\n';
    editor.value = (currentKeyframes ? currentKeyframes + '\n\n' : '') + currentSelector + ' {\n' + props + '}';
    updateLabPreview();
  }

  function updateLabPreview() {
    var bodyHtml = currentBody || '<div style="display:flex;align-items:center;justify-content:center;height:100%;font-family:sans-serif;color:#888;font-size:13px">Select an animation card or write your own CSS above</div>';
    var doc = '<!DOCTYPE html><html><head><style>' + editor.value + '</style></head><body style="margin:0;display:flex;align-items:center;justify-content:center;height:100vh;background:#fff">' + bodyHtml + '</body></html>';
    preview.srcdoc = doc;
  }

  function onControlChange() {
    durVal.textContent = durInp.value + 's';
    delayVal.textContent = delayInp.value + 's';
    rebuildCSS();
  }

  durInp.oninput = onControlChange;
  delayInp.oninput = onControlChange;
  easingSel.onchange = onControlChange;
  repeatSel.onchange = onControlChange;
  dirSel.onchange = onControlChange;

  // Allow free-form editing — when user types manually, only update preview, don't rebuild
  editor.oninput = updateLabPreview;

  // Parse an ANIMATION_EXPLORER entry and load it into the lab
  function loadAnimation(anim) {
    currentBody = anim.mini;
    htmlCode.textContent = anim.mini;

    // Extract @keyframes block
    var kfMatch = anim.css.match(/@keyframes\s+[\w-]+\s*\{[\s\S]*?\}/);
    currentKeyframes = kfMatch ? kfMatch[0] : '';

    // Extract selector and animation name
    var clsMatch = anim.css.match(/\.([\w-]+)/);
    currentSelector = clsMatch ? '.' + clsMatch[1] : '.anim-el';
    var nameMatch = anim.css.match(/animation\s*:\s*([\w-]+)/);
    currentAnimName = nameMatch ? nameMatch[1] : 'bounce';

    // Reset controls to match the CSS as closely as possible
    var durMatch = anim.css.match(/([\d.]+)s/);
    durInp.value = durMatch ? durMatch[1] : '1';
    durVal.textContent = durInp.value + 's';

    delayInp.value = '0'; delayVal.textContent = '0s';
    easingSel.value = 'ease';
    repeatSel.value = 'infinite';
    dirSel.value = 'normal';

    // If the shorthand contains easing, repeat, or dir, detect them
    var parts = anim.css.match(/animation\s*:\s*[\w-]+\s+[\d.]+s\s+(\S+)\s+(\S+)(?:\s+(\S+))?/);
    if (parts) {
      if (['ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out'].indexOf(parts[1]) !== -1) easingSel.value = parts[1];
      if (parts[2] === 'infinite' || parts[2] === '1' || parts[2] === '2' || parts[2] === '3') repeatSel.value = parts[2];
      if (parts[3] && ['normal', 'reverse', 'alternate'].indexOf(parts[3]) !== -1) dirSel.value = parts[3];
    }

    rebuildCSS();
  }

  // Build card list
  visibleAnimations.forEach(function (anim) {
    var card = document.createElement('div');
    card.className = 'animlab-card';

    var top = document.createElement('div');
    top.className = 'animlab-card-top';
    top.innerHTML = '<strong class="animlab-card-name">' + esc(anim.name) + '</strong><span class="animlab-card-desc">' + esc(anim.desc) + '</span>';
    card.appendChild(top);

    var pre = document.createElement('pre');
    pre.className = 'animlab-card-code';
    pre.textContent = anim.css;
    card.appendChild(pre);

    var miniFrame = document.createElement('iframe');
    miniFrame.className = 'animlab-card-frame';
    card.appendChild(miniFrame);

    list.appendChild(card);

    setTimeout(function () { miniFrame.srcdoc = anim.full; }, 30);

    card.tabIndex = 0;
    card.addEventListener('click', function () { loadAnimation(anim); });
  });
}
window.showAnimationLab = showAnimationLab;

// ==================== CSS PREVIEW HTML GENERATOR ====================
// Problem: CSS code blocks only contain CSS rules (like ".btn { color: red; }").
// The iframe needs actual HTML elements that match those selectors to show anything.
// Solution: scan the CSS for class/tag selectors and auto-generate matching HTML.
// Renders a flex list: each item shows selector name (left) + live preview (right).
// Click any item to isolate it; click "Show all" to restore the full list.
function buildCSSPreviewDoc(css) {
  // Only the selectors count: words in comments and values are no elements.
  const selectors = (css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{};]+(?=\{)/g) || [])
    .map(part => part.trim()).filter(part => !part.startsWith('@')).map(part => part + ' {').join('\n');
  let items = '';
  let seen = {};

  // ── Tag selectors: h1, p, button, a, etc. ─────────────────
  let tagRe = /(?:^|[\s,>+~])([a-z][a-z0-9]*)(?=\s*(?:\[|:|\.|#|\s|,|{))/gm;
  let m;
  while ((m = tagRe.exec(selectors)) !== null) {
    let tag = m[1];
    if (/^(html|head|body|style|script|link|meta|base|from|to)$/.test(tag)) continue; // from and to: steps of @keyframes
    if (seen[tag]) continue;
    seen[tag] = true;
    let el;
    if (/^(input|img|hr|br)$/.test(tag)) {
      el = '<' + tag + ' class="preview-el" placeholder="' + tag + '">';
    } else if (tag === 'li') {
      el = '<li class="preview-el">list item</li>';
    } else {
      el = '<' + tag + ' class="preview-el">' + tag + ' element</' + tag + '>';
    }
    items += '<div class="preview-item" onclick="isolate(this)"><span class="preview-label">' + tag + '</span><span class="preview-content">' + el + '</span></div>\n';
  }

  // ── Class selectors ──────────────────────────────────────
  let clsRe = /\.([\w-]+)(?=\s*(?:\[|:|\.|#|\s|,|{))/g;
  while ((m = clsRe.exec(selectors)) !== null) {
    let cls = m[1];
    if (seen['.' + cls]) continue;
    seen['.' + cls] = true;
    let tag2 = 'div';
    if (/btn|button/.test(cls)) tag2 = 'button';
    else if (/input|field/.test(cls)) tag2 = 'input type="text"';
    else if (/link|anchor/.test(cls)) tag2 = 'a href="#"';
    else if (/img|avatar|photo/.test(cls)) tag2 = 'img src="" alt="' + cls + '"';
    else if (/ul|list/.test(cls)) tag2 = 'ul';
    else if (/li|item/.test(cls)) tag2 = 'li';
    else if (/h1|heading/.test(cls)) tag2 = 'h1';
    else if (/h2/.test(cls)) tag2 = 'h2';
    else if (/p\b|para/.test(cls)) tag2 = 'p';
    else if (/card|panel|box/.test(cls)) tag2 = 'div';
    else if (/nav|menu|header|footer/.test(cls)) tag2 = 'div';
    else if (/table|row|col/.test(cls)) tag2 = 'div';
    else if (/wrapper|container|wrap/.test(cls)) tag2 = 'div';
    else if (/grid/.test(cls)) tag2 = 'div';
    else if (/hero|banner/.test(cls)) tag2 = 'div';
    else if (/badge|tag|label/.test(cls)) tag2 = 'span';
    else if (/icon/.test(cls)) tag2 = 'span';
    else if (/title|heading/.test(cls)) tag2 = 'h3';
    else if (/desc|subtitle/.test(cls)) tag2 = 'p';
    let baseTag = tag2.split(' ')[0];
    let attrs = tag2.includes(' ') ? ' ' + tag2.split(' ').slice(1).join(' ') : '';
    let isSC = /^(input|img|hr|br)$/.test(baseTag);
    let el2;
    if (isSC) {
      el2 = '<' + baseTag + attrs + ' class="' + cls + ' preview-el">';
    } else {
      el2 = '<' + baseTag + attrs + ' class="' + cls + ' preview-el">' + cls + '</' + baseTag + '>';
    }
    items += '<div class="preview-item" onclick="isolate(this)"><span class="preview-label">.' + cls + '</span><span class="preview-content">' + el2 + '</span></div>\n';
  }

  // ── ID selectors ─────────────────────────────────────────
  let idRe = /#([\w-]+)(?=\s*(?:\[|:|\.|#|\s|,|{))/g;
  while ((m = idRe.exec(selectors)) !== null) {
    let id = m[1];
    if (seen['#' + id]) continue;
    seen['#' + id] = true;
    items += '<div class="preview-item" onclick="isolate(this)"><span class="preview-label">#' + id + '</span><span class="preview-content"><div id="' + id + '" class="preview-el">#' + id + '</div></span></div>\n';
  }

  // If user wrote pseudo-class rules (:hover, :focus, etc) for elements we already have, note them
  let hasPseudo = /::?(before|after|hover|focus|active|checked|disabled|first-child|last-child|nth-child)/.test(css);
  if (hasPseudo && !seen['_pseudo_note']) {
    seen['_pseudo_note'] = true;
    items += '<div class="pseudo-note">&#9889; Pseudo-class/selector rules detected &mdash; interact with elements above</div>\n';
  }

  return [
    '<!DOCTYPE html><html><head>',
    '<style>',
    '* { box-sizing: border-box; }',
    'body { margin: 0; padding: 10px; font-family: system-ui, sans-serif; background: #fff; color: #222; }',
    '.preview-item { display: flex; align-items: center; gap: 10px; padding: 5px 8px; border: 1px solid #e8e8e8; border-radius: 4px; cursor: pointer; }',
    '.preview-item + .preview-item { margin-top: 4px; }',
    '.preview-item:hover { background: #f8f8f8; }',
    '.preview-label { flex-shrink: 0; font-family: monospace; font-size: 12px; color: #c7254e; background: #f0f0f0; padding: 2px 8px; border-radius: 3px; min-width: 60px; text-align: center; }',
    '.preview-content { flex: 1; min-width: 0; }',
    '.preview-el { margin: 0; }',
    '.pseudo-note { margin-top: 6px; padding: 8px; background: #f0f7ff; font-size: 12px; color: #333; border: 1px dashed #99cfff; border-radius: 4px; }',
    '#show-all { margin-top: 8px; padding: 4px 14px; font-size: 12px; cursor: pointer; border: 1px solid #ccc; border-radius: 3px; background: #fff; }',
    '#show-all:hover { background: #f0f0f0; }',
    '</style>',
    '<style id="user-css">' + css + '</style>',
    '</head><body>',
    items ? (
      '<div class="preview-list">' + items + '</div>' +
      '<button id="show-all" style="display:none" onclick="showAll()">Show all</button>' +
      '<script>' +
      'function isolate(el){var items=document.querySelectorAll(".preview-item");for(var i=0;i<items.length;i++)items[i].style.display=items[i]===el?"":"none";document.getElementById("show-all").style.display="inline-block"}' +
      'function showAll(){var items=document.querySelectorAll(".preview-item");for(var i=0;i<items.length;i++)items[i].style.display="";document.getElementById("show-all").style.display="none"}' +
      '</script>'
    ) : '<p style="padding:8px;color:#888;font-size:13px;">No HTML selectors detected &mdash; try writing rules for tags like <code>p</code>, <code>.my-class</code>, or <code>#my-id</code></p>',
    '</body></html>'
  ].join('');
}

// ── SQL preview: color-coded query display + mock results ───────────
function buildSQLPreview(sql) {
  let hl = syntaxHighlight(sql, 'sql');
  let hasSelect = /select\b/i.test(sql);
  let hasFrom = /from\b/i.test(sql);
  let tableMatch = sql.match(/from\s+(\w+)/i);
  let tableName = tableMatch ? tableMatch[1] : '?';
  let isDelete = /delete\b/i.test(sql);
  let isInsert = /insert\b/i.test(sql);
  let isUpdate = /update\b/i.test(sql);
  let isJoin = /join\b/i.test(sql);

  // Generate mock results for SELECT queries with FROM
  let mockRows = '';
  if (hasSelect && hasFrom && !isDelete && !isInsert && !isUpdate) {
    let colMatch = sql.match(/select\s+([\s\S]*?)\s+from/i);
    let cols = colMatch ? colMatch[1].split(',').map(function (c) { return c.trim().split(/\s+/).pop(); }) : ['*'];
    let colNames = (cols.length === 1 && cols[0] === '*') ? ['id', 'name', 'email', 'created_at'] : cols.map(function (c) { return c.split(/\s+/).pop(); });
    let sampleData = [
      ['1', 'Alice', 'alice@example.com', '2023-01-01'],
      ['2', 'Bob', 'bob@example.com', '2023-01-05'],
      ['3', 'Carol', 'carol@example.com', '2023-02-10']
    ];
    let thead = '<tr>' + colNames.map(function (c) { return '<th>' + escHtml(c) + '</th>'; }).join('') + '</tr>';
    let tbody = sampleData.slice(0, 3).map(function (row) {
      return '<tr>' + colNames.map(function (_, i) {
        return '<td>' + escHtml(row[i] || '—') + '</td>';
      }).join('') + '</tr>';
    }).join('');
    let rowCount = sampleData.length;
    mockRows = '<div class="sql-results"><div class="sql-results-title">Result <span class="sql-row-count">' + rowCount + ' row(s)</span></div><table class="sql-table"><thead>' + thead + '</thead><tbody>' + tbody + '</tbody></table></div>';
  }

  let typeIcon = isDelete ? '🗑' : isInsert ? '➕' : isUpdate ? '✏' : isJoin ? '🔗' : '▶';
  let typeLabel = isDelete ? 'Destructive' : isInsert ? 'Insert' : isUpdate ? 'Update' : isJoin ? 'Join Query' : hasSelect ? 'Query' : 'SQL Statement';

  return [
    '<!DOCTYPE html><html><head><style>',
    'body{margin:0;padding:0;font-family:"Cascadia Code","Fira Code",Consolas,monospace;background:#0d1117;color:#c9d1d9;font-size:14px;line-height:1.5}',
    /* SQL header */
    '.sql-wrap{background:#161b22;border:1px solid #30363d;border-radius:8px;overflow:hidden;margin:0}',
    '.sql-header{padding:8px 14px;background:#21262d;border-bottom:1px solid #30363d;font-size:11px;color:#8b949e;text-transform:uppercase;letter-spacing:0.05em}',
    '.sql-body{padding:14px;white-space:pre-wrap;overflow-x:auto;font-size:14px;line-height:1.7}',
    /* Results table */
    '.sql-results{border-top:2px solid #30363d;padding:12px 14px}',
    '.sql-results-title{font-size:12px;color:#8b949e;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.03em}',
    '.sql-row-count{color:#58a6ff;font-weight:600}',
    '.sql-table{border-collapse:collapse;width:100%;font-size:13px;margin-top:4px}',
    '.sql-table th{text-align:left;padding:6px 10px;background:#21262d;color:#58a6ff;border:1px solid #30363d;font-weight:600}',
    '.sql-table td{padding:6px 10px;border:1px solid #30363d;color:#c9d1d9}',
    '.sql-table tr:nth-child(even){background:#161b22}',
    '.sql-table tr:hover{background:#1c2333}',
    /* Highlight classes */
    '.hl-sql-select{color:#79C0FF;font-weight:600}.hl-sql-delete{color:#FF6B6B;font-weight:600}',
    '.hl-sql-join{color:#35D999;font-weight:600}.hl-sql-table{color:#56D4DD}',
    '.hl-sql-func{color:#D2A8FF}.hl-sql-ops{color:#FFA657}',
    '.hl-sql-string{color:#A5D6FF}.hl-sql-number{color:#79C0FF}',
    '.hl-comment{color:#8B949E;font-style:italic}',
    /* Warning banner for destructive ops */
    '.warn-banner{display:flex;align-items:center;gap:8px;padding:8px 14px;background:#3d1a1a;color:#ff6b6b;font-size:12px;border-bottom:1px solid #5c1a1a}',
    '</style></head><body>',
    '<div class="sql-wrap">',
    '<div class="sql-header">', typeIcon, ' ', typeLabel, ' &nbsp;<span style="float:right;color:#58a6ff">SQL Output</span></div>',
    (isDelete ? '<div class="warn-banner">⚠ This operation modifies/deletes data — use with caution in production</div>' : ''),
    (mockRows ? mockRows : '<div class="sql-body"><span style="color:#8b949e;font-style:italic">Statement executed successfully. No rows returned.</span></div>'),
    '</div>',
    '</body></html>'
  ].join('');
}

// ── Vue preview: simulate reactive template rendering ──────────────
function buildVuePreview(code) {
  let hl = syntaxHighlight(code, 'vue');
  let template = code;
  // Extract data model: look for data/return objects in Vue component options
  let dataProps = {};
  let dataMatch = code.match(/data\s*[\(:]\s*function\s*\(\)\s*{[\s\S]*?return\s*{([\s\S]*?)}/i)
    || code.match(/data\s*:\s*{([\s\S]*?)}/i);
  if (dataMatch) {
    let dataBlock = dataMatch[1];
    let propRe = /(\w+)\s*:\s*([^,\n]+)/g;
    let m2;
    while ((m2 = propRe.exec(dataBlock)) !== null) {
      dataProps[m2[1]] = m2[2].trim().replace(/['"]/g, '');
    }
  }
  // Simpler: look for variable assignments like msg = 'hello' or count = 0
  if (Object.keys(dataProps).length === 0) {
    let varRe = /(\w+)\s*[:=]\s*(&#39;[^&#]+?&#39;|&quot;[^&]+?&quot;|\d+|true|false)/g;
    let m3;
    while ((m3 = varRe.exec(code)) !== null) {
      dataProps[m3[1]] = m3[2];
    }
  }
  // Render template: replace {{ expr }} with interpolated data values
  let renderedTemplate = template.replace(/\{\{\s*([\w.]+)\s*\}\}/g, function (_, expr) {
    let parts = expr.split('.');
    let val = dataProps[parts[0]];
    if (val === undefined) val = '{{' + expr + '}}';
    return escHtml(String(val));
  });
  // Also strip directive attributes (v-if, v-for, v-model) for visual clarity
  renderedTemplate = renderedTemplate.replace(/\s+v-if="[^"]*"/g, '');
  renderedTemplate = renderedTemplate.replace(/\s+v-for="[^"]*"/g, '');
  renderedTemplate = renderedTemplate.replace(/\s+v-model="[^"]*"/g, '');
  renderedTemplate = renderedTemplate.replace(/\s+v-show="[^"]*"/g, '');
  renderedTemplate = renderedTemplate.replace(/\s+:[\w-]+="[^"]*"/g, '');
  renderedTemplate = renderedTemplate.replace(/\s+@[\w-]+="[^"]*"/g, '');

  return [
    '<!DOCTYPE html><html><head><style>',
    'body{margin:0;padding:0;font-family:system-ui,sans-serif;background:#1e1e2e;color:#cdd6f4;padding:16px}',
    '.vue-header{font-size:11px;color:#6c7086;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:10px;border-bottom:1px solid #313244;padding-bottom:6px}',
    '.vue-header span{color:#41B883;font-weight:700}',
    '.rendered{padding:12px;background:#181825;border-radius:8px;border:1px solid #313244;min-height:40px;line-height:1.6}',
    '.code-panel{margin-top:12px;background:#11111b;border:1px solid #313244;border-radius:8px;overflow:hidden}',
    '.code-panel-header{padding:6px 12px;background:#181825;border-bottom:1px solid #313244;font-size:10px;color:#6c7086;text-transform:uppercase}',
    '.code-panel-body{padding:12px;white-space:pre-wrap;font-family:"Cascadia Code","Fira Code",Consolas,monospace;font-size:13px;line-height:1.6;color:#bac2de}',
    '.hl-tag{color:#89b4fa}.hl-attr{color:#89dceb}.hl-string{color:#a6e3a1}',
    '.hl-comment{color:#6c7086;font-style:italic}.hl-vue-directive{color:#41B883;font-weight:600}',
    '</style></head><body>',
    '<div class="vue-header"><span>Vue</span> • Template Output</div>',
    '<div class="rendered">', escHtml(renderedTemplate.replace(/^[\s\S]*?<template>/, '').replace(/<\/template>[\s\S]*$/, '').trim() || renderedTemplate), '</div>',
    '<div class="code-panel">',
    '<div class="code-panel-header">Source Template</div>',
    '<div class="code-panel-body">', hl, '</div>',
    '</div>',
    '</body></html>'
  ].join('');
}

// ==================== LIVE PREVIEW ====================
// Helper: assign onload before setting src to avoid race condition
function onPreviewLoad(previewEl) {
  previewEl.onload = function () {
    try {
      let h = previewEl.contentDocument.body.scrollHeight;
      if (h > 60) previewEl.style.height = Math.min(h + 24, 400) + 'px';
    } catch (e) { }
  };
}

// Renders user's editable code inside the paired <iframe> below each code block.
// Called on load (for static preview) and on every keystroke (debounced 350ms).
// Shared runtime for lesson JS previews: a readable console (Map/Set/Error/objects),
// console.error/warn/table/time/assert, unhandled promise rejections, and an in-memory
// localStorage/sessionStorage (the sandboxed frame has no real storage and would throw).
// getBox is JS source for a function that returns the element logs go into.
function gcPreviewRuntime(getBox) {
  return '(function(){' +
    'function mem(){var d={};return{getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[String(k)]=String(v)},removeItem:function(k){delete d[String(k)]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}' +
    '["localStorage","sessionStorage"].forEach(function(n){try{window[n].getItem("x")}catch(e){try{Object.defineProperty(window,n,{value:mem(),configurable:true})}catch(e2){}}});' +
    'var box=' + getBox + ';' +
    'function fmt(a,depth){depth=depth||0;if(typeof a==="string")return depth?JSON.stringify(a):a;if(a===undefined)return"undefined";if(a===null)return"null";if(typeof a==="function")return"ƒ "+(a.name||"anonymous")+"()";if(typeof a==="symbol"||typeof a==="bigint")return String(a)+(typeof a==="bigint"?"n":"");if(typeof a!=="object")return String(a);if(depth>3)return"…";' +
    'if(a instanceof Error)return a.name+": "+a.message;if(a instanceof Date)return isNaN(a)?"Invalid Date":a.toString();if(a instanceof RegExp)return String(a);' +
    'if(a instanceof Map)return"Map("+a.size+") {"+Array.from(a).map(function(e){return fmt(e[0],depth+1)+" => "+fmt(e[1],depth+1)}).join(", ")+"}";' +
    'if(a instanceof Set)return"Set("+a.size+") {"+Array.from(a).map(function(v){return fmt(v,depth+1)}).join(", ")+"}";' +
    'if(typeof Element!=="undefined"&&a instanceof Element)return"<"+a.tagName.toLowerCase()+(a.id?"#"+a.id:"")+">";' +
    'if(Array.isArray(a))return"["+a.map(function(v){return fmt(v,depth+1)}).join(", ")+"]";' +
    'if(typeof a.then==="function")return"Promise {…}";' +
    'try{var ks=Object.keys(a);var nm=a.constructor&&a.constructor!==Object&&a.constructor.name?a.constructor.name+" ":"";return nm+"{ "+ks.map(function(k){return k+": "+fmt(a[k],depth+1)}).join(", ")+(ks.length?" }":"}")}catch(e){return String(a)}}' +
    'function put(cls,args){var b=box();if(!b)return;var d=document.createElement("div");d.className=cls;if(cls!=="log")d.style.color=cls==="err"?"#f38ba8":"#f9e2af";d.textContent=(cls==="log"?"> ":cls==="warn"?"⚠ ":"✖ ")+Array.prototype.map.call(args,function(a){return fmt(a)}).join(" ");b.appendChild(d);b.scrollTop=b.scrollHeight}' +
    'console.log=console.info=console.debug=function(){put("log",arguments)};console.warn=function(){put("warn",arguments)};console.error=function(){put("err",arguments)};' +
    'console.table=function(t){put("log",[t])};console.dir=function(o){put("log",[o])};var tm={};console.time=function(l){tm[l||"default"]=performance.now()};console.timeEnd=function(l){l=l||"default";put("log",[l+": "+(performance.now()-(tm[l]||performance.now())).toFixed(2)+" ms"])};' +
    'var cn={};console.count=function(l){l=l||"default";cn[l]=(cn[l]||0)+1;put("log",[l+": "+cn[l]])};console.assert=function(c){if(!c)put("err",["Assertion failed:"].concat(Array.prototype.slice.call(arguments,1)))};console.group=console.groupEnd=function(){};' +
    'window.onerror=function(msg,src,line){put("err",["Error"+(line?" (line "+line+")":"")+": "+String(msg).replace(/^Uncaught /,"")]);return true};' +
    'window.addEventListener("unhandledrejection",function(e){var r=e.reason;put("err",["Uncaught (in promise) "+(r&&r.message?(r.name||"Error")+": "+r.message:fmt(r))]);e.preventDefault()});' +
    '})();';
}

/** Blocks that run only when the learner presses ▶ Run. The others show their result at once. */
function runsOnClick(lang) {
  return lang === 'python' || lang === 'java' || !!RUNNERS[lang] || (lang === 'sql' && VIEW.lessonId === 'sql') ||
    ((lang === 'javascript' || lang === 'js') && VIEW.lessonId === 'node');
}

window.updateTutorialPreview = function (id, lang, opts) {
  opts = opts || {};
  let codeEl = document.getElementById(id);
  let previewEl = document.getElementById('preview_' + id);
  if (!codeEl || !previewEl) return; // elements might not exist yet — bail safely

  let code = codeEl.innerText; // innerText respects line breaks correctly

  if (VIEW.lessonId === 'node' && (lang === 'js' || lang === 'javascript')) {
    // The Node lesson runs in a small Node and Express made for this page (js/engine/nodekit.js).
    previewEl.style.height = opts.run ? '76px' : '64px';
    previewEl.srcdoc = opts.run ? nodePreviewDoc(code)
      : pyVizPlaceholderDoc(opts.edited ? '✏️ Code changed. Press <b>▶ Run</b> to run it again.' : '<b>▶ Run</b> to start this in Node.');
    return;
  }

  // ── HTML previews: write the user's code wrapped in a full document ──
  if (lang === 'html') {
    code = guardHtml(code);
    let tableStyles = '';
    if (code.indexOf('<table') !== -1) {
      tableStyles = 'table{border-collapse:collapse;margin:8px 0}td,th{border:1px solid #aaa;padding:6px 10px;text-align:left}th{background:#f0f0f0;font-weight:600}caption{caption-side:bottom;font-size:12px;color:#666;padding:4px}';
    }
    // White page with readable defaults; the frame reports its height so it fits its content.
    let baseCss = 'html{background:#fff}body{margin:12px 16px;font-family:system-ui,sans-serif;color:#1a1a1a;line-height:1.5}img{max-width:100%;height:auto}label{display:block;margin:10px 0 3px}label:has(input[type=radio]),label:has(input[type=checkbox]){display:inline-block;margin-right:14px}input,select,textarea,button{font:inherit}fieldset{margin:10px 0;border:1px solid #ccc;border-radius:8px}';
    let fitJs = '<script>(function(){var s=0;function f(){var h=document.documentElement.scrollHeight;if(Math.abs(h-s)>2){s=h;parent.postMessage({gcVizHeight:h},"*")}}addEventListener("load",f);setTimeout(f,60);setTimeout(f,400);try{new ResizeObserver(f).observe(document.body)}catch(e){}})()<\/script>';
    let htmlDoc = code.indexOf('<html') !== -1 ? code : '<!DOCTYPE html><html><head><meta charset="utf-8"><base href="' + location.href.replace(/[^/]*$/, '') + '"><style>' + baseCss + tableStyles + '</style></head><body>' + code + fitJs + '</body></html>';
    if (/<script/i.test(code)) {
      // Pages with JavaScript get the same console + storage runtime; logs show in a box under the page.
      let logBox = '(function(){var el;return function(){if(el)return el;if(!document.body)return null;el=document.createElement("div");el.id="gc-console";el.style.cssText="margin-top:14px;background:#1e1e2e;color:#cdd6f4;font:13px/1.5 monospace;padding:8px 10px;border-radius:8px;white-space:pre-wrap;max-height:200px;overflow:auto";document.body.appendChild(el);return el}})()';
      let rt = '<script>' + gcPreviewRuntime(logBox) + '<\/script>';
      htmlDoc = htmlDoc.indexOf('<head>') !== -1 ? htmlDoc.replace('<head>', '<head>' + rt) : rt + htmlDoc;
    }
    previewEl.classList.add('is-page');
    previewEl.srcdoc = htmlDoc;

    // ── CSS previews: generate a full HTML doc with auto-matched elements ──
  } else if (lang === 'css') {
    let cssDoc = buildCSSPreviewDoc(code);
    onPreviewLoad(previewEl);
    previewEl.srcdoc = cssDoc;

    // ── JS/TS/JSX previews: wrap code in a controlled HTML shell ──
  } else if (lang === 'js' || lang === 'javascript' || lang === 'ts' || lang === 'typescript' || lang === 'jsx') {
    // Why blob URL and not doc.write()?
    // doc.write() breaks when the code contains backtick template literals,
    // nested quotes, or </script> sequences. Blob is always safe.
    if (lang === 'jsx') {
      // React: compile the JSX, render <App /> into #root, console output under it.
      let rseq = previewEl.__tsSeq = (previewEl.__tsSeq || 0) + 1;
      if (!previewEl.srcdoc) previewEl.srcdoc = '<p style="font:13px system-ui;color:#888;padding:10px">Starting React…</p>';
      import('../engine/reactrun.js').then(function (rr) {
        return rr.prepareReact(code).then(function (prep) {
          if (previewEl.__tsSeq !== rseq) return;
          let box = '(function(){var el;return function(){if(el)return el;if(!document.body)return null;el=document.createElement("div");el.id="gc-console";el.style.cssText="margin-top:14px;background:#1e1e2e;color:#cdd6f4;font:13px/1.5 monospace;padding:8px 10px;border-radius:8px;white-space:pre-wrap;max-height:200px;overflow:auto";document.body.appendChild(el);return el}})()';
          let fit = '<script>(function(){var s=0;function f(){var h=document.documentElement.scrollHeight;if(Math.abs(h-s)>2){s=h;parent.postMessage({gcVizHeight:h},"*")}}addEventListener("load",f);setTimeout(f,80);setTimeout(f,500);try{new ResizeObserver(f).observe(document.body)}catch(e){}})()<\/script>';
          let head = '<meta charset="utf-8"><style>html{background:#fff}body{margin:12px 16px;font:15px/1.5 system-ui,sans-serif;color:#1a1a1a}button{font:inherit;margin:4px 6px 4px 0;padding:4px 12px;cursor:pointer}input,select,textarea{font:inherit;padding:4px 6px}li{margin:2px 0}</style>' +
            '<script>' + gcPreviewRuntime(box) + '<\/script>' + rr.reactHead();
          let body = prep.errors.length
            ? '<pre style="color:#b42318;background:#fff0f0;padding:8px 10px;border-radius:6px;white-space:pre-wrap;font:12px/1.6 monospace">✖ JSX syntax error, line ' + prep.errors[0].line + ': ' + escHtml(prep.errors[0].message.split('\n')[0]) + '</pre>'
            : '<div id="root"></div><script>' + prep.js.replace(/<\/(script)/gi, '<\\/$1') + '\n<\/script>';
          previewEl.classList.add('is-page');
          previewEl.srcdoc = '<!DOCTYPE html><html><head>' + head + '</head><body>' + body + fit + '</body></html>';
        });
      }).catch(function (e) {
        if (previewEl.__tsSeq === rseq) previewEl.srcdoc = '<p style="color:#b42318;font:13px monospace;padding:10px">✖ ' + escHtml(e.message) + '</p>';
      });
      return;
    }
    let isTsOrJsx = lang === 'ts' || lang === 'typescript' || lang === 'jsx';
    let tsBanner = '';
    if (lang === 'ts' || lang === 'typescript') {
      // Real TypeScript: the compiler checks the block (strict), then its JavaScript runs.
      if (!opts._ts) {
        let seq = previewEl.__tsSeq = (previewEl.__tsSeq || 0) + 1;
        import('../engine/tsclient.js').then(function (m) { return m.tsCheck(code); }).then(function (res) {
          if (previewEl.__tsSeq === seq) window.updateTutorialPreview(id, lang, Object.assign({}, opts, { _ts: res }));
        }).catch(function (e) {
          if (previewEl.__tsSeq === seq) window.updateTutorialPreview(id, lang, Object.assign({}, opts, { _ts: { js: '', errors: [], failed: e.message } }));
        });
        if (!previewEl.srcdoc) previewEl.srcdoc = '<p style="font:13px system-ui;color:#888;padding:10px">Checking types…</p>';
        return;
      }
      let tsErrs = opts._ts.errors || [];
      tsBanner = opts._ts.failed
        ? '<div class="ts-banner bad">TypeScript checker could not load: ' + escHtml(opts._ts.failed) + '</div>'
        : tsErrs.length
          ? '<div class="ts-banner bad"><b>✖ TypeScript: ' + tsErrs.length + ' type error' + (tsErrs.length > 1 ? 's' : '') + '</b>' + tsErrs.slice(0, 6).map(function (e) { return '<div>Line ' + e.line + ': ' + escHtml(e.message.split('\n')[0]) + ' <small>TS' + e.code + '</small></div>'; }).join('') + '<div class="ts-note">The JavaScript still runs below, like tsc without noEmitOnError.</div></div>'
          : '<div class="ts-banner ok">✓ TypeScript: no type errors (strict)</div>';
      code = opts._ts.js || '';
      isTsOrJsx = false;
    }
    // Code that never touches the page only needs the console, not the demo buttons.
    let consoleOnly = !/document|window|demo-|alert\(|prompt\(/.test(code);
    let topAwait = usesTopLevelAwait(code);
    let jsDoc = [
      '<!DOCTYPE html><html><head>',
      '<style>',
      '.section-label{display:flex;align-items:center;gap:6px;padding:5px 12px;background:#f0f0f0;border-bottom:1px solid #ddd;font-size:10px;text-transform:uppercase;letter-spacing:0.05em;color:#666;font-family:system-ui,sans-serif;flex-shrink:0}',
      '.section-label .dot{width:6px;height:6px;border-radius:50%;display:inline-block}',
      'body { margin:0; padding:0; font-family: system-ui, sans-serif; background:#fff; color:#222; display:flex; flex-direction:column; height:100vh; overflow:hidden; }',
      '#ui-layer { padding: 15px; flex: 1; overflow-y: auto; }',
      '#ui-layer h3 { margin-top: 0; color: #222; font-size: 15px; }',
      '#ui-layer p { color: #555; font-size: 13px; }',
      '#ui-layer button { padding: 8px 16px; cursor: pointer; background: #007ACC; color: #fff; border: none; border-radius: 5px; margin-right: 6px; font-weight: 600; font-size: 13px; transition: background .15s; }',
      '#ui-layer button:hover { background: #005A9E; }',
      '#ui-layer input { padding: 8px 10px; border: 1px solid #bbb; border-radius: 4px; margin-right: 6px; font-size: 13px; }',
      '#ui-layer .box { padding: 12px; background: #f5f5f5; border: 1px solid #ddd; margin-top: 10px; border-radius: 5px; transition: all 0.3s; }',
      '#divider-handle { height: 6px; cursor: row-resize; background: #e0e0e0; border-top: 1px solid #ccc; border-bottom: 1px solid #ccc; flex-shrink: 0; position: relative; }',
      '#divider-handle:hover, #divider-handle.dragging { background: #007ACC; }',
      '#divider-handle::after { content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); width: 30px; height: 2px; background: #999; border-radius: 2px; }',
      '#divider-handle:hover::after { background: #fff; }',
      '#console-layer { height: 80px; min-height: 60px; background:#1e1e2e; color:#cdd6f4; font-family: monospace; font-size: 13px; overflow-y: auto; padding: 10px; flex-shrink: 0; }',
      '.warn-banner { padding: 6px 10px; background: #fff3cd; color: #856404; font-size: 11px; border-bottom: 1px solid #ffc107; font-family: monospace; }',
      '.err { color:#f38ba8; margin: 2px 0; }',
      '.ts-banner{padding:7px 12px;font:12px/1.55 ui-monospace,monospace;flex-shrink:0;max-height:45%;overflow:auto}.ts-banner.ok{background:#effaf3;color:#1d6b3d;border-bottom:1px solid #bfe6cc}.ts-banner.bad{background:#fff0f0;color:#8a1c1c;border-bottom:1px solid #f3c0c0}.ts-banner b{font-family:system-ui}.ts-banner small{color:#999}.ts-note{color:#777;font-family:system-ui;font-size:11px;margin-top:2px}',
      (consoleOnly ? '#ui-layer,#divider-handle,.ui-label{display:none} #console-layer{flex:1;height:auto;font-size:14px}' : ''),
      '.log { color:#a6e3a1; border-bottom: 1px solid rgba(255,255,255,0.05); padding: 3px 0; }',
      '</style></head><body>',
      tsBanner + (isTsOrJsx ? '<div class="warn-banner">🧪 Running as JavaScript in the browser — type annotations/JSX are stripped at runtime</div>' : '') +
      '<div class="section-label ui-label"><span class="dot" style="background:#007ACC"></span> UI Output</div>' +
      '<div id="ui-layer">',
      '  <h3 id="demo-title">Interactive ' + (isTsOrJsx ? (lang === 'jsx' ? 'JSX' : 'TypeScript') : 'JS') + ' Area</h3>',
      '  <p id="demo-text">Edit the code and see results live below.</p>',
      '  <input type="text" id="demo-input" placeholder="Type something..." />',
      '  <button id="demo-btn">Click Me!</button>',
      '  <div id="demo-box" class="box">A demo box element (id="demo-box")</div>',
      '</div>',
      '<div id="divider-handle"></div>',
      '<div class="section-label" style="background:#1e1e2e;border-bottom-color:#333;color:#8a93a3"><span class="dot" style="background:#f38ba8"></span> Console</div>' +
      '<div id="console-layer"></div>',
      '<script>',
      // Draggable divider between UI and console (uses pointer capture so it
      // works even when the pointer leaves the sandboxed iframe).
      '(function(){var d=document.getElementById("divider-handle"),c=document.getElementById("console-layer"),dr=!1;d.addEventListener("pointerdown",function(e){dr=!0;d.setPointerCapture(e.pointerId);d.classList.add("dragging");e.preventDefault()});d.addEventListener("pointermove",function(e){if(!dr)return;var h=window.innerHeight-e.clientY-d.offsetHeight;h<60?h=60:h>window.innerHeight*.7&&(h=window.innerHeight*.7);c.style.height=h+"px"});d.addEventListener("pointerup",function(){dr=!1;d.classList.remove("dragging")})})();',
      // Intercept console.log so output appears in the iframe div
      'var __out = document.getElementById("console-layer");',
      gcPreviewRuntime('function(){return document.getElementById("console-layer")}'),
      // Wrap user code in try/catch so compile errors show nicely
      topAwait ? '(async function () { try {' : 'try {',
      guardLoops(code),
      '} catch(e) {',
      '  let d = document.createElement("div");',
      '  d.className = "err";',
      '  d.textContent = "✖ Error: " + e.message;',
      '  __out.appendChild(d);',
      '  __out.scrollTop = __out.scrollHeight;',
      topAwait ? '} })()' : '}',
      '<\/script></body></html>'
    ].join('\n');

    // Set a large enough height for the split layout (UI + divider + console)
    previewEl.style.height = (consoleOnly ? 200 : 400) + (tsBanner ? (tsBanner.indexOf('ts-banner bad') !== -1 ? 40 + 20 * Math.min(6, (opts._ts.errors || []).length) : 30) : 0) + 'px';
    onPreviewLoad(previewEl);
    previewEl.srcdoc = jsDoc;

    // ── SQL previews: show colored query + mock result table ──
  } else if (lang === 'sql' && VIEW.lessonId === 'sql') {
    // The SQL lesson runs on a real database, a fresh copy of the practice shop for every run.
    if (!opts.run) {
      const note = opts.edited ? '✏️ Code changed. Press <b>▶ Run</b> to run it again.' : '<b>▶ Run</b> to ask the real practice database.';
      previewEl.style.height = '64px';
      previewEl.srcdoc = pyVizPlaceholderDoc(note);
      return;
    }
    const turn = previewEl.__sqlTurn = (previewEl.__sqlTurn || 0) + 1;
    previewEl.style.height = '76px';
    previewEl.srcdoc = pyVizLoadingDoc({ lang });
    runSqlPreview(code).then(function (result) {
      if (previewEl.__sqlTurn === turn) previewEl.srcdoc = sqlResultDoc(result);
    });
  } else if (lang === 'sql') {
    let sqlResult = buildSQLPreview(code);
    previewEl.srcdoc = sqlResult;

    // ── Vue previews: render Vue-like template with reactivity ──
  } else if (lang === 'vue') {
    let vueDoc = buildVuePreview(code);
    onPreviewLoad(previewEl);
    previewEl.srcdoc = vueDoc;

    // ── Python and Java: real runs, step by step ──
  } else if (lang === 'python' || lang === 'java') {
    const isJava = lang === 'java';
    // Real Python (Pyodide) or Java (WebAssembly) with a step-by-step visualiser. Runs only when the learner
    // presses Run: loading Python for every block on the page would be far too heavy.
    let phMsg = opts.edited ? '✏️ Code changed. Press <b>▶ Run</b> to run it again.' : null;
    if (!opts.run) {
      if (previewEl.tagName !== 'IFRAME') {
        previewEl.innerHTML = phMsg || '<b>▶ Run</b> to run this code as real ' + (isJava ? 'Java' : 'Python') + ' and watch it step by step.';
        return;
      }
      previewEl.style.height = '64px';
      previewEl.srcdoc = pyVizPlaceholderDoc(phMsg);
      return;
    }
    if (previewEl.tagName !== 'IFRAME') {
      let frame = document.createElement('iframe');
      frame.id = previewEl.id;
      frame.className = 'code-preview-iframe';
      frame.title = 'Result of this example';
      frame.setAttribute('sandbox', 'allow-scripts');
      previewEl.replaceWith(frame);
      previewEl = frame;
    }
    // Comment pills like "# input: Dhileep" give values to input() calls.
    let block = codeEl.closest('.live-code-block');
    let inputs = [];
    if (block) block.querySelectorAll('.code-comment-pill').forEach(function (p) {
      let m = p.textContent.match(/^input:\s*(.*)$/i);
      if (m) inputs.push(m[1]);
    });
    let runIt = function () {
      previewEl.style.height = '76px';
      previewEl.srcdoc = pyVizLoadingDoc({ lang });
      (isJava ? runJava(code, inputs.map(function (x) { return x + '\n'; }).join('')) : tracePython(code, inputs, 15000, setupFor(codeEl))).then(function (result) {
        if (!isJava) suggestPythonSetup(codeEl, result.error);
        let nLines = code.replace(/\n$/, '').split('\n').length;
        previewEl.style.height = Math.min(720, 300 + Math.min(nLines, 16) * 20) + 'px';
        previewEl.srcdoc = pyVizDoc(code, result, { lang });
      });
    };
    previewEl.gcRetry = runIt;
    runIt();

    // ── PHP, Go, C#, Ruby, Kotlin, Swift: the real language (js/engine/runners.js), a fresh start for each run ──
  } else if (RUNNERS[lang]) {
    if (!opts.run) {
      previewEl.style.height = '64px';
      previewEl.srcdoc = pyVizPlaceholderDoc(opts.edited ? '✏️ Code changed. Press <b>▶ Run</b> to run it again.' : '<b>▶ Run</b> to run this as real ' + RUNNERS[lang].name + '.');
      return;
    }
    const inputs = [...(codeEl.closest('.live-code-block')?.querySelectorAll('.code-comment-pill') || [])].map(p => p.textContent.replace(/^input:\s*/i, '') + '\n').join('');
    const turn = previewEl.__runTurn = (previewEl.__runTurn || 0) + 1;
    previewEl.style.height = '76px';
    previewEl.srcdoc = pyVizLoadingDoc({ runner: RUNNERS[lang] });
    RUNNERS[lang].run(code, inputs).then(function (result) {
      if (previewEl.__runTurn === turn) previewEl.srcdoc = RUNNERS[lang].doc(result);
    });
  }

  // onload already assigned before src set for each branch above
};

// ==================== DEBOUNCE ====================
// Delays calling updateTutorialPreview until the user stops typing for 350ms.
// Without debounce, every keystroke triggers an iframe reload — janky and slow.
function debounce(fn, delay) {
  let timer;
  return function () {
    let args = arguments;
    clearTimeout(timer); // cancel previous pending call
    timer = setTimeout(function () { fn.apply(null, args); }, delay);
  };
}
// Global reference so the inline oninput= attribute can call it
window.debouncedPreview = debounce(function (id, lang) {
  window.updateTutorialPreview(id, lang);
}, 350);

// ==================== XP SYSTEM ====================
// XP is ONLY awarded for correct quiz answers, and once per question.
function awardXP(lessonId, quizItem) {
  const amount = solveQuiz(STATE, lessonId, quizItem);
  if (!amount) return;
  saveProgress(STATE);

  // Update the HUD counter in the sticky top bar
  let counter = document.querySelector('#lessonXpHud .xp-counter');
  if (counter) {
    counter.textContent = lessonPoints(STATE, lessonId) + ' XP';
    counter.classList.add('xp-pop');          // CSS animation defined in style.css
    setTimeout(function () { counter.classList.remove('xp-pop'); }, 500);
  }

  // Show a flying toast notification from the bottom-right
  let toast = document.createElement('div');
  toast.className = 'xp-toast';
  toast.innerHTML = '<span class="xp-toast-icon">⚡</span> +' + amount + ' XP — Quiz Answer';
  document.body.appendChild(toast);
  setTimeout(function () { toast.classList.add('show'); }, 10);   // trigger CSS transition
  setTimeout(function () {
    toast.classList.remove('show');
    setTimeout(function () { toast.remove(); }, 300); // remove after fade-out
  }, 2200);
}

// ==================== CONFETTI ====================
// Fires confetti particles from inside a given element (used on correct quiz answers).
function fireConfetti(el) {
  let colors = ['#5FA8FF', '#35D999', '#F5A623', '#FF6B6B', '#A78BFA'];
  for (var i = 0; i < 16; i++) {
    (function (idx) {
      let p = document.createElement('div');
      p.className = 'confetti-particle';
      p.style.cssText = [
        'left:' + Math.round(Math.random() * 100) + '%',
        'background:' + colors[idx % colors.length],
        'width:' + (6 + Math.floor(Math.random() * 8)) + 'px',
        'height:' + (6 + Math.floor(Math.random() * 8)) + 'px',
        'animation-delay:' + (Math.random() * 0.3).toFixed(2) + 's',
        'animation-duration:' + (0.8 + Math.random() * 0.5).toFixed(2) + 's'
      ].join(';');
      el.appendChild(p);
      setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 1500);
    })(i);
  }
}

// ==================== PROGRESS RING ====================
// Renders an SVG circular progress ring showing % of labs done.
function makeProgressRing(pct) {
  let r = 22;
  let circ = 2 * Math.PI * r; // full circumference
  // stroke-dashoffset trick: start full (all gap), reduce as progress increases
  let offset = circ - (pct / 100) * circ;
  return [
    '<svg width="56" height="56" viewBox="0 0 56 56">',
    '<circle cx="28" cy="28" r="' + r + '" stroke="var(--border)" stroke-width="4" fill="none"/>',
    '<circle cx="28" cy="28" r="' + r + '" stroke="var(--accent)" stroke-width="4" fill="none"',
    ' stroke-dasharray="' + circ.toFixed(1) + '"',
    ' stroke-dashoffset="' + offset.toFixed(1) + '"',
    ' stroke-linecap="round" transform="rotate(-90 28 28)"',
    ' style="transition:stroke-dashoffset 0.6s ease"/>',
    '<text x="28" y="33" text-anchor="middle" fill="var(--text)"',
    ' font-size="10" font-family="var(--mono)">' + pct + '%</text>',
    '</svg>'
  ].join('');
}


/** Question text of a quiz: ```fences become code boxes, `ticks` become inline code. */
function quizQuestion(q) {
  return String(q).split(/```(?:\w+)?\n([\s\S]*?)\n?```/).map(function (part, i) {
    if (i % 2) return '<pre class="quiz-code"><code>' + escHtml(part) + '</code></pre>';
    if (!part.trim()) return '';
    return '<p class="quiz-question">' + escHtml(part.trim()).replace(/`([^`]+)`/g, '<code>$1</code>') + '</p>';
  }).join('');
}

// ==================== INLINE QUIZ RENDER ====================
// Renders a single MCQ quiz card. Correct = confetti + XP. Wrong = explanation.
function renderInlineQuiz(lessonId, quizItem, quizIdx) {
  let quizEl = document.createElement('div');
  quizEl.className = 'inline-quiz';
  quizEl.id = 'quiz_' + lessonId + '_' + quizIdx;
  quizEl.dataset.answered = 'false'; // prevents double-answering

  // Build option buttons (A, B, C, D) from the options array
  let optionsHtml = optionOrder({ id: quizKey(lessonId, quizItem), options: quizItem.options }).map(function (idx, place) {
    return '<button class="quiz-opt" data-idx="' + idx + '">' +
      '<span class="quiz-opt-key">' + String.fromCharCode(65 + place) + '</span>' +
      escHtml(quizItem.options[idx]) + '</button>';
  }).join('');

  quizEl.innerHTML =
    '<div class="quiz-header"><span class="quiz-badge">🧠 Knowledge Check</span>' + (quizSolved(STATE, lessonId, quizItem) ? '<span class="quiz-before">✓ You had this right before</span>' : '') + '</div>' +
    quizQuestion(quizItem.q) +
    '<div class="quiz-options">' + optionsHtml + '</div>' +
    '<div class="quiz-feedback" style="display:none"></div>';

  // Attach click handlers after the element is in DOM (setTimeout 0 = next tick)
  setTimeout(function () {
    quizEl.querySelectorAll('.quiz-opt').forEach(function (btn) {
      btn.onclick = function () {
        if (quizEl.dataset.answered === 'true') return; // already answered — ignore
        quizEl.dataset.answered = 'true';

        let chosen = parseInt(btn.dataset.idx);
        let correct = (chosen === quizItem.answer);

        // Lock all buttons and highlight correct / wrong
        quizEl.querySelectorAll('.quiz-opt').forEach(function (b) {
          b.disabled = true;
          let idx = parseInt(b.dataset.idx);
          if (idx === quizItem.answer) b.classList.add('quiz-correct');
          else if (idx === chosen && !correct) b.classList.add('quiz-wrong');
        });

        let fb = quizEl.querySelector('.quiz-feedback');
        fb.style.display = 'block';
        if (correct) {
          fb.className = 'quiz-feedback quiz-feedback-pass';
          fb.innerHTML = '🎉 <strong>Correct!</strong> ' + escHtml(quizItem.explanation);
          fireConfetti(quizEl); // celebrate with confetti burst
          awardXP(lessonId, quizItem);
        } else {
          fb.className = 'quiz-feedback quiz-feedback-fail';
          fb.innerHTML = '💡 <strong>Not quite.</strong> ' + escHtml(quizItem.explanation);
          var retryQuizBtn = document.createElement('button');
          retryQuizBtn.className = 'btn';
          retryQuizBtn.textContent = '↻ Try Again';
          retryQuizBtn.style.marginTop = '10px';
          retryQuizBtn.onclick = function () {
            quizEl.dataset.answered = 'false';
            quizEl.querySelectorAll('.quiz-opt').forEach(function (b) {
              b.disabled = false;
              b.classList.remove('quiz-correct', 'quiz-wrong');
            });
            fb.style.display = 'none';
            fb.innerHTML = '';
          };
          fb.appendChild(retryQuizBtn);
        }
      };
    });
  }, 0);

  return quizEl;
}

// ==================== COPY CODE BUTTON ====================
// Called from inline onclick="copyCode(this)" on each code block's copy button
window.copyCode = function (btn) {
  let block = btn.closest('.live-code-block');
  let code = block && block.querySelector('code');
  if (!code) return;
  try {
    navigator.clipboard.writeText(code.innerText).then(function () {
      btn.textContent = '✅';
      setTimeout(function () { btn.textContent = '📋'; }, 1500);
    });
  } catch (e) { }
};

// ==================== RESET CODE BUTTON ====================
window.resetCode = function (id, lang) {
  let codeEl = document.getElementById(id);
  if (!codeEl) return;
  let original = codeEl.dataset.original;
  if (!original) return;
  codeEl.innerHTML = original;
  window.updateTutorialPreview(id, lang);
};

// ==================== SYNTAX HIGHLIGHTER ====================
// Applies color spans to escaped HTML strings — purely cosmetic, no parsing.
// Runs once per code block on render; does NOT re-run on user keystrokes.
function syntaxHighlight(code, lang) {
  let e = escHtml(code); // always escape first to avoid HTML injection
  let l = (lang || '').toLowerCase();

  if (l === 'java') return highlightJava(String(code), escHtml);
  if (l === 'python') return highlightPython(String(code), escHtml);
  if (l === 'php') return highlightPhp(String(code), escHtml);
  if (l === 'go') return highlightGo(String(code), escHtml);
  if (l === 'csharp') return highlightCsharp(String(code), escHtml);
  if (l === 'ruby') return highlightRuby(String(code), escHtml);
  if (l === 'kotlin') return highlightKotlin(String(code), escHtml);
  if (l === 'swift') return highlightSwift(String(code), escHtml);
  if (l === 'rust') return highlightRust(String(code), escHtml);
  if (l === 'html') {
    // Tag names (colored red/pink like in VS Code)
    e = e.replace(/(&lt;\/?)([\w-]+)/g, '$1\x01hl-tag\x02$2\x03');
    // Attribute names (blue)
    e = e.replace(/([\w-]+)(=&quot;)/g, '\x01hl-attr\x02$1\x03$2');
    // HTML comments
    e = e.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '\x01hl-comment\x02$1\x03');
  } else if (l === 'css') {
    // CSS comments
    e = e.replace(/(\/\*[\s\S]*?\*\/)/g, '\x01hl-comment\x02$1\x03');
    // Property names (blue) — word before a colon
    e = e.replace(/\b([\w-]+)(\s*:)/g, '\x01hl-attr\x02$1\x03$2');
  } else if (l === 'js' || l === 'javascript' || l === 'ts' || l === 'typescript' || l === 'jsx') {
    // Line comments (must run BEFORE keyword highlighting to avoid double-coloring)
    e = e.replace(/(\/\/.*)/g, '\x01hl-comment\x02$1\x03');
    // Reserved keywords (includes TS-specific: type, interface, enum, as, readonly)
    e = e.replace(/\b(const|let|var|function|return|if|else|for|while|class|import|export|from|new|async|await|try|catch|typeof|null|undefined|true|false|this|type|interface|enum|readonly|implements|extends|abstract|private|protected|public)\b/g,
      '\x01hl-keyword\x02$1\x03');
    // JSX tag highlighting (for jsx blocks)
    if (l === 'jsx') {
      e = e.replace(/(&lt;)([A-Z]\w*)/g, '$1\x01hl-tag\x02$2\x03');
      e = e.replace(/(&lt;)([a-z][\w-]*)/g, '$1\x01hl-tag\x02$2\x03');
    }
    // Type annotations (: type) for ts blocks
    if (l === 'ts' || l === 'typescript') {
      e = e.replace(/(:\s*)(\w+)/g, '$1\x01hl-type\x02$2\x03');
    }
    // String literals (double or single quoted — backtick not supported yet)
    e = e.replace(/(&quot;[^&\n]*?&quot;|&#39;[^&\n]*?&#39;)/g,
      '\x01hl-string\x02$1\x03');
  } else if (l === 'sql') {
    // SQL comments: -- line or /* block */
    e = e.replace(/(--.*)/g, '\x01hl-comment\x02$1\x03');
    e = e.replace(/(\/\*[\s\S]*?\*\/)/g, '\x01hl-comment\x02$1\x03');
    // Strings: 'text'
    e = e.replace(/(&#39;[^&\n]*?&#39;)/g, '\x01hl-sql-string\x02$1\x03');
    // DELETE/DROP/TRUNCATE — destructive operations in red
    e = e.replace(/\b(DELETE|DROP|TRUNCATE|ALTER|REMOVE)\b/gi,
      '\x01hl-sql-delete\x02$1\x03');
    // JOIN keywords — green
    e = e.replace(/\b(JOIN|LEFT|RIGHT|INNER|OUTER|CROSS|ON|NATURAL)\b/gi,
      '\x01hl-sql-join\x02$1\x03');
    // Functions — purple
    e = e.replace(/\b(COUNT|SUM|AVG|MAX|MIN|COALESCE|IFNULL|NOW|DATE|LENGTH|UPPER|LOWER|TRIM|ROUND|ABS|GROUP_CONCAT|CONCAT|SUBSTR|REPLACE|CAST|DATEDIFF|EXTRACT)\b/gi,
      '\x01hl-sql-func\x02$1\x03');
    // Operators — orange
    e = e.replace(/\b(AND|OR|NOT|IN|BETWEEN|LIKE|IS|NULL|EXISTS|HAVING|UNION|ALL|ANY|SOME|ASC|DESC|CASE|WHEN|THEN|ELSE|END)\b/gi,
      '\x01hl-sql-ops\x02$1\x03');
    // SELECT keywords — blue (must run after more specific groups so it doesn't override them)
    e = e.replace(/\b(SELECT|FROM|WHERE|ORDER BY|GROUP BY|LIMIT|OFFSET|AS|DISTINCT|INSERT INTO|INTO|VALUES|UPDATE|SET|CREATE TABLE|PRIMARY KEY|FOREIGN KEY|REFERENCES|INDEX|TABLE|WITH|RECURSIVE|EXPLAIN|DESCRIBE|SHOW|USE)\b/gi,
      '\x01hl-sql-select\x02$1\x03');
    // Table names: capture words that follow FROM, JOIN, UPDATE, INTO, TABLE
    e = e.replace(/\b(FROM|JOIN|UPDATE|INTO|TABLE|REFERENCES)\s+([A-Z_]\w*)/gi,
      '$1 \x01hl-sql-table\x02$2\x03');
    // Numbers
    e = e.replace(/\b(\d+(?:\.\d+)?)\b/g,
      '\x01hl-sql-number\x02$1\x03');
  } else if (l === 'vue') {
    // HTML comments
    e = e.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '\x01hl-comment\x02$1\x03');
    // Vue directives: v-if, v-for, v-model, v-show, v-bind:, v-on:, :bind, @event
    e = e.replace(/\b(v-[a-z]+|:[a-z]+|@[a-z]+)\b/g,
      '\x01hl-vue-directive\x02$1\x03');
    // Tag names (same as HTML)
    e = e.replace(/(&lt;\/?)([\w-]+)/g, '$1\x01hl-tag\x02$2\x03');
    // Attribute names
    e = e.replace(/([\w-]+)(=&quot;)/g, '\x01hl-attr\x02$1\x03$2');
    // String literals
    e = e.replace(/(&quot;[^&\n]*?&quot;|&#39;[^&\n]*?&#39;)/g,
      '\x01hl-string\x02$1\x03');
  }

  e = e.replace(/\x01([a-zA-Z0-9_-]+)\x02/g, '<span class="$1">');
  e = e.replace(/\x03/g, '</span>');
  return e;
}

// ==================== INLINE MARKDOWN PARSER ====================
// Handles bold, italic, inline code, and links within a single text line.
// Called for every paragraph, list item, table cell, and heading text.
function parseInline(text) {
  let r = '', i = 0;
  while (i < text.length) {
    // Bold: **text** — detect → Challenge: / → Animlab: links
    if (text.substr(i, 2) === '**') {
      let e = text.indexOf('**', i + 2);
      if (e !== -1) {
        let inner = text.slice(i + 2, e);
        if (inner.indexOf('→ Challenge:') === 0) {
          let title = inner.slice('→ Challenge:'.length).trim();
          r += '<a class="challenge-link" data-title="' + escHtml(title) + '" href="#">' + escHtml('→ Challenge: ' + title) + '</a>';
        } else if (inner.indexOf('→ Animlab:') === 0) {
          let title = inner.slice('→ Animlab:'.length).trim();
          r += '<a class="challenge-link animlab-link" data-title="' + escHtml(title) + '" data-is-animlab="1" href="#">' + escHtml('→ Animlab: ' + title) + '</a>';
        } else {
          r += '<strong>' + parseInline(inner) + '</strong>';
        }
        i = e + 2; continue;
      }
    }
    // Italic: *text*
    if (text[i] === '*') {
      let e2 = text.indexOf('*', i + 1);
      if (e2 !== -1) { r += '<em>' + parseInline(text.slice(i + 1, e2)) + '</em>'; i = e2 + 1; continue; }
    }
    // Inline code: `code`
    if (text[i] === '`') {
      let e3 = text.indexOf('`', i + 1);
      if (e3 !== -1) { r += '<code class="inline-code">' + escHtml(text.slice(i + 1, e3)) + '</code>'; i = e3 + 1; continue; }
    }
    // Link: [text](url), or [text](#lab/lesson/chapter/lab) to another lesson (see bindLabLinks)
    if (text[i] === '[') {
      let cb = text.indexOf(']', i + 1);
      if (cb !== -1 && text[cb + 1] === '(') {
        let cp = text.indexOf(')', cb + 2);
        if (cp !== -1) {
          const url = text.slice(cb + 2, cp);
          r += '<a href="' + escHtml(url) + '"' + (url.startsWith('#') ? '' : ' target="_blank" rel="noopener"') + '>' +
            parseInline(text.slice(i + 1, cb)) + '</a>';
          i = cp + 1; continue;
        }
      }
    }
    r += escHtml(text[i]); // all other characters — escape and pass through
    i++;
  }
  return r;
}

/** What a lesson calls its parts: 'Chapter', or 'Day' for the 10-day project. */
function unitOf(lessonId) {
  return LESSONS.find(l => l.id === lessonId)?.unit || 'Chapter';
}

/** The number a chapter gives itself, such as 4B. Its position is only a fallback, because 4B and 4C shift the count. */
export function chapterLabel(title, position) {
  return (/^Chapter (\d+[A-Z]?)\b/.exec(title) || [])[1] || String(position);
}

/** Links such as #lab/python-core/10/10.3 open that lab. Without the last part they open the chapter. */
function bindLabLinks(root) {
  root.querySelectorAll('a[href^="#lab/"]').forEach(function (a) {
    a.onclick = function (e) {
      e.preventDefault();
      const [, lesson, chapter, lab] = a.getAttribute('href').split('/');
      Object.assign(VIEW, { lessonId: lesson, chapterIdx: null, trackId: null, challengeId: null, labLink: chapter + '/' + (lab || '') });
      renderApp();
    };
  });
}

// ==================== CHAPTER SPLITTER ====================
// Splits the full markdown text into an array of chapter objects.
// Each chapter = everything from one "## " heading to the next.
//
// BUG THAT WAS HERE: md.split(/\n(?=## )/) gives rawChapters[0] as the
// INTRO/PREAMBLE section (title, blockquote, ---) which has NO ## heading.
// That got chapterNum=1, shifting every real chapter by +1, so quizzes
// with `after:1` landed on the intro page instead of after Chapter 1.
//
// FIX: Detect chunks without a ## heading and treat them as preamble.
// Prepend the preamble to the first real chapter so context isn't lost.
export function parseChapters(md, lessonId) {
  let rawChapters = md.split(/\n(?=## )/);
  let chapters = [];
  let quizzes = LESSON_QUIZZES[lessonId] || [];
  let preamble = ''; // intro text before the first ## heading (e.g. title, blockquote)

  rawChapters.forEach(function (chunk) {
    let hasChapterHeading = /^## /m.test(chunk);

    if (!hasChapterHeading) {
      // This chunk is the preamble — save it to prepend to the first real chapter
      // We save rather than discard because it may contain useful intro context
      preamble = chunk;
      return; // skip — don't create a chapter for this
    }

    // For the very first real chapter, prepend any preamble content
    let fullChunk = (chapters.length === 0 && preamble) ? (preamble + '\n' + chunk) : chunk;
    let chapterNum = chapters.length + 1; // 1-based number that matches `after` in LESSON_QUIZZES

    let titleMatch = chunk.match(/^## (.+)/m);
    let title = titleMatch ? titleMatch[1].trim() : 'Chapter ' + chapterNum;

    // Parse this chapter's markdown into HTML
    let html = parseMarkdownBlock(fullChunk, lessonId, chapterNum);

    // Find quizzes whose `after` matches THIS chapter's number exactly
    let chQuizzes = quizzes.filter(function (q) { return q.after === chapterNum; });

    chapters.push({
      index: chapters.length,   // 0-based — used for array indexing
      num: chapterNum,        // 1-based — shown to user and matched with LESSON_QUIZZES.after
      title: title,
      slug: 'ch-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40),
      html: html,              // rendered HTML string
      quizzes: chQuizzes,         // quiz objects for this chapter's knowledge check
      hasAnimlab: /### (Animlab|Synthesis Project)/i.test(fullChunk)
    });
  });

  return chapters;
}

// ==================== BLOCK MARKDOWN PARSER ====================
// Parses a chunk of markdown (one chapter's worth) into an HTML string.
// Handles: headings, paragraphs, code blocks, blockquotes, lists, tables, HRs.
/** Code with `await` outside of a function is wrong in a plain script, but fine inside an async function. */
export function usesTopLevelAwait(code) {
  if (!/\bawait\b/.test(code)) return false;
  const parses = make => { try { make(code); return true; } catch { return false; } };
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  return !parses(Function) && parses(AsyncFunction);
}

/** A ```demo fence: a small page with its own buttons and script, in a frame that fits its content. */
function lessonDemo(code) {
  const page = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>html{overflow:hidden}body{margin:0}*{box-sizing:border-box}' +
    'body>div{max-width:none!important}table{display:block;overflow-x:auto}</style></head><body>' + code +
    '<script>(function(){function fit(){var h=document.body.offsetHeight;if(h&&innerWidth)parent.postMessage({gcVizHeight:h},"*")}' +
    'new ResizeObserver(fit).observe(document.body);addEventListener("load",fit);addEventListener("resize",fit)})()</script></body></html>';
  const title = /<(button|select|input)\b/.test(code) ? '👆 Try it: use the controls and watch the data change.' : '👀 See it as a picture.';
  return '<div class="lesson-demo"><p>' + title + '</p>' +
    '<iframe title="Interactive demo" sandbox="allow-scripts" srcdoc="' + escHtml(page).replace(/"/g, '&quot;') + '"></iframe></div>';
}

function parseMarkdownBlock(md, lessonId, chapterNum) {
  let lines = md.split('\n');
  let out = []; // array of HTML strings, joined at the end
  let i = 0;

  // State flags for multi-line constructs
  let inCode = false; let codeBuf = ''; let codeLang = '';
  let inList = false; let inOL = false;
  let inBQ = false;
  let inTable = false; let tableRows = [];
  let paraBuf = ''; // accumulates consecutive text lines into one <p>
  let inRawHtml = false;

  // ── Flush helpers — close the current open block before starting a new one ──
  function flush() { if (paraBuf.trim()) { out.push('<p>' + parseInline(paraBuf.trim()) + '</p>'); paraBuf = ''; } }
  function closeList() { if (inList) { out.push('</ul>'); inList = false; } if (inOL) { out.push('</ol>'); inOL = false; } }
  function closeBQ() { if (inBQ) { out.push('</blockquote>'); inBQ = false; } }
  function closeTable() {
    if (!inTable || !tableRows.length) return;
    let t = '<div class="reader-table-wrap"><table class="reader-table">';
    tableRows.forEach(function (row, ri) {
      // `\|` is a real bar inside a cell, not a cell border
      let cells = row.replace(/\\\|/g, '\u0000').split('|').map(function (c) { return c.trim().replace(/\u0000/g, '|'); }).filter(Boolean);
      if (ri === 0) {
        // First row = header row → <thead>
        t += '<thead><tr>' + cells.map(function (c) { return '<th>' + parseInline(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
      } else if (ri === 1 && /^[-:\s|]+$/.test(row)) {
        // Separator row (like |---|---| ) → skip, already opened tbody above
      } else {
        t += '<tr>' + cells.map(function (c) { return '<td>' + parseInline(c) + '</td>'; }).join('') + '</tr>';
      }
    });
    t += '</tbody></table></div>';
    out.push(t); inTable = false; tableRows = [];
  }

  while (i < lines.length) {
    let raw = lines[i];

    if (raw.trim() === '<!-- RAW_HTML_START -->') { flush(); closeList(); closeBQ(); closeTable(); inRawHtml = true; i++; continue; }
    if (raw.trim() === '<!-- RAW_HTML_END -->') { inRawHtml = false; i++; continue; }
    if (inRawHtml) { out.push(raw); i++; continue; }

    // ── Code fence (``` ... ```) ─────────────────────────────
    if (/^```/.test(raw)) {
      if (inCode) {
        // Closing fence — emit the accumulated code block
        let id = 'code_' + Math.random().toString(36).substr(2, 8);
        let lc = codeLang.toLowerCase();
        // ```playground <kind>``` → an interactive CSS playground (js/render/playground.js)
        if (lc.indexOf('playground') === 0) {
          out.push('<div class="css-pg" data-kind="' + escHtml((lc.split(/\s+/)[1] || codeBuf).trim()) + '"></div>');
          codeBuf = ''; codeLang = ''; inCode = false;
          i++; continue;
        }
        // ```demo = a small ready-made page with buttons: only the page is shown, not its code
        if (lc === 'demo') {
          out.push(lessonDemo(codeBuf));
          codeBuf = ''; codeLang = ''; inCode = false;
          i++; continue;
        }
        // ```python local = code that needs a real server or a library the browser can't run
        // (FastAPI, Django, Redis…): shown highlighted and copyable, with a "run it on your PC" note.
        if (/^(?:python|java|js|ts|php|go|csharp|ruby|kotlin|swift|rust|html|vue)[ -]local$/.test(lc)) {
          const localLang = { js: 'javascript', ts: 'typescript' }[lc.slice(0, 2)] || lc.split(/[ -]/)[0];
          let lcode = codeBuf.replace(/\n$/, '');
          out.push('<div class="live-code-block is-local">' +
            '<div class="code-block-header"><span class="code-lang-pill">' + localLang + '</span>' +
            '<span class="code-local-badge" title="This needs a real server or library, so it does not run in the browser">💻 Run on your PC</span>' +
            '<button class="code-copy-btn" data-target="' + id + '" data-lang="' + localLang + '" title="Copy code">📋</button></div>' +
            '<div class="code-block-body"><pre><code id="' + id + '" class="lang-pylocal" contenteditable="false" spellcheck="false">' +
            syntaxHighlight(lcode, localLang) + '</code></pre></div>' +
            '<div class="code-local-note">' + (localLang !== 'python' ? 'Read it here. This is a piece of a bigger program or it needs extra packages, so it runs on your computer and not on this page.' : 'Read it here. This example needs a real server or package (see the imports), so copy it and run it on your computer with <code>pip install</code> + <code>python</code>.') + '</div>' +
            '</div>');
          codeBuf = ''; codeLang = ''; inCode = false;
          i++; continue;
        }
        let hasPreview = ['html', 'css', 'js', 'javascript', 'ts', 'typescript', 'jsx',
          'sql', 'vue', 'python', 'java'].indexOf(lc) !== -1 || !!RUNNERS[lc];

        // For Python and Java: "# input: value" or "// input: value" lines become pill badges in the header (they are the keyboard input).
        // Other comments stay in the code, where the learner can read them.
        let commentPills = '';
        if (lc === 'python' || lc === 'java' || RUNNERS[lc]) {
          let lines = codeBuf.split(/\r?\n/);
          let codeLines = [];
          let pills = [];
          lines.forEach(function (line) {
            let cm = line.match(/^[ \t]*(?:#|\/\/)\s*(input:.*)$/i);
            if (cm) {
              pills.push(escHtml(cm[1].trim()));
            } else {
              codeLines.push(line);
            }
          });
          if (pills.length) {
            commentPills = '<span class="code-comment-pills">' + pills.map(function (p) {
              return '<span class="code-comment-pill">' + p + '</span>';
            }).join('') + '</span>';
          }
          codeBuf = codeLines.join('\n');
        }

        let highlighted = syntaxHighlight(codeBuf.replace(/\n$/, ''), lc);
        let escapedCode = escHtml(codeBuf.replace(/\n$/, ''));
        // Build the code block widget: header bar + editor + optional live preview
        let blk = '<div class="live-code-block">' +
          '<div class="code-block-header">' +
          '<span class="code-lang-pill">' + escHtml(codeLang || 'code') + '</span>' +
          (hasPreview ? '<span class="code-live-badge">⚡ Editable</span>' : '') +
          commentPills +
          '<button class="code-copy-btn" data-target="' + id + '" data-lang="' + escHtml(lc) + '" title="Copy code">📋</button>' +
          (hasPreview ? '<button class="code-reset-btn" data-target="' + id + '" data-lang="' + escHtml(lc) + '" title="Reset code">↶ Reset</button>' : '') +
          '</div>' +
          '<div class="code-block-body">' +
          '<pre><code id="' + id + '"' +
          (codeLang ? ' class="lang-' + escHtml(codeLang) + '"' : '') +
          // contenteditable only when we have a live preview — static blocks are read-only
          ' contenteditable="' + (hasPreview ? 'true' : 'false') + '" spellcheck="false"' +
          ' data-original="' + escapedCode.replace(/"/g, '&quot;') + '"' +
          '>' + highlighted + '</code></pre>' +
          '</div>';

        if (hasPreview) {
          // Preview pane: shown below the code, white background for contrast
          blk += '<div class="code-preview-pane">' +
            '<div class="code-preview-label">' +
            '<span>Live Preview</span>' +
            // Run/Refresh button re-runs updateTutorialPreview with latest code content
            '<button class="preview-reset-btn"' +
            ' data-target="' + id + '" data-lang="' + escHtml(lc) + '"' +
            '>' + (runsOnClick(lc) ? '▶ Run' : '↺ Refresh') + '</button>' +
            '</div>' +
            // sandbox attr restricts what the preview iframe can do (no top-level nav etc.)
            // Python and Java get a light placeholder; the iframe is only made on the first ▶ Run.
            (lc === 'python' || lc === 'java'
              ? '<div id="preview_' + id + '" class="code-preview-iframe py-ph"></div>'
              : '<iframe id="preview_' + id + '" class="code-preview-iframe" title="Result of this example"' +
                ' sandbox="allow-scripts"></iframe>') +
            '</div>';
        }

        blk += '</div>'; // close .live-code-block
        out.push(blk);
        codeBuf = ''; codeLang = ''; inCode = false;
      } else {
        // Opening fence — flush pending content and start accumulating code
        flush(); closeList(); closeBQ(); closeTable();
        inCode = true;
        codeLang = raw.slice(3).trim(); // e.g. "```html" → codeLang = "html"
      }
      i++; continue;
    }

    // When inside a code block, accumulate raw lines verbatim (no parsing)
    if (inCode) { codeBuf += raw + '\n'; i++; continue; }

    // ── A small simulation, e.g. [java-sim:memory] (js/render/javaModels.js)
    const model = /^\[java-sim:([a-z]+)\]$/.exec(raw.trim());
    if (model) {
      flush(); closeList(); closeBQ(); closeTable();
      out.push('<section class="java-model" data-java-model="' + model[1] + '"></section>');
      i++; continue;
    }

    // ── Table row (line starting with |) ─────────────────────
    if (/^\|/.test(raw)) {
      if (!inTable) { flush(); closeList(); closeBQ(); inTable = true; tableRows = []; }
      tableRows.push(raw); i++; continue;
    } else if (inTable) {
      closeTable(); // table ends when we hit a non-pipe line
    }

    // ── Fold-out box: <details>, <summary>Title</summary>, </details>, each on its own line ──
    let fold = raw.trim().match(/^(?:<(\/?)details>|<summary>(.*)<\/summary>)$/);
    if (fold) {
      flush(); closeList(); closeBQ();
      out.push(fold[2] !== undefined ? '<summary>' + parseInline(fold[2]) + '</summary>'
        : fold[1] ? '</details>' : '<details class="lesson-fold">');
      i++; continue;
    }

    // ── Horizontal rule (---, ***, ===) ──────────────────────
    if (/^[-*=]{3,}$/.test(raw.trim())) {
      flush(); closeList(); closeBQ();
      out.push('<hr class="reader-divider">'); i++; continue;
    }

    // ── Headings (# ## ###) ───────────────────────────────────
    let hm = raw.match(/^(#{1,4})\s+(.+)/);
    if (hm) {
      flush(); closeList(); closeBQ();
      let lvl = hm[1].length;
      let text = hm[2].trim();
      if (lvl === 1) {
        // H1 = lesson title (shown in hero, not repeated inside chapter)
        out.push('<h1 class="lesson-main-title">' + parseInline(text) + '</h1>');
      } else if (lvl === 2) {
        // H2 = chapter heading — shown as styled chapter header card
        out.push(
          '<div class="chapter-header-card">' +
          '<span class="chapter-number">' + unitOf(lessonId) + ' ' + chapterLabel(text, chapterNum) + '</span>' +
          '<h2 class="chapter-title">' + parseInline(text) + '</h2>' +
          '</div>'
        );
      } else if (lvl === 4) {
        // H4 = a sub-heading inside a lab; "Go deeper ..." starts the folded deep-dive box
        out.push('<h4 class="' + (/^\W*(Go deeper|Hint)\b/i.test(text) ? 'deep-heading' : 'sub-heading') + '">' + parseInline(text) + '</h4>');
      } else {
        // H3 = section sub-heading within chapter
        out.push('<h3 class="section-heading">' + parseInline(text) + '</h3>');
      }
      i++; continue;
    }

    // ── Blockquote (> text) ───────────────────────────────────
    let bqm = raw.match(/^>\s?(.*)/);
    if (bqm) {
      flush(); closeList();
      // Story-style callouts: a quote whose first line is [!story], [!analogy], [!ivlothaan], [!mistake], [!tip], [!try], [!deeper] or [!need]
      let cm = !inBQ && bqm[1].match(/^\[!(story|analogy|ivlothaan|mistake|tip|try|deeper|need)\]\s*(.*)$/i);
      if (cm) {
        let kind = cm[1].toLowerCase();
        let label = CALLOUT_LABELS[kind];
        out.push('<blockquote class="reader-callout callout-' + kind + '"><div class="callout-head">' + label + (cm[2] ? ': ' + parseInline(cm[2]) : '') + '</div>');
        inBQ = true; i++; continue;
      }
      if (!inBQ) { out.push('<blockquote class="reader-callout">'); inBQ = true; }
      let bli = bqm[1].match(/^[-*]\s+(.+)/);
      if (bli) { out.push('<p class="callout-li">• ' + parseInline(bli[1]) + '</p>'); i++; continue; }
      out.push('<p>' + parseInline(bqm[1]) + '</p>'); i++; continue;
    }

    // ── Unordered list (- item or * item) ────────────────────
    let ulm = raw.match(/^[-*]\s+(.+)/);
    if (ulm) {
      flush();
      if (inOL) { out.push('</ol>'); inOL = false; } // switch from OL if needed
      if (!inList) { out.push('<ul class="reader-list">'); inList = true; }
      out.push('<li>' + parseInline(ulm[1].trim()) + '</li>'); i++; continue;
    }

    // ── Ordered list (1. item) ────────────────────────────────
    let olm = raw.match(/^\d+\.\s+(.+)/);
    if (olm) {
      flush();
      if (inList) { out.push('</ul>'); inList = false; } // switch from UL if needed
      if (!inOL) { out.push('<ol class="reader-list reader-list-ol">'); inOL = true; }
      out.push('<li>' + parseInline(olm[1].trim()) + '</li>'); i++; continue;
    }

    // ── Blank line = paragraph break ─────────────────────────
    if (/^\s*$/.test(raw)) {
      flush(); closeList(); closeBQ(); i++; continue;
    }

    // ── Regular text line = accumulate into paragraph buffer ─
    closeList(); closeBQ();
    paraBuf += (paraBuf ? ' ' : '') + raw; // join with space (handles line-wrapped paragraphs)
    i++;
  }

  // ── Flush any open blocks at end of chunk ─────────────────
  flush(); closeList(); closeBQ(); closeTable();
  // Note: code blocks left open at EOF produce no output (malformed markdown)

  return out.join('\n');
}

const CALLOUT_LABELS = {
  story: '📖 Story',
  analogy: '🧠 Think of it like this',
  ivlothaan: '✅ Ivlothaan! That\'s all it is',
  mistake: '⚠️ Common mistake',
  tip: '💡 Tip',
  try: '🧪 Try it yourself',
  deeper: '🔬 What really happens',
  need: '🧰 Before you start'
};

// ==================== INITIALIZE LIVE PREVIEWS IN A CONTAINER ====================
// Finds all contenteditable code elements and fires their initial preview render.
// Also binds input/click handlers programmatically (avoids CSP blocking inline handlers).
// Called after chapter HTML is injected into the DOM.
function initPreviewsIn(container) {
  mountPythonSetup(container);
  // Lessons with Python start loading the engine in the background, so the first ▶ Run is quick.
  if (container.querySelector('code.lang-python')) {
    (window.requestIdleCallback || function (f) { return setTimeout(f, 1500); })(function () { warmPython(); }, { timeout: 4000 });
  }
  Object.entries(RUNNERS).forEach(function ([lang, runner]) {
    if (container.querySelector('code.lang-' + lang)) (window.requestIdleCallback || function (f) { return setTimeout(f, 1500); })(function () { runner.warm(); }, { timeout: 4000 });
  });
  if (container.querySelector('code.lang-java')) (window.requestIdleCallback || function (f) { return setTimeout(f, 1500); })(function () { warmJava(); }, { timeout: 4000 });
  setTimeout(function () {
    // Bind input handler for contenteditable code blocks
    container.querySelectorAll('code[contenteditable="true"]').forEach(function (codeEl) {
      let id = codeEl.id;
      if (!id) return;
      let langMatch = (codeEl.className || '').match(/lang-(\w+)/);
      let lang = langMatch ? langMatch[1] : '';
      assistEditor(codeEl, lang, codeEl.closest('.live-code-block')?.querySelector('.code-block-header'));
      window.updateTutorialPreview(id, lang); // render initial preview from code block content
      codeEl.addEventListener('input', function () {
        // Python and Java run only on ▶ Run; just mark the old result as out of date.
        if (runsOnClick(lang)) {
          window.updateTutorialPreview(id, lang, { edited: true });
          return;
        }
        window.debouncedPreview(id, lang);
      });
    });

    // Bind copy button clicks
    container.querySelectorAll('.code-copy-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        let block = btn.closest('.live-code-block');
        let code = block && block.querySelector('code');
        if (!code) return;
        try {
          navigator.clipboard.writeText(code.innerText).then(function () {
            btn.textContent = '✅';
            setTimeout(function () { btn.textContent = '📋'; }, 1500);
          });
        } catch (e) { }
      });
    });

    // Bind reset button clicks
    container.querySelectorAll('.code-reset-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        let target = btn.dataset.target;
        let lang = btn.dataset.lang;
        let codeEl = document.getElementById(target);
        if (!codeEl) return;
        let original = codeEl.dataset.original;
        if (!original) return;
        codeEl.innerHTML = syntaxHighlight(original, lang);
        codeEl.dispatchEvent(new Event('editorreset'));
        window.updateTutorialPreview(target, lang);
      });
    });

    // Bind refresh button clicks
    container.querySelectorAll('.preview-reset-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        let target = btn.dataset.target;
        let lang = btn.dataset.lang;
        window.updateTutorialPreview(target, lang, { run: true });
      });
    });
  }, 200); // 200ms delay lets iframe element fully mount in DOM before we reference it
}

// ==================== ACTIVE TOC HIGHLIGHT ====================
// Updates the ToC sidebar as the user scrolls through chapters.
function initToCHighlight(chapters, tocEl) {
  if (!tocEl) return;
  // Use IntersectionObserver to detect which chapter is currently in view
  let obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      let link = tocEl.querySelector('a[data-slug="' + entry.target.dataset.slug + '"]');
      if (link && entry.isIntersecting) {
        tocEl.querySelectorAll('a').forEach(function (a) { a.classList.remove('toc-active'); });
        link.classList.add('toc-active');
      }
    });
  }, { threshold: 0.3, rootMargin: '-60px 0px -40% 0px' });

  chapters.forEach(function (ch) {
    let el = document.getElementById(ch.slug);
    if (el) obs.observe(el);
  });
}

// ==================== PARTICLES ====================
// Spawns floating particle elements inside the hero section for visual depth.
function spawnParticles(containerId) {
  let container = document.getElementById(containerId);
  if (!container) return;
  for (var i = 0; i < 18; i++) {
    let p = document.createElement('div');
    p.className = 'hero-particle';
    p.style.cssText = [
      'left:' + Math.round(Math.random() * 100) + '%',
      'top:' + Math.round(Math.random() * 100) + '%',
      'width:' + (4 + Math.floor(Math.random() * 8)) + 'px',
      'height:' + (4 + Math.floor(Math.random() * 8)) + 'px',
      'opacity:' + (0.15 + Math.random() * 0.4).toFixed(2),
      'animation-delay:' + (Math.random() * 3).toFixed(1) + 's',
      'animation-duration:' + (3 + Math.random() * 4).toFixed(1) + 's'
    ].join(';');
    container.appendChild(p);
  }
}

// ==================== CHAPTER PAGE RENDERER ====================
// Renders ONE chapter's content + quiz + navigation into `contentArea`.
// Called by goToChapter() — completely replaces previous chapter's DOM.
// `labs`: the chapter's lab records; `progress`: see buildLabStepper in labsteps.js.
function renderChapterPage(chapter, chapters, lesson, nextLesson, goToChapter, labs, progress) {
  let wrap = document.createElement('div');
  if (!chapter) {
    wrap.className = 'chapter-page';
    wrap.innerHTML = '<div class="empty-state">Error: This lesson contains no parseable chapters. Check the markdown formatting.</div>';
    return wrap;
  }
  wrap.className = 'chapter-page' + (chapter.hasAnimlab ? ' has-animlab' : '');
  wrap.id = chapter.slug; // used by ToC scroll tracking

  // ── Chapter info + progress bar ─────────────────────────
  // Always-visible row: "Chapter X of Y", labs done, Demo button, Contents toggle.
  // Below it, the progress bar. Both are filled in by drawLessonProgress.
  let infoBar = document.createElement('div');
  infoBar.className = 'cpb-info';
  infoBar.innerHTML =
    '<span class="cpb-label">' + unitOf(lesson.id) + ' ' + chapter.num + ' of ' + chapters.length + '</span>' +
    '<span class="cpb-pct"></span>';
  // Python and Java lessons: the demo is a real program from the chapter, played step by step.
  // Chapters without one get no button (the old decorative animations taught nothing).
  let isPyLesson = !!(lesson && lesson.id && (lesson.id.startsWith('python') || lesson.id === 'java'));
  let pyDemo = isPyLesson ? pyDemoFor(lesson.id, chapter.title) : null;
  // HTML lessons: a small page that builds itself line by line next to its live preview.
  let isHtmlLesson = !!(lesson && (lesson.id === 'html' || lesson.id === 'css' || lesson.id === 'jscore'));
  let htmlDemo = isHtmlLesson ? htmlDemoFor(lesson.id, chapter.title) : null;
  let newDemo = isPyLesson || isHtmlLesson;
  let openDemo = function () {
    if (isPyLesson) showPythonDemo(pyDemo);
    else if (isHtmlLesson) showHtmlDemo(htmlDemo);
    else showWatchModal(lesson, chapter);
  };
  let demoTitle = pyDemo ? pyDemo.title : htmlDemo ? htmlDemo.title : '';
  let demoBtn = document.createElement('button');
  demoBtn.className = 'cpb-demo-btn';
  demoBtn.textContent = (isPyLesson || (htmlDemo && htmlDemo.js)) ? '🎬 Watch it run' : isHtmlLesson ? '🎬 Watch it build' : '🎬 Demo';
  demoBtn.title = newDemo ? 'Watch a small example from this chapter, step by step' : 'Re-open animated demo';
  demoBtn.onclick = openDemo;
  if (!newDemo || pyDemo || htmlDemo) infoBar.appendChild(demoBtn);
  let tocBtn = document.createElement('button');
  tocBtn.className = 'cpb-toc-btn';
  tocBtn.dataset.toc = '';
  tocBtn.textContent = '📖 Contents';
  tocBtn.addEventListener('click', function () {
    const open = document.querySelector('.lesson-body').classList.toggle('toc-open');
    if (open) document.getElementById('lessonTocWrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  infoBar.appendChild(tocBtn);
  let animLabBtn = document.createElement('button');
  animLabBtn.className = 'cpb-toc-btn';
  animLabBtn.textContent = '🧠 AnimLab';
  animLabBtn.title = 'Step-through visual concept metaphors';
  animLabBtn.onclick = function () { openMetaphorList(); };
  // AnimLab holds JavaScript metaphors and CSS Lab holds CSS animations: show each only where it fits.
  if (!newDemo) infoBar.appendChild(animLabBtn);
  let cssLabBtn = document.createElement('button');
  cssLabBtn.className = 'cpb-toc-btn';
  cssLabBtn.textContent = '🎨 CSS Lab';
  cssLabBtn.title = 'CSS animation sandbox';
  cssLabBtn.onclick = function () { showAnimationLab(lesson, chapter); };
  if (!newDemo) infoBar.appendChild(cssLabBtn);
  wrap.appendChild(infoBar);

  let progBar = document.createElement('div');
  progBar.className = 'chapter-progress-bar';
  let fill = document.createElement('div');
  fill.className = 'cpb-fill';
  progBar.appendChild(fill);
  wrap.appendChild(progBar);

  const note = readyNote(lesson.id);
  if (note) wrap.appendChild(note);

  // ── Chapter content (HTML parsed from markdown) ──────────
  let contentDiv = document.createElement('div');
  contentDiv.className = 'chapter-content-inner';
  if (lesson.id === 'python-summarizer') {
    // The lesson summary page is built from js/data/lessonSummary.js, not from the markdown.
    contentDiv.appendChild(loadingNote());
    const place = contentDiv;
    import('./lessonSummary.js').then(m => place.replaceChildren(m.renderLessonSummary()), () => { place.textContent = 'The summary could not load. Check your internet and open it again.'; });
  } else {
    contentDiv.innerHTML = chapter.html;
  }
  // Highlight animlab / synthesis project sections
  if (chapter.hasAnimlab) {
    contentDiv.querySelectorAll('.section-heading').forEach(function (h3) {
      var txt = h3.textContent || '';
      if (txt.indexOf('Animlab') !== -1 || txt.indexOf('Synthesis Project') !== -1) {
        h3.classList.add('animlab-heading');
      }
    });
  }
  // Challenge links become exercise cards: the question in one line, click to open it below, in the same lab.
  let drawLabs = function () {};
  function drawCard(a, c) {
    const passed = isChallengePassed(STATE, c.id);
    a.classList.toggle('ex-card-done', passed);
    a.innerHTML = exerciseCardHtml(c, 'Exercise', passed);
  }
  function openCard(a, id, again) {
    openInLesson(a, id, { lessonId: lesson.id, again, refresh: function () {
      contentDiv.querySelectorAll('.ex-inline[data-ex]').forEach(function (card) { drawCard(card, findLessonChallenge(getAllChallenges(), card.getAttribute('data-title'), lesson.id)); });
      drawLabs();
      progress.changed();
    } });
  }
  if (lesson) {
    contentDiv.querySelectorAll('.challenge-link:not(.animlab-link)').forEach(function (a) {
      var c = findLessonChallenge(getAllChallenges(), a.getAttribute('data-title') || '', lesson.id);
      if (!c) return;
      a.classList.add('ex-card', 'ex-inline');
      a.dataset.ex = c.id;
      drawCard(a, c);
      var versions = versionsOf(trackChallenges(lesson.id), c);
      // A link without a language stands for every version of the task.
      if (versions.length > 1 && a.getAttribute('data-title') !== c.title) a.after(languageRow(versions, null, function (id) { openCard(a, id); }, function () { }));
    });
  }
  // Bind challenge link clicks — navigate to matching challenge
  contentDiv.querySelectorAll('.challenge-link').forEach(function (a) {
    a.onclick = function (e) {
      e.preventDefault();
      var title = a.getAttribute('data-title') || '';
      var isAnimlab = a.getAttribute('data-is-animlab') === '1';
      // Find the matching challenge by title
      var challengeId = null;
      var lessonTrack = lesson ? lesson.id : null;
      // Search getAllChallenges from loader for a match
      if (lessonTrack) {
        var all = (typeof getAllChallenges !== 'undefined' ? getAllChallenges : function () { return []; })();
        var match = findLessonChallenge(all, title, lessonTrack);
        if (match) challengeId = match.id;
      }
      if (challengeId && match && opensInLesson(match)) {
        openCard(a, challengeId);
      } else if (challengeId) {
        VIEW.trackId = lessonTrack;
        VIEW.challengeId = challengeId;
        VIEW.lessonId = null;
        renderApp();
      } else {
        showToast('🔍 Challenge "' + escHtml(title) + '" not found — check challenges tab');
      }
    };
  });
  // Every lesson: one lab at a time instead of one long page.
  mountPlaygrounds(contentDiv);
  bindLabLinks(contentDiv);
  foldDeeper(contentDiv);
  drawLabs = buildLabStepper(contentDiv, chapter, labs, progress);
  // The app was drawn again while an exercise was open: open it again.
  if (VIEW.openExercise) {
    const card = contentDiv.querySelector('.lab-panel:not([hidden]) .ex-inline[data-ex="' + VIEW.openExercise + '"]');
    if (card) openCard(card, VIEW.openExercise, true); else VIEW.openExercise = null;
  }
  mountRecall(contentDiv, lesson.id);
  mountGlossary(contentDiv, lesson.id, chapter);
  wrap.appendChild(contentDiv);

  // ── Key Takeaways section from markdown convention ────────
  var takeawayMatch = chapter.html.match(/<blockquote>\s*<p>\s*\*\*Key [Pp]oints?\*\*[\s\S]*?<\/blockquote>/);
  if (!takeawayMatch) {
    var lines = chapter.html.split('\n');
    var takeawayLines = [];
    var inTakeaway = false;
    for (var ti = 0; ti < lines.length; ti++) {
      var tl = lines[ti].trim();
      if (tl.indexOf('**Key') !== -1 && tl.indexOf('**') !== tl.lastIndexOf('**')) {
        inTakeaway = true;
      }
      if (inTakeaway) {
        takeawayLines.push(lines[ti]);
        if (tl === '' && takeawayLines.length > 2) break;
      }
    }
    if (takeawayLines.length > 1) {
      var takeawayHtml = takeawayLines.join('\n');
      takeawayMatch = { 0: takeawayHtml };
    }
  }
  if (takeawayMatch) {
    var takeawaysDiv = document.createElement('div');
    takeawaysDiv.className = 'chapter-takeaways';
    takeawaysDiv.innerHTML = '<div class="takeaways-title">📌 Key Takeaways</div>' +
      takeawayMatch[0].replace(/^<blockquote>/i, '').replace(/<\/blockquote>$/i, '');
    contentDiv.appendChild(takeawaysDiv);
  }

  // ── Watch button (animated sandbox for each chapter) ──────
  let watchWrap = document.createElement('div');
  watchWrap.style.cssText = 'margin:20px 0;text-align:center';
  let watchBtn = document.createElement('button');
  watchBtn.className = 'btn outline btn-icon';
  watchBtn.innerHTML = demoTitle ? ((isPyLesson || (htmlDemo && htmlDemo.js)) ? '🎬 Watch it run: ' : '🎬 Watch it build: ') + escHtml(demoTitle) : '🎬 Watch Chapter ' + chapterLabel(chapter.title, chapter.num) + ' — Animated Demo';
  watchBtn.style.cssText = 'padding:10px 24px;font-size:14px';
  watchBtn.onclick = openDemo;
  watchWrap.appendChild(watchBtn);
  if (!newDemo || pyDemo || htmlDemo) wrap.appendChild(watchWrap);

  // ── Chapter-specific AnimLab metaphors ────────────────────
  let metaIds = getChapterMetaphors(lesson.id, chapter.num);
  if (metaIds.length > 0) {
    let metaWrap = document.createElement('div');
    metaWrap.style.cssText = 'margin:12px 0;text-align:center;display:flex;gap:8px;justify-content:center;flex-wrap:wrap';
    metaIds.forEach(function (mid) {
      let btn = document.createElement('button');
      btn.className = 'btn outline btn-icon';
      let m = METAPHORS.find(function (x) { return x.id === mid; });
      let metaLabel = (m ? m.icon + ' ' + m.name : '🧠 ' + mid);
      btn.innerHTML = metaLabel;
      btn.style.cssText = 'padding:8px 18px;font-size:13px';
      btn.onclick = function () { openMetaphor(mid); };
      metaWrap.appendChild(btn);
    });
    wrap.appendChild(metaWrap);
  }

  // ── Chapter quizzes ──────────────────────────────────────
  // Inject MCQ quizzes that belong to this chapter
  if (chapter.quizzes && chapter.quizzes.length > 0) {
    let quizSection = document.createElement('div');
    quizSection.className = 'chapter-quiz-section';
    quizSection.innerHTML = '<div class="quiz-section-label">📝 Chapter ' + chapterLabel(chapter.title, chapter.num) + ' Quiz</div>';
    chapter.quizzes.forEach(function (q, qi) {
      // Unique index = chapter index * 10 + local quiz index (avoids id collisions)
      let globalIdx = chapter.index * 10 + qi;
      quizSection.appendChild(renderInlineQuiz(lesson.id, q, globalIdx));
    });
    wrap.appendChild(quizSection);
  }

  // ── Chapter navigation buttons ───────────────────────────
  let navRow = document.createElement('div');
  navRow.className = 'chapter-nav-row';

  // "Previous Chapter" button (hidden on first chapter)
  if (chapter.index > 0) {
    let prevBtn = document.createElement('button');
    prevBtn.className = 'btn outline chapter-nav-btn';
    prevBtn.innerHTML = '← ' + unitOf(lesson.id) + ' ' + (chapter.num - 1);
    prevBtn.onclick = function () { goToChapter(chapter.index - 1); }; // go back one
    navRow.appendChild(prevBtn);
  }

  let isLastChapter = (chapter.index === chapters.length - 1);

  if (!isLastChapter) {
    // "Next Chapter →" button navigates forward in the chapter list
    let nextChBtn = document.createElement('button');
    nextChBtn.className = 'btn primary chapter-nav-btn';
    nextChBtn.innerHTML = 'Next ' + unitOf(lesson.id) + ' → ';
    nextChBtn.onclick = function () { goToChapter(chapter.index + 1); }; // advance one chapter
    navRow.appendChild(nextChBtn);
  } else {
    // Last chapter — show lesson completion options
    let doneLabel = document.createElement('div');
    doneLabel.className = 'chapter-done-label';
    doneLabel.textContent = 'End of ' + lesson.name;
    navRow.appendChild(doneLabel);

    function addDestination(label, lessonId, trackId, primary = false) {
      const button = document.createElement('button');
      button.className = 'btn chapter-nav-btn ' + (primary ? 'primary' : 'outline');
      button.textContent = label;
      button.onclick = function () {
        VIEW.lessonId = lessonId;
        VIEW.trackId = trackId;
        VIEW.chapterIdx = null;
        VIEW.challengeId = null;
        renderApp();
      };
      navRow.appendChild(button);
    }
    if (!isPyLesson || trackChallenges(lesson.id).length) {
      addDestination('🏋️ Start Challenges', null, lesson.id, true);
    }
    if (isPyLesson && lesson.id !== 'java') {
      for (const track of nextPythonTracks(STATE, lesson.id)) {
        addDestination('Next: ' + track.name.replace(/^Python: /, '') + ' →', track.id, null);
      }
      addDestination('Python map', null, null);
    } else if (nextLesson) {
      addDestination('Next: ' + nextLesson.name + ' →', nextLesson.id, null);
    }
  }

  wrap.appendChild(navRow);
  return wrap;
}

/** The challenge a lesson's "→ Challenge: Title" line points to (lesson ids map to legacy track ids). */
function findLessonChallenge(all, title, lessonTrack) {
  if (lessonTrack.startsWith('python-')) {
    return trackChallenges(lessonTrack).find(c => c.title === title) || null;
  }
  var legacy = resolveTrackId(lessonTrack);
  // Language exercises come from the JSON loader; web-track exercises live in CHALLENGES.
  const mine = all.concat(CHALLENGES).filter(function (c) { return c.track === lessonTrack || c.track === legacy || c.id.startsWith(lessonTrack + '-'); });
  const versions = mine.filter(function (c) { return c.alt && c.title.replace(/ \([^()]+\)$/, '') === title; });
  return mine.find(function (c) { return c.title === title; }) || (versions.length ? bestVersion(STATE, versions, goalLanguage(currentGoal()?.id)) : null);
}

// ==================== RENDER LESSON (MAIN ENTRY POINT) ====================
// Creates the full lesson shell: sticky HUD, animated hero, body with ToC + content.
// Uses a CLOSURE over `goToChapter` so chapter navigation swaps only the content area
// without rebuilding the hero or HUD — smooth and fast.
export function renderLesson(lessonId) {
  // reader.css now loads with the main stylesheet (css/style.css), before the theme.
  // lesson XP is persisted in state now

  // A newly opened lesson continues at the learner's last lab (worked out once the chapters load).
  let resume = null;
  if (READER_STATE.lessonId !== lessonId) {
    READER_STATE.lessonId = lessonId;
    READER_STATE.chapterIdx = null;
  }
  // If VIEW.chapterIdx is set (e.g. from sidebar chapter click), jump there
  if (VIEW.chapterIdx !== null && VIEW.chapterIdx !== undefined) {
    READER_STATE.chapterIdx = VIEW.chapterIdx;
    VIEW.chapterIdx = null; // consume it
  }

  let lesson = LESSONS.find(function (l) { return l.id === lessonId; });
  let currentIdx = LESSONS.findIndex(function (l) { return l.id === lessonId; });
  let nextLesson = (currentIdx !== -1 && currentIdx < LESSONS.length - 1)
    ? LESSONS[currentIdx + 1] : null;

  // ── Outer container — fills the panel ───────────────────
  let wrap = document.createElement('div');
  wrap.className = 'lesson-wrap';

  // ── Sticky HUD (progress ring + XP counter) ─────────────
  // Stays at top of panel while user scrolls through chapter content
  let hud = document.createElement('div');
  hud.className = 'lesson-hud';
  hud.id = 'lessonXpHud';
  hud.innerHTML =
    '<div class="hud-left">' +
    '<button class="hud-back-btn" id="lessonBack">← Back</button>' +
    '<button class="hud-back-btn hud-toc-btn" id="lessonTocBtn" aria-controls="lessonTocWrap">📖 Contents</button>' +
    '<span class="hud-lesson-name">' + escHtml(lesson ? lesson.name : '') + '</span>' +
    '</div>' +
    '<div class="hud-right">' +
    '<span class="hud-labs" id="lessonLabCount"></span>' +
    '<div id="lessonProgressRing">' + makeProgressRing(0) + '</div>' +
    '<div class="xp-display">' +
    '<span class="xp-icon">⚡</span>' +
    '<span class="xp-counter">' + lessonPoints(STATE, lessonId) + ' XP</span>' +
    '</div>' +
    '</div>';
  wrap.appendChild(hud);

  // ── Animated hero banner ─────────────────────────────────
  // Each lesson has its own gradient color and emoji icon
  let heroGradients = {
    html: 'linear-gradient(135deg,#E44D26,#F16529 50%,#FF8C42)',
    css: 'linear-gradient(135deg,#264de4,#2965f1 50%,#5FA8FF)',
    jscore: 'linear-gradient(135deg,#c79e2c,#F5A623 50%,#FFCE45)',
    ts: 'linear-gradient(135deg,#007ACC,#2965f1)',
    react: 'linear-gradient(135deg,#0d6e8a,#20BDFF)',
    node: 'linear-gradient(135deg,#2d6a2d,#3E863D)',
    vue: 'linear-gradient(135deg,#35495e,#41B883)',
    angular: 'linear-gradient(135deg,#b52e31,#DD0031)',
    polyglot: 'linear-gradient(135deg,#7c3aed,#a855f7)',
    sql: 'linear-gradient(135deg,#003b70,#0072c6)',
    testing: 'linear-gradient(135deg,#c0392b,#e74c3c)',
    devops: 'linear-gradient(135deg,#1a1a2e,#16213e)',
    security: 'linear-gradient(135deg,#2c3e50,#e74c3c)'
  };
  let heroIcons = {
    html: '🌐', css: '🎨', jscore: '⚡', ts: '📘', react: '⚛️', node: '🚀',
    vue: '💚', angular: '🔴', polyglot: '🔀', sql: '🗄️', testing: '🧪', devops: '🐳', security: '🛡️'
  };
  let quizzes = LESSON_QUIZZES[lessonId] || [];

  let hero = document.createElement('div');
  hero.className = 'lesson-hero';
  hero.style.background = heroGradients[lessonId] || 'linear-gradient(135deg,var(--accent),var(--pass))';
  hero.innerHTML =
    '<div class="hero-glow"></div>' +
    '<div class="hero-content">' +
    '<div class="hero-icon">' + (heroIcons[lessonId] || '📚') + '</div>' +
    '<h1 class="hero-title">' + escHtml(lesson ? lesson.name : '') + '</h1>' +
    '<p class="hero-desc">' + escHtml(lesson ? lesson.desc : '') + '</p>' +
    (lesson && lesson.overview ? '<p class="hero-overview"><b>Overview.</b> The main ideas in short chapters. Other lessons go deeper, with more labs and practice.</p>' : '') +
    '<div class="hero-stats">' +
    '<span>📚 ' + quizzes.length + ' Knowledge Checks</span>' +
    '<span>⚡ Up to ' + (quizzes.length * QUIZ_XP) + ' XP</span>' +
    '<span>🔴 Live Editable Code</span>' +
    '</div>' +
    '</div>' +
    '<div class="hero-particles" id="heroParticles"></div>';
  wrap.appendChild(hero);
  // Spawn decorative particles after hero mounts in DOM
  setTimeout(function () { spawnParticles('heroParticles'); }, 80);

  // ── Connectivity Banner (Why am I learning this NOW?) ──────────────────────
  // Find the matching TRACK for this lesson and render its context banner.
  // Shown just below the hero, before any chapter content.
  let matchingTrack = TRACKS.find(function (t) { return t.id === lessonId; });
  if (matchingTrack && matchingTrack.context) {
    let ctx = matchingTrack.context;
    let ctxBanner = document.createElement('div');
    ctxBanner.className = 'lesson-context-banner';
    ctxBanner.innerHTML =
      '<div class="lcb-analogy">' + escHtml(ctx.analogy) + '</div>' +
      '<div class="lcb-row-grid">' +
      '<div class="lcb-cell">' +
      '<div class="lcb-label"><span>🤔</span> Why now?</div>' +
      '<div class="lcb-text">' + escHtml(ctx.why) + '</div>' +
      '</div>' +
      '<div class="lcb-cell">' +
      '<div class="lcb-label"><span>🔗</span> How it connects</div>' +
      '<div class="lcb-text">' + escHtml(ctx.connects) + '</div>' +
      '</div>' +
      '<div class="lcb-cell">' +
      '<div class="lcb-label"><span>➡️</span> What comes next</div>' +
      '<div class="lcb-text">' + escHtml(ctx.leadsTo) + '</div>' +
      '</div>' +
      '<div class="lcb-cell lcb-realworld">' +
      '<div class="lcb-label"><span>🌍</span> Real-world use</div>' +
      '<div class="lcb-text">' + escHtml(ctx.realWorld) + '</div>' +
      '</div>' +
      '</div>';
    wrap.appendChild(ctxBanner);
  }

  // ── Body layout (ToC sidebar + chapter content area) ────
  let body = document.createElement('div');
  body.className = 'lesson-body';
  // Desktop: the Contents list slides away and the lesson takes its space. The choice is remembered.
  const hudToc = hud.querySelector('#lessonTocBtn');
  function setToc(open) {
    body.classList.toggle('toc-closed', !open);
    hudToc.setAttribute('aria-expanded', String(open));
    hudToc.title = open ? 'Hide the chapter list' : 'Show the chapter list';
  }
  let tocOpen = true;
  try { tocOpen = localStorage.getItem(TOC_KEY) !== 'closed'; } catch (e) { /* storage off: start open */ }
  setToc(tocOpen);
  hudToc.onclick = function () {
    tocOpen = !tocOpen;
    setToc(tocOpen);
    try { localStorage.setItem(TOC_KEY, tocOpen ? 'open' : 'closed'); } catch (e) { /* storage off */ }
  };

  let tocWrap = document.createElement('div');
  tocWrap.className = 'lesson-toc-wrap';
  tocWrap.id = 'lessonTocWrap';

  // contentArea is the SWAPPABLE zone — only this div changes when chapters navigate
  let contentArea = document.createElement('div');
  contentArea.className = 'lesson-content-wrap';
  contentArea.id = 'lessonContentArea';

  // Loading state shown while markdown fetches
  contentArea.innerHTML =
    '<div class="lesson-skeleton">' +
    '<div class="skeleton-hero skeleton-shimmer"></div>' +
    '<div class="skeleton-body">' +
    '<div class="skeleton-sidebar">' +
    '<div class="skeleton-sidebar-item skeleton-shimmer"></div>' +
    '<div class="skeleton-sidebar-item skeleton-shimmer"></div>' +
    '<div class="skeleton-sidebar-item skeleton-shimmer"></div>' +
    '<div class="skeleton-sidebar-item skeleton-shimmer"></div>' +
    '</div>' +
    '<div class="skeleton-content">' +
    '<div class="skeleton-line skeleton-shimmer"></div>' +
    '<div class="skeleton-line skeleton-shimmer"></div>' +
    '<div class="skeleton-line skeleton-shimmer"></div>' +
    '<div class="skeleton-line skeleton-shimmer"></div>' +
    '<div class="skeleton-line skeleton-shimmer"></div>' +
    '</div>' +
    '</div>' +
    '</div>';

  body.appendChild(tocWrap);
  body.appendChild(contentArea);
  wrap.appendChild(body);

  // ── Fetch lesson markdown and build chapter navigation ───
  function getChaptersForLesson(lessonId) {
    if (CHAPTER_CACHE[lessonId]) return Promise.resolve(CHAPTER_CACHE[lessonId]);
    return fetchLesson(lessonId).then(function (md) {
      CHAPTER_CACHE[lessonId] = parseChapters(md, lessonId);
      return CHAPTER_CACHE[lessonId];
    });
  }

  getChaptersForLesson(lessonId).then(function (chapters) {

    // Which labs does this lesson have? Read once per visit from the rendered chapters.
    if (!LAB_CACHE[lessonId]) {
      const all = getAllChallenges();
      LAB_CACHE[lessonId] = chapters.map(function (ch) {
        if (lessonId === 'python-summarizer') return []; // a reference page, not a lesson
        const box = document.createElement('template');
        box.innerHTML = ch.html;
        return chapterLabs(box.content, ch, function (title) {
          const c = findLessonChallenge(all, title, lessonId);
          return !c ? [] : c.title === title ? [c] : versionsOf(trackChallenges(lessonId), c);
        });
      });
      saveLabIndex(lessonId, LAB_CACHE[lessonId].flat());
    }
    const labs = LAB_CACHE[lessonId];
    if (READER_STATE.chapterIdx === null) {
      resume = nextLab(STATE, lessonId);
      READER_STATE.chapterIdx = resume ? resume.idx : 0;
    }
    // Coming back from an exercise: open the lab it belongs to.
    if (VIEW.labOf) {
      const lab = labs.flat().find(function (l) { return l.links.includes(VIEW.labOf); });
      if (lab) { resume = lab; READER_STATE.chapterIdx = lab.idx; }
      VIEW.labOf = null;
    }
    // A link from another lesson: open that lab, or the start of that chapter.
    if (VIEW.labLink) {
      const link = VIEW.labLink;
      const lab = labs.flat().find(l => link.endsWith('/') ? l.id.startsWith(link) : l.id === link);
      if (lab) { resume = link.endsWith('/') ? null : lab; READER_STATE.chapterIdx = lab.idx; }
      VIEW.labLink = null;
    }

    // Build the ToC sidebar from the chapter list
    let toc = document.createElement('nav');
    toc.className = 'lesson-toc';
    toc.innerHTML = '<div class="toc-title">📖 Contents</div>';
    let tocList = document.createElement('ul');
    tocList.className = 'toc-list';
    chapters.forEach(function (ch) {
      let li = document.createElement('li');
      li.className = 'toc-item' + (ch.hasAnimlab ? ' toc-animlab' : '');
      let a = document.createElement('a');
      a.href = '#';
      a.dataset.slug = ch.slug;
      a.innerHTML = '<span>' + (ch.hasAnimlab ? '⚗️ ' : '') + escHtml(ch.title) + '</span><span class="toc-mark"></span>';
      // Clicking ToC item navigates to that chapter
      a.onclick = function (e) { e.preventDefault(); body.classList.remove('toc-open'); goToChapter(ch.index); };
      li.appendChild(a);
      tocList.appendChild(li);
    });
    toc.appendChild(tocList);
    tocWrap.appendChild(toc);

    // ── Lab progress: HUD ring, Contents list, ☰ menu and chapter bar ──
    function chapterCounts(ch) { return labCounts(STATE, lessonId, [chapterKey(ch)]); }

    function drawLessonProgress() {
      const all = labCounts(STATE, lessonId);
      const ring = document.getElementById('lessonProgressRing');
      if (ring) ring.innerHTML = makeProgressRing(all ? all.pct : 0);
      const count = document.getElementById('lessonLabCount');
      if (count) count.textContent = all ? all.done + ' of ' + all.total + (unitOf(lessonId) === 'Day' ? ' days' : ' labs') : '';
      tocList.querySelectorAll('.toc-mark').forEach(function (m, i) { m.innerHTML = chapterMark(chapterCounts(chapters[i])); });
      updateSidebarChapters(chapters, lessonId, chapterCounts);
      const here = chapterCounts(chapters[READER_STATE.chapterIdx]);
      const label = contentArea.querySelector('.cpb-pct');
      if (label) label.textContent = here ? lesson.unit ? (here.done ? 'Done' : 'Not done yet') : here.done + ' of ' + here.total + (here.total === 1 ? ' lab' : ' labs') + ' done' : '';
      const fill = contentArea.querySelector('.cpb-fill');
      if (fill) fill.style.width = (here ? here.pct : 0) + '%';
    }

    const progress = {
      unit: lesson && lesson.unit,
      status: function (lab) { return labStatus(STATE, lessonId, lab); },
      mark: function (lab, done) { markLab(STATE, lessonId, lab.id, done); saveProgress(STATE); drawLessonProgress(); },
      changed: drawLessonProgress,
      open: function (labId) {
        STATE.lastLab = STATE.lastLab || {};
        if (STATE.lastLab[lessonId] === labId) return;
        STATE.lastLab[lessonId] = labId;
        saveProgress(STATE);
      }
    };

    // ── goToChapter: the navigation engine ──────────────────
    // Replaces contentArea's content with the requested chapter page.
    // Does NOT rebuild hero/HUD — only the content zone changes.
    function goToChapter(idx) {
      // Clamp to valid range
      idx = Math.max(0, Math.min(idx, chapters.length - 1));
      if (READER_STATE.chapterIdx !== idx) VIEW.openExercise = null;
      READER_STATE.chapterIdx = idx;

      // Highlight active ToC link
      tocList.querySelectorAll('a').forEach(function (a) { a.classList.remove('toc-active'); });
      let activeLink = tocList.querySelector('a[data-slug="' + chapters[idx].slug + '"]');
      if (activeLink) activeLink.classList.add('toc-active');

      // Clear the content area and inject the new chapter page
      contentArea.innerHTML = '';
      let chapterPageEl = renderChapterPage(chapters[idx], chapters, lesson, nextLesson, goToChapter, labs[idx], { ...progress, start: resume && resume.id });
      resume = null;
      contentArea.appendChild(chapterPageEl);
      drawLessonProgress();

      // Initialize live previews (delayed 200ms to allow iframe to mount)
      if (lesson.id === 'java') {
        mountJavaModels(contentArea);
        mountJavaDownloads(contentArea);
      }
      initPreviewsIn(contentArea);

      // Scroll so the chapter's info row sits just below the sticky HUD.
      let activePanel = document.getElementById('mainPanel') || contentArea.closest('.panel');
      if (activePanel) {
        let hud = document.getElementById('lessonXpHud');
        let hudH = hud ? hud.offsetHeight : 50;
        activePanel.scrollTop += contentArea.getBoundingClientRect().top - activePanel.getBoundingClientRect().top - hudH - 16;
      }
    }

    // Navigate to the current chapter (remembered across re-renders of the same lesson)
    goToChapter(READER_STATE.chapterIdx);

  }).catch(function (err) {
    contentArea.innerHTML =
      '<div class="reader-error">' +
      '<div style="font-size:32px;margin-bottom:8px;">⚠️</div>' +
      '<div style="font-weight:600;margin-bottom:4px;">Failed to load lesson</div>' +
      '<code style="display:block;margin-bottom:16px;font-size:12px;color:var(--text-muted);">' + escHtml(String(err)) + '</code>' +
      '<button class="btn" id="retryLessonBtn">Retry</button>' +
      '</div>';
    var retryBtn = contentArea.querySelector('#retryLessonBtn');
    if (retryBtn) retryBtn.onclick = function () { renderApp(); };
  });

  // ── Back button → exit lesson reader ───────────────────
  setTimeout(function () {
    let back = document.getElementById('lessonBack');
    if (back) back.onclick = function () { VIEW.lessonId = null; renderApp(); };
  }, 0);

  return wrap;
}
