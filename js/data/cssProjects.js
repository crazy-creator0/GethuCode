/**
 * CSS P2 projects (Chapter 16): briefs, not step lists. Graded by behaviour (layout at
 * 1024px and 360px, focus, contrast, overflow) so any sound technique passes.
 */
const T = (description, checks) => ({ input: [], expected: true, description, checks });
const VP = '<meta name="viewport" content="width=device-width, initial-scale=1">\n';

const PRODUCTS = [['Masala tea', 12, 'tea'], ['Filter coffee', 15, 'kadai'], ['Ginger tea', 15, 'tea'], ['Rose milk', 20, 'kadai'], ['Medu vada', 10, 'tea'], ['Samosa', 10, 'kadai']]
  .map(function (p) { return '  <article class="product">\n    <img src="lessons/img/' + p[2] + '.svg" alt="' + p[0] + '">\n    <h3>' + p[0] + '</h3>\n    <p class="price">₹' + p[1] + '</p>\n    <button>Add to cart</button>\n  </article>'; }).join('\n');

const DASH = VP + '<header class="top"><h1>Kavi Sales</h1><p>December</p></header>\n<main class="dash">\n  <section class="kpis">\n    <div class="kpi"><p class="label">Revenue</p><p class="value">₹48,200</p></div>\n    <div class="kpi"><p class="label">Orders</p><p class="value">3,120</p></div>\n    <div class="kpi"><p class="label">Avg bill</p><p class="value">₹15.4</p></div>\n    <div class="kpi"><p class="label">New customers</p><p class="value">212</p></div>\n  </section>\n  <div class="table-wrap">\n    <table>\n      <caption>Top items this month</caption>\n      <thead><tr><th scope="col">Item</th><th scope="col">Cups sold</th><th scope="col">Revenue</th><th scope="col">Change vs November</th><th scope="col">Best day</th></tr></thead>\n      <tbody>\n        <tr><td>Masala tea</td><td>1,420</td><td>₹17,040</td><td>+12%</td><td>Saturday</td></tr>\n        <tr><td>Filter coffee</td><td>980</td><td>₹14,700</td><td>+4%</td><td>Monday</td></tr>\n      </tbody>\n    </table>\n  </div>\n</main>';

const FORM = VP + '<form class="reg" novalidate>\n  <h1>Join Kavi\'s Tea Club</h1>\n  <div class="row">\n    <div class="field"><label for="first">First name</label><input id="first" name="first" required autocomplete="given-name"></div>\n    <div class="field"><label for="last">Last name</label><input id="last" name="last" autocomplete="family-name"></div>\n  </div>\n  <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" required autocomplete="email" aria-describedby="email-err" value="mani@"><p class="error" id="email-err">Enter an email like name@example.com</p></div>\n  <div class="field"><label for="phone">Phone</label><input id="phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel"></div>\n  <button type="submit">Join</button>\n</form>';

const NEWS = VP + '<div class="layout">\n  <article class="story">\n    <h1>Chennai\'s oldest tea stalls get a new life</h1>\n    <p class="byline">By Divya · <time datetime="2026-12-18">18 Dec 2026</time></p>\n    <img src="lessons/img/kadai.svg" alt="A tea stall counter at sunrise">\n    <p>Across the city, small tea kadais are adding online menus, UPI payments and loyalty cards, while keeping the same recipes their grandparents used. Owners say the regulars still come for the taste, but new customers find them on their phones first.</p>\n    <p>"The website brought students from the college across the road," says Kavi, who has run his stall near the bus stand for twenty years.</p>\n  </article>\n  <aside class="side">\n    <h2>Most read</h2>\n    <ol><li><a href="#a">Monsoon menu ideas</a></li><li><a href="#b">The perfect filter coffee</a></li></ol>\n  </aside>\n</div>';

const LIB = '<section class="demo">\n  <button class="btn btn--primary">Order</button>\n  <button class="btn btn--ghost">Details</button>\n  <article class="card"><h3>Ginger tea</h3><p>Strong and spicy. ₹15</p></article>\n  <p class="alert alert--warning">Only 3 left today</p>\n</section>\n<section class="demo theme-dark">\n  <button class="btn btn--primary">Order</button>\n  <button class="btn btn--ghost">Details</button>\n  <article class="card"><h3>Ginger tea</h3><p>Strong and spicy. ₹15</p></article>\n  <p class="alert alert--warning">Only 3 left today</p>\n</section>';

const BROKEN = VP + '<style>\n  .page { width: 900px; margin: 0 auto; }\n  nav { display: flex; flex-direction: row-reverse; gap: 10px; background: #333; padding: 8px; }\n  nav a { color: #555; }\n  #main .title { color: saddlebrown; }\n  .title { color: black !important; font-size: 28px; }\n  .card { background: cornsilk; padding: 12px; margin: 8px 0; }\n  .card { background: cornsilk; padding: 12px; margin: 8px 0; border-radius: 0; }\n  .card img { width: 400px; }\n  a:focus { outline: none; }\n</style>\n<div class="page" id="main">\n  <nav><a href="#menu">Menu</a><a href="#order">Order</a><a href="#about">About</a></nav>\n  <h1 class="title">Kavi Tea Kadai</h1>\n  <div class="card" id="special"><img src="lessons/img/tea.svg"><p>Today: ginger tea</p></div>\n  <div class="card" id="special"><p>Open 6 AM to 10 PM</p></div>\n</div>';

const SPEC = 'Design spec (no code given, build it your way):\n```\n┌──────────────────────────────────────────┐\n│ Kavi Tea Kadai              Menu  Order  │  ← header: name left, nav right\n├──────────────────────────────────────────┤\n│        Fresh tea, every morning          │  ← hero: centred text, warm background\n│              [ Order now ]               │\n├──────────────────────────────────────────┤\n│ ┌────────┐  ┌────────┐  ┌────────┐       │  ← 3 feature cards side by side\n│ │ Hot    │  │ Fresh  │  │ Cheap  │       │     (stacked on a 360px phone)\n│ └────────┘  └────────┘  └────────┘       │\n├──────────────────────────────────────────┤\n│ © Kavi Tea Kadai                         │  ← footer\n└──────────────────────────────────────────┘\n```\nClass names the checker looks for: `header`, `nav`, `.hero` (with a heading and a `button`), `.features` with 3 `.feature` children, `footer`.';

export const CSS_PROJECTS = [
  {
    id: 'css-c19-portfolio', track: 'css', type: 'html-code', difficulty: 'hard', level: 'mastery', concepts: ['semantic structure', 'typography', 'flexbox', 'responsive', 'navigation', 'focus-visible'],
    title: 'Project: Personal Portfolio',
    whyMatters: 'Your own portfolio is the first thing employers open. Build it from scratch: HTML and CSS, your decisions.',
    prompt: 'Brief: a one-page portfolio for yourself. Write the HTML **and** CSS.\n- `header` with your name (`h1`) and a `nav` of at least 3 links in **one row** on a laptop\n- `main` with at least 2 `section`s (about, projects...)\n- a `footer`\n- readable text (contrast 4.5:1), visible keyboard focus on links\n- no sideways scroll on a 360px phone',
    starterCode: VP + '<style>\n  /* your CSS */\n</style>\n<!-- your HTML -->',
    solutionCode: VP + '<style>\n  * { box-sizing: border-box; }\n  body { margin: 0; font-family: system-ui, sans-serif; line-height: 1.6; color: #222; }\n  header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; padding: 16px; background: #2b1d10; color: white; }\n  header h1 { margin: 0; font-size: clamp(1.25rem, 4vw, 2rem); }\n  nav { display: flex; gap: 16px; }\n  nav a { color: white; }\n  :focus-visible { outline: 3px solid orange; outline-offset: 2px; }\n  main { max-width: 60rem; margin: 0 auto; padding: 16px; }\n  footer { padding: 16px; text-align: center; }\n</style>\n<header>\n  <h1>Dhanya R</h1>\n  <nav><a href="#about">About</a><a href="#work">Work</a><a href="#contact">Contact</a></nav>\n</header>\n<main>\n  <section id="about"><h2>About</h2><p>I build fast, accessible websites.</p></section>\n  <section id="work"><h2>Work</h2><p>Kavi Tea Kadai website.</p></section>\n</main>\n<footer id="contact">© 2026 Dhanya R</footer>',
    testCases: [
      T('Page structure: header, nav, main with 2+ sections, footer', [{ type: 'exists', selector: 'header h1' }, { type: 'count', selector: 'nav a', min: 3 }, { type: 'count', selector: 'main section', min: 2 }, { type: 'exists', selector: 'footer' }]),
      T('Nav links sit in one row on a laptop', [{ type: 'sameRow', selector: 'nav a:first-of-type', other: 'nav a:last-of-type' }]),
      T('Readable text', [{ type: 'contrast', selector: 'main p', min: 4.5 }]),
      T('Visible keyboard focus', [{ type: 'focusVisible', selector: 'nav a' }]),
      T('No sideways scroll on a 360px phone', [{ type: 'fits', width: 360 }])
    ],
    hints: ['Start with the HTML skeleton (HTML track, Chapter 5), then style top to bottom.', 'Header: flex + space-between + flex-wrap. Main: max-width + margin auto.'],
    explanation: 'A semantic skeleton plus a flex header, a readable centred column, a focus style and a wrap-friendly nav is a complete, professional portfolio base.'
  },
  {
    id: 'css-c19-catalogue', track: 'css', type: 'html-code', difficulty: 'hard', level: 'mastery', concepts: ['grid', 'responsive', 'object-fit', 'aspect-ratio', 'focus-visible', 'layout'],
    title: 'Project: Product Catalogue',
    whyMatters: 'Product grids are the heart of every shop. Getting them right on every screen is daily e-commerce work.',
    prompt: 'Brief: style the menu catalogue.\n- 3 or more columns on a laptop, at most 2 on a 360px phone, no sideways scroll\n- every photo the same shape, not squashed\n- all "Add to cart" buttons line up across a row\n- a visible keyboard focus on buttons',
    starterCode: VP + '<style>\n  /* your CSS */\n</style>\n<section class="catalogue">\n' + PRODUCTS + '\n</section>',
    solutionCode: VP + '<style>\n  * { box-sizing: border-box; }\n  body { margin: 0; font-family: system-ui, sans-serif; }\n  .catalogue { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(150px, 100%), 1fr)); gap: 12px; padding: 12px; }\n  .product { display: flex; flex-direction: column; background: #fffaf0; border-radius: 12px; padding: 10px; box-shadow: 0 2px 8px rgb(0 0 0 / 8%); }\n  .product img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 8px; }\n  .product h3 { margin: 8px 0 0; font-size: 1rem; }\n  .product button { margin-top: auto; min-height: 44px; font: inherit; background: saddlebrown; color: white; border: 0; border-radius: 8px; }\n  .product button:focus-visible { outline: 3px solid orange; outline-offset: 2px; }\n</style>\n<section class="catalogue">\n' + PRODUCTS + '\n</section>',
    testCases: [
      T('3+ columns on a laptop', [{ type: 'gridCols', selector: '.catalogue', min: 3 }]),
      T('At most 2 columns and no sideways scroll on a phone', [{ type: 'gridCols', selector: '.catalogue', max: 2, width: 360 }, { type: 'fits', width: 360 }]),
      T('Photos share one shape and are not squashed', [{ type: 'notStyle', selector: '.product img', prop: 'aspect-ratio', value: 'auto' }, { type: 'style', selector: '.product img', prop: 'object-fit', value: 'cover' }]),
      T('Buttons line up in each row', [{ type: 'sameTop', selector: '.product:nth-child(-n+3) button' }]),
      T('Buttons show keyboard focus', [{ type: 'focusVisible', selector: '.product button' }])
    ],
    hints: ['Grid with `repeat(auto-fit, minmax(...))` handles every width.', 'Make each product a column flex box and push the button down with `margin-top: auto`.'],
    explanation: 'auto-fit + minmax gives responsive columns without breakpoints, aspect-ratio + object-fit tames real photos, and a column flex with margin-top: auto aligns the buttons whatever the title length.'
  },
  {
    id: 'css-c19-dashboard', track: 'css', type: 'html-code', difficulty: 'hard', level: 'mastery', concepts: ['grid', 'variables', 'tokens', 'responsive', 'accessible tables', 'overflow', 'layout'],
    title: 'Project: Sales Dashboard',
    whyMatters: 'Dashboards mix cards, tables and dense data. They are the classic test of layout and overflow skills.',
    prompt: 'Brief: style Kavi\'s sales dashboard.\n- design tokens: at least one custom property on `:root`, used by the CSS\n- the 4 KPI cards: 4 in a row on a laptop, 2 or fewer per row on a 360px phone\n- the wide table must not make the **page** scroll sideways on a phone: let it scroll inside `.table-wrap`\n- KPI values readable (contrast 4.5:1)',
    starterCode: DASH.replace('<header', '<style>\n  /* your CSS */\n</style>\n<header'),
    solutionCode: DASH.replace('<header', '<style>\n  :root { --brand: #5b3a1e; --surface: #fffaf0; --space: 12px; }\n  * { box-sizing: border-box; }\n  body { margin: 0; font-family: system-ui, sans-serif; }\n  .top { background: var(--brand); color: white; padding: var(--space); }\n  .top h1 { margin: 0; }\n  .dash { padding: var(--space); display: grid; gap: var(--space); }\n  .kpis { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space); }\n  @media (min-width: 700px) { .kpis { grid-template-columns: repeat(4, 1fr); } }\n  .kpi { background: var(--surface); border-radius: 10px; padding: var(--space); }\n  .kpi .label { margin: 0; color: #555; }\n  .kpi .value { margin: 0; font-size: 1.5rem; font-weight: 700; color: #222; }\n  .table-wrap { overflow-x: auto; }\n  table { border-collapse: collapse; min-width: 560px; width: 100%; }\n  th, td { border-bottom: 1px solid #ddd; padding: 8px; text-align: left; }\n</style>\n<header'),
    testCases: [
      T('Tokens on :root are used', [{ type: 'match', value: ':root\\s*\\{[^}]*--[\\w-]+\\s*:' }, { type: 'source', value: 'var(--' }]),
      T('4 KPIs in a row on a laptop', [{ type: 'sameTop', selector: '.kpi' }]),
      T('KPIs wrap on a phone', [{ type: 'sameTop', selector: '.kpi', not: true, width: 360, message: 'On a 360px phone, all 4 KPI cards are still in one row. Let them wrap to 2 per row or fewer.' }]),
      T('The page does not scroll sideways on a phone', [{ type: 'fits', width: 360 }]),
      T('The table can scroll inside its wrapper', [{ type: 'style', selector: '.table-wrap', prop: 'overflow-x', value: 'auto' }]),
      T('KPI values are readable', [{ type: 'contrast', selector: '.kpi .value', min: 4.5 }])
    ],
    hints: ['Tokens first: `:root { --brand: ...; --space: 12px; }`.', 'KPIs: a grid with 2 columns by default, 4 inside a min-width media query. The table: `.table-wrap { overflow-x: auto; }`.'],
    explanation: 'Tokens keep the dashboard consistent, the KPI grid adapts to the screen, and wide data scrolls inside its own box so the page never scrolls sideways (WCAG reflow allows that for data tables).'
  },
  {
    id: 'css-c19-register', track: 'css', type: 'html-code', difficulty: 'hard', level: 'mastery', concepts: ['forms', 'accessibility', 'focus-visible', 'validation', 'responsive', 'touch targets'],
    title: 'Project: Registration Form',
    whyMatters: 'Forms are where users give up. Clear labels, focus, error states and big targets decide whether people finish.',
    prompt: 'Brief: style the Tea Club sign-up form.\n- first and last name side by side on a laptop, stacked on a 360px phone\n- every input shows a visible focus ring, and is at least 44px tall\n- invalid fields get a visible style (use `:invalid` or `:user-invalid`)\n- the error text is readable (4.5:1) and the submit button is at least 44 × 44px\n- no sideways scroll on a phone',
    starterCode: FORM.replace('<form', '<style>\n  /* your CSS */\n</style>\n<form'),
    solutionCode: FORM.replace('<form', '<style>\n  * { box-sizing: border-box; }\n  body { margin: 0; font-family: system-ui, sans-serif; }\n  .reg { max-width: 36rem; margin: 0 auto; padding: 16px; display: grid; gap: 12px; }\n  .row { display: grid; gap: 12px; }\n  @media (min-width: 600px) { .row { grid-template-columns: 1fr 1fr; } }\n  label { display: block; font-weight: 600; margin-bottom: 4px; }\n  input { width: 100%; min-height: 44px; font: inherit; padding: 8px 10px; border: 2px solid #777; border-radius: 8px; }\n  input:focus-visible { outline: 3px solid darkorange; outline-offset: 2px; }\n  input:invalid { border-color: #b00020; }\n  .error { color: #b00020; margin: 4px 0 0; }\n  button { min-height: 44px; min-width: 44px; padding: 0 20px; font: inherit; background: saddlebrown; color: white; border: 0; border-radius: 8px; }\n  button:focus-visible { outline: 3px solid darkorange; outline-offset: 2px; }\n</style>\n<form'),
    testCases: [
      T('Names side by side on a laptop', [{ type: 'sameRow', selector: '#first', other: '#last' }]),
      T('Names stacked on a phone', [{ type: 'sameRow', selector: '#first', other: '#last', not: true, width: 360, message: 'On a 360px phone the name fields are still side by side. Stack them.' }]),
      T('Inputs are 44px tall and show focus', [{ type: 'minSize', selector: 'input', min: 44 }, { type: 'focusVisible', selector: '#email' }]),
      T('Invalid fields are styled', [{ type: 'match', value: ':(user-)?invalid' }]),
      T('Readable error, big button', [{ type: 'contrast', selector: '.error', min: 4.5 }, { type: 'minSize', selector: 'button', min: 44 }]),
      T('No sideways scroll on a phone', [{ type: 'fits', width: 360 }])
    ],
    hints: ['A `.row` grid with one column by default and two inside `@media (min-width: 600px)`.', '`input { min-height: 44px; }`, `input:focus-visible { outline: ... }`, `input:invalid { border-color: ... }`'],
    explanation: 'Stacked fields on phones, clear focus, real error colours with text, and 44px targets make the form usable for everyone. Remember: browser validation styles help users, but the server must still check the data.'
  },
  {
    id: 'css-c19-news', track: 'css', type: 'html-code', difficulty: 'hard', level: 'mastery', concepts: ['grid', 'typography', 'responsive', 'images', 'readability', 'layout'],
    title: 'Project: Responsive News Article',
    whyMatters: 'Reading layouts are about comfort: line length, rhythm and images that behave on every screen.',
    prompt: 'Brief: style the news page.\n- laptop: the story and the "Most read" aside **side by side**; phone (360px): aside **below** the story\n- story paragraphs limited to a comfortable line length (a `max-width` in `ch` or `rem`)\n- a fluid headline with `clamp()`\n- the photo never overflows; no sideways scroll on a phone',
    starterCode: NEWS.replace('<div class="layout">', '<style>\n  /* your CSS */\n</style>\n<div class="layout">'),
    solutionCode: NEWS.replace('<div class="layout">', '<style>\n  * { box-sizing: border-box; }\n  body { margin: 0; font-family: Georgia, serif; line-height: 1.7; color: #222; }\n  .layout { display: grid; gap: 24px; padding: 16px; max-width: 70rem; margin: 0 auto; }\n  @media (min-width: 800px) { .layout { grid-template-columns: minmax(0, 1fr) 16rem; } }\n  .story h1 { font-size: clamp(1.6rem, 4vw, 2.6rem); line-height: 1.2; }\n  .story p { max-width: 65ch; }\n  .story img { max-width: 100%; height: auto; display: block; }\n  .side { font-family: system-ui, sans-serif; }\n</style>\n<div class="layout">'),
    testCases: [
      T('Story and aside side by side on a laptop', [{ type: 'sameRow', selector: '.story', other: '.side' }]),
      T('Aside below the story on a phone', [{ type: 'sameRow', selector: '.story', other: '.side', not: true, width: 360, message: 'On a 360px phone the aside is still beside the story. Put it below.' }]),
      T('Comfortable line length', [{ type: 'rule', selector: 'p', prop: 'max-width', value: 'ch' }]),
      T('Fluid headline', [{ type: 'rule', selector: 'h1', prop: 'font-size', value: 'clamp(' }]),
      T('The photo fits; no sideways scroll on a phone', [{ type: 'noOverflow', selector: '.story' }, { type: 'fits', width: 360 }])
    ],
    hints: ['A grid layout: one column by default, `minmax(0, 1fr) 16rem` inside a media query.', '`p { max-width: 65ch; }`, `h1 { font-size: clamp(1.6rem, 4vw, 2.6rem); }`, `img { max-width: 100%; height: auto; }`'],
    explanation: 'Content decides the layout: one column until there is room for a sidebar, lines around 60-70 characters, a fluid headline and fluid images.'
  },
  {
    id: 'css-c19-library', track: 'css', type: 'html-code', difficulty: 'hard', level: 'mastery', concepts: ['architecture', 'variables', 'tokens', 'BEM', 'themes', 'contrast', 'accessibility'],
    title: 'Project: Themeable Component Library',
    whyMatters: 'Design systems power every big product. Tokens + components + themes is how teams keep hundreds of screens consistent.',
    prompt: 'Brief: build a tiny component library with a light and a dark theme.\n- define colour **tokens** on `:root` and use them (`var(--...)`) in the components\n- `.theme-dark` only **redefines the tokens**; the component rules stay the same\n- `.btn`, `.btn--primary`, `.btn--ghost`, `.card`, `.alert--warning` styled with single classes (no ids, no `!important`)\n- text passes 4.5:1 contrast in **both** themes; buttons show keyboard focus',
    starterCode: '<style>\n  /* tokens, then components, then the dark theme */\n</style>\n' + LIB,
    solutionCode: '<style>\n  :root { --bg: #fffaf0; --text: #2b1d10; --brand: #8b4513; --on-brand: #ffffff; --surface: #ffffff; --warn-bg: #fff3cd; --warn-text: #5c4400; }\n  .theme-dark { --bg: #1d1712; --text: #f3e9dc; --brand: #f0b27a; --on-brand: #1d1712; --surface: #2a221b; --warn-bg: #3d3000; --warn-text: #ffe08a; }\n  .demo { background: var(--bg); color: var(--text); padding: 16px; display: grid; gap: 10px; font-family: system-ui, sans-serif; }\n  .btn { font: inherit; padding: 10px 16px; border-radius: 8px; border: 2px solid var(--brand); min-height: 44px; }\n  .btn--primary { background: var(--brand); color: var(--on-brand); }\n  .btn--ghost { background: transparent; color: var(--text); }\n  .btn:focus-visible { outline: 3px solid var(--text); outline-offset: 2px; }\n  .card { background: var(--surface); color: var(--text); padding: 12px; border-radius: 10px; }\n  .alert--warning { background: var(--warn-bg); color: var(--warn-text); padding: 10px; border-radius: 8px; }\n</style>\n' + LIB,
    testCases: [
      T('Tokens on :root, used by components', [{ type: 'match', value: ':root\\s*\\{[^}]*--[\\w-]+\\s*:' }, { type: 'rule', selector: '.btn--primary', prop: 'background', value: 'var(--' }]),
      T('The dark theme only redefines tokens', [{ type: 'match', value: '\\.theme-dark\\s*\\{\\s*--' }]),
      T('Light theme text passes contrast', [{ type: 'contrast', selector: '.demo:not(.theme-dark) .btn--primary', min: 4.5 }, { type: 'contrast', selector: '.demo:not(.theme-dark) .card p', min: 4.5 }, { type: 'contrast', selector: '.demo:not(.theme-dark) .alert--warning', min: 4.5 }]),
      T('Dark theme text passes contrast', [{ type: 'contrast', selector: '.theme-dark .btn--primary', min: 4.5 }, { type: 'contrast', selector: '.theme-dark .card p', min: 4.5 }, { type: 'contrast', selector: '.theme-dark .alert--warning', min: 4.5 }]),
      T('Buttons show focus; no !important', [{ type: 'focusVisible', selector: '.btn--ghost' }, { type: 'notSource', value: '!important' }])
    ],
    hints: ['Write every colour once, as a token. Components only ever use `var(--...)`.', 'The dark theme block contains only `--token: value;` lines.'],
    explanation: 'Because components only read tokens, a theme is just a new set of token values. Check contrast in every theme: dark mode needs lighter brand colours, not the same ones.'
  },
  {
    id: 'css-c19-broken', track: 'css', type: 'html-code', difficulty: 'hard', level: 'mastery', concepts: ['debugging', 'refactoring', 'accessibility', 'specificity', 'responsive', 'review'],
    title: 'Project: Broken Website Rescue',
    whyMatters: 'Most real jobs start with someone else\'s broken code. Finding root causes, not patching symptoms, is the skill.',
    prompt: 'Brief: this page "works on the developer\'s laptop". Fix it properly. There are problems in the HTML **and** the CSS: invalid HTML, cascade fights, duplicated CSS, a broken layout on phones, overflowing images and accessibility failures. Read the reviewer check and the test messages, investigate each in DevTools, then fix the cause.',
    starterCode: BROKEN,
    solutionCode: VP + '<style>\n  * { box-sizing: border-box; }\n  .page { max-width: 900px; margin: 0 auto; }\n  nav { display: flex; gap: 10px; background: #333; padding: 8px; }\n  nav a { color: #fff; }\n  :focus-visible { outline: 3px solid orange; outline-offset: 2px; }\n  .title { color: saddlebrown; font-size: 28px; }\n  .card { background: cornsilk; padding: 12px; margin: 8px 0; border-radius: 0; }\n  .card img { max-width: 100%; height: auto; }\n</style>\n<div class="page" id="main">\n  <nav><a href="#menu">Menu</a><a href="#order">Order</a><a href="#about">About</a></nav>\n  <h1 class="title">Kavi Tea Kadai</h1>\n  <div class="card" id="special"><img src="lessons/img/tea.svg" alt="A glass of ginger tea"><p>Today: ginger tea</p></div>\n  <div class="card" id="hours"><p>Open 6 AM to 10 PM</p></div>\n</div>',
    testCases: [
      T('No sideways scroll on a 360px phone', [{ type: 'fits', width: 360 }]),
      T('The photo stays inside its card', [{ type: 'noOverflow', selector: '.card' }]),
      T('Nav links readable, in HTML order, with focus', [{ type: 'contrast', selector: 'nav a', min: 4.5 }, { type: 'notStyle', selector: 'nav', prop: 'flex-direction', value: 'row-reverse' }, { type: 'focusVisible', selector: 'nav a' }]),
      T('The title is saddlebrown, without !important', [{ type: 'style', selector: '.title', prop: 'color', value: 'rgb(139, 69, 19)' }, { type: 'notSource', value: '!important' }]),
      T('The duplicated .card rule is merged', [{ type: 'match', value: '^(?![\\s\\S]*\\.card\\s*\\{[\\s\\S]*\\.card\\s*\\{)', message: 'There are still two separate .card { } rules. Merge them into one.' }])
    ],
    hints: ['Start with the reviewer check: it lists the HTML problems (ids, alt text).', 'Then go test by test: Tab through the nav, shrink to 360px, look for crossed-out rules in DevTools.'],
    explanation: 'Each fix removes a root cause: max-width instead of width, a fluid image, HTML order instead of row-reverse, readable link colour, a focus style, one class instead of an id fight with !important, one merged .card rule, unique ids and real alt text.'
  },
  {
    id: 'css-c19-design', track: 'css', type: 'html-code', difficulty: 'hard', level: 'mastery', concepts: ['layout', 'flexbox', 'grid', 'responsive', 'semantic structure', 'architecture'],
    title: 'Project: Design to Code',
    whyMatters: 'Turning a design into code without step-by-step instructions is what front-end developers do every day.',
    prompt: SPEC + '\n\nAlso: works on a 360px phone (no sideways scroll), and the button shows keyboard focus.',
    starterCode: VP + '<style>\n</style>\n',
    solutionCode: VP + '<style>\n  * { box-sizing: border-box; }\n  body { margin: 0; font-family: system-ui, sans-serif; line-height: 1.5; }\n  header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; padding: 12px 16px; background: #2b1d10; color: white; }\n  header h1 { margin: 0; font-size: 1.25rem; }\n  nav { display: flex; gap: 12px; }\n  nav a { color: white; }\n  .hero { text-align: center; padding: 40px 16px; background: linear-gradient(135deg, #f6e3c5, #e9c18f); }\n  .hero button { min-height: 44px; padding: 0 20px; font: inherit; background: saddlebrown; color: white; border: 0; border-radius: 8px; }\n  :focus-visible { outline: 3px solid darkorange; outline-offset: 2px; }\n  .features { display: grid; grid-template-columns: 1fr; gap: 12px; padding: 16px; }\n  @media (min-width: 600px) { .features { grid-template-columns: repeat(3, 1fr); } }\n  .feature { background: cornsilk; padding: 12px; border-radius: 10px; }\n  footer { padding: 16px; text-align: center; }\n</style>\n<header>\n  <h1>Kavi Tea Kadai</h1>\n  <nav><a href="#menu">Menu</a><a href="#order">Order</a></nav>\n</header>\n<main>\n  <section class="hero"><h2>Fresh tea, every morning</h2><button>Order now</button></section>\n  <section class="features"><div class="feature">Hot</div><div class="feature">Fresh</div><div class="feature">Cheap</div></section>\n</main>\n<footer>© Kavi Tea Kadai</footer>',
    testCases: [
      T('Header: name left, nav right, in one row', [{ type: 'exists', selector: 'header nav' }, { type: 'sameRow', selector: 'header > :first-child', other: 'header nav' }]),
      T('Hero text and button are centred', [{ type: 'exists', selector: '.hero button' }, { type: 'style', selector: '.hero', prop: 'text-align', value: 'center' }]),
      T('3 features side by side on a laptop', [{ type: 'count', selector: '.features > .feature', min: 3 }, { type: 'sameTop', selector: '.feature' }]),
      T('Features stacked on a phone', [{ type: 'sameTop', selector: '.feature', not: true, width: 360, message: 'On a 360px phone the features are still side by side. Stack them.' }]),
      T('Footer, focus, no sideways scroll', [{ type: 'exists', selector: 'footer' }, { type: 'focusVisible', selector: '.hero button' }, { type: 'fits', width: 360 }])
    ],
    hints: ['Sketch the boxes first: which are rows (flex) and which are a grid of cards?', 'Header: flex + space-between. Features: a 1-column grid, 3 columns in a media query.'],
    explanation: 'Reading a design means naming its boxes and their relationships before writing CSS. The checks accept any technique that produces the right layout at both widths.'
  }
];
