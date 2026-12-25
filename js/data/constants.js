/** Any one backend language is enough. */
const ONE_BACKEND = ['node', 'python-core', 'java', 'php', 'go', 'csharp', 'ruby', 'kotlin', 'swift', 'rust'];

/** Languages whose lessons and challenges are still placeholders. Hidden until real content exists. Empty: every language has real lessons. */
export const COMING_SOON = new Set();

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
    id: 'polyglot-survey', name: 'Polyglot Survey', branch: 'advanced', tier: 3, deps: [ONE_BACKEND],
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
    id: 'go', name: 'Go', branch: 'advanced', tier: 3, deps: [],
    context: {
      analogy: 'Go is the harbour office: a small set of tools, no leftovers, and a strict controller at the gate who looks at everything before the boat may go out.',
      why: 'Go is a small language for servers and tools. The compiler finds many mistakes before the program starts, thousands of jobs run at the same time, and the result is one file that you copy to the server.',
      connects: 'HTTP, JSON, SQL and tests work as in every other backend language. New are errors as normal values, small interfaces, and goroutines with channels.',
      leadsTo: 'Next: SQL for the data, DevOps to put your server online, and Code Without Help to practise from an empty file.',
      realWorld: 'Written in Go: Docker, Kubernetes, Terraform, Prometheus and the command line tool of GitHub'
    }
  },
  {
    id: 'rust', name: 'Rust', branch: 'advanced', tier: 3, deps: [],
    context: {
      analogy: 'Rust is a shop that lends tools: every tool is in exactly one hand, and at the counter you say whether you want to look, to use it or to keep it.',
      why: 'Rust is as fast as C, and the compiler finds the mistakes that make C programs crash or let attackers in. No null, no forgotten lock, no cleaner that stops the program.',
      connects: 'Vec, HashMap and iterators work like lists, maps and streams in the languages you know. Option and Result take the place of null and exceptions. New is ownership: who has a value, and who only borrowed it.',
      leadsTo: 'Next: axum and SQL for servers, WebAssembly for the browser, and Code Without Help to practise from an empty file.',
      realWorld: 'Rust runs in Windows, Linux, Android and Firefox, and in the servers of Cloudflare and Discord'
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
    id: 'ruby', name: 'Ruby', branch: 'advanced', tier: 3, deps: [],
    context: {
      analogy: 'Ruby is a small guest house with a warm host: you say in a few words what you want, and nobody makes you fill in a form.',
      why: 'Ruby was made to be pleasant to read and to write. Rails, the web framework written in it, is behind GitHub, Shopify and many young companies, and it inspired most frameworks that came after it.',
      connects: 'Lists, hashes and loops work much as in Python. HTTP, JSON, SQL and tests are the same as in every other backend language. New are blocks, symbols, and methods that write other methods.',
      leadsTo: 'Next: SQL for the data, Rails for larger web apps, and Code Without Help to practise from an empty file.',
      realWorld: 'Built with Ruby: GitHub, Shopify, Basecamp, large parts of Airbnb, and Homebrew on the Mac'
    }
  },
  {
    id: 'csharp', name: 'C#', branch: 'advanced', tier: 3, deps: [],
    context: {
      analogy: 'C# is a well-run railway station: every train has its platform, every sign means exactly one thing, and the signal box says no before something happens.',
      why: 'C# finds many mistakes before the program starts, reads almost like a sentence with LINQ, and its libraries for web servers, databases and tests come from one hand. Companies use it for large systems, and Unity games are written in it.',
      connects: 'Classes, exceptions and interfaces are close to Java. HTTP, JSON, SQL and tests work as in every other backend language. New are null checks by the compiler, records, LINQ and async all the way.',
      leadsTo: 'Next: SQL for the data, DevOps to put your server online, and Code Without Help to practise from an empty file.',
      realWorld: 'Written in C#: Stack Overflow, Bing, large parts of Microsoft 365 and most games made with Unity'
    }
  },
  {
    id: 'kotlin', name: 'Kotlin', branch: 'advanced', tier: 3, deps: [],
    context: {
      analogy: 'Kotlin is a depot board with a red card on every bus that has no driver: what is missing is written down, so nobody drives off without looking.',
      why: 'Kotlin is the first choice for Android apps, and servers are written in it as well. The type says where a value can be missing, so the most common crash of all hardly happens.',
      connects: 'Classes, lists and loops work much as in Java, only shorter. Coroutines do the job of async and await in JavaScript. HTTP, JSON and tests are the same as in every other language.',
      leadsTo: 'Next: Android Studio and Jetpack Compose for apps, Ktor or Spring for servers, and Code Without Help to practise from an empty file.',
      realWorld: 'Built with Kotlin: the Android apps of Google, Netflix and Uber, and servers at Amazon and Adobe'
    }
  },
  {
    id: 'swift', name: 'Swift', branch: 'advanced', tier: 3, deps: [],
    context: {
      analogy: 'Swift is a ticket counter where nobody guesses: a free seat, a sold seat and "nobody has looked yet" are three different marks on the plan.',
      why: 'Swift is the language of iPhone, iPad and Mac apps, and it runs on servers too. Values are copied instead of shared, "nothing" is visible in the type, and two tasks can\'t touch the same data by accident.',
      connects: 'Optionals work like the types with ? in Kotlin and TypeScript. async and await you know from JavaScript. HTTP, JSON and tests are the same as in every other language. New are structs as copies, enums with values, and actors.',
      leadsTo: 'Next: Xcode and SwiftUI for apps, Vapor for servers, and Code Without Help to practise from an empty file.',
      realWorld: 'Built with Swift: most new apps in the App Store, large parts of iOS itself, and servers at Apple'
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
    id: 'testing', name: 'Testing — Ship with Confidence', branch: 'advanced', tier: 4, deps: [ONE_BACKEND],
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
    id: 'security', name: 'Security / Ethical Hacking', branch: 'advanced', tier: 5, deps: [ONE_BACKEND, 'sql', 'devops'],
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
    id: 'meta-frameworks', name: 'Next.js: React With a Server', branch: 'foundation', tier: 3, deps: ['react'],
    context: {
      analogy: 'React is the kitchen. Next.js is the whole restaurant around it: the door, the tables, the menu board and a cook who starts before the guests come.',
      why: 'Plain React has no addresses, no server and an empty first page. With Next.js you learn where a page is made, what is kept and for how long, and how data is changed safely.',
      connects: 'Builds on React. The ideas also help you with Nuxt, SvelteKit, React Router and Astro.',
      leadsTo: 'Next: Modern CSS, so that the look of a large site stays easy to change.',
      realWorld: 'Used in: shops, news sites and products that must be found by search engines'
    }
  },
  {
    id: 'modern-css', name: 'Modern CSS for Large Sites', branch: 'foundation', tier: 3, deps: ['css'],
    context: {
      analogy: 'One painter can remember every colour. Six painters need a card on the wall that says which colour is the company colour today.',
      why: 'A stylesheet with 3,000 lines breaks in places that nobody expects. Tokens, layers, container queries and logical properties keep it calm, with or without Tailwind.',
      connects: 'Builds on the CSS track. You use the same ideas in React and Next.js.',
      leadsTo: 'Next: Web Apps That Feel Like Apps, with an icon on the home screen and without fear of a tunnel.',
      realWorld: 'Used in: every site with more than one team, more than one theme or more than one language'
    }
  },
  {
    id: 'pwa-apis', name: 'Web Apps That Feel Like Apps', branch: 'foundation', tier: 3, deps: ['jscore'],
    context: {
      analogy: 'A helper stands between your page and the network, with a cupboard at home. If the road is flooded, people still get what the cupboard has.',
      why: 'People use your page in trains, lifts and villages. You learn to install it, open it offline, send every order exactly once and show news without reloading.',
      connects: 'Builds on promises, fetch and events from the JavaScript track.',
      leadsTo: 'Next: the frontend exam, or build your own offline app from an empty folder.',
      realWorld: 'Used in: delivery apps, field work, chats, live scores and tools that must work without a signal'
    }
  },
  {
    id: 'foundation-exam', name: 'Senior-Level Capstone & Exam', branch: 'foundation', tier: 4, deps: ['performance', 'pwa-apis', ['react', 'vue', 'angular'], 'html', 'css', 'jscore', 'css-anim'],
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
