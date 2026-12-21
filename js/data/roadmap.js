/** Roadmap data: goals, their stages, and progress helpers (no DOM, so tests can import it). */
import { STATE } from '../engine/app-context.js';
import { trackChallenges, isChallengePassed } from '../engine/core.js';

/** Same rule as chapterOf() in render/exercise.js: 3 for python-c3-x, '4B' for python-c4b-x. */
function chapterOf(c) {
  const m = /^(?:python|html|css|js|ts|react)-(?:kc-)?c(\d+)([bc])?(?:-|$)/.exec(c && c.id || '');
  if (!m) return null;
  return m[2] ? m[1] + m[2].toUpperCase() : Number(m[1]);
}

const GOAL_KEY = 'gethucode.goal';

// item: { name, lesson, chapterIdx?, track?, chapters? }  chapters filter exercises with chapterOf().
// chapterIdx is the 0-based "## " heading of the lesson file (a test checks it matches `chapterMatch`).
export const GOALS = [
  {
    id: 'python', icon: '🐍', name: 'Python backend developer',
    build: 'APIs, automation scripts, backends with databases',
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
      { title: 'Projects and capstone', hours: 40, soon: 'Build a shop in 10 days, on your own PC',
        why: 'Build something real from a blank page, with no step-by-step help.', skills: ['planning', 'debugging', 'shipping'], items: [] },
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
      { title: 'Data Science: NumPy and Pandas', hours: 35, why: 'Load, clean, group and summarise real data.',
        skills: ['NumPy arrays', 'DataFrames', 'cleaning', 'groupby', 'joins'],
        items: [{ name: 'Python Data Science', lesson: 'python-extras', track: 'python-extras' }] },
      { title: 'Core Python: files, SQL and testing', hours: 40, why: 'Read files, query SQLite, handle errors and test your analysis code.',
        skills: ['files & CSV', 'SQL with sqlite3', 'errors', 'pytest', 'type hints'],
        items: [{ name: 'Python Core (Chapters 5–12)', lesson: 'python-core', track: 'python-core' }] },
      { title: 'Projects and capstone', hours: 30, soon: 'Charts, statistics and a full data report',
        why: 'Answer a real question from a messy dataset, end to end.', skills: ['asking questions', 'cleaning', 'telling the story'], items: [] },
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

export function setGoal(id) {
  try { localStorage.setItem(GOAL_KEY, id); } catch (e) { /* storage off */ }
}

export function itemStats(item) {
  if (!item.track) return { passed: 0, total: 0 };
  let chs = trackChallenges(item.track);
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

