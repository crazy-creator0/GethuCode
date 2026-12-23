/**
 * The roadmap: pick a goal, then see every stage in order with what is done, where you are
 * and what comes next. Each stage lists the lessons (or chapters) that belong to it and the
 * graded exercises that prove it. DSA is its own stage on every path.
 */
import { escHtml } from '../utils/dom.js';
import { VIEW } from '../engine/view-state.js';
import { GOALS, currentGoal, setGoal, itemStats, stageStates, goalCards as goalCardList, groupGoals } from '../data/roadmap.js';
import { STATE } from '../engine/app-context.js';
import { labCounts, nextLab } from '../engine/labs.js';
import { renderApp } from './layout.js';

export { GOALS, currentGoal, stageStates };

function openItem(it) {
  VIEW.labLink = it.lab || null;
  VIEW.labOf = it.challenge || null;
  VIEW.lessonId = it.lesson;
  // Continue at the last lab when it belongs to this stage; else open the stage's first chapter.
  const at = nextLab(STATE, it.lesson);
  const here = at && (!it.chapters || it.chapters.includes(at.chapter));
  VIEW.chapterIdx = it.lab || it.challenge ? null : here ? at.idx : typeof it.chapterIdx === 'number' ? it.chapterIdx : null;
  VIEW.trackId = null;
  VIEW.challengeId = null;
  VIEW.mobileNavOpen = false;
  renderApp();
  window.scrollTo(0, 0);
}

function openPractice(it) {
  VIEW.trackId = it.track;
  VIEW.lessonId = null;
  VIEW.challengeId = it.challenge || null;
  VIEW.mobileNavOpen = false;
  renderApp();
  window.scrollTo(0, 0);
}

function pct(s) { return s.total ? Math.round(100 * s.passed / s.total) : 0; }

/** The whole roadmap page. */
export function renderRoadmap() {
  const goal = currentGoal();
  const div = document.createElement('div');
  div.className = 'rm';
  const goalCards = goalCardList().map(function (g) {
    const on = goal && (goal.id === g.id || (g.group && goal.group === g.group));
    return '<button type="button" class="rm-goal' + (on ? ' on' : '') + '" data-goal="' + g.id + '">' +
      '<span class="rm-goal-icon">' + g.icon + '</span><span class="rm-goal-name">' + escHtml(g.name) + '</span>' +
      '<span class="rm-goal-build">You will build ' + escHtml(g.build) + '</span></button>';
  }).join('');

  let body = '';
  if (!goal) {
    body = '<p class="rm-pick">👆 Pick one to see your step-by-step path. You can switch any time.</p>';
  } else {
    const states = stageStates(goal);
    const totalHours = goal.stages.reduce((a, s) => a + s.hours, 0);
    const doneCount = states.filter(s => s.state === 'done').length;
    const langs = groupGoals(goal);
    const langRow = langs.length ? '<div class="rm-langs" role="group" aria-label="Pick your backend language"><span class="rm-langs-label">Your language:</span>' +
      langs.map(g => '<button type="button" class="rm-lang' + (g.id === goal.id ? ' on' : '') + '" data-goal="' + g.id + '" aria-pressed="' + (g.id === goal.id) + '">' + g.langIcon + ' ' + escHtml(g.lang) + '</button>').join('') + '</div>' : '';
    body = langRow + '<div class="rm-summary"><b>' + goal.icon + ' ' + escHtml(goal.name) + (goal.lang ? ' · ' + escHtml(goal.lang) : '') + '</b> · ' + goal.stages.length + ' stages · about ' + totalHours +
      ' hours · ' + doneCount + ' done</div>' + (goal.note ? '<p class="rm-note">' + escHtml(goal.note) + '</p>' : '') +
      (goal.id === 'data' ? '<p class="rm-note"><a class="gc-btn gc-btn-ghost" href="./backend/visual-sql.html" target="_blank" rel="noopener">Open SQL visualizer ↗</a> Trace joins, grouping and running totals before you write your own queries.</p>' : '') +
      '<ol class="rm-stages">' +
      goal.stages.map(function (st, i) {
        const s = states[i];
        const badge = s.state === 'done' ? '✓ Done' : s.state === 'now' ? '📍 You are here' : s.state === 'soon' ? '🚧 Being built' : 'Up next';
        const items = st.items.map(function (it, k) {
          const is = itemStats(it), labs = !it.days && !it.lab && !it.challenge && labCounts(STATE, it.lesson, it.chapters);
          return '<li class="rm-item' + (it.optional ? ' opt' : '') + '">' +
            '<div class="rm-item-top"><span class="rm-item-name">' + escHtml(it.name) + '</span>' +
            (labs ? '<span class="rm-item-count">' + labs.done + ' / ' + labs.total + ' labs</span>' : '') +
            (is.total ? '<span class="rm-item-count">' + is.passed + ' / ' + is.total + (it.days ? ' days' : it.lab ? ' lab (self-check)' : it.challenge ? ' project' : ' exercises') + '</span>' : '') + '</div>' +
            (is.total ? '<div class="rm-bar"><span style="width:' + pct(is) + '%"></span></div>' : '') +
            '<div class="rm-item-btns"><button type="button" class="rm-btn" data-open="' + i + ':' + k + '">' + (it.days ? '🛠️ Build' : '📖 Learn') + '</button>' +
            (is.total && !it.days && !it.lab ? '<button type="button" class="rm-btn ghost" data-practice="' + i + ':' + k + '">⚡ Practice</button>' : '') + '</div></li>';
        }).join('');
        const firstOpen = st.items.findIndex(it => !it.optional && (function (x) { return x.total === 0 || x.passed < x.total; })(itemStats(it)));
        return '<li class="rm-stage ' + s.state + (st.dsa ? ' dsa' : '') + '">' +
          '<div class="rm-dot">' + (s.state === 'done' ? '✓' : (i + 1)) + '</div>' +
          '<div class="rm-card">' +
            '<div class="rm-top"><span class="rm-num">Stage ' + (i + 1) + (st.dsa ? ' · DSA' : '') + '</span><span class="rm-badge">' + badge + '</span><span class="rm-hours">~' + st.hours + ' h</span></div>' +
            '<h3 class="rm-title">' + escHtml(st.title) + '</h3>' +
            '<p class="rm-why">' + escHtml(st.why) + '</p>' +
            '<div class="rm-skills">' + st.skills.map(k => '<span>' + escHtml(k) + '</span>').join('') + '</div>' +
            (st.soon ? '<p class="rm-soon">Coming: ' + escHtml(st.soon) + '</p>' : '') +
            (items ? '<ul class="rm-items">' + items + '</ul>' : '') +
            (s.state === 'now' && firstOpen !== -1 ? '<button type="button" class="rm-continue" data-open="' + i + ':' + firstOpen + '">Continue: ' + escHtml(st.items[firstOpen].name) + ' →</button>' : '') +
          '</div></li>';
      }).join('') + '</ol>';
  }

  div.innerHTML =
    '<header class="rm-hero"><h1 class="rm-h1">Your roadmap</h1>' +
    '<p class="rm-sub">What do you want to become? Every lesson is open, and the stages show the best order. Track graded exercises and mark independent lab work when you finish it.</p>' +
    '<div class="rm-goals">' + goalCards + '</div>' +
    '<button type="button" class="rm-btn ghost rm-summary" data-summary>📖 Lesson summary: every chapter on one page</button></header>' + body +
    '<details class="rm-more"><summary>Other tracks to explore later</summary><p>Vue, Angular, Node.js, Go, Rust, testing, DevOps and security are in the ☰ menu. They are older and not yet rebuilt to the new standard, so they are not on the roadmap yet.</p></details>';

  setTimeout(function () {
    div.querySelectorAll('[data-goal]').forEach(function (b) {
      b.onclick = function () { setGoal(b.dataset.goal); renderApp(); };
    });
    const g = currentGoal();
    function find(ref) { const p = ref.split(':').map(Number); return g.stages[p[0]].items[p[1]]; }
    div.querySelectorAll('[data-summary]').forEach(function (b) {
      b.onclick = function () { openItem({ lesson: 'python-summarizer' }); };
    });
    div.querySelectorAll('[data-open]').forEach(function (b) { b.onclick = function () { openItem(find(b.dataset.open)); }; });
    div.querySelectorAll('[data-practice]').forEach(function (b) { b.onclick = function () { openPractice(find(b.dataset.practice)); }; });
  }, 0);
  return div;
}
