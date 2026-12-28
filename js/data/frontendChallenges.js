/**
 * Hands-on frontend exercises: the learner writes a real page and the checker looks at the
 * page they built (type "html-code", graded by js/engine/htmlgrader.js).
 * Ids follow <track>-c<chapter>-<topic> so the track page can group them by chapter.
 */

const T = (description, checks) => ({ input: [], expected: true, description, checks });

import { CSS_MORE } from './cssMore.js';
import { CSS_P1 } from './cssP1.js';
import { CSS_PROJECTS } from './cssProjects.js';
import { CSS_P3 } from './cssP3.js';
import { JS_P1 } from './jsP1.js';
import { JS_P2 } from './jsP2.js';
import { TS_P1 } from './tsP1.js';
import { TS_P2 } from './tsP2.js';
import { REACT_P1 } from './reactP1.js';
import { REACT_P2 } from './reactP2.js';
import { HTML_LABS } from './labs/html.js';
import { CSS_LABS } from './labs/css.js';
import { JS_LABS } from './labs/js.js';
import { TS_LABS } from './labs/ts.js';
import { REACT_LABS } from './labs/react.js';

export const FRONTEND_CHALLENGES = [
  {
    id: 'html-c1-hello', track: 'html', type: 'html-code', difficulty: 'easy', concepts: ['tags', 'page skeleton'],
    title: 'Hello, Kadai',
    whyMatters: 'Every web page in the world starts with this skeleton. Write it once by hand and you will never be confused by it again.',
    prompt: 'Build Kavi\'s first page. Inside the skeleton:\n- set the `<title>` to `Kavi Tea Kadai`\n- add an `<h1>` that says `Kavi Tea Kadai`\n- add a `<p>` that tells the opening time (it must mention `6 AM`)',
    starterCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title></title>\n</head>\n<body>\n  <!-- your heading and paragraph here -->\n</body>\n</html>',
    solutionCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Kavi Tea Kadai</title>\n</head>\n<body>\n  <h1>Kavi Tea Kadai</h1>\n  <p>Open every day from 6 AM.</p>\n</body>\n</html>',
    testCases: [
      T('The tab title is "Kavi Tea Kadai"', [{ type: 'text', selector: 'title', value: 'Kavi Tea Kadai' }]),
      T('There is one main heading with the shop name', [{ type: 'count', selector: 'h1', min: 1, max: 1 }, { type: 'text', selector: 'h1', value: 'Kavi Tea Kadai' }]),
      T('A paragraph gives the opening time', [{ type: 'text', selector: 'body p', value: '6 AM' }])
    ],
    hints: ['The title goes between `<title>` and `</title>` in the head.', 'Write `<h1>...</h1>` and `<p>...</p>` inside `<body>`.'],
    explanation: '`<title>` lives in the `<head>` and names the browser tab. Everything visible goes in the `<body>`: one `<h1>` for the main heading and `<p>` for normal text.'
  },
  {
    id: 'html-c1-bug', track: 'html', type: 'html-code', difficulty: 'easy', concepts: ['closing tags', 'debugging'],
    title: 'Spot the Bug: The Giant Heading',
    whyMatters: 'A missing closing tag is the most common HTML bug, in human and AI-written code alike. Learn to spot it in seconds.',
    prompt: 'Kavi\'s whole page shows up as one giant heading, and the tab title is wrong. Fix the two mistakes so that:\n- the `<h1>` holds only the shop name\n- the paragraphs are normal paragraphs, **not inside** the heading\n- the `<title>` is closed properly and says `Kavi Tea Kadai`',
    starterCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Kavi Tea Kadai\n</head>\n<body>\n  <h1>Kavi Tea Kadai\n  <p>Fresh masala tea from 6 AM.</p>\n  <p>Near Chennai Central.</p>\n</body>\n</html>',
    solutionCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Kavi Tea Kadai</title>\n</head>\n<body>\n  <h1>Kavi Tea Kadai</h1>\n  <p>Fresh masala tea from 6 AM.</p>\n  <p>Near Chennai Central.</p>\n</body>\n</html>',
    testCases: [
      T('The tab title is exactly the shop name', [{ type: 'text', selector: 'title', value: 'Kavi Tea Kadai' }, { type: 'notText', selector: 'title', value: '<' }]),
      T('The heading holds only the shop name', [{ type: 'exists', selector: 'h1' }, { type: 'missing', selector: 'h1 p' }]),
      T('Both paragraphs are normal paragraphs', [{ type: 'count', selector: 'body > p', min: 2 }])
    ],
    hints: ['Look at every opening tag and find its closing partner.', '`<title>` and `<h1>` are both missing their `</...>`.'],
    explanation: 'Without `</title>`, the browser reads everything after it as the title text. Without `</h1>`, the paragraphs end up inside the heading. Every opening tag (except empty ones like `<br>`) needs its closing tag.'
  },
  {
    id: 'html-c2-menu', track: 'html', type: 'html-code', difficulty: 'easy', concepts: ['headings', 'lists'],
    title: 'The Menu Board',
    whyMatters: 'Menus, nav bars, carts and search results are all lists. Getting the list tags right is daily work.',
    prompt: 'Make the menu board: an `<h2>` that says `Menu`, then an **unordered** list with at least 3 items, including `Masala tea`.',
    starterCode: '<h2>Menu</h2>\n<!-- a bullet list of at least 3 items -->\n',
    solutionCode: '<h2>Menu</h2>\n<ul>\n  <li>Masala tea</li>\n  <li>Filter coffee</li>\n  <li>Medu vada</li>\n</ul>',
    testCases: [
      T('There is a "Menu" heading', [{ type: 'text', selector: 'h2', value: 'Menu' }]),
      T('The items are in a bullet list (ul)', [{ type: 'exists', selector: 'ul' }, { type: 'missing', selector: 'ol' }]),
      T('At least 3 list items', [{ type: 'count', selector: 'ul > li', min: 3 }]),
      T('Masala tea is on the menu', [{ type: 'text', selector: 'ul > li', value: 'Masala tea' }])
    ],
    hints: ['A bullet list is `<ul>`, and each item is `<li>`.', 'Every `<li>` must sit inside the `<ul>`.'],
    explanation: 'The order of menu items doesn\'t matter, so it is an unordered list: `<ul>` with one `<li>` per item.'
  },
  {
    id: 'html-c2-steps', track: 'html', type: 'html-code', difficulty: 'easy', concepts: ['ordered lists', 'strong'],
    title: 'Tea Recipe Steps',
    whyMatters: 'Choosing the tag by meaning (order matters) and not by looks is the core HTML habit.',
    prompt: 'Write Kavi\'s tea recipe as a **numbered** list with at least 4 steps. In one step, mark the words `fresh ginger` as important with `<strong>`.',
    starterCode: '<h2>How Kavi makes tea</h2>\n<!-- a numbered list of steps -->\n',
    solutionCode: '<h2>How Kavi makes tea</h2>\n<ol>\n  <li>Boil water with <strong>fresh ginger</strong></li>\n  <li>Add tea powder</li>\n  <li>Add milk and sugar</li>\n  <li>Strain and serve</li>\n</ol>',
    testCases: [
      T('The steps are numbered (ol)', [{ type: 'exists', selector: 'ol' }]),
      T('At least 4 steps', [{ type: 'count', selector: 'ol > li', min: 4 }]),
      T('"fresh ginger" is marked important', [{ type: 'text', selector: 'ol strong', value: 'fresh ginger' }])
    ],
    hints: ['Numbered list = `<ol>`.', 'Put `<strong>fresh ginger</strong>` inside one of the `<li>` items.'],
    explanation: 'Steps must happen in order, so `<ol>` is the right list. `<strong>` marks words as important; the bold look is just how browsers show it.'
  },
  {
    id: 'html-c2-nested', track: 'html', type: 'html-code', difficulty: 'medium', concepts: ['nested lists', 'description lists'],
    title: 'Menu with Sections',
    whyMatters: 'Dropdown menus, categories and FAQs are nested lists and description lists. You will build them all the time.',
    prompt: 'Build a menu with sections:\n- an outer `<ul>` with two items: `Hot drinks` and `Snacks`\n- inside **each** of those `<li>`, a nested `<ul>` with at least 2 items\n- below it, a small FAQ as a `<dl>` with at least one `<dt>` question and its `<dd>` answer',
    starterCode: '<h2>Menu</h2>\n<ul>\n  <li>Hot drinks\n    <!-- nested list here -->\n  </li>\n  <li>Snacks</li>\n</ul>\n<h2>FAQ</h2>\n',
    solutionCode: '<h2>Menu</h2>\n<ul>\n  <li>Hot drinks\n    <ul>\n      <li>Masala tea</li>\n      <li>Filter coffee</li>\n    </ul>\n  </li>\n  <li>Snacks\n    <ul>\n      <li>Medu vada</li>\n      <li>Samosa</li>\n    </ul>\n  </li>\n</ul>\n<h2>FAQ</h2>\n<dl>\n  <dt>Do you deliver?</dt>\n  <dd>Yes, within 1 km.</dd>\n</dl>',
    testCases: [
      T('Two sections in the outer list', [{ type: 'count', selector: 'body > ul > li', min: 2, max: 2 }]),
      T('Each section has its own nested list of 2+ items', [{ type: 'count', selector: 'body > ul > li > ul', min: 2 }, { type: 'count', selector: 'body > ul > li:first-child > ul > li', min: 2 }, { type: 'count', selector: 'body > ul > li:last-child > ul > li', min: 2 }]),
      T('A FAQ with a question and an answer', [{ type: 'exists', selector: 'dl > dt' }, { type: 'exists', selector: 'dl > dd' }])
    ],
    hints: ['The nested `<ul>` goes **inside** the `<li>`, before its `</li>`.', 'FAQ: `<dl><dt>Question</dt><dd>Answer</dd></dl>`'],
    explanation: 'A list inside an `<li>` makes a sub-list: that is how category menus are built. `<dl>` pairs terms (`dt`) with descriptions (`dd`), perfect for FAQs.'
  },
  {
    id: 'html-c3-links', track: 'html', type: 'html-code', difficulty: 'easy', concepts: ['links', 'href'],
    title: 'Find Us',
    whyMatters: 'Links are the "web" in World Wide Web. Phone and map links turn visitors into customers.',
    prompt: 'Add two links:\n1. A map link to `https://www.google.com/maps` that opens in a **new tab** safely (`target="_blank"` and `rel="noopener"`), with the text `Find us on the map`.\n2. A phone link with `href="tel:+919800000000"` and the text `Call Kavi`.',
    starterCode: '<h2>Visit us</h2>\n<p>12, Wall Tax Road, Chennai</p>\n<!-- your two links -->\n',
    solutionCode: '<h2>Visit us</h2>\n<p>12, Wall Tax Road, Chennai</p>\n<p><a href="https://www.google.com/maps" target="_blank" rel="noopener">Find us on the map</a></p>\n<p><a href="tel:+919800000000">Call Kavi</a></p>',
    testCases: [
      T('There is a map link', [{ type: 'attr', selector: 'a', attr: 'href', value: 'google.com/maps' }, { type: 'text', selector: 'a', value: 'Find us on the map' }]),
      T('The map link opens in a new tab safely', [{ type: 'attr', selector: 'a[href*="maps"]', attr: 'target', value: '_blank' }, { type: 'attr', selector: 'a[href*="maps"]', attr: 'rel', value: 'noopener' }]),
      T('There is a phone link', [{ type: 'attr', selector: 'a', attr: 'href', value: 'tel:+919800000000' }, { type: 'text', selector: 'a[href^="tel:"]', value: 'Call Kavi' }])
    ],
    hints: ['A link is `<a href="...">text</a>`.', 'Phone links start with `tel:`.'],
    explanation: '`href` decides where the link goes. `target="_blank"` opens a new tab, and `rel="noopener"` stops the new page from controlling yours.'
  },
  {
    id: 'html-c3-image', track: 'html', type: 'html-code', difficulty: 'easy', concepts: ['images', 'alt', 'figure'],
    title: 'Shop Photo',
    whyMatters: 'Missing alt text is the most common accessibility bug on the web, and it also hurts Google image search.',
    prompt: 'Show the shop photo `kadai.jpg` inside a `<figure>` with a `<figcaption>`. The image needs a useful `alt` (at least 10 characters, describing what it shows) and a `width`.',
    starterCode: '<!-- figure + img + figcaption -->\n',
    solutionCode: '<figure>\n  <img src="kadai.jpg" alt="Kavi pouring tea at the kadai counter" width="320">\n  <figcaption>Our kadai near Chennai Central.</figcaption>\n</figure>',
    testCases: [
      T('The image is kadai.jpg', [{ type: 'attr', selector: 'img', attr: 'src', value: 'kadai.jpg' }]),
      T('The image has a useful alt text', [{ type: 'attr', selector: 'img[alt]:not([alt=""]):not([alt="image"]):not([alt="photo"])', attr: 'alt' }, { type: 'source', value: 'alt="' }]),
      T('The image has a width', [{ type: 'attr', selector: 'img', attr: 'width' }]),
      T('It is a figure with a caption', [{ type: 'exists', selector: 'figure > img' }, { type: 'exists', selector: 'figure > figcaption' }])
    ],
    hints: ['`<img src="kadai.jpg" alt="..." width="320">` has no closing tag.', 'Describe what someone would see, like "Kavi pouring tea at the counter".'],
    explanation: '`alt` is what blind visitors hear and what shows if the image fails. `<figure>` groups the image with its `<figcaption>`.'
  },
  {
    id: 'html-c3-jump', track: 'html', type: 'html-code', difficulty: 'medium', concepts: ['anchor links', 'id', 'target blank', 'WhatsApp link'],
    title: 'Jump Links',
    whyMatters: 'In-page links, contact links and safe new-tab links are on almost every business website.',
    prompt: 'Make a mini contents bar for Kavi\'s long page:\n- links to `#menu` and `#contact` that jump to the sections below (give the headings those `id`s)\n- in the contact section, a WhatsApp link to `https://wa.me/919800000000` that opens in a **new tab safely** (`target` and `rel`)',
    starterCode: '<nav>\n  <!-- links to #menu and #contact -->\n</nav>\n<h2>Menu</h2>\n<p>Tea, coffee, vada.</p>\n<h2>Contact</h2>\n<p><!-- WhatsApp link --></p>',
    solutionCode: '<nav>\n  <a href="#menu">Menu</a> |\n  <a href="#contact">Contact</a>\n</nav>\n<h2 id="menu">Menu</h2>\n<p>Tea, coffee, vada.</p>\n<h2 id="contact">Contact</h2>\n<p><a href="https://wa.me/919800000000" target="_blank" rel="noopener">Chat on WhatsApp</a></p>',
    testCases: [
      T('The nav links to both sections', [{ type: 'exists', selector: 'nav a[href="#menu"]' }, { type: 'exists', selector: 'nav a[href="#contact"]' }]),
      T('The sections have matching ids', [{ type: 'exists', selector: '#menu' }, { type: 'exists', selector: '#contact' }]),
      T('A WhatsApp link opens safely in a new tab', [{ type: 'exists', selector: 'a[href^="https://wa.me/"][target="_blank"]' }, { type: 'attr', selector: 'a[href^="https://wa.me/"]', attr: 'rel', value: 'noopener' }])
    ],
    hints: ['`href="#menu"` jumps to the element with `id="menu"`.', '`<a href="https://wa.me/91..." target="_blank" rel="noopener">`'],
    explanation: 'A `#name` link jumps to the element with that id. `target="_blank"` opens a new tab, and `rel="noopener"` stops the other site from controlling your page.'
  },
  {
    id: 'html-c4-table', track: 'html', type: 'html-code', difficulty: 'medium', concepts: ['tables', 'th', 'td'],
    title: 'Price Table',
    whyMatters: 'Tables with proper header cells are readable by screen readers, spreadsheets and scrapers.',
    prompt: 'Build Kavi\'s price table: a `<caption>`, a header row with `<th>` cells (`Item`, `Small`, `Large`) inside `<thead>`, and at least 2 item rows in `<tbody>`.',
    starterCode: '<table>\n  <!-- caption, thead with th cells, tbody with rows -->\n</table>',
    solutionCode: '<table>\n  <caption>Kavi\'s price list</caption>\n  <thead>\n    <tr><th>Item</th><th>Small</th><th>Large</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>Masala tea</td><td>₹12</td><td>₹20</td></tr>\n    <tr><td>Filter coffee</td><td>₹15</td><td>₹25</td></tr>\n  </tbody>\n</table>',
    testCases: [
      T('The table has a caption', [{ type: 'exists', selector: 'table > caption' }]),
      T('Header cells are th inside thead', [{ type: 'count', selector: 'thead th', min: 3 }, { type: 'text', selector: 'thead th', value: 'Item' }]),
      T('At least 2 item rows', [{ type: 'count', selector: 'tbody tr', min: 2 }, { type: 'count', selector: 'tbody td', min: 6 }])
    ],
    hints: ['Header row: `<thead><tr><th>Item</th>...</tr></thead>`.', 'Each item row: `<tr><td>...</td><td>...</td><td>...</td></tr>` inside `<tbody>`.'],
    explanation: '`<th>` marks header cells so tools know what each column means. `<thead>` and `<tbody>` split the table into its top and main parts.'
  },
  {
    id: 'html-c4-bug', track: 'html', type: 'html-code', difficulty: 'medium', concepts: ['th', 'scope', 'caption', 'debugging'],
    title: 'Spot the Bug: Fake Headers',
    whyMatters: 'Tables that only look right are a common accessibility bug. Screen readers need real header cells.',
    prompt: 'This table *looks* fine, but the headers are just bold `<td>` cells, so screen readers can\'t tell headers from data. Fix it:\n- use real `<th scope="col">` cells for the top row\n- remove the fake `<b>` headers\n- add a `<caption>`',
    starterCode: '<style>\n  th, td { border: 1px solid #999; padding: 4px 8px; }\n</style>\n<table>\n  <tr>\n    <td><b>Item</b></td>\n    <td><b>Small</b></td>\n    <td><b>Large</b></td>\n  </tr>\n  <tr><td>Masala tea</td><td>₹12</td><td>₹20</td></tr>\n  <tr><td>Filter coffee</td><td>₹15</td><td>₹25</td></tr>\n</table>',
    solutionCode: '<style>\n  th, td { border: 1px solid #999; padding: 4px 8px; }\n</style>\n<table>\n  <caption>Kavi\'s price list</caption>\n  <tr>\n    <th scope="col">Item</th>\n    <th scope="col">Small</th>\n    <th scope="col">Large</th>\n  </tr>\n  <tr><td>Masala tea</td><td>₹12</td><td>₹20</td></tr>\n  <tr><td>Filter coffee</td><td>₹15</td><td>₹25</td></tr>\n</table>',
    testCases: [
      T('The top row uses real column headers', [{ type: 'count', selector: 'th[scope="col"]', min: 3 }]),
      T('No fake bold headers left', [{ type: 'missing', selector: 'td b' }]),
      T('The table has a caption', [{ type: 'exists', selector: 'table > caption' }])
    ],
    hints: ['Change `<td><b>Item</b></td>` to `<th scope="col">Item</th>`.', '`<caption>` goes right after `<table>`.'],
    explanation: '`<th scope="col">` tells assistive tech "this labels the column". A screen reader can then read "Large, Filter coffee, ₹25" instead of three unrelated numbers.'
  },
  {
    id: 'html-c5-zones', track: 'html', type: 'html-code', difficulty: 'medium', concepts: ['semantic HTML', 'landmarks'],
    title: 'Page Zones',
    whyMatters: 'Semantic zones let screen readers jump straight to the content and help Google understand your page.',
    prompt: 'Turn this "div soup" into meaningful zones: a `<header>` containing the `<h1>` and a `<nav>`, one `<main>` with a `<section>`, and a `<footer>`. Use no `<div>` at all.',
    starterCode: '<div class="top">\n  <h1>Kavi Tea Kadai</h1>\n  <div class="menu-links"><a href="#menu">Menu</a></div>\n</div>\n<div class="content">\n  <div id="menu"><h2>Menu</h2><p>Masala tea, filter coffee.</p></div>\n</div>\n<div class="bottom"><p>Chennai Central</p></div>',
    solutionCode: '<header>\n  <h1>Kavi Tea Kadai</h1>\n  <nav><a href="#menu">Menu</a></nav>\n</header>\n<main>\n  <section id="menu"><h2>Menu</h2><p>Masala tea, filter coffee.</p></section>\n</main>\n<footer><p>Chennai Central</p></footer>',
    testCases: [
      T('A header holds the h1 and a nav', [{ type: 'exists', selector: 'header h1' }, { type: 'exists', selector: 'header nav a' }]),
      T('Exactly one main, with a section', [{ type: 'count', selector: 'main', min: 1, max: 1 }, { type: 'exists', selector: 'main section h2' }]),
      T('There is a footer', [{ type: 'exists', selector: 'footer' }]),
      T('No div soup left', [{ type: 'missing', selector: 'div' }])
    ],
    hints: ['Swap each `<div>` for the tag that says what the zone is.', 'Remember to change the closing tags too.'],
    explanation: 'Each zone now has a tag that says what it is. On screen nothing changes, but screen readers, search engines and AI tools can now find the header, the menu and the main content.'
  },
  {
    id: 'html-c5-article', track: 'html', type: 'html-code', difficulty: 'medium', concepts: ['article', 'time', 'aside', 'semantic HTML'],
    title: 'Blog Post Card',
    whyMatters: 'Blog posts, news and product cards are articles. Marking them right helps Google show dates and titles in results.',
    prompt: 'Kavi writes a blog post. Mark it up properly:\n- an `<article>` with an `<h2>` title\n- the date inside a `<time>` with a `datetime` attribute (like `2026-12-01`)\n- at least one paragraph\n- an `<aside>` (outside the article) with a related tip',
    starterCode: '<main>\n  <!-- article here -->\n\n  <!-- aside here -->\n</main>',
    solutionCode: '<main>\n  <article>\n    <h2>Why our ginger tea is famous</h2>\n    <p>By Kavi · <time datetime="2026-12-01">1 Dec 2026</time></p>\n    <p>Kavi crushes fresh ginger for every pot.</p>\n  </article>\n  <aside>\n    <h3>Tip</h3>\n    <p>Ask for extra ginger on rainy days.</p>\n  </aside>\n</main>',
    testCases: [
      T('An article with a heading', [{ type: 'exists', selector: 'article h2' }]),
      T('A machine-readable date', [{ type: 'attr', selector: 'article time', attr: 'datetime' }]),
      T('The article has text', [{ type: 'exists', selector: 'article p' }]),
      T('A related aside outside the article', [{ type: 'exists', selector: 'aside' }, { type: 'missing', selector: 'article aside' }])
    ],
    hints: ['`<time datetime="2026-12-01">1 Dec 2026</time>`', 'The `<aside>` goes after `</article>`, still inside `<main>`.'],
    explanation: '`<article>` marks content that stands on its own. `<time datetime>` gives a date machines can read. `<aside>` holds related extras.'
  },
  {
    id: 'html-c5-refactor', track: 'html', type: 'html-code', difficulty: 'hard', concepts: ['refactoring', 'semantic HTML', 'landmarks'],
    title: 'Refactor the Div Soup',
    whyMatters: 'Real jobs are mostly improving existing code. Turning div soup into meaningful HTML is a classic refactor.',
    prompt: 'This page works but is made only of `<div>`s. Refactor it **without changing what it shows**:\n- the top becomes a `<header>` with the title as `<h1>`\n- the links become a `<nav>` with a list\n- the content becomes `<main>`, and each blog post an `<article>` with an `<h2>`\n- the bottom becomes a `<footer>`\n- the clickable "Order" div becomes a real `<button>`',
    starterCode: '<div class="top">\n  <div class="title">Kavi Tea Kadai</div>\n  <div class="links">\n    <a href="#menu">Menu</a>\n    <a href="#blog">Blog</a>\n  </div>\n</div>\n<div class="content">\n  <div class="post">\n    <div class="post-title">Why our ginger tea is famous</div>\n    <div>Fresh ginger in every pot.</div>\n  </div>\n  <div class="post">\n    <div class="post-title">Our new vada</div>\n    <div>Crispy outside, soft inside.</div>\n  </div>\n  <div class="order" onclick="order()">Order</div>\n</div>\n<div class="bottom">Chennai Central · 6 AM to 10 PM</div>',
    solutionCode: '<header>\n  <h1>Kavi Tea Kadai</h1>\n  <nav>\n    <ul>\n      <li><a href="#menu">Menu</a></li>\n      <li><a href="#blog">Blog</a></li>\n    </ul>\n  </nav>\n</header>\n<main>\n  <article>\n    <h2>Why our ginger tea is famous</h2>\n    <p>Fresh ginger in every pot.</p>\n  </article>\n  <article>\n    <h2>Our new vada</h2>\n    <p>Crispy outside, soft inside.</p>\n  </article>\n  <button type="button">Order</button>\n</main>\n<footer>\n  <p>Chennai Central · 6 AM to 10 PM</p>\n</footer>',
    testCases: [
      T('A header with the h1 title', [{ type: 'text', selector: 'header h1', value: 'Kavi Tea Kadai' }]),
      T('A nav with a list of the same links', [{ type: 'count', selector: 'nav li a[href]', min: 2 }]),
      T('Main holds two articles, each with an h2', [{ type: 'count', selector: 'main article', min: 2 }, { type: 'count', selector: 'main article > h2', min: 2 }]),
      T('A footer with the address line', [{ type: 'text', selector: 'footer', value: 'Chennai Central' }]),
      T('Order is a real button', [{ type: 'text', selector: 'button', value: 'Order' }, { type: 'missing', selector: 'div[onclick]' }]),
      T('Same content as before', [{ type: 'text', selector: 'main', value: 'Crispy outside' }, { type: 'text', selector: 'main', value: 'Fresh ginger' }])
    ],
    hints: ['Go zone by zone, top to bottom. Keep every piece of text.', 'Each `.post` → `<article>`, each `.post-title` → `<h2>`.'],
    explanation: 'The page looks the same, but now every part says what it is: landmarks for screen readers, an outline from the headings, articles Google can understand, and a button that works with the keyboard.'
  },
  {
    id: 'html-c6-form', track: 'html', type: 'html-code', difficulty: 'medium', concepts: ['forms', 'labels', 'validation'],
    title: 'Order Form',
    whyMatters: 'Every login, signup and checkout is a form. Labels and validation decide whether people can actually use it.',
    prompt: 'Build the online order form:\n- a text input for the name, with a `<label>` connected by `for`/`id`, and `required`\n- a `<select>` named `drink` with at least 2 `<option>`s, also with a label\n- radio buttons named `size` for `small` and `large`\n- a submit `<button>`',
    starterCode: '<form>\n  <!-- name, drink, size, button -->\n</form>',
    solutionCode: '<form>\n  <label for="name">Your name</label>\n  <input id="name" name="name" required>\n\n  <label for="drink">Drink</label>\n  <select id="drink" name="drink">\n    <option value="tea">Masala tea</option>\n    <option value="coffee">Filter coffee</option>\n  </select>\n\n  <label><input type="radio" name="size" value="small" checked> Small</label>\n  <label><input type="radio" name="size" value="large"> Large</label>\n\n  <button type="submit">Place order</button>\n</form>',
    testCases: [
      T('The name input has a connected label and is required', [{ type: 'exists', selector: 'label[for="name"]' }, { type: 'exists', selector: 'form input#name[required]' }]),
      T('A labelled drink dropdown with 2+ options', [{ type: 'exists', selector: 'select[name="drink"]' }, { type: 'count', selector: 'select[name="drink"] option', min: 2 }, { type: 'exists', selector: 'label[for="drink"]' }, { type: 'exists', selector: 'select#drink' }]),
      T('Two size radio buttons', [{ type: 'count', selector: 'input[type="radio"][name="size"]', min: 2 }]),
      T('A submit button', [{ type: 'exists', selector: 'form button:not([type="button"])' }])
    ],
    hints: ['`<label for="name">` must match `<input id="name">`.', 'Radio buttons that belong together share the same `name`.'],
    explanation: 'Labels connected with `for`/`id` make inputs usable by everyone. `required` stops empty orders. Radio buttons with the same `name` let you pick only one.'
  },
  {
    id: 'html-c6-rules', track: 'html', type: 'html-code', difficulty: 'medium', concepts: ['validation', 'pattern', 'fieldset', 'textarea'],
    title: 'Phone Number Rules',
    whyMatters: 'Good forms catch mistakes before they are sent. Every signup and checkout uses these attributes.',
    prompt: 'Make Kavi\'s order form check its answers:\n- the phone input is `type="tel"`, `required`, with `pattern="[0-9]{10}"`\n- the cups input is a `number` from `1` to `20`\n- a `<textarea>` for notes with a label\n- put the size radio buttons in a `<fieldset>` with a `<legend>`',
    starterCode: '<form>\n  <label for="phone">Phone</label>\n  <input id="phone" name="phone">\n\n  <label for="cups">Cups</label>\n  <input id="cups" name="cups">\n\n  <label><input type="radio" name="size" value="small"> Small</label>\n  <label><input type="radio" name="size" value="large"> Large</label>\n\n  <button>Place order</button>\n</form>',
    solutionCode: '<form>\n  <label for="phone">Phone</label>\n  <input id="phone" name="phone" type="tel" required pattern="[0-9]{10}">\n\n  <label for="cups">Cups</label>\n  <input id="cups" name="cups" type="number" min="1" max="20">\n\n  <fieldset>\n    <legend>Size</legend>\n    <label><input type="radio" name="size" value="small"> Small</label>\n    <label><input type="radio" name="size" value="large"> Large</label>\n  </fieldset>\n\n  <label for="note">Note</label>\n  <textarea id="note" name="note"></textarea>\n\n  <button>Place order</button>\n</form>',
    testCases: [
      T('Phone is a required 10-digit tel field', [{ type: 'exists', selector: '#phone[type="tel"][required]' }, { type: 'attr', selector: '#phone', attr: 'pattern', value: '{10}' }]),
      T('Cups is a number from 1 to 20', [{ type: 'exists', selector: '#cups[type="number"][min="1"][max="20"]' }]),
      T('A labelled notes box', [{ type: 'exists', selector: 'textarea[id]' }, { type: 'exists', selector: 'label[for]' }]),
      T('The size choices are a group with a title', [{ type: 'exists', selector: 'fieldset legend' }, { type: 'count', selector: 'fieldset input[type="radio"]', min: 2 }])
    ],
    hints: ['`<input id="phone" type="tel" required pattern="[0-9]{10}">`', 'Wrap the two radio labels in `<fieldset><legend>Size</legend> ... </fieldset>`.'],
    explanation: 'type, required, pattern and min/max let the browser stop wrong answers before sending. fieldset + legend tell screen readers which question the radio buttons answer.'
  },
  {
    id: 'html-c7-mani', track: 'html', type: 'html-code', difficulty: 'medium', concepts: ['accessibility', 'debugging'],
    title: 'Fix the Page for Mani',
    whyMatters: 'Finding and fixing accessibility bugs is a skill teams pay for, and a check AI-written code often fails.',
    prompt: 'Spot the bugs! Mani uses a screen reader and cannot use this page. Fix it:\n- the page has no language\n- the image has no alt text\n- the email box has no connected label\n- "Order now" is a `<div>`, not a real button\n- the link says "click here"',
    starterCode: '<!DOCTYPE html>\n<html>\n<head><title>Kavi Tea Kadai</title></head>\n<body>\n  <h1>Kavi Tea Kadai</h1>\n  <img src="tea.jpg">\n  <p>Email</p>\n  <input id="email" type="email">\n  <div class="btn" onclick="order()">Order now</div>\n  <p>For our menu <a href="#menu">click here</a>.</p>\n</body>\n</html>',
    solutionCode: '<!DOCTYPE html>\n<html lang="en">\n<head><title>Kavi Tea Kadai</title></head>\n<body>\n  <h1>Kavi Tea Kadai</h1>\n  <img src="tea.jpg" alt="A glass of masala tea on the counter">\n  <label for="email">Email</label>\n  <input id="email" type="email">\n  <button type="button" class="btn">Order now</button>\n  <p><a href="#menu">See our menu</a>.</p>\n</body>\n</html>',
    testCases: [
      T('The page says its language', [{ type: 'attr', selector: 'html', attr: 'lang' }]),
      T('The image describes itself', [{ type: 'exists', selector: 'img[alt]:not([alt=""])' }]),
      T('The email box has a connected label', [{ type: 'exists', selector: 'label[for="email"]' }]),
      T('Order now is a real button', [{ type: 'text', selector: 'button', value: 'Order now' }, { type: 'missing', selector: 'div[onclick]' }]),
      T('The link text says where it goes', [{ type: 'exists', selector: 'a[href]' }, { type: 'notText', selector: 'a', value: 'click here' }])
    ],
    hints: ['`<html lang="en">`', 'Change `<p>Email</p>` into `<label for="email">Email</label>`.', 'Link text like "See our menu" instead of "click here".'],
    explanation: 'Each fix uses the right tag or attribute: `lang` for the voice, `alt` for the image, a connected `label`, a real `<button>` that works with a keyboard, and link text that makes sense on its own.'
  },
  {
    id: 'html-c8-share', track: 'html', type: 'html-code', difficulty: 'easy', concepts: ['meta description', 'Open Graph', 'favicon'],
    title: 'Share Card',
    whyMatters: 'When your link is shared on WhatsApp or found on Google, these few lines decide whether people click.',
    prompt: 'Make Kavi\'s link look good when shared. In the `<head>` add:\n- a `meta` description\n- `og:title` and `og:description` meta tags\n- a favicon `link` with `rel="icon"`',
    starterCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Kavi Tea Kadai</title>\n  <!-- add the tags here -->\n</head>\n<body>\n  <h1>Kavi Tea Kadai</h1>\n</body>\n</html>',
    solutionCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Kavi Tea Kadai</title>\n  <meta name="description" content="Fresh masala tea near Chennai Central.">\n  <meta property="og:title" content="Kavi Tea Kadai">\n  <meta property="og:description" content="The best ginger tea at Chennai Central.">\n  <link rel="icon" href="favicon.svg">\n</head>\n<body>\n  <h1>Kavi Tea Kadai</h1>\n</body>\n</html>',
    testCases: [
      T('A description for Google', [{ type: 'attr', selector: 'meta[name="description"]', attr: 'content' }]),
      T('Open Graph title and description', [{ type: 'exists', selector: 'meta[property="og:title"][content]' }, { type: 'exists', selector: 'meta[property="og:description"][content]' }]),
      T('A favicon', [{ type: 'exists', selector: 'link[rel="icon"][href]' }])
    ],
    hints: ['`<meta name="description" content="...">`', '`<meta property="og:title" content="...">` and `<link rel="icon" href="favicon.svg">`'],
    explanation: 'Google shows the description under your link. WhatsApp, LinkedIn and others build their preview card from the og: tags. The icon shows on the browser tab.'
  },
  {
    id: 'html-c8-seo', track: 'html', type: 'html-code', difficulty: 'medium', concepts: ['title', 'canonical', 'JSON-LD', 'SEO'],
    title: 'Search-Ready Head',
    whyMatters: 'These tags decide whether a small business shows up when someone nearby searches.',
    prompt: 'Make Kavi\'s page ready for Google. In the `<head>`:\n- a viewport meta tag and a `<title>` that contains `Chennai`\n- a `meta` description\n- a canonical link to `https://kavi.in/`\n- a JSON-LD `<script type="application/ld+json">` whose `@type` is a business type (for example `CafeOrCoffeeShop`) and that has a `"name"`',
    starterCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Home</title>\n</head>\n<body>\n  <h1>Kavi Tea Kadai</h1>\n  <p>Masala tea near Chennai Central.</p>\n</body>\n</html>',
    solutionCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Kavi Tea Kadai – Masala Tea at Chennai Central</title>\n  <meta name="description" content="Fresh ginger tea 50 m from Chennai Central. Open 6 AM to 10 PM.">\n  <link rel="canonical" href="https://kavi.in/">\n  <script type="application/ld+json">\n  {\n    "@context": "https://schema.org",\n    "@type": "CafeOrCoffeeShop",\n    "name": "Kavi Tea Kadai",\n    "telephone": "+91-98000-00000"\n  }\n  </script>\n</head>\n<body>\n  <h1>Kavi Tea Kadai</h1>\n  <p>Masala tea near Chennai Central.</p>\n</body>\n</html>',
    testCases: [
      T('Viewport and a descriptive title', [{ type: 'exists', selector: 'meta[name="viewport"]' }, { type: 'text', selector: 'title', value: 'Chennai' }]),
      T('A description for the search result', [{ type: 'attr', selector: 'meta[name="description"]', attr: 'content' }]),
      T('A canonical URL', [{ type: 'attr', selector: 'link[rel="canonical"]', attr: 'href', value: 'https://kavi.in/' }]),
      T('JSON-LD with a business type and a name', [{ type: 'exists', selector: 'script[type="application/ld+json"]' }, { type: 'text', selector: 'script[type="application/ld+json"]', value: '"@type"' }, { type: 'text', selector: 'script[type="application/ld+json"]', value: '"name"' }])
    ],
    hints: ['`<link rel="canonical" href="https://kavi.in/">`', 'JSON-LD: `<script type="application/ld+json">{ "@context": "https://schema.org", "@type": "CafeOrCoffeeShop", "name": "..." }</script>`'],
    explanation: 'The title and description form the search result, canonical says which URL is the real one, and JSON-LD gives Google facts it can show (name, phone, hours).'
  },
  {
    id: 'html-kc-c8-robots', track: 'html', type: 'mcq', difficulty: 'medium', concepts: ['robots', 'noindex'],
    title: 'Predict: The Vanishing Site',
    whyMatters: 'One forgotten tag can remove a business from Google. Knowing it saves a launch.',
    prompt: 'Kavi\'s live homepage has this in its head. A month later, what happens in Google?',
    code: ['<meta name="robots" content="noindex">'],
    options: [
      { text: 'The page drops out of search results', correct: true },
      { text: 'Nothing: robots tags are only for test servers', correct: false },
      { text: 'The page ranks higher because it is private', correct: false },
      { text: 'Google shows the page without a description', correct: false }
    ],
    hints: ['noindex = "don\'t list me".'],
    explanation: 'noindex tells search engines not to show the page. It is meant for thank-you pages and test sites; left on a live page, the page disappears from search.'
  },
  {
    id: 'html-c9-fast', track: 'html', type: 'html-code', difficulty: 'medium', concepts: ['defer', 'async', 'preconnect', 'lazy loading'],
    title: 'Make It Load Fast',
    whyMatters: 'On slow phone networks, these attributes are the difference between a page that shows and a page people leave.',
    prompt: 'Speed up the page without removing anything:\n- `app.js` must not block: use `defer`\n- `analytics.js` is independent: use `async`\n- add a `preconnect` to `https://fonts.gstatic.com`\n- the **top** photo stays eager (no lazy), the **lower** photo gets `loading="lazy"`\n- both images keep a `width` and `height`',
    starterCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Kavi Tea Kadai</title>\n  <script src="app.js"></script>\n  <script src="analytics.js"></script>\n</head>\n<body>\n  <h1>Kavi Tea Kadai</h1>\n  <img src="hero.webp" alt="Kavi pouring tea">\n  <p>Scroll down for snacks...</p>\n  <img src="vada.webp" alt="Crispy medu vada">\n</body>\n</html>',
    solutionCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Kavi Tea Kadai</title>\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n  <script src="app.js" defer></script>\n  <script src="analytics.js" async></script>\n</head>\n<body>\n  <h1>Kavi Tea Kadai</h1>\n  <img src="hero.webp" alt="Kavi pouring tea" width="1200" height="600" fetchpriority="high">\n  <p>Scroll down for snacks...</p>\n  <img src="vada.webp" alt="Crispy medu vada" width="400" height="300" loading="lazy">\n</body>\n</html>',
    testCases: [
      T('app.js is deferred', [{ type: 'exists', selector: 'script[src="app.js"][defer]' }]),
      T('analytics.js is async', [{ type: 'exists', selector: 'script[src="analytics.js"][async]' }]),
      T('A preconnect to the font server', [{ type: 'attr', selector: 'link[rel="preconnect"]', attr: 'href', value: 'fonts.gstatic.com' }]),
      T('The top photo loads right away, the lower one lazily', [{ type: 'missing', selector: 'img[src="hero.webp"][loading="lazy"]' }, { type: 'exists', selector: 'img[src="vada.webp"][loading="lazy"]' }]),
      T('Both images reserve their space', [{ type: 'count', selector: 'img[width][height]', min: 2 }])
    ],
    hints: ['`<script src="app.js" defer></script>`', 'Lazy-loading the top image makes it slower: only the lower one gets `loading="lazy"`.'],
    explanation: 'defer and async stop scripts from blocking the page. preconnect starts the font server connection early. Lazy-load only what is below the fold, and width/height prevent the page from jumping.'
  },
  {
    id: 'html-kc-c9-order', track: 'html', type: 'mcq', difficulty: 'hard', concepts: ['defer', 'async', 'script order'],
    title: 'Predict: Which Script Runs First?',
    whyMatters: '"Works on my machine, breaks on slow networks" is often a script-order bug.',
    prompt: '`menu.js` uses a function from `lib.js`. Which head makes it work every time?',
    options: [
      { text: '<script src="lib.js" defer></script> then <script src="menu.js" defer></script>', correct: true },
      { text: '<script src="lib.js" async></script> then <script src="menu.js" async></script>', correct: false },
      { text: '<script src="menu.js" defer></script> then <script src="lib.js" defer></script>', correct: false },
      { text: 'Any of these: scripts always run in the order written', correct: false }
    ],
    hints: ['async scripts run whenever they finish downloading.', 'defer keeps the written order.'],
    explanation: 'defer scripts run in the order they appear, after the HTML is parsed. async scripts run as soon as they arrive, so a small menu.js could run before lib.js on some networks.'
  },
  {
    id: 'html-c10-validate', track: 'html', type: 'html-code', difficulty: 'hard', concepts: ['validation', 'debugging', 'nesting'],
    title: 'Fix the Validator Errors',
    whyMatters: 'Reading validator and reviewer feedback, then fixing the first real problem, is how professionals debug HTML.',
    prompt: 'This page has five problems a validator and a reviewer would report. Run the tests: the **Reviewer check** lists them with the reason and the lab to read. Fix them all while keeping the content:\n- the menu must be a proper list of 3 items\n- the photo needs a description\n- ids must be unique\n- the heading levels must not skip',
    starterCode: '<h1>Kavi Tea Kadai</h1>\n<h3 id="menu">Menu</h3>\n<ul>\n  <p>Masala tea</p>\n  <li>Filter coffee</li>\n</ul>\n<li>Medu vada</li>\n<img src="kadai.jpg">\n<h2 id="menu">Visit us</h2>\n<p>Chennai Central</p>',
    solutionCode: '<h1>Kavi Tea Kadai</h1>\n<h2 id="menu">Menu</h2>\n<ul>\n  <li>Masala tea</li>\n  <li>Filter coffee</li>\n  <li>Medu vada</li>\n</ul>\n<img src="kadai.jpg" alt="The kadai counter">\n<h2 id="visit">Visit us</h2>\n<p>Chennai Central</p>',
    testCases: [
      T('The menu is one list of 3 items', [{ type: 'count', selector: 'ul > li', min: 3 }, { type: 'text', selector: 'ul > li', value: 'Medu vada' }]),
      T('The content is all still there', [{ type: 'text', selector: 'body', value: 'Masala tea' }, { type: 'text', selector: 'body', value: 'Visit us' }, { type: 'exists', selector: 'img[src="kadai.jpg"]' }])
    ],
    hints: ['Start with the Reviewer check: it lists each problem and why.', 'Fix one problem, run the tests again. That\'s the professional loop.'],
    explanation: 'A list holds only li elements, every li needs a list, images need alt, ids must be unique and headings go h1 → h2 without skipping. The validator and the reviewer check catch all five.'
  },
  {
    id: 'html-kc-c10-div', track: 'html', type: 'mcq', difficulty: 'hard', concepts: ['parsing', 'error recovery', 'tables'],
    title: 'Predict: Where Does the Div Go?',
    whyMatters: 'Knowing the browser\'s repair rules lets you explain "impossible" layout bugs in seconds.',
    prompt: 'Where does the browser put the text "Today\'s prices"?',
    code: ['<table>', '  <div>Today\'s prices</div>', '  <tr><td>Tea</td><td>₹12</td></tr>', '</table>'],
    options: [
      { text: 'Above the table: a div is not allowed inside a table, so it is moved out', correct: true },
      { text: 'In the first row of the table, as a cell that stretches over all of the columns', correct: false },
      { text: 'It is deleted', correct: false },
      { text: 'Below the table', correct: false }
    ],
    hints: ['Tables only accept table parts (caption, thead, tr...) directly.'],
    explanation: 'The parser "foster-parents" misplaced content in front of the table. Use a <caption> for a table title instead.'
  },
  {
    id: 'html-kc-c10-review', track: 'html', type: 'mcq', difficulty: 'medium', concepts: ['DevTools', 'DOM', 'View Source'],
    title: 'Review: View Source vs Inspect',
    whyMatters: 'Choosing the right tool is half of debugging.',
    prompt: 'A menu built by JavaScript doesn\'t show the vada. You want to see the HTML **as it exists right now** in the page. Which tool?',
    options: [
      { text: 'Inspect / Elements panel (F12): it shows the live DOM', correct: true },
      { text: 'View Source (Ctrl+U): it shows the file from the server', correct: false },
      { text: 'The W3C validator', correct: false },
      { text: 'Re-download the HTML file', correct: false }
    ],
    hints: ['JavaScript changes the DOM, not the original file.'],
    explanation: 'View Source shows the original file, before JavaScript ran. The Elements panel shows the live DOM, including everything scripts added or changed.'
  },
  {
    id: 'html-c11-dialog', track: 'html', type: 'html-code', difficulty: 'medium', concepts: ['dialog', 'popover', 'template'],
    title: 'Confirm Order Dialog',
    whyMatters: 'Pop-ups built from native elements get keyboard support, Esc to close and focus handling for free.',
    prompt: 'Add Kavi\'s pop-ups with native HTML:\n- a `<button>` that opens a `popover` with the id `offers` (use `popovertarget`)\n- a `<dialog id="confirm">` containing a `<form method="dialog">` with **Cancel** and **Confirm** buttons\n- a `<template id="card">` holding an `<article>` with an `<h3>`',
    starterCode: '<h1>Kavi Tea Kadai</h1>\n<!-- offers popover -->\n\n<!-- confirm dialog -->\n\n<!-- card template -->\n',
    solutionCode: '<h1>Kavi Tea Kadai</h1>\n<button type="button" popovertarget="offers">Offers</button>\n<div id="offers" popover>Buy 2 teas, get a vada free!</div>\n\n<dialog id="confirm">\n  <form method="dialog">\n    <p>Confirm your order?</p>\n    <button value="no">Cancel</button>\n    <button value="yes">Confirm</button>\n  </form>\n</dialog>\n\n<template id="card">\n  <article>\n    <h3></h3>\n  </article>\n</template>',
    testCases: [
      T('A button opens the offers popover', [{ type: 'exists', selector: 'button[popovertarget="offers"]' }, { type: 'exists', selector: '#offers[popover]' }]),
      T('A confirm dialog with a dialog form', [{ type: 'exists', selector: 'dialog#confirm form[method="dialog"]' }, { type: 'count', selector: 'dialog#confirm button', min: 2 }, { type: 'text', selector: 'dialog#confirm', value: 'Confirm' }]),
      T('A card template with an article and heading', [{ type: 'exists', selector: 'template#card' }, { type: 'source', value: '<h3' }])
    ],
    hints: ['`<button popovertarget="offers">` + `<div id="offers" popover>`', '`<dialog id="confirm"><form method="dialog"> ... </form></dialog>`'],
    explanation: 'popovertarget opens the popover with no script. form method="dialog" closes the dialog when a button is pressed. template content stays hidden until JavaScript copies it.'
  },
  {
    id: 'html-kc-c11-review', track: 'html', type: 'spot', difficulty: 'medium', concepts: ['custom elements'],
    title: 'Review: The Custom Element Name',
    whyMatters: 'Custom element rules are strict. Spotting the error saves a confusing "it just doesn\'t work".',
    prompt: 'A teammate\'s component never appears. Click the line with the problem.',
    code: ['<menu-list>', '  <teacard name="Masala tea"></teacard>', '</menu-list>', '<script>', '  customElements.define("teacard", class extends HTMLElement {});', '</script>'],
    answerLine: 4,
    hints: ['Custom element names have one required character.'],
    explanation: 'Custom element names must contain a hyphen, so define("teacard") throws an error. Use "tea-card" (and <tea-card> in the HTML).'
  },
  {
    id: 'html-c12-project', track: 'html', type: 'html-code', difficulty: 'hard', concepts: ['semantic HTML', 'lists', 'tables', 'forms', 'links', 'images'],
    title: 'Kavi\'s Kadai Homepage',
    whyMatters: 'A full page built by hand from a plan: the same thing you will later ask AI to do, and need to check.',
    prompt: 'Final project! Build Kavi\'s homepage:\n- `<header>` with the `<h1>` and a `<nav>` linking to `#menu` and `#order`\n- `<main>` with `<section id="menu">` (a list of 3+ items) and `<section id="order">` (a form with a labelled name input and a submit button)\n- a price `<table>` with `<th>` header cells\n- an image with real `alt` text\n- a `<footer>` with a `tel:` link',
    starterCode: '<header>\n  <h1>Kavi Tea Kadai</h1>\n  <nav><!-- links to #menu and #order --></nav>\n</header>\n<main>\n  <section id="menu">\n    <h2>Menu</h2>\n  </section>\n</main>\n<footer>\n</footer>',
    solutionCode: '<header>\n  <h1>Kavi Tea Kadai</h1>\n  <nav><a href="#menu">Menu</a> | <a href="#order">Order</a></nav>\n</header>\n<main>\n  <img src="kadai.jpg" alt="The kadai counter with glasses of tea" width="320">\n  <section id="menu">\n    <h2>Menu</h2>\n    <ul><li>Masala tea</li><li>Filter coffee</li><li>Medu vada</li></ul>\n    <table>\n      <thead><tr><th>Item</th><th>Price</th></tr></thead>\n      <tbody><tr><td>Masala tea</td><td>₹12</td></tr></tbody>\n    </table>\n  </section>\n  <section id="order">\n    <h2>Order</h2>\n    <form>\n      <label for="name">Name</label>\n      <input id="name" name="name" required>\n      <button type="submit">Place order</button>\n    </form>\n  </section>\n</main>\n<footer><p>Chennai Central · <a href="tel:+919800000000">Call Kavi</a></p></footer>',
    testCases: [
      T('Header with h1 and nav links to both sections', [{ type: 'exists', selector: 'header h1' }, { type: 'exists', selector: 'header nav a[href="#menu"]' }, { type: 'exists', selector: 'header nav a[href="#order"]' }]),
      T('Menu section with a list of 3+ items', [{ type: 'count', selector: 'main section#menu li', min: 3 }]),
      T('Order section with a labelled input and submit button', [{ type: 'exists', selector: 'section#order form label[for]' }, { type: 'exists', selector: 'section#order form button:not([type="button"])' }]),
      T('A price table with header cells', [{ type: 'count', selector: 'table th', min: 2 }, { type: 'exists', selector: 'table td' }]),
      T('An image with real alt text', [{ type: 'exists', selector: 'img[alt]:not([alt=""])' }]),
      T('A footer with a phone link', [{ type: 'exists', selector: 'footer a[href^="tel:"]' }])
    ],
    hints: ['Work zone by zone: header, then main, then footer.', 'Copy patterns from the earlier exercises: the list, the table, the form.'],
    explanation: 'This page uses every idea from the track: zones with meaning, a list, a table with headers, an image with alt, a labelled form and links. It is structured, accessible and ready for CSS.'
  },
  {
    id: 'html-c12-portfolio', track: 'html', type: 'html-code', difficulty: 'hard', concepts: ['semantic structure', 'navigation'], level: 'mastery',
    title: 'Project: Personal Portfolio',
    whyMatters: 'Your own portfolio is the first thing employers open. Build it from a spec, the way real tasks arrive.',
    prompt: '**Spec.** A one-page portfolio for Divya:\n- header with her name as the page title and a nav linking to `#about`, `#projects` and `#contact`\n- an about section with a photo (described) and a short paragraph\n- a projects section with at least 2 projects, each one standing on its own with a title and a link\n- a contact section with an email link\n- a footer\n\nNo more hints: decide the tags yourself. The reviewer check will tell you if something isn\'t clean.',
    starterCode: '<!-- Divya\'s portfolio -->\n',
    solutionCode: '<header>\n  <h1>Divya R</h1>\n  <nav><ul><li><a href="#about">About</a></li><li><a href="#projects">Projects</a></li><li><a href="#contact">Contact</a></li></ul></nav>\n</header>\n<main>\n  <section id="about">\n    <h2>About</h2>\n    <img src="divya.jpg" alt="Divya smiling at her desk" width="200" height="200">\n    <p>I design and build small business websites.</p>\n  </section>\n  <section id="projects">\n    <h2>Projects</h2>\n    <article><h3>Kavi Tea Kadai</h3><p><a href="https://kavi.in">Visit the site</a></p></article>\n    <article><h3>Mani\'s Library</h3><p><a href="https://example.com">See the code</a></p></article>\n  </section>\n  <section id="contact">\n    <h2>Contact</h2>\n    <p><a href="mailto:divya@example.com">Email Divya</a></p>\n  </section>\n</main>\n<footer><p><small>&copy; 2026 Divya R</small></p></footer>',
    testCases: [
      T('Header with an h1 and a nav to the three sections', [{ type: 'exists', selector: 'header h1' }, { type: 'exists', selector: 'nav a[href="#about"]' }, { type: 'exists', selector: 'nav a[href="#projects"]' }, { type: 'exists', selector: 'nav a[href="#contact"]' }]),
      T('The three sections exist inside main', [{ type: 'exists', selector: 'main #about' }, { type: 'exists', selector: 'main #projects' }, { type: 'exists', selector: 'main #contact' }]),
      T('About has a described photo and text', [{ type: 'exists', selector: '#about img[alt]:not([alt=""])' }, { type: 'exists', selector: '#about p' }]),
      T('2+ projects that stand on their own, each with a heading and link', [{ type: 'count', selector: '#projects article', min: 2 }, { type: 'count', selector: '#projects article :is(h2,h3,h4)', min: 2 }, { type: 'count', selector: '#projects article a[href]', min: 2 }]),
      T('An email link and a footer', [{ type: 'exists', selector: '#contact a[href^="mailto:"]' }, { type: 'exists', selector: 'footer' }])
    ],
    hints: ['Sketch the boxes first (Lab 12.1), then write the zones.', 'Projects that make sense on their own are articles.'],
    explanation: 'A portfolio is landmarks + sections with headings + articles for each project + real links. Clean structure is exactly what reviewers and recruiters notice.'
  },
  {
    id: 'html-c12-register', track: 'html', type: 'html-code', difficulty: 'hard', concepts: ['forms', 'validation', 'accessibility'], level: 'mastery',
    title: 'Project: Registration Form',
    whyMatters: 'Signup forms are where accessibility and validation matter most, and where bugs cost real users.',
    prompt: '**Spec.** A signup form for Kavi\'s loyalty card that posts to `/register`:\n- full name (required), email (required, a real email field), mobile (10 digits, phone keypad), date of birth\n- a password field that browsers recognise as a **new** password, at least 8 characters\n- a group of radio buttons "Favourite drink" (tea / coffee) with a group title\n- an "I agree to the terms" checkbox that must be ticked\n- a submit button\n\nEvery field must be labelled and sent with a name.',
    starterCode: '<!-- Loyalty card signup -->\n',
    solutionCode: '<form action="/register" method="post">\n  <label for="fn">Full name</label>\n  <input id="fn" name="name" required autocomplete="name">\n  <label for="em">Email</label>\n  <input id="em" name="email" type="email" required autocomplete="email">\n  <label for="mo">Mobile</label>\n  <input id="mo" name="mobile" type="tel" pattern="[0-9]{10}" inputmode="numeric" autocomplete="tel">\n  <label for="dob">Date of birth</label>\n  <input id="dob" name="dob" type="date">\n  <label for="pw">Password</label>\n  <input id="pw" name="password" type="password" minlength="8" required autocomplete="new-password">\n  <fieldset>\n    <legend>Favourite drink</legend>\n    <label><input type="radio" name="drink" value="tea"> Tea</label>\n    <label><input type="radio" name="drink" value="coffee"> Coffee</label>\n  </fieldset>\n  <label><input type="checkbox" name="terms" required> I agree to the terms</label>\n  <button type="submit">Register</button>\n</form>',
    testCases: [
      T('Posts to /register', [{ type: 'exists', selector: 'form[action="/register"][method="post" i]' }]),
      T('Name and email are required, email is an email field', [{ type: 'exists', selector: 'input[type="email"][required]' }, { type: 'count', selector: 'input[required]', min: 3 }]),
      T('Mobile: 10 digits with a phone keypad', [{ type: 'exists', selector: 'input[pattern*="10"]:is([type="tel"],[inputmode="numeric"],[inputmode="tel"])' }]),
      T('A date of birth picker', [{ type: 'exists', selector: 'input[type="date"]' }]),
      T('A new password, 8+ characters', [{ type: 'exists', selector: 'input[type="password"][autocomplete="new-password"][minlength="8"]' }]),
      T('Drink choice is a titled radio group', [{ type: 'exists', selector: 'fieldset legend' }, { type: 'count', selector: 'fieldset input[type="radio"][name]', min: 2 }]),
      T('Terms must be ticked, and every input has a name', [{ type: 'exists', selector: 'input[type="checkbox"][required]' }, { type: 'missing', selector: 'input:not([name]):not([type="submit"])' }])
    ],
    hints: ['Re-read Chapter 6: types, inputmode, autocomplete, fieldset.', 'The reviewer check catches any field without a label.'],
    explanation: 'The right type and autocomplete values make the form fast on phones, required/pattern/minlength catch mistakes early, and labels plus a fieldset make it usable for everyone. The server still checks everything again.'
  },
  {
    id: 'html-c12-news', track: 'html', type: 'html-code', difficulty: 'hard', concepts: ['article', 'metadata', 'SEO', 'time'], level: 'mastery',
    title: 'Project: News Article Page',
    whyMatters: 'News and blog pages live or die by search and sharing. This combines semantics with metadata.',
    prompt: '**Spec.** A full page for the article "Chennai\'s best tea stalls":\n- a complete skeleton with language, charset, viewport and a title\n- a meta description and Open Graph title and image\n- JSON-LD with `"@type": "NewsArticle"` and a `"headline"`\n- the article itself: heading, author, a machine-readable publish date, at least 2 paragraphs, and a captioned photo\n- a related-links box beside the article',
    starterCode: '<!DOCTYPE html>\n',
    solutionCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Chennai\'s best tea stalls – City Food News</title>\n  <meta name="description" content="Five tea stalls every Chennai visitor should try.">\n  <meta property="og:title" content="Chennai\'s best tea stalls">\n  <meta property="og:image" content="https://example.com/tea.jpg">\n  <script type="application/ld+json">{"@context":"https://schema.org","@type":"NewsArticle","headline":"Chennai\'s best tea stalls","datePublished":"2026-12-18"}</script>\n</head>\n<body>\n  <main>\n    <article>\n      <h1>Chennai\'s best tea stalls</h1>\n      <p>By <a href="/authors/divya">Divya</a> · <time datetime="2026-12-18">18 Dec 2026</time></p>\n      <figure>\n        <img src="tea.jpg" alt="A glass of masala tea on a steel counter" width="800" height="500">\n        <figcaption>Kavi\'s masala tea.</figcaption>\n      </figure>\n      <p>Chennai runs on tea and filter coffee.</p>\n      <p>Kavi Tea Kadai tops our list for its ginger tea.</p>\n    </article>\n    <aside>\n      <h2>Related</h2>\n      <ul><li><a href="/coffee">Best filter coffee</a></li></ul>\n    </aside>\n  </main>\n</body>\n</html>',
    testCases: [
      T('Complete skeleton', [{ type: 'attr', selector: 'html', attr: 'lang' }, { type: 'exists', selector: 'meta[charset]' }, { type: 'exists', selector: 'meta[name="viewport"]' }, { type: 'exists', selector: 'title' }]),
      T('Description and Open Graph', [{ type: 'exists', selector: 'meta[name="description"][content]' }, { type: 'exists', selector: 'meta[property="og:title"]' }, { type: 'exists', selector: 'meta[property="og:image"]' }]),
      T('NewsArticle structured data with a headline', [{ type: 'text', selector: 'script[type="application/ld+json"]', value: 'NewsArticle' }, { type: 'text', selector: 'script[type="application/ld+json"]', value: '"headline"' }]),
      T('An article with heading, date and 2+ paragraphs', [{ type: 'exists', selector: 'article :is(h1,h2)' }, { type: 'exists', selector: 'article time[datetime]' }, { type: 'count', selector: 'article p', min: 2 }]),
      T('A captioned photo', [{ type: 'exists', selector: 'article figure img[alt]' }, { type: 'exists', selector: 'article figure figcaption' }]),
      T('A related box beside the article', [{ type: 'exists', selector: 'aside a[href]' }, { type: 'missing', selector: 'article aside' }])
    ],
    hints: ['Head first (Chapter 8), then the article (Chapters 2, 3, 5).'],
    explanation: 'The head gets the page found and shared, JSON-LD tells Google it is news, and the article/time/figure/aside structure tells everyone what each part is.'
  },
  {
    id: 'html-c12-report', track: 'html', type: 'html-code', difficulty: 'hard', concepts: ['tables', 'accessibility', 'data'], level: 'mastery',
    title: 'Project: Sales Report Table',
    whyMatters: 'Dashboards and reports are tables. Accessible, well-structured data tables are a real job skill.',
    prompt: '**Spec.** Kavi\'s weekly sales report as one accessible table:\n- a caption\n- a header row: Day, Tea, Coffee, Snacks, Total (column headers)\n- 3+ data rows where the day is a **row** header\n- a summary row "Week total" in a table footer\n- no presentational attributes (style it with CSS if you like)',
    starterCode: '<!-- Weekly sales report -->\n',
    solutionCode: '<style>th, td { border: 1px solid #999; padding: 4px 8px; }</style>\n<table>\n  <caption>Kavi Tea Kadai – sales, week 51 (₹)</caption>\n  <thead>\n    <tr><th scope="col">Day</th><th scope="col">Tea</th><th scope="col">Coffee</th><th scope="col">Snacks</th><th scope="col">Total</th></tr>\n  </thead>\n  <tbody>\n    <tr><th scope="row">Mon</th><td>1200</td><td>800</td><td>600</td><td>2600</td></tr>\n    <tr><th scope="row">Tue</th><td>1100</td><td>900</td><td>500</td><td>2500</td></tr>\n    <tr><th scope="row">Wed</th><td>1300</td><td>700</td><td>650</td><td>2650</td></tr>\n  </tbody>\n  <tfoot>\n    <tr><th scope="row">Week total</th><td>3600</td><td>2400</td><td>1750</td><td>7750</td></tr>\n  </tfoot>\n</table>',
    testCases: [
      T('A caption', [{ type: 'exists', selector: 'table > caption' }]),
      T('Five column headers', [{ type: 'count', selector: 'thead th[scope="col"]', min: 5 }]),
      T('3+ rows with the day as a row header', [{ type: 'count', selector: 'tbody tr', min: 3 }, { type: 'count', selector: 'tbody th[scope="row"]', min: 3 }]),
      T('A week total in the footer', [{ type: 'text', selector: 'tfoot', value: 'Week total' }])
    ],
    hints: ['Chapter 4.2 has every piece.'],
    explanation: 'caption, thead/tbody/tfoot and scope on both column and row headers let a screen reader say "Wed, Coffee, 700". Borders come from CSS, not HTML.'
  },
  {
    id: 'html-c12-a11y', track: 'html', type: 'html-code', difficulty: 'hard', concepts: ['accessibility', 'refactoring', 'debugging'], level: 'mastery',
    title: 'Project: Accessibility Rescue',
    whyMatters: 'Fixing an inaccessible site is a common real task, and the one where AI-written code most often fails.',
    prompt: '**Spec.** This page has at least 8 accessibility problems. Fix them all without removing content. The reviewer check and these tests guide you, but find the problems yourself first.',
    starterCode: '<html>\n<body>\n<div class="title">Kavi Tea Kadai</div>\n<img src="kadai.jpg">\n<h3>Order</h3>\n<p>Name</p>\n<input id="n">\n<input id="n" placeholder="Phone">\n<div onclick="send()">Send order</div>\n<a href="/menu">Click here</a>\n<button><img src="cart.svg"></button>\n</body>\n</html>',
    solutionCode: '<html lang="en">\n<body>\n<header><h1>Kavi Tea Kadai</h1></header>\n<main>\n<img src="kadai.jpg" alt="The kadai counter">\n<h2>Order</h2>\n<form>\n<label for="n">Name</label>\n<input id="n" name="name">\n<label for="ph">Phone</label>\n<input id="ph" name="phone" type="tel" placeholder="9800000000">\n<button type="submit">Send order</button>\n</form>\n<a href="/menu">See the full menu</a>\n<button type="button" aria-label="View cart"><img src="cart.svg" alt=""></button>\n</main>\n</body>\n</html>',
    testCases: [
      T('The page language is set', [{ type: 'attr', selector: 'html', attr: 'lang' }]),
      T('A real h1 page title in the header', [{ type: 'text', selector: 'h1', value: 'Kavi Tea Kadai' }]),
      T('Content is in a main landmark', [{ type: 'exists', selector: 'main' }]),
      T('Send order is a real button', [{ type: 'text', selector: 'button', value: 'Send order' }, { type: 'missing', selector: '[onclick]' }]),
      T('The link says where it goes', [{ type: 'notText', selector: 'a', value: 'click here' }]),
      T('The cart button has a name', [{ type: 'exists', selector: 'button[aria-label], button:has(img[alt]:not([alt=""]))' }])
    ],
    hints: ['Use Mani\'s checklist (Lab 7.1) top to bottom.', 'The reviewer check also finds the duplicate id, the missing alt and the unlabelled fields.'],
    explanation: 'lang, a real h1, landmarks, alt text, connected labels, unique ids, a real button, meaningful link text and a named icon button: the whole checklist, applied to real broken code.'
  },
  {
    id: 'html-c12-capstone', track: 'html', type: 'html-code', difficulty: 'hard', concepts: ['everything'], level: 'mastery',
    title: 'Capstone: Mani\'s Library Website',
    whyMatters: 'The final test: a complete page from a client\'s brief, with no step-by-step guidance. This is what a real HTML task looks like.',
    prompt: '**Client brief from Mani:** "I\'m opening a small community library near the kadai. I need one page with: the library name and a menu to the sections; opening hours in a table (Mon–Sun); a list of 3 new books, each with cover picture, title, author and a short note; a short welcome video with subtitles; a membership form (name, phone, email, preferred language from a list) that sends to /join; an FAQ that opens and closes; and our address and phone at the bottom. It must work with my screen reader, show nicely when shared on WhatsApp, and load fast on phones."\n\nYou decide every tag. Passing all tests **and** the reviewer check completes the HTML track.',
    starterCode: '<!DOCTYPE html>\n',
    solutionCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Mani\'s Community Library, Chennai Central</title>\n  <meta name="description" content="A free community library near Chennai Central.">\n  <meta property="og:title" content="Mani\'s Community Library">\n  <meta property="og:image" content="https://example.com/library.jpg">\n</head>\n<body>\n<header>\n  <h1>Mani\'s Community Library</h1>\n  <nav><ul><li><a href="#hours">Hours</a></li><li><a href="#books">New books</a></li><li><a href="#join">Join</a></li><li><a href="#faq">FAQ</a></li></ul></nav>\n</header>\n<main>\n  <section id="hours">\n    <h2>Opening hours</h2>\n    <table>\n      <caption>Opening hours</caption>\n      <thead><tr><th scope="col">Day</th><th scope="col">Hours</th></tr></thead>\n      <tbody>\n        <tr><th scope="row">Mon–Fri</th><td>9 AM – 7 PM</td></tr>\n        <tr><th scope="row">Sat–Sun</th><td>10 AM – 2 PM</td></tr>\n      </tbody>\n    </table>\n  </section>\n  <section id="books">\n    <h2>New books</h2>\n    <article><img src="b1.jpg" alt="Cover of Ponniyin Selvan" width="120" height="180" loading="lazy"><h3>Ponniyin Selvan</h3><p>Kalki · A historical epic.</p></article>\n    <article><img src="b2.jpg" alt="Cover of Wings of Fire" width="120" height="180" loading="lazy"><h3>Wings of Fire</h3><p>A. P. J. Abdul Kalam · An autobiography.</p></article>\n    <article><img src="b3.jpg" alt="Cover of Sapiens" width="120" height="180" loading="lazy"><h3>Sapiens</h3><p>Yuval Noah Harari · A short history of humankind.</p></article>\n  </section>\n  <section>\n    <h2>Welcome</h2>\n    <video controls width="320" preload="metadata"><source src="welcome.mp4" type="video/mp4"><track kind="captions" src="welcome.en.vtt" srclang="en" label="English" default></video>\n  </section>\n  <section id="join">\n    <h2>Become a member</h2>\n    <form action="/join" method="post">\n      <label for="jn">Name</label><input id="jn" name="name" required autocomplete="name">\n      <label for="jp">Phone</label><input id="jp" name="phone" type="tel" autocomplete="tel">\n      <label for="je">Email</label><input id="je" name="email" type="email" autocomplete="email">\n      <label for="jl">Preferred language</label><select id="jl" name="language"><option>Tamil</option><option>English</option></select>\n      <button type="submit">Join</button>\n    </form>\n  </section>\n  <section id="faq">\n    <h2>FAQ</h2>\n    <details><summary>Is membership free?</summary><p>Yes.</p></details>\n  </section>\n</main>\n<footer>\n  <address>Near Chennai Central · <a href="tel:+919800000001">+91 98000 00001</a></address>\n</footer>\n</body>\n</html>',
    testCases: [
      T('A complete, shareable head', [{ type: 'attr', selector: 'html', attr: 'lang' }, { type: 'exists', selector: 'meta[name="viewport"]' }, { type: 'exists', selector: 'meta[name="description"]' }, { type: 'exists', selector: 'meta[property^="og:"]' }]),
      T('Header with the name and a nav to the sections', [{ type: 'exists', selector: 'header h1' }, { type: 'count', selector: 'nav a[href^="#"]', min: 3 }]),
      T('Opening hours as an accessible table', [{ type: 'exists', selector: 'table caption' }, { type: 'exists', selector: 'table th[scope]' }]),
      T('3 new books, each a described cover, title and note', [{ type: 'count', selector: 'article', min: 3 }, { type: 'count', selector: 'article img[alt]:not([alt=""])', min: 3 }, { type: 'count', selector: 'article :is(h2,h3,h4)', min: 3 }]),
      T('A video with subtitles', [{ type: 'exists', selector: 'video[controls] track[kind="captions"], video[controls] track[kind="subtitles"]' }]),
      T('A membership form to /join with the four fields', [{ type: 'exists', selector: 'form[action="/join"]' }, { type: 'exists', selector: 'form input[type="tel"]' }, { type: 'exists', selector: 'form input[type="email"]' }, { type: 'exists', selector: 'form select' }]),
      T('An FAQ that opens and closes', [{ type: 'exists', selector: 'details > summary' }]),
      T('Address and phone in the footer', [{ type: 'exists', selector: 'footer a[href^="tel:"]' }]),
      T('Loads fast: images reserve their space', [{ type: 'missing', selector: 'img:not([width])' }])
    ],
    hints: ['Plan the boxes first. Then go chapter by chapter: head (8), zones (5), table (4), books (3), video (3), form (6), FAQ (7).'],
    explanation: 'Every chapter in one page: a findable head, landmarks, an accessible table, articles with described images, captioned video, a labelled form, a native FAQ and contact details. You can now take an HTML brief from a real client.'
  },
  // ── HTML knowledge checks: predict the output / review the code (one pair per chapter) ──
  {
    id: 'html-kc-c1-boolean', track: 'html', type: 'mcq', difficulty: 'easy', concepts: ['boolean attributes'],
    title: 'Predict: disabled="false"',
    whyMatters: 'Boolean attributes trip up beginners and AI tools alike. Knowing the rule saves a confusing bug hunt.',
    prompt: 'What does the browser do with this input?',
    code: ['<input value="Mani" disabled="false">'],
    options: [
      { text: 'The input is disabled: the attribute is present, so it is on', correct: true },
      { text: 'The input is enabled, because the value of the attribute is "false"', correct: false },
      { text: 'The browser shows an error', correct: false },
      { text: 'The input is hidden', correct: false }
    ],
    hints: ['For boolean attributes, the value does not matter.', 'Only removing the attribute turns it off.'],
    explanation: 'Boolean attributes are on whenever they are present. disabled="false", disabled="" and plain disabled all disable the input. Remove the attribute to enable it.'
  },
  {
    id: 'html-kc-c1-review', track: 'html', type: 'spot', difficulty: 'easy', concepts: ['nesting', 'content model'],
    title: 'Review: The Broken Paragraph',
    whyMatters: 'Reviewing someone else\'s HTML (or an AI\'s) is a daily job. This is the classic invalid nesting.',
    prompt: 'A teammate says "my paragraph has a weird empty gap". Click the line that breaks the nesting rules.',
    code: ['<section>', '  <h2>Today</h2>', '  <p>Our specials:', '    <div class="special">Ginger tea</div>', '  </p>', '</section>'],
    answerLine: 3,
    hints: ['A <p> can only hold text-level content (text, <strong>, <a>, <span>...).', 'Which element is a block element inside the paragraph?'],
    explanation: 'A <div> can\'t go inside a <p>. The browser closes the <p> just before the <div>, then finds a stray </p> and creates an empty paragraph: that is the gap. Use a <div> or <ul> outside the paragraph, or a <span> inside it.'
  },
  {
    id: 'html-kc-c2-whitespace', track: 'html', type: 'mcq', difficulty: 'easy', concepts: ['whitespace'],
    title: 'Predict: Three Lines of Address',
    whyMatters: 'Knowing how HTML treats spaces and new lines stops "why is it all on one line?" bugs.',
    prompt: 'How does the browser show this paragraph?',
    code: ['<p>Kavi Tea Kadai', '12, Wall Tax Road', 'Chennai</p>'],
    options: [
      { text: 'On one line: Kavi Tea Kadai 12, Wall Tax Road Chennai', correct: true },
      { text: 'On three lines, exactly as typed', correct: false },
      { text: 'As three separate paragraphs', correct: false },
      { text: 'Only the first line', correct: false }
    ],
    hints: ['HTML collapses new lines into a single space.'],
    explanation: 'New lines and repeated spaces become one space. For an address use <address> with <br> between lines, or <pre> if the exact spacing must stay.'
  },
  {
    id: 'html-kc-c2-review', track: 'html', type: 'spot', difficulty: 'medium', concepts: ['headings', 'outline'],
    title: 'Review: The Skipped Heading',
    whyMatters: 'Heading order is the page outline for screen readers and Google. Reviewers check it first.',
    prompt: 'This page\'s outline is broken. Click the line with the wrong heading level.',
    code: ['<h1>Kavi Tea Kadai</h1>', '<h2>Hot drinks</h2>', '<h3>Tea</h3>', '<h2>Snacks</h2>', '<h4>Medu vada</h4>'],
    answerLine: 4,
    hints: ['After an <h2>, the next level down is <h3>.'],
    explanation: '"Medu vada" sits under "Snacks" (h2), so it must be an <h3>. Jumping from h2 to h4 breaks the outline. Pick heading levels by structure, and size them with CSS.'
  },
  {
    id: 'html-kc-c3-relative', track: 'html', type: 'mcq', difficulty: 'medium', concepts: ['relative URLs'],
    title: 'Predict: Where Does the Link Go?',
    whyMatters: 'Broken relative links are one of the most common bugs on multi-page sites.',
    prompt: 'This link is on the page `https://kavi.in/menu/drinks.html`. Where does it go?',
    code: ['<a href="../about.html">About Kavi</a>'],
    options: [
      { text: 'https://kavi.in/about.html', correct: true },
      { text: 'https://kavi.in/menu/about.html', correct: false },
      { text: 'https://kavi.in/menu/drinks/about.html', correct: false },
      { text: 'https://about.html', correct: false }
    ],
    hints: ['A relative path starts from the folder of the current page: /menu/.', '.. means "one folder up".'],
    explanation: 'The page lives in /menu/. ../ goes up one folder to the site root, so the link opens /about.html.'
  },
  {
    id: 'html-kc-c3-review', track: 'html', type: 'spot', difficulty: 'medium', concepts: ['iframe', 'security', 'accessibility'],
    title: 'Review: The Unsafe Embed',
    whyMatters: 'Embeds run someone else\'s page inside yours. Reviewers check them for safety and accessibility.',
    prompt: 'A teammate added a review widget from an unknown website. Click the line a reviewer should flag.',
    code: ['<section>', '  <h2>Reviews</h2>', '  <iframe src="https://random-widgets.example/reviews"></iframe>', '  <p>Rated 4.8 by 300 customers</p>', '</section>'],
    answerLine: 2,
    hints: ['Untrusted embeds should be limited, and every iframe needs a name for screen readers.'],
    explanation: 'The iframe from an untrusted site has no sandbox (it can run scripts and pop-ups) and no title (screen readers just say "frame"). Add sandbox with only what it needs, and a title like "Customer reviews".'
  },
  {
    id: 'html-kc-c4-colspan', track: 'html', type: 'mcq', difficulty: 'medium', concepts: ['colspan'],
    title: 'Predict: How Wide Is the Row?',
    whyMatters: 'Merged cells are where tables usually break. Counting columns is the skill.',
    prompt: 'The header row has 3 columns. How many columns does this row fill?',
    code: ['<tr>', '  <td>Tea + vada combo</td>', '  <td colspan="2">₹25</td>', '</tr>'],
    options: [
      { text: '3: the second cell spans 2 columns', correct: true },
      { text: '2: there are only two cells in this row', correct: false },
      { text: '4', correct: false },
      { text: 'It breaks the table', correct: false }
    ],
    hints: ['colspan="2" makes one cell as wide as two.'],
    explanation: '1 + 2 = 3 columns, so the row lines up with the 3-column header. If the spans don\'t add up, the table gets ragged edges.'
  },
  {
    id: 'html-kc-c4-review', track: 'html', type: 'spot', difficulty: 'medium', concepts: ['tables', 'layout'],
    title: 'Review: Table for Layout',
    whyMatters: 'Old-style table layouts still show up in legacy code and AI answers. Reviewers replace them.',
    prompt: 'This page puts the menu on the left and the photo on the right. Click the line a reviewer would object to.',
    code: ['<main>', '  <table>', '    <tr><td><ul><li>Tea</li><li>Vada</li></ul></td>', '        <td><img src="kadai.jpg" alt="The kadai"></td></tr>', '  </table>', '</main>'],
    answerLine: 1,
    hints: ['Tables are for data in rows and columns, not for placing things side by side.'],
    explanation: 'This <table> is used for layout, not data. Screen readers announce "table, 1 row, 2 columns" for no reason, and it can\'t adapt to phones. Use sections and CSS flexbox or grid for layout.'
  },
  {
    id: 'html-kc-c5-pick', track: 'html', type: 'mcq', difficulty: 'medium', concepts: ['semantic HTML', 'article', 'section'],
    title: 'Pick the Tag: Customer Review',
    whyMatters: 'Choosing the right element is the core semantic HTML skill, and there is a clear way to decide.',
    prompt: 'Each customer review on Kavi\'s page has a name, a star rating and a comment. It would still make sense if shown on Google Maps. Which element should wrap each review?',
    options: [
      { text: '<article>', correct: true },
      { text: '<section>', correct: false },
      { text: '<aside>', correct: false },
      { text: '<div>', correct: false }
    ],
    hints: ['Ask: "would it make sense on its own, somewhere else?"'],
    explanation: 'Content that stands on its own (posts, comments, reviews, product cards) is an <article>. The group of all reviews could be a <section> with a heading.'
  },
  {
    id: 'html-kc-c5-review', track: 'html', type: 'spot', difficulty: 'medium', concepts: ['main', 'landmarks'],
    title: 'Review: Two Mains',
    whyMatters: 'Landmarks let screen reader users jump around. Broken landmarks make the page confusing.',
    prompt: 'Click the line that breaks the landmark rules.',
    code: ['<header><h1>Kavi Tea Kadai</h1></header>', '<main>', '  <section><h2>Menu</h2></section>', '</main>', '<main>', '  <section><h2>Order</h2></section>', '</main>'],
    answerLine: 4,
    hints: ['How many <main> elements can a page show?'],
    explanation: 'A page has only one visible <main>. Put both sections inside a single <main>.'
  },
  {
    id: 'html-kc-c6-sent', track: 'html', type: 'mcq', difficulty: 'hard', concepts: ['form submission', 'name', 'disabled'],
    title: 'Predict: What Gets Sent?',
    whyMatters: 'Knowing exactly what a form sends is how you debug "the server never got my field".',
    prompt: 'The user presses Order. Which fields reach the server?',
    code: ['<form method="post" action="/order">', '  <input name="item" value="Tea">', '  <input value="Mani">', '  <input name="shop" value="Central" readonly>', '  <input name="coupon" value="TEA10" disabled>', '  <button>Order</button>', '</form>'],
    options: [
      { text: 'item and shop', correct: true },
      { text: 'item, shop and coupon', correct: false },
      { text: 'all four inputs', correct: false },
      { text: 'only item', correct: false }
    ],
    hints: ['A field without a name is never sent.', 'readonly fields are sent; disabled fields are not.'],
    explanation: 'item and shop are sent. The second input has no name, so it is skipped. The coupon is disabled, so it is skipped too. readonly only stops editing.'
  },
  {
    id: 'html-kc-c6-review', track: 'html', type: 'spot', difficulty: 'hard', concepts: ['security', 'GET', 'passwords'],
    title: 'Review: The Leaky Login',
    whyMatters: 'This mistake puts passwords in browser history and server logs. Catching it in review is a real security skill.',
    prompt: 'Click the line a security-minded reviewer would flag first.',
    code: ['<form action="/login" method="get">', '  <label for="u">Phone</label>', '  <input id="u" name="phone" type="tel" autocomplete="tel">', '  <label for="p">Password</label>', '  <input id="p" name="password" type="password" autocomplete="current-password">', '  <button>Log in</button>', '</form>'],
    answerLine: 0,
    hints: ['Where does GET put the form data?'],
    explanation: 'method="get" puts the password in the URL (/login?phone=...&password=...), so it ends up in history, logs and shared links. Logins must use method="post", over HTTPS.'
  },
  {
    id: 'html-kc-c7-name', track: 'html', type: 'mcq', difficulty: 'medium', concepts: ['accessible name', 'aria-label'],
    title: 'Predict: What Does Mani Hear?',
    whyMatters: 'Icon buttons with no name are among the most common accessibility failures on the web.',
    prompt: 'Mani\'s screen reader reaches this button. What does it say?',
    code: ['<button type="button">🛒</button>'],
    options: [
      { text: 'Something like "shopping cart emoji, button" (or just "button"), which doesn\'t say what it does', correct: true },
      { text: '"View your order, button", because it reads the class name of the button as its label', correct: false },
      { text: 'Nothing: the button is skipped', correct: false },
      { text: 'The page title', correct: false }
    ],
    hints: ['A button\'s accessible name comes from its text. Here the text is only an emoji.'],
    explanation: 'Its name is the emoji (or nothing). Add aria-label="View cart" and hide the emoji with aria-hidden, or add visible text: "🛒 Cart".'
  },
  {
    id: 'html-kc-c7-review', track: 'html', type: 'spot', difficulty: 'medium', concepts: ['ARIA', 'native HTML'],
    title: 'Review: Bad ARIA',
    whyMatters: '"No ARIA is better than bad ARIA." Reviewers replace fake widgets with native elements.',
    prompt: 'Click the line a reviewer would replace with a native element.',
    code: ['<nav aria-label="Main">', '  <a href="#menu">Menu</a>', '</nav>', '<div role="button" class="btn">Place order</div>', '<img src="tea.jpg" alt="Masala tea">'],
    answerLine: 3,
    hints: ['Which line pretends to be something that HTML already has?'],
    explanation: 'The div only looks like a button. It can\'t be focused with Tab or pressed with Enter/Space unless you add all of that yourself. Use <button type="button">Place order</button>.'
  },
  {
    id: 'html-kc-c12-review', track: 'html', type: 'spot', difficulty: 'hard', concepts: ['code review', 'skeleton'],
    title: 'Review: The AI-Written Page',
    whyMatters: 'AI tools write HTML that looks fine but misses basics. Checking the skeleton is the first review step.',
    prompt: 'An AI tool generated this page. It looks fine on a laptop but tiny on phones, and Tamil text shows as garbage. Click the line where the fix belongs.',
    code: ['<!DOCTYPE html>', '<html>', '<head>', '  <title>Kavi Tea Kadai</title>', '</head>', '<body>', '  <h1>காவி டீ கடை</h1>', '</body>', '</html>'],
    answerLine: 2,
    hints: ['Two missing <meta> tags cause both problems. Where do meta tags go?'],
    explanation: 'The <head> is missing <meta charset="UTF-8"> (Tamil text) and <meta name="viewport" content="width=device-width, initial-scale=1"> (phones). Also add lang to <html>.'
  },
  // ── CSS Chapter 1 ──
  {
    id: 'css-c1-paint', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['css rule', 'color', 'background'],
    title: 'Paint the Signboard',
    whyMatters: 'Every style you will ever write is this one pattern: selector, property, value.',
    prompt: 'Kavi\'s page is plain black and white. In the `<style>` block:\n- give the `h1` a text **colour** (any colour except black)\n- give the `body` a **background** colour',
    starterCode: '<style>\n  /* your rules here */\n</style>\n<h1>Kavi Tea Kadai</h1>\n<p>Fresh masala tea from 6 AM.</p>',
    solutionCode: '<style>\n  h1 { color: saddlebrown; }\n  body { background: cornsilk; }\n</style>\n<h1>Kavi Tea Kadai</h1>\n<p>Fresh masala tea from 6 AM.</p>',
    testCases: [
      T('The heading has a colour', [{ type: 'notStyle', selector: 'h1', prop: 'color', value: 'rgb(0, 0, 0)' }]),
      T('The page has a background colour', [{ type: 'notStyle', selector: 'body', prop: 'background-color', value: 'rgba(0, 0, 0, 0)' }])
    ],
    hints: ['A rule looks like `h1 { color: brown; }`.', 'For the page: `body { background: cornsilk; }`.'],
    explanation: '`h1 { color: ... }` picks every h1 and sets its text colour. `body { background: ... }` paints the whole page.'
  },
  // ── CSS Chapter 2 ──
  {
    id: 'css-c3-special', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['class selector'],
    title: 'Today\'s Special',
    whyMatters: 'Classes are how you style one thing without touching the rest. You will use them in every project.',
    prompt: 'Make **only** the ginger tea item stand out:\n- add `class="special"` to the ginger tea `<li>`\n- write a `.special` rule that gives it a **background** colour\n- the other items must stay plain',
    starterCode: '<style>\n  /* .special rule here */\n</style>\n<ul>\n  <li>Masala tea</li>\n  <li>Ginger tea</li>\n  <li>Filter coffee</li>\n</ul>',
    solutionCode: '<style>\n  .special { background: gold; font-weight: bold; }\n</style>\n<ul>\n  <li>Masala tea</li>\n  <li class="special">Ginger tea</li>\n  <li>Filter coffee</li>\n</ul>',
    testCases: [
      T('The ginger tea item has class="special"', [{ type: 'text', selector: 'li.special', value: 'Ginger tea' }, { type: 'count', selector: '.special', max: 1 }]),
      T('.special has a background colour', [{ type: 'notStyle', selector: 'li.special', prop: 'background-color', value: 'rgba(0, 0, 0, 0)' }]),
      T('The other items stay plain', [{ type: 'style', selector: 'li:not(.special)', prop: 'background-color', value: 'rgba(0, 0, 0, 0)' }])
    ],
    hints: ['In the HTML: `<li class="special">Ginger tea</li>`.', 'In the CSS, a class starts with a dot: `.special { background: gold; }`.'],
    explanation: 'A class is a badge you put on the elements you choose. `.special` styles only the elements wearing that badge.'
  },
  {
    id: 'css-c3-hover', track: 'css', type: 'html-code', difficulty: 'easy', concepts: [':hover', 'descendant selector'],
    title: 'Hover the Links',
    whyMatters: 'Hover feedback tells people "this is clickable". Every button and link on a real site has it.',
    prompt: 'Style the links **inside the nav**:\n- `nav a` gets a text colour\n- `nav a:hover` changes the **background** colour when the mouse is on it',
    starterCode: '<style>\n  /* nav a { ... }  and  nav a:hover { ... } */\n</style>\n<nav>\n  <a href="#menu">Menu</a>\n  <a href="#order">Order</a>\n</nav>',
    solutionCode: '<style>\n  nav a { color: saddlebrown; padding: 4px 8px; }\n  nav a:hover { background: saddlebrown; color: white; }\n</style>\n<nav>\n  <a href="#menu">Menu</a>\n  <a href="#order">Order</a>\n</nav>',
    testCases: [
      T('Links in the nav have a colour', [{ type: 'rule', selector: 'nav a', prop: 'color' }]),
      T('A nav a:hover rule changes the background', [{ type: 'rule', selector: 'a:hover', prop: 'background' }])
    ],
    hints: ['`nav a` (with a space) = links inside nav.', '`nav a:hover { background: saddlebrown; }` (no space before `:hover`).'],
    explanation: 'A space means "inside". `:hover` applies only while the mouse is over the element, so the background appears on hover.'
  },
  // ── CSS Chapter 3 ──
  {
    id: 'css-c4-readable', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['font-family', 'line-height', 'rem'],
    title: 'Readable for Mani',
    whyMatters: 'Readable text is the cheapest, biggest improvement you can make to any website.',
    prompt: 'Make the text easy for Mani to read. On `body`:\n- set a `font-family`\n- set `line-height` (about 1.5)\n- set `font-size` using **rem** (for example `1.125rem`)',
    starterCode: '<style>\n  body {\n    /* font-family, font-size (rem), line-height */\n  }\n</style>\n<h1>Kavi Tea Kadai</h1>\n<p>Fresh masala tea from 6 AM. Ginger, cardamom and a little love in every glass.</p>',
    solutionCode: '<style>\n  body {\n    font-family: system-ui, Arial, sans-serif;\n    font-size: 1.125rem;\n    line-height: 1.6;\n    color: #222;\n  }\n</style>\n<h1>Kavi Tea Kadai</h1>\n<p>Fresh masala tea from 6 AM. Ginger, cardamom and a little love in every glass.</p>',
    testCases: [
      T('body sets a font-family', [{ type: 'rule', selector: 'body', prop: 'font-family' }]),
      T('Lines have breathing space', [{ type: 'rule', selector: 'body', prop: 'line-height' }, { type: 'notStyle', selector: 'p', prop: 'line-height', value: 'normal' }]),
      T('The font size uses rem', [{ type: 'rule', selector: 'body', prop: 'font-size', value: 'rem' }])
    ],
    hints: ['`font-family: system-ui, Arial, sans-serif;`', '`line-height: 1.6;` and `font-size: 1.125rem;`'],
    explanation: 'Set text styles once on body and every paragraph inherits them. rem sizes follow the reader\'s own font setting, so Mani can make them bigger.'
  },
  // ── CSS Chapter 4 ──
  {
    id: 'css-c5-card', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['padding', 'border', 'border-radius', 'max-width', 'margin auto'],
    title: 'The Menu Card',
    whyMatters: 'Cards are everywhere: products, posts, profiles. They are just the box model used well.',
    prompt: 'Turn `.card` into a real card:\n- `padding` inside\n- a `border`\n- rounded corners with `border-radius`\n- `max-width: 320px` and centred with `margin: 0 auto`',
    starterCode: '<style>\n  .card {\n    background: cornsilk;\n  }\n</style>\n<div class="card">\n  <h3>Masala tea</h3>\n  <p>₹12 · ginger, cardamom, love</p>\n</div>',
    solutionCode: '<style>\n  .card {\n    background: cornsilk;\n    padding: 16px;\n    border: 2px solid saddlebrown;\n    border-radius: 12px;\n    max-width: 320px;\n    margin: 0 auto;\n  }\n</style>\n<div class="card">\n  <h3>Masala tea</h3>\n  <p>₹12 · ginger, cardamom, love</p>\n</div>',
    testCases: [
      T('The card has padding', [{ type: 'notStyle', selector: '.card', prop: 'padding-top', value: '0px' }]),
      T('The card has a border', [{ type: 'notStyle', selector: '.card', prop: 'border-top-width', value: '0px' }, { type: 'notStyle', selector: '.card', prop: 'border-top-style', value: 'none' }]),
      T('The corners are rounded', [{ type: 'notStyle', selector: '.card', prop: 'border-top-left-radius', value: '0px' }]),
      T('max-width 320px and centred', [{ type: 'style', selector: '.card', prop: 'max-width', value: '320px' }, { type: 'centered', selector: '.card', axis: 'x' }])
    ],
    hints: ['`padding: 16px; border: 2px solid saddlebrown; border-radius: 12px;`', '`max-width: 320px; margin: 0 auto;` centres it.'],
    explanation: 'Padding is the space inside, the border is the frame, border-radius rounds it. max-width + margin auto keeps it narrow and in the middle.'
  },
  {
    id: 'css-c5-toowide', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['box-sizing', 'debugging'],
    title: 'Spot the Bug: Too Wide',
    whyMatters: 'This bug appears in almost every beginner (and AI-written) layout. Spotting it fast saves hours.',
    prompt: 'The banner has `width: 100%` but sticks out past the right edge. **Fix it without removing the padding or border.**',
    starterCode: '<style>\n  .banner {\n    width: 100%;\n    padding: 20px;\n    border: 4px solid saddlebrown;\n    background: gold;\n  }\n</style>\n<div class="banner">Buy 2 teas, get a vada free!</div>',
    solutionCode: '<style>\n  * { box-sizing: border-box; }\n  .banner {\n    width: 100%;\n    padding: 20px;\n    border: 4px solid saddlebrown;\n    background: gold;\n  }\n</style>\n<div class="banner">Buy 2 teas, get a vada free!</div>',
    testCases: [
      T('The banner keeps its padding and border', [{ type: 'style', selector: '.banner', prop: 'padding-left', value: '20px' }, { type: 'style', selector: '.banner', prop: 'border-left-width', value: '4px' }]),
      T('The banner no longer sticks out (no sideways scroll)', [{ type: 'fits' }, { type: 'fits', width: 360 }])
    ],
    hints: ['By default, padding and border are added on top of the width.', 'Add `box-sizing: border-box;` (on `.banner`, or on `*` for the whole page).'],
    explanation: 'With the default content-box, width 100% + 40px padding + 8px border = wider than the screen. border-box makes width include padding and border.'
  },
  // ── CSS Chapter 5 ──
  {
    id: 'css-c2-bug', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['specificity', 'cascade', 'debugging'],
    title: 'Spot the Bug: Why Is It Still Black?',
    whyMatters: '"Why isn\'t my CSS working?" is the most common CSS question. The answer is almost always specificity.',
    prompt: 'The sale price should be **red**, but it stays black. Find out which rule is winning and fix it. **Don\'t use `!important`.**',
    starterCode: '<style>\n  #today p { color: black; }\n  .sale { color: red; }\n</style>\n<div id="today">\n  <p>Masala tea ₹12</p>\n  <p class="sale">Ginger tea ₹10 (sale!)</p>\n</div>',
    solutionCode: '<style>\n  #today p { color: black; }\n  #today .sale { color: red; }\n</style>\n<div id="today">\n  <p>Masala tea ₹12</p>\n  <p class="sale">Ginger tea ₹10 (sale!)</p>\n</div>',
    testCases: [
      T('The sale price is red', [{ type: 'style', selector: 'p.sale', prop: 'color', value: 'rgb(255, 0, 0)' }]),
      T('The normal price stays black', [{ type: 'style', selector: '#today p:not(.sale)', prop: 'color', value: 'rgb(0, 0, 0)' }]),
      T('No !important', [{ type: 'notSource', value: '!important' }])
    ],
    hints: ['`#today p` is (1,0,1): it has an id. `.sale` is only (0,1,0).', 'Make the sale rule stronger: `#today .sale { color: red; }`.'],
    explanation: '`#today p` (1,0,1) beats `.sale` (0,1,0), even though .sale comes later: one id beats any number of classes. `#today .sale` (1,1,0) is more specific, so it wins. (Better still: avoid ids in CSS so plain classes can win.)'
  },
  // ── CSS Chapter 6 ──
  {
    id: 'css-c6-nav', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['flexbox', 'gap'],
    title: 'Nav Bar in One Row',
    whyMatters: 'Every website has a nav bar, and flexbox is how they are built.',
    prompt: 'Put the nav links in one row:\n- make the `ul` a flex container\n- add a `gap` between items\n- remove the bullets with `list-style: none`',
    starterCode: '<style>\n  nav ul {\n    /* flex, gap, no bullets */\n  }\n</style>\n<nav>\n  <ul>\n    <li><a href="#menu">Menu</a></li>\n    <li><a href="#prices">Prices</a></li>\n    <li><a href="#order">Order</a></li>\n  </ul>\n</nav>',
    solutionCode: '<style>\n  nav ul {\n    display: flex;\n    gap: 16px;\n    list-style: none;\n    padding: 0;\n  }\n</style>\n<nav>\n  <ul>\n    <li><a href="#menu">Menu</a></li>\n    <li><a href="#prices">Prices</a></li>\n    <li><a href="#order">Order</a></li>\n  </ul>\n</nav>',
    testCases: [
      T('The list is a flex row', [{ type: 'style', selector: 'nav ul', prop: 'display', value: 'flex' }]),
      T('There is a gap between links', [{ type: 'notStyle', selector: 'nav ul', prop: 'column-gap', value: 'normal' }]),
      T('No bullets', [{ type: 'style', selector: 'nav li', prop: 'list-style-type', value: 'none' }]),
      T('The links really sit side by side', [{ type: 'sameRow', selector: 'nav li:first-child', other: 'nav li:last-child' }])
    ],
    hints: ['`display: flex;` goes on the parent (the ul).', '`gap: 16px; list-style: none;`'],
    explanation: '`display: flex` on the ul lines its li children up in a row. gap spaces them evenly. list-style: none removes the bullets.'
  },
  {
    id: 'css-c6-center', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['flexbox', 'centering'],
    title: 'Centre the Offer',
    whyMatters: 'Centring things used to be a famous CSS headache. With flexbox it is two lines.',
    prompt: 'Put the offer text in the **exact centre** of the gold box, both left-right and top-bottom. Any method that really centres it passes; this lab shows flexbox, and grid works too.',
    starterCode: '<style>\n  .offer {\n    height: 160px;\n    background: gold;\n  }\n</style>\n<div class="offer"><strong>Buy 2 teas, get a vada free!</strong></div>',
    solutionCode: '<style>\n  .offer {\n    height: 160px;\n    background: gold;\n    display: flex;\n    justify-content: center;\n    align-items: center;\n  }\n</style>\n<div class="offer"><strong>Buy 2 teas, get a vada free!</strong></div>',
    testCases: [
      T('Centred left-right (checked by where it really is, not by which property you used)', [{ type: 'centered', selector: '.offer > *', axis: 'x' }]),
      T('Centred top-bottom', [{ type: 'centered', selector: '.offer > *', axis: 'y' }])
    ],
    hints: ['Start with `display: flex;` on .offer.', '`justify-content: center;` (along the row) and `align-items: center;` (across).'],
    explanation: 'In a flex row, justify-content controls the left-right position and align-items the top-bottom position. Both center = the exact middle.'
  },
  // ── CSS Chapter 7 ──
  {
    id: 'css-c7-grid', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['grid', 'fr', 'gap'],
    title: 'The Menu Board Grid',
    whyMatters: 'Product pages, photo galleries and dashboards are all grids.',
    prompt: 'Make `.board` a grid with **3 equal columns** and a `gap` between the boxes.',
    starterCode: '<style>\n  .board { }\n  .board div { background: cornsilk; padding: 14px; border-radius: 8px; }\n</style>\n<div class="board">\n  <div>Masala tea</div><div>Ginger tea</div><div>Lemon tea</div>\n  <div>Filter coffee</div><div>Badam milk</div><div>Rose milk</div>\n</div>',
    solutionCode: '<style>\n  .board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }\n  .board div { background: cornsilk; padding: 14px; border-radius: 8px; }\n</style>\n<div class="board">\n  <div>Masala tea</div><div>Ginger tea</div><div>Lemon tea</div>\n  <div>Filter coffee</div><div>Badam milk</div><div>Rose milk</div>\n</div>',
    testCases: [
      T('.board is a grid with 3 columns', [{ type: 'gridCols', selector: '.board', min: 3 }]),
      T('The columns are equal (fr)', [{ type: 'rule', selector: '.board', prop: 'grid-template-columns', value: 'fr' }]),
      T('There is a gap', [{ type: 'notStyle', selector: '.board', prop: 'row-gap', value: 'normal' }])
    ],
    hints: ['`display: grid;`', '`grid-template-columns: repeat(3, 1fr); gap: 10px;`'],
    explanation: 'display: grid turns the children into cells. repeat(3, 1fr) makes three equal columns, and gap adds space between rows and columns.'
  },
  // ── CSS Chapter 8 ──
  {
    id: 'css-c9-phone', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['media queries', 'mobile first', 'viewport'],
    title: 'Phone First',
    whyMatters: 'Most people visit websites on phones. Mobile-first layouts are the professional default.',
    prompt: 'Make the board responsive, mobile first:\n- by default `.board` is a grid with **1 column**\n- inside `@media (min-width: 600px)` it becomes **3 columns**\n- add the viewport `<meta>` tag at the top',
    starterCode: '<style>\n  .board { display: grid; gap: 10px; }\n  .board div { background: cornsilk; padding: 14px; }\n  /* add the media query */\n</style>\n<div class="board">\n  <div>Masala tea</div><div>Filter coffee</div><div>Medu vada</div>\n</div>',
    solutionCode: '<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n  .board { display: grid; grid-template-columns: 1fr; gap: 10px; }\n  .board div { background: cornsilk; padding: 14px; }\n  @media (min-width: 600px) {\n    .board { grid-template-columns: repeat(3, 1fr); }\n  }\n</style>\n<div class="board">\n  <div>Masala tea</div><div>Filter coffee</div><div>Medu vada</div>\n</div>',
    testCases: [
      T('The viewport meta tag is there', [{ type: 'attr', selector: 'meta[name="viewport"]', attr: 'content', value: 'width=device-width' }]),
      T('A min-width media query sets the columns', [{ type: 'rule', selector: '.board', media: 'min-width', prop: 'grid-template-columns' }]),
      T('3 columns on a wide screen', [{ type: 'gridCols', selector: '.board', min: 3 }]),
      T('1 column on a 360px phone', [{ type: 'gridCols', selector: '.board', max: 1, width: 360 }])
    ],
    hints: ['`<meta name="viewport" content="width=device-width, initial-scale=1">`', '`@media (min-width: 600px) { .board { grid-template-columns: repeat(3, 1fr); } }`'],
    explanation: 'The phone style comes first (1 column). The media query adds 3 columns only on screens 600px or wider. The viewport tag makes phones report their real width.'
  },
  // ── CSS Chapter 9 ──
  {
    id: 'css-c11-vars', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['custom properties', 'var()', 'transition'],
    title: 'One Brand Colour',
    whyMatters: 'Design systems at every big company are built on CSS variables.',
    prompt: 'Kavi wants to change brand colours easily:\n- define `--brand` on `:root`\n- use `var(--brand)` for the `h1` colour **and** the `button` background\n- give the button a `transition` so its hover change is smooth',
    starterCode: '<style>\n  h1 { color: saddlebrown; }\n  button { background: saddlebrown; color: white; border: 0; padding: 10px 16px; }\n  button:hover { background: darkgreen; }\n</style>\n<h1>Kavi Tea Kadai</h1>\n<button>Order now</button>',
    solutionCode: '<style>\n  :root { --brand: saddlebrown; }\n  h1 { color: var(--brand); }\n  button { background: var(--brand); color: white; border: 0; padding: 10px 16px; transition: background 0.3s; }\n  button:hover { background: darkgreen; }\n</style>\n<h1>Kavi Tea Kadai</h1>\n<button>Order now</button>',
    testCases: [
      T('--brand is defined on :root', [{ type: 'rule', selector: ':root', prop: '--brand' }]),
      T('h1 uses var(--brand)', [{ type: 'rule', selector: 'h1', prop: 'color', value: 'var(--brand)' }]),
      T('The button uses var(--brand)', [{ type: 'rule', selector: 'button', prop: 'background', value: 'var(--brand)' }]),
      T('The button has a transition', [{ type: 'notStyle', selector: 'button', prop: 'transition-duration', value: '0s' }])
    ],
    hints: ['`:root { --brand: saddlebrown; }`', 'Replace each `saddlebrown` with `var(--brand)`, and add `transition: background 0.3s;` to button.'],
    explanation: 'The colour now lives in one place. Change --brand and the heading and button follow. The transition animates the hover change.'
  },
  // ── CSS Chapter 10 ──
  {
    id: 'css-c19-project', track: 'css', type: 'html-code', difficulty: 'hard', concepts: ['variables', 'box-sizing', 'flexbox', 'grid', 'media queries', 'transition'],
    title: 'Kavi\'s Homepage Makeover',
    whyMatters: 'A full page styled by hand from a checklist: exactly the skill you need to direct and check AI-written CSS.',
    prompt: 'Final project! Style the homepage with Divya\'s checklist:\n- `:root` with a `--brand` variable\n- `box-sizing: border-box` on everything, and a `font-family` + `line-height` on body\n- the `header` is a flex row (`justify-content: space-between`)\n- `.menu` is a grid: 1 column by default, **3 columns** inside `@media (min-width: 600px)`\n- `.card` has padding and rounded corners\n- the `button` uses `var(--brand)` and has a `transition`',
    starterCode: '<style>\n  /* 1. variables  2. base  3. header  4. menu grid  5. cards  6. button */\n</style>\n<header>\n  <h1>Kavi Tea Kadai</h1>\n  <nav><a href="#menu">Menu</a> <a href="#order">Order</a></nav>\n</header>\n<main>\n  <section id="menu" class="menu">\n    <div class="card">Masala tea · ₹12</div>\n    <div class="card">Filter coffee · ₹15</div>\n    <div class="card">Medu vada · ₹10</div>\n  </section>\n  <button>Order now</button>\n</main>',
    solutionCode: '<style>\n  :root { --brand: saddlebrown; --soft: cornsilk; }\n  * { box-sizing: border-box; }\n  body { font-family: system-ui, sans-serif; line-height: 1.6; margin: 0; }\n  header { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: var(--brand); color: white; }\n  header a { color: white; margin-left: 12px; }\n  main { padding: 16px; }\n  .menu { display: grid; grid-template-columns: 1fr; gap: 12px; }\n  @media (min-width: 600px) { .menu { grid-template-columns: repeat(3, 1fr); } }\n  .card { background: var(--soft); padding: 16px; border-radius: 12px; }\n  button { margin-top: 16px; background: var(--brand); color: white; border: 0; padding: 12px 20px; border-radius: 8px; transition: background 0.3s; }\n  button:hover { background: darkgreen; }\n</style>\n<header>\n  <h1>Kavi Tea Kadai</h1>\n  <nav><a href="#menu">Menu</a> <a href="#order">Order</a></nav>\n</header>\n<main>\n  <section id="menu" class="menu">\n    <div class="card">Masala tea · ₹12</div>\n    <div class="card">Filter coffee · ₹15</div>\n    <div class="card">Medu vada · ₹10</div>\n  </section>\n  <button>Order now</button>\n</main>',
    testCases: [
      T('A --brand variable on :root', [{ type: 'rule', selector: ':root', prop: '--brand' }]),
      T('border-box everywhere, readable body text', [{ type: 'style', selector: '.card', prop: 'box-sizing', value: 'border-box' }, { type: 'rule', selector: 'body', prop: 'font-family' }, { type: 'rule', selector: 'body', prop: 'line-height' }]),
      T('The header is a flex row, spread out', [{ type: 'style', selector: 'header', prop: 'display', value: 'flex' }, { type: 'style', selector: 'header', prop: 'justify-content', value: 'space-between' }]),
      T('The menu is a responsive grid', [{ type: 'rule', selector: '.menu', media: 'min-width', prop: 'grid-template-columns' }, { type: 'gridCols', selector: '.menu', min: 3 }]),
      T('Cards have padding and rounded corners', [{ type: 'notStyle', selector: '.card', prop: 'padding-top', value: '0px' }, { type: 'notStyle', selector: '.card', prop: 'border-top-left-radius', value: '0px' }]),
      T('The button uses the brand and a transition', [{ type: 'rule', selector: 'button', prop: 'background', value: 'var(--brand)' }, { type: 'notStyle', selector: 'button', prop: 'transition-duration', value: '0s' }]),
      T('Works on a phone: 1 column, no sideways scroll', [{ type: 'gridCols', selector: '.menu', max: 1, width: 360 }, { type: 'fits', width: 360 }])
    ],
    hints: ['Go down the checklist one rule at a time and watch the preview.', 'Copy patterns from the earlier exercises: the card, the grid, the media query.'],
    explanation: 'Variables, border-box, readable text, a flex header, a mobile-first grid, cards and a smooth button: every idea from the CSS track in one page.'
  },
  // ── JavaScript Chapter 1 ──
  {
    id: 'js-c2-greet', track: 'jscore', type: 'code', difficulty: 'easy', concepts: ['strings', 'template literals', 'return'],
    title: 'Vanakkam, Customer',
    whyMatters: 'Building text from values is the first thing every app does: greetings, labels, messages.',
    prompt: 'Finish `greet(name)` so it **returns** a greeting like `Vanakkam, Mani!`. Use a template literal with backticks.',
    functionSignature: 'function greet(name)',
    starterCode: 'function greet(name) {\n  // return `Vanakkam, ...!`\n}',
    solutionCode: 'function greet(name) {\n  return `Vanakkam, ${name}!`;\n}',
    testCases: [
      { input: ['Mani'], expected: 'Vanakkam, Mani!', description: 'greet("Mani")' },
      { input: ['Divya'], expected: 'Vanakkam, Divya!', description: 'greet("Divya")' }
    ],
    hints: ['Backticks let you put values inside text: `` `Hi, ${name}` ``.', 'Don\'t forget `return`, and the `!` at the end.'],
    explanation: 'A template literal (backticks) drops the value of `name` into the text at `${name}`. `return` hands the finished text back to whoever called the function.'
  },
  {
    id: 'js-c2-bill', track: 'jscore', type: 'code', difficulty: 'easy', concepts: ['numbers', 'const', 'arithmetic'],
    title: 'Kavi\'s First Bill',
    whyMatters: 'Prices, totals and taxes: simple maths on variables is in every shop, bank and game.',
    prompt: 'A glass of tea costs `price` rupees. Return the bill for `glasses` glasses **plus a ₹5 parcel charge** if `parcel` is `true`.',
    functionSignature: 'function bill(price, glasses, parcel)',
    starterCode: 'function bill(price, glasses, parcel) {\n  const total = price * glasses;\n  // add 5 when parcel is true\n  return total;\n}',
    solutionCode: 'function bill(price, glasses, parcel) {\n  const total = price * glasses;\n  return parcel ? total + 5 : total;\n}',
    testCases: [
      { input: [12, 2, false], expected: 24, description: '2 teas at ₹12, no parcel' },
      { input: [12, 2, true], expected: 29, description: '2 teas at ₹12, parcel' },
      { input: [15, 1, true], expected: 20, description: '1 coffee at ₹15, parcel' }
    ],
    hints: ['`if (parcel) { ... }` or the short form `parcel ? a : b`.'],
    explanation: '`price * glasses` is the tea cost. When parcel is true we add 5. The ternary `parcel ? total + 5 : total` says "if parcel, this, else that".'
  },
  // ── JavaScript Chapter 2 ──
  {
    id: 'js-c3-open', track: 'jscore', type: 'code', difficulty: 'easy', concepts: ['if', 'comparison', '&&'],
    title: 'Is the Kadai Open?',
    whyMatters: 'Every app makes decisions: is the user logged in, is the shop open, is the cart empty.',
    prompt: 'The kadai opens at 6 and closes at 22 (10 PM). Return `"Open"` if `hour` is from 6 up to (not including) 22, else `"Closed"`.',
    functionSignature: 'function status(hour)',
    starterCode: 'function status(hour) {\n  // use if / else\n}',
    solutionCode: 'function status(hour) {\n  if (hour >= 6 && hour < 22) {\n    return "Open";\n  }\n  return "Closed";\n}',
    testCases: [
      { input: [6], expected: 'Open', description: '6 AM' },
      { input: [21], expected: 'Open', description: '9 PM' },
      { input: [22], expected: 'Closed', description: '10 PM' },
      { input: [3], expected: 'Closed', description: '3 AM' }
    ],
    hints: ['Both must be true: `hour >= 6 && hour < 22`.'],
    explanation: '`&&` means "and": the hour must be at least 6 **and** less than 22. Otherwise the function falls through to "Closed".'
  },
  {
    id: 'js-c2-bug', track: 'jscore', type: 'code', difficulty: 'medium', concepts: ['type coercion', 'Number()', 'debugging'],
    title: 'Spot the Bug: 2 + 3 = 23?',
    whyMatters: 'Values from input boxes are always text. This bug shows up in real forms all the time, including AI-written ones.',
    prompt: 'Mani ordered `"2"` teas and `"3"` coffees (typed into a form, so they are **strings**). The function says the total is `"23"` glasses. Fix it so it returns the number `5`.',
    functionSignature: 'function totalGlasses(teas, coffees)',
    starterCode: 'function totalGlasses(teas, coffees) {\n  return teas + coffees;\n}',
    solutionCode: 'function totalGlasses(teas, coffees) {\n  return Number(teas) + Number(coffees);\n}',
    testCases: [
      { input: ['2', '3'], expected: 5, description: '"2" + "3" glasses' },
      { input: ['10', '0'], expected: 10, description: '"10" + "0" glasses' },
      { input: [1, '4'], expected: 5, description: '1 + "4" glasses' }
    ],
    hints: ['`+` with text glues the text together: "2" + "3" = "23".', 'Turn each into a number first with `Number(...)`.'],
    explanation: 'With strings, `+` joins text. `Number("2")` converts text to a number, so the `+` adds instead of joining.'
  },
  // ── JavaScript Chapter 3 ──
  {
    id: 'js-c5-discount', track: 'jscore', type: 'code', difficulty: 'easy', concepts: ['functions', 'default parameters', 'arrow functions'],
    title: 'Morning Discount',
    whyMatters: 'Small, reusable functions with sensible defaults are how clean code is built.',
    prompt: 'Write an **arrow function** `discounted` that takes a `price` and a `percent` (default `10`) and returns the price after the discount, rounded to a whole rupee with `Math.round`.',
    functionSignature: 'const discounted = (price, percent = 10) =>',
    starterCode: 'const discounted = (price, percent = 10) => {\n  // return the price after the discount\n};',
    solutionCode: 'const discounted = (price, percent = 10) => {\n  return Math.round(price - price * percent / 100);\n};',
    testCases: [
      { input: [100], expected: 90, description: 'discounted(100) uses the 10% default' },
      { input: [100, 25], expected: 75, description: 'discounted(100, 25)' },
      { input: [15, 10], expected: 14, description: 'discounted(15, 10) is rounded' }
    ],
    hints: ['Discount amount = `price * percent / 100`.', 'Wrap the result in `Math.round(...)`.'],
    explanation: '`percent = 10` is a default: used when the caller leaves it out. The arrow function returns the price minus the discount, rounded.'
  },
  // ── JavaScript Chapter 4 ──
  {
    id: 'js-c6-cheap', track: 'jscore', type: 'code', difficulty: 'easy', concepts: ['arrays', 'filter', 'map'],
    title: 'Under ₹15',
    whyMatters: 'filter and map are how every list on every website is prepared: search results, carts, feeds.',
    prompt: 'Given a menu (an array of `{ name, price }`), return the **names** of items that cost **₹15 or less**, in the same order.',
    functionSignature: 'function cheapItems(menu)',
    starterCode: 'function cheapItems(menu) {\n  // filter, then map to names\n}',
    solutionCode: 'function cheapItems(menu) {\n  return menu.filter(item => item.price <= 15).map(item => item.name);\n}',
    testCases: [
      { input: [[{ name: 'Masala tea', price: 12 }, { name: 'Badam milk', price: 25 }, { name: 'Filter coffee', price: 15 }]], expected: ['Masala tea', 'Filter coffee'], description: 'Two cheap items' },
      { input: [[{ name: 'Rose milk', price: 30 }]], expected: [], description: 'Nothing cheap' },
      { input: [[]], expected: [], description: 'Empty menu' }
    ],
    hints: ['`menu.filter(item => item.price <= 15)` keeps the cheap ones.', 'Then `.map(item => item.name)` keeps only the names.'],
    explanation: 'filter keeps the items that pass the test. map turns each kept item into just its name.'
  },
  {
    id: 'js-c4-sales', track: 'jscore', type: 'code', difficulty: 'medium', concepts: ['loops', 'reduce'],
    title: 'Day\'s Sales',
    whyMatters: 'Adding up a list is the heart of every report, invoice and dashboard.',
    prompt: 'Each sale is a number of rupees. Return the **total** of the day\'s sales. An empty day is `0`.',
    functionSignature: 'function dayTotal(sales)',
    starterCode: 'function dayTotal(sales) {\n  let total = 0;\n  // add every sale\n  return total;\n}',
    solutionCode: 'function dayTotal(sales) {\n  let total = 0;\n  for (const s of sales) {\n    total += s;\n  }\n  return total;\n}',
    testCases: [
      { input: [[12, 15, 10]], expected: 37, description: 'Three sales' },
      { input: [[]], expected: 0, description: 'No sales' },
      { input: [[100]], expected: 100, description: 'One sale' }
    ],
    hints: ['`for (const s of sales) { total += s; }`', 'Or in one line: `sales.reduce((sum, s) => sum + s, 0)`.'],
    explanation: 'Start at 0 and add each sale. `for...of` walks the array; `reduce` does the same in one expression.'
  },
  // ── JavaScript Chapter 5 ──
  {
    id: 'js-c7-order', track: 'jscore', type: 'code', difficulty: 'medium', concepts: ['objects', 'destructuring', 'template literals'],
    title: 'Order Slip',
    whyMatters: 'Apps pass data around as objects. Pulling values out and formatting them is daily work.',
    prompt: 'An order looks like `{ item: "Masala tea", qty: 2, price: 12 }`. Return the slip text `2 × Masala tea = ₹24`. Use destructuring to pull out the values.',
    functionSignature: 'function slip(order)',
    starterCode: 'function slip(order) {\n  const { item, qty, price } = order;\n  // return "2 × Masala tea = ₹24"\n}',
    solutionCode: 'function slip(order) {\n  const { item, qty, price } = order;\n  return `${qty} × ${item} = ₹${qty * price}`;\n}',
    testCases: [
      { input: [{ item: 'Masala tea', qty: 2, price: 12 }], expected: '2 × Masala tea = ₹24', description: '2 masala teas' },
      { input: [{ item: 'Medu vada', qty: 3, price: 10 }], expected: '3 × Medu vada = ₹30', description: '3 vadas' }
    ],
    hints: ['The × and ₹ signs are just characters: copy them from the prompt.', '`${qty * price}` works inside a template literal.'],
    explanation: '`const { item, qty, price } = order` makes three variables from the object\'s properties. A template literal builds the slip.'
  },
  // ── JavaScript Chapter 6 ──
  {
    id: 'js-c9-special', track: 'jscore', type: 'dom-code', difficulty: 'easy', concepts: ['querySelector', 'textContent', 'classList'],
    title: 'Change Today\'s Special',
    whyMatters: 'Changing the page from JavaScript is what makes websites interactive. Every framework does exactly this underneath.',
    prompt: 'The page has `<h2 id="special">Loading...</h2>`. With JavaScript:\n- set its text to `Ginger tea`\n- add the class `hot` to it',
    html: '<style>.hot{color:#b3261e}</style>\n<h1>Kavi Tea Kadai</h1>\n<p>Today\'s special:</p>\n<h2 id="special">Loading...</h2>',
    starterCode: 'const special = document.querySelector("#special");\n// change the text, then add the class "hot"\n',
    solutionCode: 'const special = document.querySelector("#special");\nspecial.textContent = "Ginger tea";\nspecial.classList.add("hot");\n',
    testCases: [
      T('The special says "Ginger tea"', [{ type: 'text', selector: '#special', value: 'Ginger tea' }, { type: 'notText', selector: '#special', value: 'Loading' }]),
      T('It has the class "hot"', [{ type: 'exists', selector: '#special.hot' }])
    ],
    hints: ['`special.textContent = "Ginger tea";`', '`special.classList.add("hot");`'],
    explanation: 'querySelector finds the element. textContent replaces its text. classList.add adds a class, so the CSS for `.hot` applies.'
  },
  {
    id: 'js-c9-list', track: 'jscore', type: 'dom-code', difficulty: 'medium', concepts: ['createElement', 'append', 'loops'],
    title: 'Build the Menu from Data',
    whyMatters: 'Real pages are built from data (from a server or a database). This is that, in five lines.',
    prompt: 'The menu is in an array. For **each** item, create an `<li>` with the item\'s name and add it to `<ul id="menu">`.',
    html: '<h2>Menu</h2>\n<ul id="menu"></ul>',
    starterCode: 'const items = ["Masala tea", "Filter coffee", "Medu vada"];\nconst menu = document.querySelector("#menu");\n// for each item: create an li, set its text, append it\n',
    solutionCode: 'const items = ["Masala tea", "Filter coffee", "Medu vada"];\nconst menu = document.querySelector("#menu");\nfor (const name of items) {\n  const li = document.createElement("li");\n  li.textContent = name;\n  menu.append(li);\n}\n',
    testCases: [
      T('The menu has 3 items', [{ type: 'count', selector: '#menu li', min: 3, max: 3 }]),
      T('The items come from the array', [{ type: 'text', selector: '#menu li', value: 'Masala tea' }, { type: 'text', selector: '#menu li', value: 'Medu vada' }]),
      T('Built with createElement (not typed in the HTML)', [{ type: 'source', value: 'createElement' }])
    ],
    hints: ['`const li = document.createElement("li");`', '`li.textContent = name; menu.append(li);` inside a `for...of` loop.'],
    explanation: 'createElement makes a new element in memory, textContent fills it, and append puts it on the page. A loop does it once per item.'
  },
  // ── JavaScript Chapter 7 ──
  {
    id: 'js-c10-counter', track: 'jscore', type: 'dom-code', difficulty: 'easy', concepts: ['addEventListener', 'click', 'state'],
    title: 'Tea Counter',
    whyMatters: 'Click → update a value → show it. That loop is how every like button, cart and game works.',
    prompt: 'Each click on **+1 tea** must add one to the count shown in `<span id="count">`.',
    html: '<p>Teas sold today: <span id="count">0</span></p>\n<button id="add">+1 tea</button>',
    starterCode: 'let count = 0;\nconst button = document.querySelector("#add");\nconst shown = document.querySelector("#count");\n// when the button is clicked: count + 1, then show it\n',
    solutionCode: 'let count = 0;\nconst button = document.querySelector("#add");\nconst shown = document.querySelector("#count");\nbutton.addEventListener("click", () => {\n  count++;\n  shown.textContent = count;\n});\n',
    testCases: [
      T('Starts at 0', [{ type: 'text', selector: '#count', value: '0' }]),
      T('One click shows 1', [{ type: 'click', selector: '#add' }, { type: 'text', selector: '#count', value: '1' }]),
      T('Two more clicks show 3', [{ type: 'click', selector: '#add' }, { type: 'click', selector: '#add' }, { type: 'text', selector: '#count', value: '3' }])
    ],
    hints: ['`button.addEventListener("click", () => { ... });`', 'Inside: `count++;` then `shown.textContent = count;`'],
    explanation: 'addEventListener runs your function on every click. The function updates the variable, then writes it to the page.'
  },
  {
    id: 'js-c10-form', track: 'jscore', type: 'dom-code', difficulty: 'medium', concepts: ['submit', 'preventDefault', 'input value'],
    title: 'Take the Order',
    whyMatters: 'Forms are how users talk to apps. Handling submit without reloading is the core of every web app.',
    prompt: 'When the form is submitted:\n- stop the page from reloading (`preventDefault`)\n- add an `<li>` with the typed name to `<ul id="orders">`\n- clear the input',
    html: '<form id="order">\n  <label for="name">Name</label>\n  <input id="name">\n  <button>Order</button>\n</form>\n<ul id="orders"></ul>',
    starterCode: 'const form = document.querySelector("#order");\nconst input = document.querySelector("#name");\nconst orders = document.querySelector("#orders");\n\nform.addEventListener("submit", (event) => {\n  // 1. stop the reload  2. add an li  3. clear the input\n});\n',
    solutionCode: 'const form = document.querySelector("#order");\nconst input = document.querySelector("#name");\nconst orders = document.querySelector("#orders");\n\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  const li = document.createElement("li");\n  li.textContent = input.value;\n  orders.append(li);\n  input.value = "";\n});\n',
    testCases: [
      T('Submitting "Mani" adds Mani to the list', [{ type: 'type', selector: '#name', value: 'Mani' }, { type: 'submit', selector: '#order' }, { type: 'text', selector: '#orders li', value: 'Mani' }]),
      T('The page did not reload, and the input is cleared', [{ type: 'source', value: 'preventDefault' }, { type: 'count', selector: '#orders li', min: 1 }, { type: 'value', selector: '#name', value: '' }]),
      T('A second order adds a second item', [{ type: 'type', selector: '#name', value: 'Divya' }, { type: 'submit', selector: '#order' }, { type: 'count', selector: '#orders li', min: 2 }])
    ],
    hints: ['First line inside: `event.preventDefault();`', 'Read the box with `input.value`, then set `input.value = "";`.'],
    explanation: 'A form submit normally reloads the page. preventDefault stops that so your code can update the list instead.'
  },
  // ── JavaScript Chapter 8 ──
  {
    id: 'js-c11-menu', track: 'jscore', type: 'code', difficulty: 'medium', concepts: ['async/await', 'promises', 'try/catch'],
    title: 'Load the Menu',
    whyMatters: 'Every app waits for data from a server. async/await with error handling is how it is done well.',
    prompt: '`countItems` gets a function `getMenu` that returns a **Promise** of an array of item names (like `fetch` would). Use `await` to get the array and return how many items there are. If `getMenu` fails, return `0` instead of crashing.',
    functionSignature: 'async function countItems(getMenu)',
    starterCode: 'async function countItems(getMenu) {\n  // const items = await getMenu();\n}',
    solutionCode: 'async function countItems(getMenu) {\n  try {\n    const items = await getMenu();\n    return items.length;\n  } catch (err) {\n    return 0;\n  }\n}',
    testCases: [
      { input: [() => Promise.resolve(['Tea', 'Coffee', 'Vada'])], expected: 3, description: 'The server sends 3 items' },
      { input: [() => new Promise(r => setTimeout(() => r(['Tea']), 50))], expected: 1, description: 'A slow server sends 1 item' },
      { input: [() => Promise.reject(new Error('No network'))], expected: 0, description: 'The network fails' }
    ],
    hints: ['`const items = await getMenu();` waits for the promise.', 'Wrap it in `try { ... } catch (err) { return 0; }`.'],
    explanation: 'await pauses the function until the promise settles. If it rejects, the error jumps to catch, where we return 0 instead of crashing.'
  },
  // ── JavaScript Chapter 9 ──
  {
    id: 'js-c13-cart', track: 'jscore', type: 'code', difficulty: 'medium', concepts: ['JSON.parse', 'try/catch', 'defensive code'],
    title: 'Spot the Bug: The Broken Cart',
    whyMatters: 'Saved data can be missing or broken. Code that trusts it blindly crashes for real users.',
    prompt: 'Kavi\'s app saves the cart as JSON text. `readCart(text)` crashes when the text is broken or missing. Fix it: return the parsed array, or an **empty array** if the text is `null` or not valid JSON.',
    functionSignature: 'function readCart(text)',
    starterCode: 'function readCart(text) {\n  return JSON.parse(text);\n}',
    solutionCode: 'function readCart(text) {\n  try {\n    const cart = JSON.parse(text);\n    return Array.isArray(cart) ? cart : [];\n  } catch (err) {\n    return [];\n  }\n}',
    testCases: [
      { input: ['["Tea","Vada"]'], expected: ['Tea', 'Vada'], description: 'Good JSON' },
      { input: ['{oops'], expected: [], description: 'Broken JSON' },
      { input: [null], expected: [], description: 'Nothing saved yet (null)' }
    ],
    hints: ['JSON.parse throws on bad text: wrap it in `try/catch`.', '`JSON.parse(null)` gives `null`, which is not an array. Check with `Array.isArray`.'],
    explanation: 'try/catch catches the parse error, and Array.isArray makes sure we only return a real list. The app keeps working even with bad saved data.'
  },
  // ── JavaScript Chapter 10 ──
  {
    id: 'js-c20-project', track: 'jscore', type: 'dom-code', difficulty: 'hard', level: 'mastery', concepts: ['events', 'DOM', 'arrays', 'objects', 'state'],
    title: 'Kavi\'s Order App',
    whyMatters: 'A tiny real app: data, events and the page kept in sync. This is the pattern React and every framework automate.',
    prompt: 'Final project! Each menu button has `data-name` and `data-price`. When a button is clicked:\n- add an `<li>` with the item name to `<ul id="cart">`\n- update `<span id="total">` with the new total in rupees (just the number)\n\nThe **Clear** button empties the cart and sets the total back to `0`.',
    html: '<h2>Menu</h2>\n<button class="item" data-name="Masala tea" data-price="12">Masala tea ₹12</button>\n<button class="item" data-name="Filter coffee" data-price="15">Filter coffee ₹15</button>\n<button class="item" data-name="Medu vada" data-price="10">Medu vada ₹10</button>\n<h2>Cart</h2>\n<ul id="cart"></ul>\n<p>Total: ₹<span id="total">0</span></p>\n<button id="clear">Clear</button>',
    starterCode: 'const cart = [];\nconst list = document.querySelector("#cart");\nconst total = document.querySelector("#total");\n\nfunction render() {\n  // rebuild the list and the total from the cart array\n}\n\n// listen to every .item button, and to #clear\n',
    solutionCode: 'const cart = [];\nconst list = document.querySelector("#cart");\nconst total = document.querySelector("#total");\n\nfunction render() {\n  list.innerHTML = "";\n  let sum = 0;\n  for (const item of cart) {\n    const li = document.createElement("li");\n    li.textContent = item.name;\n    list.append(li);\n    sum += item.price;\n  }\n  total.textContent = sum;\n}\n\ndocument.querySelectorAll(".item").forEach(btn => {\n  btn.addEventListener("click", () => {\n    cart.push({ name: btn.dataset.name, price: Number(btn.dataset.price) });\n    render();\n  });\n});\n\ndocument.querySelector("#clear").addEventListener("click", () => {\n  cart.length = 0;\n  render();\n});\n',
    testCases: [
      T('Clicking Masala tea adds it to the cart', [{ type: 'click', selector: '.item[data-name="Masala tea"]' }, { type: 'text', selector: '#cart li', value: 'Masala tea' }, { type: 'text', selector: '#total', value: '12' }]),
      T('Adding a vada makes the total 22', [{ type: 'click', selector: '.item[data-name="Medu vada"]' }, { type: 'count', selector: '#cart li', min: 2, max: 2 }, { type: 'text', selector: '#total', value: '22' }]),
      T('Prices are added as numbers (not "1210")', [{ type: 'notText', selector: '#total', value: '1210' }]),
      T('Clear empties the cart', [{ type: 'click', selector: '#clear' }, { type: 'count', selector: '#cart li', max: 0 }, { type: 'text', selector: '#total', value: '0' }])
    ],
    hints: ['`document.querySelectorAll(".item").forEach(btn => btn.addEventListener("click", ...))`', 'Read the data with `btn.dataset.name` and `Number(btn.dataset.price)`.', 'Keep the cart in the array, and let `render()` rebuild the page from it.'],
    explanation: 'The cart array is the single source of truth. Every click changes the array, then render() redraws the list and total from it. That is exactly the idea behind React.'
  }
];

// Keep CSS exercises in chapter order (stable), so the track page and "next" follow the lessons.
(function () {
  const chOf = c => Number((c.id.match(/^css-(?:kc-)?c(\d+)-/) || [])[1] || 99);
  const css = FRONTEND_CHALLENGES.filter(c => c.track === 'css').concat(CSS_MORE, CSS_P1, CSS_PROJECTS, CSS_P3, CSS_LABS)
    .map((c, i) => ({ c, i })).sort((a, b) => chOf(a.c) - chOf(b.c) || a.i - b.i).map(x => x.c);
  const first = FRONTEND_CHALLENGES.findIndex(c => c.track === 'css');
  const rest = FRONTEND_CHALLENGES.filter(c => c.track !== 'css');
  FRONTEND_CHALLENGES.length = 0;
  FRONTEND_CHALLENGES.push(...rest.slice(0, first), ...css, ...rest.slice(first));
})();

// Keep JavaScript exercises in chapter order too (old + new sets).
(function () {
  const chOf = c => Number((c.id.match(/^js-(?:kc-)?c(\d+)-/) || [])[1] || 99);
  const js = FRONTEND_CHALLENGES.filter(c => c.track === 'jscore').concat(JS_P1, JS_P2, JS_LABS)
    .map((c, i) => ({ c, i })).sort((a, b) => chOf(a.c) - chOf(b.c) || a.i - b.i).map(x => x.c);
  const first = FRONTEND_CHALLENGES.findIndex(c => c.track === 'jscore');
  const rest = FRONTEND_CHALLENGES.filter(c => c.track !== 'jscore');
  FRONTEND_CHALLENGES.length = 0;
  FRONTEND_CHALLENGES.push(...rest.slice(0, first), ...js, ...rest.slice(first));
})();

// TypeScript exercises (graded by the real compiler, see executeTS), in chapter order, after JavaScript.
(function () {
  const chOf = c => Number((c.id.match(/^ts-(?:kc-)?c(\d+)-/) || [])[1] || 99);
  const ts = TS_P1.concat(TS_P2, TS_LABS).map((c, i) => ({ c, i })).sort((a, b) => chOf(a.c) - chOf(b.c) || a.i - b.i).map(x => x.c);
  FRONTEND_CHALLENGES.push(...ts);
})();

// React exercises (real React in a sandbox, see executeReact), in chapter order, after TypeScript.
(function () {
  const chOf = c => Number((c.id.match(/^react-(?:kc-)?c(\d+)-/) || [])[1] || 99);
  const rx = REACT_P1.concat(REACT_P2, REACT_LABS).map((c, i) => ({ c, i })).sort((a, b) => chOf(a.c) - chOf(b.c) || a.i - b.i).map(x => x.c);
  FRONTEND_CHALLENGES.push(...rx);
})();

// One exercise for each lab that had none. Lists follow the links in the lesson, see placement.js.
FRONTEND_CHALLENGES.push(...HTML_LABS);
