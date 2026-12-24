/** Languages whose lessons and challenges are still placeholders. Hidden until real content exists. */
export const COMING_SOON = new Set(['go', 'rust', 'ruby', 'csharp', 'kotlin', 'swift']);

const ALL_LANGUAGES = [
  { id: 'js', label: 'JavaScript/Node', color: 'var(--lang-js)', tag: 'default' },
  { id: 'python', label: 'Python', color: 'var(--lang-python)' },
  { id: 'java', label: 'Java', color: 'var(--lang-java)' },
  { id: 'go', label: 'Go', color: 'var(--lang-go)' },
  { id: 'rust', label: 'Rust', color: 'var(--lang-rust)' },
  { id: 'php', label: 'PHP', color: 'var(--lang-php)' },
  { id: 'ruby', label: 'Ruby', color: 'var(--lang-ruby)' },
  { id: 'csharp', label: 'C#', color: 'var(--lang-csharp)' },
  { id: 'kotlin', label: 'Kotlin', color: 'var(--lang-kotlin)' },
  { id: 'swift', label: 'Swift', color: 'var(--lang-swift)' }
];

export const BRANCH_LABELS = {
  foundation: '🌐 All web tracks',
  advanced: '🧰 Python and other languages'
};

const ALL_TRACKS = [
  {
    id: 'html', name: 'HTML Fundamentals', branch: 'foundation', tier: 1, deps: [],
    context: {
      analogy: 'HTML is the skeleton. It gives your page structure — bones without any skin or muscle.',
      why: 'Every website on earth starts with HTML. It is the only language browsers understand as structure. Without it, there is nothing to style or make interactive.',
      connects: 'No prerequisites — this is where every web developer begins.',
      leadsTo: 'Next: CSS will clothe that skeleton. Then JavaScript will give it a brain.',
      realWorld: 'Used to build: every page you have ever visited — Google, YouTube, your bank'
    }
  },
  {
    id: 'css', name: 'CSS Fundamentals & Layout', branch: 'foundation', tier: 1, deps: ['html'],
    context: {
      analogy: 'CSS is the clothing and interior design. HTML gave you a bare structure; CSS makes it look like a real product.',
      why: 'You have structure. Now you need to make it usable. CSS controls layout, color, spacing, and animation — the difference between a wireframe and a finished product.',
      connects: 'Builds on HTML — CSS selectors target the HTML elements you just learned to write.',
      leadsTo: 'Next: JavaScript will make the styled page respond and behave dynamically.',
      realWorld: 'Used to build: pixel-perfect layouts, responsive mobile apps, dark modes, animations'
    }
  },
  {
    id: 'jscore', name: 'JavaScript Core', branch: 'foundation', tier: 1, deps: ['css'],
    context: {
      analogy: 'JavaScript is the brain. HTML = skeleton, CSS = skin, JS = the nervous system that responds to the world.',
      why: 'You have a beautiful static page. Now you need it to DO things — respond to clicks, fetch data, validate forms, update content without reloading. That is JavaScript.',
      connects: 'Builds on HTML (you will select elements by ID/class) and CSS (you will toggle classes dynamically).',
      leadsTo: 'Next: TypeScript adds a safety layer on top of JS. Everything you learn here applies directly in TS, React, and Node.',
      realWorld: 'Used to build: interactive UIs, form validation, live search, animations, API calls'
    }
  },
  {
    id: 'css-anim', name: 'CSS Animations & Effects', branch: 'foundation', tier: 2, deps: ['css'],
    context: {
      analogy: 'CSS animations turn static pages into experiences. Transitions, keyframes, and transforms give your UI life.',
      why: 'You learned CSS layout and styling. Now make things MOVE — hover effects, loading spinners, sliding panels. Animations separate amateur sites from polished products.',
      connects: 'Builds on CSS selectors, transforms, and the cascade. Every animation property is just a CSS rule.',
      leadsTo: 'Next: TypeScript adds a safety layer on top of JS. Animations prove you master visual CSS.',
      realWorld: 'Used in: every modern web app — loading spinners in Slack, hamburger menus on mobile, card hover effects on Dribbble'
    }
  },
  {
    id: 'ts', name: 'TypeScript', branch: 'foundation', tier: 2, deps: ['jscore'],
    context: {
      analogy: 'TypeScript is JavaScript with a spell-checker built in. It catches "you passed a string where a number was expected" BEFORE you ever run the code.',
      why: 'You know JavaScript. TypeScript is JavaScript — same code, same browser, but with type annotations that catch entire classes of bugs at editor time instead of at 3 AM in production.',
      connects: 'Builds directly on JavaScript — all JS is valid TypeScript. You are adding a layer, not starting over.',
      leadsTo: 'Next: React and all modern frameworks are written in TypeScript. You will use types, interfaces, and generics every day.',
      realWorld: 'Used by: Google, Microsoft, Airbnb, Slack — any serious JS codebase at scale'
    }
  },
  {
    id: 'react', name: 'React', branch: 'foundation', tier: 2, deps: ['jscore'],
    context: {
      analogy: 'React is a set of LEGO instructions. Instead of building one giant HTML page, you build small reusable pieces (components) that snap together.',
      why: 'You can build a static page and make it interactive with plain JS. React lets you build APPLICATIONS — things with state, routing, data flow — at a scale where plain JS becomes unmaintainable.',
      connects: 'Uses TypeScript (you will type your props and state) and JavaScript (every React concept is just functions and objects).',
      leadsTo: 'Next: state management, build tools, testing and performance, then Next.js. After that, the backend.',
      realWorld: 'Used to build: Facebook, Instagram, Airbnb, Notion, most modern web apps'
    }
  },
  {
    id: 'vue', name: 'Vue Patterns', branch: 'foundation', tier: 2, deps: ['jscore'],
    context: {
      analogy: 'Vue is React\'s friendlier sibling. It uses the same component idea, but with a template syntax that feels closer to HTML — easier to read, gentler learning curve.',
      why: 'You know TypeScript. Vue gives you a complete frontend framework that is approachable for teams coming from traditional HTML/JS and highly productive for new projects.',
      connects: 'Uses TypeScript and JavaScript. The component mental model is the same as React — just different syntax and conventions.',
      leadsTo: 'Next: With Vue, you are a complete frontend developer. Tier 3 opens the backend — servers, databases, deployment.',
      realWorld: 'Used to build: Alibaba, GitLab, Laravel apps, thousands of enterprise dashboards'
    }
  },
  {
    id: 'angular', name: 'Angular Patterns', branch: 'foundation', tier: 2, deps: ['jscore'],
    context: {
      analogy: 'Angular is the full construction crew — not just bricks but the foreman, the blueprint, and the safety inspector all in one package.',
      why: 'You know TypeScript — Angular is written entirely in TypeScript. It is the most opinionated framework: everything has a prescribed place, which makes large enterprise teams highly productive.',
      connects: 'TypeScript is essential here — Angular\'s dependency injection, decorators, and RxJS are all TypeScript-first.',
      leadsTo: 'Next: With Angular, you are a complete frontend developer. Tier 3 opens the backend — servers, databases, deployment.',
      realWorld: 'Used to build: Google products, banking apps, healthcare platforms, large enterprise SPAs'
    }
  },
  {
    id: 'node', name: 'Node.js & Backend APIs', branch: 'advanced', tier: 3, deps: [],
    context: {
      analogy: 'The backend is the restaurant kitchen. You (the user) see only the menu and the plate. Node.js is the kitchen — it takes orders (HTTP requests), processes them, and sends back the meal (data).',
      why: 'Your React/Vue app can display data beautifully, but where does the data COME FROM? A backend stores it, protects it, and serves it securely. Now you build that layer.',
      connects: 'Uses JavaScript (Node.js IS JavaScript on the server). You already know the language — you are just learning a new environment.',
      leadsTo: 'Next: SQL lets you store that data permanently. Testing verifies it works correctly. Security hardens it.',
      realWorld: 'Used to build: REST APIs, real-time servers (chat apps), authentication systems, webhooks'
    }
  },
  {
    id: 'polyglot-survey', name: 'Polyglot Survey', branch: 'advanced', tier: 3, deps: ['foundation-exam'],
    context: {
      analogy: 'Different kitchens use different equipment. Python is a Japanese knife — precise and beloved. Go is a pressure cooker — blazing fast. Rust is a surgical instrument — safe by design.',
      why: 'The backend world is not one language. Your team might use Python for data work, Go for performance, or Java for enterprise. Understanding these languages\' specific traps makes you dangerous in any codebase.',
      connects: 'You already understand backend concepts from JavaScript. Now you see how those same concepts — async, errors, data, concurrency — look in totally different languages.',
      leadsTo: 'Next: SQL + Testing + DevOps complete the backend picture.',
      realWorld: 'Python: data pipelines at Spotify. Go: infrastructure at Uber. Rust: Firefox, Discord, Cloudflare'
    }
  },
  {
    id: 'python', name: 'Python', branch: 'advanced', tier: 3, deps: [],
    isGroup: true,
    groupLabel: '🐍 Python Track',
    context: {
      analogy: 'Python is a Swiss Army knife — versatile, elegant, and everywhere.',
      why: 'Python powers Django, Flask, FastAPI, data pipelines, ML.',
      connects: 'Your TypeScript types map directly to Python type hints.',
      leadsTo: 'Foundations opens Core and Data Science. Follow Core for Web & APIs, then Polyglot.',
      realWorld: 'Python: Instagram, Spotify, Dropbox, Stripe, Pinterest'
    }
  },
  {
    id: 'python-foundation', name: 'Python: Foundations', branch: 'advanced', tier: 3, deps: [],
    parent: 'python',
    context: {
      analogy: 'The Python workshop floor — every tool you touch here makes something you can see immediately.',
      why: 'Before you write a single API or query a database, you need the language itself. These six chapters cover every construct you will use daily: types, control flow, the four collection types, comprehensions, recursion, and algorithmic thinking.',
      connects: 'No experience needed. If you already know JavaScript, Python has the same ideas (loops, conditions, functions) with cleaner syntax and no braces.',
      leadsTo: 'Choose Core for advanced functions and classes, Data Science for NumPy and pandas, or both.',
      realWorld: 'Ch 1-4C: the exact skills used in scripting, data cleaning, interview prep, and every Python tutorial on the internet.'
    }
  },
  {
    id: 'python-core', name: 'Python: Core', branch: 'advanced', tier: 3, deps: ['python-foundation'],
    parent: 'python',
    context: {
      analogy: 'The engine room — closures, classes, types, and tests are the machinery that makes production Python tick.',
      why: 'Foundation gave you the language surface. Core gives you the architecture: functions that carry state (closures/decorators), objects that model your domain (OOP), a type system that catches bugs before runtime, robust error handling, and the testing discipline that separates hobby projects from production code.',
      connects: 'Your TypeScript interfaces become Python Protocols. Your try/catch becomes try/except. Your Jest tests become pytest fixtures.',
      leadsTo: 'Continue to Web & APIs, or try the SQL and Testing exercises.',
      realWorld: 'Ch 5-12: every Python backend service — Django, FastAPI, Celery workers — is built on these exact patterns.'
    }
  },
  {
    id: 'python-extras', name: 'Python: Data Science', branch: 'advanced', tier: 3, deps: ['python-foundation'],
    parent: 'python',
    context: {
      analogy: 'The data lab extension — NumPy and Pandas are the workbenches that power the entire PyData ecosystem.',
      why: 'NumPy and Pandas are the first tools every data scientist and analyst uses. Right after Python Foundations you can start here: lists, dicts and loops are all you need.',
      connects: 'Build arrays and tables from lists and dictionaries. No prior SQL experience is needed.',
      leadsTo: 'These skills unlock: scikit-learn, PyTorch, Polars, DuckDB, and every data engineering role in the Python ecosystem.',
      realWorld: 'Ch 25-28: Spotify recommendation engines, Netflix data pipelines, Stripe fraud detection, every ML model preprocessing step.'
    }
  },
  {
    id: 'python-web', name: 'Python: Web & APIs', branch: 'advanced', tier: 3, deps: ['python-core'],
    parent: 'python',
    context: {
      analogy: 'Two kitchens, one menu: FastAPI is the modern open kitchen (fast, async, auto-documented); Django is the full-service restaurant (batteries included, admin panel free, battle-hardened).',
      why: 'You know the language and its architecture. Now you ship it: REST APIs with FastAPI, concurrent I/O with asyncio, real-time via WebSockets, hardened endpoints with JWT + input validation, Docker-packaged and CI/CD-deployed, then the same product rebuilt on Django so you understand both dominant Python web stacks.',
      connects: 'FastAPI Pydantic models extend Ch 7 type system. Django ORM extends Ch 10 SQLAlchemy patterns. Security chapter extends Ch 8 error handling.',
      leadsTo: 'With the web track plus a frontend framework, you can build and ship a full-stack product. Next: Polyglot, to carry these patterns into other languages.',
      realWorld: 'Ch 13-24: Instagram (Django), Netflix (FastAPI microservices), Spotify (async workers), every modern Python SaaS backend.'
    }
  },
  {
    id: 'python-polyglot', name: 'Python: Polyglot', branch: 'advanced', tier: 3, deps: ['python-web'],
    parent: 'python',
    context: {
      analogy: 'Different kitchens, same menu — comparing Python to Node, Go, Java, and Rust.',
      why: 'A senior engineer is not bound by syntax. Seeing how 5 different languages solve the exact same backend problems strips away the "magic" and reveals the universal concepts beneath.',
      connects: 'Translates all concepts from chapters 1-14 into 4 other languages.',
      leadsTo: 'Ability to jump into any backend language and be productive in a week.',
      realWorld: 'Microservice architectures where teams use different languages for different services.'
    }
  },
  {
    id: 'python-summarizer', name: 'Lesson summary', branch: 'advanced', tier: 3, deps: [],
    parent: 'python',
    context: {
      analogy: 'Your revision notebook: one short note per chapter.',
      why: 'See what every Frontend, Backend and Data chapter teaches and the mistake people make most.',
      connects: 'Links each note to its chapter and practice, and shows where frontend and backend meet.',
      leadsTo: 'Faster revision and a clear view of what comes next.',
      realWorld: 'Like the notes a senior developer gives a new teammate.'
    }
  },

  {
    id: 'java', name: 'Java / Spring', branch: 'advanced', tier: 3, deps: [],
    subsumes: ['sql', 'testing', 'devops', 'security'],
    context: {
      analogy: 'Follow a parcel from a single label to a complete order service.',
      why: 'Start with your first program and build up to collections, algorithms, testing and web APIs.',
      connects: 'No prior programming required. Run exercises in the browser and use JDK 21 for the local shop.',
      leadsTo: 'Explore Spring Boot, SQL, testing and deployment.',
      realWorld: 'Order processing, inventory systems and web services'
    }
  },
  {
    id: 'go', name: 'Go / Golang', branch: 'advanced', tier: 3, deps: ['foundation-exam'],
    context: {
      analogy: 'Go is the pressure cooker — blazing fast compilation, built-in concurrency, and a minimalist design that makes large teams productive.',
      why: 'You want performance without the complexity of Rust. Go gives you goroutines (lightweight threads), fast compile times, and a single binary deploy. It is the cloud-native language.',
      connects: 'Backend concepts from Node.js transfer directly: HTTP handlers, middleware, JSON APIs, database connections. Go makes you think about error handling explicitly.',
      leadsTo: 'Next: SQL + Testing + DevOps. Go + standard library net/http + sql package + Docker = cloud-native backend.',
      realWorld: 'Go: Docker, Kubernetes, Terraform, Prometheus, Uber, Cloudflare, Dropbox'
    }
  },
  {
    id: 'rust', name: 'Rust', branch: 'advanced', tier: 3, deps: ['foundation-exam'],
    context: {
      analogy: 'Rust is a surgical instrument — it demands precision, but the result is memory-safe, crash-free, and blazingly fast.',
      why: 'Rust is the most loved language for 8+ years running. It eliminates entire categories of bugs at compile time. Systems programming without segfaults.',
      connects: 'Your TypeScript type system prepared you for Rust\'s algebraic types. Your JavaScript error handling prepared you for Result/Option. The mental model is new but the patterns transfer.',
      leadsTo: 'Next: SQL + Testing + DevOps. Rust + SQLx + cargo + WebAssembly unlocks wasm-pack workflows.',
      realWorld: 'Rust: Firefox, Discord, Cloudflare Workers, Dropbox sync engine, npm (parcel), Deno'
    }
  },
  {
    id: 'php', name: 'PHP / Laravel', branch: 'advanced', tier: 3, deps: [],
    subsumes: ['sql', 'testing', 'devops', 'security'],
    context: {
      analogy: 'PHP is the carpenter\'s workshop — built for the web, refined over 25 years, and powering more websites than any other language.',
      why: 'PHP powers 77% of all websites. WordPress, Laravel, Symfony — the web runs on PHP. Laravel is the most productive fullstack framework on the planet.',
      connects: 'Your JavaScript understanding of async, callbacks, and JSON maps to PHP. Laravel\'s Eloquent ORM works like Prisma/Drizzle. Think of PHP as "JavaScript with $ signs and batteries included".',
      leadsTo: 'Next: SQL + Testing + DevOps. PHP + Laravel + MySQL + PHPUnit = the most deployed web stack in history.',
      realWorld: 'PHP: Wikipedia, Facebook (originally), Slack, Etsy, WordPress (43% of all websites)'
    }
  },
  {
    id: 'ruby', name: 'Ruby / Rails', branch: 'advanced', tier: 3, deps: ['foundation-exam'],
    context: {
      analogy: 'Ruby is the poet\'s language — designed for developer happiness and elegant expression. Rails brought convention-over-configuration to the world.',
      why: 'Ruby on Rails invented the modern web framework paradigm (MVC, migrations, scaffolding). Understanding Rails makes you appreciate every framework that followed.',
      connects: 'Your React/Vue knowledge of MVC-like patterns transfers. Ruby\'s blocks and symbols are unique but elegant. ActiveRecord influenced Prisma and Drizzle.',
      leadsTo: 'Next: SQL + Testing + DevOps. Ruby + Rails + PostgreSQL + RSpec = startup-speed development.',
      realWorld: 'Ruby: GitHub, Shopify, Airbnb (original), Basecamp, Hulu, Twitch'
    }
  },
  {
    id: 'csharp', name: 'C# / .NET', branch: 'advanced', tier: 3, deps: ['foundation-exam'],
    context: {
      analogy: 'C# is the precision toolkit from Microsoft — statically typed, battle-tested, and used everywhere from games to enterprise backends.',
      why: 'C# and .NET are among the most productive enterprise stacks. LINQ, async/await, and the Roslyn compiler make it a joy to use. ASP.NET Core is faster than Node.js and Go in benchmarks.',
      connects: 'Your TypeScript experience maps perfectly: C# has interfaces, generics, async/await, and a type system that feels like TypeScript on steroids.',
      leadsTo: 'Next: SQL + Testing + DevOps. C# + ASP.NET Core + Entity Framework + xUnit + Azure = enterprise backend.',
      realWorld: 'C#: Stack Overflow, Microsoft, Unity games, many Fortune 500 enterprise apps'
    }
  },
  {
    id: 'kotlin', name: 'Kotlin / Ktor', branch: 'advanced', tier: 3, deps: ['foundation-exam'],
    context: {
      analogy: 'Kotlin is Java reimagined for the modern era — null-safe, concise, and fully interoperable with the Java ecosystem.',
      why: 'Google chose Kotlin as the official Android language. Ktor and Spring Boot with Kotlin give you the JVM ecosystem without Java\'s verbosity.',
      connects: 'Your TypeScript experience translates directly: Kotlin has null safety, extension functions, data classes, and coroutines that feel like async/await with superpowers.',
      leadsTo: 'Next: SQL + Testing + DevOps. Kotlin + Ktor/Spring + Exposed/JPA + kotest = modern JVM backend.',
      realWorld: 'Kotlin: Google, Trello, Coursera, Evernote, Pinterest (Android + backend)'
    }
  },
  {
    id: 'swift', name: 'Swift / Vapor', branch: 'advanced', tier: 3, deps: ['foundation-exam'],
    context: {
      analogy: 'Swift is Apple\'s modern language — safe, fast, and expressive. Vapor brings Swift\'s safety to server-side development.',
      why: 'Swift is not just for iOS. Vapor is a production-grade server-side framework used by companies like SpaceX and IBM. Swift\'s protocol-oriented design is unique.',
      connects: 'Your TypeScript protocols/interfaces map to Swift protocols. Swift optionals = TypeScript T | undefined. The type system will feel familiar from TS.',
      leadsTo: 'Next: SQL + Testing + DevOps. Swift + Vapor + Fluent + XCTest = full-stack Swift developer.',
      realWorld: 'Swift (server): SpaceX, IBM Kitura apps, Vapor-powered production APIs, backends for iOS apps'
    }
  },
  {
    id: 'sql', name: 'SQL & Databases', branch: 'advanced', tier: 3, deps: [],
    context: {
      analogy: 'A database is organized storage. Imagine millions of spreadsheets that can talk to each other at the speed of light. SQL is the language you use to ask questions of that storage.',
      why: 'Every app needs to remember things — users, products, orders, messages. Without a database, data disappears when the server restarts. SQL is how you make data permanent and queryable.',
      connects: 'Your backend (Node.js or other languages) CALLS the database with SQL. The frontend displays what the backend fetches. SQL is the missing middle layer.',
      leadsTo: 'Next: Testing verifies your queries return the right results. Security protects against SQL injection.',
      realWorld: 'Used in: every web application ever built. Instagram, GitHub, your bank, your hospital — all SQL underneath'
    }
  },
  {
    id: 'testing', name: 'Testing — Ship with Confidence', branch: 'advanced', tier: 4, deps: [['node','polyglot-survey','python-core','python-web','java','go','rust','php','ruby','csharp','kotlin','swift']],
    context: {
      analogy: 'Testing is like a flight simulator. You stress-test every scenario in a safe environment so the real plane never crashes.',
      why: 'You have built a backend. Now: HOW DO YOU KNOW it works? Testing lets you encode "this function should always return X when given Y" so future changes never silently break your app. Professional teams spend 3x less time fixing bugs when they test.',
      connects: 'Tests run against your backend APIs, React components, and database queries. Testing is the verification layer that spans every language and framework you have learned.',
      leadsTo: 'Next: DevOps — automate those tests on every push so the pipeline catches regressions before they reach production.',
      realWorld: 'Used by: every professional team. Companies without tests spend 3x more time fixing bugs than writing features.'
    }
  },
  {
    id: 'devops', name: 'DevOps & Deployment', branch: 'advanced', tier: 4, deps: ['testing'],
    context: {
      analogy: 'DevOps is the launch pad. You built a rocket (your app). DevOps is how you get it off the ground reliably, repeatedly, without it exploding on the launchpad.',
      why: 'Code that only runs on your laptop is not software — it is a prototype. DevOps teaches you to containerize (Docker), automate tests on every push (CI/CD), and handle environments and secrets safely at scale.',
      connects: 'Builds on everything: your Node/backend runs in Docker containers. Your tests run in CI pipelines. Your frontend is deployed to a CDN. DevOps is the production glue.',
      leadsTo: 'Next: Security — because a server running in production is now a target. Harden it.',
      realWorld: 'Used by: every engineering team. DevOps is what separates hobbyist code from production software.'
    }
  },
  {
    id: 'ui-ux', name: 'UI/UX Design Principles', branch: 'foundation', tier: 2, deps: ['html', 'css'],
    context: {
      analogy: 'UI/UX is the architect\'s eye and the interior designer\'s instinct. A technically perfect building is useless if nobody wants to enter it.',
      why: 'You can build apps that work. Now make them feel right — typography, color harmony, accessibility-first design, and systematic design tokens that scale across your entire product.',
      connects: 'Everything you built in React/Vue/Angular now gets coated with design thinking. A component library is worthless without a coherent design system.',
      leadsTo: 'Next: Security — because beautiful apps still need to be safe from attackers.',
      realWorld: 'Used to build: every app you love using — design quality is what separates Notion from a random wiki tool'
    }
  },
  {
    id: 'security', name: 'Security / Ethical Hacking', branch: 'advanced', tier: 5, deps: [['node', 'polyglot-survey'], 'sql', 'devops'],
    context: {
      analogy: 'Security is thinking like a burglar to design a better lock. You are learning to attack so you understand how to defend.',
      why: 'Your app is deployed. It has users. It has data. It is now a TARGET. Every technique you study here — XSS, SQL injection, CSRF, IDOR — was used in a real breach that cost real companies millions.',
      connects: 'Applies to everything: XSS targets your React templates. SQL injection targets your SQL queries. SSRF targets your Node.js server. Security is the adversarial lens on your entire stack.',
      leadsTo: 'This is the final tier. After Security, you are ready for the Capstone — a real-world audit of a multi-layer application.',
      realWorld: 'Used by: every company worth attacking — which is every company with users and data'
    }
  },
  {
    id: 'solo', name: 'Code Without Help', branch: 'advanced', tier: 5, deps: [],
    context: {
      analogy: 'A mechanic with no manual: listen, turn the wheel slowly, find the one worn tooth, repair it.',
      why: 'You can code when you can start from an empty file and find your own bugs. This track trains both, without an assistant.',
      connects: 'Uses the language you already know. Every coding task exists in Python, JavaScript, Java and PHP, and one version is enough.',
      leadsTo: 'After the solo exam you can judge any code, your own and what an AI writes.',
      realWorld: 'Used in: every job interview with a blank editor, and every evening when the shop is down'
    }
  },
  {
    id: 'ai-work', name: 'Work 2x with AI', branch: 'advanced', tier: 5, deps: [],
    context: {
      analogy: 'A fast new helper who never says "I don\'t know". You taste every drink before it goes to a customer.',
      why: 'AI writes code in seconds, and some of it is wrong. People who can check it, repair it and prove that it works are worth more, not less.',
      connects: 'Uses the language you already know. The coding tasks exist in Python, JavaScript and Java, and one version is enough.',
      leadsTo: 'Take your own project and build the next feature twice as fast, with tests.',
      realWorld: 'Used in: code review, debugging, testing and data reports in every team that works with AI tools'
    }
  },
  {
    id: 'frontend-pro', name: 'Frontend at Work', branch: 'foundation', tier: 3, deps: ['react'],
    context: {
      analogy: 'You can cook every dish on the menu. Now you run the kitchen on a festival day: everything at the same time, nothing burnt, nobody waiting.',
      why: 'React shows you how to build a page. At work you also decide where data lives, prove that it works, find out why it is slow and bring it safely to real people.',
      connects: 'Builds on JavaScript, TypeScript and React.',
      leadsTo: 'Next: build your own project from an empty folder and put it online.',
      realWorld: 'Used in: every team that builds web apps with React, Vue or Angular'
    }
  },
  {
    id: 'state-management', name: 'State Management', branch: 'foundation', tier: 3, deps: [['react', 'vue', 'angular']],
    context: {
      analogy: 'State management is the whiteboard everyone in the office shares. Some information only you need (local), some the whole floor needs (global), and some is borrowed from a warehouse across town (server state).',
      why: 'Your React or Vue components work in isolation. State management is how you make them cooperate — sharing data, keeping the UI in sync, and managing async server data without chaos.',
      connects: 'Builds directly on React (useState, Context) or Vue (ref, Pinia). You will also master URL state, XState machines, and React Hook Form.',
      leadsTo: 'Next: Build Tools teaches you how the app is compiled and bundled for production.',
      realWorld: 'Used in: every production app — Notion (Zustand), Linear (custom stores), Vercel dashboard (React Query)'
    }
  },
  {
    id: 'build-tools', name: 'Build Tools & Bundlers', branch: 'foundation', tier: 3, deps: ['state-management'],
    context: {
      analogy: 'Build tools are the factory floor. You write JSX and TypeScript; the factory turns it into plain HTML, CSS, and JS the browser can read.',
      why: 'Every React/Vue project you run relies on Vite or Webpack under the hood. Understanding build tools lets you optimize bundle size, configure CI pipelines, and write custom plugins.',
      connects: 'Builds on your JavaScript and TypeScript knowledge. Expands the tooling picture you glimpsed when you ran npm run dev for the first time.',
      leadsTo: 'Next: Web Performance — now that you understand the build output, you can optimize it.',
      realWorld: 'Used in: every production project — Vite powers millions of apps; Webpack powers legacy enterprise codebases'
    }
  },
  {
    id: 'performance', name: 'Web Performance Optimization', branch: 'foundation', tier: 3, deps: ['build-tools'],
    context: {
      analogy: 'Performance is the engine tune-up. You have a car — now make it fast. Measure the lap time, find the bottleneck, fix it, repeat.',
      why: 'A 1-second delay reduces conversions by 7%. Core Web Vitals directly impact Google ranking. Senior developers profile and fix performance regressions — they do not just guess.',
      connects: 'Builds on Build Tools (bundle size) and the rendering knowledge from React/Vue. The Chrome DevTools you use daily are the primary instrument here.',
      leadsTo: 'Next: Meta-Frameworks — SSR and SSG are the most powerful rendering-level performance tools.',
      realWorld: 'Used by: every serious team — Google, Pinterest, and Shopify have dedicated performance engineering roles'
    }
  },
  {
    id: 'meta-frameworks', name: 'Meta-Frameworks: Next.js & SSR', branch: 'foundation', tier: 3, deps: ['performance'],
    context: {
      analogy: 'A meta-framework is the general contractor who builds on top of React or Vue. You bring the floor plan; they wire the electricity, plumbing, and routing.',
      why: 'Plain React is a UI library — it has no opinions on routing, data fetching, or deployment. Next.js and Nuxt add SSR, SSG, file-based routing, Edge Middleware, and Streaming — turning React/Vue into production-grade platforms.',
      connects: 'Builds directly on React or Vue. Every concept you learned in those tracks powers the components you write here.',
      leadsTo: 'Next: Modern CSS — architectural CSS at scale for the apps you are now building.',
      realWorld: 'Used to build: Vercel, GitHub (Next.js), Notion, most modern marketing + app sites'
    }
  },
  {
    id: 'modern-css', name: 'Modern CSS Tooling', branch: 'foundation', tier: 3, deps: ['meta-frameworks'],
    context: {
      analogy: 'Modern CSS tooling is the design system layer. Raw CSS is paint; Tailwind and design tokens are the PANTONE system — consistent, scalable, and brand-safe across the whole product.',
      why: 'CSS at scale without a system becomes a specificity war. Design tokens, container queries, cascade layers, and logical properties are what senior developers use to keep styles maintainable in large teams.',
      connects: 'Builds on CSS Fundamentals. Now you apply architectural thinking to the styles you write across your React/Next.js components.',
      leadsTo: 'Next: PWAs & Web APIs — make the polished app installable and offline-capable.',
      realWorld: 'Used in: every design system — Tailwind powers Vercel, Linear, Planetscale; design tokens power every multi-brand product'
    }
  },
  {
    id: 'pwa-apis', name: 'PWAs & Advanced Web APIs', branch: 'foundation', tier: 3, deps: ['modern-css'],
    context: {
      analogy: 'PWAs are the bridge between the web and native apps. Service Workers are the offline concierge who handles your requests even when the network is down.',
      why: 'Native-like installability, offline support, push notifications, and hardware access (camera, file system, Bluetooth) are no longer exclusive to native apps. Senior frontend developers use these APIs to close the gap.',
      connects: 'Builds on JavaScript async patterns, Service Workers from Build Tools knowledge, and the performance principles you learned in the performance track.',
      leadsTo: 'Next: Foundation Exam — prove you have mastered the full senior frontend skillset.',
      realWorld: 'Used in: Twitter Lite, Starbucks, Pinterest PWA — all achieved 2–3× engagement boosts after going PWA'
    }
  },
  {
    id: 'foundation-exam', name: 'Senior-Level Capstone & Exam', branch: 'foundation', tier: 4, deps: ['pwa-apis', ['react', 'vue', 'angular'], 'html', 'css', 'jscore', 'css-anim'],
    context: {
      analogy: 'The final exam before you become a fullstack developer. Prove you mastered the frontend before moving to the backend.',
      why: 'You completed every frontend track. Now prove you can apply all of it together — HTML structure, CSS layout and animations, JavaScript logic, and component thinking — in one comprehensive challenge.',
      connects: 'Brings together everything from HTML to CSS to JS to TypeScript to your chosen frontend framework.',
      leadsTo: 'Pass this exam and you are ready for the backend paths. Choose your fullstack language and start building server-side applications.',
      realWorld: 'This is the gate every developer crosses: from frontend-only to fullstack-capable.'
    }
  }
];

export const TIER_LABELS = {
  1: 'Tier 1 — Foundations',
  2: 'Tier 2 — Frontend Pro',
  3: 'Tier 3 — Backend & Language Tracks',
  4: 'Tier 4 — Testing & Deployment',
  5: 'Tier 5 — Security & Capstone'
};

// Python sub-track IDs — used by sidebar to group them under the Python accordion
export const PYTHON_SUB_TRACKS = ['python-foundation', 'python-core', 'python-extras', 'python-web', 'python-polyglot', 'python-summarizer'];

// Tracks that appear in the advanced sidebar for any language choice
export const ADVANCED_COMMON_TRACKS = ['polyglot-survey', 'sql', 'testing', 'devops', 'security', 'solo', 'ai-work'];

export const LANGUAGES = ALL_LANGUAGES.filter(l => !COMING_SOON.has(l.id));
export const TRACKS = ALL_TRACKS.filter(t => !COMING_SOON.has(t.id));
