/** Asks the questions of js/engine/pathQuiz.js one at a time, above the roads. The learner always picks the road. */
import { escHtml } from '../utils/dom.js';
import { PATH_QUESTIONS, suggestRoad } from '../engine/pathQuiz.js';

/** Answers of this visit. `off`: the learner skipped the questions. */
const quiz = { answers: [], off: false };

/** True while the roads are still hidden behind a question. */
export const askingPath = goal => !goal && !quiz.off && quiz.answers.length < PATH_QUESTIONS.length;
export const pathSuggestion = () => (quiz.answers.length === PATH_QUESTIONS.length ? suggestRoad(quiz.answers) : null);
export function restartPathQuiz() { quiz.answers = []; quiz.off = false; }

export function pathQuizHtml() {
  const at = quiz.answers.length, q = PATH_QUESTIONS[at];
  return '<section class="pq" aria-label="Find your road"><p class="pq-count">Question ' + (at + 1) + ' of ' + PATH_QUESTIONS.length + '</p>' +
    '<h2 class="pq-ask" tabindex="-1">' + escHtml(q.ask) + '</h2><div class="pq-options">' +
    q.options.map((o, i) => '<button type="button" class="pq-option" data-path-answer="' + i + '"><span aria-hidden="true">' + o.icon + '</span><span>' + escHtml(o.text) + '</span></button>').join('') +
    '</div><div class="pq-foot">' + (at ? '<button type="button" class="rm-btn ghost" data-path-back>← Back</button>' : '') +
    '<button type="button" class="rm-btn ghost" data-path-skip>Skip, show me all roads</button></div></section>';
}

/** Binds the buttons in `div`. `draw` shows the page again. */
export function bindPathQuiz(div, draw) {
  const go = change => () => {
    change();
    draw();
    const head = document.querySelector('.pq-ask, .rm-suggest');
    // After the app has put the focus on the new page.
    setTimeout(() => head?.focus({ preventScroll: true }), 0);
  };
  div.querySelectorAll('[data-path-answer]').forEach(b => { b.onclick = go(() => quiz.answers.push(Number(b.dataset.pathAnswer))); });
  div.querySelectorAll('[data-path-back]').forEach(b => { b.onclick = go(() => quiz.answers.pop()); });
  div.querySelectorAll('[data-path-skip]').forEach(b => { b.onclick = go(() => { quiz.off = true; }); });
  div.querySelectorAll('[data-path-again]').forEach(b => { b.onclick = go(restartPathQuiz); });
}
