/**
 * An exercise that opens inside its lesson, under its card: read, do it, read on, without leaving the lab.
 *
 * One exercise is open at a time. VIEW.openExercise keeps its id, so it is still open when the app draws the
 * lesson again. challenge.js draws the exercise and calls redraw() here after every step.
 */
import { VIEW } from '../engine/view-state.js';
import { STATE } from '../engine/app-context.js';
import { saveNow } from '../engine/autosave.js';
import { isChallengePassed, trackChallenges } from '../engine/core.js';
import { TRACKS } from '../data/constants.js';
import { renderApp, findAgain } from './layout.js';

/** { box, draw(), show(id), close() } of the open exercise. */
let open = null;

/** The open exercise, or null when it is no longer on the page. */
export const openExercise = () => open && open.box.isConnected ? open : null;

/** Draws the open exercise again, or the whole app when the exercise has its own page. */
export function redraw() {
  const here = openExercise();
  if (here) here.draw(); else renderApp();
}

/** An independent assessment keeps its own page. */
export const opensInLesson = challenge => !challenge.assessment;

/**
 * `card` is the exercise card in the lesson. `opts`:
 *   lessonId
 *   refresh()  draws the cards and the lab progress again
 *   again      true when the page was drawn again: nothing scrolls and the focus stays
 */
export function openInLesson(card, id, { lessonId, refresh, again }) {
  if (open) open.close();
  const track = TRACKS.find(t => t.id === lessonId);
  const box = document.createElement('section');
  box.className = 'ex-here';
  box.tabIndex = -1;
  box.setAttribute('aria-label', 'Exercise');
  card.after(box);
  card.hidden = true;
  const all = () => trackChallenges(lessonId);
  let page = null;

  const here = open = {
    box,
    draw() {
      const focused = box.contains(document.activeElement) ? document.activeElement : null;
      const ran = box.querySelector('[id^="runBtn_"]:disabled') && document.activeElement === document.body;
      const challenge = all().find(c => c.id === VIEW.openExercise);
      if (!page || !challenge) return;
      const bar = document.createElement('div');
      bar.className = 'ex-here-bar';
      bar.innerHTML = '<span class="ex-label">Exercise</span><button type="button" class="btn outline" data-full>Open on its own page</button><button type="button" class="btn outline" data-close>✕ Close</button>';
      bar.querySelector('[data-full]').onclick = () => {
        saveNow();
        Object.assign(VIEW, { trackId: lessonId, challengeId: challenge.id, lessonId: null, openExercise: null });
        renderApp();
      };
      bar.querySelector('[data-close]').onclick = () => { here.close(); card.focus(); };
      box.replaceChildren(bar, page.renderChallenge(track, all(), challenge, here));
      refresh();
      // The Run button is off while the tests run, and then the browser drops its focus.
      if (focused) (findAgain(box, focused) || box).focus({ preventScroll: true });
      else if (ran) box.querySelector('[id^="runBtn_"]')?.focus({ preventScroll: true });
    },
    show(next) { VIEW.openExercise = next; here.draw(); },
    /** The next exercise of this lab that is not solved yet: { title, open() } or null. */
    next() {
      const cards = [...(box.closest('.lab-panel') || box.parentElement).querySelectorAll('.ex-inline[data-ex]')];
      const after = cards.slice(cards.indexOf(card) + 1).find(c => !isChallengePassed(STATE, c.dataset.ex) && !c.classList.contains('ex-card-done'));
      return after ? { title: after.querySelector('.ex-title').textContent, open: () => after.click() } : null;
    },
    close() {
      saveNow();
      box.remove();
      card.hidden = false;
      if (open === here) open = null;
      VIEW.openExercise = null;
    }
  };
  VIEW.openExercise = id;

  box.textContent = 'Loading…';
  import('./challenge.js').then(m => {
    page = m;
    if (open !== here) return;
    here.draw();
    if (again) return;
    box.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, () => { box.textContent = '📡 The exercise could not load. Check your internet, then open the lesson again. Your progress is safe.'; });
}
