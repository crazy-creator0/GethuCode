import { STATE, PENDING_RESPONSE, LAST_RESULT, MAX_ERROR_LOG, ERROR_LOG_KEY } from './engine/app-context.js';
import { VIEW } from './engine/view-state.js';
import { BYPASS, setBypass, saveBypass } from './engine/bypass.js';
import { showToast } from './utils/toast.js';
import { renderApp } from './render/layout.js';
import { STORAGE_KEY, takeOtherTab } from './engine/state.js';

window.onerror = function(msg, url, line, col, err) {
  reportError({ msg: String(msg), url: url, line: line, col: col, stack: err && err.stack });
};

window.addEventListener('unhandledrejection', function(e) {
  reportError({ msg: String(e.reason && e.reason.message || e.reason), stack: e.reason && e.reason.stack, type: 'unhandledRejection' });
});

function reportError(detail) {
  try {
    const errorLog = JSON.parse(localStorage.getItem(ERROR_LOG_KEY) || '[]');
    errorLog.push({ msg: detail.msg, url: detail.url, line: detail.line, col: detail.col, stack: detail.stack, ts: Date.now() });
    if (errorLog.length > MAX_ERROR_LOG) errorLog.splice(0, errorLog.length - MAX_ERROR_LOG);
    localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(errorLog));
  } catch(e) { /* storage may be unavailable */ }
  try {
    showToast('⚠ ' + (detail.msg || 'An unexpected error occurred. Check console for details.'));
  } catch(e) { /* ignore */ }
}

var appEl = document.getElementById('app');

function focusMainContent() {
  var main = document.querySelector('[role="main"], #mainPanel, .panel');
  if (main && typeof main.focus === 'function') {
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
  }
}

document.addEventListener('keydown', function(e){
  const tag = e.target.tagName;
  const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable;

  if (isInput && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    const runBtn = document.querySelector('.btn.primary');
    if (runBtn && runBtn.textContent.trim().indexOf('▶') === 0) {
      e.preventDefault();
      runBtn.click();
    }
    return;
  }

  if (isInput) return;

  switch(e.key){
    case 'n':
    case 'N':
      const nextBtn = document.querySelector('.btn.primary');
      if (nextBtn && nextBtn.textContent.trim().indexOf('Next') === 0) nextBtn.click();
      break;
    case 'r':
    case 'R':
      const retryBtn = document.querySelector('.btn.primary');
      if (retryBtn && retryBtn.textContent.trim().indexOf('↻') === 0) retryBtn.click();
      break;
    case 's':
    case 'S':
      const bm = document.querySelector('.bookmark-btn');
      if (bm) bm.click();
      break;
    case 't':
    case 'T':
      VIEW.mobileNavOpen = !VIEW.mobileNavOpen;
      renderApp();
      break;
    case 'Escape':
      if (VIEW.mobileNavOpen) { VIEW.mobileNavOpen = false; renderApp(); }
      if (VIEW.showingLangSettings){
        VIEW.showingLangSettings = false;
        renderApp();
      }
      if (VIEW.showingPlayground){
        VIEW.showingPlayground = false;
        renderApp();
      }
      if (VIEW.showingPathSelection){
        VIEW.showingPathSelection = false;
        renderApp();
      }
      break;
    case '?':
      showToast('⌨ N:Next  R:Retry  S:Star  T:Sidebar  ?:Help  Esc:Close');
      break;
    case '1': case '2': case '3': case '4':
      const opts = document.querySelectorAll('.test-q-opts button');
      const idx = parseInt(e.key) - 1;
      if (opts[idx]) opts[idx].click();
      break;
    case 'Enter':
      // Enter on a button, a link or another control already does what that control says.
      if (e.repeat || e.target.closest('button, a[href], select, summary, [role="button"], [role="tab"], [role="option"], [role="menuitem"]')) break;
      const prim = document.querySelector('.btn.primary');
      if (prim) prim.click();
      break;
  }

  if (e.ctrlKey && e.shiftKey && (e.key === 'B' || e.key === 'b') && !(import.meta.env && import.meta.env.PROD)) {
    setBypass(!BYPASS);
    saveBypass();
    renderApp();
    e.preventDefault();
  }
});

// Another tab saved progress: take it over, so both tabs show the same.
window.addEventListener('storage', function (e) {
  if (e.key !== STORAGE_KEY || !takeOtherTab(STATE)) return;
  // Pages with an open editor or lesson are not drawn again, so nobody loses the place while reading or typing.
  if (!VIEW.challengeId && !VIEW.lessonId && !VIEW.showingPlayground && !document.activeElement?.matches('input, textarea')) renderApp();
});

// Show the shortcuts tip once, and only on devices with a real keyboard.
setTimeout(function(){
  var KEY = 'wdm_shortcut_tip_seen';
  var hasKeyboard = !(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var seen = false;
  try { seen = localStorage.getItem(KEY) === '1'; } catch (e) { /* storage blocked */ }
  if (!hasKeyboard || seen) return;
  showToast('⌨ Press ? for keyboard shortcuts');
  try { localStorage.setItem(KEY, '1'); } catch (e) { /* storage blocked */ }
}, 1000);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(function(e) {
    console.warn('SW registration failed:', e);
  });
  // Lessons for offline reading come last, when the page itself is done.
  navigator.serviceWorker.ready.then(function (reg) {
    setTimeout(function () { reg.active.postMessage('store-lessons'); }, 3000);
  });
}

document.addEventListener('DOMContentLoaded', renderApp);
if (document.readyState !== 'loading') renderApp();
