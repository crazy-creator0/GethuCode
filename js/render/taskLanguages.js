import { STATE } from '../engine/app-context.js';
import { isChallengePassed } from '../engine/core.js';
import { saveProgress } from '../engine/state.js';
import { renderApp } from './layout.js';

/** A row of buttons, one for each language of a task. The picked language is also taken for the next tasks. `open(id)` sets the view, `draw` shows it. */
export function languageRow(versions, current, open, draw = renderApp) {
  const row = document.createElement('div');
  row.className = 'task-langs';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Language of this task');
  versions.forEach(function (c) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'task-lang' + (c === current ? ' on' : '');
    b.textContent = (isChallengePassed(STATE, c.id) ? '✓ ' : '') + /\(([^()]+)\)$/.exec(c.title)[1];
    if (c === current) b.setAttribute('aria-current', 'true');
    b.onclick = function () { STATE.taskLanguage = c.language; saveProgress(STATE); open(c.id); draw(); };
    row.appendChild(b);
  });
  return row;
}
