import javaMeta from '../../languages/java/meta.json';
/** Roadmap data: goals, their stages, and progress helpers (no DOM, so tests can import it). */
import { STATE } from '../engine/app-context.js';
import { trackChallenges, isChallengePassed } from '../engine/core.js';
import { labCounts } from '../engine/labs.js';

/** Same rule as chapterOf() in render/exercise.js: 3 for python-c3-x, '4B' for python-c4b-x. */
function chapterOf(c) {
  const m = /^(?:python|html|css|js|ts|react|java|php)-(?:kc-)?c(\d+)([bc])?(?:-|$)/.exec(c && c.id || '');
  if (!m) return null;
  return m[2] ? m[1] + m[2].toUpperCase() : Number(m[1]);
}

const GOAL_KEY = 'gethucode.goal';

// item: { name, lesson, chapterIdx?, track?, chapters?, days? }  chapters filter exercises with chapterOf().
// `days`: a project without exercises in the app. It counts the days that the learner marked as done.
// chapterIdx is the 0-based "## " heading of the lesson file (a test checks it matches `chapterMatch`).
export const GOALS = [
  {
    id: 'python', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'Python', langIcon: '🐍',
    build: 'APIs, servers and databases in Python, Node.js, Java or PHP',
    stages: [
      { title: 'Programming basics', hours: 40, why: 'Think in steps: values, decisions, loops, functions and collections.',
        skills: ['variables', 'if / loops', 'functions', 'lists & dicts', 'comprehensions'],
        items: [{ name: 'Python Foundations, Chapters 1–4', lesson: 'python-foundation', track: 'python-foundation', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 30, dsa: true, why: 'Recursion, sorting, searching and the patterns every interview and real system uses.',
        skills: ['recursion', 'Big-O', 'binary search', 'two pointers', 'sliding window', 'heaps', 'trees & graphs', 'DP'],
        items: [
          { name: 'Recursion (Chapter 4B)', lesson: 'python-foundation', chapterIdx: 4, chapterMatch: '4B', track: 'python-foundation', chapters: ['4B'] },
          { name: 'Algorithms & patterns (Chapter 4C)', lesson: 'python-foundation', chapterIdx: 5, chapterMatch: '4C', track: 'python-foundation', chapters: ['4C'] }
        ] },
      { title: 'Core Python', hours: 45, why: 'Write real programs: OOP, types, errors, files, testing and your first API.',
        skills: ['OOP', 'type hints', 'errors', 'files & CSV', 'pytest', 'SQL basics'],
        items: [{ name: 'Python Core (Chapters 5–12)', lesson: 'python-core', track: 'python-core' }] },
      { title: 'Web & APIs', hours: 50, why: 'Build and secure backends: async, FastAPI, auth, deployment.',
        skills: ['async', 'FastAPI', 'auth & security', 'Docker', 'Django'],
        items: [{ name: 'Python Web & APIs (Chapters 13–24)', lesson: 'python-web', track: 'python-web' }] },
      { title: 'Projects and capstone', hours: 40,
        why: 'Build something real from a blank page, with no step-by-step help. A checker on your PC tests every day.',
        skills: ['planning', 'transactions', 'payments', 'debugging', 'shipping'],
        items: [{ name: 'Build a shop in 10 days, on your own PC', lesson: 'python-shop', days: 10 }] },
      { title: 'Work 2x with AI', hours: 15, soon: 'Judge, fix and improve AI-written code',
        why: 'Use AI as a fast helper while you stay the one who understands and decides.', skills: ['reviewing AI code', 'finding its bugs', 'good prompts'], items: [] }
    ]
  },
  {
    id: 'backend-node', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'Node.js', langIcon: '🟢',
    build: 'APIs, servers and databases in Python, Node.js, Java or PHP',
    stages: [
      { title: 'Programming basics: JavaScript', hours: 55, why: 'Node.js is JavaScript on the server, so the language comes first.',
        skills: ['variables', 'functions', 'arrays & objects', 'async / await'],
        items: [{ name: 'JavaScript, Chapters 1–15', lesson: 'jscore', track: 'jscore', chapters: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'] }] },
      { title: 'DSA: think like a problem solver', hours: 20, dsa: true, why: 'Pick the right data structure and see why code is slow.',
        skills: ['Big-O', 'Set & Map', 'stacks & queues', 'searching & sorting'],
        items: [
          { name: 'DSA in JavaScript (JS Chapter 16)', lesson: 'jscore', chapterIdx: 15, chapterMatch: '16', track: 'jscore', chapters: ['16'] },
          { name: 'Optional: algorithm patterns in Python (4C)', lesson: 'python-foundation', chapterIdx: 5, chapterMatch: '4C', track: 'python-foundation', chapters: ['4C'], optional: true }
        ] },
      { title: 'Node.js servers and APIs', hours: 35, why: 'Express routes, middleware, auth, real-time and the bugs that hit real servers.',
        skills: ['Express', 'middleware', 'JWT & sessions', 'race conditions'],
        items: [{ name: 'Node.js, Chapters 1–10', lesson: 'node', track: 'node' }] },
      { title: 'Databases: SQL', hours: 30, why: 'Every backend stores data. Learn queries, joins, indexes and transactions.',
        skills: ['SELECT & JOIN', 'GROUP BY', 'indexes', 'transactions'],
        items: [{ name: 'SQL & Databases', lesson: 'sql', track: 'sql' }] },
      { title: 'Projects and capstone', hours: 40, soon: 'Build a shop backend on your own PC',
        why: 'Ship a real backend and prove you can do it without help.', skills: ['planning', 'debugging', 'shipping'], items: [] },
      { title: 'Work 2x with AI', hours: 15, soon: 'Judge, fix and improve AI-written code',
        why: 'Use AI as a fast helper while you stay the one who understands and decides.', skills: ['reviewing AI code', 'finding its bugs', 'good prompts'], items: [] }
    ]
  },
  {
    id: 'backend-java', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'Java', langIcon: '☕',
    build: 'APIs, servers and databases in Python, Node.js, Java or PHP',
    note: `Practise with ${javaMeta.codingExercises} Java coding tasks and ${javaMeta.knowledgeChecks} knowledge checks. Run local projects with JDK 21. Record your evidence separately from graded practice.`,
    stages: [
      { title: 'Programming basics: Java', hours: 45, why: 'Types, decisions, loops, collections and streams in Java.',
        skills: ['types', 'if / loops', 'ArrayList & Map', 'streams'],
        items: [{ name: 'Java, Chapters 1–4', lesson: 'java', track: 'java', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 30, dsa: true, why: 'Trace recursive calls and compare search strategies.',
        skills: ['recursion', 'backtracking', 'sorting', 'graphs'], items: [{ name: 'Java, Chapters 4B–4C', lesson: 'java', chapterIdx: 4, chapterMatch: '4B', track: 'java', chapters: ['4B', '4C'] }] },
      { title: 'Core Java', hours: 50, why: 'Methods, objects, types, files, tests and the JVM. Trace references and diagnose retained objects.',
        skills: ['OOP', 'generics', 'exceptions', 'JDBC & JPA', 'JUnit'],
        items: [{ name: 'Java, Chapters 5–11B', lesson: 'java', assessments: false, chapterIdx: 6, chapterMatch: '5', track: 'java', chapters: ['5', '6', '7', '8', '9', '9B', '9C', '10', '10B', '11', '11B'] }] },
      { title: 'Web with Spring Boot', hours: 55, why: 'APIs, concurrency, security, deployment and running services at scale.',
        skills: ['Spring Boot', 'thread safety', 'security', 'Docker', 'caching'],
        items: [{ name: 'Java, Chapters 12–20B', lesson: 'java', assessments: false, chapterIdx: 17, chapterMatch: '12', track: 'java', chapters: ['12', '12B', '13', '13B', '13C', '14', '15', '16', '17', '18', '19', '20', '20B'] }] },
      { title: 'Projects and capstone', hours: 40, why: 'Pass three independent projects and try the local shop in Chapter 20.',
        skills: ['planning', 'debugging', 'shipping'], items: ['11', '18', '20'].map((chapter, i) => ({ name: 'Java project, Chapter ' + chapter, lesson: 'java', track: 'java', chapterIdx: [15, 26, 28][i], chapterMatch: chapter, chapters: [chapter], assessments: true })) },
      { title: 'Architecture and professional capstones', hours: 45, why: 'Design reliable handoffs, then prove your work with local tests and an incident report.',
        skills: ['messaging', 'file processing', 'service reliability', 'profiling'], items: [
          { name: 'Java, Chapters 21–24', lesson: 'java', track: 'java', chapters: ['21', '22', '23', '24'], chapterIdx: 30, chapterMatch: '21' },
          { name: 'Manifest reconciler evidence', lesson: 'java', lab: '22/22.4' },
          { name: 'Reservation API evidence', lesson: 'java', lab: '23/23.4' },
          { name: 'Incident report evidence', lesson: 'java', lab: '24/24.4' }
        ] }
    ]
  },
  {
    id: 'backend-php', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'PHP', langIcon: '🐘',
    build: 'APIs, servers and databases in Python, Node.js, Java or PHP',
    note: 'PHP practice is one quick-check question per chapter for now.',
    stages: [
      { title: 'Programming basics: PHP', hours: 40, why: 'Types, decisions, loops, arrays and functional helpers in PHP.',
        skills: ['types', 'if / loops / match', 'arrays', 'generators'],
        items: [{ name: 'PHP, Chapters 1–4', lesson: 'php', track: 'php', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 30, dsa: true, soon: 'DSA in PHP is being written',
        why: 'Until then, Python 4C or JavaScript Chapter 16 teach the same patterns.', skills: ['Big-O', 'hash maps', 'sorting', 'trees & graphs'], items: [] },
      { title: 'Core PHP', hours: 45, why: 'Functions, OOP, strict types, errors, files, databases with PDO and testing.',
        skills: ['OOP', 'strict types', 'PDO', 'PHPUnit'],
        items: [{ name: 'PHP, Chapters 5–11', lesson: 'php', chapterIdx: 4, chapterMatch: '5', track: 'php', chapters: ['5', '6', '7', '8', '9', '10', '11'] }] },
      { title: 'Web APIs and security', hours: 40, why: 'Routing, validation, concurrency, security, deployment and the frontend bridge.',
        skills: ['routing', 'validation', 'JWT', 'Docker'],
        items: [{ name: 'PHP, Chapters 12–16', lesson: 'php', chapterIdx: 11, chapterMatch: '12', track: 'php', chapters: ['12', '13', '14', '15', '16'] }] },
      { title: 'Projects and capstone', hours: 40, soon: 'Build a shop backend on your own PC',
        why: 'Ship a real backend and prove you can do it without help.', skills: ['planning', 'debugging', 'shipping'], items: [] },
      { title: 'Work 2x with AI', hours: 15, soon: 'Judge, fix and improve AI-written code',
        why: 'Use AI as a fast helper while you stay the one who understands and decides.', skills: ['reviewing AI code', 'finding its bugs', 'good prompts'], items: [] }
    ]
  },
  {
    id: 'frontend', icon: '🎨', name: 'Frontend developer',
    build: 'websites, web apps and interactive UIs',
    stages: [
      { title: 'Build pages: HTML and CSS', hours: 50, why: 'Structure and style any page, on phone and desktop.',
        skills: ['semantic HTML', 'forms', 'flexbox & grid', 'responsive design'],
        items: [
          { name: 'HTML', lesson: 'html', track: 'html' },
          { name: 'CSS', lesson: 'css', track: 'css' }
        ] },
      { title: 'Programming basics: JavaScript', hours: 55, why: 'Make pages do things: logic, the DOM, events, fetching data.',
        skills: ['values & loops', 'functions', 'arrays & objects', 'DOM & events', 'async & fetch'],
        items: [{ name: 'JavaScript, Chapters 1–15', lesson: 'jscore', track: 'jscore', chapters: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'] }] },
      { title: 'DSA: think like a problem solver', hours: 20, dsa: true, why: 'Pick the right data structure and see why code is slow.',
        skills: ['Big-O', 'Map & Set', 'stacks & queues', 'binary search', 'recursion'],
        items: [
          { name: 'DSA for frontend (JS Chapter 16)', lesson: 'jscore', chapterIdx: 15, chapterMatch: '16', track: 'jscore', chapters: ['16'] },
          { name: 'Optional: algorithm patterns in Python (4C)', lesson: 'python-foundation', chapterIdx: 5, chapterMatch: '4C', track: 'python-foundation', chapters: ['4C'], optional: true }
        ] },
      { title: 'Your stack: TypeScript and React', hours: 60, why: 'Build safe, component-based apps the way teams do.',
        skills: ['types', 'components', 'state & effects', 'forms', 'routing'],
        items: [
          { name: 'JavaScript, Chapters 17–20', lesson: 'jscore', chapterIdx: 16, chapterMatch: '17', track: 'jscore', chapters: ['17', '18', '19', '20'] },
          { name: 'TypeScript', lesson: 'ts', track: 'ts' },
          { name: 'React', lesson: 'react', track: 'react' }
        ] },
      { title: 'Projects and capstone', hours: 40, soon: 'State, build tools, performance, then a final frontend exam',
        why: 'Ship a full app and prove you can do it without help.', skills: ['planning', 'debugging', 'shipping'], items: [] },
      { title: 'Work 2x with AI', hours: 15, soon: 'Judge, fix and improve AI-written code',
        why: 'Use AI as a fast helper while you stay the one who understands and decides.', skills: ['reviewing AI code', 'finding its bugs', 'good prompts'], items: [] }
    ]
  },
  {
    id: 'data', icon: '📊', name: 'Data analyst',
    build: 'reports, dashboards and answers from data',
    stages: [
      { title: 'Programming basics', hours: 40, why: 'Think in steps: values, decisions, loops, functions and collections.',
        skills: ['variables', 'if / loops', 'functions', 'lists & dicts', 'comprehensions'],
        items: [{ name: 'Python Foundations, Chapters 1–4', lesson: 'python-foundation', track: 'python-foundation', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 20, dsa: true, why: 'Sorting, searching and counting patterns make data work fast and correct.',
        skills: ['Big-O', 'sorting', 'binary search', 'prefix sums', 'sliding window'],
        items: [
          { name: 'Recursion (Chapter 4B)', lesson: 'python-foundation', chapterIdx: 4, chapterMatch: '4B', track: 'python-foundation', chapters: ['4B'] },
          { name: 'Algorithms & patterns (Chapter 4C)', lesson: 'python-foundation', chapterIdx: 5, chapterMatch: '4C', track: 'python-foundation', chapters: ['4C'] }
        ] },
      { title: 'Core Python: errors, files, SQL and tests', hours: 40,
        why: 'Learn to reject malformed input and check results before analysing larger datasets.',
        skills: ['exceptions', 'CSV', 'SQLite', 'pytest'],
        items: [{ name: 'Core Python, Chapters 8–11', lesson: 'python-core', chapterIdx: 3, chapterMatch: '8', track: 'python-core', chapters: ['8', '9', '10', '11'] },
          { name: 'Validate a messy CSV', lesson: 'python-core', lab: '9/9.9' }] },
      { title: 'Data Science: NumPy, pandas, charts and ML', hours: 50,
        why: 'Explore distributions, reconcile joins and compare a forecast with a baseline.',
        skills: ['arrays', 'statistics', 'data quality', 'charts', 'validation'],
        items: [{ name: 'Data Science, Chapters 25–30', lesson: 'python-extras', track: 'python-extras', exclude: ['python-c28-mastery', 'python-c28-cap-school'] }] },
      { title: 'Projects and independent report', hours: 30,
        why: 'Pass both coding projects. Build and defend a report on unseen data. Lab marks are self-reported.',
        skills: ['reconciliation', 'reporting', 'recovery', 'limitations'],
        items: [
          { name: 'Independent analytics capstone', lesson: 'python-extras', lab: '28/28.6' },
          { name: 'Delivery Quality Report', lesson: 'python-extras', track: 'python-extras', challenge: 'python-c28-mastery' },
          { name: 'School Results Analyzer', lesson: 'python-extras', track: 'python-extras', challenge: 'python-c28-cap-school' },
          { name: 'Final report and defence', lesson: 'python-extras', lab: '30/30.6' }
        ] },
      { title: 'Work 2x with AI', hours: 15, soon: 'Judge, fix and improve AI-written analysis',
        why: 'Use AI as a fast helper while you stay the one who checks the numbers.', skills: ['checking AI answers', 'spotting wrong numbers', 'good prompts'], items: [] }
    ]
  }
];

export function currentGoal() {
  let id = null;
  try { id = localStorage.getItem(GOAL_KEY); } catch (e) { /* storage off */ }
  if (!id) id = STATE.langPref === 'python' ? 'python' : null;
  return GOALS.find(g => g.id === id) || null;
}

/** The goal cards: one per group (all backend languages share one card). */
export function goalCards() {
  return GOALS.filter((g, i) => !g.group || GOALS.findIndex(x => x.group === g.group) === i);
}

/** Other goals in the same group, e.g. the backend languages. */
export function groupGoals(goal) {
  return goal && goal.group ? GOALS.filter(g => g.group === goal.group) : [];
}

export function setGoal(id) {
  try { localStorage.setItem(GOAL_KEY, id); } catch (e) { /* storage off */ }
}

export function itemStats(item) {
  if (item.days) return { passed: (labCounts(STATE, item.lesson) || { done: 0 }).done, total: item.days };
  if (item.lab) return { passed: STATE.labs?.[item.lesson]?.[item.lab] ? 1 : 0, total: 1 };
  if (!item.track) return { passed: 0, total: 0 };
  let chs = trackChallenges(item.track);
  if (item.challenge) chs = chs.filter(c => c.id === item.challenge);
  if (item.exclude) chs = chs.filter(c => !item.exclude.includes(c.id));
  if (item.assessments !== undefined) chs = chs.filter(c => !!c.assessment === item.assessments);
  if (item.chapters) chs = chs.filter(c => item.chapters.indexOf(String(chapterOf(c))) !== -1);
  return { passed: chs.filter(c => isChallengePassed(STATE, c.id)).length, total: chs.length };
}

/** Stage states: done, now (the first unfinished real stage), next, or soon (being built). */
export function stageStates(goal) {
  let foundNow = false;
  return goal.stages.map(function (st) {
    if (st.soon) return { state: 'soon', passed: 0, total: 0 };
    let passed = 0, total = 0;
    st.items.forEach(function (it) { if (it.optional) return; const s = itemStats(it); passed += s.passed; total += s.total; });
    const done = total > 0 && passed >= total;
    let state = done ? 'done' : 'next';
    if (!done && !foundNow) { state = 'now'; foundNow = true; }
    return { state: state, passed: passed, total: total };
  });
}

