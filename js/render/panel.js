import { guardLoops, guardHtml } from '../engine/loopGuard.js';
import { memoryStorage } from '../engine/previewStorage.js';
import { isCodeType } from '../data/codeTypes.js';
import { assistEditor } from './editorAssist.js';
import { LANGUAGES, TRACKS, TIER_LABELS, PYTHON_SUB_TRACKS } from '../data/constants.js';
import { escHtml } from '../utils/dom.js';
import { trapFocus, releaseFocus } from '../utils/focus.js';
import { VIEW } from '../engine/view-state.js';
import { STATE } from '../engine/app-context.js';
import { saveProgress } from '../engine/state.js';
import { pythonActivity, progressOf, isChallengePassed, isTrackComplete, trackStats, 
         trackChallenges, getNextTracks, nextPythonTracks,
         scheduleKnowledgeCheck, getKnowledgeCheckStats, isKnowledgeCheckComplete } from '../engine/core.js';
import { renderCapstone } from './capstone.js';
import { renderLesson } from './reader.js';
import { pyVizDoc, pyVizLoadingDoc } from './pyviz.js';
import { tracePython } from '../engine/executor.js';
import { renderChallenge } from './challenge.js';
import { exerciseCardHtml } from './exercise.js';
import { chapterOf, chapterTitle } from '../data/placement.js';
import { trackMastery, masteryCardHtml, masteryConfig } from './mastery.js';
import { openCodeLab, isCodeLabComplete } from './codelab.js';
import { renderApp } from './layout.js';
import { renderRoadmap, currentGoal } from './roadmap.js';
import { readyNote } from './readyNote.js';
import { labCounts } from '../engine/labs.js';
import { goalLanguage } from '../engine/drill.js';
import { oneEach } from '../engine/versions.js';

function langMeta(id){
  return LANGUAGES.find(l => l.id === id) || LANGUAGES[0];
}

// Short, plain descriptions for the learning map (the track data has longer ones).
const PY_MAP_TEXT = {
  'python-foundation': 'print, loops, lists, dicts, recursion, sorting. Told as one story: Kavi\'s tea kadai.',
  'python-core': 'Files, errors, classes, testing. Code that real teams write.',
  'python-extras': 'NumPy and Pandas: turn messy tables into answers. Good right after Foundations.',
  'python-web': 'Build a backend that other apps can talk to.',
  'python-polyglot': 'See the same ideas in other languages.'
};

/** Python home: one Continue button and the learning map. */
function renderPythonHome(){
  const div = document.createElement('div');
  div.className = 'gc-home';
  const ids = PYTHON_SUB_TRACKS.filter(function(id){ return PY_MAP_TEXT[id] && TRACKS.some(function(t){ return t.id === id; }); });
  const [current] = nextPythonTracks(STATE);
  const rows = ids.map(function(id, i){
    const t = TRACKS.find(function(x){ return x.id === id; });
    const st = trackStats(STATE, id);
    const done = isTrackComplete(STATE, id);
    const score = trackMastery(trackChallenges(id), key => isChallengePassed(STATE, key), null, id);
    const labs = labCounts(STATE, id);
    let state = done ? 'done' : 'open';
    if (current === t) state = 'now';
    const name = t.name.replace(/^Python:\s*/, '');
    const tag = state === 'now' ? 'You are here' : state === 'done' ? 'Practice complete' : 'Open';
    const mark = state === 'done' ? '✓' : String(i + 1);
    return '<li class="gc-stage gc-' + state + '">' +
      '<span class="gc-dot" aria-hidden="true">' + mark + '</span>' +
      '<div class="gc-stage-card">' +
        '<div class="gc-stage-main">' +
          '<div class="gc-stage-top"><span class="gc-stage-name">' + escHtml(name) + '</span><span class="gc-tag">' + tag + '</span></div>' +
          '<div class="gc-stage-desc">' + escHtml(PY_MAP_TEXT[id]) + '</div>' +
        '</div>' +
        '<div class="gc-stage-side">' +
          (score ? `<span class="gc-count">${score.mastered ? (id === 'python-extras' ? '🏆 Exercises mastered' : '🏆 Mastered') : 'Mastery'} · ${score.overall}%</span>` : '') +
          (labs ? '<span class="gc-count">' + labs.done + ' of ' + labs.total + ' labs</span>' : '') +
          (st.total ? '<span class="gc-count">' + st.passed + ' of ' + st.total + ' challenges</span>' : '') +
          ('<button class="gc-btn gc-btn-ghost" data-lesson="' + id + '">Read</button>' +
            (st.total ? '<button class="gc-btn gc-btn-ghost" data-track="' + id + '">Challenges</button>' : '')) +
        '</div>' +
      '</div></li>';
  }).join('');
  const cs = current && trackStats(STATE, current.id);
  const { tried, periods, review } = pythonActivity(STATE);
  const activity = tried ? `<section class="py-activity" aria-label="Python practice history">
    <h2>Practice history</h2>
    <div class="py-weeks">${periods.map(({ attempts, passed }, i) =>
      `<div><strong>${i ? 'Previous 7 days' : 'Last 7 days'}</strong>
       <span>${attempts ? `${passed} of ${attempts} attempts passed · ${Math.round(100 * passed / attempts)}%` : 'No recorded attempts'}</span></div>`
    ).join('')}</div>
    <small>Counts repeat attempts from saved Python history on this device, including shared labs.</small>
    ${review.length ? '<h3>Try these again</h3>' : ''}
    ${review.map(c => `<button class="btn outline" data-review="${escHtml(c.id)}" data-track="${escHtml(c.track)}">${escHtml(c.title)} · ${c.attempts} ${c.attempts === 1 ? 'attempt' : 'attempts'} →</button>`).join('')}
  </section>` : '';
  div.innerHTML =
    '<section class="gc-hero">' +
      '<div class="gc-hero-main">' +
        (current ? '<div class="gc-kicker">Vanakkam! Pick up where you left off</div>' +
        '<h1 class="gc-hero-title">' + escHtml(current.name.replace(/^Python:\s*/, 'Python ')) + '</h1>' +
        '<div class="gc-hero-sub">' + cs.passed + ' of ' + cs.total + ' challenges done · read a little, run the code, then try a challenge</div>' +
        '<div class="gc-bar"><div style="width:' + cs.pct + '%"></div></div>' +
        '<button class="gc-btn gc-btn-run" data-lesson="' + current.id + '">Continue →</button>' :
          '<h1 class="gc-hero-title">Python map complete</h1><div class="gc-hero-sub">All required practice is complete. Open Challenges to review your mastery scores and take the independent assessments.</div>') +
      '</div>' +
      '<div class="gc-hero-side">' +
        '<div class="gc-stat"><b>' + tried + '</b><span>challenges tried</span></div>' +
        '<div class="gc-tipcard"><b>How it works</b><span>Read a chapter, run its examples and try the linked challenges. Local practice is self-checked.</span></div>' +
      '</div>' +
    '</section>' +
    activity + '<section class="gc-map" aria-label="Your Python map">' +
      '<h2 class="gc-h2">Your Python map <span>Everything is open. The best order: Foundations, then Core or Data Science, then Web &amp; APIs.</span></h2>' +
      '<ol class="gc-stages">' + rows +
      '</ol>' +
      '<button class="gc-btn gc-btn-run" data-lesson="python-reasoning">Explain the Result · Open the Python book</button> ' +
      '<a class="gc-btn gc-btn-ghost" href="./backend/visual-sql.html" target="_blank" rel="noopener">SQL visualizer ↗</a> ' +
      '<button class="gc-btn gc-btn-ghost" data-lesson="python-summarizer">Open visual reference</button>' +
    '</section>';
  setTimeout(function(){
    div.querySelectorAll('[data-lesson]').forEach(function(b){ b.onclick = function(){ VIEW.lessonId = b.dataset.lesson; VIEW.chapterIdx = null; VIEW.trackId = null; VIEW.challengeId = null; renderApp(); }; });
    div.querySelectorAll('[data-track]').forEach(function(b){ b.onclick = function(){ VIEW.trackId = b.dataset.track; VIEW.lessonId = null; VIEW.challengeId = b.dataset.review || null; renderApp(); }; });
  }, 0);
  return div;
}

function renderEmptyState(){
  const div = document.createElement('div');
  div.className = 'empty-state';
  const hasStarted = STATE.progress && Object.keys(STATE.progress).length > 0;
  
  if (!hasStarted) {
    div.innerHTML =
      '<div class="welcome-hero">' +
        '<div class="welcome-glyph">&gt;_</div>' +
        '<h1 class="welcome-title">GethuCode</h1>' +
        '<p class="welcome-sub">Your journey from zero to full-stack production developer</p>' +
        '<div class="welcome-path">' +
          '<span class="welcome-step active">HTML</span><span class="welcome-arrow">→</span>' +
          '<span class="welcome-step">CSS</span><span class="welcome-arrow">→</span>' +
          '<span class="welcome-step">JS</span><span class="welcome-arrow">→</span>' +
          '<span class="welcome-step">TS</span><span class="welcome-arrow">→</span>' +
          '<span class="welcome-step">React</span>' +
        '</div>' +
      '</div>' +
      '<div class="welcome-sections">' +
        '<div class="welcome-card">' +
          '<div class="welcome-card-icon">📖</div>' +
          '<h2 class="welcome-card-title">Interactive Tutorials</h2>' +
          '<p>Read, edit live code, and watch it render in real-time. Each chapter has knowledge checks.</p>' +
        '</div>' +
        '<div class="welcome-card">' +
          '<div class="welcome-card-icon">⚡</div>' +
          '<h2 class="welcome-card-title">Code Challenges</h2>' +
          '<p>200+ coding challenges, auto-graded in your browser (JavaScript, CSS and real Python). Spot the bug, write the function, pass the test.</p>' +
        '</div>' +
        '<div class="welcome-card">' +
          '<div class="welcome-card-icon">🎯</div>' +
          '<h2 class="welcome-card-title">Capstone Audit</h2>' +
          '<p>Find 8 planted vulnerabilities across 4 real-world code files. Graduate only when you find them all.</p>' +
        '</div>' +
      '</div>' +
      '<div class="welcome-first-code">' +
        '<h2 class="welcome-section-title">Write your <em>first</em> line of HTML</h2>' +
        '<p>Type in the box below. It renders instantly in the preview.</p>' +
        '<div class="first-code-layout">' +
          '<div class="first-code-editor">' +
            '<div class="first-code-header">index.html</div>' +
            '<textarea id="firstCodeTextarea" class="first-code-textarea" spellcheck="false">&lt;h1&gt;Hello, World!&lt;/h1&gt;</textarea>' +
          '</div>' +
          '<div class="first-code-preview">' +
            '<div class="first-code-header">Live Preview</div>' +
            '<iframe class="first-code-output" id="firstCodeOutput" title="Live preview" sandbox="" style="width:100%;border:0;background:#fff;min-height:140px"></iframe>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="welcome-actions">' +
        '<button class="btn primary welcome-start-btn" id="startJourneyBtn">Start Learning Journey →</button>' +
      '</div>';
    setTimeout(function(){
      const ta = document.getElementById('firstCodeTextarea');
      const output = document.getElementById('firstCodeOutput');
      if (ta && output) {
        // Render the learner's HTML for real (it used to show the raw tags). sandbox="" blocks scripts.
        const render = function() {
          output.srcdoc = '<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;margin:12px;color:#111">' + ta.value + '</body></html>';
        };
        render();
        ta.oninput = render;
        ta.onkeydown = function(e) {
          if (e.key === 'Tab') {
            e.preventDefault();
            const start = ta.selectionStart, end = ta.selectionEnd;
            ta.value = ta.value.substring(0, start) + '  ' + ta.value.substring(end);
            ta.selectionStart = ta.selectionEnd = start + 2;
            render();
          }
        };
      }
      const btn = document.getElementById('startJourneyBtn');
      if(btn) btn.onclick = function(){ 
        VIEW.lessonId = 'html'; 
        VIEW.trackId = null; 
        VIEW.challengeId = null; 
        renderApp(); 
      };
    }, 0);
    return div;
  }
  
  const next = getNextTracks(STATE);
  let nextHtml = '';
  if (next.length > 0){
    nextHtml = '<div class="sub" style="margin-top:14px;font-weight:600;color:var(--text-muted);">Available to start:</div>';
    next.forEach(function(t){
      nextHtml += '<div class="tree-track" style="display:inline-flex;margin:4px;padding:6px 14px;cursor:pointer;" data-track="' + t.id + '" role="button" tabindex="0">' + escHtml(t.name) + '</div>';
    });
  }
  div.innerHTML = '<div class="glyph">&gt;_</div><div>Pick a track from the sidebar to start solving.</div>' + nextHtml;
  if (next.length > 0){
    setTimeout(function(){
      div.querySelectorAll('[data-track]').forEach(function(el){
        function pickTrack() { VIEW.trackId = el.dataset.track; renderApp(); }
        el.onclick = pickTrack;
        el.onkeydown = function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickTrack(); } };
      });
    }, 0);
  }
  return div;
}

/** A track that is a lesson without exercises. */
function renderLessonOnly(track){
  const box = document.createElement('div');
  box.className = 'empty-state';
  box.innerHTML = '<div class="glyph">📖</div><div>' + escHtml(track.name) + ' is a lesson to read and try.</div><button type="button" class="btn primary">Open the lesson</button>';
  box.querySelector('button').onclick = function () { VIEW.trackId = null; VIEW.lessonId = track.id; VIEW.chapterIdx = null; renderApp(); };
  return box;
}

function renderConnectivityBanner(track) {
  const ctx = track.context;
  if (!ctx) return null;

  const banner = document.createElement('div');
  banner.className = 'connectivity-banner';

  const tierLabel = track.id === 'ai-work' || track.id === 'solo' ? 'For every roadmap' : track.branch === 'foundation' && track.tier === 3 ? 'Frontend at work' : TIER_LABELS[track.tier] || ('Tier ' + track.tier);

  banner.innerHTML =
    '<div class="conn-tier-label">' + escHtml(tierLabel) + '</div>' +
    '<div class="conn-analogy">' + escHtml(ctx.analogy) + '</div>' +
    '<div class="conn-grid">' +
      '<div class="conn-item">' +
        '<div class="conn-item-head"><span class="conn-icon">🤔</span> Why now?</div>' +
        '<div class="conn-item-body">' + escHtml(ctx.why) + '</div>' +
      '</div>' +
      '<div class="conn-item">' +
        '<div class="conn-item-head"><span class="conn-icon">🔗</span> How it connects</div>' +
        '<div class="conn-item-body">' + escHtml(ctx.connects) + '</div>' +
      '</div>' +
      '<div class="conn-item">' +
        '<div class="conn-item-head"><span class="conn-icon">➡️</span> What comes next</div>' +
        '<div class="conn-item-body">' + escHtml(ctx.leadsTo) + '</div>' +
      '</div>' +
      '<div class="conn-item conn-realworld">' +
        '<div class="conn-item-head"><span class="conn-icon">🌍</span> Real-world use</div>' +
        '<div class="conn-item-body">' + escHtml(ctx.realWorld) + '</div>' +
      '</div>' +
    '</div>';

  return banner;
}

function renderBackendBridge(track, onContinue) {
  const overlay = document.createElement('div');
  overlay.className = 'backend-bridge-overlay';

  overlay.innerHTML =
    '<div class="backend-bridge-card">' +
      '<div class="bridge-emoji">🍳</div>' +
      '<h2 class="bridge-title">Welcome to the Backend</h2>' +
      '<p class="bridge-subtitle">The frontend is the part users <em>see</em>.<br>The backend is the part that <em>works</em> behind it.</p>' +
      '<div class="bridge-model">' +
        '<div class="bridge-layer bridge-frontend">' +
          '<span class="bridge-layer-icon">🖥</span>' +
          '<div><strong>Frontend</strong><br><span class="bridge-layer-desc">React / Vue / Angular — runs in the browser, shows data</span></div>' +
        '</div>' +
        '<div class="bridge-arrow">↕ HTTP Requests &amp; Responses</div>' +
        '<div class="bridge-layer bridge-backend">' +
          '<span class="bridge-layer-icon">⚙️</span>' +
          '<div><strong>Backend (you\'re here now)</strong><br><span class="bridge-layer-desc">Python / Node.js / Java / PHP / Go / C# / Ruby / Kotlin / Swift / Rust — runs on a server, processes logic</span></div>' +
        '</div>' +
        '<div class="bridge-arrow">↕ SQL Queries</div>' +
        '<div class="bridge-layer bridge-db">' +
          '<span class="bridge-layer-icon">🗄</span>' +
          '<div><strong>Database (SQL)</strong><br><span class="bridge-layer-desc">PostgreSQL / MySQL — stores data permanently</span></div>' +
        '</div>' +
      '</div>' +
      '<p class="bridge-note">💡 New to programming? Start with the basics of your language first. The roadmap shows the order.</p>' +
      '<button class="btn primary bridge-btn" id="bridgeContinueBtn">I understand — let\'s go ➡</button>' +
    '</div>';

  trapFocus(overlay);

  const btn = overlay.querySelector('#bridgeContinueBtn');
  if (btn) btn.onclick = function() {
    releaseFocus();
    overlay.remove();
    if (onContinue) onContinue();
  };

  return overlay;
}

var trackCodeLabMap = {
  'html': 'hamburger-menu',
  'jscore': 'custom-promise-all'
};

var codelabNames = {
  'hamburger-menu': 'Hamburger Menu',
  'custom-promise-all': 'Custom Promise.all()'
};

var codelabDescs = {
  'hamburger-menu': 'Build a responsive hamburger menu with semantic HTML and ARIA accessibility attributes.',
  'custom-promise-all': 'Implement Promise.all() from scratch to understand async coordination.'
};

function renderTrackOverview(track, chs) {
  const div = document.createElement('div');
  div.className = 'track-overview';

  // ── Backend Bridge: show once when learner first opens a backend track
  if (track.tier === 3 && track.branch === 'advanced' && track.parent !== 'python') {
    const bridgeKey = '_bridge_seen_' + track.tier;
    if (!STATE[bridgeKey]) {
      STATE[bridgeKey] = true;
      saveProgress(STATE);
      setTimeout(function() {
        const bridge = renderBackendBridge(track, function() { /* already dismissed */ });
        document.body.appendChild(bridge);
      }, 120);
    }
  }

  const heading = document.createElement('h1');
  heading.className = 'track-h1';
  heading.textContent = track.name;
  div.appendChild(heading);

  const note = readyNote(track.id);
  if (note) div.appendChild(note);

  // ── Connectivity banner
  const banner = renderConnectivityBanner(track);
  if (banner) div.appendChild(banner);

  // ── Language-specific badge for universal tracks
  var langPref = STATE.langPref;
  var isUniversal = ['polyglot-survey','sql','testing','devops','security'].indexOf(track.id) !== -1;
  var langNote = '';
  if (isUniversal && langPref && chs.length > 0 && chs[0].lang) {
    var lm = langMeta(langPref);
    langNote = '<span class="ch-lang-badge" style="background:' + lm.color + ';font-size:10px;padding:2px 8px;">' + escHtml(lm.label) + '-specific</span>';
  }

  // Skill-weighted mastery and the next recommended exercise.
  const mCfg = masteryConfig(track.id);
  if (mCfg) {
    const mWrap = document.createElement('div');
    mWrap.innerHTML = masteryCardHtml(trackMastery(chs, id => isChallengePassed(STATE, id), mCfg.capstone, track.id));
    div.appendChild(mWrap.firstChild);
  }

  // ── Challenge list
  const listWrap = document.createElement('div');
  listWrap.className = 'track-challenge-list';

  const listHeader = document.createElement('div');
  listHeader.className = 'track-challenge-list-header';
  const st = trackStats(STATE, track.id);
  listHeader.innerHTML =
    '<span>📋 Challenges' + langNote + '</span>' +
    '<span class="track-challenge-progress">' + st.passed + ' / ' + st.total + ' solved</span>';
  listWrap.appendChild(listHeader);

  const listItems = document.createElement('div');
  listItems.style.cssText = 'display:flex; flex-direction:column; gap:6px;';

  // Python tracks: exercises grouped by chapter, one question card each (like W3Schools exercises).
  // Exercises with a chapter in their id are grouped by chapter; the rest go in a last "More practice" group.
  const grouped = chs.some(function(c){ return chapterOf(c, track.id) !== null; });
  if (grouped) {
    listItems.className = 'ex-groups';
    listItems.style.cssText = '';
    const groups = [];
    chs.forEach(function(c){
      const n = track.parent === 'python' && c.assessment ? 'assessment' : chapterOf(c, track.id) ?? 'more';
      let g = groups.find(function(x){ return x.n === n; });
      if (!g) { g = { n: n, items: [] }; groups.push(g); }
      g.items.push(c);
    });
    let num = 0;
    groups.forEach(function(g){
      const count = progressOf(STATE, g.items);
      const sec = document.createElement('section');
      sec.className = 'ex-group';
      let heading;
      if (g.n === 'assessment') heading = 'Independent assessment';
      else if (g.n === 'more') heading = track.parent === 'python' ? 'Practice' : 'More practice · real-world quizzes';
      else {
        const title = chapterTitle(track.id, g.n);
        heading = `Chapter ${g.n}${title ? ` · ${title}` : ''}`;
      }
      sec.innerHTML = '<h2 class="ex-group-head"><span>' + escHtml(heading) + '</span>' +
        '<span class="ex-group-count">' + count.passed + ' of ' + count.total + ' done</span></h2>';
      const grid = document.createElement('div');
      grid.className = 'ex-grid';
      g.items.forEach(function(c){
        num++;
        const passed = isChallengePassed(STATE, c.id);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'ex-card' + (passed ? ' ex-card-done' : '');
        card.setAttribute('data-cid', c.id);
        card.innerHTML = exerciseCardHtml(c, 'Exercise ' + num, passed);
        grid.appendChild(card);
      });
      sec.appendChild(grid);
      listItems.appendChild(sec);
    });
  }

  if (!grouped) chs.forEach(function(c, idx) {
    const passed = isChallengePassed(STATE, c.id);
    const row = document.createElement('div');
    row.className = 'tree-track ch-row' + (passed ? ' ch-row-done' : '');
    row.setAttribute('data-cid', c.id);
    row.setAttribute('role', 'button');
    row.setAttribute('tabindex', '0');
    row.setAttribute('aria-label', c.title + (passed ? ' (passed)' : ''));
    var langBadge = c.lang && c.lang !== 'javascript' && c.lang !== 'js' ? '<span class="ch-lang-badge" style="background:' + (langMeta(c.lang).color || 'var(--accent-dim)') + '">' + escHtml(c.lang.toUpperCase()) + '</span>' : '';
    row.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;">' +
        '<span class="ch-num">' + (idx + 1) + '</span>' +
        '<span style="font-weight:500;">' + escHtml(c.title) + '</span>' +
        langBadge +
      '</div>' +
      '<span class="badge ' + (passed ? 'pass' : '') + '">' + (passed ? '✓ Passed' : c.difficulty || 'medium') + '</span>';
    listItems.appendChild(row);
  });

  listWrap.appendChild(listItems);
  div.appendChild(listWrap);

  // ── Code Lab project (one per track)
  var codelabId = trackCodeLabMap[track.id];
  if (codelabId) {
    var labWrap = document.createElement('div');
    labWrap.className = 'codelab-track-section';
    var done = isCodeLabComplete(codelabId);
    labWrap.innerHTML =
      '<div class="codelab-track-header">🔧 Code Lab — <strong>' + escHtml(codelabNames[codelabId] || codelabId) + '</strong></div>' +
      '<div class="codelab-track-desc">' + escHtml(codelabDescs[codelabId] || 'Build a real project step by step') + '</div>' +
      '<button class="codelab-track-btn" id="startCodelabBtn">' + (done ? '🔄 Review Project' : '▶ Start Project') + '</button>' +
      (done ? '<span style="color:#4ade80;font-size:11px;margin-left:8px;">✓ Completed</span>' : '');
    div.appendChild(labWrap);
  }

  // ── Practice Knowledge Check button ──────────────────────
  var kcStats = getKnowledgeCheckStats(STATE, track.id);
  var kcComplete = isKnowledgeCheckComplete(STATE, track.id);
  var kcSection = document.createElement('div');
  kcSection.style.cssText = 'margin-top:16px;padding:12px 16px;background:var(--surface2);border-radius:8px;border:1px solid var(--border);';
  kcSection.innerHTML =
    '<div style="font-weight:600;margin-bottom:4px;">📚 Knowledge Check</div>' +
    '<div style="font-size:12px;color:var(--text-dim);">Reinforce your understanding with concept review questions' +
      (kcStats.total > 0 ? ' (' + kcStats.passed + '/' + kcStats.total + ' passed)' : '') +
    '</div>' +
    '<div style="display:flex;gap:8px;align-items:center;margin-top:6px;">' +
      '<button class="btn primary" id="practiceKcBtn" style="font-size:12px;padding:6px 14px;">' + (kcComplete ? '🔄 Review Questions' : '▶ Practice Knowledge Check') + '</button>' +
      (kcComplete && kcStats.total > 0 ? '<span style="color:#4ade80;font-size:11px;">✅ Ready for Exam</span>' : '') +
    '</div>';
  div.appendChild(kcSection);

  // ── Python Animation Summary ───────────────────────────────
  if (track.id.startsWith('python-')) {
    var summarySection = document.createElement('div');
    summarySection.style.cssText = 'margin-top:16px;padding:12px 16px;background:var(--surface2);border-radius:8px;border:1px solid var(--accent);';
    summarySection.innerHTML = 
      '<div style="font-weight:600;margin-bottom:4px;color:var(--accent);">⚗️ Python Animation Summary</div>' +
      '<div style="font-size:12px;color:var(--text-dim);">Review all chapters with interactive visual animations.</div>' +
      '<div style="display:flex;gap:8px;align-items:center;margin-top:6px;">' +
        '<a href="languages/python/lesson/animlab_designs.html" target="_blank" class="btn outline" style="font-size:12px;padding:6px 14px;text-decoration:none;">▶ View Summary</a>' +
      '</div>';
    div.appendChild(summarySection);
  }

  setTimeout(function() {
    div.querySelectorAll('[data-cid]').forEach(function(el) {
      function openChallenge() {
        VIEW.challengeId = el.getAttribute('data-cid');
        renderApp();
      }
      el.onclick = openChallenge;
      el.onkeydown = function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openChallenge();
        }
      };
    });
    var codelabBtn = document.getElementById('startCodelabBtn');
    if (codelabBtn) {
      codelabBtn.onclick = function() {
        var id = trackCodeLabMap[track.id];
        if (id) openCodeLab(id);
      };
    }
    var practiceKcBtn = document.getElementById('practiceKcBtn');
    if (practiceKcBtn) {
      practiceKcBtn.onclick = function() {
        scheduleKnowledgeCheck(STATE, track.id);
        if (chs.length > 0) {
          VIEW.challengeId = chs[0].id;
        }
        renderApp();
      };
    }
  }, 0);

  return div;
}

function renderPlayground() {
  const wrap = document.createElement('div');
  wrap.className = 'playground-wrap';

  wrap.innerHTML =
    '<div class="playground-header">' +
      '<h1 class="playground-title">🔬 Code Lab</h1>' +
      '<p class="playground-subtitle">Experiment with HTML, CSS and JavaScript, and see the result while you type. Python runs step by step.</p>' +
    '</div>' +
    '<div class="playground-mode-toggle" style="margin-bottom:16px; display:flex; gap:12px;">' +
      '<button id="pgModeWeb" class="playground-tab active" style="flex:1">Frontend Web</button>' +
      '<button id="pgModePy" class="playground-tab" style="flex:1">Python (step by step)</button>' +
    '</div>' +
    '<div class="playground-layout">' +
      '<div class="playground-editor-pane">' +
        '<div class="playground-tabs" id="pgWebTabs">' +
          '<button class="playground-tab active" data-tab="html">HTML</button>' +
          '<button class="playground-tab" data-tab="css">CSS</button>' +
          '<button class="playground-tab" data-tab="js">JavaScript</button>' +
        '</div>' +
        '<div class="playground-tabs" id="pgPyTabs" style="display:none; justify-content:flex-end;">' +
          '<button id="pgRunPyBtn" style="background:#a6e3a1; color:#11111b; border:none; border-radius:6px; padding:6px 16px; cursor:pointer; font-weight:bold; font-family:sans-serif;">▶ Run Code</button>' +
        '</div>' +
        '<div class="playground-editor-area">' +
          '<textarea id="playgroundHtml" aria-label="Your HTML" class="playground-textarea" spellcheck="false"><div class="card">\n  <h2>Hello from the Lab</h2>\n  <p>Edit this HTML, CSS, or JS to experiment.</p>\n  <button id="labBtn">Click me</button>\n</div></textarea>' +
          '<textarea id="playgroundCss" aria-label="Your CSS" class="playground-textarea" spellcheck="false" style="display:none">.card {\n  padding: 24px;\n  border-radius: 12px;\n  background: linear-gradient(135deg, #667eea, #764ba2);\n  color: white;\n  font-family: sans-serif;\n  max-width: 400px;\n}\nh2 { margin-top: 0; }\nbutton {\n  padding: 8px 20px;\n  border: none;\n  border-radius: 6px;\n  background: rgba(255,255,255,0.2);\n  color: white;\n  cursor: pointer;\n}</textarea>' +
          '<textarea id="playgroundJs" aria-label="Your JavaScript" class="playground-textarea" spellcheck="false" style="display:none">document.getElementById("labBtn").addEventListener("click", function() {\n  alert("You clicked the lab button!");\n});</textarea>' +
          '<textarea id="playgroundPy" aria-label="Your Python" class="playground-textarea" spellcheck="false" style="display:none; "># Real Python. Press Run, then walk through it step by step.\n\njar = ["🍬", "🍭"]\nprint("Jar has items:", len(jar))\n\njar.append("🍫")\n\nmy_set = set(["🍎", "🍎", "🍌"])\n</textarea>' +
        '</div>' +
      '</div>' +
      '<div class="playground-preview-pane">' +
        '<div class="playground-preview-header">Live Preview</div>' +
        '<iframe class="playground-iframe" id="playgroundIframe" title="Live preview" sandbox="allow-scripts allow-modals allow-forms"></iframe>' +
      '</div>' +
    '</div>';

  setTimeout(function() {
    const htmlTa = document.getElementById('playgroundHtml');
    const cssTa = document.getElementById('playgroundCss');
    const jsTa = document.getElementById('playgroundJs');
    const pyTa = document.getElementById('playgroundPy');
    const iframe = document.getElementById('playgroundIframe');
    const btnWeb = document.getElementById('pgModeWeb');
    const btnPy = document.getElementById('pgModePy');
    const webTabs = document.getElementById('pgWebTabs');
    const pyTabs = document.getElementById('pgPyTabs');
    const runPyBtn = document.getElementById('pgRunPyBtn');
    assistEditor(pyTa, 'python', pyTabs);
    for (const editor of [htmlTa, cssTa, jsTa]) assistEditor(editor, 'web');
    
    let previewTimer = null;
    let mode = 'web'; // 'web' or 'py'

    /** Real Python, step by step, as in the lessons. Lines like "# input: 5" answer input(). */
    function runPython() {
      const code = pyTa.value;
      const inputs = [...code.matchAll(/^# input: ?(.*)$/gm)].map(function (m) { return m[1]; });
      iframe.dataset.vizFill = '1';
      iframe.srcdoc = pyVizLoadingDoc({ page: true });
      iframe.gcRetry = runPython;
      runPyBtn.disabled = true;
      tracePython(code, inputs, 15000, []).then(function (result) {
        runPyBtn.disabled = false;
        if (iframe.isConnected && mode === 'py') iframe.srcdoc = pyVizDoc(code, result, { page: true });
      });
    }

    function renderPlaygroundPreview() {
      if (mode === 'web') {
        delete iframe.dataset.vizFill;
        const html = htmlTa ? htmlTa.value : '';
        const css = cssTa ? cssTa.value : '';
        const js = jsTa ? jsTa.value : '';
        iframe.srcdoc = '<!DOCTYPE html><html><head>' + memoryStorage + '<style>' + css + '</style></head><body>' + guardHtml(html) + '<script>' + guardLoops(js) + '<\/script></body></html>';
      } else if (mode === 'py') {
        runPython();
      }
    }

    const inputs = [htmlTa, cssTa, jsTa];
    inputs.forEach(function(ta) {
      if (ta) ta.addEventListener('input', function() { clearTimeout(previewTimer); previewTimer = setTimeout(renderPlaygroundPreview, 350); });
    });

    if (runPyBtn) {
        runPyBtn.addEventListener('click', function() {
            if (mode === 'py') renderPlaygroundPreview();
        });
    }

    // Mode switching
    btnWeb.onclick = function() {
      mode = 'web';
      btnWeb.classList.add('active');
      btnPy.classList.remove('active');
      webTabs.style.display = 'flex';
      pyTabs.style.display = 'none';
      
      // show active web tab
      const activeTab = webTabs.querySelector('.active').dataset.tab;
      document.getElementById('playgroundHtml').style.display = activeTab==='html'?'':'none';
      document.getElementById('playgroundCss').style.display = activeTab==='css'?'':'none';
      document.getElementById('playgroundJs').style.display = activeTab==='js'?'':'none';
      
      pyTa.style.display = 'none';
      renderPlaygroundPreview();
    };

    btnPy.onclick = function() {
      mode = 'py';
      btnPy.classList.add('active');
      btnWeb.classList.remove('active');
      webTabs.style.display = 'none';
      pyTabs.style.display = 'flex';
      
      htmlTa.style.display = 'none';
      cssTa.style.display = 'none';
      jsTa.style.display = 'none';
      pyTa.style.display = '';
      renderPlaygroundPreview();
    };

    // Tab switching within Web mode
    webTabs.querySelectorAll('.playground-tab').forEach(function(tab) {
      tab.onclick = function() {
        if (mode !== 'web') return;
        webTabs.querySelectorAll('.playground-tab').forEach(function(t) { t.classList.remove('active'); });
        tab.classList.add('active');
        const tabName = tab.dataset.tab;
        wrap.querySelectorAll('.playground-textarea').forEach(function(ta) {
          if (ta.id !== 'playgroundPy') {
             ta.style.display = ta.id === 'playground' + tabName.charAt(0).toUpperCase() + tabName.slice(1) ? '' : 'none';
          }
        });
      };
    });

    renderPlaygroundPreview();
  }, 0);

  return wrap;
}

export function renderPanel(){
  const panel = document.createElement('div');
  panel.className = 'panel';
  panel.id = 'mainPanel';
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Main content');
  const inner = document.createElement('div');
  inner.className = 'panel-inner';

  if (VIEW.showingPlayground){
    panel.style.padding = '0';
    panel.style.overflowY = 'auto';
    panel.appendChild(renderPlayground());
    return panel;
  }

  if (VIEW.lessonId){
    panel.style.padding = '0';
    panel.style.overflowY = 'auto';
    panel.appendChild(renderLesson(VIEW.lessonId));
    return panel;
  }

  if (!VIEW.trackId){
    // Home is the roadmap. Python learners keep their "continue" hero and practice history around it.
    const goal = currentGoal();
    if (STATE.langPref === 'python' && (!goal || goal.id === 'python' || goal.id === 'data')) {
      const home = renderPythonHome();
      home.classList.add('with-roadmap');
      const hero = home.querySelector('.gc-hero');
      home.insertBefore(renderRoadmap(), hero ? hero.nextSibling : home.firstChild);
      inner.appendChild(home);
    } else {
      inner.appendChild(renderRoadmap());
    }
    panel.appendChild(inner);
    return panel;
  }

  if (VIEW.trackId === '__capstone__'){
    inner.appendChild(renderCapstone());
    panel.appendChild(inner);
    return panel;
  }

  const track = TRACKS.find(function(t){ return t.id === VIEW.trackId; });
  const chs = oneEach(STATE, trackChallenges(track.id), goalLanguage(currentGoal()?.id), VIEW.challengeId);
  if (chs.length === 0){
    inner.appendChild(renderLessonOnly(track));
    panel.appendChild(inner);
    return panel;
  }

  if (!VIEW.challengeId){
    inner.appendChild(renderTrackOverview(track, chs));
    panel.appendChild(inner);
    return panel;
  }
  const challenge = chs.find(function(c){ return c.id === VIEW.challengeId; }) || chs[0];
  if (isCodeType(challenge.type)) {
    panel.classList.add('split-mode');
    panel.style.padding = '0';
    inner.style.maxWidth = '100%';
    inner.style.height = '100%';
    inner.style.display = 'flex';
    inner.style.flexDirection = 'column';
  }
  inner.appendChild(renderChallenge(track, chs, challenge));
  panel.appendChild(inner);
  return panel;
}
