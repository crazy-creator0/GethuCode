/**
 * Hands-on frontend exercises: the learner writes a real page and the checker looks at the
 * page they built (type "html-code", graded by js/engine/htmlgrader.js).
 * Ids follow <track>-c<chapter>-<topic> so the track page can group them by chapter.
 */

const T = (description, checks) => ({ input: [], expected: true, description, checks });

export const FRONTEND_CHALLENGES = [
  // ── HTML Chapter 1 ──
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
  // ── HTML Chapter 2 ──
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
  // ── HTML Chapter 3 ──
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
  // ── HTML Chapter 4 ──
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
  // ── HTML Chapter 5 ──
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
  // ── HTML Chapter 6 ──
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
  // ── HTML Chapter 7 ──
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
  // ── HTML Chapter 8 ──
  {
    id: 'html-c8-project', track: 'html', type: 'html-code', difficulty: 'hard', concepts: ['semantic HTML', 'lists', 'tables', 'forms', 'links', 'images'],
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
    id: 'css-c2-special', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['class selector'],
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
    id: 'css-c2-hover', track: 'css', type: 'html-code', difficulty: 'easy', concepts: [':hover', 'descendant selector'],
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
    id: 'css-c3-readable', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['font-family', 'line-height', 'rem'],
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
    id: 'css-c4-card', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['padding', 'border', 'border-radius', 'max-width', 'margin auto'],
    title: 'The Menu Card',
    whyMatters: 'Cards are everywhere: products, posts, profiles. They are just the box model used well.',
    prompt: 'Turn `.card` into a real card:\n- `padding` inside\n- a `border`\n- rounded corners with `border-radius`\n- `max-width: 320px` and centred with `margin: 0 auto`',
    starterCode: '<style>\n  .card {\n    background: cornsilk;\n  }\n</style>\n<div class="card">\n  <h3>Masala tea</h3>\n  <p>₹12 · ginger, cardamom, love</p>\n</div>',
    solutionCode: '<style>\n  .card {\n    background: cornsilk;\n    padding: 16px;\n    border: 2px solid saddlebrown;\n    border-radius: 12px;\n    max-width: 320px;\n    margin: 0 auto;\n  }\n</style>\n<div class="card">\n  <h3>Masala tea</h3>\n  <p>₹12 · ginger, cardamom, love</p>\n</div>',
    testCases: [
      T('The card has padding', [{ type: 'notStyle', selector: '.card', prop: 'padding-top', value: '0px' }]),
      T('The card has a border', [{ type: 'notStyle', selector: '.card', prop: 'border-top-width', value: '0px' }, { type: 'notStyle', selector: '.card', prop: 'border-top-style', value: 'none' }]),
      T('The corners are rounded', [{ type: 'notStyle', selector: '.card', prop: 'border-top-left-radius', value: '0px' }]),
      T('max-width 320px and centred', [{ type: 'style', selector: '.card', prop: 'max-width', value: '320px' }, { type: 'notStyle', selector: '.card', prop: 'margin-left', value: '0px' }])
    ],
    hints: ['`padding: 16px; border: 2px solid saddlebrown; border-radius: 12px;`', '`max-width: 320px; margin: 0 auto;` centres it.'],
    explanation: 'Padding is the space inside, the border is the frame, border-radius rounds it. max-width + margin auto keeps it narrow and in the middle.'
  },
  {
    id: 'css-c4-bug', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['box-sizing', 'debugging'],
    title: 'Spot the Bug: Too Wide',
    whyMatters: 'This bug appears in almost every beginner (and AI-written) layout. Spotting it fast saves hours.',
    prompt: 'The banner has `width: 100%` but sticks out past the right edge. **Fix it without removing the padding or border.**',
    starterCode: '<style>\n  .banner {\n    width: 100%;\n    padding: 20px;\n    border: 4px solid saddlebrown;\n    background: gold;\n  }\n</style>\n<div class="banner">Buy 2 teas, get a vada free!</div>',
    solutionCode: '<style>\n  * { box-sizing: border-box; }\n  .banner {\n    width: 100%;\n    padding: 20px;\n    border: 4px solid saddlebrown;\n    background: gold;\n  }\n</style>\n<div class="banner">Buy 2 teas, get a vada free!</div>',
    testCases: [
      T('The banner keeps its padding and border', [{ type: 'style', selector: '.banner', prop: 'padding-left', value: '20px' }, { type: 'style', selector: '.banner', prop: 'border-left-width', value: '4px' }]),
      T('Width now includes padding and border', [{ type: 'style', selector: '.banner', prop: 'box-sizing', value: 'border-box' }])
    ],
    hints: ['By default, padding and border are added on top of the width.', 'Add `box-sizing: border-box;` (on `.banner`, or on `*` for the whole page).'],
    explanation: 'With the default content-box, width 100% + 40px padding + 8px border = wider than the screen. border-box makes width include padding and border.'
  },
  // ── CSS Chapter 5 ──
  {
    id: 'css-c5-bug', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['specificity', 'cascade', 'debugging'],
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
    hints: ['`#today p` has an id (100 points). `.sale` has only a class (10 points).', 'Make the sale rule stronger: `#today .sale { color: red; }`.'],
    explanation: '`#today p` (id + tag = 101) beats `.sale` (10), even though .sale comes later. `#today .sale` (110) is more specific, so it wins.'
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
      T('No bullets', [{ type: 'style', selector: 'nav li', prop: 'list-style-type', value: 'none' }])
    ],
    hints: ['`display: flex;` goes on the parent (the ul).', '`gap: 16px; list-style: none;`'],
    explanation: '`display: flex` on the ul lines its li children up in a row. gap spaces them evenly. list-style: none removes the bullets.'
  },
  {
    id: 'css-c6-center', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['flexbox', 'centering'],
    title: 'Centre the Offer',
    whyMatters: 'Centring things used to be a famous CSS headache. With flexbox it is two lines.',
    prompt: 'Put the offer text in the **exact centre** of the gold box, both left-right and top-bottom, using flexbox.',
    starterCode: '<style>\n  .offer {\n    height: 160px;\n    background: gold;\n  }\n</style>\n<div class="offer"><strong>Buy 2 teas, get a vada free!</strong></div>',
    solutionCode: '<style>\n  .offer {\n    height: 160px;\n    background: gold;\n    display: flex;\n    justify-content: center;\n    align-items: center;\n  }\n</style>\n<div class="offer"><strong>Buy 2 teas, get a vada free!</strong></div>',
    testCases: [
      T('.offer is a flex container', [{ type: 'style', selector: '.offer', prop: 'display', value: 'flex' }]),
      T('Centred left-right', [{ type: 'style', selector: '.offer', prop: 'justify-content', value: 'center' }]),
      T('Centred top-bottom', [{ type: 'style', selector: '.offer', prop: 'align-items', value: 'center' }])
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
    id: 'css-c8-phone', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['media queries', 'mobile first', 'viewport'],
    title: 'Phone First',
    whyMatters: 'Most people visit websites on phones. Mobile-first layouts are the professional default.',
    prompt: 'Make the board responsive, mobile first:\n- by default `.board` is a grid with **1 column**\n- inside `@media (min-width: 600px)` it becomes **3 columns**\n- add the viewport `<meta>` tag at the top',
    starterCode: '<style>\n  .board { display: grid; gap: 10px; }\n  .board div { background: cornsilk; padding: 14px; }\n  /* add the media query */\n</style>\n<div class="board">\n  <div>Masala tea</div><div>Filter coffee</div><div>Medu vada</div>\n</div>',
    solutionCode: '<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n  .board { display: grid; grid-template-columns: 1fr; gap: 10px; }\n  .board div { background: cornsilk; padding: 14px; }\n  @media (min-width: 600px) {\n    .board { grid-template-columns: repeat(3, 1fr); }\n  }\n</style>\n<div class="board">\n  <div>Masala tea</div><div>Filter coffee</div><div>Medu vada</div>\n</div>',
    testCases: [
      T('The viewport meta tag is there', [{ type: 'attr', selector: 'meta[name="viewport"]', attr: 'content', value: 'width=device-width' }]),
      T('A min-width media query sets the columns', [{ type: 'rule', selector: '.board', media: 'min-width', prop: 'grid-template-columns' }]),
      T('3 columns on a wide screen', [{ type: 'gridCols', selector: '.board', min: 3 }])
    ],
    hints: ['`<meta name="viewport" content="width=device-width, initial-scale=1">`', '`@media (min-width: 600px) { .board { grid-template-columns: repeat(3, 1fr); } }`'],
    explanation: 'The phone style comes first (1 column). The media query adds 3 columns only on screens 600px or wider. The viewport tag makes phones report their real width.'
  },
  // ── CSS Chapter 9 ──
  {
    id: 'css-c9-vars', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['custom properties', 'var()', 'transition'],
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
    id: 'css-c10-project', track: 'css', type: 'html-code', difficulty: 'hard', concepts: ['variables', 'box-sizing', 'flexbox', 'grid', 'media queries', 'transition'],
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
      T('The button uses the brand and a transition', [{ type: 'rule', selector: 'button', prop: 'background', value: 'var(--brand)' }, { type: 'notStyle', selector: 'button', prop: 'transition-duration', value: '0s' }])
    ],
    hints: ['Go down the checklist one rule at a time and watch the preview.', 'Copy patterns from the earlier exercises: the card, the grid, the media query.'],
    explanation: 'Variables, border-box, readable text, a flex header, a mobile-first grid, cards and a smooth button: every idea from the CSS track in one page.'
  }
];
