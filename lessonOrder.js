import fs from 'node:fs';
import path from 'node:path';
import { LESSONS } from './js/data/lessons.js';
import { chapterKey } from './js/data/chapterKey.js';

/** The exercises that a lesson links, chapter by chapter: [[chapter key, chapter title, [exercise titles]], ...]. */
export function lessonLinks(md) {
  let slug = 0;
  return md.split(/^(?=## )/m).filter(part => part.startsWith('## ')).map(part => {
    const title = /^## (.*)/.exec(part)[1].trim();
    return [chapterKey({ title, slug: 'part' + ++slug }), title.replace(/^(?:Chapter|Day) \w+ — /, ''),
      [...part.matchAll(/^\*\*→ Challenge: (.+?)\*\*/gm)].map(m => m[1])];
  }).filter(([, , links]) => links.length);
}

// Only bundle the ordered titles. Full lesson text stays on demand.
export function lessonOrder() {
  const moduleId = 'virtual:lesson-order';
  return {
    name: 'lesson-order',
    resolveId(id) {
      if (id === moduleId) return '\0' + id;
    },
    load(id) {
      if (id !== '\0' + moduleId) return;
      const order = {};
      for (const lesson of LESSONS) {
        const file = path.resolve(lesson.path);
        this.addWatchFile(file);
        order[lesson.id] = lessonLinks(fs.readFileSync(file, 'utf8'));
      }
      return 'export default ' + JSON.stringify(order);
    }
  };
}
