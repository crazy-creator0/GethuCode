import { pythonMastery, pythonRubrics } from './pythonMastery.js';

/**
 * Skill-weighted mastery score for a track (HTML, CSS, JavaScript and TypeScript). Completion alone is not mastery:
 * each exercise counts towards the skills it trains, and the weights follow the curriculum
 * plan (practical 25, conceptual 15, debugging 15, semantics 15, accessibility 15,
 * standards 10, readability 5). Mastery = 85% overall AND the capstone passed.
 */
const HTML_SKILLS = [
  { key: 'practical', name: 'Practical implementation', weight: 25, test: c => c.type === 'html-code' && !/-bug|refactor|validate|a11y/.test(c.id) },
  { key: 'conceptual', name: 'Conceptual understanding', weight: 15, test: c => c.type === 'mcq' },
  { key: 'debugging', name: 'Debugging & review', weight: 15, test: c => c.type === 'spot' || c.type === 'fix' || /-bug|review|refactor|validate|a11y/.test(c.id) },
  { key: 'semantic', name: 'Semantic HTML', weight: 15, test: c => /semantic|article|landmark|heading|section|outline|zones|nesting|content model/i.test((c.concepts || []).join(' ')) },
  { key: 'a11y', name: 'Accessibility', weight: 15, test: c => /access|aria|label|alt|a11y|accessible/i.test((c.concepts || []).join(' ') + ' ' + c.id) },
  { key: 'standards', name: 'Standards & best practice', weight: 10, test: c => /seo|meta|canonical|json-ld|defer|async|lazy|validation|performance|robots|open graph|parsing|dialog|template|security|boolean|obsolete/i.test((c.concepts || []).join(' ')) },
  { key: 'readable', name: 'Clean, readable code', weight: 5, test: c => c.type === 'html-code' }
];
const cssConcepts = c => (c.concepts || []).join(' ') + ' ' + c.id;
// Weights from the CSS curriculum proposal (Dec 2026).
const CSS_SKILLS = [
  { key: 'conceptual', name: 'Conceptual understanding', weight: 15, test: c => c.type === 'mcq' },
  { key: 'layout', name: 'Layout implementation', weight: 20, test: c => c.type === 'html-code' && /flex|grid|position|sticky|absolute|layout|float|formatting|box model|display/i.test(cssConcepts(c)) },
  { key: 'responsive', name: 'Responsive design', weight: 15, test: c => /responsive|media quer|viewport|clamp|container|print|images|object-fit|aspect/i.test(cssConcepts(c)) },
  { key: 'debugging', name: 'Debugging skills', weight: 15, test: c => c.type === 'spot' || c.type === 'fix' || /-bug|review|overflow|rescue|broken|refactor|debugging|validation|linting|testing|visual regression/i.test(cssConcepts(c)) },
  { key: 'architecture', name: 'CSS architecture', weight: 10, test: c => /variables|tokens|architecture|BEM|refactoring|naming|themes|cascade layers|specificity|important/i.test(cssConcepts(c)) },
  { key: 'a11y', name: 'Accessibility', weight: 10, test: c => /access|focus|reduced motion|contrast|touch|readab/i.test(cssConcepts(c)) },
  { key: 'modern', name: 'Modern CSS & standards', weight: 5, test: c => /@supports|compatibility|fallback|:is\(\)|:has\(\)|nesting|baseline|modern css|subgrid|cascade layers|progressive|clamp|container|viewport units/i.test(cssConcepts(c)) },
  { key: 'performance', name: 'Performance awareness', weight: 5, test: c => /performance|rendering|layout shift|compositing|content-visibility|containment|core web vitals|render-blocking/i.test(cssConcepts(c)) },
  { key: 'readable', name: 'Code readability', weight: 5, test: c => c.type === 'html-code' }
];
const jsCh = c => Number((/^js-(?:kc-)?c(\d+)-/.exec(c.id) || [])[1] || 0);
const jsConcepts = c => (c.concepts || []).join(' ') + ' ' + c.id;
// JavaScript weights (Dec 2026): language and the page first, then async, debugging, DSA.
const JS_SKILLS = [
  { key: 'conceptual', name: 'Conceptual understanding', weight: 15, test: c => c.type === 'mcq' },
  { key: 'core', name: 'Core language', weight: 20, test: c => c.type === 'code' && ((jsCh(c) >= 2 && jsCh(c) <= 8) || jsCh(c) === 15) },
  { key: 'dom', name: 'DOM & events', weight: 15, test: c => c.type === 'dom-code' },
  { key: 'async', name: 'Async & APIs', weight: 15, test: c => jsCh(c) === 11 || jsCh(c) === 12 || /async|await|promise|fetch/i.test(jsConcepts(c)) },
  { key: 'debugging', name: 'Debugging', weight: 15, test: c => c.type === 'spot' || jsCh(c) === 13 || /-bug|-fix|debugging|try\/catch/i.test(jsConcepts(c)) },
  { key: 'dsa', name: 'Problem solving & DSA', weight: 10, test: c => jsCh(c) === 16 || /big-o|algorithm|binary search|stack|queue|tree|two pointers|sliding window/i.test(jsConcepts(c)) },
  { key: 'clean', name: 'Clean code & patterns', weight: 5, test: c => jsCh(c) === 17 || jsCh(c) === 18 },
  { key: 'testing', name: 'Testing', weight: 5, test: c => jsCh(c) === 19 }
];
const tsCh = c => Number((/^ts-(?:kc-)?c(\d+)-/.exec(c.id) || [])[1] || 0);
const tsConcepts = c => (c.concepts || []).join(' ') + ' ' + c.id;
// TypeScript weights (Dec 2026): modelling data with types matters most, then narrowing, generics and judging types.
const TS_SKILLS = [
  { key: 'conceptual', name: 'Conceptual understanding', weight: 15, test: c => c.type === 'mcq' },
  { key: 'modelling', name: 'Modelling data with types', weight: 20, test: c => c.type === 'ts-code' && tsCh(c) >= 1 && tsCh(c) <= 4 },
  { key: 'narrowing', name: 'Unions & narrowing', weight: 15, test: c => /union|narrow|discriminated|exhaustive|never|in operator|typeof/i.test(tsConcepts(c)) },
  { key: 'generics', name: 'Generics & type tools', weight: 15, test: c => tsCh(c) === 6 || tsCh(c) === 7 || tsCh(c) === 11 || /generics|keyof|mapped|conditional/i.test(tsConcepts(c)) },
  { key: 'boundaries', name: 'DOM, async & outside data', weight: 15, test: c => tsCh(c) === 8 || tsCh(c) === 9 || /unknown|parsing|DOM|Promise/i.test(tsConcepts(c)) },
  { key: 'judging', name: 'Judging & debugging types', weight: 15, test: c => c.type === 'spot' || tsCh(c) === 12 || tsCh(c) === 13 },
  { key: 'practice', name: 'Projects', weight: 5, test: c => c.level === 'mastery' }
];
const rxCh = c => Number((/^react-(?:kc-)?c(\d+)-/.exec(c.id) || [])[1] || 0);
const REACT_SKILLS = [
  { key: 'conceptual', name: 'How React thinks', weight: 15, test: c => c.type === 'mcq' },
  { key: 'components', name: 'Components, JSX & props', weight: 15, test: c => c.type === 'react-code' && rxCh(c) >= 1 && rxCh(c) <= 4 },
  { key: 'state', name: 'State, events & forms', weight: 20, test: c => c.type === 'react-code' && ((rxCh(c) >= 5 && rxCh(c) <= 7) || rxCh(c) === 11) },
  { key: 'effects', name: 'Effects, data & refs', weight: 15, test: c => c.type === 'react-code' && rxCh(c) >= 8 && rxCh(c) <= 10 },
  { key: 'architecture', name: 'Context, hooks, routing & speed', weight: 15, test: c => (c.type === 'react-code' || c.type === 'ts-code') && rxCh(c) >= 12 && rxCh(c) <= 16 },
  { key: 'judging', name: 'Debugging & judging code', weight: 15, test: c => c.type === 'spot' || (c.type === 'react-code' && rxCh(c) === 17) },
  { key: 'practice', name: 'Projects', weight: 5, test: c => c.level === 'mastery' }
];
const javaSkills = [
  ['basic', 'Values and control flow', 15, /^java-c[12]-/],
  ['collections', 'Collections and streams', 15, /^java-c[34]-/],
  ['dsa', 'Algorithms', 15, /^java-c4[bc]-/],
  ['core', 'Core Java', 15, /^java-c(?:[5-8]|9[bc]?|10b?|11b?|22)-/],
  ['web', 'Web and operations', 15, /^java-c(?:1[2-9]|12b|13[bc]|20b?|21|23|24)-/],
  ['knowledge', 'Knowledge checks', 10, /^java-kc-/]
].map(([key, name, weight, pattern]) => ({ key, name, weight, test: c => !c.assessment && pattern.test(c.id) }));
javaSkills.push({ key: 'assessment', name: 'Independent projects', weight: 15, test: c => !!c.assessment });

const SKILL_SETS = { java: { label: 'Java', skills: javaSkills, capstone: 'java-c20-mastery' }, ...pythonRubrics, html: { skills: HTML_SKILLS, label: 'HTML', capstone: 'html-c12-capstone' }, css: { skills: CSS_SKILLS, label: 'CSS', capstone: 'css-c20-capstone', projects: true }, jscore: { skills: JS_SKILLS, label: 'JavaScript', capstone: 'js-c20-project', projects: true }, ts: { skills: TS_SKILLS, label: 'TypeScript', capstone: 'ts-c14-capstone', projects: true }, react: { skills: REACT_SKILLS, label: 'React', capstone: 'react-c18-capstone', projects: true } };

/** The mastery setup for a track, or null if the track has no mastery score yet. */
export function masteryConfig(trackId) { return SKILL_SETS[trackId] || null; }
export const MASTERY_TARGET = 85;

export function trackMastery(chs, isPassed, capstoneId, trackId) {
  const cfg = SKILL_SETS[trackId || 'html'] || SKILL_SETS.html;
  if (cfg.python || trackId === 'java') return pythonMastery(cfg, chs, isPassed, MASTERY_TARGET);
  const skills = cfg.skills.map(function (sk) {
    const items = chs.filter(sk.test);
    const done = items.filter(function (c) { return isPassed(c.id); }).length;
    return { key: sk.key, name: sk.name, weight: sk.weight, done: done, total: items.length, pct: items.length ? Math.round(100 * done / items.length) : 0 };
  }).filter(function (s) { return s.total > 0; });
  const wsum = skills.reduce(function (a, s) { return a + s.weight; }, 0) || 1;
  const overall = Math.round(skills.reduce(function (a, s) { return a + s.weight * s.pct; }, 0) / wsum);
  const capstone = (!capstoneId || isPassed(capstoneId)) && (!cfg.projects || chs.filter(function (c) { return c.level === 'mastery'; }).every(function (c) { return isPassed(c.id); }));
  return { skills: skills, overall: overall, capstone: capstone, mastered: overall >= MASTERY_TARGET && capstone, label: cfg.label, projects: !!cfg.projects };
}

function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/** The mastery card shown on the track page. */
export function masteryCardHtml(m) {
  const assessment = m.label === 'Java' ? (m.capstone ? 'Three graded projects passed ✓' : 'Three graded projects required') : m.capstone ? 'Assessment passed ✓' : 'Assessment required';
  const action = m.next
    ? `<button type="button" class="btn outline mastery-next" data-cid="${esc(m.next.id)}">${esc(m.focus)} · ${esc(m.next.title)} →</button>`
    : '';
  const guidance = `<p class="mastery-tip">Earn ${MASTERY_TARGET}% overall, pass at least half the exercises in each practice skill and pass ${m.label === 'Java' ? 'all three graded projects. Local project evidence is self-reviewed' : 'the independent assessment. You can unlock lessons without taking the assessment'}.</p>${action}`;
  const weakest = m.skills.slice().sort(function (a, b) { return a.pct - b.pct; })[0];
  return '<div class="mastery-card' + (m.mastered ? ' is-mastered' : '') + '">' +
    '<div class="mastery-head"><div><div class="mastery-label">Mastery score</div>' +
    '<div class="mastery-score">' + m.overall + '%<span> / ' + MASTERY_TARGET + '% needed</span></div></div>' +
    '<div class="mastery-badge">' + (m.mastered ? '🏆 ' + esc(m.label || 'Track') + (m.label === 'Data Science' || m.label === 'Java' ? ' exercises mastered' : ' mastered') : m.independent ? assessment : m.capstone ? (m.projects ? 'Projects + capstone passed ✓' : 'Capstone passed ✓') : (m.projects ? 'Projects + capstone not done yet' : 'Capstone not done yet')) + '</div></div>' +
    '<div class="mastery-bars">' + m.skills.map(function (s) {
      return '<div class="mastery-row"><span class="mastery-name">' + esc(s.name) + ' <small>(' + s.weight + '%)</small></span>' +
        '<span class="mastery-bar"><i style="width:' + s.pct + '%"></i></span><span class="mastery-pct">' + s.done + '/' + s.total + '</span></div>';
    }).join('') + '</div>' +
    (m.label === 'Data Science' ? '<p class="mastery-tip">This score covers graded exercises. Defend the separate Lab 30.6 report with a reviewer. Its self-check does not certify a defence.</p>' : '') +
    (m.independent ? guidance : m.mastered ? '' : '<p class="mastery-tip">Next: practise <b>' + esc(weakest.name.toLowerCase()) + '</b>. Mastery needs ' + MASTERY_TARGET + '% across all skills <b>and</b> ' + (m.projects ? 'every project, the capstone and the final assessment' : 'the capstone') + ', not just finished lessons.</p>') +
    '</div>';
}
