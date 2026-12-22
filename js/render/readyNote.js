/**
 * Nothing in the app is locked. When a learner opens a track before the one it builds on,
 * this note suggests a better order. It never blocks, and closing it hides it until the next visit.
 */
import { TRACKS } from '../data/constants.js';
import { STATE } from '../engine/app-context.js';
import { isReady, isTrackCoreComplete, trackDependencies } from '../engine/core.js';
import { VIEW } from '../engine/view-state.js';
import { escHtml } from '../utils/dom.js';
import { renderApp } from './layout.js';

const closed = new Set();

export function readyNote(trackId) {
  const track = TRACKS.find(t => t.id === trackId);
  if (!track || closed.has(trackId) || isReady(STATE, trackId)) return null;
  // For "one of these" groups, suggest the first.
  const first = trackDependencies(STATE, track).map(d => Array.isArray(d) ? (d.some(x => isTrackCoreComplete(STATE, x)) ? null : d[0]) : d)
    .map(id => TRACKS.find(t => t.id === id)).filter(t => t && !isTrackCoreComplete(STATE, t.id));
  if (!first.length) return null;
  const note = document.createElement('div');
  note.className = 'ready-note';
  note.innerHTML = '<span class="rn-text">💡 Everything is open, so start here if you like. If it feels hard, do this first:</span>' +
    first.slice(0, 2).map(t => '<button type="button" class="rn-go" data-first="' + t.id + '">' + escHtml(t.name.replace(/^Python: /, 'Python ')) + ' →</button>').join('') +
    '<button type="button" class="rn-close" aria-label="Hide this note">✕</button>';
  note.querySelector('.rn-close').onclick = function () { closed.add(trackId); note.remove(); };
  note.querySelectorAll('[data-first]').forEach(function (b) {
    b.onclick = function () {
      const reading = !!VIEW.lessonId;
      Object.assign(VIEW, { lessonId: reading ? b.dataset.first : null, trackId: reading ? null : b.dataset.first, chapterIdx: null, challengeId: null });
      renderApp();
    };
  });
  return note;
}
