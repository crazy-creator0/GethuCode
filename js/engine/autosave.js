/**
 * Saves what the learner types (drafts and notes) without a button: one second after the last key,
 * and at once when the page is hidden, closed or reloaded.
 */
import { STATE } from './app-context.js';
import { saveProgress } from './state.js';

let timer = null;
const waiting = [];

/** `done(ok)` is called after the save, for a "saved" label. */
export function saveSoon(done) {
  if (done && !waiting.includes(done)) waiting.push(done);
  clearTimeout(timer);
  timer = setTimeout(saveNow, 1000);
}

/** Saves what is still waiting. Does nothing when everything is saved. */
export function saveNow() {
  if (timer === null) return;
  clearTimeout(timer);
  timer = null;
  const ok = saveProgress(STATE);
  waiting.splice(0).forEach(done => done(ok));
}

if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveNow(); });
}
