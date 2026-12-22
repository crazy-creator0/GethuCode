import fs from 'node:fs';
import path from 'node:path';
import { LESSONS } from './js/data/lessons.js';

// Only bundle the ordered titles. Full lesson text stays on demand.
export function pythonLessonOrder() {
  const moduleId = 'virtual:python-lesson-order';
  return {
    name: 'python-lesson-order',
    resolveId(id) {
      if (id === moduleId) return '\0' + id;
    },
    load(id) {
      if (id !== '\0' + moduleId) return;
      const order = {};
      for (const lesson of LESSONS.filter(l => l.id === 'java' || l.id.startsWith('python-'))) {
        const file = path.resolve(lesson.path);
        this.addWatchFile(file);
        const md = fs.readFileSync(file, 'utf8');
        order[lesson.id] = [...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(match => match[1]);
      }
      return 'export default ' + JSON.stringify(order);
    }
  };
}
