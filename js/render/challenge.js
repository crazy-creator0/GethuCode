import { isUntouchedStarter } from '../data/challengeHealth.js';
import { assistEditor } from './editorAssist.js';
import { optionOrder } from '../utils/options.js';
import { domPageDoc } from '../engine/htmlgrader.js';
import { esc, renderApp } from './layout.js';
import { e, escHtml } from '../utils/dom.js';
import { showToast } from '../utils/toast.js';
import { STATE, PENDING_RESPONSE, LAST_RESULT, setPendingResponse, setLastResult } from '../engine/app-context.js';
import { VIEW } from '../engine/view-state.js';
import { CHALLENGES } from '../data/challenges.js';
import { getAllChallenges } from '../data/challengeLoader.js';
import { executeChallenge, isPythonChallenge, isJavaChallenge, extractPythonFuncName, tracePython, warmPython, runSqlPreview } from '../engine/executor.js';
import { sqlResultDoc, shopTablesHtml } from '../engine/sqlrun.js';
import { nodePreviewDoc } from '../engine/nodekit.js';
import { LESSONS } from '../data/lessons.js';
import { runJava, warmJava } from '../engine/java/client.js';
import { runPhpCode, warmPhp } from '../engine/php/client.js';
import { phpResultDoc } from '../engine/php/preview.js';
import { runGoCode, warmGo } from '../engine/go/client.js';
import { goResultDoc } from '../engine/go/preview.js';
import { pyVizDoc, pyVizLoadingDoc, pyVizPlaceholderDoc } from './pyviz.js';
import {
  isChallengePassed, isBookmarked, toggleBookmark, recordAttempt,
  getRetryCount, incrementRetry, resetRetries, checkAchievements,
  markKnowledgeCheckDone, getChallengeById,
  getFoundationRefresherChallenges, grade,
  scheduleKnowledgeCheck
} from '../engine/core.js';
import { saveProgress } from '../engine/state.js';
import { startRedo, endRedo } from '../engine/drill.js';

const CODE_RESULTS = {};
const activeBlobUrls = {};

/** Shows a solved exercise as if it were new. The old code is kept until the redo ends. */
export function beginRedo(id) {
  if (STATE.redo && STATE.redo[id]) return;
  delete CODE_RESULTS[id];
  startRedo(STATE, id);
}

function revokeBlobUrl(key) {
  if (activeBlobUrls[key]) {
    try { URL.revokeObjectURL(activeBlobUrls[key]); } catch (e) { /* ignore */ }
    delete activeBlobUrls[key];
  }
}

function revokeAllBlobUrls() {
  Object.keys(activeBlobUrls).forEach(revokeBlobUrl);
}

function createTrackedBlobUrl(key, content, mimeType) {
  const blob = new Blob([content], { type: mimeType || 'text/html' });
  const url = URL.createObjectURL(blob);
  if (activeBlobUrls[key]) {
    try { URL.revokeObjectURL(activeBlobUrls[key]); } catch (e) { /* ignore */ }
  }
  activeBlobUrls[key] = url;
  return url;
}

window.addEventListener('beforeunload', revokeAllBlobUrls);

// Render knowledge check interstitials (forced MCQs after 2 failed tests)
// Quick check: an optional, friendly MCQ round (Practice KC). One question at a time,
// code shown as a real code block, wrong answers explained right there, never a lock.
let KC_PICK = null;   // { id, oi } of the last option picked on the current question
let KC_TOTAL = 0;     // size of the current round, for "Question 2 of 3"
function renderKnowledgeCheck() {
  const queue = STATE.knowledgeCheckQueue;
  if (!queue || queue.length === 0) { KC_TOTAL = 0; return null; }
  if (queue.length > KC_TOTAL) KC_TOTAL = queue.length;
  const item = queue[0];
  const full = getChallengeById(item.challengeId) || {};
  const explanation = item.explanation || full.explanation || '';
  const pick = KC_PICK && KC_PICK.id === item.challengeId ? KC_PICK.oi : null;
  const solved = pick !== null && item.options[pick] && item.options[pick].correct;
  const num = KC_TOTAL - queue.length + 1;

  const wrap = document.createElement('div');
  wrap.className = 'challenge-wrap';
  const card = document.createElement('div');
  card.className = 'challenge-card kc-card';
  let dots = '';
  for (let i = 1; i <= KC_TOTAL; i++) dots += '<span class="kc-dot' + (i < num ? ' done' : i === num ? ' now' : '') + '"></span>';
  card.innerHTML = '<div class="kc-top"><span class="kc-pill">🧠 Quick check</span>' +
    '<span class="kc-count">Question ' + num + ' of ' + KC_TOTAL + '</span><span class="kc-dots">' + dots + '</span>' +
    '<button type="button" class="kc-exit" title="Leave the quick check">✕ Exit</button></div>' +
    '<div class="prompt-text kc-q">' + formatPrompt(item.prompt) + '</div>';

  const optsDiv = document.createElement('div');
  optsDiv.className = 'options-list kc-opts';
  optionOrder({ id: item.challengeId, options: item.options }).forEach(function (oi, pos) {
    const opt = item.options[oi];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'opt-btn kc-opt';
    if (solved) {
      btn.disabled = true;
      if (opt.correct) btn.classList.add('opt-correct');
    } else if (pick === oi) {
      btn.classList.add('opt-incorrect');
      btn.disabled = true;
    }
    btn.innerHTML = '<span class="opt-key">' + String.fromCharCode(65 + pos) + '</span><span>' + formatInline(opt.text) + '</span>' +
      (solved && opt.correct ? '<span class="kc-mark">✓</span>' : pick === oi && !solved ? '<span class="kc-mark">✗</span>' : '');
    btn.onclick = function () {
      KC_PICK = { id: item.challengeId, oi: oi };
      STATE.testAnswers[item.challengeId] = oi;
      if (opt.correct) markKnowledgeCheckDone(STATE, item.challengeId);
      renderApp();
    };
    optsDiv.appendChild(btn);
  });
  card.appendChild(optsDiv);

  if (pick !== null) {
    const fb = document.createElement('div');
    fb.className = 'kc-fb ' + (solved ? 'good' : 'bad');
    fb.innerHTML = '<div class="kc-fb-title">' + (solved ? '🎉 Correct!' : '🤔 Not this one. Read why, then pick again.') + '</div>' +
      (explanation ? '<div class="kc-fb-body">' + formatPrompt(explanation) + '</div>' : '');
    card.appendChild(fb);
  }
  if (solved) {
    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'btn primary kc-next';
    next.textContent = queue.length > 1 ? 'Next question →' : 'Finish ✓';
    next.onclick = function () {
      KC_PICK = null;
      queue.shift();
      if (queue.length === 0) {
        STATE.failedTestCount = 0;
        KC_TOTAL = 0;
        showToast('✔ Quick check done. Nice work!');
      }
      saveProgress(STATE);
      renderApp();
    };
    card.appendChild(next);
  }
  wrap.appendChild(card);
  setTimeout(function () {
    const exit = card.querySelector('.kc-exit');
    if (exit) exit.onclick = function () {
      STATE.knowledgeCheckQueue = [];
      KC_PICK = null;
      KC_TOTAL = 0;
      saveProgress(STATE);
      renderApp();
    };
  }, 0);
  return wrap;
}

function hasLesson(track) { return LESSONS.some(function (l) { return l.id === track.id; }); }

/** Opens the lesson at the lab this exercise belongs to. */
function openLab(track, challenge) {
  Object.assign(VIEW, { lessonId: track.id, trackId: null, challengeId: null, chapterIdx: null, labOf: challenge.id });
  renderApp();
}

/** After solving: back to the lesson, or on to the next exercise. */
function solvedLinks(track, chs, challenge) {
  const row = document.createElement('div');
  row.className = 'solved-next';
  const add = function (label, cls, onclick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ' + cls;
    b.textContent = label;
    b.onclick = onclick;
    row.appendChild(b);
  };
  if (hasLesson(track)) add('← Back to lesson', 'primary', function () { openLab(track, challenge); });
  const next = chs.slice(chs.indexOf(challenge) + 1).find(function (c) { return !isChallengePassed(STATE, c.id); });
  if (next) add('Next exercise: ' + next.title + ' →', 'outline', function () { VIEW.challengeId = next.id; renderApp(); });
  return row;
}

export function renderChallenge(track, chs, challenge) {
  if (STATE.knowledgeCheckQueue && STATE.knowledgeCheckQueue.length > 0) {
    const kc = renderKnowledgeCheck();
    if (kc) return kc;
  }

  const wrap = document.createElement('div');
  wrap.className = 'challenge-wrap';
  const redoing = !!(STATE.redo && STATE.redo[challenge.id]);
  const isCompleted = isChallengePassed(STATE, challenge.id) && !redoing;
  if (isPythonChallenge(challenge) && challenge.type === 'code') setTimeout(warmPython, 800);
  if (isJavaCode(challenge)) setTimeout(warmJava, 800);
  if (challenge.type === 'php-code') setTimeout(warmPhp, 800);
  if (challenge.type === 'go-code') setTimeout(warmGo, 800);

  const idxInTrack = chs.findIndex(function (c) { return c.id === challenge.id; }) + 1;
  const crumb = document.createElement('div');
  crumb.className = 'crumb';
  crumb.innerHTML = esc(track.name) + '<span class="sep">/</span>challenge ' + idxInTrack + ' of ' + chs.length;
  var kcBtn = document.createElement('button');
  kcBtn.className = 'btn outline';
  kcBtn.textContent = '📚 Practice KC';
  kcBtn.title = 'Open a knowledge check quiz';
  kcBtn.style.cssText = 'font-size:11px;padding:2px 8px;margin-left:8px;vertical-align:middle';
  kcBtn.onclick = function () {
    scheduleKnowledgeCheck(STATE, track.id);
    if (STATE.knowledgeCheckQueue && STATE.knowledgeCheckQueue.length > 0) {
      renderApp();
    } else {
      showToast('No knowledge check questions available for this track');
    }
  };
  if (hasLesson(track)) {
    const lab = document.createElement('button');
    lab.type = 'button';
    lab.className = 'btn outline back-to-lab';
    lab.textContent = '← Back to lesson';
    lab.onclick = function () { openLab(track, challenge); };
    crumb.prepend(lab);
  }
  if ((track.parent === 'python' || track.id === 'java') && challenge.assessment) {
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'btn outline mastery-back';
    back.textContent = 'View mastery score';
    back.onclick = () => {
      VIEW.challengeId = null;
      renderApp();
    };
    crumb.appendChild(back);
  } else {
    crumb.appendChild(kcBtn);
  }
  wrap.appendChild(crumb);

  if (challenge.type === 'code' || challenge.type === 'ts-code' || challenge.type === 'react-code' || challenge.type === 'css-code' || challenge.type === 'html-code' || challenge.type === 'dom-code' || challenge.type === 'sql-code' || challenge.type === 'node-code' || challenge.type === 'php-code' || challenge.type === 'go-code') {
    wrap.style.display = 'flex';
    wrap.style.flexDirection = 'column';
    wrap.style.height = '100%';

    const headerSplit = document.createElement('div');
    headerSplit.style.padding = '10px 20px';
    headerSplit.style.borderBottom = '1px solid var(--border)';
    headerSplit.appendChild(crumb);
    wrap.appendChild(headerSplit);

    const splitLayout = document.createElement('div');
    splitLayout.className = 'split-layout';

    const leftPane = document.createElement('div');
    leftPane.className = 'split-left';
    const head = document.createElement('div');
    head.className = 'challenge-head';
    head.innerHTML =
      '<div class="challenge-title">' + esc(challenge.title) + '<button class="bookmark-btn' + (isBookmarked(STATE, challenge.id) ? ' bookmarked' : '') + '" id="bmBtn' + challenge.id + '">' + (isBookmarked(STATE, challenge.id) ? '⭐' : '☆') + '</button></div>' +
      '<div class="challenge-meta"><span class="badge difficulty-' + challenge.difficulty + '">' + challenge.difficulty + '</span></div>';
    leftPane.appendChild(head);
    if (redoing) {
      const bar = document.createElement('div');
      bar.className = 'redo-bar';
      bar.innerHTML = '<span>🔁 <b>Write it again.</b> You solved this before. Can you do it from an empty editor?</span><button type="button" class="btn outline">Bring back my old code</button>';
      bar.querySelector('button').onclick = function () { delete CODE_RESULTS[challenge.id]; endRedo(STATE, challenge.id, true); renderApp(); };
      leftPane.appendChild(bar);
    }

    const prompt = document.createElement('div');
    prompt.className = 'prompt-text';
    prompt.innerHTML = formatPrompt(challenge.prompt) + (challenge.type === 'sql-code' ? shopTablesHtml() : '');
    leftPane.appendChild(prompt);

    splitLayout.appendChild(leftPane);

    renderCodeEditorSplit(splitLayout, challenge, isCompleted, leftPane);
    if (isCompleted) {
      // Right under the Run button, so the way on is visible without scrolling past the test list.
      const results = leftPane.querySelector('.test-results');
      leftPane.insertBefore(solvedLinks(track, chs, challenge), results);
    }

    wrap.appendChild(splitLayout);
  } else {
    wrap.appendChild(crumb);
    const card = document.createElement('div');
    card.className = 'challenge-card';
    const isShowingSolution = STATE.testPhase[challenge.id] === 'solution';

    const head = document.createElement('div');
    head.className = 'challenge-head';
    head.innerHTML =
      '<div class="challenge-title">' + esc(challenge.title) + '<button class="bookmark-btn' + (isBookmarked(STATE, challenge.id) ? ' bookmarked' : '') + '" id="bmBtn' + challenge.id + '">' + (isBookmarked(STATE, challenge.id) ? '⭐' : '☆') + '</button></div>' +
      '<div class="challenge-meta"><span class="badge difficulty-' + challenge.difficulty + '">' + challenge.difficulty + '</span></div>';
    card.appendChild(head);

    if (challenge.whyMatters) {
      const why = document.createElement('div');
      why.className = 'why-matters';
      why.innerHTML = '<span class="icon">💡</span><span>' + esc(challenge.whyMatters) + '</span>';
      card.appendChild(why);
    }

    const prompt = document.createElement('div');
    prompt.className = 'prompt-text';
    prompt.innerHTML = formatPrompt(challenge.prompt) + (challenge.type === 'sql-code' ? shopTablesHtml() : '');
    card.appendChild(prompt);

    renderStandardChallenge(card, challenge, isCompleted, isShowingSolution, chs);
    if (isCompleted) card.appendChild(solvedLinks(track, chs, challenge));
    wrap.appendChild(card);
  }

  setTimeout(function () {
    const bmBtn = document.getElementById('bmBtn' + challenge.id);
    if (bmBtn) bmBtn.onclick = function (e) { e.stopPropagation(); toggleBookmark(STATE, challenge.id); renderApp(); };
  }, 0);
  return wrap;
}

/** Prompt text with `code`, ```blocks``` and line breaks shown properly (everything escaped first). */
function formatInline(text) {
  return esc(String(text || '')).replace(/`([^`]+)`/g, '<code>$1</code>');
}

export function formatPrompt(text) {
  var parts = String(text || '').split('```');
  return parts.map(function (part, i) {
    if (i % 2 === 1) return '<pre class="prompt-pre">' + esc(part.replace(/^[a-z]*\n/, '').replace(/\n$/, '')) + '</pre>';
    if (parts.length > 1) part = part.replace(i > 0 ? /^\n+/ : /$^/, '').replace(i < parts.length - 1 ? /\n+$/ : /$^/, '');
    var html = esc(part).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Lists and tables become real ones; a run of lines is taken together with the line breaks around it.
    html = html.replace(/\n*((?:^|\n)- .+(?:\n- .+)*)\n*/g, function (all, list) { return promptList('ul', list, /^- /); })
      .replace(/\n*((?:^|\n)1\. .+(?:\n\d+\. .+)*)\n*/g, function (all, list) { return promptList('ol', list, /^\d+\. /); })
      .replace(/\n*((?:^|\n)\|.+(?:\n\|.+)+)\n*/g, function (all, rows) {
        var cells = rows.trim().split('\n').filter(function (r) { return !/^\|[-| ]+\|$/.test(r); }).map(function (r) { return r.replace(/^\||\|$/g, '').split('|'); });
        return '<table class="prompt-table">' + cells.map(function (row, k) { return '<tr>' + row.map(function (c) { return (k ? '<td>' : '<th>') + c.trim() + (k ? '</td>' : '</th>'); }).join('') + '</tr>'; }).join('') + '</table>';
      });
    return html.replace(/\n/g, '<br>');
  }).join('');
}

function promptList(tag, list, mark) {
  return '<' + tag + ' class="prompt-list">' + list.trim().split('\n').map(function (l) { return '<li>' + l.replace(mark, '') + '</li>'; }).join('') + '</' + tag + '>';
}

/** A result value for the learner: short enough to read. */
function shortValue(v) {
  var text = JSON.stringify(v);
  return text && text.length > 160 ? text.slice(0, 160) + '…' : text;
}

/** JSON test input -> Python literal, for the "watch it run" example call. */
function toPyLiteral(v) {
  if (v === null || v === undefined) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'number' || typeof v === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(toPyLiteral).join(', ') + ']';
  if (typeof v === 'object') return '{' + Object.keys(v).map(function (k) { return JSON.stringify(k) + ': ' + toPyLiteral(v[k]); }).join(', ') + '}';
  return 'None';
}

/** The learner's code plus one example call, so the visualiser shows their function at work. */
function pythonWatchCode(challenge, code) {
  var t = (challenge.testCases || [])[0];
  var fn = extractPythonFuncName(challenge.functionSignature || code);
  if (!t || !fn || fn === 'solution' || !Array.isArray(t.input)) return code;
  var call = fn + '(' + t.input.map(toPyLiteral).join(', ') + ')';
  // An async function returns a coroutine, so run it to show the real answer.
  var example = /^\s*async\s/.test(challenge.functionSignature || '') ? 'import asyncio\nasync def show_example():\n    print(await ' + call + ')\nasyncio.run(show_example())' : 'print(' + call + ')';
  return code.replace(/\s+$/, '') + '\n\n# Try it with the first example:\n' + example + '\n';
}

function isJavaCode(challenge) { return isJavaChallenge(challenge) && challenge.type === 'code'; }

/** Java needs a main method to run. An exercise that asks for a method gets one that calls it with the first example. */
export function javaWatchCode(challenge, code) {
  const t = (challenge.testCases || [])[0] || {};
  const end = code.lastIndexOf('}');
  if (end < 0 || /\bvoid\s+main\s*\(/.test(code) || (t.call === undefined && t.run === undefined)) return code;
  const setup = t.setup ? t.setup.split('\n') : [];
  let body = [t.run];
  if (t.call !== undefined) {
    const fn = /^(\w+)\(/.exec(t.call);
    const type = fn && new RegExp('([\\w<>, ]+(?:\\[\\])+)\\s+' + fn[1] + '\\s*\\(').exec(code);
    const dims = type ? type[1].split('[]').length - 1 : 0;
    body = ['System.out.println(' + (dims > 1 ? 'java.util.Arrays.deepToString(' + t.call + ')' : dims ? 'java.util.Arrays.toString(' + t.call + ')' : t.call) + ');'];
  }
  return code.slice(0, end).replace(/\s+$/, '') + '\n\n    // Try it with the first example:\n    public static void main(String[] args) {\n' +
    setup.concat(body).map(function (l) { return '        ' + l + '\n'; }).join('') + '    }\n}\n';
}

function inferChallengeLang(challenge) {
  if (isPythonChallenge(challenge)) return 'python';
  if (isJavaCode(challenge)) return 'java';
  if (challenge.lang) return challenge.lang;
  if (challenge.type === 'css-code') return 'CSS';
  if (challenge.type === 'html-code') return 'HTML';
  if (challenge.type === 'dom-code') return 'JavaScript';
  if (challenge.type === 'sql-code') return 'SQL';
  if (challenge.type === 'node-code') return 'Node.js';
  if (challenge.type === 'php-code') return 'PHP';
  if (challenge.type === 'go-code') return 'Go';
  if (challenge.type === 'react-code') return 'JSX';
  var trackToLang = { python: 'python', java: 'java', go: 'go', rust: 'rust', php: 'php', ruby: 'ruby', csharp: 'csharp', kotlin: 'kotlin', swift: 'swift', html: 'html', css: 'css', jscore: 'javascript', node: 'javascript', react: 'jsx', vue: 'vue', angular: 'typescript', ts: 'typescript', tsreview: 'typescript', polyglot: 'javascript', sql: 'sql', testing: 'javascript' };
  return trackToLang[challenge.track] || 'javascript';
}

function renderCodeEditorSplit(splitLayout, challenge, isCompleted, leftPane) {
  const lang = inferChallengeLang(challenge);
  const editorId = 'codeEditor_' + challenge.id;

  const middlePane = document.createElement('div');
  middlePane.className = 'split-middle';

  const hdr = document.createElement('div');
  hdr.className = 'split-header';
  hdr.innerHTML = 'Your code <span class="split-lang">' + esc(lang === 'python' ? 'Python' : lang === 'java' ? 'Java' : lang) + '</span>';
  middlePane.appendChild(hdr);

  const edWrap = document.createElement('div');
  edWrap.className = 'code-editor';
  edWrap.style.flex = '1';
  edWrap.style.border = 'none';
  edWrap.style.borderRadius = '0';

  const lineNums = document.createElement('div');
  lineNums.className = 'line-numbers';
  lineNums.id = 'lineNums_' + challenge.id;
  edWrap.appendChild(lineNums);

  const ta = document.createElement('textarea');
  ta.id = editorId;
  ta.spellcheck = false;
  ta.className = 'mono';
  ta.style.height = '100%';
  const savedCode = STATE.testAnswers && STATE.testAnswers[challenge.id + '_code'];
  ta.value = savedCode || challenge.starterCode || '';
  assistEditor(ta, lang, hdr);
  edWrap.appendChild(ta);
  // Note: textarea stays editable after passing so users can experiment further
  middlePane.appendChild(edWrap);
  splitLayout.appendChild(middlePane);

  const rightPane = document.createElement('div');
  rightPane.className = 'split-right';

  const previewHdr = document.createElement('div');
  previewHdr.className = 'split-header';
  const steps = lang === 'python' || lang === 'java'; // real runs, shown line by line
  previewHdr.innerHTML = steps ? 'Watch it run' : 'Live Preview';
  rightPane.appendChild(previewHdr);
  if (challenge.type === 'php-code' || challenge.type === 'go-code') {
    const isGo = challenge.type === 'go-code';
    // `demo` calls the learner's function or sends requests, so that the button shows something.
    const runBtn = document.createElement('button');
    runBtn.className = 'btn primary watch-run-btn';
    runBtn.textContent = '▶ Run my code';
    runBtn.onclick = function () {
      const fr = document.getElementById('previewIframe_' + challenge.id);
      if (!fr) return;
      fr.srcdoc = pyVizLoadingDoc({ page: true, lang: isGo ? 'go' : 'php' });
      runBtn.disabled = true;
      const mine = document.getElementById(editorId).value + (challenge.demo ? '\n' + challenge.demo : '');
      (isGo ? runGoCode(mine, challenge.demoInput, challenge.demoFiles).then(goResultDoc)
        : runPhpCode(mine, challenge.demoInput, challenge.demoFiles).then(phpResultDoc))
        .then(function (doc) { fr.srcdoc = doc; })
        .finally(function () { runBtn.disabled = false; });
    };
    rightPane.appendChild(runBtn);
  }
  if (steps) {
    const watchBtn = document.createElement('button');
    watchBtn.className = 'btn primary watch-run-btn';
    watchBtn.textContent = '▶ Watch my code run';
    watchBtn.onclick = function () {
      const fr = document.getElementById('previewIframe_' + challenge.id);
      if (!fr) return;
      const mine = document.getElementById(editorId).value;
      const full = lang === 'java' ? javaWatchCode(challenge, mine) : pythonWatchCode(challenge, mine);
      fr.classList.add('idle');
      fr.srcdoc = pyVizLoadingDoc({ page: true, lang });
      fr.gcRetry = watchBtn.onclick;
      watchBtn.disabled = true;
      (lang === 'java' ? runJava(full, (challenge.testCases[0] || {}).stdin) : tracePython(full, [], 15000, [])).then(function (result) {
        fr.style.height = '100%';
        fr.dataset.vizFill = '1';
        fr.classList.toggle('idle', !!result.error && result.error.type === 'EngineError');
        fr.srcdoc = pyVizDoc(full, result, { page: true, lang });
      }).finally(function () { watchBtn.disabled = false; });
    };
    rightPane.appendChild(watchBtn);
  }

  const iframe = document.createElement('iframe');
  iframe.className = 'live-preview-iframe';
  iframe.id = 'previewIframe_' + challenge.id;
  iframe.setAttribute('sandbox', 'allow-scripts');
  rightPane.appendChild(iframe);
  splitLayout.appendChild(rightPane);

  const actions = document.createElement('div');
  actions.className = 'action-row';
  actions.style.marginTop = '20px';
  const runBtn = document.createElement('button');
  runBtn.className = 'btn primary';
  runBtn.id = 'runBtn_' + challenge.id;
  runBtn.innerHTML = '▶ Run Tests';
  actions.appendChild(runBtn);
  leftPane.appendChild(actions);

  const resultsWrap = document.createElement('div');
  resultsWrap.className = 'test-results';
  resultsWrap.id = 'resultsWrap_' + challenge.id;
  const prevResults = CODE_RESULTS[challenge.id];
  if (prevResults) renderTestResults(resultsWrap, challenge, prevResults);
  leftPane.appendChild(resultsWrap);

  // Bind live preview logic
  ta.oninput = function () {
    updateLineNums(challenge.id);
    if (!STATE.testAnswers) STATE.testAnswers = {};
    STATE.testAnswers[challenge.id + '_code'] = ta.value;
    updateLivePreview(challenge.id, ta.value);
  };
  ta.onscroll = function () {
    const nums = document.getElementById('lineNums_' + challenge.id);
    if (nums) nums.scrollTop = ta.scrollTop;
  };

  setTimeout(function () {
    updateLineNums(challenge.id);
    updateLivePreview(challenge.id, ta.value);
    const rBtn = document.getElementById('runBtn_' + challenge.id);
    if (rBtn) rBtn.onclick = function () {
      handleCodeSubmit(challenge, document.getElementById(editorId).value);
    };
  }, 0);
}

function escapeScriptTag(s) {
  return s.replace(/<\/script>/gi, '<\\/script>');
}

function transpilePythonToJS(code) {
  let js = code.replace(/^[ \t]*#.*$/gm, '');

  let lines = js.split('\n');
  let processedLines = [];

  for (let line of lines) {
    let match = line.match(/^([ \t]*)(.*)$/);
    let indent = match[1] || '';
    let content = match[2] || '';

    let strParts = [];
    strParts.push('');
    content = content.replace(/(["'`])(?:(?!\1|\\).|\\.)*\1/g, function (m) {
      let idx = strParts.length;
      strParts.push(m);
      return '\x00STR' + idx + '\x00';
    });

    content = content.replace(/\b and \b/g, ' && ');
    content = content.replace(/\b or \b/g, ' || ');
    content = content.replace(/\bnot(?=\s)/g, '!');

    content = content.replace(/\x00STR(\d+)\x00/g, function (m, idx) {
      return strParts[parseInt(idx)];
    });

    processedLines.push(indent + content);
  }

  js = processedLines.join('\n');

  js = js.replace(/#.*/g, '');
  js = js.replace(/f"([^"]*)"/g, function (m, p1) { return '`' + p1.replace(/\{([^}]+)\}/g, '${$1}') + '`'; });
  js = js.replace(/f'([^']*)'/g, function (m, p1) { return '`' + p1.replace(/\{([^}]+)\}/g, '${$1}') + '`'; });
  js = js.replace(/((?:[\w.]|\([^()]*\))+)\s*\*\*\s*((?:[\w.]|\([^()]*\))+)/g, 'Math.pow($1, $2)');
  js = js.replace(/((?:[\w.]|\([^()]*\))+)\s*\/\/\s*((?:[\w.]|\([^()]*\))+)/g, 'Math.floor($1 / $2)');

  js = js.replace(/^([ \t]*)([a-zA-Z0-9_]+)\s*,\s*([a-zA-Z0-9_]+)\s*,\s*([a-zA-Z0-9_]+)\s*=\s*(.+?)\s*,\s*(.+?)\s*,\s*(.+)$/gm, '$1;[$2, $3, $4] = [$5, $6, $7]');
  js = js.replace(/^([ \t]*)([a-zA-Z0-9_]+)\s*,\s*([a-zA-Z0-9_]+)\s*=\s*(.+?)\s*,\s*(.+)$/gm, '$1;[$2, $3] = [$4, $5]');

  let seenVars = new Set(['print', 'range', 'len', 'int', 'str', 'float', 'bool', 'list', 'dict', 'set', 'tuple', 'type', 'sorted', 'reversed', 'enumerate', 'zip', 'map', 'filter', 'any', 'all', 'sum', 'min', 'max', 'abs', 'round', 'super', 'isinstance', 'hasattr', 'getattr', 'setattr', 'True', 'False', 'None']);

  let lines2 = js.split('\n');
  let result = [];
  let indentStack = [0];
  let indentWidth = 4;
  for (let line of lines2) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    let m = line.match(/^([ \t]+)/);
    if (m) { indentWidth = m[1][0] === '\t' ? 1 : m[1].length; break; }
  }

  for (let line of lines2) {
    if (line.trim().length === 0) {
      result.push(line);
      continue;
    }
    let indentMatch = line.match(/^[ \t]*/);
    let indent = indentMatch ? indentMatch[0].length : 0;

    while (indent < indentStack[indentStack.length - 1]) {
      indentStack.pop();
      result.push('}'.padStart(indentStack[indentStack.length - 1] + 1));
    }

    let trimmed = line.trim();

    if (trimmed.startsWith('def ')) {
      line = line.replace(/def\s+([a-zA-Z0-9_]+)\s*\(([^)]*)\)\s*(?:->[^:]+)?\s*:/, function (m, name, args) {
        let cleanArgs = args.replace(/\s*:\s*[a-zA-Z_][a-zA-Z0-9_\[\],\s<>]*?/g, '');
        return 'function ' + name + '(' + cleanArgs + ') {';
      });
      indentStack.push(indent + indentWidth);
    } else if (trimmed.startsWith('elif ')) {
      line = line.replace(/elif\s+(.+)\s*:/, '} else if ($1) {');
      indentStack.push(indent + indentWidth);
    } else if (trimmed.startsWith('else:')) {
      line = line.replace(/else\s*:/, '} else {');
      indentStack.push(indent + indentWidth);
    } else if (trimmed.startsWith('if ')) {
      line = line.replace(/if\s+(.+)\s*:/, 'if ($1) {');
      indentStack.push(indent + indentWidth);
    } else if (trimmed.startsWith('for ')) {
      line = line.replace(/for\s+([a-zA-Z0-9_]+)\s+in\s+(.+)\s*:/, 'for (let $1 of $2) {');
      indentStack.push(indent + indentWidth);
    } else if (trimmed.startsWith('while ')) {
      line = line.replace(/while\s+(.+)\s*:/, 'while ($1) {');
      indentStack.push(indent + indentWidth);
    } else if (/^[a-zA-Z_$][a-zA-Z0-9_$]*\s*=(?![=+\-*/%<>&^|?])/.test(trimmed) && !trimmed.startsWith('function ')) {
      let varName = trimmed.match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)/)[1];
      if (!seenVars.has(varName)) {
        seenVars.add(varName);
        line = line.replace(/^([ \t]*)([a-zA-Z_$][a-zA-Z0-9_$]*)(\s*=)/, '$1let $2$3');
      }
    } else if (trimmed.startsWith('import ') || trimmed.startsWith('from ')) {
      // Comment out python imports so they don't break the JS parser
      line = '// ' + line;
    }

    result.push(line);
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    result.push('}');
  }

  return result.join('\n');
}

function buildPythonPreviewDoc(code) {
  let jsCode = escapeScriptTag(transpilePythonToJS(code));
  return [
    '<!DOCTYPE html><html><head><style>',
    'body{margin:0;padding:0;font-family:monospace;background:#1e1e2e;color:#cdd6f4;font-size:14px;padding:16px;white-space:pre-wrap}',
    '.out{color:#a6e3a1}.err{color:#f38ba8}.inp{color:#89b4fa}.prompt{color:#6c7086}',
    '.builtin{color:#cba6f7}</style>',
    '<script>',
    '   try { var _ = window.localStorage; } catch(e) {',
    '     Object.defineProperty(window, "localStorage", {',
    '       get: function() { return { getItem: function(){return null}, setItem: function(){}, removeItem: function(){}, clear: function(){} }; }',
    '     });',
    '   }',
    '</script>',
    '</head><body>',
    '<div id="output"></div>',
    '<script>',
    'let out=document.getElementById("output");',
    'function escapeHtml(unsafe) { return (unsafe || "").toString().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\'/g, "&#039;"); }',
    'try {',
    '  var print = function(){let a=Array.from(arguments).map(function(x){return typeof x==="object"?JSON.stringify(x):x});out.innerHTML+="<span class=\\"out\\">"+escapeHtml(a.join(" "))+"</span>\\n";};',
    '  Object.defineProperty(Array.prototype,"append",{value:Array.prototype.push});',
    '  Object.defineProperty(Array.prototype,"remove",{value:function(v){var i=this.indexOf(v);if(i>-1)this.splice(i,1);}});',
    '  Object.defineProperty(Set.prototype,"remove",{value:Set.prototype["delete"]});',
    '  var dict=function(x){if(!x)return{};return Array.from(x).reduce(function(o,p){o[p[0]]=p[1];return o;},{});};',
    '  var set=function(x){return new Set(x||[]);};',
    '  var list=function(x){return Array.from(x||[]);};',
    '  var sorted=function(a){return Array.from(a).sort(function(x,y){return x-y;});};',
    '  var sum=function(a){return Array.from(a).reduce(function(s,v){return s+v;},0);};',
    '  Object.defineProperty(Object.prototype,"keys",{value:function(){return Object.keys(this);}});',
    '  Object.defineProperty(Object.prototype,"values",{value:function(){return Object.values(this);}});',
    '  Object.defineProperty(Object.prototype,"items",{value:function(){return Object.entries(this);}});',
    '  Object.defineProperty(Object.prototype,"get",{value:function(k,d){return this.hasOwnProperty(k)?this[k]:d;}});',
    '  ' + jsCode,
    '} catch(e) { out.innerHTML += "<span class=\\"err\\">✖ Error: " + escapeHtml(e.message) + "</span>\\n"; }',
    '</script>',
    '<script type=\"module\">',
    'import { loadPyodide } from \"https://cdn.jsdelivr.net/pyodide/v0.26.1/full/pyodide.mjs\";',
    'let out=document.getElementById("output");',
    'function escapeHtml(unsafe) { return (unsafe || "").toString().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\'/g, "&#039;"); }',
    'function logOut(text){ out.innerHTML += "<span class=\\"out\\">" + escapeHtml(text) + "</span>\\n"; }',
    'function logErr(text){ out.innerHTML += "<span class=\\"err\\">" + escapeHtml(text) + "</span>\\n"; }',
    'var __pyCode = ' + JSON.stringify(code) + ';',
    'async function runPython() {',
    '  try {',
    '    let pyodide = await loadPyodide({ stdout: logOut, stderr: logErr });',
    '    out.innerHTML = "";', // clear loading message
    '    await pyodide.runPythonAsync(__pyCode);',
    '  } catch (e) {',
    '    logErr(e.message);',
    '  }',
    '}',
    'runPython();',
    '</script></body></html>'
  ].join('\n');
}

function buildReadonlyPreview(code, lang) {
  var label = lang.charAt(0).toUpperCase() + lang.slice(1);
  var escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return [
    '<!DOCTYPE html><html><head><style>',
    'body{margin:0;padding:0;font-family:Consolas,monospace;background:#0d1117;color:#c9d1d9;font-size:14px;padding:16px;line-height:1.6}',
    '.code-wrap{background:#161b22;border:1px solid #30363d;border-radius:8px;overflow:hidden}',
    '.code-header{padding:8px 14px;background:#21262d;border-bottom:1px solid #30363d;font-size:11px;color:#8b949e;text-transform:uppercase;letter-spacing:0.05em}',
    '.code-body{padding:14px;white-space:pre-wrap;overflow-x:auto}',
    '</style></head><body>',
    '<div class="code-wrap"><div class="code-header">',
    label, ' Code <span style="float:right;color:#58a6ff;font-weight:600">⏵ Read-only preview</span></div>',
    '<div class="code-body">', escaped, '</div></div>',
    '</body></html>'
  ].join('\n');
}

/** Preview for TypeScript exercises: the type errors (like red squiggles), then the console output. */
function tsPreviewDoc(res, challengeId) {
  var errs = res.errors || [];
  var head = errs.length
    ? '<div class="ts-bad"><b>✖ TypeScript found ' + errs.length + ' error' + (errs.length > 1 ? 's' : '') + '</b>' + errs.slice(0, 6).map(function (e) { return '<div>Line ' + e.line + ': ' + esc(e.message.split('\n')[0]) + ' <small>TS' + e.code + '</small></div>'; }).join('') + '</div>'
    : '<div class="ts-ok">✓ No type errors (strict mode)</div>';
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:14px;background:#fff;color:#222;margin:0}' +
    '.ts-bad{background:#fff0f0;border-left:4px solid #d32f2f;padding:8px 12px;border-radius:6px;font:13px/1.6 monospace;color:#8a1c1c}.ts-bad b{font-family:system-ui}.ts-bad small{color:#999}' +
    '.ts-ok{background:#effaf3;border-left:4px solid #2e9d5b;padding:8px 12px;border-radius:6px;font:13px system-ui;color:#1d6b3d}' +
    '.lbl{font:11px system-ui;text-transform:uppercase;letter-spacing:.05em;color:#888;margin:12px 0 4px}#output{font:13px/1.6 monospace;white-space:pre-wrap}</style></head><body>' + head +
    '<div class="lbl">Console</div><div id="output"></div><script>' +
    'var out=document.getElementById("output");function w(c,a){var d=document.createElement("div");if(c)d.style.color=c;d.textContent=Array.from(a).map(function(x){return typeof x==="object"&&x!==null?JSON.stringify(x):String(x)}).join(" ");out.appendChild(d)}' +
    'console.log=function(){w("",arguments)};console.error=function(){w("#d32f2f",arguments)};console.warn=function(){w("#b26a00",arguments)};' +
    'try{' + escapeScriptTag(res.js || '') + '}catch(e){w("#d32f2f",["✖ "+(e.name||"Error")+": "+e.message])}' +
    'if(!out.children.length)out.innerHTML="<span style=\\"color:#888\\">(nothing logged; use console.log to see values)</span>";' +
    'try{window.parent.postMessage({type:"__wdm_h",id:"' + challengeId + '",height:document.body.scrollHeight},"*")}catch(e){}' +
    '<\/script></body></html>';
}

function updateLivePreview(challengeId, code) {
  var iframe = document.getElementById('previewIframe_' + challengeId);
  if (!iframe) return;

  var challenge = CHALLENGES.find(function (c) { return c.id === challengeId; }) || getAllChallenges().find(function (c) { return c.id === challengeId; });
  var isCssCode = challenge && challenge.type === 'css-code';
  var lang = challenge && challenge.lang ? challenge.lang.toLowerCase() : '';
  if (!lang && challenge && isJavaCode(challenge)) lang = 'java';
  if (!lang && challenge && challenge.track) {
    var trackToLang = { python: 'python', java: 'java', go: 'go', rust: 'rust', php: 'php', ruby: 'ruby', csharp: 'csharp', kotlin: 'kotlin', swift: 'swift', html: 'html', css: 'css', jscore: 'javascript', node: 'javascript', react: 'jsx', vue: 'vue', angular: 'typescript', ts: 'typescript', tsreview: 'typescript', polyglot: 'javascript', sql: 'sql', testing: 'javascript' };
    lang = trackToLang[challenge.track] || 'javascript';
  }

  iframe.style.display = '';
  var placeholder = document.getElementById('previewPlaceholder_' + challengeId);
  if (placeholder) placeholder.remove();

  function setContent(html) {
    iframe.onload = function () {
      try { var h = iframe.contentDocument.body.scrollHeight; if (h > 60) iframe.style.height = Math.min(h + 24, 400) + 'px'; } catch (e) { }
    };
    iframe.srcdoc = html;
  }

  function setBlob(key, html) {
    iframe.onload = function () {
      try { var h = iframe.contentDocument.body.scrollHeight; if (h > 60) iframe.style.height = Math.min(h + 24, 400) + 'px'; } catch (e) { }
    };
    iframe.src = createTrackedBlobUrl(key, html);
  }

  if (challenge && challenge.type === 'html-code') {
    // The learner's page, exactly as they wrote it, on a white page like a real browser tab.
    iframe.style.background = '#fff';
    setContent(code);
    return;
  }
  if (challenge && challenge.type === 'node-code') {
    iframe.srcdoc = nodePreviewDoc(code, challenge.setup);
    return;
  }
  if (challenge && (challenge.type === 'php-code' || challenge.type === 'go-code')) {
    // Real PHP or Go runs when the learner presses the button.
    if (!iframe.srcdoc) iframe.srcdoc = pyVizPlaceholderDoc('Press <b>▶ Run my code</b> to run it as real ' + (challenge.type === 'go-code' ? 'Go' : 'PHP') + '.', { page: true });
    return;
  }
  if (challenge && challenge.type === 'sql-code') {
    // The learner's SQL on a fresh copy of the practice database.
    const turn = iframe.__sqlTurn = (iframe.__sqlTurn || 0) + 1;
    if (!iframe.srcdoc) iframe.srcdoc = pyVizLoadingDoc({ lang: 'sql' });
    runSqlPreview(code, challenge.seed).then(function (result) {
      if (iframe.__sqlTurn === turn) iframe.srcdoc = sqlResultDoc(result);
    });
    return;
  }
  if (challenge && challenge.type === 'dom-code') {
    // The exercise's page with the learner's script running in it: click around to try it.
    iframe.style.background = '#fff';
    iframe.srcdoc = domPageDoc(challenge.html || '', code);
    return;
  }
  if (isCssCode) {
    var demoHtml = '<div class="preview-demo">' +
      '<div class="spinner"></div>' +
      '<button class="pulse-btn">Click</button>' +
      '<div class="hamburger"><div class="line"></div><div class="line"></div><div class="line"></div></div>' +
      '<div class="card">Card</div>' +
      '<div class="ball"></div>' +
      '<div class="typewriter">Hello</div>' +
      '<div class="side-panel">Panel</div>' +
      '</div>' +
      '<div id="output"><span style="color:#888;font-size:12px;">▸ CSS preview</span></div>';
    var htmlContent = '<!DOCTYPE html><html><head><meta charset="utf-8"><style id="userStyles">' +
      'body{font-family:sans-serif;padding:16px;background:#fff;color:#222;min-height:100px;}' +
      '.preview-demo{display:flex;flex-wrap:wrap;gap:16px;padding:12px;margin-bottom:12px;background:#f9f9f9;border-radius:6px;border:1px solid #e0e0e0;align-items:center;}' +
      '.spinner{width:32px;height:32px;border:3px solid #e0e0e0;border-top-color:#4caf50;border-radius:50%;animation:spin 0.8s linear infinite;}' +
      '.pulse-btn{border:none;border-radius:6px;padding:8px 20px;background:#4caf50;color:#fff;font-size:14px;cursor:pointer;animation:pulse 1.5s ease-in-out infinite;}' +
      '.hamburger{display:flex;flex-direction:column;gap:4px;width:28px;cursor:pointer;}' +
      '.hamburger .line{width:100%;height:3px;background:#555;border-radius:2px;}' +
      '.card{border:1px solid #e0e0e0;border-radius:8px;padding:16px 24px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,0.06);color:#333;font-size:14px;}' +
      '.ball{width:40px;height:40px;background:linear-gradient(135deg,#4facfe,#00f2fe);border-radius:50%;animation:bounce 0.6s ease-in-out infinite alternate;}' +
      '.typewriter{font-family:monospace;font-size:16px;color:#333;}' +
      '.side-panel{border-left:3px solid #4caf50;padding:8px 12px;background:#f5f5f5;border-radius:4px;font-size:13px;color:#555;}' +
      '@keyframes spin{to{transform:rotate(360deg)}}' +
      '@keyframes pulse{0%{opacity:1;transform:scale(1)}50%{opacity:0.8;transform:scale(1.05)}100%{opacity:1;transform:scale(1)}}' +
      '@keyframes bounce{0%{transform:translateY(0) scale(1)}100%{transform:translateY(-24px) scale(0.95)}}' +
      '</style></head><body>' + demoHtml + '<script>' +
      'try{' + escapeScriptTag(code) + ' var __css=getStyles();' +
      'document.getElementById("userStyles").textContent+=__css;' +
      'document.getElementById("output").innerHTML="<span style=\\"color:#4caf50;font-size:12px;\\">▸ CSS loaded ("+__css.length+" chars)</span>";' +
      '}catch(e){' +
      'document.getElementById("output").innerHTML="<span style=\\"color:#d32f2f;font-size:12px;\\">✖ Error: "+e.message+"</span>";' +
      '}' +
      'try{window.parent.postMessage({type:"__wdm_h",id:"' + challengeId + '",height:document.body.scrollHeight},\'*\');}catch(e){}' +
      '</script></body></html>';
    setBlob('css_preview_' + challengeId, htmlContent);
    return;
  }

  if (challenge && challenge.type === 'react-code') {
    // The learner's React app, rendered live (click around to try it).
    var rSeq = iframe.__tsSeq = (iframe.__tsSeq || 0) + 1;
    iframe.style.background = '#fff';
    import('../engine/reactrun.js').then(function (rr) {
      return rr.prepareReact(code).then(function (prep) {
        if (iframe.__tsSeq !== rSeq) return;
        if (prep.errors.length) {
          iframe.srcdoc = '<p style="color:#b42318;font:13px/1.6 monospace;padding:12px;margin:0;background:#fff0f0">✖ Syntax error on line ' + prep.errors[0].line + ': ' + esc(prep.errors[0].message.split('\n')[0]) + '</p>';
          return;
        }
        iframe.srcdoc = domPageDoc('<div id="root"></div>' + (challenge.html || ''), prep.js, rr.reactHead() +
          '<script>addEventListener("error",function(e){var d=document.createElement("pre");d.style.cssText="color:#b42318;background:#fff0f0;padding:8px;white-space:pre-wrap;font:12px monospace";d.textContent="✖ "+e.message;(document.body||document.documentElement).appendChild(d)});<\/script>');
      });
    }).catch(function (e) {
      if (iframe.__tsSeq === rSeq) iframe.srcdoc = '<p style="color:#b42318;font:13px monospace;padding:12px">✖ ' + esc(e.message) + '</p>';
    });
    return;
  }
  if (challenge && challenge.type === 'ts-code') {
    // Real TypeScript: show the compiler's errors first, then run the JavaScript it produces.
    var tsSeq = iframe.__tsSeq = (iframe.__tsSeq || 0) + 1;
    import('../engine/tsclient.js').then(function (m) { return m.tsCheck(code); }).then(function (res) {
      if (iframe.__tsSeq === tsSeq) setContent(tsPreviewDoc(res, challengeId));
    }).catch(function (e) {
      if (iframe.__tsSeq === tsSeq) setContent('<p style="color:#d32f2f;font:13px monospace;padding:12px">✖ ' + esc(e.message) + '</p>');
    });
    return;
  }

  if (lang === 'html') {
    var htmlDoc = code.indexOf('<html') !== -1 ? code : '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>' + code + '</body></html>';
    setContent(htmlDoc);
    return;
  }

  if (lang === 'python' || (challenge && isPythonChallenge(challenge))) {
    // Real Python runs only on request (the "Watch my code run" button), not on every key press.
    iframe.classList.add('idle');
    iframe.srcdoc = pyVizPlaceholderDoc('Press <b>▶ Watch my code run</b> to see your function run line by line with the first example.', { page: true });
    return;
  }

  if (lang === 'java') {
    iframe.classList.add('idle');
    iframe.srcdoc = pyVizPlaceholderDoc('Press <b>▶ Watch my code run</b> to see your program run line by line.', { page: true });
    return;
  }

  var readOnlyLangs = { go: 1, golang: 1, rust: 1, rs: 1, ruby: 1, csharp: 1, kotlin: 1, swift: 1 };
  if (readOnlyLangs[lang]) {
    setContent(buildReadonlyPreview(code, lang));
    return;
  }

  htmlContent = code;
  if (!code.includes('<html') && !code.includes('<body') && !code.includes('<div')) {
    var safeCode = escapeScriptTag(code);
    htmlContent = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:sans-serif;padding:16px;background:#fff;color:#222;min-height:100px;}</style></head><body>' +
      '<div id="output"><span style="color:#888;font-size:12px;">▸ output</span></div><script>' +
      'var out = document.getElementById("output");' +
      'var originalLog = console.log;' +
      'console.log = function(){var d = document.createElement("div");d.textContent=Array.from(arguments).map(function(a){return typeof a==="object"?JSON.stringify(a,null,2):String(a)}).join(" ");out.appendChild(d);originalLog.apply(console,arguments)};' +
      'console.error = function(){var d = document.createElement("div");d.style.color="#d32f2f";d.textContent=Array.from(arguments).map(String).join(" ");out.appendChild(d)};' +
      'try { ' + safeCode + ' } catch(e) { ' +
      '  var d = document.createElement("div");' +
      '  d.style.cssText = "color:#d32f2f;background:#ffeef0;padding:8px;border-radius:4px;margin:4px 0;font-family:monospace;white-space:pre-wrap;";' +
      '  d.textContent = "✖ Error: " + (e.message || e);' +
      '  out.appendChild(d);' +
      '}' +
      'if (out.children.length === 1) {' +
      '  out.innerHTML = "<span style=\\"color:#4caf50;font-size:12px;\\">▸ no output (code ran without console.log)</span>";' +
      '}' +
      'try{window.parent.postMessage({type:"__wdm_h",id:"' + challengeId + '",height:document.body.scrollHeight},\'*\');}catch(e){}' +
      '</script></body></html>';
  }
  setBlob('preview_' + challengeId, htmlContent);
}

window.addEventListener('message', function (e) {
  if (e.data && e.data.type === '__wdm_h') {
    var h = e.data.height;
    var iframe = document.getElementById('previewIframe_' + e.data.id);
    if (iframe && h > 60) iframe.style.height = Math.min(h + 24, 400) + 'px';
  }
});

function updateLineNums(challengeId) {
  const ta = document.getElementById('codeEditor_' + challengeId);
  const nums = document.getElementById('lineNums_' + challengeId);
  if (!ta || !nums) return;
  const lines = ta.value.split('\n').length;
  let html = '';
  for (let i = 1; i <= Math.max(lines, 1); i++) html += '<span>' + i + '</span>';
  nums.innerHTML = html;
  nums.scrollTop = ta.scrollTop;
}

function handleCodeSubmit(challenge, code) {
  if (!code || code.trim() === '') {
    showToast('Write some code before running tests.');
    return;
  }
  if (isUntouchedStarter(challenge, code)) {
    // Some starters already satisfy a test or two, which looks like progress nobody made.
    showToast('This is still the starter code. Write your part first, then run the tests.');
    return;
  }

  const trackId = challenge.track;

  const retries = getRetryCount(STATE, challenge.id);
  if (retries >= 3) {
    showToast('Max retries reached. Reset your attempt or move on.');
    STATE.testFailedQs[challenge.id] = true;
    setLastResult({ ok: false, challengeId: challenge.id });
    renderApp();
    return;
  }

  // Only now: the early returns above must leave the button usable.
  const runBtn = document.getElementById('runBtn_' + challenge.id);
  if (runBtn) { runBtn.disabled = true; runBtn.innerHTML = 'Running...'; }

  executeChallenge(challenge, code).then(function (result) {
    if (result.compileError) {
      // Java or Go refused the code before running it. Say why; it is not a failed try.
      const ce = result.compileError;
      const place = document.getElementById('resultsWrap_' + challenge.id);
      if (place) place.innerHTML = '<div class="engine-note compile-note" role="status"><b>🔧 ' + esc(ce.title) + (ce.line ? ' on line ' + ce.line : '') + '</b><p>' + (ce.help || 'Read the message below and look at this line.') + '</p><code>' + esc(ce.text) + '</code>' +
        '<small>' + (ce.more ? 'There ' + (ce.more > 1 ? 'are ' + ce.more + ' more errors' : 'is 1 more error') + '. Fix this one first, the others often disappear. ' : '') + 'This does not count as a try.</small></div>';
      const again = document.getElementById('runBtn_' + challenge.id);
      if (again) { again.disabled = false; again.innerHTML = '▶ Run Tests'; }
      return;
    }
    if (result.engineError) {
      const engine = isJavaCode(challenge) ? 'Java' : challenge.type === 'php-code' ? 'PHP' : challenge.type === 'go-code' ? 'Go' : 'Python';
      // It did not load, so nothing was tested: this is not a failed attempt.
      const box = document.getElementById('resultsWrap_' + challenge.id);
      if (box) box.innerHTML = '<div class="engine-note" role="status"><b>📡 ' + engine + ' could not load, so your code was not tested.</b> It is still here and this does not count as a try. Check your internet, then press Run Tests again.<small>' + esc(result.error) + '</small></div>';
      const btn = document.getElementById('runBtn_' + challenge.id);
      if (btn) { btn.disabled = false; btn.innerHTML = '▶ Run Tests'; }
      return;
    }
    CODE_RESULTS[challenge.id] = result;
    const ok = result.ok;

    if (ok) {
      STATE.testPhase[challenge.id] = 'complete';
      endRedo(STATE, challenge.id);
      recordAttempt(STATE, challenge.id, true);
      checkAchievements(STATE);
      showToast('✔ All tests passed!');
    } else {
      STATE.testFailedQs[challenge.id] = true;
      STATE.testPhase[challenge.id] = null;
      incrementRetry(STATE, challenge.id);
      recordAttempt(STATE, challenge.id, false);
      if (challenge.assessment) showToast('Review the failed cases and try again.');
      else showToast('✖ Some tests failed. Step-by-step hints are below the results. Retries left: ' + (3 - getRetryCount(STATE, challenge.id)));

    }
    setLastResult({ ok: ok, challengeId: challenge.id });

    renderApp();
  });
}

function renderTestResults(wrap, challenge, result) {
  wrap.innerHTML = '';
  const passed = result.results.filter(function (r) { return r.pass; }).length;
  const total = result.results.length;

  const summary = document.createElement('div');
  summary.className = 'test-summary ' + (result.ok ? 'all-pass' : 'some-fail');
  summary.innerHTML = '<span class="score">' + passed + '/' + total + '</span> ' + (result.ok ? 'All tests passed!' : 'Some tests failed');
  wrap.appendChild(summary);

  result.results.forEach(function (r) {
    // The HTML grader adds a reviewer's quality check after the exercise's own tests.
    const tc = challenge.testCases[r.index] || { description: r.label ? r.label : r.quality ? 'Reviewer check: ' + r.expected : String(r.expected || '') };
    const row = document.createElement('div');
    row.className = 'test-result-row ' + (r.pass ? 'pass' : 'fail');
    row.innerHTML =
      '<span class="status">' + (r.pass ? '\u2713' : '\u2717') + '</span>' +
      '<span class="desc">' + esc(tc.description || 'Test case ' + (r.index + 1)) + '</span>' +
      (r.pass ? '' : r.hint ? '<span class="detail">' + esc(r.hint) + '</span>' : '<span class="detail">expected ' + esc(shortValue(r.expected)) + (r.error ? ', error: ' + esc(r.actual) : ', got ' + esc(shortValue(r.actual))) + '</span>');
    wrap.appendChild(row);
  });

  if (!result.ok && STATE.testFailedQs[challenge.id]) {
    const resetBtn = document.createElement('button');
    resetBtn.className = 'btn';
    resetBtn.style.marginTop = '12px';
    resetBtn.textContent = '↻ Reset & Try Again';
    resetBtn.onclick = function () {
      STATE.testFailedQs[challenge.id] = false;
      STATE.testPhase[challenge.id] = null;
      CODE_RESULTS[challenge.id] = null;
      resetRetries(STATE, challenge.id);
      renderApp();
    };
    wrap.appendChild(resetBtn);

    const retryCount = getRetryCount(STATE, challenge.id);
    if (retryCount >= 3) {
      const skipBtn = document.createElement('button');
      skipBtn.className = 'btn';
      skipBtn.style.marginTop = '8px';
      skipBtn.textContent = '⏭ Skip (come back later)';
      skipBtn.onclick = function () {
        STATE.skippedChallenges[challenge.id] = true;
        STATE.testFailedQs[challenge.id] = false;
        STATE.testPhase[challenge.id] = null;
        CODE_RESULTS[challenge.id] = null;
        showToast('Challenge skipped. You can revisit it anytime.');
        renderApp();
      };
      wrap.appendChild(skipBtn);
    }
  }
  if (!result.ok) wrap.appendChild(hintLadder(challenge, result));
}

/**
 * Hints in steps, so learners solve it themselves: 1 the concept, 2 where to look,
 * 3 how to investigate, 4 partial code. The solution only appears when asked for, after the hints.
 */
export function hintSteps(challenge, result) {
  if (Array.isArray(challenge.hintSteps) && challenge.hintSteps.length) return challenge.hintSteps;
  if (isJavaCode(challenge)) {
    const bad = (result && result.results || []).find(function (r) { return !r.pass; });
    return [{ label: 'Where to look', text: bad ? 'Start with the first red line. Press ▶ Watch my code run and find the step where a value is not what you expected.' : 'Compare each line of the task with your code.' }]
      .concat((challenge.hints || []).map(function (h, i) { return { label: i ? 'Closer' : 'Direction', text: h }; }));
  }
  const tests = challenge.testCases || [];
  const fail = (result && result.results || []).find(function (r) { return !r.pass; });
  const failName = fail ? (fail.quality ? 'the reviewer check' : '"' + ((tests[fail.index] || {}).description || fail.expected || '') + '"') : '';
  const msg = fail && fail.hint ? String(fail.hint) : '';
  const inv = msg.indexOf('Investigate:') !== -1 ? msg.slice(msg.indexOf('Investigate:') + 12).trim()
    : 'Right-click the element in the preview → Inspect. In Styles, is your rule there, or crossed out? In Computed, what is the final value?';
  const steps = [
    { label: 'Concept', text: 'This exercise is about ' + ((challenge.concepts || []).slice(0, 3).join(', ') || 'the ideas in this chapter') + '. Re-read that lab\'s "ivlothaan" box.' },
    { label: 'Where to look', text: fail ? 'Start with the first failing check: ' + failName + '. ' + msg.split(' Investigate:')[0] : 'Compare each line of the task with your code.' },
    { label: 'How to investigate', text: inv.charAt(0).toUpperCase() + inv.slice(1) }
  ];
  (challenge.hints || []).forEach(function (h) { steps.push({ label: 'Partial code', text: h }); });
  return steps;
}

function hintLadder(challenge, result) {
  const box = document.createElement('div');
  box.className = 'hint-ladder';
  if (challenge.assessment) {
    box.innerHTML = isPythonChallenge(challenge) || isJavaCode(challenge)
      ? '<p class="hint-steps">🎓 Independent assessment. Review the failed cases and revisit the lesson before retrying. Hints and solutions are unavailable.</p>'
      : '<p class="hint-steps">🎓 Final assessment: no hints or solutions here. Go back to the chapter, re-read its "ivlothaan" box, practise its exercises, then try again.</p>';
    return box;
  }
  const steps = hintSteps(challenge, result);
  const shown = STATE.hintsShown && STATE.hintsShown[challenge.id] || 0;
  const list = document.createElement('ol');
  list.className = 'hint-steps';
  steps.slice(0, shown).forEach(function (st, i) {
    const li = document.createElement('li');
    li.innerHTML = '<b>Hint ' + (i + 1) + ' · ' + esc(st.label) + '</b><span>' + esc(st.text).replace(/`([^`]+)`/g, '<code>$1</code>') + '</span>';
    list.appendChild(li);
  });
  box.appendChild(list);
  const btn = document.createElement('button');
  btn.className = 'btn';
  if (shown < steps.length) {
    btn.textContent = '💡 ' + (shown ? 'Next hint' : 'Get a hint') + ' (' + (shown + 1) + '/' + steps.length + ')';
    btn.onclick = function () {
      if (!STATE.hintsShown) STATE.hintsShown = {};
      STATE.hintsShown[challenge.id] = shown + 1;
      const fresh = hintLadder(challenge, result);
      box.replaceWith(fresh);
    };
    box.appendChild(btn);
  } else if (challenge.solutionCode) {
    btn.textContent = '👀 Still stuck? Show the solution';
    btn.onclick = function () {
      const pre = document.createElement('pre');
      pre.className = 'prompt-pre hint-solution';
      pre.textContent = challenge.solutionCode;
      btn.replaceWith(pre);
    };
    box.appendChild(btn);
  }
  return box;
}

// ===== STANDARD CHALLENGES (MCQ / spot / fix) =====
function renderStandardChallenge(card, challenge, isCompleted, isShowingSolution, chs) {
  if (challenge.code && challenge.codeDisplay !== false) {
    const block = document.createElement('div');
    block.className = 'code-block';
    if (challenge.type === 'spot' && !isCompleted) block.classList.add('spottable');

    challenge.code.forEach(function (line, i) {
      const ln = document.createElement('div');
      ln.className = 'code-line';
      ln.textContent = line;
      if (challenge.type === 'spot' && !isCompleted) {
        ln.onclick = function () {
          setPendingResponse({ lineIndex: i });
          submitChallenge(challenge);
        };
      }
      block.appendChild(ln);
    });
    card.appendChild(block);
  }

  if (challenge.options && challenge.type !== 'spot') {
    const optsDiv = document.createElement('div');
    optsDiv.className = 'options-list';
    optionOrder(challenge).forEach(function (oi, pos) {
      const opt = challenge.options[oi];
      const btn = document.createElement('button');
      btn.className = 'opt-btn kc-opt';
      if (isCompleted || isShowingSolution) {
        btn.className += opt.correct ? ' opt-correct' : ' opt-incorrect';
        btn.disabled = true;
      } else {
        btn.onclick = function () {
          setPendingResponse({ optionIndex: oi });
          submitChallenge(challenge);
        };
      }
      btn.innerHTML = '<span class="opt-key">' + String.fromCharCode(65 + pos) + '</span><span>' + esc(opt.text) + '</span>';
      optsDiv.appendChild(btn);
    });
    card.appendChild(optsDiv);
  }

  if (isCompleted && challenge.explanation) {
    const expl = document.createElement('div');
    expl.className = 'why-matters';
    expl.style.marginTop = '12px';
    expl.innerHTML = '<span class="icon">✓</span><div class="expl-body">' + formatPrompt(challenge.explanation) + '</div>';
    card.appendChild(expl);
  }

  if (STATE.testFailedQs[challenge.id] && !isCompleted) {
    if (challenge.explanation && !challenge.assessment) {
      const expl = document.createElement('div');
      expl.className = 'why-matters';
      expl.style.marginTop = '12px';
      expl.style.borderColor = 'var(--fail)';
      expl.style.background = 'var(--fail-dim)';
      expl.innerHTML = '<span class="icon">✗</span><div class="expl-body">' + formatPrompt(challenge.explanation) + '</div>';
      card.appendChild(expl);
    }
    const retryBtn = document.createElement('button');
    retryBtn.className = 'btn';
    retryBtn.textContent = '↻ Try again';
    retryBtn.style.marginTop = '10px';
    retryBtn.onclick = function () {
      STATE.testFailedQs[challenge.id] = false;
      renderApp();
    };
    card.appendChild(retryBtn);

    if (challenge.solutionCode && !challenge.assessment) {
      const showBtn = document.createElement('button');
      showBtn.className = 'btn';
      showBtn.style.marginTop = '8px';
      showBtn.style.marginLeft = '8px';
      showBtn.textContent = '💡 Show Solution';
      showBtn.onclick = function () {
        STATE.testPhase[challenge.id] = 'solution';
        renderApp();
      };
      card.appendChild(showBtn);
    }

    // Show refresher challenges for foundation exam
    if (challenge.track === 'foundation-exam' && challenge.id.indexOf('refresher') === -1) {
      const refreshChs = getFoundationRefresherChallenges(STATE);
      if (refreshChs.length > 0) {
        const refreshBox = document.createElement('div');
        refreshBox.style.cssText = 'margin-top:14px;padding:12px 16px;background:var(--surface);border-radius:var(--radius);border:1px solid var(--border);';
        refreshBox.innerHTML = '<div style="font-weight:600;font-size:13px;margin-bottom:8px;">📚 Review these refresher challenges before retrying:</div>';
        refreshChs.forEach(function (rc) {
          const isDone = isChallengePassed(STATE, rc.id);
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:6px 0;font-size:13px;cursor:pointer;';
          row.innerHTML = '<span>' + (isDone ? '✅' : '📖') + '</span><span>' + esc(rc.title) + '</span>';
          row.onclick = function () {
            VIEW.trackId = 'foundation-exam';
            VIEW.challengeId = rc.id;
            renderApp();
          };
          refreshBox.appendChild(row);
        });
        card.appendChild(refreshBox);
      }
    }
  }

  if ((isCompleted || isShowingSolution) && challenge.solutionCode && challenge.type !== 'code' && challenge.type !== 'ts-code' && challenge.type !== 'react-code' && challenge.type !== 'css-code' && challenge.type !== 'html-code' && challenge.type !== 'dom-code' && challenge.type !== 'sql-code' && challenge.type !== 'node-code' && challenge.type !== 'php-code' && challenge.type !== 'go-code') {
    if (isShowingSolution) {
      const sandbox = document.createElement('div');
      sandbox.id = 'breakIt_' + challenge.id;
      sandbox.style.marginTop = '10px';
      const ta = document.createElement('textarea');
      ta.className = 'mono';
      ta.readOnly = true;
      ta.value = challenge.solutionCode;
      ta.style.width = '100%';
      ta.style.height = '100px';
      ta.style.padding = '8px';
      ta.style.background = 'var(--bg)';
      ta.style.color = 'var(--text)';
      ta.style.border = '1px solid var(--border)';
      ta.style.borderRadius = 'var(--radius)';
      ta.style.fontSize = '12px';
      ta.style.fontFamily = 'var(--mono)';
      sandbox.appendChild(ta);
      card.appendChild(sandbox);
    } else {
      const banner = document.createElement('div');
      banner.className = 'break-it-banner';
      banner.innerHTML = '<span class="icon">⚡</span><span>Challenge passed! <strong>Break it</strong> — edit the solution and see what breaks</span>';
      banner.onclick = function () {
        const existing = document.getElementById('breakIt_' + challenge.id);
        if (existing) {
          existing.style.display = existing.style.display === 'none' ? 'block' : 'none';
          return;
        }
        const sandbox = document.createElement('div');
        sandbox.id = 'breakIt_' + challenge.id;
        sandbox.style.marginTop = '10px';
        const ta = document.createElement('textarea');
        ta.className = 'mono';
        ta.value = challenge.solutionCode;
        assistEditor(ta, inferChallengeLang(challenge));
        ta.style.width = '100%';
        ta.style.height = '100px';
        ta.style.padding = '8px';
        ta.style.background = 'var(--bg)';
        ta.style.color = 'var(--text)';
        ta.style.border = '1px solid var(--border)';
        ta.style.borderRadius = 'var(--radius)';
        ta.style.fontSize = '12px';
        ta.style.fontFamily = 'var(--mono)';
        sandbox.appendChild(ta);
        card.appendChild(sandbox);
      };
      card.appendChild(banner);
    }
  }

  if (challenge.hints && challenge.hints.length > 0 && !isCompleted && !isShowingSolution) {
    let hintIndex = 0;
    const hintBtn = document.createElement('button');
    hintBtn.className = 'btn';
    hintBtn.textContent = '💡 Hint (' + hintIndex + '/' + challenge.hints.length + ')';
    hintBtn.style.marginTop = '10px';
    const box = document.createElement('div');
    box.className = 'hints-box';
    box.style.display = 'none';
    card.appendChild(box); // hint box sits above the button (button appended below)
    hintBtn.onclick = function () {
      if (hintIndex < challenge.hints.length) {
        box.style.display = 'block';
        const row = document.createElement('div');
        row.className = 'hint-row';
        row.textContent = (hintIndex + 1) + '. ' + challenge.hints[hintIndex];
        box.appendChild(row);
        hintIndex++;
        if (hintIndex < challenge.hints.length) {
          hintBtn.textContent = '💡 Hint (' + hintIndex + '/' + challenge.hints.length + ')';
        } else {
          hintBtn.textContent = '💡 All hints shown';
          hintBtn.disabled = true;
        }
      }
    };
    card.appendChild(hintBtn);
  }
}

function submitChallenge(challenge) {
  const ok = grade(challenge, PENDING_RESPONSE);
  recordAttempt(STATE, challenge.id, ok);

  if (ok) {
    STATE.testPhase[challenge.id] = 'complete';
    checkAchievements(STATE);
  } else {
    STATE.testFailedQs[challenge.id] = true;
  }

  setLastResult({ ok: ok, challengeId: challenge.id });
  renderApp();
}

// Expose sync on scroll for line numbers
document.addEventListener('scroll', function () {
  // handled per-editor
}, true);
