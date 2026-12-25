import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { SOLO } from '../js/data/solo.js';
import { SOLO_PLAN } from '../js/data/soloPlan.js';
import { BROKEN, NAMES } from '../js/data/soloTasks.js';
import { RUN_LANGUAGES } from '../js/data/solo/languages.js';
import { bestVersion, oneEach, versionsOf } from '../js/engine/versions.js';
import { trackChallenges } from '../js/engine/core.js';
import { GOALS, itemStats } from '../js/data/roadmap.js';

// The Java versions run with the real compiler in scripts/check_java.mjs, the PHP versions also in the page's PHP (scripts/check_php.mjs),
// Go, C#, Ruby, Kotlin, Swift and Rust in scripts/check_solo.mjs.
const md = fs.readFileSync('lessons/solo/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const chapters = md.split(/^## Chapter /m).slice(1);
const code = SOLO.filter(c => c.testCases);
const languages = [...Object.values(NAMES), ...Object.values(RUN_LANGUAGES).map(l => l.name)];
/** What the lesson links: a task without its language. */
const linkOf = c => c.alt ? c.title.replace(/ \([^()]+\)$/, '') : c.title;
const byId = Object.fromEntries(SOLO.map(c => [c.id, c]));
const all = xs => xs.every(Boolean);

const runJs = (c, src) => c.testCases.map(tc => {
  const name = /function (\w+)/.exec(c.functionSignature)[1];
  try {
    const got = tc.runCode ? new Function(src + '\n' + tc.runCode)() : new Function('input', src + '\nreturn ' + name + '(...input);')(structuredClone(tc.input));
    return JSON.stringify(got) === JSON.stringify(tc.expected);
  } catch { return false; }
});

/** Runs [{ id, src, c }] and gives { id: [true, false, …] }. */
function runPython(jobs) {
  const program = `
import json, sys
out = {}
for job in json.load(sys.stdin):
    res = []
    for t in job["tests"]:
        try:
            ns = {}
            exec(job["src"], ns)
            res.append((eval(t["call"], ns) if "call" in t else ns[job["name"]](*json.loads(json.dumps(t["input"])))) == t["expected"])
        except Exception: res.append(False)
    out[job["id"]] = res
print(json.dumps(out))`;
  const input = JSON.stringify(jobs.map(j => ({ id: j.id, src: j.src, name: /def (\w+)/.exec(j.c.functionSignature)[1], tests: j.c.testCases })));
  const r = spawnSync('python3', ['-c', program], { input, encoding: 'utf8' });
  expect(r.stderr).toBe('');
  return JSON.parse(r.stdout);
}
function runPhp(jobs) {
  const file = j => j.src.replace(/^<\?php/, '');
  const cases = jobs.flatMap((j, n) => j.c.testCases.map(t => `try { $ok = (function () { ${t.run} })() === json_decode(${JSON.stringify(JSON.stringify(t.expected)).replaceAll('$', '\\$')}, true); } catch (Throwable $e) { $ok = false; } $out[${JSON.stringify(j.id)}][] = $ok;`).map(run => ({ n, run })));
  // One program for each job, because they all use the same function names.
  const programs = jobs.map((j, n) => file(j) + '\n$out = [];\n' + cases.filter(c => c.n === n).map(c => c.run).join('\n') + '\necho json_encode($out), "\\n";');
  const driver = 'foreach (json_decode(stream_get_contents(STDIN)) as $i => $p) { $pid = pcntl_fork(); if (!$pid) { eval($p); exit; } pcntl_waitpid($pid, $s); }';
  const r = spawnSync('php', ['-d', 'display_errors=stderr', '-r', driver], { input: JSON.stringify(programs), encoding: 'utf8' });
  return Object.assign({}, ...r.stdout.trim().split('\n').map(l => JSON.parse(l)));
}
const runAll = (language, jobs) => language === 'javascript' ? Object.fromEntries(jobs.map(j => [j.id, runJs(j.c, j.src)])) : language === 'python' ? runPython(jobs) : runPhp(jobs);
const has = { javascript: true, python: spawnSync('python3', ['-V']).status === 0, php: spawnSync('php', ['-r', 'exit(function_exists("pcntl_fork") ? 0 : 1);']).status === 0 };

describe('Solo Gym', () => {
  it('has unique exercises, each linked once from its own chapter and in lesson order', () => {
    const links = [...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1]);
    expect(links).toEqual(oneEach({ progress: {} }, SOLO).map(linkOf));
    expect(Object.keys(byId)).toHaveLength(SOLO.length);
    for (const c of SOLO) expect(chapters[/c(\d+)/.exec(c.id)[1] - 1], c.id).toContain('Challenge: ' + linkOf(c) + '**');
    expect(trackChallenges('solo')).toHaveLength(SOLO.length);
  });

  it('offers every coding task in ten languages, and the exam without help', () => {
    const tasks = Object.groupBy ? Object.values(Object.groupBy(code, c => c.alt)) : [...new Set(code.map(c => c.alt))].map(a => code.filter(c => c.alt === a));
    expect(tasks).toHaveLength(22);
    for (const versions of tasks) {
      expect(versions.map(c => c.language)).toEqual(['python', 'javascript', 'java', 'php', 'go', 'csharp', 'ruby', 'kotlin', 'swift', 'rust']);
      expect(versions.map(c => /\(([^()]+)\)$/.exec(c.title)[1])).toEqual(languages);
      expect(new Set(versions.map(c => c.testCases.length)).size, versions[0].alt).toBe(1);
      for (const c of versions) {
        expect(c.prompt).not.toMatch(/\{(?:f|sig)\}/);
        expect(c.testCases.length, c.id).toBeGreaterThanOrEqual(4);
        expect(!!c.assessment, c.id).toBe(c.id.startsWith('solo-c11-'));
        expect(c.hints.length > 0, c.id).toBe(!c.assessment);
      }
    }
  });

  it('stands before the AI stage on every roadmap', () => {
    for (const g of GOALS) {
      const stage = g.stages.at(-2);
      expect(stage.items[0].track, g.id).toBe('solo');
      expect(itemStats(stage.items[0]).total).toBe(SOLO.length - 22 * 9);
    }
  });

  it('shows one version of each task: a solved one, then the picked language, then the language of the goal', () => {
    const versions = versionsOf(SOLO, byId['solo-c9-robot-py']);
    expect(versions).toHaveLength(10);
    const solved = id => ({ progress: { [id]: { pass: true } } });
    expect(bestVersion({ progress: {} }, versions, 'go').id).toBe('solo-c9-robot-go');
    expect(bestVersion({ progress: {}, taskLanguage: 'rust' }, versions, 'go').id).toBe('solo-c9-robot-rs');
    expect(bestVersion({ ...solved('solo-c9-robot-rb'), taskLanguage: 'rust' }, versions, 'go').id).toBe('solo-c9-robot-rb');
    const list = oneEach({ progress: {} }, SOLO, 'swift', 'solo-c9-robot-php');
    expect(list).toHaveLength(SOLO.length - 22 * 9);
    expect(list.filter(c => c.alt).map(c => c.language)).toEqual(expect.arrayContaining(['swift', 'php']));
    expect(list.some(c => c.id === 'solo-c9-robot-php')).toBe(true);
  });

  it('names only real tasks in the daily drill', () => {
    const alts = new Set(code.map(c => c.alt));
    for (const id of [...SOLO_PLAN.fix, ...SOLO_PLAN.build]) expect(alts.has(id), id).toBe(true);
    expect(new Set([...SOLO_PLAN.fix, ...SOLO_PLAN.build]).size).toBe(18);
  });

  for (const language of ['javascript', 'python', 'php']) {
    it.skipIf(!has[language])('has ' + language + ' solutions that pass and starters that fail', () => {
      const mine = code.filter(c => c.language === language);
      const good = runAll(language, mine.map(c => ({ id: c.id, src: c.solutionCode, c })));
      const start = runAll(language, mine.map(c => ({ id: c.id, src: c.starterCode, c })));
      for (const c of mine) {
        expect(good[c.id], c.id).toEqual(c.testCases.map(() => true));
        expect(start[c.id] && all(start[c.id]), c.id).not.toBe(true);
      }
    });

    it.skipIf(!has[language])('catches every single bug that is left in ' + language, () => {
      const jobs = [];
      for (const b of BROKEN) {
        const c = byId[b.id];
        if (c.language !== language || b.fix.length < 2) continue;
        b.fix.forEach((_, left) => {
          let src = b.bug;
          b.fix.forEach((pairs, n) => { if (n !== left) for (let i = 0; i < pairs.length; i += 2) src = src.replace(pairs[i], () => pairs[i + 1]); });
          jobs.push({ id: c.id + ' bug ' + (left + 1), src: b.wrap(src), c });
        });
      }
      expect(jobs.length).toBeGreaterThan(15);
      const results = runAll(language, jobs);
      for (const j of jobs) {
        expect(results[j.id], j.id).toHaveLength(j.c.testCases.length);
        expect(all(results[j.id]), j.id).toBe(false);
      }
    });
  }

  it('repairs only text that really is in the broken program', () => {
    for (const b of BROKEN) for (const pairs of b.fix) {
      for (let i = 0; i < pairs.length; i += 2) expect(b.bug.split(pairs[i]).length, b.id + ': ' + pairs[i]).toBe(2);
    }
  });

  it('tells one story per chapter, plans its labs and has no empty table cells', () => {
    expect(chapters).toHaveLength(11);
    for (const ch of chapters) {
      expect(ch.match(/^> \[!story\]/gm)).toHaveLength(1);
      const plan = [...ch.split('\n### ')[0].matchAll(/\| (\d+\.\d) \|$/gm)].map(m => m[1]);
      expect([...ch.matchAll(/^### Lab (\S+) /gm)].map(m => m[1])).toEqual(plan);
    }
    const prose = md.replace(/^```[\s\S]*?^```/gm, '');
    expect(prose.split('\n').filter(l => /^\|.*\|\s*\|/.test(l.replace(/\\\|/g, '')))).toEqual([]);
  });

  it.skipIf(!has.python)('has Python examples that run', () => {
    const blocks = [...md.matchAll(/^```python\n([\s\S]*?)^```/gm)].map(m => m[1]);
    expect(blocks.length).toBeGreaterThanOrEqual(6);
    for (const src of blocks) {
      const r = spawnSync('python3', ['-c', src], { encoding: 'utf8' });
      expect(r.status === 0, src + r.stderr).toBe(!/# fails on purpose/.test(src));
    }
  });
});
