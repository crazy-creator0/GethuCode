import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { AI_WORK } from '../js/data/aiWork.js';
import { countUnits, trackChallenges } from '../js/engine/core.js';
import { makeLab, labStatus } from '../js/engine/labs.js';
import { GOALS, itemStats } from '../js/data/roadmap.js';
import { isJavaChallenge, isPythonChallenge } from '../js/engine/executor.js';

// The Java versions run with the real compiler in scripts/check_java.mjs.
const md = fs.readFileSync('lessons/ai-work/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const chapters = md.split(/^## Chapter /m).slice(1);
const code = AI_WORK.filter(c => c.type === 'code');
const passes = (c, src) => c.testCases.map(tc => {
  const name = /function (\w+)/.exec(c.functionSignature)[1];
  try {
    const got = tc.runCode ? new Function(src + '\n' + tc.runCode)() : new Function('input', src + '\nreturn ' + name + '(...input);')(structuredClone(tc.input));
    return JSON.stringify(got) === JSON.stringify(tc.expected);
  } catch { return false; }
});

describe('Work 2x with AI', () => {
  it('has unique exercises, each linked once from its own chapter and in lesson order', () => {
    const links = [...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1]);
    expect(links).toEqual(AI_WORK.map(c => c.title));
    expect(new Set(AI_WORK.map(c => c.id)).size).toBe(AI_WORK.length);
    for (const c of AI_WORK) expect(chapters[/c(\d)/.exec(c.id)[1] - 1], c.id).toContain('Challenge: ' + c.title + '**');
    expect(trackChallenges('ai-work')).toHaveLength(AI_WORK.length);
  });

  it('offers every coding task in Python, JavaScript and Java', () => {
    const tasks = {};
    for (const c of code) (tasks[c.alt] ||= []).push(c);
    expect(Object.keys(tasks)).toHaveLength(9);
    for (const versions of Object.values(tasks)) {
      expect(versions.map(c => c.language)).toEqual(['python', 'javascript', 'java']);
      expect(versions.map(isPythonChallenge)).toEqual([true, false, false]);
      expect(versions.map(isJavaChallenge)).toEqual([false, false, true]);
      for (const c of versions) {
        expect(c.prompt && c.explanation, c.id).toBeTruthy();
        expect(c.hints.length, c.id).toBe(c.assessment ? 0 : 2);
      }
    }
  });

  it('counts one solved version as the whole task', () => {
    const versions = AI_WORK.filter(c => c.alt === 'ai-c4-pages');
    const state = { progress: {} };
    const lab = makeLab({ title: 'Chapter 4 — X', index: 3 }, '4.2', 'One Too Many', versions);
    expect(countUnits(state, versions)).toEqual({ passed: 0, total: 1 });
    expect(labStatus(state, 'ai-work', lab)).toMatchObject({ done: false, total: 1 });
    state.progress[versions[2].id] = { pass: true };
    expect(countUnits(state, versions)).toEqual({ passed: 1, total: 1 });
    expect(labStatus(state, 'ai-work', lab)).toMatchObject({ done: true, solved: 1 });
  });

  it('closes every roadmap', () => {
    for (const g of GOALS) {
      const last = g.stages.at(-1);
      expect(last.soon, g.id).toBeUndefined();
      expect(itemStats(last.items[0]).total).toBe(AI_WORK.length - 2 * 9);
    }
  });

  it('has JavaScript solutions that pass and starters that fail', () => {
    for (const c of code.filter(x => x.language === 'javascript')) {
      expect(passes(c, c.solutionCode), c.id).not.toContain(false);
      expect(passes(c, c.starterCode), c.id).toContain(false);
    }
  });

  it.skipIf(spawnSync('python3', ['-V']).status !== 0)('has Python solutions that pass, starters that fail and examples that run', () => {
    const jobs = code.filter(c => c.language === 'python').map(c => ({ id: c.id, name: /def (\w+)/.exec(c.functionSignature)[1], good: c.solutionCode, bad: c.starterCode, tests: c.testCases }));
    const blocks = [...md.matchAll(/^```python\n([\s\S]*?)^```/gm)].map(m => m[1]);
    expect(blocks.length).toBeGreaterThanOrEqual(12);
    const program = `
import contextlib, io, json, sys
data = json.load(sys.stdin)
problems = []
def ok(src, job):
    ns = {}
    exec(src, ns)
    out = []
    for t in job["tests"]:
        try: out.append((eval(t["call"], ns) if "call" in t else ns[job["name"]](*json.loads(json.dumps(t["input"])))) == t["expected"])
        except Exception: out.append(False)
    return all(out)
for job in data["jobs"]:
    if not ok(job["good"], job): problems.append(job["id"] + ": solution fails")
    if ok(job["bad"], job): problems.append(job["id"] + ": starter passes")
for i, src in enumerate(data["blocks"]):
    try:
        with contextlib.redirect_stdout(io.StringIO()): exec(src, {})
    except Exception as e: problems.append(f"example {i + 1}: {e!r}")
print(json.dumps(problems))`;
    const r = spawnSync('python3', ['-c', program], { input: JSON.stringify({ jobs, blocks }), encoding: 'utf8' });
    expect(r.stderr).toBe('');
    expect(JSON.parse(r.stdout)).toEqual([]);
  });

  it('tells one story per chapter, plans its labs and has no empty table cells', () => {
    expect(chapters).toHaveLength(9);
    for (const ch of chapters) {
      expect(ch.match(/^> \[!story\]/gm)).toHaveLength(1);
      const plan = [...ch.split('\n### ')[0].matchAll(/\| (\d\.\d) \|$/gm)].map(m => m[1]);
      expect([...ch.matchAll(/^### Lab (\S+) /gm)].map(m => m[1])).toEqual(plan);
    }
    const prose = md.replace(/^```[\s\S]*?^```/gm, '');
    expect(prose.split('\n').filter(l => /^\|.*\|\s*\|/.test(l.replace(/\\\|/g, '')))).toEqual([]);
  });
});
