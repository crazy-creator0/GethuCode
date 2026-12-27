
import { LANGUAGES, TRACKS } from '../data/constants.js';
import { CHALLENGES } from '../data/catalog.js';
import { getAllChallenges, resolveTrackId } from '../data/challengeLoader.js';
import { validateStateImport } from '../utils/validate.js';
import { escHtml } from '../utils/dom.js';
import { showToast } from '../utils/toast.js';
import { BYPASS, setBypass, saveBypass } from '../engine/bypass.js';
import { VIEW } from '../engine/view-state.js';
import { STATE } from '../engine/app-context.js';
import { saveProgress, damagedSave, damagedText, releaseDamagedSave, closeDamagedNotice } from '../engine/state.js';
import { openReport } from './report.js';
import { makeBackup, restoreBackup } from '../engine/backup.js';
import { checkTierUnlocks } from '../engine/core.js';
import { renderLangPicker } from './langpicker.js';
import { renderTopbar } from './topbar.js';
import { renderBypassBar, renderSidebar, SCROLL_POSITIONS, updateSidebarChapters } from './sidebar.js';
import { renderPanel } from './panel.js';
import { renderVictoryPathScreen } from './victory.js';
import { announce } from '../utils/focus.js';

export function langMeta(id){
  return LANGUAGES.find(l => l.id === id) || LANGUAGES[0];
}

export { updateSidebarChapters };

export var esc = escHtml;

let _lastRenderError = null;

window.__showErrors = function() {
  if (_lastRenderError) {
    console.log('=== Last Render Error ===');
    console.error(_lastRenderError);
    alert('Render error: ' + _lastRenderError.message + '\n\nCheck console for stack trace.');
  } else {
    console.log('No render errors recorded.');
    alert('No render errors recorded.');
  }
};

function renderAppError(error) {
  const container = document.createElement('div');
  container.className = 'fatal-error';
  container.innerHTML =
    '<div class="fatal-error-card">' +
      '<div class="fatal-error-icon">💥</div>' +
      '<h2 class="fatal-error-title">Render Error</h2>' +
      '<p class="fatal-error-msg">' + esc(error.message || 'Unknown error') + '</p>' +
      '<pre class="fatal-error-stack">' + esc(error.stack || '') + '</pre>' +
      '<div class="fatal-error-actions">' +
        '<button class="btn primary" id="fatalRetryBtn">↻ Retry</button>' +
      '</div>' +
    '</div>';
  setTimeout(function() {
    const retryBtn = document.getElementById('fatalRetryBtn');
    if (retryBtn) retryBtn.onclick = function() { renderApp(); };
  }, 0);
  return container;
}

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function() {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}

/** Tells the learner that the saved progress could not be read, and offers its text. */
function renderDamagedNotice() {
  const box = document.createElement('div');
  box.className = 'damaged-notice';
  box.setAttribute('role', 'alert');
  box.innerHTML = '<div><b>Your saved progress could not be read.</b> ' +
    (damagedSave.restored ? 'You see the last good copy, so your newest work may be missing.' : 'There was no second copy, so you start with an empty page.') +
    (damagedSave.locked ? ' <b>New progress is not saved until you download the damaged file.</b>' : ' The damaged file is kept.') + '</div>' +
    '<button class="btn primary">Download the damaged file</button><button class="btn outline">Close</button>';
  const [get, close] = box.querySelectorAll('button');
  get.onclick = function () { download('gethucode-damaged-save.txt', damagedText()); releaseDamagedSave(); renderApp(); };
  close.hidden = !!damagedSave.locked;
  close.onclick = function () { closeDamagedNotice(); renderApp(); };
  return box;
}

function renderSafe(fn, fallbackMsg) {
  try { return fn(); } catch(e) {
    console.error('Render error:', e);
    const fallback = document.createElement('div');
    fallback.className = 'error-boundary';
    fallback.innerHTML = '<div class="glyph" style="font-size:24px;">⚠</div><div style="font-size:13px;color:var(--fail);">' +
      esc(fallbackMsg || 'Something went wrong rendering this section.') + '</div>' +
      '<div style="font-size:11px;color:var(--text-dim);margin-top:4px;">' + esc(e.message) + '</div><button type="button" class="btn outline">Report a problem</button>';
    fallback.querySelector('button').onclick = openReport;
    return fallback;
  }
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('popstate', function (e) {
    if (!e.state || !e.state.gc) return;
    Object.assign(VIEW, e.state.gc, { chapterIdx: null, mobileNavOpen: false, fromHistory: true });
    renderApp();
  });
}

/** The same control in the freshly drawn page: by id, else by its tag, its data attributes and its name. */
export function findAgain(app, old) {
  if (old.id) return document.getElementById(old.id);
  const name = el => el.tagName + [...el.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name + a.value).join() + (el.getAttribute('aria-label') || el.textContent.trim());
  const wanted = name(old);
  return [...app.querySelectorAll(old.tagName)].find(el => name(el) === wanted) || null;
}

export function renderApp(){
  try {
    const app = document.getElementById('app');
    const mainPanel = document.getElementById('mainPanel');
    const lessonContent = document.getElementById('lessonContentArea');
    // Keep the scroll position when the same page is drawn again; a new page starts at the top.
    const page = [VIEW.lessonId, VIEW.trackId, VIEW.challengeId, !!VIEW.showingPlayground].join('|');
    SCROLL_POSITIONS.mainPanel = mainPanel && page === SCROLL_POSITIONS.page ? mainPanel.scrollTop : 0;
    const samePage = page === SCROLL_POSITIONS.page;
    const focused = document.activeElement && app.contains(document.activeElement) ? document.activeElement : null;
    // The browser's Back button moves between pages of the app instead of leaving it.
    if (page !== SCROLL_POSITIONS.page && !VIEW.fromHistory) {
      const entry = { gc: { lessonId: VIEW.lessonId || null, trackId: VIEW.trackId || null, challengeId: VIEW.challengeId || null, showingPlayground: !!VIEW.showingPlayground } };
      if (SCROLL_POSITIONS.page === undefined) window.history.replaceState(entry, '');
      else window.history.pushState(entry, '');
    }
    VIEW.fromHistory = false;
    SCROLL_POSITIONS.page = page;
    SCROLL_POSITIONS.lessonContent = lessonContent ? lessonContent.scrollTop : 0;

    document.querySelectorAll('.overlay').forEach(function(el){ el.remove(); });

    // New look (Dec 2026) is bright by default; move everyone to it once, then respect their toggle.
    if (!STATE._uiV2) { STATE._uiV2 = true; STATE.theme = 'light'; }
    document.documentElement.setAttribute('data-theme', STATE.theme || 'light');

    const fragment = document.createElement('div');

    const bypassBar = renderBypassBar();
    if (bypassBar) fragment.appendChild(bypassBar);

    fragment.appendChild(renderSafe(renderTopbar, 'Failed to render topbar'));
    if (damagedSave) fragment.appendChild(renderDamagedNotice());
    const layout = document.createElement('div');
    layout.className = 'main-layout';
    layout.appendChild(renderSafe(renderSidebar, 'Failed to render sidebar'));
    // The sidebar is a drawer behind the ☰ button; a click on the dim backdrop closes it.
    if (VIEW.mobileNavOpen) {
      const backdrop = document.createElement('div');
      backdrop.className = 'nav-backdrop';
      backdrop.onclick = function () { VIEW.mobileNavOpen = false; renderApp(); };
      layout.appendChild(backdrop);
    }
    layout.appendChild(renderSafe(renderPanel, 'Failed to render content'));
    fragment.appendChild(layout);

    app.innerHTML = '';
    while (fragment.firstChild) {
      app.appendChild(fragment.firstChild);
    }

    if (VIEW.showingLangSettings){
      document.body.appendChild(renderSafe(function(){ return renderLangPicker(false); }, 'Failed to render language picker'));
    }

    if (VIEW.showingPathSelection){
      document.body.appendChild(renderSafe(renderVictoryPathScreen, 'Failed to render victory screen'));
    }

    setTimeout(function(){
      const allBtn = document.getElementById('bypassAllBtn');
      if (allBtn) allBtn.onclick = function(){
        const all = CHALLENGES.concat(getAllChallenges());
        all.forEach(function(c){ STATE.progress[c.id] = { pass:true, attempts:1, history:[{ok:true,ts:Date.now()}] }; });
        checkTierUnlocks(STATE);
        saveProgress(STATE);
        showToast('✔ All challenges completed (bypass)');
        renderApp();
      };
      const foundationBtn = document.getElementById('bypassFoundationBtn');
      if (foundationBtn) foundationBtn.onclick = function(){
        const ids = TRACKS.filter(function(t){ return t.branch === 'foundation'; }).map(function(t){ return resolveTrackId(t.id); });
        const all = CHALLENGES.concat(getAllChallenges());
        all.forEach(function(c){
          if (ids.includes(c.track)) STATE.progress[c.id] = { pass:true, attempts:1, history:[{ok:true,ts:Date.now()}] };
        });
        checkTierUnlocks(STATE);
        saveProgress(STATE);
        showToast('🔰 Foundation tracks completed (bypass)');
        renderApp();
      };
      const advancedBtn = document.getElementById('bypassAdvancedBtn');
      if (advancedBtn) advancedBtn.onclick = function(){
        const ids = TRACKS.filter(function(t){ return t.branch === 'advanced'; }).map(function(t){ return resolveTrackId(t.id); });
        const all = CHALLENGES.concat(getAllChallenges());
        all.forEach(function(c){
          if (ids.includes(c.track)) STATE.progress[c.id] = { pass:true, attempts:1, history:[{ok:true,ts:Date.now()}] };
        });
        checkTierUnlocks(STATE);
        saveProgress(STATE);
        showToast('🚀 Advanced tracks completed (bypass)');
        renderApp();
      };
      const unlockBtn = document.getElementById('bypassUnlockBtn');
      if (unlockBtn) unlockBtn.onclick = function(){
        STATE.unlockedTiers = { 1:true, 2:true, 3:true, 4:true, 5:true };
        saveProgress(STATE);
        showToast('🔓 All tiers unlocked (bypass)');
        renderApp();
      };
      const toggleBtn = document.getElementById('bypassToggleBtn');
      if (toggleBtn) toggleBtn.onclick = function(){
        setBypass(!BYPASS);
        saveBypass();
        renderApp();
      };
      const resetBtn = document.getElementById('bypassResetBtn');
      if (resetBtn) resetBtn.onclick = function(){
        if (!confirm('Reset ALL progress? This cannot be undone. All challenges, unlocks, and achievements will be cleared.')) return;
        STATE.progress = {};
        STATE.unlockedTiers = { 1:true };
        STATE.capstone = {};
        STATE.bookmark = null;
        STATE.achievements = [];
        STATE.selectedLang = 'javascript';
        saveProgress(STATE);
        showToast('🔄 All progress reset — starting fresh');
        renderApp();
      };

      const exportBtn = document.getElementById('exportProgressBtn');
      if (exportBtn) exportBtn.onclick = function(){
        download('gethucode-progress.json', JSON.stringify(makeBackup(STATE), null, 2));
        showToast('✔ Progress exported');
      };

      const reportBtn = document.getElementById('reportBtn');
      if (reportBtn) reportBtn.onclick = openReport;

      const importBtn = document.getElementById('importProgressBtn');
      const importInput = document.getElementById('importFileInput');
      if (importBtn && importInput) {
        importBtn.onclick = function(){ importInput.click(); };
        importInput.onchange = function(e) {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = function(ev) {
            try {
              const imported = JSON.parse(ev.target.result);
              const validation = validateStateImport(imported);
              if (!validation.valid) {
                showToast('✖ ' + validation.error);
                return;
              }
              if (!window.confirm('Replace progress on this device with the selected backup? Export your current progress first if you want to keep it.')) return;
              if (!restoreBackup(STATE, imported)) {
                showToast('Import could not be saved. Your existing progress is unchanged.');
                return;
              }
              Object.assign(VIEW, { trackId: null, lessonId: null, chapterIdx: null, challengeId: null, showingPlayground: false, mobileNavOpen: false });
              showToast('✔ Progress imported!');
              renderApp();
            } catch(err) {
              showToast('✖ Failed to import: ' + err.message);
            }
          };
          reader.readAsText(file);
          importInput.value = '';
        };
      }

      const restoredPanel = document.getElementById('mainPanel');
      if (restoredPanel && SCROLL_POSITIONS.mainPanel) restoredPanel.scrollTop = SCROLL_POSITIONS.mainPanel;
      const restoredContent = document.getElementById('lessonContentArea');
      if (restoredContent && SCROLL_POSITIONS.lessonContent) restoredContent.scrollTop = SCROLL_POSITIONS.lessonContent;
      var mainEl = document.querySelector('[role="main"], #mainPanel, .panel');
      if (mainEl && typeof mainEl.focus === 'function') {
        mainEl.setAttribute('tabindex', '-1');
        // The same page again: the button that was pressed keeps the focus. A new page starts at its top.
        const same = samePage && focused && findAgain(app, focused);
        (same || mainEl).focus({ preventScroll: !!same });
      }
    }, 0);
  } catch(e) {
    console.error('FATAL render error:', e);
    _lastRenderError = e;
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = '';
    app.appendChild(renderAppError(e));
  }
}
