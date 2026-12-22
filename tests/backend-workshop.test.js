import { readFileSync } from 'node:fs';
import { request } from '../public/backend/tools.js';

const read = (file) => readFileSync(file, 'utf8');
const kits = JSON.parse(read('public/backend/catalog.json'));
const lessons = ['core', 'web-apis'].map((name) => read(`languages/python/lesson/lessons/${name}.md`)).join('\n');

it('ships all 64 practice steps and five local projects linked from Python lessons', () => {
  const counts = { '13b': 5, 17: 8, 18: 8, 19: 6, 20: 5, 21: 8, 22: 8, 23: 8, 24: 8 };
  const projects = ['orders', 'socket', 'jobs', 'health', 'shelf'];
  expect(Object.keys(kits).sort()).toEqual([...Object.keys(counts), ...projects].sort());
  for (const [id, kit] of Object.entries(kits)) {
    expect(lessons).toContain(`(./backend/index.html#${id})`);
    expect(kit.steps).toHaveLength(counts[id] ?? 3);
    const zip = readFileSync(`public/backend/${id}.zip`);
    expect(zip.readUInt32LE(0)).toBe(0x04034b50);
    expect(zip.includes('check.py')).toBe(true);
    for (const step of kit.steps) {
      expect(zip.includes(step.file)).toBe(true);
      for (const field of ['brief', 'code', 'sample', 'title']) expect(step[field].trim()).toBeTruthy();
    }
    if (projects.includes(id)) expect(kit.tryIt && kit.run).toBeTruthy();
  }
});

it('preserves stock on a malformed or rejected checkout', () => {
  for (const raw of [
    '',
    'null',
    '{}',
    '{"quantity":"2"}',
    '{"quantity":false}',
    '{"quantity":0}',
    '{"quantity":-1}',
    '{"quantity":1.1}',
  ]) {
    const [status, , stock] = request(5, 'POST /orders', raw);
    expect([status, stock]).toEqual([422, 5]);
  }
  expect(request(5, 'GET /stock', '')).toEqual([200, { units: 5 }, 5]);
  expect(request(5, 'POST /orders', '{"quantity":5}')).toEqual([201, { total_paise: 6250 }, 0]);
  expect(request(0, 'POST /orders', '{"quantity":1}')).toEqual([409, { detail: 'Insufficient stock' }, 0]);
});
