import { escHtml } from '../utils/dom.js';

export function challengeBadge(challenge) {
  const level = challenge.difficulty;
  const label = challenge.type === 'mcq' ? 'Knowledge check' : level;
  if (!label) return '';
  const style = level ? ' difficulty-' + escHtml(level) : '';
  return '<div class="challenge-meta"><span class="badge' + style + '">' + escHtml(label) + '</span></div>';
}
