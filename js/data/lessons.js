export const LESSONS = [
  { id: 'html', name: 'HTML Fundamentals', desc: 'Advanced HTML & A11y Patterns', path: 'lessons/html/tutorial.md' },
  { id: 'css', name: 'CSS Fundamentals & Layout', desc: 'Advanced CSS & Layout Gotchas', path: 'lessons/css/tutorial.md' },
  { id: 'css-anim', name: 'CSS Animations & Effects', overview: true, desc: 'Transitions, Keyframes & Performance', path: 'lessons/css-anim/tutorial.md' },
  { id: 'jscore', name: 'JavaScript Core', desc: 'Advanced JavaScript Core', path: 'lessons/javascript/tutorial.md' },
  { id: 'ts', name: 'TypeScript', desc: 'TypeScript Advanced Patterns', path: 'lessons/ts/tutorial.md' },
  { id: 'ts-review', name: 'TypeScript Review', desc: 'Consolidated TypeScript Deep-Dive', path: 'lessons/ts-review/tutorial.md' },
  { id: 'react', name: 'React', desc: 'Build UIs from data, the easy way', path: 'lessons/react/tutorial.md' },
  { id: 'frontend-pro', name: 'Frontend at Work', desc: 'State, build tools, tests, speed and a final project, the way teams work (Ch 1–12)', path: 'lessons/frontend-pro/tutorial.md' },
  { id: 'state-management', name: 'State Management', overview: true, desc: 'Zustand, Pinia, & Server State', path: 'lessons/state-management/tutorial.md' },
  { id: 'build-tools', name: 'Build Tools & Bundlers', overview: true, desc: 'Vite, Webpack, & Transpilation', path: 'lessons/build-tools/tutorial.md' },
  { id: 'performance', name: 'Web Performance Optimization', overview: true, desc: 'Core Web Vitals & Optimization', path: 'lessons/performance/tutorial.md' },
  { id: 'vue', name: 'Vue.js — Progressive Framework', overview: true, desc: 'Vue.js Advanced Patterns', path: 'lessons/vue/tutorial.md' },
  { id: 'angular', name: 'Angular — Enterprise Framework', overview: true, desc: 'Angular Advanced Patterns', path: 'lessons/angular/tutorial.md' },
  { id: 'node', name: 'Node.js & Backend APIs', desc: 'Servers, Express, data, login, live updates and tests, from the first line to a finished API (Ch 1–12)', path: 'lessons/node/tutorial.md' },
  { id: 'node-shop', name: 'Node.js: Shop in 10 Days', desc: 'Build a real online shop on your own PC, one day at a time', path: 'lessons/node/shop.md', unit: 'Day' },
  { id: 'polyglot-survey', name: 'Polyglot Survey', overview: true, desc: 'Multi-Language Backend Patterns', path: 'lessons/polyglot-survey/tutorial.md' },
  { id: 'sql', name: 'SQL & Databases', desc: 'From the first SELECT to joins, window functions and indexes, on a real database (Ch 1–12)', path: 'lessons/sql/tutorial.md' },
  { id: 'testing', name: 'Testing — Ship With Confidence', overview: true, desc: 'Software Testing Advanced Patterns', path: 'lessons/testing/tutorial.md' },
  { id: 'devops', name: 'DevOps & Deployment', overview: true, desc: 'DevOps & Deployment Patterns', path: 'lessons/devops/tutorial.md' },
  { id: 'security', name: 'Security / Ethical Hacking', overview: true, desc: 'Web Security Advanced Gotchas', path: 'lessons/security/tutorial.md' },
  { id: 'ui-ux', name: 'UI/UX Design Principles', overview: true, desc: 'Typography, Color, Accessibility & Design Systems', path: 'lessons/ui-ux/tutorial.md' },
  { id: 'meta-frameworks', name: 'Next.js: React With a Server', desc: 'Server pages, folders as addresses, caching, safe forms and streaming (Ch 1–6)', path: 'lessons/meta-frameworks/tutorial.md' },
  { id: 'modern-css', name: 'Modern CSS for Large Sites', desc: 'Tokens, container queries, :has(), layers, right-to-left pages and Tailwind (Ch 1–7)', path: 'lessons/modern-css/tutorial.md' },
  { id: 'pwa-apis', name: 'Web Apps That Feel Like Apps', desc: 'Installable, offline, live and polite: service workers, IndexedDB, live news, push (Ch 1–6)', path: 'lessons/pwa-apis/tutorial.md' },
  { id: 'foundation-exam', name: 'Senior-Level Capstone & Exam', desc: 'Prove Senior-Level Mastery with a Capstone Project', path: 'lessons/foundation-exam/tutorial.md' },
  { id: 'solo', name: 'Code Without Help', desc: 'Find bugs, read errors and build programs from an empty file, without AI (Ch 1–11)', path: 'lessons/solo/tutorial.md' },
  { id: 'ai-work', name: 'Work 2x with AI', desc: 'Ask well, read AI code, find its bugs and prove it works (Ch 1–9)', path: 'lessons/ai-work/tutorial.md' },
  // Python sub-tracks — each points to a focused split file
  { id: 'python-foundation', name: 'Python: Foundations', desc: 'First Light through Sorting & Algorithms (Ch 1–4C)', path: 'languages/python/lesson/lessons/foundation.md' },
  { id: 'python-core', name: 'Python: Core', desc: 'Advanced Functions, OOP, Types, I/O, SQL, Testing & FastAPI (Ch 5–12)', path: 'languages/python/lesson/lessons/core.md' },
  { id: 'python-extras', name: 'Python: Data Science', desc: 'NumPy, Pandas, charts, statistics, machine learning and Power BI (Ch 25–31)', path: 'languages/python/lesson/lessons/extras.md' },
  { id: 'python-web', name: 'Python: Web & APIs', desc: 'Async, Security, DevOps, Fullstack & Django (Ch 13–24)', path: 'languages/python/lesson/lessons/web-apis.md' },
  // `unit`: this lesson counts in days, not chapters. Each day is one page, done when the checker on the learner's PC says so.
  { id: 'python-reasoning', name: 'Python: Explain the Result', desc: 'Explain the Result · 18 chapters of Python experiments', path: 'languages/python/lesson/lessons/reasoning.md' },
  { id: 'python-shop', name: 'Python: Shop in 10 Days', desc: 'Build a real online shop on your own PC, one day at a time', path: 'languages/python/lesson/lessons/shop.md', unit: 'Day' },
  { id: 'python-polyglot', name: 'Python: Polyglot Patterns', desc: 'Same backend patterns in Python, JS, Java, Go and Rust (Ch 1–14)', path: 'languages/python/lesson/tutorial-polyglot.md' },
  { id: 'python-summarizer', name: 'Lesson summary', desc: 'Short notes for every Frontend, Backend and Data chapter', path: 'languages/python/lesson/lessons/summarizer.md' },

  { id: 'java', name: 'Java / Spring', desc: 'Java, Spring Boot & JVM Patterns', path: 'languages/java/lesson/tutorial.md' },
  { id: 'go', name: 'Go', desc: 'From the first line to goroutines and web servers, with the real Go compiler on the page (Ch 1–12)', path: 'languages/go/lesson/tutorial.md' },
  { id: 'rust', name: 'Rust', desc: 'From the first line to ownership, threads and a server, with the real Rust compiler on the page (Ch 1–12)', path: 'languages/rust/lesson/tutorial.md' },
  { id: 'php', name: 'PHP / Laravel', desc: 'From the first line to web APIs, login and Laravel, in real PHP on the page (Ch 1–15)', path: 'languages/php/lesson/tutorial.md' },
  { id: 'php-shop', name: 'PHP: Shop in 10 Days', desc: 'Build a real online shop on your own PC, one day at a time', path: 'languages/php/lesson/shop.md', unit: 'Day' },
  { id: 'ruby', name: 'Ruby', desc: 'From the first line to web apps with Sinatra and the way to Rails, with the real Ruby on the page (Ch 1–12)', path: 'languages/ruby/lesson/tutorial.md' },
  { id: 'csharp', name: 'C#', desc: 'From the first line to web servers and Entity Framework, with the real C# compiler on the page (Ch 1–12)', path: 'languages/csharp/lesson/tutorial.md' },
  { id: 'kotlin', name: 'Kotlin', desc: 'From the first line to coroutines, the logic of an Android app and a server, with the real Kotlin compiler on the page (Ch 1–12)', path: 'languages/kotlin/lesson/tutorial.md' },
  { id: 'swift', name: 'Swift', desc: 'From the first line to async code, the logic of an iPhone app and a server, with the real Swift compiler on the page (Ch 1–12)', path: 'languages/swift/lesson/tutorial.md' }
];
// Cache cleared for ts/react/node — these now fetch from updated .md files
// Only html/css/jscore cached as they are large and unchanged
export const TUTORIAL_CACHE = {
};
