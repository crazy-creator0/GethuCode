import { describe, it, expect } from 'vitest';
import { lessons, trace } from '../public/backend/visual-model.js';
import { guides } from '../public/backend/visual-guide.js';

describe('Visual SQL queries', () => {
  it('connects every output row to real inputs and names each active clause', () => {
    expect(lessons).toHaveLength(10);
    for (const [id, , , , options] of lessons) {
      expect(guides[id]).toHaveLength(4);
      for (const option of options) {
        const model = trace(id, option);
        for (const [i, step] of model.steps.entries()) {
          const input = step.inputs.flatMap((t) => t.rows);
          if (i) expect(step.inputs[0]).toBe(model.steps[i - 1].output);
          expect(model.sql.toLowerCase()).toContain(step.key);
          expect(step.links).toHaveLength(step.output.rows.length);
          step.links.forEach((links, index) => {
            expect(links.length).toBeGreaterThan(0);
            for (const row of links) expect(input[row]).toBeDefined();
            expect(step.output.rows[index]).toHaveLength(step.output.columns.length);
          });
        }
      }
    }
  });

  it('maps both sides of a join and preserves only the left side for a missing order', () => {
    expect(trace('join', 'INNER').steps[0].links).toEqual([
      [0, 3],
      [0, 5],
      [1, 4],
    ]);
    expect(trace('join', 'LEFT').steps[0].links.at(-1)).toEqual([2]);
    expect(trace('count', 'COUNT(*)').steps.at(-1).output.rows.at(-1)).toEqual([3, 1]);
    expect(trace('count', 'COUNT(o.id)').steps.at(-1).output.rows.at(-1)).toEqual([3, 0]);
  });

  it('distinguishes filtering empty results from combining rows', () => {
    expect(trace('filter', 5).steps.at(-1).output.rows).toEqual([]);
    expect(trace('total', 6).steps[0].links).toEqual([[0, 2], [1]]);
    expect(trace('total', 6).steps.at(-1).output.rows).toEqual([[1, 6]]);
    expect(trace('window', 'All orders').steps[0].links[2]).toEqual([0, 1, 2]);
    expect(trace('window', 'Per product').steps[0].links[2]).toEqual([0, 2]);
  });
});
