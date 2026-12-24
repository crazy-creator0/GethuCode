import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import { URL as RealURL } from 'node:url';
import { WEB_PLUS as WEB } from '../js/data/webPlus.js';
import { CRAFT_PLUS } from '../js/data/craftPlus.js';
import { LESSONS } from '../js/data/lessons.js';
import { trackChallenges } from '../js/engine/core.js';
import { NEXT_CHAPTERS, MCSS_CHAPTERS, PWA_CHAPTERS, chapterOf, chapterTitle } from '../js/render/exercise.js';
import { WEB_MISTAKES } from './web-plus.mistakes.js';

const WEB_PLUS = [...WEB, ...CRAFT_PLUS];
const lesson = id => fs.readFileSync(LESSONS.find(l => l.id === id).path, 'utf8').replace(/\r\n/g, '\n');
const TRACKS = [...new Set(WEB_PLUS.map(c => c.track))];
const code = WEB_PLUS.filter(c => c.type === 'code');

/** The same steps as codeRunnerMain in js/engine/executor.js: the function by its name, then each test. */
async function grade(c, source) {
  const name = /function (\w+)/.exec(c.functionSignature)[1];
  const box = vm.createContext({ URL: RealURL, btoa, atob, setTimeout, clearTimeout });
  let fn;
  try { fn = vm.runInContext(`${source}\n;${name}`, box); } catch (e) { return [e.message]; }
  const wrong = [];
  for (const tc of c.testCases) {
    let got;
    try { box.fn = fn; got = await vm.runInContext(`(function (${name}) {${tc.runCode}})(fn)`, box, { timeout: 1000 }); } catch (e) { got = `threw ${e.message}`; }
    try { expect(JSON.parse(JSON.stringify(got ?? null))).toEqual(tc.expected); } catch { wrong.push(`${tc.description}: ${JSON.stringify(got)}`); }
  }
  return wrong;
}

describe('The shorter tracks', () => {
  it.each(TRACKS)('%s links every exercise once, in order, and no other', track => {
    const mine = WEB_PLUS.filter(c => c.track === track);
    expect([...lesson(track).matchAll(/→ Challenge: (.+?)(?:\*\*)?$/gm)].map(m => m[1])).toEqual(mine.map(c => c.title));
    // Some tracks also have older exercises without a link in the lesson.
    const known = new Set(mine.map(c => c.id));
    expect(trackChallenges(track).map(c => c.id).filter(id => known.has(id))).toEqual(mine.map(c => c.id));
    expect(mine.length).toBeGreaterThanOrEqual(5);
  });

  it.each([['meta-frameworks', NEXT_CHAPTERS], ['modern-css', MCSS_CHAPTERS], ['pwa-apis', PWA_CHAPTERS]])('%s has a story, a lab plan and practice in each chapter', (track, titles) => {
    const chapters = lesson(track).split(/^## Chapter /m).slice(1);
    expect(chapters.map(ch => ch.split('\n')[0].replace(/^\d+ — /, ''))).toEqual(Object.values(titles));
    chapters.forEach((ch, i) => {
      expect(ch.match(/> \[!story\]/g), `story ${i + 1}`).toHaveLength(1);
      const labs = [...ch.matchAll(/^### Lab ([\d.]+) — (.+)$/gm)].map(m => `| ${m[2]} | ${m[1]} |`);
      expect(labs.length).toBeGreaterThan(2);
      labs.forEach(row => expect(ch).toContain(row));
      const mine = WEB_PLUS.filter(c => c.track === track && chapterOf(c) === i + 1);
      expect(mine.length, `exercises ${i + 1}`).toBeGreaterThan(0);
      mine.forEach(c => expect(ch, c.id).toContain(`Challenge: ${c.title}**`));
      expect(chapterTitle(track, i + 1)).toBe(titles[i + 1]);
    });
  });

  it('gives hints, a reason and an explanation', () => {
    for (const c of WEB_PLUS) expect(c.hints.length > 0 && c.explanation && c.whyMatters, c.id).toBeTruthy();
    expect(new Set(WEB_PLUS.map(c => c.id)).size).toBe(WEB_PLUS.length);
  });

  it('accepts every solution and refuses every starter', async () => {
    for (const c of code) {
      expect(await grade(c, c.solutionCode), c.id).toEqual([]);
      expect(await grade(c, c.starterCode), c.id).not.toEqual([]);
    }
  });

  it('catches typical mistakes', async () => {
    const missed = [];
    for (const [id, find, instead] of WEB_MISTAKES) {
      const c = WEB_PLUS.find(x => x.id === id);
      if (!c.solutionCode.includes(find)) missed.push(`${id}: text not found: ${find}`);
      else if (c.type === 'code' && !(await grade(c, c.solutionCode.replace(find, () => instead))).length) missed.push(`${id}: ${find}`);
    }
    expect(missed).toEqual([]);
  }, 30000);

  it('the examples for the page run without an error', async () => {
    for (const track of ['meta-frameworks', 'modern-css', 'pwa-apis']) {
      for (const [, block] of lesson(track).matchAll(/^```js\n([\s\S]*?)^```/gm)) {
        const out = [];
        await vm.runInNewContext(`(async () => {${block}\n})()`, { console: { log: (...a) => out.push(a) }, setTimeout });
        expect(out.length, block).toBeGreaterThan(0);
      }
    }
  });
});
