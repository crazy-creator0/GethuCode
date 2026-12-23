import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { recall } from '../js/data/recall.js';
import { schedule, dueCards } from '../js/render/recall.js';

const day = 86400000;
describe('Recall practice', () => {
  it('covers every numbered Foundations lab and both SQL checkpoints', () => {
    const ids = [];
    for (const file of ['foundation', 'core']) {
      const md = fs.readFileSync('languages/python/lesson/lessons/' + file + '.md', 'utf8');
      for (const [, id] of md.matchAll(/^### Lab (\S+)/gm)) {
        if (file === 'foundation' || ['10.1', '10.2B'].includes(id)) ids.push(id);
      }
    }
    expect(ids).toHaveLength(66);
    const book = fs.readFileSync('languages/python/lesson/lessons/reasoning.md', 'utf8');
    const tasks = [...book.matchAll(/^### Lab (\d+\.2) /gm)];
    expect(tasks).toHaveLength(18);
    for (const [, id] of tasks) ids.push('book-' + id);
    expect(Object.keys(recall).sort()).toEqual(ids.sort());
    expect(new Set(ids.map(id => recall[id][0])).size).toBe(ids.length);
    for (const [q, a] of Object.values(recall)) {
      expect(q.length).toBeGreaterThan(20);
      expect(a.length).toBeGreaterThan(30);
    }
  });

  it('widens intervals only on a due review and restarts after a miss', () => {
    let state;
    let now = 0;
    for (const gap of [1, 3, 7, 14, 30, 60, 60]) {
      state = schedule(state, true, now);
      expect(state.due).toBe(now + gap * day);
      expect(schedule(state, true, now + 1)).toEqual(state);
      now = state.due;
    }
    state = schedule(state, false, now);
    expect(state.due).toBe(now + day);
    expect(schedule(state, true, state.due).level).toBe(0);
  });

  it('queues oldest first and ignores unknown or future cards', () => {
    expect(dueCards({ '1.1': { due: 4 }, '2.1': { due: 1 }, '1.2': { due: 5 }, old: { due: 0 } }, 4))
      .toEqual(['2.1', '1.1']);
  });
});
