import { javaRecall } from '../data/javaRecall.js';
import { recall } from '../data/recall.js';
import { RECALL_KEY, JAVA_RECALL_KEY } from '../engine/backup.js';

const intervals = [1, 3, 7, 14, 30, 60];
const day = 86400000;

export function schedule(previous, remembered, now) {
  // Revisiting an answer early must never skip a scheduled check.
  if (remembered && previous?.due > now) return previous;
  const level = remembered ? Math.min((previous?.level ?? -1) + 1, intervals.length - 1) : -1;
  return { level, due: now + (intervals[level] ?? 1) * day };
}

export function dueCards(history, now, cards = recall) {
  return Object.keys(cards).filter(id => history[id]?.due <= now)
    .sort((a, b) => history[a].due - history[b].due);
}

function read(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
  } catch { /* Private browsing can disable storage. */ }
  return {};
}

function element(tag, text, action) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (action) {
    el.type = 'button';
    el.className = 'btn outline';
    el.onclick = action;
  }
  return el;
}

export function mountRecall(root, lesson) {
  const java = lesson === 'java';
  if (!java && !lesson.startsWith('python-')) return;
  const cards = java ? javaRecall : recall;
  const key = java ? JAVA_RECALL_KEY : RECALL_KEY;
  const reviews = element('div', '');
  reviews.setAttribute('aria-live', 'polite');
  root.prepend(reviews);

  function refresh() {
    const due = dueCards(read(key), Date.now(), cards);
    reviews.replaceChildren();
    if (!due.length) return;
    const queue = document.createElement('details');
    queue.className = 'recall-card';
    queue.append(element('summary', 'Recall without notes · ' + due.length + ' due'));
    const next = () => {
      const pending = dueCards(read(key), Date.now(), cards);
      if (!pending.length) {
        reviews.replaceChildren(element('p', 'Review complete for today.'));
        return;
      }
      queue.firstChild.textContent = 'Recall without notes · ' + pending.length + ' due';
      queue.lastChild.replaceWith(build(pending[0], true, next));
    };
    queue.append(build(due[0], true, next));
    reviews.append(queue);
  }

  function build(id, reviewing, next) {
    const box = element('section', '');
    box.className = reviewing ? 'recall-review' : 'recall-card';
    const [question, answer] = cards[id];
    const notes = document.createElement('textarea');
    notes.rows = 2;
    notes.placeholder = 'Predict or explain in your own words. Your draft stays on this page.';
    notes.setAttribute('aria-label', 'Your reasoning for lab ' + id);
    box.append(element('strong', reviewing ? 'Recall · ' + id : 'Try a different situation'), element('p', question), notes);
    function rate(ok) {
      const history = read(key);
      history[id] = schedule(history[id], ok, Date.now());
      try {
        localStorage.setItem(key, JSON.stringify(history));
      } catch {
        box.append(element('p', 'Storage unavailable. This review could not be scheduled.'));
        return;
      }
      box.replaceChildren(element('p', 'Next review on this device · ' + new Date(history[id].due).toLocaleString()));
      if (reviewing) next();
      else refresh();
    }
    const reveal = element('button', 'Compare reasoning', () => {
      reveal.replaceWith(element('p', answer), element('small', 'Self-check only. Your challenge score stays separate.'),
        element('button', 'Review tomorrow', () => rate(false)), element('button', 'I explained it', () => rate(true)));
    });
    box.append(reveal);
    return box;
  }

  refresh();
  if (!java && !['python-foundation', 'python-core', 'python-reasoning'].includes(lesson)) return;
  root.querySelectorAll('.lab-panel').forEach(panel => {
    const heading = panel.querySelector('.section-heading')?.textContent || '';
    const number = /^Lab\s+(\S+)/.exec(heading)?.[1];
    const id = lesson === 'python-reasoning' ? 'book-' + number : number;
    if (!cards[id]) return;
    const footer = panel.querySelector('.lab-status, .lab-foot');
    panel.insertBefore(build(id, false), footer);
  });
}
