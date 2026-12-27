// Every exercise stands in the chapter that teaches it, and every progress number can reach 100%.
import { describe, it, expect, beforeEach } from 'vitest';
import { CHALLENGES } from '../js/data/challenges.js';
import { getAllChallenges } from '../js/data/challengeLoader.js';
import { TRACKS } from '../js/data/constants.js';
import { LESSONS } from '../js/data/lessons.js';
import { GOALS, goalStats, stageStates } from '../js/data/roadmap.js';
import { chapterOf } from '../js/data/placement.js';
import { trackChallenges, trackStats, isReady, isTrackComplete, overallStats, progressOf } from '../js/engine/core.js';
import { saveLabIndex } from '../js/engine/labs.js';
import { STATE } from '../js/engine/app-context.js';
import { lessonLinks } from '../lessonOrder.js';
import fs from 'node:fs';

const all = CHALLENGES.concat(getAllChallenges());
const linkTitle = c => (c.alt ? c.title.replace(/ \([^()]+\)$/, '') : c.title);
const links = id => lessonLinks(fs.readFileSync(LESSONS.find(l => l.id === id).path, 'utf8'));
const tracks = TRACKS.filter(t => trackChallenges(t.id).length).map(t => t.id);

describe('Placement of exercises', () => {
  it('lets the learner practise right after reading: every lab links an exercise', () => {
    for (const id of ['html', 'jscore', 'ts', 'react']) {
      const labs = fs.readFileSync(LESSONS.find(l => l.id === id).path, 'utf8').split(/^(?=##+ )/m).filter(x => x.startsWith('### Lab '));
      expect(labs.length, id).toBeGreaterThan(40);
      expect(labs.filter(x => !x.includes('**→ Challenge: ')).map(x => x.split('\n')[0]), id).toEqual([]);
    }
    // In these lessons a long lab can have its links in a smaller part of the lab.
    for (const id of ['python-core', 'python-web', 'java']) {
      const labs = fs.readFileSync(LESSONS.find(l => l.id === id).path, 'utf8').split(/^(?=##{1,2} )/m).filter(x => /^### (?:Lab |Animlab|\d+\.\d+ )/.test(x));
      expect(labs.length, id).toBeGreaterThan(40);
      expect(labs.filter(x => !x.includes('**→ Challenge: ')).map(x => x.split('\n')[0]), id).toEqual([]);
    }
  });

  it('puts every exercise into a track, whatever language the learner picked', () => {
    const inTracks = new Set(tracks.flatMap(id => trackChallenges(id)));
    expect(all.filter(c => !inTracks.has(c)).map(c => c.id)).toEqual([]);
    const before = tracks.map(id => trackChallenges(id).map(c => c.id));
    STATE.langPref = 'python';
    expect(tracks.map(id => trackChallenges(id).map(c => c.id))).toEqual(before);
    STATE.langPref = null;
  });

  it.each(tracks)('%s: the lesson links every exercise, in the order of the list', id => {
    const list = trackChallenges(id), chapters = links(id);
    const order = chapters.flatMap(([, , titles]) => titles);
    expect(new Set(order).size, 'a title is linked twice').toBe(order.length);
    const known = new Set(list.flatMap(c => [c.title, linkTitle(c)]));
    expect(order.filter(t => !known.has(t)), 'links without an exercise').toEqual([]);
    const rank = c => { const at = order.indexOf(c.title); return at === -1 ? order.indexOf(linkTitle(c)) : at; };
    // The final Python Polyglot project belongs to the Python version of this lesson.
    const placed = list.filter(c => !(id === 'polyglot-survey' && c.id === 'python-c14-mastery'));
    expect(placed.filter(c => rank(c) === -1).map(c => c.id), 'exercises without a link').toEqual([]);
    expect(placed.map(rank)).toEqual(placed.map(rank).sort((a, b) => a - b));
    // The chapter in the id is the chapter that links it.
    for (const [key, , titles] of chapters) {
      for (const c of list.filter(x => titles.includes(x.title) || titles.includes(linkTitle(x)))) {
        if (/^\d/.test(key)) expect(String(chapterOf(c, id)), c.id).toBe(key);
      }
    }
  });

  it('recommends no track before the ones it builds on', () => {
    const at = id => TRACKS.findIndex(t => t.id === id);
    for (const t of TRACKS) for (const dep of t.deps) expect([].concat(dep).some(d => at(d) < at(t.id)), t.id).toBe(true);
  });
});

describe('Progress numbers', () => {
  beforeEach(() => { STATE.progress = {}; STATE.labs = {}; });

  it('reaches 100% everywhere with the required exercises alone', () => {
    all.filter(c => c.level !== 'mastery').forEach(c => { STATE.progress[c.id] = { pass: true, attempts: 1 }; });
    for (const id of tracks) {
      expect(trackStats(STATE, id).pct, id).toBe(100);
      expect(isTrackComplete(STATE, id), id).toBe(true);
      expect(isReady(STATE, id), id).toBe(true);
    }
    expect(overallStats(STATE).pct).toBe(100);
    for (const goal of GOALS) {
      goal.stages.forEach(st => st.items.forEach(it => {
        // Projects that the roadmap names one by one are required there, and own projects are marked by the learner.
        if (it.challenge) STATE.progress[it.challenge] = { pass: true };
        if (it.assessments) all.filter(c => c.track === it.track && c.assessment).forEach(c => { STATE.progress[c.id] = { pass: true }; });
        if (it.lab) (STATE.labs[it.lesson] = STATE.labs[it.lesson] || {})[it.lab] = true;
        // The Excel page saves its own progress.
        if (it.page) localStorage.setItem('gethucode_excel_v1', JSON.stringify({ completed: Object.fromEntries(Array.from({ length: it.tasks }, (_, i) => [`c${i}`, true])) }));
        if (it.days) {
          const labs = Array.from({ length: it.days }, (_, i) => ({ id: `${i + 1}/build`, chapter: String(i + 1), idx: i, title: '', ids: [], optional: false }));
          saveLabIndex(it.lesson, labs);
          STATE.labs[it.lesson] = Object.fromEntries(labs.map(l => [l.id, true]));
        }
      }));
      expect(stageStates(goal).map(s => s.state), goal.id).toEqual(goal.stages.map(() => 'done'));
      expect(goalStats(goal).pct, goal.id).toBe(100);
    }
  });

  it('never shows 100% while something is missing', () => {
    const list = trackChallenges('java').filter(c => c.level !== 'mastery');
    list.slice(1).forEach(c => { STATE.progress[c.id] = { pass: true }; });
    expect(trackStats(STATE, 'java').pct).toBe(99);
    expect(isTrackComplete(STATE, 'java')).toBe(false);
  });

  it('counts extra work only where there is nothing else', () => {
    const extra = [{ id: 'x', level: 'mastery' }];
    expect(progressOf(STATE, extra).total).toBe(1);
    expect(progressOf(STATE, extra.concat({ id: 'y' })).total).toBe(1);
  });
});
