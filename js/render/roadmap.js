/**
 * The roadmap: pick a goal, then see every stage in order with what is done, where you are
 * and what comes next. Each stage lists the lessons (or chapters) that belong to it and the
 * graded exercises that prove it. DSA is its own stage on every path.
 */
import { escHtml } from '../utils/dom.js';
import { VIEW } from '../engine/view-state.js';
import { GOALS, GOAL_INTRO, startAt, currentGoal, setGoal, itemStats, itemExercises, stageStates, goalCards as goalCardList, groupGoals } from '../data/roadmap.js';
import { TRACKS } from '../data/constants.js';
import { trackChallenges, getChallengeById } from '../engine/core.js';
import { reviewsToday, stuckOn, skillsOf, countLevel } from '../engine/learning.js';
import { startQuestions } from '../engine/startCheck.js';
import { openStartCheck } from './startCheck.js';
import { STATE } from '../engine/app-context.js';
import { labCounts, nextLab } from '../engine/labs.js';
import { todaysDrill, goalLanguage, DRILL_START } from '../engine/drill.js';
import { CHALLENGES } from '../data/catalog.js';
import { getAllChallenges, trackIdOf } from '../data/challengeLoader.js';
import { LESSONS } from '../data/lessons.js';
import { beginRedo } from '../engine/results.js';
import { askingPath, pathSuggestion, pathQuizHtml, bindPathQuiz } from './pathQuiz.js';
import { renderApp } from './layout.js';

export { GOALS, currentGoal, stageStates };

function openItem(it) {
  if (it.page) { location.href = it.page; return; }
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

const agoText = days => (days ? days + (days === 1 ? ' day' : ' days') + ' ago' : 'a while ago');

/** Nothing solved on this road yet: then the page shows only the first step, and the whole road on request. */
const isNew = states => states.every(s => !s.passed && s.state !== 'known');

/** One suggestion with its reason: a review that is due, then a task that is too hard right now, then the next step of the goal. */
function nextUp(goal, states) {
  const { list, left, waiting, doneToday } = reviewsToday(STATE, goalLanguage(goal.id));
  if (list.length) {
    const [first] = list;
    return {
      text: 'You practised <b>' + escHtml(first.name) + '</b> ' + agoText(first.days) + '. Check that it is still there.',
      small: left + (left === 1 ? ' short review' : ' short reviews') + ' today' + (waiting ? '. The others wait for the next days.' : '.') + ' No hints first, then see if you still know it.',
      label: 'Start review', run: () => openReview(first.exercise)
    };
  }
  const stuck = getChallengeById(stuckOn(STATE));
  if (stuck && LESSONS.some(l => l.id === trackIdOf(stuck))) {
    return {
      text: '<b>' + escHtml(stuck.title) + '</b> is hard right now. Read the part of the lesson about it once more, then try again.',
      small: 'Three tries in a row did not work. That is normal, and a short look back helps more than a fourth guess.',
      label: 'Open the lesson', run: () => openItem({ lesson: trackIdOf(stuck), challenge: stuck.id })
    };
  }
  const at = states.findIndex(s => s.state === 'now');
  if (at === -1) return null;
  const items = goal.stages[at].items.filter(it => !it.optional);
  const item = items.find(it => { const s = itemStats(it); return !s.total || s.passed < s.total; }) || items[0];
  return item && {
    text: '<b>' + escHtml(item.name) + '</b>',
    small: (item.today || (item.days ? 'Do one day of the project.' : item.page ? 'One small part is enough for today.' : 'Read one lab and try its code. That is enough for today.')) + ' About 20 to 30 minutes.' + (doneToday ? ' Your reviews for today are done.' : ''),
    label: isNew(states) ? 'Start' : 'Continue', run: () => openItem(item)
  };
}

function openReview(c) {
  if (STATE.progress[c.id]?.pass) beginRedo(c.id);
  openPractice({ track: trackIdOf(c), challenge: c.id });
}

/** "3 of 6 chapters solved alone", as soon as there is something to say. */
function levelNote(item) {
  const keys = skillsOf(itemExercises(item));
  if (item.challenge || !countLevel(STATE, keys, 'solved')) return '';
  const kept = countLevel(STATE, keys, 'kept');
  return '<div class="rm-levels">' + countLevel(STATE, keys, 'alone') + ' of ' + keys.length + (keys.length === 1 ? ' chapter' : ' chapters') + ' solved alone' + (kept ? ' · ' + kept + ' remembered' : '') + '</div>';
}

function pct(s) { return s.total ? Math.round(100 * s.passed / s.total) : 0; }

/** The whole roadmap page. */
export function renderRoadmap() {
  const goal = currentGoal();
  const div = document.createElement('div');
  div.className = 'rm';
  const asking = askingPath(goal), tip = !goal && pathSuggestion();
  const goalCards = goalCardList().map(function (g) {
    const intro = GOAL_INTRO[g.group || g.id];
    const best = tip && tip.road === (g.group || g.id);
    const on = goal && (goal.id === g.id || (g.group && goal.group === g.group));
    return '<button type="button" class="rm-goal' + (on ? ' on' : '') + (best ? ' best' : '') + '" data-goal="' + g.id + '">' +
      '<span class="rm-goal-icon">' + g.icon + '</span><span class="rm-goal-text">' + (best ? '<span class="rm-goal-best">⭐ Suggested for you</span>' : '') + '<span class="rm-goal-name">' + escHtml(g.name) + '</span>' +
      '<span class="rm-goal-job">' + escHtml(intro.job) + '</span><span class="rm-goal-example">For example: ' + escHtml(intro.example) + '</span>' +
      '<span class="rm-goal-start">' + escHtml(intro.start) + '</span></span></button>';
  }).join('');

  let body = '', next = null;
  if (!goal) {
    body = asking ? '' : '<p class="rm-pick">👆 Tap the road that you want. You can switch at any time, and nothing is lost.</p>' +
      '<p class="rm-pick"><button type="button" class="rm-btn ghost" data-path-again>' + (tip ? '↺ Answer the questions again' : 'Not sure? Answer 3 questions') + '</button></p>';
  } else {
    const states = stageStates(goal);
    next = nextUp(goal, states);
    const totalHours = goal.stages.reduce((a, s) => a + s.hours, 0);
    const doneCount = states.filter(s => s.state === 'done').length;
    const langs = groupGoals(goal);
    const langRow = langs.length ? '<div class="rm-langs" role="group" aria-label="Pick your backend language"><span class="rm-langs-label">Your language:</span>' +
      langs.map(g => '<button type="button" class="rm-lang' + (g.id === goal.id ? ' on' : '') + '" data-goal="' + g.id + '" aria-pressed="' + (g.id === goal.id) + '">' + g.langIcon + ' ' + escHtml(g.lang) + '</button>').join('') + '</div>' : '';
    body = langRow + '<div class="rm-summary"><b>' + goal.icon + ' ' + escHtml(goal.name) + (goal.lang ? ' · ' + escHtml(goal.lang) : '') + '</b> · ' + (isNew(states) ? 'one small step a day' : goal.stages.length + ' stages · ' + doneCount + ' done') + '</div>' + (goal.note ? '<p class="rm-note">' + escHtml(goal.note) + '</p>' : '') +
      (next ? '<section class="rm-next" aria-label="Next for you"><h2>👉 Today</h2><p>' + next.text + '</p><p class="rm-next-why">' + next.small + '</p><button type="button" class="rm-btn" data-next>' + next.label + ' →</button></section>' : '') +
      (startQuestions(goal).length && !doneCount && startAt(goal) === undefined ? '<section class="rm-check" aria-label="Find your start"><p>Do you know some of this already? Answer a few questions and see at which stage to start.</p><button type="button" class="rm-btn ghost" data-check>Find my start (3 minutes)</button></section>' : '') +
      (isNew(states) ? '' : drillHtml(goal)) +
      '<details class="rm-road"' + (isNew(states) ? '' : ' open') + '><summary>🗺 The whole road: ' + goal.stages.length + ' stages</summary>' +
      '<p class="rm-note">⏱ About ' + totalHours + ' hours in all. With one hour a day that is about ' + Math.round(totalHours / 30) + ' months. Every stage is useful by itself.</p>' +
      (goal.id === 'data' ? '<p class="rm-note"><a class="gc-btn gc-btn-ghost" href="./backend/visual-sql.html" target="_blank" rel="noopener">Open SQL visualizer ↗</a> Trace joins, grouping and running totals before you write your own queries.</p>' : '') +
      '<ol class="rm-stages">' +
      goal.stages.map(function (st, i) {
        const s = states[i];
        const badge = s.state === 'done' ? '✓ Done' : s.state === 'known' ? 'You know this' : s.state === 'now' ? '📍 You are here' : 'Up next';
        const items = st.items.map(function (it, k) {
          const is = itemStats(it), labs = !it.page && !it.days && !it.lab && !it.challenge && labCounts(STATE, it.lesson, it.chapters);
          return '<li class="rm-item' + (it.optional ? ' opt' : '') + '">' +
            '<div class="rm-item-top"><span class="rm-item-name">' + escHtml(it.name) + '</span>' +
            (labs ? '<span class="rm-item-count">' + labs.done + ' / ' + labs.total + ' labs</span>' : '') +
            (is.total ? '<span class="rm-item-count">' + is.passed + ' / ' + is.total + (it.days ? ' days' : it.page ? ' challenges' : it.lab ? ' lab (self-check)' : it.challenge ? ' project' : ' exercises') + '</span>' : '') + '</div>' +
            (is.total ? '<div class="rm-bar"><span style="width:' + pct(is) + '%"></span></div>' : '') + levelNote(it) +
            '<div class="rm-item-btns"><button type="button" class="rm-btn" data-open="' + i + ':' + k + '">' + (it.days ? '🛠️ Build' : '📖 Learn') + '</button>' +
            (is.total && !it.page && !it.days && !it.lab ? '<button type="button" class="rm-btn ghost" data-practice="' + i + ':' + k + '">⚡ Practice</button>' : '') + '</div></li>';
        }).join('');
        const firstOpen = st.items.findIndex(it => !it.optional && (function (x) { return x.total === 0 || x.passed < x.total; })(itemStats(it)));
        return '<li class="rm-stage ' + s.state + (st.dsa ? ' dsa' : '') + '">' +
          '<div class="rm-dot">' + (s.state === 'done' ? '✓' : (i + 1)) + '</div>' +
          '<div class="rm-card">' +
            '<div class="rm-top"><span class="rm-num">Stage ' + (i + 1) + (st.dsa ? ' · DSA' : '') + '</span><span class="rm-badge">' + badge + '</span><span class="rm-hours">~' + st.hours + ' h</span></div>' +
            '<h2 class="rm-title">' + escHtml(st.title) + '</h2>' +
            '<p class="rm-why">' + escHtml(st.why) + '</p>' +
            '<div class="rm-skills">' + st.skills.map(k => '<span>' + escHtml(k) + '</span>').join('') + '</div>' +
            (items ? '<ul class="rm-items">' + items + '</ul>' : '') +
            (s.state === 'now' && firstOpen !== -1 ? '<button type="button" class="rm-continue" data-open="' + i + ':' + firstOpen + '">Continue: ' + escHtml(st.items[firstOpen].name) + ' →</button>' : '') +
          '</div></li>';
      }).join('') + '</ol></details>';
  }

  div.innerHTML =
    '<div class="rm-hero"><h1 class="rm-h1">Your roadmap</h1>' +
    (tip ? '<div class="rm-suggest" tabindex="-1"><p><b>We suggest: ' + escHtml(goalCardList().find(g => (g.group || g.id) === tip.road).name) + '.</b> ' + escHtml(tip.why) +
      (tip.also ? ' You also liked the work of a ' + escHtml(goalCardList().find(g => (g.group || g.id) === tip.also).name.toLowerCase()) + '.' : '') + ' You decide.</p>' +
      (tip.check ? '<p>You know some code already. After you pick, "Find my start" shows at which stage to begin.</p>' : '') + '</div>'
      : '<p class="rm-sub">' + (asking ? 'You need no experience. Three easy questions help you to pick your road.' : 'What would you like to do? You need no experience. Every lesson is open, and your road shows the best order.') + '</p>') +
    (asking ? pathQuizHtml() : '<div class="rm-goals">' + goalCards + '</div>') +
    '</div>' + body +
    '<button type="button" class="rm-btn ghost" data-summary>📖 Lesson summary: every chapter on one page</button>' +
    '<details class="rm-more"><summary>Other tracks to explore later</summary><p>Vue, Angular, animations, testing, DevOps, security and design are in the ☰ menu. They are shorter lessons with a few exercises each, and no roadmap needs them.</p></details>';

  setTimeout(function () {
    div.querySelectorAll('[data-goal]').forEach(function (b) {
      b.onclick = function () {
        setGoal(b.dataset.goal);
        renderApp();
        // On a phone the first step is below the cards, so bring it into view.
        document.querySelector('.rm-next')?.scrollIntoView({ block: 'center' });
      };
    });
    bindPathQuiz(div, renderApp);
    const g = currentGoal();
    function find(ref) { const p = ref.split(':').map(Number); return g.stages[p[0]].items[p[1]]; }
    div.querySelectorAll('[data-summary]').forEach(function (b) {
      b.onclick = function () { openItem({ lesson: 'python-summarizer' }); };
    });
    div.querySelectorAll('[data-next]').forEach(function (b) { b.onclick = next.run; });
    div.querySelectorAll('[data-check]').forEach(function (b) { b.onclick = function () { openStartCheck(b.parentElement, g, renderApp); }; });
    div.querySelectorAll('[data-drill]').forEach(function (b) { b.onclick = function () { openDrill(g, b.dataset.drill); }; });
    div.querySelectorAll('[data-open]').forEach(function (b) { b.onclick = function () { openItem(find(b.dataset.open)); }; });
    div.querySelectorAll('[data-practice]').forEach(function (b) { b.onclick = function () { openPractice(find(b.dataset.practice)); }; });
  }, 0);
  return div;
}
