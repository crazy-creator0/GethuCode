import { escHtml } from '../utils/dom.js';
import { optionOrder } from '../utils/options.js';
import { formatPrompt, formatInline } from '../utils/promptText.js';
import { STATE } from '../engine/app-context.js';
import { saveProgress } from '../engine/state.js';
import { startQuestions, judge } from '../engine/startCheck.js';
import { loadTracks } from '../data/catalog.js';
import { setStartAt } from '../data/roadmap.js';

/** Replaces `box` with the check. `done` is called when it ends or is closed. */
export async function openStartCheck(box, goal, done) {
  const questions = startQuestions(goal), answers = [];
  box.innerHTML = '<p role="status">Loading…</p>';
  try {
    await loadTracks([...new Set(questions.map(q => q.c.track))]);
  } catch {
    box.innerHTML = '<p role="alert">📡 The questions could not load. Check your internet and try again.</p>';
    return;
  }
  const show = () => {
    const { next, start } = judge(questions, answers);
    if (start !== undefined) return result(start);
    const { c, stage } = questions[next];
    box.innerHTML = '<p class="sc-count">Question ' + (next + 1) + ' of at most ' + questions.length + ' · Stage ' + (stage + 1) + ': ' + escHtml(goal.stages[stage].title) + '</p>' +
      '<div class="prompt-text" tabindex="-1">' + formatPrompt(c.prompt) + '</div>' +
      (c.code && c.codeDisplay !== false ? '<pre class="prompt-pre">' + escHtml(c.code.join('\n')) + '</pre>' : '') +
      '<div class="options-list">' + optionOrder(c).map(i => '<button type="button" class="opt-btn" data-answer="' + i + '"><span>' + formatInline(c.options[i].text) + '</span></button>').join('') +
      '<button type="button" class="opt-btn" data-answer="-1"><span>I do not know this yet</span></button></div>' +
      '<button type="button" class="rm-btn ghost" data-close>Stop the check</button>';
    box.querySelectorAll('[data-answer]').forEach(b => { b.onclick = () => { answers.push(!!c.options[b.dataset.answer]?.correct); show(); }; });
    box.querySelector('[data-close]').onclick = done;
    box.querySelector('.prompt-text').focus({ preventScroll: true });
  };
  const result = start => {
    const at = Math.min(start, goal.stages.length - 1);
    setStartAt(goal, at);
    saveProgress(STATE);
    box.innerHTML = '<p role="status" tabindex="-1"><b>Start at stage ' + (at + 1) + ': ' + escHtml(goal.stages[at].title) + '.</b> ' +
      (at ? 'You answered the questions of the stages before it. They stay open, in case you want to look something up.' : 'This stage has things that are new for you, so begin at the beginning.') + '</p>' +
      '<button type="button" class="rm-btn" data-close>Show my roadmap</button>';
    box.querySelector('[data-close]').onclick = done;
    box.querySelector('p').focus({ preventScroll: true });
  };
  show();
}
