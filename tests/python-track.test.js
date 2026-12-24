import { describe, it, expect } from 'vitest';
import fs from 'fs';
import { TRACKS, PYTHON_SUB_TRACKS } from '../js/data/constants.js';
import { DISABLED_CHALLENGES, isPlayableChallenge } from '../js/data/challengeHealth.js';
import { pyVizDoc, pyVizPlaceholderDoc } from '../js/render/pyviz.js';

const track = id => TRACKS.find(t => t.id === id);

describe('Python roadmap order', () => {
  it('opens Data Science independently of Core', () => {
    expect(PYTHON_SUB_TRACKS.slice(0, 4)).toEqual(['python-foundation', 'python-core', 'python-extras', 'python-web']);
    expect(track('python-extras').deps).toEqual(['python-foundation']);
    expect(track('python-extras').name).toBe('Python: Data Science');
  });

  it('offers valid next lessons and reaches the shared labs without a frontend exam', async () => {
    const { isReady, nextPythonTracks, trackChallenges } = await import('../js/engine/core.js');
    const { STATE } = await import('../js/engine/app-context.js');
    const original = STATE.langPref;
    try {
      STATE.langPref = 'python';
      const state = { langPref: 'python', progress: {} };
      const next = from => nextPythonTracks(state, from).map(t => t.id);
      const pass = id => {
        const exercises = trackChallenges(id);
        expect(exercises.length, id).toBeGreaterThan(0);
        exercises.forEach(c => { state.progress[c.id] = { pass: true }; });
      };
      expect(next()).toEqual(['python-foundation']);
      expect(next('python-foundation')).toEqual([]);
      pass('python-foundation');
      expect(next('python-foundation')).toEqual(['python-core', 'python-extras']);
      expect(next('python-extras')).toEqual(['python-core']);
      state.progress[trackChallenges('python-extras')[0].id] = { pass: false };
      expect(next()[0]).toBe('python-extras');
      // Backend language tracks are ready from the start (no exam first).
      for (const id of ['sql', 'node', 'java', 'php']) expect(isReady(state, id), id).toBe(true);
      pass('python-core');
      expect(next('python-core')[0]).toBe('python-web');
      expect(isReady({ ...state, langPref: 'js' }, 'sql')).toBe(true);
      expect(isReady(state, 'polyglot-survey')).toBe(false);
      pass('python-web');
      expect(next('python-web')[0]).toBe('python-polyglot');
      expect(isReady(state, 'polyglot-survey')).toBe(true);
      pass('python-polyglot');
      pass('python-extras');
      expect(next()).toEqual([]);
      for (const id of ['sql', 'testing', 'devops', 'security']) {
        expect(isReady(state, id), id).toBe(true);
        pass(id);
      }
    } finally {
      STATE.langPref = original;
    }
  }, 30000);

  it('keeps data science and backend polyglot content in separate files', () => {
    const extras = fs.readFileSync('languages/python/lesson/lessons/extras.md', 'utf8');
    const poly = fs.readFileSync('languages/python/lesson/tutorial-polyglot.md', 'utf8');
    expect(extras).toMatch(/NumPy/);
    expect(extras).not.toMatch(/Backend Edition/);
    expect(poly.length).toBeGreaterThan(1000);
  });
});

describe('Python mastery', () => {
  it('grades every knowledge check with exactly one passing choice', async () => {
    const { grade, trackChallenges } = await import('../js/engine/core.js');
    const checks = PYTHON_SUB_TRACKS.flatMap(trackChallenges).filter(c => c.type === 'mcq');
    expect(checks).toHaveLength(18);
    for (const check of checks) {
      expect(check.options).toHaveLength(4);
      expect(check.options.filter((_, optionIndex) => grade(check, { optionIndex })), check.id).toHaveLength(1);
    }
  });
  it('counts shared labs once, separates weekly attempts and lists every failed exercise to try again', async () => {
    const { languageStats, pythonActivity } = await import('../js/engine/core.js');
    const week = 604800000;
    const now = week * 4;
    const progress = {
      'python-c1-print': { pass: true, attempts: 2, history: [{ ts: now - week, ok: false }, { ts: now, ok: true }] },
      'python-c1-vars': { pass: false, attempts: 2, history: [{ ts: now - week * 2, ok: false }, { ts: now - 10, ok: false }] },
      'python-c5-flex': { pass: false, attempts: 6 },
      'python-univ-poly-01': { pass: true },
      'html-01': { pass: true, history: [{ ts: now, ok: true }] }
    };
    const state = { progress, langPref: 'python' };
    expect(languageStats(state, 'python')).toMatchObject({ total: 430, passed: 2 });
    const stats = pythonActivity(state, now);
    expect(stats.tried).toBe(4);
    expect(stats.periods).toEqual([{ attempts: 2, passed: 1 }, { attempts: 1, passed: 0 }]);
    expect(stats.review.map(c => c.id)).toEqual(['python-c5-flex', 'python-c1-vars']);
  });
  it.each(PYTHON_SUB_TRACKS.filter(id => id !== 'python-summarizer'))('%s has one complete rubric and a required project', async id => {
    const { trackChallenges } = await import('../js/engine/core.js');
    const { masteryConfig, trackMastery } = await import('../js/render/mastery.js');
    const cfg = masteryConfig(id);
    const items = trackChallenges(id);
    const score = passed => trackMastery(items, passed, cfg.capstone, id);
    expect(cfg.skills.reduce((n, skill) => n + skill.weight, 0)).toBe(100);
    for (const item of items) {
      expect(cfg.skills.filter(skill => skill.test(item)), item.id).toHaveLength(1);
    }
    const projects = items.filter(c => c.assessment);
    expect(projects).toHaveLength(1);
    expect(projects[0]).toMatchObject({ id: cfg.capstone, type: 'code', level: 'mastery' });
    expect(projects[0].testCases.every(t => t.preserveInput)).toBe(true);
    expect(score(() => false)).toMatchObject({ overall: 0, mastered: false });
    expect(score(key => key === cfg.capstone)).toMatchObject({ overall: 15, mastered: false });
    expect(score(key => key !== cfg.capstone)).toMatchObject({
      overall: 85, mastered: false, next: { id: cfg.capstone }
    });
    expect(score(() => true)).toMatchObject({ overall: 100, mastered: true, next: null });
  });

  it('requires evidence in every skill and uses unrounded fractions at the threshold', async () => {
    const { trackChallenges } = await import('../js/engine/core.js');
    const { trackMastery } = await import('../js/render/mastery.js');
    const id = 'python-foundation';
    const items = trackChallenges(id);
    const score = missed => trackMastery(items, key => !missed.includes(key), null, id);
    const bugs = items.filter(c => c.id.endsWith('-bug')).map(c => c.id);
    const quizzes = items.filter(c => c.type === 'mcq').map(c => c.id);
    const projects = items.filter(c => c.id.endsWith('-project')).map(c => c.id);
    expect(score(bugs)).toMatchObject({ overall: 90, mastered: false, next: { id: bugs[0] } });
    const boundary = [...bugs.slice(0, 3), ...quizzes.slice(0, 2), ...projects.slice(0, 1)];
    expect(score([...boundary, 'python-c4c-tree', 'python-c4c-p-band', 'python-c4c-p-hops'])).toMatchObject({ overall: 85, mastered: true });
    expect(score(boundary)).toMatchObject({ overall: 87, mastered: true });
    expect(score([...boundary, projects[1]])).toMatchObject({ overall: 84, mastered: false });
  });

  it('keeps the practice ladder and practice capstones optional for the next track', async () => {
    const { getAllChallenges } = await import('../js/data/challengeLoader.js');
    const { defaultState } = await import('../js/engine/state.js');
    const { isReady } = await import('../js/engine/core.js');
    const practice = c => /^python-c\w+-(p|cap)-/.test(c.id);
    const items = getAllChallenges().filter(c => c.id.startsWith('python-'));
    expect(items.filter(practice)).toHaveLength(143);
    const state = defaultState();
    state.langPref = 'python';
    for (const c of items) if (!practice(c) && !c.assessment) state.progress[c.id] = { pass: true };
    for (const id of PYTHON_SUB_TRACKS) expect(isReady(state, id), id).toBe(true);
  });

  it('keeps pre-assessment progress, unlocks, attempts and notes across a save and reload', async () => {
    const { defaultState, saveProgress, loadProgress, STORAGE_KEY } = await import('../js/engine/state.js');
    const { trackChallenges, nextPythonTracks, isReady, isChallengePassed } = await import('../js/engine/core.js');
    const { trackMastery } = await import('../js/render/mastery.js');
    const original = localStorage.getItem(STORAGE_KEY);
    try {
      const old = defaultState();
      old.langPref = 'python';
      old.notes = { 'python-c1-vars': 'Review names' };
      for (const id of PYTHON_SUB_TRACKS) {
        for (const c of trackChallenges(id).filter(c => !c.assessment)) {
          old.progress[c.id] = { pass: true, attempts: 2, history: [{ ok: false }, { ok: true }] };
        }
      }
      expect(Object.keys(old.progress)).toHaveLength(413);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(old));
      const loaded = loadProgress();
      expect(nextPythonTracks(loaded)).toEqual([]);
      for (const id of [...PYTHON_SUB_TRACKS, 'sql', 'testing']) expect(isReady(loaded, id), id).toBe(true);
      const items = trackChallenges('python-core');
      const project = items.find(c => c.assessment);
      loaded.skippedChallenges[project.id] = true;
      loaded.progress[project.id] = { pass: false, attempts: 3 };
      const score = state => trackMastery(items, key => isChallengePassed(state, key), null, 'python-core');
      expect(score(loaded).mastered).toBe(false);
      loaded.progress[project.id].pass = true;
      saveProgress(loaded);
      const restored = loadProgress();
      expect(score(restored).mastered).toBe(true);
      expect(restored.notes).toEqual(old.notes);
      expect(restored.progress).toMatchObject(old.progress);
    } finally {
      if (original === null) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, original);
    }
  });
});

describe('Chapter 1 challenges', () => {
  it('are all playable again', () => {
    ['python-c1-vars', 'python-c1-math', 'python-c1-string-methods', 'python-c1-functions', 'python-c1-project']
      .forEach(id => expect(DISABLED_CHALLENGES.has ? DISABLED_CHALLENGES.has(id) : DISABLED_CHALLENGES.includes(id)).toBe(false));
  });
});

describe('Python step visualiser', () => {
  it('builds a page with code, steps and friendly error help', () => {
    const html = pyVizDoc('x = 1\nprint(y)', {
      steps: [{ line: 1, ev: 'line', stack: [{ name: 'main program', vars: [] }], olen: 0 }],
      output: '',
      error: { type: 'NameError', msg: "name 'y' is not defined", line: 2 }
    });
    expect(html).toMatch(/^<!DOCTYPE html>/i);
    expect(html).toContain('NameError');
    expect(pyVizPlaceholderDoc()).toContain('Run');
  });
});

import { chapterOf, questionLine } from '../js/render/exercise.js';
describe('Exercise cards', () => {
  it('finds the chapter and keeps the question to one sentence', () => {
    expect(chapterOf({ id: 'python-c12-project' })).toBe(12);
    expect(chapterOf({ id: 'python-kc-c3' })).toBe(3);
    expect(chapterOf({ id: 'js-cw-01' })).toBe(null);
    expect(questionLine({ prompt: 'Write `greet(name)` that returns "Hello, {name}! Welcome." using an f-string. More text here.' }))
      .toBe('Write greet(name) that returns "Hello, {name}! Welcome." using an f-string.');
  });
});

describe('Python chapter demos', () => {
  it('has a real program for every Foundations chapter', async () => {
    const { pyDemoFor } = await import('../js/render/pydemo.js');
    ['Chapter 1 — First Light', 'Chapter 2 — Control Flow', 'Chapter 3 — Collections', 'Chapter 4 — Comprehensions',
      'Chapter 4B — Recursion', 'Chapter 4C — Sorting'].forEach(title => {
      const d = pyDemoFor('python-foundation', title);
      expect(d && d.code.length).toBeGreaterThan(3);
      expect(d.watch.length).toBeGreaterThan(0);
    });
    expect(pyDemoFor('python-core', 'Chapter 5 — Files')).toBe(null);
  });

  it('links each exercise exactly once in its own Python lesson', async () => {
    const { LESSONS } = await import('../js/data/lessons.js');
    const { trackChallenges } = await import('../js/engine/core.js');
    for (const id of PYTHON_SUB_TRACKS) {
      const md = fs.readFileSync(LESSONS.find(l => l.id === id).path, 'utf8');
      if (id === 'python-foundation') expect(md).not.toMatch(/### Animlab/);
      const expected = trackChallenges(id).map(c => c.title);
      expect(new Set(expected).size, id).toBe(expected.length);
      expect([...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1]), id).toEqual(expected);
    }
  });
});

describe('Data Science track', () => {
  it('opens after Foundations and holds only NumPy / Pandas / charts / ML exercises', () => {
    expect(track('python-extras').deps).toEqual(['python-foundation']);
    const dir = 'languages/python/challenges/data-science';
    const files = fs.readdirSync(dir);
    expect(files.length).toBeGreaterThanOrEqual(16);
    files.forEach(f => {
      const c = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8'));
      expect(c.track).toBe('python-pt4');
      if (c.id !== 'python-c29-choose') expect(c.solutionCode).toMatch(/import (numpy|pandas|matplotlib)|from sklearn/);
    });
  });
});

describe('Exercise chapters', () => {
  it('reads 4B / 4C and data science chapter ids', async () => {
    const { chapterOf, PY_CHAPTERS } = await import('../js/render/exercise.js');
    expect(chapterOf({ id: 'python-c4b-power' })).toBe('4B');
    expect(chapterOf({ id: 'python-c4c-project' })).toBe('4C');
    expect(chapterOf({ id: 'python-c27-filter' })).toBe(27);
    expect(chapterOf({ id: 'python-kc-c3' })).toBe(3);
    expect(PY_CHAPTERS['4B']).toBe('Recursion');
    expect(PY_CHAPTERS[28]).toBe('Pandas Advanced');
  });
});

describe('Lesson lab stepper', () => {
  it('labels lab headings as short pills', async () => {
    const { labLabel } = await import('../js/render/labsteps.js');
    expect(labLabel('Lab 2.3 — for Loops: Serving the Queue')).toEqual({ pill: '2.3', title: 'for Loops: Serving the Queue' });
    expect(labLabel('Lab 4B.1 — The Two Rules of Recursion').pill).toBe('4B.1');
    expect(labLabel('Synthesis Project — Pattern Forge').pill).toBe('🛠 Project');
    expect(labLabel('Final Project — Kavi\'s Billing App').pill).toBe('🏁 Final');
    expect(labLabel('Spot the Bug').pill).toBe('🐞 Bug');
  });

  it('puts Data Science right after Core in the lesson order', async () => {
    const { LESSONS } = await import('../js/data/lessons.js');
    const ids = LESSONS.map(l => l.id).filter(id => id.startsWith('python-'));
    expect(ids.slice(0, 4)).toEqual(['python-foundation', 'python-core', 'python-extras', 'python-web']);
  });
});

describe('Recommended order', () => {
  it('asks only for the tracks that a track really needs', async () => {
    const core = await import('../js/engine/core.js');
    const st = { progress: {} };
    const pass = id => core.trackChallenges(id).forEach(c => { st.progress[c.id] = { pass: true }; });
    ['html', 'css', 'jscore'].forEach(pass);
    expect(core.isReady(st, 'modern-css')).toBe(true);
    expect(core.isReady(st, 'pwa-apis')).toBe(true);
    expect(core.isReady(st, 'meta-frameworks')).toBe(false);
    pass('react');
    expect(core.isReady(st, 'meta-frameworks')).toBe(true);
    expect(core.isReady(st, 'build-tools')).toBe(false);
    pass('state-management');
    expect(core.isReady(st, 'build-tools')).toBe(true);
    expect(core.isReady({ progress: {} }, 'pwa-apis')).toBe(false);
  });

});

describe('Frontend lessons', () => {
  it('every "→ Challenge:" link in the HTML, CSS and JS lessons opens a real exercise', async () => {
    const fs = await import('fs');
    const { FRONTEND_CHALLENGES } = await import('../js/data/frontendChallenges.js');
    for (const [track, dir] of [['html', 'html'], ['css', 'css'], ['jscore', 'javascript']]) {
      const md = fs.readFileSync('lessons/' + dir + '/tutorial.md', 'utf8');
      const titles = [...md.matchAll(/→ Challenge: (.+?)\*\*/g)].map(m => m[1]);
      expect(titles.length).toBeGreaterThan(9);
      for (const t of titles) expect(FRONTEND_CHALLENGES.some(c => c.title === t && c.track === track), t).toBe(true);
    }
  });
});

describe('HTML mastery score', () => {
  it('needs the skills AND the capstone', async () => {
    const { trackMastery } = await import('../js/render/mastery.js');
    const { FRONTEND_CHALLENGES } = await import('../js/data/frontendChallenges.js');
    const html = FRONTEND_CHALLENGES.filter(c => c.track === 'html');
    expect(trackMastery(html, () => false, 'html-c12-capstone').overall).toBe(0);
    const all = trackMastery(html, () => true, 'html-c12-capstone');
    expect(all.overall).toBe(100);
    expect(all.mastered).toBe(true);
    const noCap = trackMastery(html, id => id !== 'html-c12-capstone', 'html-c12-capstone');
    expect(noCap.mastered).toBe(false);
    expect(all.skills.length).toBe(7);
  });
});

describe('CSS track', () => {
  it('has 2+ exercises in every chapter, a capstone and a 7-skill mastery score', async () => {
    const { trackMastery, masteryConfig } = await import('../js/render/mastery.js');
    const { FRONTEND_CHALLENGES } = await import('../js/data/frontendChallenges.js');
    const css = FRONTEND_CHALLENGES.filter(c => c.track === 'css');
    const per = {};
    css.forEach(c => { const n = Number(c.id.match(/^css-(?:kc-)?c(\d+)-/)[1]); per[n] = (per[n] || 0) + 1; });
    for (let n = 1; n <= 20; n++) expect(per[n]).toBeGreaterThanOrEqual(n === 20 ? 7 : 5);
    expect(css.length).toBeGreaterThanOrEqual(120);
    // quiz answers must not always be option A
    const { optionOrder } = await import('../js/utils/options.js');
    const firstShown = css.filter(c => c.type === 'mcq').map(c => c.options[optionOrder(c)[0]].correct);
    expect(firstShown.filter(Boolean).length).toBeLessThan(firstShown.length / 2);
    expect(new Set(css.map(c => c.id)).size).toBe(css.length);
    const cfg = masteryConfig('css');
    expect(css.some(c => c.id === cfg.capstone)).toBe(true);
    const all = trackMastery(css, () => true, cfg.capstone, 'css');
    expect(all.skills.length).toBe(9);
    expect(all.mastered).toBe(true);
    expect(trackMastery(css, id => id !== cfg.capstone, cfg.capstone, 'css').mastered).toBe(false);
    expect(trackMastery(css, id => id !== 'css-c19-portfolio', cfg.capstone, 'css').mastered).toBe(false);
    expect(trackMastery(css, id => id !== 'css-c20-pricing', cfg.capstone, 'css').mastered).toBe(false);
    expect(all.skills.reduce((a, s) => a + s.weight, 0)).toBe(100);
  });
});

describe('JavaScript track', () => {
  it('has 20 chapters with 5+ exercises, linked lessons, projects and a mastery score', async () => {
    const fs = await import('fs');
    const { trackMastery, masteryConfig } = await import('../js/render/mastery.js');
    const { FRONTEND_CHALLENGES } = await import('../js/data/frontendChallenges.js');
    const js = FRONTEND_CHALLENGES.filter(c => c.track === 'jscore');
    const per = {};
    js.forEach(c => { const n = Number(c.id.match(/^js-(?:kc-)?c(\d+)-/)[1]); per[n] = (per[n] || 0) + 1; });
    for (let n = 1; n <= 20; n++) expect(per[n]).toBeGreaterThanOrEqual(n === 20 ? 10 : 5);
    expect(js.length).toBeGreaterThanOrEqual(120);
    expect(new Set(js.map(c => c.id)).size).toBe(js.length);
    const { optionOrder } = await import('../js/utils/options.js');
    const firstShown = js.filter(c => c.type === 'mcq').map(c => c.options[optionOrder(c)[0]].correct);
    expect(firstShown.filter(Boolean).length).toBeLessThan(firstShown.length / 2);
    // every exercise is linked from the lesson by its exact title
    const md = fs.readFileSync('lessons/javascript/tutorial.md', 'utf8');
    expect((md.match(/^## Chapter \d+/gm) || []).length).toBe(20);
    const links = new Set([...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1].trim()));
    js.forEach(c => expect(links.has(c.title), c.id).toBe(true));
    const cfg = masteryConfig('jscore');
    expect(js.some(c => c.id === cfg.capstone)).toBe(true);
    const all = trackMastery(js, () => true, cfg.capstone, 'jscore');
    expect(all.skills.length).toBe(8);
    expect(all.mastered).toBe(true);
    expect(all.skills.reduce((a, s) => a + s.weight, 0)).toBe(100);
    expect(trackMastery(js, id => id !== cfg.capstone, cfg.capstone, 'jscore').mastered).toBe(false);
    expect(trackMastery(js, id => id !== 'js-c20-page', cfg.capstone, 'jscore').mastered).toBe(false);
  });
});

describe('TypeScript track', () => {
  it('has 14 chapters, linked lessons, a mastery score, and every solution type-checks', async () => {
    const fs = await import('fs');
    const ts = (await import('typescript')).default;
    const { createChecker, libClosure } = await import('../js/engine/tscore.js');
    const { trackMastery, masteryConfig } = await import('../js/render/mastery.js');
    const { FRONTEND_CHALLENGES } = await import('../js/data/frontendChallenges.js');
    const list = FRONTEND_CHALLENGES.filter(c => c.track === 'ts');
    const per = {};
    list.forEach(c => { const n = Number(c.id.match(/^ts-(?:kc-)?c(\d+)-/)[1]); per[n] = (per[n] || 0) + 1; });
    for (let n = 1; n <= 14; n++) expect(per[n]).toBeGreaterThanOrEqual(5);
    expect(new Set(list.map(c => c.id)).size).toBe(list.length);
    const md = fs.readFileSync('lessons/ts/tutorial.md', 'utf8');
    expect((md.match(/^## Chapter \d+/gm) || []).length).toBe(14);
    const links = new Set([...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1].trim()));
    list.forEach(c => expect(links.has(c.title), c.id).toBe(true));
    const cfg = masteryConfig('ts');
    expect(trackMastery(list, () => true, cfg.capstone, 'ts').mastered).toBe(true);
    expect(trackMastery(list, id => id !== 'ts-c14-money', cfg.capstone, 'ts').mastered).toBe(false);
    // Real compiler: solutions have no errors and pass every type test; starters fail something.
    const dir = 'node_modules/typescript/lib/';
    const read = n => (fs.existsSync(dir + n) ? fs.readFileSync(dir + n, 'utf8') : null);
    const libs = {};
    libClosure(read).forEach(n => { libs[n] = read(n); });
    const checker = createChecker(ts, libs);
    const typeFails = (c, code) => {
      const tt = c.testCases.filter(t => t.types != null);
      const r = checker.check(code, tt.map(t => t.types));
      const bad = tt.filter((t, i) => (t.expectError ? r.tests[i].errors.length === 0 : r.tests[i].errors.length > 0)).map(t => t.description);
      const src = c.testCases.filter(t => t.source != null && (t.not ? new RegExp(t.source, 'm').test(code) : !new RegExp(t.source, 'm').test(code))).map(t => t.description);
      return r.errors.map(e => 'L' + e.line + ' ' + e.message).concat(bad, src);
    };
    list.filter(c => c.type === 'ts-code').forEach(c => {
      expect(typeFails(c, c.solutionCode), c.id).toEqual([]);
      expect(typeFails(c, c.starterCode).length, c.id + ' starter').toBeGreaterThan(0);
    });
  }, 60000);
});


describe('Python mastery challenge fixtures', () => {
  const load = (path) => JSON.parse(fs.readFileSync('languages/python/challenges/' + path, 'utf8').replace(/^\uFEFF/, ''));
  it('uses explicit callable-result calls for closure tests', () => {
    const c = load('functions/python-c5-closure.json');
    expect(c.testCases.every(t => t.callResult.length === t.expected.length && t.callResult.every(args => Array.isArray(args)))).toBe(true);
  });
  it('targets the decorated function', () => {
    const c = load('functions/python-c5-decorator.json');
    expect(c.functionSignature).toMatch(/^def square\(/);
  });
  it('keeps Class Architect playable from the Core lesson with both page boundaries', () => {
    const c = load('oop/python-c6-class.json');
    expect(isPlayableChallenge(c)).toBe(true);
    expect(c.functionSignature).toBe('class Book:');
    expect(c.testCases.every(t => t.bookMethods)).toBe(true);
    for (const pages of [300, 301]) {
      expect(c.testCases.find(t => t.input[2] === pages)?.expected[1]).toBe(pages > 300);
    }
    const core = fs.readFileSync('languages/python/lesson/lessons/core.md', 'utf8');
    expect(core.split('**→ Challenge: ' + c.title + '**')).toHaveLength(2);
  });
  it('keeps Character Builder playable with all four roles and three ordering outcomes', () => {
    const c = load('projects/python-c6-project.json');
    expect(isPlayableChallenge(c)).toBe(true);
    expect(c.testCases.every(t => t.characterCase)).toBe(true);
    expect(new Set(c.testCases.map(t => t.input[1]))).toEqual(new Set(['base', 'warrior', 'mage', 'archer']));
    const orders = c.testCases.map(({ input: [, , strength, speed, intelligence] }) =>
      Math.sign(strength + speed + intelligence - 30));
    expect(new Set(orders)).toEqual(new Set([-1, 0, 1]));
    const core = fs.readFileSync('languages/python/lesson/lessons/core.md', 'utf8');
    expect(core.split('**→ Challenge: ' + c.title + '**')).toHaveLength(2);
  });
  it('keeps Type Safe Engine playable with consistent box dimensions', () => {
    const c = load('projects/python-c7-project.json');
    expect(isPlayableChallenge(c)).toBe(true);
    for (const { input: [, style, width, height], expected, textArtCase } of c.testCases) {
      expect(textArtCase).toBe(true);
      const lines = expected[0].split('\n');
      expect(lines).toHaveLength(style === 'full' ? height : 3);
      for (const line of lines) expect(line).toHaveLength(width);
    }
    const core = fs.readFileSync('languages/python/lesson/lessons/core.md', 'utf8');
    expect(core.split('**→ Challenge: ' + c.title + '**')).toHaveLength(2);
  });
  const restored = [
    'functions/python-c5-closure.json',
    'functions/python-c5-decorator.json',
    'oop/python-c6-class.json',
    'projects/python-c6-project.json',
    'projects/python-c7-project.json',
    'projects/python-c8-project.json',
    'strings/python-c9-convert.json',
    'collections/python-c9-explorer.json',
    'projects/python-c9-project.json',
    'sql/python-c10-sqlite.json',
    'projects/python-c10-project.json',
    'testing/python-c11-test.json',
    'projects/python-c11-project.json',
    'system-io/python-c12-api.json',
    'projects/python-c12-project.json',
    'projects/python-c13-project.json',
    'projects/python-c14-project.json',
    'projects/python-c15-project.json',
    'polyglot/python-univ-poly-03.json',
    'sql/python-univ-sql-01.json',
    'sql/python-univ-sql-02.json',
    'sql/python-univ-sql-03.json',
    'testing/python-univ-test-01.json',
    'testing/python-univ-test-02.json',
    'testing/python-univ-test-03.json',
    'devops/python-univ-devops-02.json',
    'devops/python-univ-devops-03.json',
    'security/python-univ-sec-01.json',
    'security/python-univ-sec-02.json',
  ];
  it('loads all 29 restored Python exercises through active tracks', async () => {
    const { getLanguageChallenges, resolveTrackId } = await import('../js/data/challengeLoader.js');
    expect(new Set(restored.map(path => load(path).id)).size).toBe(29);
    for (const path of restored) {
      const c = load(path);
      const track = TRACKS.find(t => resolveTrackId(t.id) === c.track);
      expect(track, c.id).toBeDefined();
      expect(getLanguageChallenges(track.id).filter(item => item.id === c.id), c.id).toHaveLength(1);
    }
  });
  it.each(restored)('keeps %s playable after browser verification', path => {
    const c = load(path);
    expect(isPlayableChallenge(c)).toBe(true);
    expect(c.testCases.length).toBeGreaterThanOrEqual(3);
    expect(c.solutionCode).not.toEqual(c.starterCode);
    const browserChecks = ['tests/python-browser.mjs', '.github/workflows/python-runtime.yml']
      .map(file => fs.readFileSync(file, 'utf8')).join('\n');
    expect(browserChecks).toContain(path.replace(/\.json$/, ''));
  });
  it('checks every pipeline case including isolated overflow and repeated failures', () => {
    const c = load('projects/python-c8-project.json');
    expect(c.testCases.every(t => t.pipelineCase)).toBe(true);
    expect(c.testCases.map(t => t.input[0])).toEqual(expect.arrayContaining([['', ''], ['abcdefghijk']]));
    expect(fs.readFileSync('languages/python/lesson/lessons/core.md', 'utf8')).toContain('**→ Challenge: ' + c.title + '**');
  });
  it('links the two directory exercises to distinct Chapter 9 tasks', () => {
    const core = fs.readFileSync('languages/python/lesson/lessons/core.md', 'utf8');
    for (const path of ['collections/python-c9-explorer.json', 'projects/python-c9-project.json']) {
      expect(core.split('**→ Challenge: ' + load(path).title + '**')).toHaveLength(2);
    }
  });
  it('shares the Python survey exercises and progress with the Python Polyglot lesson', async () => {
    const { getTrackChallenges } = await import('../js/data/challengeLoader.js');
    const { trackChallenges, trackStats } = await import('../js/engine/core.js');
    const exercises = trackChallenges('python-polyglot');
    expect(exercises).toEqual(getTrackChallenges('polyglot-survey', 'python'));
    expect(exercises.map(c => c.id)).toEqual(['python-univ-poly-01', 'python-univ-poly-02', 'python-univ-poly-03', 'python-c14-mastery']);
    const state = { progress: { 'python-univ-poly-02': { pass: true } } };
    expect(trackStats(state, 'python-polyglot')).toMatchObject({ passed: 1, total: 4 });
    const lesson = fs.readFileSync('languages/python/lesson/tutorial-polyglot.md', 'utf8');
    expect([...lesson.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1])).toEqual(exercises.map(c => c.title));
  });
  it('includes isolated CSV fixtures and expected JSON content', () => {
    const c = load('strings/python-c9-convert.json');
    expect(c.testCases.length).toBeGreaterThanOrEqual(3);
    c.testCases.forEach(t => {
      expect(typeof t.csvFixture).toBe('string');
      expect(t.expected.count).toBe(t.expected.rows.length);
    });
  });
  it('links each new algorithm challenge exactly once in Foundations', () => {
    const md = fs.readFileSync('languages/python/lesson/lessons/foundation.md', 'utf8');
    for (const id of ['duplicate', 'twosum', 'window', 'pointers', 'prefix', 'heap', 'tree', 'graph', 'backtrack', 'dp']) {
      const c = load('practice/python-c4c-' + id + '.json');
      expect(c.track).toBe('python-pt1');
      expect(c.testCases.length).toBeGreaterThanOrEqual(3);
      expect(DISABLED_CHALLENGES.has(c.id)).toBe(false);
      expect(md.split('**→ Challenge: ' + c.title + '**').length - 1).toBe(1);
    }
  });
});

describe('Python challenge inventory', () => {
  it('assigns each Python file to one lesson track or a shared Python practice track', async () => {
    const { getLanguageChallenges, getTrackChallenges } = await import('../js/data/challengeLoader.js');
    const lessons = PYTHON_SUB_TRACKS.flatMap(id => getLanguageChallenges(id));
    const shared = ['sql', 'testing', 'devops', 'security'].flatMap(id => getTrackChallenges(id, 'python'));
    const ids = [...lessons, ...shared].map(c => c.id);
    const dir = 'languages/python/challenges/';
    const files = fs.readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.json'));
    const expected = files.map(f => JSON.parse(fs.readFileSync(dir + f, 'utf8').replace(/^\uFEFF/, '')).id);
    expect(ids.sort()).toEqual(expected.sort());
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('preserves unique IDs and unambiguous titles within each track', () => {
    const dir = 'languages/python/challenges/';
    const all = fs.readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.json'))
      .map(f => JSON.parse(fs.readFileSync(dir + f, 'utf8').replace(/^\uFEFF/, '')));
    expect(new Set(all.map(c => c.id)).size).toBe(all.length);
    for (const trackId of ['python-pt1', 'python-pt2', 'python-pt3', 'python-pt4']) {
      const list = all.filter(c => c.track === trackId && !DISABLED_CHALLENGES.has(c.id));
      expect(new Set(list.map(c => c.title)).size, trackId).toBe(list.length);
    }
  });
});

describe('React track', () => {
  it('has 18 chapters, linked lessons, a mastery score, and every JSX solution compiles', async () => {
    const fs = await import('fs');
    const ts = (await import('typescript')).default;
    const { trackMastery, masteryConfig } = await import('../js/render/mastery.js');
    const { chapterOf } = await import('../js/render/exercise.js');
    const { FRONTEND_CHALLENGES } = await import('../js/data/frontendChallenges.js');
    const list = FRONTEND_CHALLENGES.filter(c => c.track === 'react' && /^react-(kc-)?c\d/.test(c.id));
    const per = {};
    list.forEach(c => { const n = chapterOf(c); per[n] = (per[n] || 0) + 1; });
    for (let n = 1; n <= 18; n++) expect(per[n], 'chapter ' + n).toBeGreaterThanOrEqual(5);
    expect(new Set(list.map(c => c.id)).size).toBe(list.length);
    const md = fs.readFileSync('lessons/react/tutorial.md', 'utf8');
    expect((md.match(/^## Chapter \d+/gm) || []).length).toBe(18);
    const links = new Set([...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1].trim()));
    list.forEach(c => expect(links.has(c.title), c.id).toBe(true));
    const cfg = masteryConfig('react');
    expect(trackMastery(list, () => true, cfg.capstone, 'react').mastered).toBe(true);
    expect(trackMastery(list, id => id !== 'react-c18-final-load', cfg.capstone, 'react').mastered).toBe(false);
    // Every JSX solution and starter must at least parse (the browser runs the real grading).
    const syntax = code => ts.transpileModule(code, { fileName: 'main.tsx', reportDiagnostics: true, compilerOptions: { jsx: ts.JsxEmit.React } }).diagnostics.length;
    list.filter(c => c.type === 'react-code').forEach(c => {
      expect(syntax(c.solutionCode), c.id).toBe(0);
      expect(c.testCases.length, c.id).toBeGreaterThan(0);
    });
    list.filter(c => c.type === 'mcq').forEach(c => expect(c.options.filter(o => o.correct).length, c.id).toBe(1));
    list.filter(c => c.type === 'spot').forEach(c => expect(c.answerLine < c.code.length, c.id).toBe(true));
  }, 60000);
});

describe('Python lesson examples', () => {
  it('marks server-only examples as "python local" so no Run button crashes', async () => {
    const fs = await import('fs');
    const serverOnly = /^\s*(?:from|import)\s+(fastapi|django|authlib|starlette|anthropic|PIL|rest_framework|redis|celery|grpc|websockets|jose|pydantic_settings|prometheus_client|prometheus_fastapi_instrumentator|opentelemetry|strawberry|pymongo|hypothesis|openpyxl)\b/m;
    for (const f of ['foundation', 'core', 'extras', 'web-apis']) {
      const md = fs.readFileSync(`languages/python/lesson/lessons/${f}.md`, 'utf8').replace(/\r/g, '');
      const runnable = [...md.matchAll(/^```python\n([\s\S]*?)^```/gm)].map(m => m[1]);
      runnable.forEach(code => expect(serverOnly.test(code), `${f}: ${code.split('\n')[0]}`).toBe(false));
    }
  });
});
