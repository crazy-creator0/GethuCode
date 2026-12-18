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
  }
];
