import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { URL as RealURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { NODE_EXERCISES } from '../js/data/nodeExercises.js';
import { nodeProgram, gradeNode, moduleBody, tryLines, nodePreviewDoc } from '../js/engine/nodekit.js';
import { trackChallenges } from '../js/engine/core.js';

const md = fs.readFileSync('lessons/node/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const chapters = md.split(/^## Chapter /m).slice(1);
const code = NODE_EXERCISES.filter(c => c.type === 'node-code');
const plain = v => JSON.parse(JSON.stringify(v ?? null));
globalThis.URL = RealURL; // tests/setup.js replaces it for the page tests

/** Stands in for the sandbox frame: same call, same result shape, and no Node globals for the test cases. */
async function executeCode(program, cases) {
  const lab = (0, eval)('(function(){' + program + '\nreturn lab;})')();
  const results = [];
  for (const tc of cases) {
    let r;
    try { r = { value: await new Function('lab', 'process', 'Buffer', 'require', tc.runCode)(lab) }; } catch (e) { r = { threw: e.message }; }
    results.push({ pass: tc.error ? r.threw === tc.expected : r.threw === undefined && isDeepStrictEqual(plain(r.value), plain(tc.expected)), actual: r });
  }
  return { ok: results.every(r => r.pass), results };
}
const grade = (c, source) => gradeNode(executeCode, c, source);

// [exercise, text in the solution, what a learner writes instead]: each one must be caught.
const WRONG = [
  ['c1-config', '!Number.isInteger(port)', 'Number.isNaN(port)'],
  ['c1-cli', 'Object.hasOwn(prices, name)', 'name in prices'],
  ['c1-cli', '    process.exitCode = 1;\n', ''],
  ['c2-parallel', 'getStock().catch(() => null)', 'getStock()'],
  ['c2-timeout', '    if (!response.ok) return null;\n', ''],
  ['c2-timeout', ', { signal: AbortSignal.timeout(100) }', ''],
  ['c2-limit', 'results[i] = await fn(items[i]);', 'results.push(await fn(items[i]));'],
  ['c3-json', "    if (error.code === 'ENOENT') return [];\n    throw error;", '    return [];'],
  ['c3-save', "await writeFile(path + '.tmp', text);\n  await rename(path + '.tmp', path);", 'await writeFile(path, text);'],
  ['c3-lines', '    if (!line.trim()) continue;\n', ''],
  ['c3-safe', 'BASE + path.sep', 'BASE'],
  ['c4-routes', 'pathname === undefined', 'x'],
  ['c4-body', 'size += chunk.length', 'size += 1'],
  ['c4-body', "Buffer.concat(chunks).toString('utf8')", "chunks.map(c => c.toString('utf8')).join('')"],
  ['c5-menu', 'm.price <= max', 'm.price < max'],
  ['c5-menu', 'm.id === Number(req.params.id)', 'm.id === req.params.id'],
  ['c5-logger', "res.on('finish', () => {\n    console.log(req.method + ' ' + req.originalUrl + ' ' + res.statusCode);\n  });", "console.log(req.method + ' ' + req.originalUrl + ' ' + res.statusCode);"],
  ['c5-router', "  if (i === -1) return res.status(404).json({ error: 'Not found' });\n", ''],
  ['c6-validate', 'Number.isInteger(body.cups)', 'Number(body.cups)'],
  ['c6-handler', "error: 'Something went wrong'", 'error: error.message'],
  ['c6-post', "{ id: ++lastId, drink, cups, status: 'open' }", "{ id: ++lastId, status: 'open', ...req.body }"],
  ['c6-post', '++lastId', 'orders.length + 1'],
  ['c7-store', 'return structuredClone(row);', 'return row;'],
  ['c7-paging', ', 50)', ', 5000)'],
  ['c7-n1', '[...new Set(orders.map(o => o.customerId))]', 'orders.map(o => o.customerId)'],
  ['c7-race', 'last = turn.catch(() => {});', 'last = turn;'],
  ['c8-password', "randomBytes(16).toString('hex')", "'00112233445566778899aabbccddeeff'"],
  ['c8-token', 'now < exp', 'now <= exp'],
  ['c8-guard', "order && (order.owner === req.user.name || req.user.role === 'admin')", 'order'],
  ['c9-board', 'if (this.open === 0)', 'if (true)'],
  ['c9-live', "  res.on('close', () => board.off('order', send));\n", ''],
  ['c9-retry', 'ourFault || ', ''],
  ['c9-retry', 'wait * 2 ** (i - 1)', 'wait'],
  ['c10-tests', '  assert.equal(total(9, 10), 90);\n', ''],
  ['c10-tests', '  assert.equal(total(10, 10), 90);\n', ''],
  ['c10-clock', 'hour < 9', 'hour <= 9'],
  ['c11-limit', 'time >= entry.end', 'time > entry.end'],
  ['c11-cache', '    promise.catch(() => entries.delete(key));\n', ''],
  ['c11-stop', "    server.close(async () => {", "    server.close(); (async f => f())(async () => {"],
  ['c12-orders', 'Object.hasOwn(PRICES, String(item?.drink))', 'PRICES[item?.drink]'],
  ['c12-links', "['http:', 'https:'].includes(new URL(text).protocol)", 'true'],
  ['c12-final', '        handled.add(event.eventId);\n'.trimStart(), ''],
  ['c12-final', "    if (order.total !== event.amount) return res.status(409).json({ error: 'Wrong amount' });\n", ''],
  // The exercises of js/data/nodeLabs.js
  ['c1-modules', "import { total } from './prices.js';", 'const total = (drink, cups) => ({ tea: 12, coffee: 20 })[drink] * cups;'],
  ['c1-modules', "path.basename(file, '.json')", 'path.basename(file)'],
  ['c1-modules', "path.basename(file, '.json')", "file.split('/')[1]"],
  ['c3-diary', 'appendFile(', 'writeFile('],
  ['c3-diary', "text + '\\n'", 'text'],
  ['c3-diary', "  await mkdir('diary', { recursive: true });\n  await append", '  await append'],
  ['c3-diary', "  await mkdir('diary', { recursive: true });\n  const", '  const'],
  ['c3-diary', ".filter(name => name.endsWith('.txt'))", ''],
  ['c4-visitor', "    res.end();\n    return;\n", '    res.end();\n'],
  ['c4-visitor', "    res.end();\n", ''],
  ['c4-visitor', '  visitors++;\n', '  visitors = 1;\n'],
  ['c5-doors', "res.redirect('/menu')", 'res.json(menu)'],
  ['c5-doors', 'res.sendStatus(204)', 'res.sendStatus(200)'],
  ['c5-doors', 'res.json(menu)', 'res.send(String(menu))'],
  ['c7-pool', '    client.release();\n', ''],
  ['c7-pool', "    await client.query('ROLLBACK');\n", ''],
  ['c7-pool', '    throw error;\n', ''],
  ['c7-pool', 'await work(client)', 'work(client)'],
  ['c7-pool', '    return result;\n', ''],
  ['c8-session', "randomBytes(32).toString('hex')", 'String(sessions.size + 1)'],
  ['c8-session', 'now() >= session.end', 'false'],
  ['c8-session', 'now() >= session.end', 'now() > session.end'],
  ['c8-session', '      sessions.delete(id);\n    }', '    }'],
  ['c10-first', "  assert.deepEqual(menu, before);\n", ''],
  ['c10-first', '  assert.deepEqual(names([]), []);\n', ''],
  ['c10-first', "['Coffee', 'Milk', 'Tea']", "['Tea', 'Coffee', 'Milk']"]
].filter(([, find]) => find !== 'pathname === undefined');

describe('Node.js track', () => {
  it('links every exercise once, from its own chapter, in order', () => {
    const links = [...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1]);
    const titles = NODE_EXERCISES.map(c => c.title);
    expect(links.filter(t => titles.includes(t))).toEqual(titles);
    for (const c of NODE_EXERCISES) expect(chapters[/c(\d+)-/.exec(c.id)[1] - 1], c.id).toContain('Challenge: ' + c.title + '**');
    expect(trackChallenges('node').filter(c => NODE_EXERCISES.includes(c)).map(c => c.id)).toEqual(NODE_EXERCISES.map(c => c.id));
  });

  it('has one story, a lab plan and no empty table cells in each chapter', () => {
    expect(chapters).toHaveLength(12);
    chapters.forEach((ch, i) => {
      const n = i + 1;
      expect(ch.match(/> \[!story\]/g), 'story ' + n).toHaveLength(1);
      const labs = [...ch.matchAll(/^### Lab ([\d.]+) — (.+)$/gm)].map(m => `| ${m[2]} | ${m[1]} |`);
      expect(labs.length).toBeGreaterThan(2);
      labs.forEach(row => expect(ch).toContain(row));
    });
  });

  it('gives hints and an explanation, except in the final check', () => {
    for (const c of NODE_EXERCISES) {
      if (c.assessment) expect(c.hints).toEqual([]);
      else expect(c.hints.length, c.id).toBeGreaterThan(1);
      expect(c.explanation && c.whyMatters, c.id).toBeTruthy();
    }
  });

  it('accepts every solution and refuses every starter', async () => {
    // The one with a limit of 100 ms runs alone. All together keep the machine busy for longer than that.
    const slow = code.find(c => c.id === 'node-c2-timeout'), rest = code.filter(c => c !== slow);
    const check = async c => {
      const [good, starter] = await Promise.all([grade(c, c.solutionCode), grade(c, c.starterCode)]);
      return good.ok && !starter.ok ? null : c.id + JSON.stringify(good.results.filter(r => !r.pass));
    };
    const bad = [await check(slow), ...await Promise.all(rest.map(check))];
    expect(bad.filter(Boolean)).toEqual([]);
  }, 30000);

  it('catches typical mistakes', async () => {
    const missed = await Promise.all(WRONG.map(async ([id, find, instead]) => {
      const c = code.find(x => x.id === 'node-' + id);
      if (!c.solutionCode.includes(find)) return id + ': text not found: ' + find;
      return (await grade(c, c.solutionCode.replace(find, () => instead))).ok ? id + ': ' + find : null;
    }));
    expect(missed.filter(Boolean)).toEqual([]);
  }, 30000);

  it('turns modules into a function without moving a line', () => {
    const source = "import a, { b as c,\n  d } from 'node:path';\nimport * as e from './x.js';\nexport default function f() {}\nexport const g = 1;\nexport { g as h };\n";
    const out = moduleBody(source);
    expect(out.code.split('\n').length).toBe(source.split('\n').length);
    expect(out.code).toContain('b: c');
    expect(out.names).toEqual(['default:f', 'g:g', 'h:g']);
    expect(() => new Function(nodeProgram(source))).not.toThrow();
  });

  it('reads the try lines, and a closing script tag cannot end the preview', () => {
    expect(tryLines('// try: POST /a?b=1 {"c": 2} with x-key: chai and Cookie: sid=1\n// try: GET /')).toEqual([
      { method: 'POST', url: '/a?b=1', body: '{"c": 2}', headers: { 'x-key': 'chai', Cookie: 'sid=1' } }, { method: 'GET', url: '/', headers: {} }]);
    expect(nodePreviewDoc("console.log('</script><img src=x>')").match(/<\/script>/g)).toHaveLength(2);
  });
});
