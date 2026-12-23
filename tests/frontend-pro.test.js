import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import { URL as RealURL } from 'node:url';
import { FRONTEND_PRO } from '../js/data/frontendPro.js';
import { trackChallenges } from '../js/engine/core.js';
import { PRO_CHAPTERS } from '../js/render/exercise.js';
import { MISTAKES } from './frontend-pro.mistakes.js';

const md = fs.readFileSync('lessons/frontend-pro/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const chapters = md.split(/^## Chapter /m).slice(1);
const code = FRONTEND_PRO.filter(c => c.type === 'code');
const name = c => /function (\w+)/.exec(c.functionSignature)[1];

/** The same steps as codeRunnerMain in js/engine/executor.js: the function by its name, then each test. */
async function grade(c, source) {
  const box = vm.createContext({ URL: RealURL, URLSearchParams, setTimeout, clearTimeout });
  let fn;
  try { fn = vm.runInContext(`${source}\n;${name(c)}`, box); } catch (e) { return [e.message]; }
  const wrong = [];
  for (const tc of c.testCases) {
    let got;
    try { got = await vm.runInContext(`(function (${name(c)}) {${tc.runCode}})`, box)(fn); } catch (e) { got = `threw ${e.message}`; }
    try { expect(JSON.parse(JSON.stringify(got ?? null))).toEqual(tc.expected); } catch { wrong.push(`${tc.description}: ${JSON.stringify(got)}`); }
  }
  return wrong;
}

describe('Frontend at Work', () => {
  it('links every exercise once, from its own chapter, in order', () => {
    expect([...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1])).toEqual(FRONTEND_PRO.map(c => c.title));
    for (const c of FRONTEND_PRO) expect(chapters[/c(\d+)-/.exec(c.id)[1] - 1], c.id).toContain(`Challenge: ${c.title}**`);
    expect(trackChallenges('frontend-pro').map(c => c.id)).toEqual(FRONTEND_PRO.map(c => c.id));
  });

  it('has one story, a lab plan and at least three labs in each chapter', () => {
    expect(chapters.map(ch => ch.split('\n')[0].replace(/^\d+ — /, ''))).toEqual(Object.values(PRO_CHAPTERS));
    chapters.forEach((ch, i) => {
      expect(ch.match(/> \[!story\]/g), `story ${i + 1}`).toHaveLength(1);
      const labs = [...ch.matchAll(/^### Lab ([\d.]+) — (.+)$/gm)].map(m => `| ${m[2]} | ${m[1]} |`);
      expect(labs.length).toBeGreaterThan(2);
      labs.forEach(row => expect(ch).toContain(row));
    });
  });

  it('gives hints and an explanation, except in the final check', () => {
    for (const c of FRONTEND_PRO) {
      if (c.assessment) expect(c.hints).toEqual([]);
      else expect(c.hints.length, c.id).toBeGreaterThan(0);
      expect(c.explanation && c.whyMatters, c.id).toBeTruthy();
    }
  });

  it('accepts every solution and refuses every starter', async () => {
    for (const c of code) {
      expect(await grade(c, c.solutionCode), c.id).toEqual([]);
      expect(await grade(c, c.starterCode), c.id).not.toEqual([]);
    }
  }, 20000);

  it('catches typical mistakes', async () => {
    const missed = await Promise.all(MISTAKES.map(async ([id, find, instead]) => {
      const c = FRONTEND_PRO.find(x => x.id === `pro-${id}`);
      if (!c.solutionCode.includes(find)) return `${id}: text not found: ${find}`;
      if (c.type !== 'code') return null; // in the browser
      return (await grade(c, c.solutionCode.replace(find, () => instead))).length ? null : `${id}: ${find}`;
    }));
    expect(missed.filter(Boolean)).toEqual([]);
  }, 20000);
});
