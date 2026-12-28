/** Roadmap data: goals, their stages, and progress helpers (no DOM, so tests can import it). */
import javaMeta from '../../languages/java/meta.json';
import { GOAL_KEY } from '../engine/backup.js';
import { STATE } from '../engine/app-context.js';
import { trackChallenges, progressOf } from '../engine/core.js';
import { labCounts } from '../engine/labs.js';
import { chapterOf } from './placement.js';

/** The last stage of every goal. Its coding tasks exist in Python, JavaScript and Java: one version counts. */
const AI_STAGE = {
  title: 'Work 2x with AI', hours: 15,
  why: 'Use AI as a fast helper while you stay the one who understands, checks and decides.',
  skills: ['clear questions', 'reading AI code', 'finding its bugs', 'writing tests', 'safety', 'checking numbers'],
  items: [{ name: 'Work 2x with AI, Chapters 1–9', lesson: 'ai-work', track: 'ai-work' }]
};

/** Before the AI stage: debugging and building without help. Coding tasks in Python, JavaScript, Java and PHP, one version counts. */
const SOLO_STAGE = {
  title: 'Code without help', hours: 35,
  why: 'Find bugs in real programs and build your own from an empty file, with no AI and no solution to copy.',
  skills: ['tracing', 'error messages', 'debugger', 'bug families', 'tests that catch', 'from an empty file'],
  items: [{ name: 'Code Without Help, Chapters 1–11', lesson: 'solo', track: 'solo' }]
};


// item: { name, lesson, chapterIdx?, track?, chapters?, days? }  chapters filter exercises with chapterOf().
// `days`: a project without exercises in the app. It counts the days that the learner marked as done.
// chapterIdx is the 0-based "## " heading of the lesson file (a test checks it matches `chapterMatch`).
export const GOALS = [
  {
    id: 'python', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'Python', langIcon: '🐍',
    build: 'APIs, servers and databases in Python, Node.js, Java, PHP, Go, C#, Ruby, Kotlin, Swift or Rust',
    stages: [
      { title: 'Programming basics', hours: 40, why: 'Think in steps: values, decisions, loops, functions and collections.',
        skills: ['variables', 'if / loops', 'functions', 'lists & dicts', 'comprehensions'],
        items: [{ name: 'Python Foundations, Chapters 1–4', lesson: 'python-foundation', track: 'python-foundation', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 30, dsa: true, why: 'Recursion, sorting, searching and the patterns every interview and real system uses.',
        skills: ['recursion', 'Big-O', 'binary search', 'two pointers', 'sliding window', 'heaps', 'trees & graphs', 'DP'],
        items: [
          { name: 'Recursion (Chapter 4B)', lesson: 'python-foundation', chapterIdx: 4, chapterMatch: '4B', track: 'python-foundation', chapters: ['4B'] },
          { name: 'Algorithms & patterns (Chapter 4C)', lesson: 'python-foundation', chapterIdx: 5, chapterMatch: '4C', track: 'python-foundation', chapters: ['4C'] }
        ] },
      { title: 'Core Python', hours: 45, why: 'Write real programs: OOP, types, errors, files, testing and your first API.',
        skills: ['OOP', 'type hints', 'errors', 'files & CSV', 'pytest', 'SQL basics'],
        items: [{ name: 'Python Core (Chapters 5–12)', lesson: 'python-core', track: 'python-core' }] },
      { title: 'Web & APIs', hours: 50, why: 'Build and secure backends: async, FastAPI, auth, deployment.',
        skills: ['async', 'FastAPI', 'auth & security', 'Docker', 'Django'],
        items: [{ name: 'Python Web & APIs (Chapters 13–24)', lesson: 'python-web', track: 'python-web' }] },
      { title: 'Projects and capstone', hours: 40,
        why: 'Build something real from a blank page, with no step-by-step help. A checker on your PC tests every day.',
        skills: ['planning', 'transactions', 'payments', 'debugging', 'shipping'],
        items: [{ name: 'Build a shop in 10 days, on your own PC', lesson: 'python-shop', days: 10 }] },
      SOLO_STAGE,
      AI_STAGE
    ]
  },
  {
    id: 'backend-node', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'Node.js', langIcon: '🟢',
    build: 'APIs, servers and databases in Python, Node.js, Java, PHP, Go, C#, Ruby, Kotlin, Swift or Rust',
    stages: [
      { title: 'Programming basics: JavaScript', hours: 55, why: 'Node.js is JavaScript on the server, so the language comes first.',
        skills: ['variables', 'functions', 'arrays & objects', 'async / await'],
        items: [{ name: 'JavaScript, Chapters 1–15', lesson: 'jscore', track: 'jscore', chapters: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'] }] },
      { title: 'DSA: think like a problem solver', hours: 20, dsa: true, why: 'Pick the right data structure and see why code is slow.',
        skills: ['Big-O', 'Set & Map', 'stacks & queues', 'searching & sorting'],
        items: [
          { name: 'DSA in JavaScript (JS Chapter 16)', lesson: 'jscore', chapterIdx: 15, chapterMatch: '16', track: 'jscore', chapters: ['16'] },
          { name: 'Optional: algorithm patterns in Python (4C)', lesson: 'python-foundation', chapterIdx: 5, chapterMatch: '4C', track: 'python-foundation', chapters: ['4C'], optional: true }
        ] },
      { title: 'Node.js servers and APIs', hours: 35, why: 'Express routes, middleware, auth, real-time and the bugs that hit real servers.',
        skills: ['Express', 'middleware', 'login & roles', 'race conditions', 'live updates', 'tests'],
        items: [{ name: 'Node.js, Chapters 1–12', lesson: 'node', track: 'node' }] },
      { title: 'Databases: SQL', hours: 30, why: 'Every backend stores data. Learn queries, joins, indexes and transactions.',
        skills: ['SELECT & JOIN', 'GROUP BY', 'window functions', 'table design', 'indexes', 'transactions'],
        items: [{ name: 'SQL & Databases', lesson: 'sql', track: 'sql' }] },
      { title: 'Projects and capstone', hours: 40, why: 'Build a whole shop without seeing the code first. A checker tells you which promises it keeps.',
        skills: ['planning', 'debugging', 'testing', 'shipping'],
        items: [{ name: 'Build a shop in 10 days, on your own PC', lesson: 'node-shop', days: 10 }] },
      SOLO_STAGE,
      AI_STAGE
    ]
  },
  {
    id: 'backend-java', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'Java', langIcon: '☕',
    build: 'APIs, servers and databases in Python, Node.js, Java, PHP, Go, C#, Ruby, Kotlin, Swift or Rust',
    note: `Practise with ${javaMeta.codingExercises} Java coding tasks and ${javaMeta.knowledgeChecks} knowledge checks. Build the shop, the reservation service and the other projects on your computer with JDK 21.`,
    stages: [
      { title: 'Programming basics: Java', hours: 45, why: 'Types, decisions, loops, collections and streams in Java.',
        skills: ['types', 'if / loops', 'ArrayList & Map', 'streams'],
        items: [{ name: 'Java, Chapters 1–4', lesson: 'java', track: 'java', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 30, dsa: true, why: 'Trace recursive calls and compare search strategies.',
        skills: ['recursion', 'backtracking', 'sorting', 'graphs'], items: [{ name: 'Java, Chapters 4B–4C', lesson: 'java', chapterIdx: 4, chapterMatch: '4B', track: 'java', chapters: ['4B', '4C'] }] },
      { title: 'Core Java', hours: 50, why: 'Methods, OOP, generics, errors, files, databases, testing and what the JVM does with your program.',
        skills: ['OOP', 'generics', 'exceptions', 'JDBC & JPA', 'JUnit', 'JVM'],
        items: [{ name: 'Java, Chapters 5–11B', lesson: 'java', assessments: false, chapterIdx: 6, chapterMatch: '5', track: 'java', chapters: ['5', '6', '7', '8', '9', '9B', '9C', '10', '10B', '11', '11B'] }] },
      { title: 'Web with Spring Boot', hours: 55, why: 'APIs, concurrency, security, deployment and running services at scale.',
        skills: ['Spring Boot', 'thread safety', 'security', 'Docker', 'caching'],
        items: [{ name: 'Java, Chapters 12–20B', lesson: 'java', assessments: false, chapterIdx: 17, chapterMatch: '12', track: 'java', chapters: ['12', '12B', '13', '13B', '13C', '14', '15', '16', '17', '18', '19', '20', '20B'] }] },
      { title: 'Projects and capstone', hours: 85, why: 'Pass three independent projects, then build three bigger ones on your own computer.',
        skills: ['planning', 'debugging', 'messaging', 'shipping'], items: ['11', '18', '20'].map((chapter, i) => ({ name: 'Java project, Chapter ' + chapter, lesson: 'java', track: 'java', chapterIdx: [15, 26, 28][i], chapterMatch: chapter, chapters: [chapter], assessments: true }))
          .concat({ name: 'Java, Chapters 21–24', lesson: 'java', track: 'java', chapterIdx: 30, chapterMatch: '21', chapters: ['21', '22', '23', '24'] }) },
      SOLO_STAGE,
      AI_STAGE
    ]
  },
  {
    id: 'backend-php', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'PHP', langIcon: '🐘',
    build: 'APIs, servers and databases in Python, Node.js, Java, PHP, Go, C#, Ruby, Kotlin, Swift or Rust',
    stages: [
      { title: 'Programming basics: PHP', hours: 40, why: 'Decisions, loops, arrays and functions, with real PHP that runs on the page.',
        skills: ['if / match / loops', 'arrays', 'closures', 'generators'],
        items: [{ name: 'PHP, Chapters 1–4', lesson: 'php', track: 'php', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 25, dsa: true, why: 'Pick the right data structure and see why code is slow.',
        skills: ['Big-O', 'hash maps', 'stack, queue, heap', 'graphs', 'dynamic programming'],
        items: [{ name: 'DSA in PHP (Chapter 5)', lesson: 'php', chapterIdx: 4, chapterMatch: '5', track: 'php', chapters: ['5'] }] },
      { title: 'Core PHP', hours: 50, why: 'Classes, strict types, errors, files, databases with PDO and tests.',
        skills: ['OOP & enums', 'strict types', 'PDO', 'Composer', 'PHPUnit'],
        items: [{ name: 'PHP, Chapters 6–11', lesson: 'php', chapterIdx: 5, chapterMatch: '6', track: 'php', chapters: ['6', '7', '8', '9', '10', '11'] }] },
      { title: 'Web, security and Laravel', hours: 45, why: 'Forms, a router, JSON APIs, login, tokens, the ideas inside of Laravel, and three projects.',
        skills: ['HTTP & APIs', 'login & CSRF', 'Laravel', 'queues & caching', 'Docker'],
        items: [{ name: 'PHP, Chapters 12–15', lesson: 'php', chapterIdx: 11, chapterMatch: '12', track: 'php', chapters: ['12', '13', '14', '15'] }] },
      { title: 'Projects and capstone', hours: 40, why: 'Build a whole shop without seeing the code first. A checker tells you which promises it keeps.',
        skills: ['planning', 'debugging', 'testing', 'shipping'],
        items: [{ name: 'Build a shop in 10 days, on your own PC', lesson: 'php-shop', days: 10 }] },
      SOLO_STAGE,
      AI_STAGE
    ]
  },
  {
    id: 'backend-go', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'Go', langIcon: '🐹',
    build: 'APIs, servers and databases in Python, Node.js, Java, PHP, Go, C#, Ruby, Kotlin, Swift or Rust',
    stages: [
      { title: 'Programming basics: Go', hours: 40, why: 'Types, loops, slices, maps, errors as values, structs and interfaces, with the real Go compiler on the page.',
        skills: ['types', 'slices & maps', 'errors', 'interfaces', 'generics'],
        items: [{ name: 'Go, Chapters 1–4', lesson: 'go', track: 'go', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 25, dsa: true, why: 'Pick the right data structure and see why code is slow.',
        skills: ['Big-O', 'maps', 'binary search', 'graphs', 'heap', 'dynamic programming'],
        items: [{ name: 'DSA in Go (Chapter 5)', lesson: 'go', chapterIdx: 4, chapterMatch: '5', track: 'go', chapters: ['5'] }] },
      { title: 'Core Go', hours: 40, why: 'Tests that find something, files and JSON, goroutines without leaks, and finding bugs with a plan.',
        skills: ['tests', 'io.Reader', 'goroutines & channels', 'context', 'debugging'],
        items: [{ name: 'Go, Chapters 6–9', lesson: 'go', chapterIdx: 5, chapterMatch: '6', track: 'go', chapters: ['6', '7', '8', '9'] }] },
      { title: 'Web servers and databases', hours: 60, why: 'Routes, JSON APIs, middleware, login and a clean shutdown with the standard library, and SQL for the data.',
        skills: ['net/http', 'JSON APIs', 'login & sessions', 'SELECT & JOIN', 'indexes', 'transactions'],
        items: [
          { name: 'Go, Chapters 10–11', lesson: 'go', chapterIdx: 9, chapterMatch: '10', track: 'go', chapters: ['10', '11'] },
          { name: 'SQL & Databases', lesson: 'sql', track: 'sql' }
        ] },
      { title: 'Projects and capstone', hours: 25, why: 'A log report, a job queue and an order service. No hints, only checks.',
        skills: ['planning', 'debugging', 'testing'],
        items: [{ name: 'Go, Chapter 12: Build It Alone', lesson: 'go', chapterIdx: 11, chapterMatch: '12', track: 'go', chapters: ['12'] }] },
      SOLO_STAGE,
      AI_STAGE
    ]
  },
  {
    id: 'backend-csharp', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'C#', langIcon: '🔷',
    build: 'APIs, servers and databases in Python, Node.js, Java, PHP, Go, C#, Ruby, Kotlin, Swift or Rust',
    stages: [
      { title: 'Programming basics: C#', hours: 40, why: 'Types, loops, lists, null, exceptions, records and interfaces, with the real C# compiler on the page.',
        skills: ['types', 'lists & dictionaries', 'null safety', 'records', 'interfaces'],
        items: [{ name: 'C#, Chapters 1–4', lesson: 'csharp', track: 'csharp', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 25, dsa: true, why: 'Pick the right data structure and see why code is slow.',
        skills: ['Big-O', 'dictionaries & sets', 'binary search', 'graphs', 'sorting', 'dynamic programming'],
        items: [{ name: 'DSA in C# (Chapter 5)', lesson: 'csharp', chapterIdx: 4, chapterMatch: '5', track: 'csharp', chapters: ['5'] }] },
      { title: 'Core C#', hours: 40, why: 'LINQ, files and JSON, async without lost tasks, tests that find something, and finding bugs with a plan.',
        skills: ['LINQ', 'JSON & files', 'async / await', 'xUnit', 'debugging'],
        items: [{ name: 'C#, Chapters 6–9', lesson: 'csharp', chapterIdx: 5, chapterMatch: '6', track: 'csharp', chapters: ['6', '7', '8', '9'] }] },
      { title: 'Web servers and databases', hours: 60, why: 'Web APIs with ASP.NET Core, Entity Framework, middleware and login, and SQL for the data.',
        skills: ['ASP.NET Core', 'Entity Framework', 'login & sessions', 'SELECT & JOIN', 'indexes', 'transactions'],
        items: [
          { name: 'C#, Chapters 10–11', lesson: 'csharp', chapterIdx: 9, chapterMatch: '10', track: 'csharp', chapters: ['10', '11'] },
          { name: 'SQL & Databases', lesson: 'sql', track: 'sql' }
        ] },
      { title: 'Projects and capstone', hours: 25, why: 'A month report, a ticket window and a lost property API. No hints, only checks.',
        skills: ['planning', 'debugging', 'testing'],
        items: [{ name: 'C#, Chapter 12: Build It Alone', lesson: 'csharp', chapterIdx: 11, chapterMatch: '12', track: 'csharp', chapters: ['12'] }] },
      SOLO_STAGE,
      AI_STAGE
    ]
  },
  {
    id: 'backend-ruby', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'Ruby', langIcon: '💎',
    build: 'APIs, servers and databases in Python, Node.js, Java, PHP, Go, C#, Ruby, Kotlin, Swift or Rust',
    stages: [
      { title: 'Programming basics: Ruby', hours: 40, why: 'Values, loops, lists, hashes, nil, errors and classes, with the real Ruby on the page.',
        skills: ['blocks', 'lists & hashes', 'nil', 'exceptions', 'classes & modules'],
        items: [{ name: 'Ruby, Chapters 1–4', lesson: 'ruby', track: 'ruby', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 25, dsa: true, why: 'Pick the right data structure and see why code is slow.',
        skills: ['Big-O', 'hashes & sets', 'binary search', 'graphs', 'greedy', 'dynamic programming'],
        items: [{ name: 'DSA in Ruby (Chapter 5)', lesson: 'ruby', chapterIdx: 4, chapterMatch: '5', track: 'ruby', chapters: ['5'] }] },
      { title: 'Core Ruby', hours: 40, why: 'Blocks and Enumerable, files and JSON, how Ruby finds a method, tests that find something, and finding bugs with a plan.',
        skills: ['Enumerable', 'regular expressions', 'metaprogramming', 'Minitest', 'debugging'],
        items: [{ name: 'Ruby, Chapters 6–9', lesson: 'ruby', chapterIdx: 5, chapterMatch: '6', track: 'ruby', chapters: ['6', '7', '8', '9'] }] },
      { title: 'Web servers and databases', hours: 60, why: 'Web apps with Sinatra and Rack, the step to Rails, databases and login, and SQL for the data.',
        skills: ['Sinatra & Rack', 'on to Rails', 'login & sessions', 'SELECT & JOIN', 'indexes', 'transactions'],
        items: [
          { name: 'Ruby, Chapters 10–11', lesson: 'ruby', chapterIdx: 9, chapterMatch: '10', track: 'ruby', chapters: ['10', '11'] },
          { name: 'SQL & Databases', lesson: 'sql', track: 'sql' }
        ] },
      { title: 'Projects and capstone', hours: 25, why: 'A year report, a booking book and a task board API. No hints, only checks.',
        skills: ['planning', 'debugging', 'testing'],
        items: [{ name: 'Ruby, Chapter 12: Build It Alone', lesson: 'ruby', chapterIdx: 11, chapterMatch: '12', track: 'ruby', chapters: ['12'] }] },
      SOLO_STAGE,
      AI_STAGE
    ]
  },
  {
    id: 'backend-kotlin', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'Kotlin', langIcon: '🟣',
    build: 'APIs, servers and databases in Python, Node.js, Java, PHP, Go, C#, Ruby, Kotlin, Swift or Rust',
    stages: [
      { title: 'Programming basics: Kotlin', hours: 40, why: 'Values, loops, lists, maps, null, functions and classes, with the real Kotlin compiler on the page.',
        skills: ['val & var', 'lists & maps', 'null safety', 'data classes', 'sealed types'],
        items: [{ name: 'Kotlin, Chapters 1–4', lesson: 'kotlin', track: 'kotlin', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 25, dsa: true, why: 'Pick the right data structure and see why code is slow.',
        skills: ['Big-O', 'hash maps', 'sliding window', 'binary search', 'graphs', 'dynamic programming'],
        items: [{ name: 'DSA in Kotlin (Chapter 5)', lesson: 'kotlin', chapterIdx: 4, chapterMatch: '5', track: 'kotlin', chapters: ['5'] }] },
      { title: 'Core Kotlin', hours: 40, why: 'Errors and tests, files and JSON, coroutines, and finding bugs with a plan.',
        skills: ['exceptions', 'kotlin.test', 'regular expressions', 'coroutines', 'debugging'],
        items: [{ name: 'Kotlin, Chapters 6–9', lesson: 'kotlin', chapterIdx: 5, chapterMatch: '6', track: 'kotlin', chapters: ['6', '7', '8', '9'] }] },
      { title: 'Apps, servers and databases', hours: 60, why: 'The state of an Android screen, a server with routes and login, Ktor and Spring on your PC, and SQL for the data.',
        skills: ['Flow & StateFlow', 'ViewModel', 'routes & status codes', 'login & sessions', 'SELECT & JOIN', 'transactions'],
        items: [
          { name: 'Kotlin, Chapters 10–11', lesson: 'kotlin', chapterIdx: 9, chapterMatch: '10', track: 'kotlin', chapters: ['10', '11'] },
          { name: 'SQL & Databases', lesson: 'sql', track: 'sql' }
        ] },
      { title: 'Projects and capstone', hours: 25, why: 'A report, a workshop with a queue and a ticket office. No hints, only checks.',
        skills: ['planning', 'debugging', 'testing'],
        items: [{ name: 'Kotlin, Chapter 12: Build It Alone', lesson: 'kotlin', chapterIdx: 11, chapterMatch: '12', track: 'kotlin', chapters: ['12'] }] },
      SOLO_STAGE,
      AI_STAGE
    ]
  },
  {
    id: 'backend-swift', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'Swift', langIcon: '🟠',
    build: 'APIs, servers and databases in Python, Node.js, Java, PHP, Go, C#, Ruby, Kotlin, Swift or Rust',
    stages: [
      { title: 'Programming basics: Swift', hours: 40, why: 'Values, loops, arrays, dictionaries, optionals, structs and enums, with the real Swift compiler on the page.',
        skills: ['let & var', 'arrays & dictionaries', 'optionals', 'structs', 'enums with values'],
        items: [{ name: 'Swift, Chapters 1–4', lesson: 'swift', track: 'swift', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 25, dsa: true, why: 'Pick the right data structure and see why code is slow.',
        skills: ['Big-O', 'hash maps', 'sliding window', 'binary search', 'graphs', 'dynamic programming'],
        items: [{ name: 'DSA in Swift (Chapter 5)', lesson: 'swift', chapterIdx: 4, chapterMatch: '5', track: 'swift', chapters: ['5'] }] },
      { title: 'Core Swift', hours: 40, why: 'Errors and tests, files and JSON, async code with actors, and finding bugs with a plan.',
        skills: ['errors', 'Swift Testing', 'regular expressions', 'async/await & actors', 'debugging'],
        items: [{ name: 'Swift, Chapters 6–9', lesson: 'swift', chapterIdx: 5, chapterMatch: '6', track: 'swift', chapters: ['6', '7', '8', '9'] }] },
      { title: 'Apps, servers and databases', hours: 60, why: 'The state of an app screen, a server with routes and limits, SwiftUI and Vapor on your computer, and SQL for the data.',
        skills: ['state of a screen', 'SwiftUI', 'routes & status codes', 'rate limits', 'SELECT & JOIN', 'transactions'],
        items: [
          { name: 'Swift, Chapters 10–11', lesson: 'swift', chapterIdx: 9, chapterMatch: '10', track: 'swift', chapters: ['10', '11'] },
          { name: 'SQL & Databases', lesson: 'sql', track: 'sql' }
        ] },
      { title: 'Projects and capstone', hours: 25, why: 'A report, a print shop with a queue and a ticket office. No hints, only checks.',
        skills: ['planning', 'debugging', 'testing'],
        items: [{ name: 'Swift, Chapter 12: Build It Alone', lesson: 'swift', chapterIdx: 11, chapterMatch: '12', track: 'swift', chapters: ['12'] }] },
      SOLO_STAGE,
      AI_STAGE
    ]
  },
  {
    id: 'backend-rust', icon: '🛠️', name: 'Backend developer', group: 'backend', lang: 'Rust', langIcon: '🦀',
    build: 'APIs, servers and databases in Python, Node.js, Java, PHP, Go, C#, Ruby, Kotlin, Swift or Rust',
    stages: [
      { title: 'Programming basics: Rust', hours: 40, why: 'Values, loops, lists, maps, ownership, structs, enums and traits, with the real Rust compiler on the page.',
        skills: ['let & mut', 'Vec & HashMap', 'ownership', 'enums & match', 'traits'],
        items: [{ name: 'Rust, Chapters 1–4', lesson: 'rust', track: 'rust', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 25, dsa: true, why: 'Pick the right data structure and see why code is slow.',
        skills: ['Big-O', 'hash maps', 'sliding window', 'binary search', 'graphs', 'dynamic programming'],
        items: [{ name: 'DSA in Rust (Chapter 5)', lesson: 'rust', chapterIdx: 4, chapterMatch: '5', track: 'rust', chapters: ['5'] }] },
      { title: 'Core Rust', hours: 40, why: 'Errors and tests, texts and files, closures and smart pointers, threads, and finding bugs with a plan.',
        skills: ['Result & ?', 'cargo test', 'iterators', 'threads & channels', 'debugging'],
        items: [{ name: 'Rust, Chapters 6–10', lesson: 'rust', chapterIdx: 5, chapterMatch: '6', track: 'rust', chapters: ['6', '7', '8', '9', '10'] }] },
      { title: 'Servers and databases', hours: 60, why: 'HTTP by hand, a router and an API with rules, axum on your computer, and SQL for the data.',
        skills: ['HTTP', 'routes & status codes', 'axum', 'rate limits', 'SELECT & JOIN', 'transactions'],
        items: [
          { name: 'Rust, Chapter 11', lesson: 'rust', chapterIdx: 10, chapterMatch: '11', track: 'rust', chapters: ['11'] },
          { name: 'SQL & Databases', lesson: 'sql', track: 'sql' }
        ] },
      { title: 'Projects and capstone', hours: 25, why: 'A report, a calculator and a lending shop. No hints, only checks.',
        skills: ['planning', 'debugging', 'testing'],
        items: [{ name: 'Rust, Chapter 12: Build It Alone', lesson: 'rust', chapterIdx: 11, chapterMatch: '12', track: 'rust', chapters: ['12'] }] },
      SOLO_STAGE,
      AI_STAGE
    ]
  },
  {
    id: 'frontend', icon: '🎨', name: 'Frontend developer',
    build: 'websites, web apps and interactive UIs',
    stages: [
      { title: 'Build pages: HTML and CSS', hours: 50, why: 'Structure and style any page, on phone and desktop.',
        skills: ['semantic HTML', 'forms', 'flexbox & grid', 'responsive design'],
        items: [
          { name: 'HTML', lesson: 'html', track: 'html' },
          { name: 'CSS', lesson: 'css', track: 'css' }
        ] },
      { title: 'Programming basics: JavaScript', hours: 55, why: 'Make pages do things: logic, the DOM, events, fetching data.',
        skills: ['values & loops', 'functions', 'arrays & objects', 'DOM & events', 'async & fetch'],
        items: [{ name: 'JavaScript, Chapters 1–15', lesson: 'jscore', track: 'jscore', chapters: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'] }] },
      { title: 'DSA: think like a problem solver', hours: 20, dsa: true, why: 'Pick the right data structure and see why code is slow.',
        skills: ['Big-O', 'Map & Set', 'stacks & queues', 'binary search', 'recursion'],
        items: [
          { name: 'DSA for frontend (JS Chapter 16)', lesson: 'jscore', chapterIdx: 15, chapterMatch: '16', track: 'jscore', chapters: ['16'] },
          { name: 'Optional: algorithm patterns in Python (4C)', lesson: 'python-foundation', chapterIdx: 5, chapterMatch: '4C', track: 'python-foundation', chapters: ['4C'], optional: true }
        ] },
      { title: 'Your stack: TypeScript and React', hours: 60, why: 'Build safe, component-based apps the way teams do.',
        skills: ['types', 'components', 'state & effects', 'forms', 'routing'],
        items: [
          { name: 'JavaScript, Chapters 17–20', lesson: 'jscore', chapterIdx: 16, chapterMatch: '17', track: 'jscore', chapters: ['17', '18', '19', '20'] },
          { name: 'TypeScript', lesson: 'ts', track: 'ts' },
          { name: 'React', lesson: 'react', track: 'react' }
        ] },
      { title: 'Frontend at work: project and final check', hours: 45, why: 'Decide where data lives, test it, make it fast, and prove you can do it without help.',
        skills: ['state', 'server data', 'build tools', 'tests', 'performance', 'accessibility'],
        items: [
          { name: 'Frontend at Work, Chapters 1–12', lesson: 'frontend-pro', track: 'frontend-pro' },
          { name: 'Optional: Next.js', lesson: 'meta-frameworks', track: 'meta-frameworks', optional: true },
          { name: 'Optional: Modern CSS for Large Sites', lesson: 'modern-css', track: 'modern-css', optional: true },
          { name: 'Optional: Web Apps That Feel Like Apps', lesson: 'pwa-apis', track: 'pwa-apis', optional: true }
        ] },
      SOLO_STAGE,
      AI_STAGE
    ]
  },
  {
    // startKey: the stages changed their order on Dec 27 2026, so an older start check does not count.
    id: 'data', icon: '📊', name: 'Data analyst', startKey: 'data-excel-first',
    build: 'reports, dashboards and answers from data',
    stages: [
      { title: 'Excel and SQL: answers without programming', hours: 65,
        why: 'Begin with a sheet that you can see and touch. Almost every office works in Excel, and company data lives in databases.',
        skills: ['Excel formulas', 'pivot tables', 'charts', 'SELECT & JOIN', 'GROUP BY', 'window functions'],
        items: [{ name: 'Excel and Google Sheets', page: './excel/index.html', tasks: 113, today: 'Read one short lesson and solve its first small tasks. No programming.' },
          { name: 'SQL & Databases', lesson: 'sql', track: 'sql' }] },
      { title: 'Programming basics', hours: 40, why: 'Think in steps: values, decisions, loops, functions and collections.',
        skills: ['variables', 'if / loops', 'functions', 'lists & dicts', 'comprehensions'],
        items: [{ name: 'Python Foundations, Chapters 1–4', lesson: 'python-foundation', track: 'python-foundation', chapters: ['1', '2', '3', '4'] }] },
      { title: 'DSA: think like a problem solver', hours: 20, dsa: true, why: 'Sorting, searching and counting patterns make data work fast and correct.',
        skills: ['Big-O', 'sorting', 'binary search', 'prefix sums', 'sliding window'],
        items: [
          { name: 'Recursion (Chapter 4B)', lesson: 'python-foundation', chapterIdx: 4, chapterMatch: '4B', track: 'python-foundation', chapters: ['4B'] },
          { name: 'Algorithms & patterns (Chapter 4C)', lesson: 'python-foundation', chapterIdx: 5, chapterMatch: '4C', track: 'python-foundation', chapters: ['4C'] }
        ] },
      { title: 'Clean files, pandas, statistics and Power BI', hours: 90,
        why: 'Read files and reject bad input. Then clean and join data, decide with an A/B test, and build a dashboard that people can click.',
        skills: ['CSV', 'exceptions', 'pytest', 'pandas', 'data quality', 'charts', 'statistics', 'Power BI', 'forecasts'],
        items: [
          { name: 'Core Python, Chapters 8–11', lesson: 'python-core', chapterIdx: 3, chapterMatch: '8', track: 'python-core', chapters: ['8', '9', '10', '11'] },
          { name: 'Validate a messy CSV', lesson: 'python-core', lab: '9/9.9' },
          { name: 'Data Science, Chapters 25–31', lesson: 'python-extras', track: 'python-extras', exclude: ['python-c28-mastery', 'python-c28-cap-school'] }] },
      { title: 'Projects and independent report', hours: 30,
        why: 'Pass both coding projects. Build and defend a report on unseen data. Lab marks are self-reported.',
        skills: ['reconciliation', 'reporting', 'recovery', 'limitations'],
        items: [
          { name: 'Independent analytics capstone', lesson: 'python-extras', lab: '28/28.6' },
          { name: 'Delivery Quality Report', lesson: 'python-extras', track: 'python-extras', challenge: 'python-c28-mastery' },
          { name: 'School Results Analyzer', lesson: 'python-extras', track: 'python-extras', challenge: 'python-c28-cap-school' },
          { name: 'Final report and defence', lesson: 'python-extras', lab: '30/30.6' }
        ] },
      SOLO_STAGE,
      AI_STAGE
    ]
  }
];

/** For people who have never heard these job names: what you do all day, an example, and how the road begins. */
export const GOAL_INTRO = {
  backend: { job: 'You build the part of an app that nobody sees.', example: 'Check a login, save an order, take a payment.', start: 'You begin with small programs.' },
  frontend: { job: 'You build the part of an app that people see and tap.', example: 'A menu page, a form, a shopping cart.', start: 'You begin with your own web page.' },
  data: { job: 'You find answers in numbers and show them to people.', example: 'Which product should a shop order more of?', start: 'You begin with Excel, without programming.' }
};

/** The stage to start at from the short check, see js/engine/startCheck.js. undefined: no check yet. */
export const startAt = goal => STATE._startAt?.[goal.startKey || goal.id];
export function setStartAt(goal, stage) { (STATE._startAt ||= {})[goal.startKey || goal.id] = stage; }

export function currentGoal() {
  let id = null;
  try { id = localStorage.getItem(GOAL_KEY); } catch (e) { /* storage off */ }
  if (!id) id = STATE.langPref === 'python' ? 'python' : null;
  return GOALS.find(g => g.id === id) || null;
}

/** The goal cards: one per group (all backend languages share one card). */
export function goalCards() {
  return GOALS.filter((g, i) => !g.group || GOALS.findIndex(x => x.group === g.group) === i);
}

/** Other goals in the same group, e.g. the backend languages. */
export function groupGoals(goal) {
  return goal && goal.group ? GOALS.filter(g => g.group === goal.group) : [];
}

export function setGoal(id) {
  try { localStorage.setItem(GOAL_KEY, id); } catch (e) { /* storage off */ }
}

/** The exercises that belong to one item of a stage. */
export function itemExercises(item) {
  if (!item.track || item.days || item.lab) return [];
  let chs = trackChallenges(item.track);
  if (item.challenge) chs = chs.filter(c => c.id === item.challenge);
  if (item.exclude) chs = chs.filter(c => !item.exclude.includes(c.id));
  if (item.assessments !== undefined) chs = chs.filter(c => !!c.assessment === item.assessments);
  if (item.chapters) chs = chs.filter(c => item.chapters.indexOf(String(chapterOf(c, item.lesson || item.track))) !== -1);
  return chs;
}

/** Finished challenges of the Excel page. It keeps its own progress in this browser (SAVE_KEY in public/excel/app.js). */
function excelDone() {
  try {
    const { completed } = JSON.parse(localStorage.getItem('gethucode_excel_v1')) || {};
    return Object.keys(completed || {}).filter(id => !id.startsWith('lesson_')).length;
  } catch (e) { return 0; }
}

export function itemStats(item) {
  if (item.page) return { passed: Math.min(excelDone(), item.tasks), total: item.tasks };
  if (item.days) return { passed: (labCounts(STATE, item.lesson) || { done: 0 }).done, total: item.days };
  if (item.lab) return { passed: STATE.labs?.[item.lesson]?.[item.lab] ? 1 : 0, total: 1 };
  if (!item.track) return { passed: 0, total: 0 };
  return progressOf(STATE, itemExercises(item));
}

/** Stage states: done, known (the learner showed it in the start check), now (the first unfinished stage) or next. */
export function stageStates(goal) {
  let foundNow = false;
  const start = startAt(goal) || 0;
  return goal.stages.map(function (st, i) {
    let passed = 0, total = 0;
    st.items.forEach(function (it) { if (it.optional) return; const s = itemStats(it); passed += s.passed; total += s.total; });
    const done = total > 0 && passed >= total;
    let state = done ? 'done' : i < start ? 'known' : 'next';
    if (state === 'next' && !foundNow) { state = 'now'; foundNow = true; }
    return { state: state, passed: passed, total: total };
  });
}

/** The whole path of a goal: { passed, total, pct }. */
export function goalStats(goal) {
  const sum = stageStates(goal).reduce((a, s) => ({ passed: a.passed + s.passed, total: a.total + s.total }), { passed: 0, total: 0 });
  return { ...sum, pct: sum.total ? Math.floor(100 * sum.passed / sum.total) : 0 };
}

