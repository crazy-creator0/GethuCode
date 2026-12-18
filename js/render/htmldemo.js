/**
 * "Watch it build" demos for the HTML and CSS tracks.
 *
 * Each chapter has one small page that builds itself step by step: a line of code is
 * added, the live page beside it updates, and a one-line note says what just happened.
 * The preview frame has no allow-scripts, so it only shows the markup.
 */

const S = (add, say) => ({ add, say });

export const HTML_DEMOS = {
  1: { title: 'Kavi\'s first page', steps: [
    S('<h1>Kavi Tea Kadai</h1>', '<h1> is the big signboard: the main heading.'),
    S('<p>Fresh masala tea from 6 AM.</p>', '<p> is a normal sentence: a paragraph.'),
    S('<p title="We open at 6 AM">Hover me</p>', 'title="..." is an attribute: extra information inside the opening tag.')
  ] },
  2: { title: 'The menu board', steps: [
    S('<h1>Kavi Tea Kadai</h1>', 'One h1 for the page title.'),
    S('<h2>Menu</h2>', 'h2 is a section title, one level below.'),
    S('<ul>\n  <li>Masala tea</li>', 'ul starts a bullet list. li is one item.'),
    S('  <li>Filter coffee</li>\n  <li>Medu vada</li>\n</ul>', 'More items. Order doesn\'t matter, so ul (bullets).'),
    S('<h2>How Kavi makes tea</h2>\n<ol>\n  <li>Boil water with <strong>fresh ginger</strong></li>\n  <li>Add tea powder</li>\n</ol>', 'ol = numbered steps, because order matters. strong = important words.')
  ] },
  3: { title: 'Find us', steps: [
    S('<h2>Visit us</h2>', 'A section title.'),
    S('<p><a href="https://www.google.com/maps">Find us on the map</a></p>', 'a href = a link. The text is what people click.'),
    S('<p><a href="tel:+919800000000">Call Kavi</a></p>', 'tel: opens the phone app on mobiles.'),
    S('<img src="lessons/img/tea.svg" alt="A glass of masala tea" width="160">', 'img shows a picture. alt describes it for people who can\'t see it.'),
    S('<img src="missing.jpg" alt="Kavi pouring tea at the counter">', 'This file is missing, so the browser shows the alt text instead.')
  ] },
  4: { title: 'The price table', steps: [
    S('<table>\n  <caption>Price list</caption>', 'table starts the grid. caption is its title. (The borders come from CSS, not HTML.)'),
    S('  <tr><th>Item</th><th>Small</th><th>Large</th></tr>', 'tr = one row. th = a header cell.'),
    S('  <tr><td>Masala tea</td><td>₹12</td><td>₹20</td></tr>', 'td = a normal data cell.'),
    S('  <tr><td>Filter coffee</td><td>₹15</td><td>₹25</td></tr>\n</table>', 'Each new tr is one more row.')
  ] },
  5: { title: 'Zones of the page', steps: [
    S('<header>\n  <h1>Kavi Tea Kadai</h1>', 'header = the top zone of the page.'),
    S('  <nav><a href="#menu">Menu</a> | <a href="#visit">Visit</a></nav>\n</header>', 'nav = the main menu of links.'),
    S('<main>\n  <section id="menu">\n    <h2>Menu</h2>\n    <p>Tea, coffee, vada.</p>\n  </section>\n</main>', 'main = the main content. section = one part of it, with a heading.'),
    S('<footer>\n  <p id="visit">Chennai Central · 6 AM to 10 PM</p>\n</footer>', 'footer = the bottom zone. It looks plain, but screen readers and Google know what each zone is.')
  ] },
  6: { title: 'The order form', steps: [
    S('<form>\n  <label for="name">Your name</label>\n  <input id="name" required>', 'label for="name" is connected to the input with id="name". required means it can\'t be empty.'),
    S('  <label for="drink">Drink</label>\n  <select id="drink">\n    <option>Masala tea</option>\n    <option>Filter coffee</option>\n  </select>', 'select = a dropdown. Each option is one choice.'),
    S('  <label><input type="radio" name="size" checked> Small</label>\n  <label><input type="radio" name="size"> Large</label>', 'Radio buttons with the same name: pick only one.'),
    S('  <label><input type="checkbox"> Extra ginger</label>', 'A checkbox: pick any number.'),
    S('  <button type="submit">Place order</button>\n</form>', 'The submit button sends the form.')
  ] },
  7: { title: 'Fixing the page for Mani', steps: [
    S('<img src="tea.jpg">', '✗ No alt: Mani\'s screen reader just says "image".'),
    S('<img src="tea.jpg" alt="A glass of masala tea">', '✓ With alt, Mani hears what the photo shows.'),
    S('<p>Email</p>\n<input id="email">', '✗ The text is not connected to the box.'),
    S('<label for="email">Email</label>\n<input id="email">', '✓ A connected label. Click it and the cursor jumps to the box.'),
    S('<details>\n  <summary>Do you deliver?</summary>\n  <p>Yes, within 1 km.</p>\n</details>', 'details + summary: an open/close box with no JavaScript. (Click it in a real page.)')
  ] },
  12: { title: 'The homepage, from plan to page', steps: [
    S('<header>\n  <h1>Kavi Tea Kadai</h1>\n  <nav><a href="#menu">Menu</a> | <a href="#order">Order</a></nav>\n</header>', 'Plan step 1: the header with the title and menu.'),
    S('<main>\n  <section id="menu">\n    <h2>Menu</h2>\n    <ul><li>Masala tea</li><li>Filter coffee</li><li>Vada</li></ul>\n  </section>', 'Plan step 2: the menu section with a list.'),
    S('  <section id="order">\n    <h2>Order</h2>\n    <form><label for="n">Name</label> <input id="n"> <button>Order</button></form>\n  </section>\n</main>', 'Plan step 3: the order section with a form.'),
    S('<footer><p>Chennai Central · <a href="tel:+919800000000">Call Kavi</a></p></footer>', 'Plan step 4: the footer. A complete page, built zone by zone.')
  ] }
};

/*
 * CSS demos keep the same page and add one CSS rule per step, so you watch the plain page
 * turn into a styled one. `page` is the HTML; each step's `add` is CSS.
 */
const MENU = '<h1>Kavi Tea Kadai</h1>\n<ul class="menu">\n  <li>Masala tea</li>\n  <li class="special">Ginger tea</li>\n  <li>Filter coffee</li>\n</ul>';
const NAV = '<header>\n  <strong>Kavi Tea Kadai</strong>\n  <nav><a href="#menu">Menu</a> <a href="#order">Order</a></nav>\n</header>';
const BOARD = '<div class="board">\n  <div>Masala tea</div><div>Ginger tea</div><div>Lemon tea</div>\n  <div>Filter coffee</div><div>Badam milk</div><div>Medu vada</div>\n</div>';

export const CSS_DEMOS = {
  1: { title: 'Painting the signboard', page: '<h1>Kavi Tea Kadai</h1>\n<p>Fresh masala tea from 6 AM.</p>', steps: [
    S('h1 { color: saddlebrown; }', 'Selector h1, property color, value saddlebrown. The heading turns brown.'),
    S('body { background: cornsilk; }', 'body is the whole page, so the whole background changes.'),
    S('h1 { text-align: center; }', 'Another rule for h1 adds to the first one: now it is centred too.')
  ] },
  3: { title: 'Picking what to style', page: MENU, steps: [
    S('li { color: #555; }', 'li picks every list item.'),
    S('.special { background: gold; }', '.special picks only the items with class="special".'),
    S('.menu li:first-child { font-weight: bold; }', ':first-child picks the first item inside the list.'),
    S('h1 { color: saddlebrown; }', 'A tag selector for the heading.')
  ] },
  4: { title: 'Readable for Mani', page: '<h1>Kavi Tea Kadai</h1>\n<p>Fresh masala tea from 6 AM. Ginger, cardamom and a little love in every glass. Ask for extra strong!</p>', steps: [
    S('body { font-family: Georgia, serif; }', 'A new font for the whole page. Children inherit it.'),
    S('body { font-size: 1.25rem; }', 'Bigger text, in rem, so it follows the reader\'s settings.'),
    S('body { line-height: 1.7; }', 'More space between lines. Much easier to read.'),
    S('h1 { color: #8b4513; }', 'A hex colour: the same brown as saddlebrown.')
  ] },
  5: { title: 'Building a card', page: '<div class="card">\n  <h3>Masala tea</h3>\n  <p>₹12 · ginger and cardamom</p>\n</div>', steps: [
    S('.card { background: cornsilk; }', 'The content box gets a colour so you can see it.'),
    S('.card { padding: 16px; }', 'Padding: space inside, between the text and the edge.'),
    S('.card { border: 3px solid saddlebrown; }', 'Border: the frame around the padding.'),
    S('.card { border-radius: 14px; }', 'Rounded corners.'),
    S('.card { max-width: 260px; margin: 0 auto; }', 'max-width + margin auto: narrow and centred.')
  ] },
  2: { title: 'Who wins the fight?', page: '<div id="today">\n  <p class="price">Ginger tea ₹10</p>\n</div>', steps: [
    S('p { color: blue; }', 'Tag rule (0,0,1). The price is blue.'),
    S('.price { color: green; }', 'Class rule (0,1,0) beats a tag. Green wins.'),
    S('#today p { color: black; }', 'Id + tag (1,0,1). One id beats any number of classes: black wins.'),
    S('#today .price { color: red; }', 'Id + class (1,1,0) beats (1,0,1). Red finally wins, with no !important.')
  ] },
  6: { title: 'A nav bar with flexbox', page: NAV, steps: [
    S('header { background: saddlebrown; color: white; padding: 12px; }', 'A coloured header. The items are still stacked.'),
    S('header { display: flex; }', 'display: flex on the parent: the children line up in a row.'),
    S('header { justify-content: space-between; }', 'Title pushed left, nav pushed right.'),
    S('header { align-items: center; }', 'Both lined up in the middle, top to bottom.'),
    S('nav { display: flex; gap: 12px; }\nnav a { color: white; }', 'The nav is a flex row too, with a gap between links.')
  ] },
  7: { title: 'The menu board grid', page: BOARD, steps: [
    S('.board div { background: cornsilk; padding: 12px; }', 'Six plain boxes, one below the other.'),
    S('.board { display: grid; }', 'display: grid. Nothing moves yet: one column by default.'),
    S('.board { grid-template-columns: 1fr 1fr 1fr; }', 'Three equal columns. A 3 × 2 board.'),
    S('.board { gap: 10px; }', 'Space between the cells.'),
    S('.board { grid-template-columns: 2fr 1fr 1fr; }', '2fr: the first column takes twice the space.')
  ] },
  8: { title: 'A badge and a sticky bar', page: '<div class="card">\n  <span class="badge">NEW</span>\n  <h3>Samosa</h3>\n  <p>₹10 · crispy, with mint chutney</p>\n</div>', steps: [
    S('.card { background: cornsilk; padding: 20px; border-radius: 10px; max-width: 240px; margin: 20px; }\n.badge { background: crimson; color: white; padding: 4px 8px; border-radius: 99px; }', 'A card with a badge. The badge sits in the normal flow, before the heading.'),
    S('.badge { position: absolute; top: 0; right: 0; }', 'absolute: it leaves the flow and flies to the corner of the PAGE. No positioned parent yet.'),
    S('.card { position: relative; }', 'position: relative on the card makes it the anchor. Now the badge is in the card\'s corner.'),
    S('.badge { top: -10px; right: -10px; }', 'Negative values push it half outside, like a sticker.')
  ] },
  9: { title: 'Phone first', page: BOARD, steps: [
    S('.board { display: grid; gap: 10px; }\n.board div { background: cornsilk; padding: 12px; }', 'The phone style: one column.'),
    S('@media (min-width: 400px) {\n  .board { grid-template-columns: 1fr 1fr; }\n}', 'From 400px wide: two columns (if this preview is that wide).'),
    S('@media (min-width: 900px) {\n  .board { grid-template-columns: repeat(3, 1fr); }\n}', 'From 900px: three. This small preview is narrower, so it stays at two. A laptop would show three.')
  ] },
  10: { title: 'From flat to warm', page: '<div class="hero">Kavi Tea Kadai</div>\n<div class="card"><h3>Ginger tea</h3><p>₹15 · strong and spicy</p></div>', steps: [
    S('.hero { padding: 30px; color: white; background: saddlebrown; font-size: 1.5rem; }\n.card { background: white; padding: 16px; margin: 16px; max-width: 240px; }', 'Flat colours: it works, but looks plain.'),
    S('.hero { background: linear-gradient(135deg, saddlebrown, peru); }', 'A gradient: the colour of tea with milk.'),
    S('body { background: #f4f1ea; }\n.card { border-radius: 12px; }', 'A warm page background and rounded corners.'),
    S('.card { box-shadow: 0 8px 20px rgb(0 0 0 / 12%); }', 'A soft, see-through shadow lifts the card off the page.')
  ] },
  11: { title: 'One brand colour', page: '<h1>Kavi Tea Kadai</h1>\n<button>Order now</button>', steps: [
    S(':root { --brand: saddlebrown; }', 'A variable: one place for the brand colour.'),
    S('h1 { color: var(--brand); }\nbutton { background: var(--brand); color: white; border: 0; padding: 10px 16px; }', 'Both use var(--brand).'),
    S(':root { --brand: darkgreen; }', 'Change the variable once: everything follows.'),
    S('button { transition: background 0.3s; }\nbutton:hover { background: black; }', 'A transition: hover over the button in the lesson preview to see it fade.')
  ] },
  19: { title: 'The homepage makeover', page: NAV + '\n' + BOARD, steps: [
    S(':root { --brand: saddlebrown; }\n* { box-sizing: border-box; }\nbody { font-family: system-ui; margin: 0; }', 'Checklist 1–2: variables and the base.'),
    S('header { display: flex; justify-content: space-between; padding: 12px; background: var(--brand); color: white; }\nnav a { color: white; margin-left: 8px; }', 'Checklist 3: the flex header.'),
    S('.board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 12px; }', 'Checklist 4: the menu grid.'),
    S('.board div { background: cornsilk; padding: 14px; border-radius: 10px; }', 'Checklist 5: cards. From plain notice to a real website.')
  ] }
};

/*
 * JavaScript demos: `js: true`. Each step adds code; the page (if any) and a console box
 * show what the code so far does. The frame allows scripts but not same-origin.
 */
const J = (add, say) => ({ add, say });
export const JS_DEMOS = {
  2: { title: 'Jars with labels', js: true, page: '', steps: [
    J('const shopName = "Kavi Tea Kadai";', 'A const: a label that stays on the same value.'),
    J('let teasSold = 0;', 'A let: this value will change.'),
    J('teasSold = teasSold + 3;', 'Three teas sold. The jar now holds 3.'),
    J('console.log(`${shopName} sold ${teasSold} teas`);', 'A template literal puts the values into the text.')
  ] },
  3: { title: 'Open or closed?', js: true, page: '', steps: [
    J('const hour = 21;', 'It is 9 PM.'),
    J('const open = hour >= 6 && hour < 22;\nconsole.log("open?", open);', 'Both comparisons are true, so open is true.'),
    J('console.log(open ? "Come for tea!" : "Closed");', 'The ternary picks one of two answers.'),
    J('console.log("2" + "3", Number("2") + Number("3"));', 'Text glues, numbers add: "23" vs 5.')
  ] },
  5: { title: 'A recipe card', js: true, page: '', steps: [
    J('function bill(price, glasses = 1) {\n  return price * glasses;\n}', 'The recipe is written once. Nothing runs yet.'),
    J('console.log(bill(12, 2));', 'Use it: 12 × 2 = 24.'),
    J('console.log(bill(15));', 'glasses was left out, so the default 1 is used.'),
    J('const half = p => p / 2;\nconsole.log(half(bill(12, 2)));', 'An arrow function, fed the answer of another function.')
  ] },
  6: { title: 'Sieve, machine, piggy bank', js: true, page: '', steps: [
    J('const menu = [\n  { name: "Masala tea", price: 12 },\n  { name: "Badam milk", price: 25 },\n  { name: "Medu vada", price: 10 },\n];', 'An array of three menu items.'),
    J('const cheap = menu.filter(m => m.price <= 15);\nconsole.log(cheap.length, "cheap items");', 'filter: only items that pass the test.'),
    J('console.log(cheap.map(m => m.name));', 'map: every item becomes just its name.'),
    J('console.log("total", menu.reduce((s, m) => s + m.price, 0));', 'reduce: everything boiled down to one total.')
  ] },
  7: { title: 'The order slip', js: true, page: '', steps: [
    J('const order = { item: "Vada", qty: 2, price: 10 };', 'One object holds all the details.'),
    J('console.log(order.item, order.qty * order.price);', 'Read details with a dot.'),
    J('const { item, qty } = order;\nconsole.log(`${qty} × ${item}`);', 'Destructuring copies details into variables.'),
    J('console.log(JSON.stringify({ ...order, qty: 5 }));', 'Spread makes a changed copy; JSON turns it into text.')
  ] },
  9: { title: 'JavaScript changes the page', js: true, page: '<h2 id="special">Loading...</h2>\n<ul id="menu"></ul>', steps: [
    J('const special = document.querySelector("#special");', 'Find the element, with a CSS selector.'),
    J('special.textContent = "Ginger tea";', 'Change its text. Look at the page!'),
    J('special.style.color = "#b3261e";', 'Change its style.'),
    J('for (const name of ["Tea", "Coffee", "Vada"]) {\n  const li = document.createElement("li");\n  li.textContent = name;\n  document.querySelector("#menu").append(li);\n}', 'Build list items from data: make, fill, append.')
  ] },
  10: { title: 'The shop bell', js: true, page: '<p>Teas sold: <span id="count">0</span></p>\n<button id="add">+1 tea</button>', steps: [
    J('let count = 0;\nconst shown = document.querySelector("#count");\nconst btn = document.querySelector("#add");', 'The data, and the two elements we need.'),
    J('btn.addEventListener("click", () => {\n  count++;\n  shown.textContent = count;\n});', 'When the bell rings (a click): change the data, show it. Try clicking!'),
    J('btn.click(); btn.click();', 'Here the code clicks twice for you: the count shows 2.')
  ] },
  11: { title: 'Waiting without freezing', js: true, page: '', steps: [
    J('console.log("1. Order taken");', 'Runs now.'),
    J('setTimeout(() => console.log("3. Tea ready!"), 1200);', 'Runs later, after 1.2 seconds.'),
    J('console.log("2. Next customer");', 'Runs now, before the tea. JavaScript did not wait.'),
    J('const makeTea = () => new Promise(r => setTimeout(() => r("Masala tea"), 600));\n(async () => {\n  const tea = await makeTea();\n  console.log("4. Served:", tea);\n})();', 'await waits for a promise, inside an async function.')
  ] },
  13: { title: 'A safety net', js: true, page: '', steps: [
    J('console.log(JSON.parse(\'["Tea"]\'));', 'Good saved data: parsed fine.'),
    J('try {\n  JSON.parse("{oops");\n} catch (err) {\n  console.log("Caught:", err.name);\n}', 'Broken data would crash. catch turns the crash into a message.'),
    J('const readCart = t => { try { return JSON.parse(t) ?? []; } catch { return []; } };\nconsole.log(readCart(null), readCart("{oops"));', 'A safe reader: always returns a list.')
  ] },
  20: { title: 'Data first, then draw', js: true, page: '<button id="tea">Masala tea ₹12</button>\n<ul id="cart"></ul>\n<p>Total: ₹<span id="total">0</span></p>', steps: [
    J('const cart = [];', '1. The data: one array.'),
    J('function render() {\n  const list = document.querySelector("#cart");\n  list.innerHTML = "";\n  for (const it of cart) {\n    const li = document.createElement("li");\n    li.textContent = it.name;\n    list.append(li);\n  }\n  document.querySelector("#total").textContent = cart.reduce((s, it) => s + it.price, 0);\n}', '2. One function draws the page from the data.'),
    J('document.querySelector("#tea").addEventListener("click", () => {\n  cart.push({ name: "Masala tea", price: 12 });\n  render();\n});', '3. A click changes the data and redraws. Try it!'),
    J('document.querySelector("#tea").click();\ndocument.querySelector("#tea").click();', 'Two clicks: two items, total 24.')
  ] }
};

const CONSOLE_SHIM = '<script>(function(){var o;function out(){return o||(o=document.getElementById("gc-out"))}' +
  'function w(a){var el=out();if(!el)return;el.textContent+=Array.prototype.map.call(a,function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" ")+"\\n"}' +
  'console.log=function(){w(arguments)};addEventListener("error",function(e){w(["Error: "+e.message])})})()<\/script>' +
  '<style>#gc-out{background:#0e1116;color:#a6e3a1;font:13px/1.5 ui-monospace,monospace;padding:10px 12px;border-radius:8px;white-space:pre-wrap;min-height:2.5em;margin-top:12px}#gc-out:empty::before{content:"console";color:#6b7280}</style>';

/** The demo for an HTML, CSS or JavaScript lesson chapter ("Chapter 3 — ..."), or null. */
export function htmlDemoFor(lessonId, chapterTitle) {
  const set = lessonId === 'html' ? HTML_DEMOS : lessonId === 'css' ? CSS_DEMOS : lessonId === 'jscore' ? JS_DEMOS : null;
  if (!set) return null;
  const m = String(chapterTitle || '').match(/Chapter\s+(\d+)/i);
  return m ? set[Number(m[1])] || null : null;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

const PAGE_CSS = 'body{font:16px/1.5 system-ui,sans-serif;color:#1d2430;background:#fff;margin:16px}table{border-collapse:collapse}td,th{padding:4px 10px;border:1px solid #bbb}label{margin-right:6px}input,select,button{margin:4px 6px 4px 0;font:inherit}';

/** Opens the build-up demo in a modal and plays it. */
export function showHtmlDemo(demo) {
  if (!demo || document.querySelector('.pydemo-overlay')) return;
  const overlay = document.createElement('div');
  overlay.className = 'pydemo-overlay';
  overlay.innerHTML =
    '<div class="pydemo-modal htmldemo" role="dialog" aria-modal="true" aria-label="' + esc(demo.title) + '">' +
    '<div class="pydemo-head"><span class="pydemo-tag">' + (demo.js ? '🎬 Watch it run' : '🎬 Watch it build') + '</span>' +
    '<h3 class="pydemo-title">' + esc(demo.title) + '</h3>' +
    '<button class="pydemo-close" aria-label="Close">✕</button></div>' +
    '<div class="hd-bar"><button class="hd-prev" aria-label="Previous step">◀</button><button class="hd-play">⏸ Pause</button><button class="hd-next" aria-label="Next step">▶</button><span class="hd-count"></span></div>' +
    '<div class="hd-say" aria-live="polite"></div>' +
    '<div class="hd-grid"><div class="hd-pane"><div class="hd-label">' + (demo.js ? 'Your JavaScript' : demo.page ? 'Your CSS' : 'Your code') + '</div><pre class="hd-code"></pre></div>' +
    '<div class="hd-pane"><div class="hd-label">' + (demo.js ? 'What it does' : 'The page') + '</div><iframe class="hd-frame" sandbox="' + (demo.js ? 'allow-scripts' : '') + '" title="Page preview"></iframe></div></div>' +
    '</div>';
  document.body.appendChild(overlay);
  const $ = function (sel) { return overlay.querySelector(sel); };
  let i = 0;
  let timer = null;
  const N = demo.steps.length;
  function render() {
    const lines = [];
    demo.steps.slice(0, i + 1).forEach(function (st, k) {
      st.add.split('\n').forEach(function (l) { lines.push('<span class="' + (k === i ? 'hd-new' : '') + '">' + esc(l) + '</span>'); });
    });
    $('.hd-code').innerHTML = lines.join('\n');
    const added = demo.steps.slice(0, i + 1).map(function (st) { return st.add; }).join('\n');
    // CSS demos: the steps are CSS laid over a fixed page. HTML demos: the steps are the page.
    if (demo.js) {
      $('.hd-frame').srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + PAGE_CSS + '</style>' + CONSOLE_SHIM + '</head><body>' +
        demo.page + '<pre id="gc-out"></pre><script>' + added.replace(/<\/(script)/gi, '<\\/$1') + '<\/script></body></html>';
    } else {
      const css = demo.page ? PAGE_CSS + '\n' + added : PAGE_CSS;
      const html = demo.page || added;
      $('.hd-frame').srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + css + '</style></head><body>' + html + '</body></html>';
    }
    $('.hd-say').innerHTML = '<b>Step ' + (i + 1) + ':</b> ' + esc(demo.steps[i].say);
    $('.hd-count').textContent = (i + 1) + ' of ' + N;
    const fresh = $('.hd-code .hd-new');
    if (fresh) $('.hd-code').scrollTop = Math.max(0, fresh.offsetTop - 40);
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } $('.hd-play').textContent = '▶ Play'; }
  function play() {
    if (i >= N - 1) { i = 0; render(); }
    $('.hd-play').textContent = '⏸ Pause';
    timer = setInterval(function () { if (i >= N - 1) { stop(); return; } i++; render(); }, 2600);
  }
  $('.hd-prev').onclick = function () { stop(); i = Math.max(0, i - 1); render(); };
  $('.hd-next').onclick = function () { stop(); i = Math.min(N - 1, i + 1); render(); };
  $('.hd-play').onclick = function () { if (timer) stop(); else play(); };
  const close = function () { stop(); document.removeEventListener('keydown', onKey); overlay.remove(); };
  const onKey = function (e) { if (e.key === 'Escape') close(); };
  $('.pydemo-close').onclick = close;
  overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
  document.addEventListener('keydown', onKey);
  $('.pydemo-close').focus();
  render();
  play();
}
