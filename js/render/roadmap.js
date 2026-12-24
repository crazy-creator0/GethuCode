/**
 * The roadmap: pick a goal, then see every stage in order with what is done, where you are
 * and what comes next. Each stage lists the lessons (or chapters) that belong to it and the
 * graded exercises that prove it. DSA is its own stage on every path.
 */
import { escHtml } from '../utils/dom.js';
import { VIEW } from '../engine/view-state.js';
import { GOALS, currentGoal, setGoal, itemStats, stageStates, goalCards as goalCardList, groupGoals } from '../data/roadmap.js';
import { TRACKS } from '../data/constants.js';
import { trackChallenges } from '../engine/core.js';
import { STATE } from '../engine/app-context.js';
import { labCounts, nextLab } from '../engine/labs.js';
import { todaysDrill, goalLanguage, DRILL_START } from '../engine/drill.js';
import { CHALLENGES } from '../data/challenges.js';
import { getAllChallenges } from '../data/challengeLoader.js';
import { beginRedo } from './challenge.js';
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

/** Today's drill: three small jobs without help. */
function drillHtml(goal) {
  const d = todaysDrill(STATE, CHALLENGES.concat(getAllChallenges()), goalLanguage(goal.id));
  if (d.solved < DRILL_START) {
    return '<p class="rm-note">🎯 <b>Today\'s drill</b> starts after ' + DRILL_START + ' solved coding exercises (you have ' + d.solved + '): one bug to repair, one program to build, one exercise to write again. No help, about 30 minutes.</p>';
  }
  const job = function (kind, icon, name, x) {
    return '<li class="rm-drill-job' + (x.done ? ' done' : '') + '"><span class="rm-drill-kind">' + icon + ' ' + name + '</span>' +
      '<b>' + escHtml(x.c.title) + '</b><button type="button" class="rm-btn' + (x.done ? ' ghost' : '') + '" data-drill="' + kind + '">' + (x.done ? '✓ Done today' : 'Start') + '</button></li>';
  };
  return '<section class="rm-drill" aria-label="Today\'s drill"><h2>🎯 Today\'s drill</h2><p>About 30 minutes. No AI, no hints before minute 20.</p><ul>' +
    job('fix', '🔧', 'Repair', d.fix) + job('build', '🧱', 'Build', d.build) +
    (d.redo ? job('redo', '🔁', 'Write it again', d.redo) : '<li class="rm-drill-job"><span class="rm-drill-kind">🔁 Write it again</span><span>Exercises come back here 3 days after you solved them.</span></li>') + '</ul></section>';
}

function openDrill(goal, kind) {
  const pick = todaysDrill(STATE, CHALLENGES.concat(getAllChallenges()), goalLanguage(goal.id))[kind];
  if (kind === 'redo' && !pick.done) beginRedo(pick.c.id);
  openPractice({ track: TRACKS.find(t => trackChallenges(t.id).some(c => c.id === pick.c.id))?.id || pick.c.track, challenge: pick.c.id });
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
      drillHtml(goal) +
      '<ol class="rm-stages">' +
      goal.stages.map(function (st, i) {
        const s = states[i];
        const badge = s.state === 'done' ? '✓ Done' : s.state === 'now' ? '📍 You are here' : 'Up next';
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
    '<details class="rm-more"><summary>Other tracks to explore later</summary><p>Vue, Angular, animations, testing, DevOps, security and design are in the ☰ menu. They are shorter lessons with a few exercises each, and no roadmap needs them.</p></details>';

  setTimeout(function () {
    div.querySelectorAll('[data-goal]').forEach(function (b) {
      b.onclick = function () { setGoal(b.dataset.goal); renderApp(); };
    });
    const g = currentGoal();
    function find(ref) { const p = ref.split(':').map(Number); return g.stages[p[0]].items[p[1]]; }
    div.querySelectorAll('[data-summary]').forEach(function (b) {
      b.onclick = function () { openItem({ lesson: 'python-summarizer' }); };
    });
    div.querySelectorAll('[data-drill]').forEach(function (b) { b.onclick = function () { openDrill(g, b.dataset.drill); }; });
    div.querySelectorAll('[data-open]').forEach(function (b) { b.onclick = function () { openItem(find(b.dataset.open)); }; });
    div.querySelectorAll('[data-practice]').forEach(function (b) { b.onclick = function () { openPractice(find(b.dataset.practice)); }; });
  }, 0);
  return div;
}
