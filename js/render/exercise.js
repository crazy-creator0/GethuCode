import { isCodeType } from '../data/codeTypes.js';

// W3Schools-style exercise cards: one short question per card, click to open the challenge.
function escHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

/** HTML and CSS chapter names, used as group headings on the track page. */
export const HTML_CHAPTERS = {
  1: 'What Is HTML?', 2: 'Text', 3: 'Links, Images & Media', 4: 'Tables', 5: 'Semantic Layout', 6: 'Forms', 7: 'Accessibility', 8: 'SEO & Metadata',
  9: 'Performance', 10: 'Browsers & Debugging', 11: 'Modern HTML', 12: 'Projects'
};

export const CSS_CHAPTERS = {
  1: 'CSS Fundamentals', 2: 'Cascade & Specificity', 3: 'Selectors & Pseudo-classes', 4: 'Colours, Typography & Units', 5: 'Box Model & Normal Flow',
  6: 'Flexbox', 7: 'CSS Grid', 8: 'Positioning & Stacking', 9: 'Responsive Design', 10: 'Backgrounds, Borders & Media',
  11: 'Custom Properties & Design Tokens', 12: 'Animations & Transitions', 13: 'Modern CSS Features', 14: 'CSS Accessibility', 15: 'CSS Architecture',
  16: 'Rendering & Performance', 17: 'Debugging & Compatibility', 18: 'Testing & Validation', 19: 'Independent Projects', 20: 'Final Capstone & Assessment'
};

export const JS_CHAPTERS = {
  1: 'Hello, JavaScript', 2: 'Values & Types', 3: 'Operators & Decisions', 4: 'Loops', 5: 'Functions',
  6: 'Arrays', 7: 'Objects, Maps & Sets', 8: 'Strings, Numbers & Dates', 9: 'The DOM', 10: 'Events & Forms',
  11: 'Asynchronous JS', 12: 'Fetch & APIs', 13: 'Errors & Debugging', 14: 'Browser APIs & Storage',
  15: 'Modules & Classes', 16: 'DSA for Frontend', 17: 'Patterns & Clean Code', 18: 'Performance & Memory',
  19: 'Testing JavaScript', 20: 'Projects & Final Assessment'
};

export const TS_CHAPTERS = {
  1: 'Why TypeScript?', 2: 'Basic Types', 3: 'Objects: Types & Interfaces', 4: 'Typed Functions',
  5: 'Unions & Narrowing', 6: 'Generics', 7: 'Utility Types', 8: 'TypeScript & the DOM',
  9: 'Async Code & API Data', 10: 'Classes, Modules & Enums', 11: 'Advanced Types',
  12: 'Tooling, Config & Migration', 13: 'Judging & Debugging Types', 14: 'Projects & Final Assessment'
};

export const REACT_CHAPTERS = {
  1: 'Why React?', 2: 'JSX', 3: 'Components & Props', 4: 'Lists & Conditions', 5: 'State With useState',
  6: 'Events & Forms', 7: 'Thinking in React', 8: 'Effects', 9: 'Fetching Data', 10: 'Refs',
  11: 'useReducer', 12: 'Context', 13: 'Custom Hooks', 14: 'Performance', 15: 'Routing',
  16: 'React + TypeScript', 17: 'Debugging, Testing & AI Code', 18: 'Projects & Final Check'
};

export const AI_CHAPTERS = {
  1: 'Your Fast New Helper', 2: 'Ask Clearly', 3: 'Read Before You Run', 4: 'The Mistakes It Makes Most', 5: 'Prove It With Tests',
  6: 'Keep the Shop Safe', 7: 'Find Bugs and Change Code', 8: 'Check the Numbers', 9: 'Final Check'
};

export const NODE_CHAPTERS = {
  1: 'JavaScript Without a Browser', 2: 'Wait Without Standing Still', 3: 'Files and Streams', 4: 'Your First Server',
  5: 'Express: Routes and Middleware', 6: 'Errors and Checked Input', 7: 'Data Behind the API', 8: 'Login and Safety',
  9: 'Events and Live Updates', 10: 'Tests', 11: 'Ready for the World', 12: 'Projects and Final Check'
};

export const RUST_CHAPTERS = {
  1: 'First Steps', 2: 'Decide, Repeat, Collect', 3: 'Ownership', 4: 'Types That Tell the Truth',
  5: 'Data Structures and Algorithms', 6: 'Errors and Tests', 7: 'Text, Files, Data',
  8: 'Boxes, Closures, Iterators', 9: 'Many Things at Once', 10: 'Finding Bugs',
  11: 'A Server', 12: 'Build It Alone'
};

export const SWIFT_CHAPTERS = {
  1: 'First Steps', 2: 'Decide, Repeat, Collect', 3: 'Functions and Optionals',
  4: 'Types That Hold Together', 5: 'Data Structures and Algorithms', 6: 'Errors and Tests',
  7: 'Text, Files, JSON', 8: 'Many Things at Once', 9: 'Finding Bugs',
  10: 'The State of an App', 11: 'A Server', 12: 'Build It Alone'
};

export const KOTLIN_CHAPTERS = {
  1: 'First Steps', 2: 'Decide, Repeat, Collect', 3: 'Functions and Null',
  4: 'Classes That Hold Together', 5: 'Data Structures and Algorithms', 6: 'Errors and Tests',
  7: 'Text, Files, JSON', 8: 'Coroutines', 9: 'Finding Bugs',
  10: 'Flow and the State of an App', 11: 'A Server', 12: 'Build It Alone'
};

export const RUBY_CHAPTERS = {
  1: 'First Steps', 2: 'Decide, Repeat, Collect', 3: 'When Nothing Is There',
  4: 'Objects', 5: 'Thinking in Algorithms', 6: 'Blocks',
  7: 'The World Outside', 8: 'Ruby Behind the Curtain', 9: 'Tests and Finding Bugs',
  10: 'Web Apps', 11: 'Database and Login', 12: 'Build It Alone'
};

export const CSHARP_CHAPTERS = {
  1: 'First Steps', 2: 'Decide, Repeat, Collect', 3: 'Methods, Null and Exceptions', 4: 'Classes, Records, Interfaces',
  5: 'Think Like a Programmer (DSA)', 6: 'LINQ', 7: 'Files, JSON and Dates', 8: 'Many Things at Once: async',
  9: 'Tests and Finding Bugs', 10: 'Web APIs', 11: 'Database and Login', 12: 'Build It Alone'
};
export const GO_CHAPTERS = {
  1: 'First Steps', 2: 'Decide, Repeat, Collect', 3: 'Functions and Errors', 4: 'Structs, Methods, Interfaces', 5: 'Data Structures and Algorithms',
  6: 'Packages, Tests and Tools', 7: 'Files, Text and JSON', 8: 'Goroutines and Channels', 9: 'Finding Bugs in Go', 10: 'Web Servers', 11: 'Database, Login, Shutdown', 12: 'Build It Alone'
};
export const PHP_CHAPTERS = {
  1: 'First Steps', 2: 'Decisions and Loops', 3: 'Arrays', 4: 'Functions', 5: 'DSA: Think Like a Problem Solver', 6: 'Classes and Objects',
  7: 'Types You Can Trust', 8: 'When Things Go Wrong', 9: 'Files, JSON and Dates', 10: 'Databases with PDO', 11: 'Composer, Namespaces and Tests',
  12: 'The Web: Requests and Answers', 13: 'Login and Safety', 14: 'Laravel and Production', 15: 'Projects and Final Check'
};

export const PRO_CHAPTERS = {
  1: 'Where Should State Live?', 2: 'One Store for the App', 3: 'Data From the Server', 4: 'Flows Without Impossible States',
  5: 'From Your Files to the Browser', 6: 'Keep the Project Healthy', 7: 'Tests That Find Real Bugs', 8: 'Measure Before You Repair',
  9: 'Make It Fast', 10: 'Ready for Real People', 11: 'Project: The Order Desk', 12: 'Final Check'
};

export const SOLO_CHAPTERS = {
  1: 'Think Before You Type', 2: 'Read Like a Computer', 3: 'The Bug Hunt', 4: 'Read Every Error', 5: 'Look Inside', 6: 'The Bug Families',
  7: 'Only a Complaint', 8: 'Tests That Catch', 9: 'From an Empty File', 10: 'Stuck, and Still Moving', 11: 'The Solo Exam'
};

export const NEXT_CHAPTERS = { 1: 'Where Is the Page Made?', 2: 'Folders Are Addresses', 3: 'Server Parts and Client Parts', 4: 'Keep It or Load It Again', 5: 'Change Data Safely', 6: 'Slow Parts and the Right Tool' };
export const MCSS_CHAPTERS = { 1: 'Colours With a Job', 2: 'Ask the Box, Not the Screen', 3: 'Parents That Notice', 4: 'Peace Between Rules', 5: 'Start and End', 6: 'Tailwind', 7: 'Choose Your Way' };
export const PWA_CHAPTERS = { 1: 'An App Without a Store', 2: 'The Helper in the Middle', 3: 'Fresh or Fast?', 4: 'Keep Data on the Phone', 5: 'News From the Server', 6: 'Knock Before You Enter' };

export const SQL_CHAPTERS = {
  1: 'Your First Questions', 2: 'Filter and Sort', 3: 'Change Data Safely', 4: 'Joins', 5: 'Count and Group', 6: 'Big Questions in Small Steps',
  7: 'Window Functions', 8: 'Design Good Tables', 9: 'Indexes and Speed', 10: 'Transactions', 11: 'SQL in Your Program', 12: 'Projects and Final Check'
};

export const JAVA_CHAPTERS = {
  1: 'First Light', 2: 'Control Flow', 3: 'Collections', 4: 'Streams & Lambdas', '4B': 'Recursion & Backtracking', '4C': 'Sorting, Searching & Graphs', 5: 'Methods: Advanced', 6: 'Classes & Objects',
  7: 'Type System', 8: 'Errors & Logging', 9: 'Files & CLI', 10: 'SQL & Databases', 11: 'Testing', 12: 'Web APIs with Spring Boot',
  13: 'Concurrency', '13B': 'WebSockets & Real-Time', 14: 'Security', 15: 'Production & DevOps', 16: 'Fullstack Bridge', 17: 'Caching & Jobs', 18: 'API Design', 19: 'Monitoring', 20: 'Environments & Tooling'
};

/** Chapter title for an exercise group, by track. */
export function chapterTitle(trackId, n) {
  if (trackId === 'html') return HTML_CHAPTERS[n] || '';
  if (trackId === 'css') return CSS_CHAPTERS[n] || '';
  if (trackId === 'jscore') return JS_CHAPTERS[n] || '';
  if (trackId === 'ts') return TS_CHAPTERS[n] || '';
  if (trackId === 'react') return REACT_CHAPTERS[n] || '';
  if (trackId === 'ai-work') return AI_CHAPTERS[n] || '';
  if (trackId === 'solo') return SOLO_CHAPTERS[n] || '';
  if (trackId === 'sql') return SQL_CHAPTERS[n] || '';
  if (trackId === 'frontend-pro') return PRO_CHAPTERS[n] || '';
  if (trackId === 'meta-frameworks') return NEXT_CHAPTERS[n] || '';
  if (trackId === 'modern-css') return MCSS_CHAPTERS[n] || '';
  if (trackId === 'pwa-apis') return PWA_CHAPTERS[n] || '';
  if (trackId === 'node') return NODE_CHAPTERS[n] || '';
  if (trackId === 'php') return PHP_CHAPTERS[n] || '';
  if (trackId === 'go') return GO_CHAPTERS[n] || '';
  if (trackId === 'ruby') return RUBY_CHAPTERS[n] || '';
  if (trackId === 'kotlin') return KOTLIN_CHAPTERS[n] || '';
  if (trackId === 'swift') return SWIFT_CHAPTERS[n] || '';
  if (trackId === 'rust') return RUST_CHAPTERS[n] || '';
  if (trackId === 'csharp') return CSHARP_CHAPTERS[n] || '';
  if (trackId === 'java') return JAVA_CHAPTERS[n] || '';
  return PY_CHAPTERS[n] || '';
}

export const PY_CHAPTERS = {
  1: 'First Light', 2: 'Control Flow', 3: 'Collections', 4: 'Comprehensions & Generators',
  '4B': 'Recursion', '4C': 'Sorting & Search',
  5: 'Functions: Advanced', 6: 'Classes & Objects', 7: 'Type System', 8: 'Errors & Logging',
  9: 'Files & CLI', 10: 'SQL & Databases', 11: 'Testing', 12: 'Web APIs', 13: 'Async',
  14: 'Security', 15: 'Production & DevOps', 16: 'Fullstack Bridge',
  25: 'NumPy Basics', 26: 'NumPy Advanced', 27: 'Pandas Basics', 28: 'Pandas Advanced',
  29: 'Charts', 30: 'Machine Learning'
};

/** Chapter of a Python / HTML / CSS / JS exercise id: 3 for python-c3-list / python-kc-c3, '4B' for python-c4b-power, else null. */
export function chapterOf(c) {
  const m = /^(?:python|html|css|js|ts|react|java|php|go|csharp|ruby|kotlin|swift|rust|ai|solo|sql|node|pro|next|mcss|pwa)-(?:kc-)?c(\d+)([bc])?(?:-|$)/.exec(c && c.id || '');
  if (!m) return null;
  return m[2] ? m[1] + m[2].toUpperCase() : Number(m[1]);
}

/** The question in one short line: the prompt's first sentence, without markdown. */
export function questionLine(c) {
  let t = String(c.prompt || c.question || '').split('```')[0];
  t = t.replace(/`/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  // Cut after the first sentence, but never inside a quoted string.
  const re = /[.?!](\s|$)/g;
  let m;
  while ((m = re.exec(t))) {
    const before = t.slice(0, m.index + 1);
    if (m.index > 20 && (before.split('"').length - 1) % 2 === 0) { t = before; break; }
  }
  if (t.length > 150) t = t.slice(0, 147).replace(/\s+\S*$/, '') + '…';
  return t;
}

/** Inner HTML of an exercise card. */
export function exerciseCardHtml(c, label, passed) {
  const isQuiz = c.type && !isCodeType(c.type);
  return '<span class="ex-top"><span class="ex-label">' + escHtml(label) + (isQuiz ? ' · Quiz' : '') + '</span>' +
      '<span class="ex-diff">' + escHtml(c.difficulty || '') + '</span></span>' +
    '<span class="ex-title">' + escHtml(c.title) + '</span>' +
    '<span class="ex-q">' + escHtml(questionLine(c)) + '</span>' +
    '<span class="ex-go' + (passed ? ' ex-done' : '') + '">' + (passed ? '✓ Solved · try again' : 'Try it yourself →') + '</span>';
}
