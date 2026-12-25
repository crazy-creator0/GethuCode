import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LESSONS } from '../js/data/lessons.js';
import { ANIMATION_EXPLORER, CHAPTER_ANIMATIONS, CHAPTER_DEMOS, CHAPTER_METAPHORS } from '../js/render/chapterDemos.js';

// A word of the chapter's heading. When a lesson is rewritten and its chapters move, the demo must move too.
const TOPIC = {
  'Document Structure': 'HTML', 'Tag Explorer': 'Text', 'Media Explorer': 'Media', 'Semantic HTML Tree': 'Meaning',
  'CSS Cascade Explorer': 'Cascade', 'Flexbox Playground': 'Flexbox', 'CSS Grid Builder': 'Grid',
  'Variables & Scope Explorer': 'Variables', 'Closure Visualizer': 'Functions', 'Async/Await & Event Loop': 'Asynchronous',
  'Types vs JavaScript': 'TypeScript', 'Component Builder': 'React', 'useEffect Lifecycle': 'Effects', 'Server Request Flow': 'Server',
  'Database Table Explorer': 'Questions', 'JOIN Visualizer': 'Joins', 'XSS Attack Lab': 'Hacker', 'Docker Layer Explorer': 'Docker',
  'Test Runner Simulator': 'Testing', 'Reactive Data Binding': 'Reactive', 'Component Architecture': 'Architecture', 'Language Comparison': '',
  variables: 'Variables', 'const-vs-let': 'Variables', datatypes: 'Types', functions: 'Functions', closure: 'Functions',
  promises: 'Asynchronous', 'event-loop': 'Asynchronous', 'css-cascade': 'Cascade', 'css-grid': 'Grid', http: 'Server'
};
const headings = Object.fromEntries(LESSONS.map(l => [l.id, [...readFileSync(l.path, 'utf8').matchAll(/^## (.*)/gm)].map(m => m[1])]));

describe('demos stand in the chapter that teaches their topic', () => {
  const places = [
    ...Object.entries(CHAPTER_DEMOS).flatMap(([lesson, list]) => Object.entries(list).map(([n, d]) => [d.title, lesson, n])),
    ...Object.entries(CHAPTER_METAPHORS).flatMap(([lesson, list]) => Object.entries(list).flatMap(([n, ids]) => ids.map(id => [id, lesson, n])))
  ];
  it.each(places)('%s: %s, chapter %s', (name, lesson, n) => {
    expect(TOPIC[name], 'add the topic of a new demo to this test').toBeDefined();
    expect(headings[lesson]?.[n - 1]).toContain(TOPIC[name]);
  });

  it('and every name exists', () => {
    const metaphors = [...readFileSync('js/render/metaphor.js', 'utf8').matchAll(/^ +id: ?'([^']+)'/gm)].map(m => m[1]), animations = ANIMATION_EXPLORER.map(a => a.id);
    for (const ids of Object.values(CHAPTER_METAPHORS).flatMap(Object.values)) for (const id of ids) expect(metaphors).toContain(id);
    for (const [lesson, list] of Object.entries(CHAPTER_ANIMATIONS)) {
      for (const [n, ids] of Object.entries(list)) {
        expect(headings[lesson][n - 1], lesson + ' ' + n).toMatch(/Animat|Transition|Transform/);
        for (const id of ids) expect(animations).toContain(id);
      }
    }
  });
});
