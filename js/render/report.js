/**
 * "Report a problem": the learner sees the full text before anything leaves this device, and sends it with a click.
 * It names the page, the browser and the last errors. It never holds progress, notes or code.
 */
import { ERROR_LOG_KEY } from '../engine/app-context.js';
import { VIEW } from '../engine/view-state.js';
import { escHtml } from '../utils/dom.js';
import { trapFocus, releaseFocus } from '../utils/focus.js';
import { showToast } from '../utils/toast.js';

const ISSUES = 'https://github.com/crazy-creator0/gethucode/issues/new';

function lastErrors() {
  let log = [];
  try { log = JSON.parse(localStorage.getItem(ERROR_LOG_KEY) || '[]'); } catch (e) { /* storage off */ }
  return Array.isArray(log) ? log.slice(-3) : [];
}

export function reportText(errors = lastErrors()) {
  const page = VIEW.showingPlayground ? 'playground' : VIEW.challengeId ? 'exercise ' + VIEW.challengeId
    : VIEW.lessonId ? 'lesson ' + VIEW.lessonId : VIEW.trackId ? 'track ' + VIEW.trackId : 'roadmap';
  const release = (document.querySelector('script[src*="assets/"]')?.src || 'development').split('/').pop();
  return ['Page: ' + page, 'Release: ' + release, 'Browser: ' + navigator.userAgent, 'Window: ' + window.innerWidth + ' x ' + window.innerHeight,
    ...errors.map(e => 'Error: ' + String(e.msg).slice(0, 200) + (e.line ? ' (line ' + e.line + ':' + e.col + ')' : ''))].join('\n');
}

export function openReport() {
  const box = document.createElement('div');
  box.className = 'overlay';
  box.innerHTML = '<div class="boot-card report-card" role="dialog" aria-modal="true" aria-labelledby="reportTitle">' +
    '<h2 id="reportTitle">Report a problem</h2>' +
    '<label for="reportWhat">What did you do, and what went wrong?</label><textarea id="reportWhat" rows="4"></textarea>' +
    '<p>This is added, so we can find the place. Your progress, notes and code stay on this device.</p>' +
    '<pre>' + escHtml(reportText()) + '</pre>' +
    '<div class="report-btns"><button type="button" class="btn primary" data-do="github">Send on GitHub ↗</button>' +
    '<button type="button" class="btn outline" data-do="copy">Copy the text</button><button type="button" class="btn outline" data-do="close">Close</button></div>' +
    '<p><small>GitHub needs a free account, and a report there is public.</small></p></div>';
  const text = () => (box.querySelector('textarea').value.trim() || '(nothing written)') + '\n\n' + box.querySelector('pre').textContent;
  const close = () => { document.removeEventListener('keydown', onKey, true); releaseFocus(); box.remove(); };
  const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  box.querySelector('[data-do="close"]').onclick = close;
  box.querySelector('[data-do="copy"]').onclick = () => navigator.clipboard.writeText(text())
    .then(() => showToast('✔ Copied'), () => showToast('Copying is blocked here. Select the text and copy it by hand.'));
  box.querySelector('[data-do="github"]').onclick = () => {
    window.open(ISSUES + '?' + new URLSearchParams({ title: 'Problem: ' + text().split('\n')[0].slice(0, 70), body: text().slice(0, 5000) }), '_blank', 'noopener');
    close();
  };
  document.addEventListener('keydown', onKey, true);
  document.body.appendChild(box);
  trapFocus(box);
}
