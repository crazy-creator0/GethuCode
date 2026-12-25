import { escHtml } from '../utils/dom.js';
import { isCoreComplete } from '../engine/core.js';
import { LANGUAGES } from '../data/constants.js';
import { VIEW } from '../engine/view-state.js';
import { STATE } from '../engine/app-context.js';
import { saveProgress } from '../engine/state.js';
import { currentGoal, goalStats } from '../data/roadmap.js';
import { renderApp } from './layout.js';

function langMeta(id){
  return LANGUAGES.find(l => l.id === id) || LANGUAGES[0];
}

export function renderTopbar(){
  const bar = document.createElement('div');
  bar.className = 'topbar';

  const left = document.createElement('div');
  left.className = 'topbar-left';
  left.innerHTML = '<button class="mobile-nav-toggle" id="mobileNavBtn" aria-label="Open menu" aria-expanded="' + (VIEW.mobileNavOpen ? 'true' : 'false') + '" aria-controls="sidebarNav">' + (VIEW.mobileNavOpen ? '✕' : '☰') + '</button><span class="topbar-title"><span class="dim">~/</span><span class="accent">GethuCode</span><span class="dim">.sh</span><span class="cursor-blink"></span></span>';
  bar.appendChild(left);

  const right = document.createElement('div');
  right.className = 'topbar-right';
  const goal = currentGoal();
  const stats = goal && goalStats(goal);
  const lang = langMeta(STATE.langPref);

  const langHtml = isCoreComplete(STATE) ? '<button class="lang-pill" id="langPillBtn" aria-label="Switch language. Current: ' + escHtml(lang.label) + '"><span class="lang-dot" style="background:' + lang.color + '"></span>' + escHtml(lang.label) + '</button>' : '';

  right.innerHTML = (stats ? '<span class="topbar-solved" title="Your roadmap: ' + stats.passed + ' of ' + stats.total + ' exercises">🗺 ' + stats.pct + '%<span class="sr-only"> of your roadmap done</span></span>' : '') +
    '<button class="topbar-btn" id="playgroundBtn" aria-label="Open code playground"><span class="icon">🔬</span><span class="label">Lab</span></button>' +
    '<button class="topbar-btn" id="themeToggleBtn" aria-pressed="' + (STATE.theme === 'dark' ? 'true' : 'false') + '" aria-label="Toggle ' + (STATE.theme === 'dark' ? 'light' : 'dark') + ' theme"><span class="icon">' + (STATE.theme === 'dark' ? '☀' : '☾') + '</span><span class="label">' + (STATE.theme === 'dark' ? 'Light' : 'Dark') + '</span></button>' +
    langHtml;
  bar.appendChild(right);

  setTimeout(() => {
    const btn = document.getElementById('langPillBtn');
    if (btn) btn.onclick = function(){ VIEW.showingLangSettings = true; renderApp(); };
    const navBtn = document.getElementById('mobileNavBtn');
    if (navBtn) navBtn.onclick = function(){ VIEW.mobileNavOpen = !VIEW.mobileNavOpen; renderApp(); };
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) themeBtn.onclick = function(){
      STATE.theme = STATE.theme === 'dark' ? 'light' : 'dark';
      themeBtn.setAttribute('aria-pressed', STATE.theme === 'dark' ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', 'Toggle ' + (STATE.theme === 'dark' ? 'light' : 'dark') + ' theme');
      saveProgress(STATE);
      renderApp();
    };
    const labBtn = document.getElementById('playgroundBtn');
    if (labBtn) labBtn.onclick = function(){ VIEW.showingPlayground = !VIEW.showingPlayground; renderApp(); };
  }, 0);

  return bar;
}
