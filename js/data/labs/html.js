/** One exercise for each HTML lab that had none (Dec 2026). The lab links it by its title. */
import { M, P } from '../exerciseKit.js';
import { T, txt, notTxt, has, none, count, attr, uses, avoid } from '../reactHelpers.js';

export const HTML_LABS = [
  P('html-c1-symbols', 'easy', ['entities', 'comments', 'br'], 'The Text That Disappeared',
    'Prices like "< ₹20", code samples and names with & all break when the browser reads them as tags.',
    'Kavi typed this page by hand and three things look wrong. Fix them:\n- the first paragraph must show exactly `Tea & coffee <small cup>`, with the signs written as entities\n- the address must show on **two lines**, inside one paragraph\n- the note to the milkman must not show on the page. Keep it in the code as a comment',
    `<h1>Kavi Tea Kadai</h1>
<p id="offer">Tea & coffee <small cup></p>
<p id="address">12, Wall Tax Road
Chennai</p>
<p>Milk order: call Ravi</p>
`,
    `<h1>Kavi Tea Kadai</h1>
<p id="offer">Tea &amp; coffee &lt;small cup&gt;</p>
<p id="address">12, Wall Tax Road<br>
Chennai</p>
<!-- Milk order: call Ravi -->
`,
    [T('The page shows "Tea & coffee <small cup>"', txt('#offer', 'Tea & coffee <small cup>')),
      T('The signs are written as entities', uses('&amp;[\\s\\S]*&lt;small cup&gt;', 'Write & as &amp; and the two brackets as &lt; and &gt;.')),
      T('The address breaks into two lines in one paragraph', has('#address > br'), txt('#address', 'Chennai')),
      T('The milk note is only a comment', notTxt('body', 'call Ravi'), uses('<!--[\\s\\S]*call Ravi[\\s\\S]*-->', 'Keep the milk note in the code, between <!-- and -->.'))],
    ['The browser reads `<small cup>` as a tag. The table in the lab shows how to write `<` and `>`.', 'A new line in the code is only a space on the page. `<br>` makes a real one.', 'A comment starts with `<!--` and ends with `-->`.'],
    '`<small cup>` looked like a tag, so the browser made an element of it and showed no text. Entities say "show this sign". Spaces and new lines collapse into one space, and a comment stays in the file only. Everyone can read it there, so never put a secret in one.'),
  M('html-c1-repair', 'medium', ['DOM', 'error recovery'], 'Predict: Count the Paragraphs',
    'When CSS or JavaScript "misses" an element, the browser often built something else than you wrote.',
    'You open F12 → Elements on this page. How many `<p>` elements are in the DOM?',
    '<p>Today\'s menu:\n  <div>Masala tea</div>\n</p>',
    ['Two, and the second one is empty', 'One, with the div inside it, exactly as it is written in the file', 'One, and the div after it', 'None, only an error message'],
    ['A `<p>` can\'t hold a `<div>`. What does the browser do when the `<div>` starts?', 'Then a lonely `</p>` is left over. The browser repairs that one too.'],
    'The `<div>` closes the first `<p>` early. The `</p>` at the end then has no partner, so the browser adds an empty `<p></p>` for it. View Source shows your text, Elements shows this repaired tree.'),
  P('html-c2-offer', 'easy', ['strong', 'del and ins', 'small', 'sub'], 'The Offer Board',
    'Shops, news sites and price lists use these tags every day. Screen readers and search engines read their meaning.',
    'The words are ready. Mark each part with the tag that has the right **meaning**:\n- `Very hot!` is an important warning\n- `₹15` is the old price that no longer counts, `₹12` is the new price\n- `Offer ends Sunday` is fine print\n- in `H2O` the 2 stands below the line',
    `<h1>Today's offer</h1>
<p>Very hot! Hold the glass at the top.</p>
<p>Masala tea ₹15 ₹12</p>
<p>Offer ends Sunday</p>
<p>Made with filtered H2O.</p>
`,
    `<h1>Today's offer</h1>
<p><strong>Very hot!</strong> Hold the glass at the top.</p>
<p>Masala tea <del>₹15</del> <ins>₹12</ins></p>
<p><small>Offer ends Sunday</small></p>
<p>Made with filtered H<sub>2</sub>O.</p>
`,
    [T('The warning is important', txt('strong', 'Very hot!'), notTxt('strong', 'Hold')),
      T('The old price is removed, the new one is added', txt('del', '₹15'), notTxt('del', '₹12'), txt('ins', '₹12'), notTxt('ins', '₹15')),
      T('The end date is fine print', txt('small', 'Offer ends Sunday')),
      T('The 2 in H2O stands below the line', txt('sub', '2'), notTxt('sub', 'O'), txt('body', 'H2O'))],
    ['Look at the "Meaning" column of the table, not at how the tag looks.', '`<del>` for the old price and `<ins>` for the new one.'],
    'Each tag says what the words **mean**. `<b>` would look like `<strong>`, but a screen reader and a search engine would not know that it matters.'),
  P('html-c6-choices', 'medium', ['select', 'radio', 'checkbox', 'fieldset', 'textarea'], 'Let the Customer Choose',
    'Picking the right control means fewer wrong orders and less typing on a phone.',
    'Finish the order form. Every control needs a label:\n- a `<select>` with the name `drink` and at least 3 drinks\n- a `<fieldset>` with a `<legend>` and two radio buttons for the size. Only **one** can be picked, and one is picked already\n- a checkbox with the name `parcel`\n- a `<textarea>` with the name `note`',
    `<h1>Order</h1>
<form>
  <!-- drink, size, parcel, note -->
  <button>Order</button>
</form>
`,
    `<h1>Order</h1>
<form>
  <label for="drink">Drink</label>
  <select id="drink" name="drink">
    <option value="tea">Masala tea</option>
    <option value="coffee">Filter coffee</option>
    <option value="milk">Rose milk</option>
  </select>

  <fieldset>
    <legend>Size</legend>
    <label><input type="radio" name="size" value="small" checked> Small</label>
    <label><input type="radio" name="size" value="large"> Large</label>
  </fieldset>

  <label><input type="checkbox" name="parcel" value="yes"> Parcel</label>

  <label for="note">Note for Kavi</label>
  <textarea id="note" name="note" rows="3"></textarea>

  <button>Order</button>
</form>
`,
    [T('A list of at least 3 drinks', count('select[name="drink"] option', 3, 99)),
      T('The sizes are a group with a title', has('fieldset > legend'), count('fieldset input[type="radio"]', 2, 99)),
      T('Exactly one size can be picked, and one is picked at the start', count('input[type="radio"][name="size"]', 2, 99), none('input[type="radio"]:not([name="size"])'), count('input[type="radio"]:checked', 1)),
      T('Each radio button sends its own value', has('input[type="radio"][value]'), none('input[type="radio"]:not([value])')),
      T('A checkbox for the parcel', has('input[type="checkbox"][name="parcel"]')),
      T('Room for a longer note', has('textarea[name="note"]'))],
    ['Radio buttons belong together when they have the same `name`.', '`checked` picks one at the start.', 'Without `value`, every radio button sends the word "on".'],
    'Use radio buttons for a few choices where only one counts, a select for a longer list, a checkbox for yes or no, and a textarea for several lines. The shared `name` is what makes the radio buttons one group.'),
  P('html-c8-result', 'medium', ['title', 'meta description', 'SEO'], 'Every Page Is Called Home',
    'The title and the description are the only advertisement you get in a search result, and they are free.',
    'All pages of Kavi\'s site have the title `Home`. This is the page for **party orders**. Write a head that helps people find it:\n- a `<title>` of 20 to 60 characters with the words `Party orders` and `Kavi`\n- a description of 70 to 160 characters\n- the language of the page (English) and the viewport tag for phones',
    `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Home</title>
</head>
<body>
  <h1>Party orders</h1>
  <p>Tea and vada for 20 to 200 guests.</p>
</body>
</html>`,
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Party orders: tea and vada | Kavi Tea Kadai</title>
  <meta name="description" content="Fresh tea and hot vada for 20 to 200 guests, brought to your home or office in Chennai. Order one day before.">
</head>
<body>
  <h1>Party orders</h1>
  <p>Tea and vada for 20 to 200 guests.</p>
</body>
</html>`,
    [T('The title says what this page is about', txt('title', 'Party orders'), txt('title', 'Kavi')),
      T('The title has 20 to 60 characters', uses('<title>\\s*[^<\\s][^<]{18,58}[^<\\s]\\s*</title>', 'Google cuts long titles, and short ones say too little. Use 20 to 60 characters.')),
      T('The description has 70 to 160 characters', uses('<meta(?=[^>]*name="description")(?=[^>]*content="[^"]{70,160}")[^>]*>', 'Add <meta name="description" content="..."> with 70 to 160 characters.')),
      T('The page names its language', attr('html', 'lang', 'en')),
      T('The page fits a phone', attr('meta[name="viewport"]', 'content', 'width=device-width'))],
    ['Put the most important words first: `Party orders ...`.', 'The description is a sentence for people. Who is it for, what do they get, where?', '`<html lang="en">` and `<meta name="viewport" content="width=device-width, initial-scale=1">`'],
    'Each page has its own title and its own description, because each one answers another search. Google may choose other text for the result, but a clear description is used often.'),
  M('html-c9-paint', 'medium', ['render blocking', 'performance'], 'Predict: When Does the Heading Appear?',
    'Most slow pages are not big. They wait for a file that the first screen doesn\'t need.',
    'The browser downloads all three files at the same time: the CSS takes 1 second, the script 2 seconds, the photo 4 seconds. When can the visitor see the heading?',
    '<head>\n  <link rel="stylesheet" href="style.css">\n  <script src="app.js"></script>\n</head>\n<body>\n  <h1>Kavi Tea Kadai</h1>\n  <img src="kadai.jpg" alt="The kadai" width="800" height="600">\n</body>',
    ['After about 2 seconds, when the CSS and the script are there', 'After about 1 second, because only the CSS can hold back the heading', 'After about 4 seconds', 'At once: text never waits'],
    ['Which files stop the browser from reading on or from painting?', 'A plain script in the head stops the reading. The `<h1>` comes after it.'],
    'The browser can\'t read the `<body>` before the plain script has arrived and run, so the heading waits 2 seconds. The CSS is ready by then, and images never block. With `defer` on the script the heading would show after about 1 second.'),
  P('html-c9-hints', 'medium', ['preload', 'preconnect', 'prefetch'], 'Too Many Head Starts',
    'Hints are easy to copy and easy to overdo. A page that preloads everything gets slower.',
    'Somebody preloaded every picture. Repair the head:\n- keep **one** preload, for `/hero.webp`, the big picture at the top\n- open the connection to `https://fonts.gstatic.com` early (with `crossorigin`)\n- let the browser fetch `/order.html`, the **next** page, when it has nothing else to do',
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Kavi Tea Kadai</title>
  <link rel="preload" href="/hero.webp" as="image">
  <link rel="preload" href="/tea.webp" as="image">
  <link rel="preload" href="/vada.webp" as="image">
  <link rel="preload" href="/order.html" as="document">
</head>
<body>
  <h1>Kavi Tea Kadai</h1>
</body>
</html>`,
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Kavi Tea Kadai</title>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" href="/hero.webp" as="image">
  <link rel="prefetch" href="/order.html">
</head>
<body>
  <h1>Kavi Tea Kadai</h1>
</body>
</html>`,
    [T('Only the hero picture is preloaded', count('link[rel="preload"]', 1), has('link[rel="preload"][href="/hero.webp"][as="image"]')),
      T('The connection to the font server opens early', has('link[rel="preconnect"][href^="https://fonts.gstatic.com"][crossorigin]')),
      T('The next page is fetched when there is time', has('link[rel="prefetch"][href="/order.html"]'))],
    ['One word per question: this page now? A server soon? The next page?', '`preload`, `preconnect` and `prefetch` are values of `rel`.'],
    'A preload says "before the others". When four files say that, nobody is first. `preconnect` only opens the line to a server, and `prefetch` waits until the browser is idle.'),
  P('html-c10-tree', 'easy', ['DOM tree', 'nesting', 'parents and children'], 'From the Tree Back to HTML',
    'DevTools shows a tree. Reading it well makes CSS selectors and JavaScript easy.',
    'This is the tree that DevTools shows. Write the HTML that builds it:\n```\nbody\n├── header\n│   └── h1  "Kavi Tea Kadai"\n└── main\n    ├── p  "Open now"\n    └── ul\n        ├── li  "Tea"\n        └── li  "Vada"\n            └── em  "hot"\n```',
    '<!-- write the elements of the tree here: header and main with their children -->\n',
    `<header>
  <h1>Kavi Tea Kadai</h1>
</header>
<main>
  <p>Open now</p>
  <ul>
    <li>Tea</li>
    <li>Vada <em>hot</em></li>
  </ul>
</main>
`,
    [T('The body has two children: header and main', count('body > *', 2), has('body > header + main')),
      T('The h1 is a child of the header', txt('header > h1', 'Kavi Tea Kadai')),
      T('The main part holds a paragraph and then a list', count('main > *', 2), txt('main > p:first-child', 'Open now'), has('main > p + ul')),
      T('The list has two items', count('main > ul > *', 2), count('main > ul > li', 2), txt('li:first-child', 'Tea')),
      T('"hot" is an em inside the second item', txt('li:last-child', 'Vada'), txt('li:last-child > em', 'hot'), notTxt('em', 'Vada'))],
    ['One step to the right in the tree means: inside the element above.', 'Close the `<em>` before the `</li>`.'],
    'Parent and child in the tree is outer and inner tag in the text. A CSS selector like `main > ul > li` walks down exactly this tree.'),
  P('html-c10-plain', 'medium', ['progressive enhancement', 'forms', 'links'], 'It Works Without JavaScript',
    'On a slow train connection the script may never arrive. A real form and a real link work anyway.',
    'Search and download only work with a script here, and only with a mouse. Repair both with plain HTML:\n- the search is a **form** that sends its text to `/search` with the method `get`. The field is called `q` and has a label\n- `Download the menu` is a **link** to `menu.pdf`\n- no `onclick` is left',
    `<h1>Kavi Tea Kadai</h1>
<div>
  Search the menu
  <span contenteditable="true"></span>
  <div onclick="startSearch()">Search</div>
</div>
<span onclick="openMenu()">Download the menu</span>
`,
    `<h1>Kavi Tea Kadai</h1>
<form action="/search" method="get">
  <label for="q">Search the menu</label>
  <input id="q" name="q" type="search">
  <button>Search</button>
</form>
<a href="menu.pdf">Download the menu</a>
`,
    [T('A form sends the search to /search', has('form[action="/search"]'), none('form[method="post"]')),
      T('The search text has the name q', has('form input[name="q"]')),
      T('The form has a button that sends it', has('form button:not([type="button"]), form input[type="submit"]')),
      T('The menu is a real link', txt('a[href="menu.pdf"]', 'Download the menu')),
      T('Nothing depends on a script', none('[onclick]'), avoid('<script'))],
    ['The browser can send a form and follow a link by itself.', 'Without `name="q"` the browser sends nothing for that field.', 'A `<button>` in a form sends it when it has no other `type`.'],
    'The browser builds the address `/search?q=tea` by itself, Enter works in the field, and Tab reaches everything. You can still add a live search with JavaScript later, on top of this.'),
  P('html-c11-popover', 'medium', ['popover', 'popovertarget'], 'Two Little Windows, No Script',
    'Menus, tips and small offers used to need a library. Now two attributes do it, with Esc and focus included.',
    'Add two buttons and two small windows that open **without JavaScript**:\n- the button `Offers` opens a box with the id `offers` that says `Buy 2 teas, get a vada free!`\n- the button `Opening hours` opens a box with the id `hours` that says `6 AM to 10 PM`\n\nBoth boxes stay hidden until their button is clicked.',
    `<h1>Kavi Tea Kadai</h1>
<div>Buy 2 teas, get a vada free!</div>
<div>6 AM to 10 PM</div>
`,
    `<h1>Kavi Tea Kadai</h1>
<button type="button" popovertarget="offers">Offers</button>
<div id="offers" popover>Buy 2 teas, get a vada free!</div>

<button type="button" popovertarget="hours">Opening hours</button>
<div id="hours" popover>6 AM to 10 PM</div>
`,
    [T('Both boxes are popovers', txt('#offers[popover]', 'Buy 2 teas'), txt('#hours[popover]', '6 AM')),
      T('Each button opens its own box', txt('button[popovertarget="offers"]', 'Offers'), txt('button[popovertarget="hours"]', 'Opening hours')),
      T('The boxes are hidden at the start', { type: 'style', selector: '#offers', prop: 'display', value: 'none' }, { type: 'style', selector: '#hours', prop: 'display', value: 'none' }),
      T('No JavaScript is used', avoid('<script'), none('[onclick]'))],
    ['The box gets the attribute `popover` and an `id`.', 'The button names that id: `popovertarget="offers"`.'],
    '`popover` hides the box and puts it on top of the page when it opens. A click outside or Esc closes it. For a question that needs an answer, such as "Place this order?", use a `<dialog>` with `showModal()`.'),
  P('html-c12-plan', 'medium', ['landmarks', 'planning', 'sections'], 'From the Plan to the Boxes',
    'A sketch of boxes takes two minutes and saves hours. It is also the best text to give an AI tool.',
    'Mani planned the page of the library like this. Write the boxes in HTML, with a heading in each section:\n```\nheader   h1 Mani Library\n         nav: links to #books and #visit\nmain     section#books   h2 + a list of 2 or more books\n         section#visit   h2 + a paragraph\nfooter   phone link\n```',
    '<!-- header, main and footer from the plan -->\n',
    `<header>
  <h1>Mani Library</h1>
  <nav>
    <a href="#books">Books</a>
    <a href="#visit">Visit us</a>
  </nav>
</header>
<main>
  <section id="books">
    <h2>New books</h2>
    <ul>
      <li>Ponniyin Selvan</li>
      <li>Malgudi Days</li>
    </ul>
  </section>
  <section id="visit">
    <h2>Visit us</h2>
    <p>Open from 9 AM to 6 PM.</p>
  </section>
</main>
<footer>
  <a href="tel:+919800000000">Call Mani</a>
</footer>
`,
    [T('Header, main and footer stand in this order', has('body > header'), has('header ~ main'), has('main ~ footer')),
      T('The header has the name and the navigation', txt('header h1', 'Mani Library'), has('header nav a[href="#books"]'), has('header nav a[href="#visit"]')),
      T('The books section has a heading and a list', has('main > section#books > h2'), count('#books ul > li', 2, 99)),
      T('The visit section has a heading and a paragraph', has('main > section#visit > h2'), has('#visit > p')),
      T('The footer has a phone link', has('footer a[href^="tel:"]'))],
    ['Write the empty boxes first: `<header>`, `<main>`, `<footer>`. Then fill them.', 'The links in the `nav` jump to the ids of the sections.', 'A phone link starts with `tel:`.'],
    'Every line of the plan became one element. When an AI tool writes a page for you, compare it with your plan in the same way: is each box there, once, in the right place?')
];
