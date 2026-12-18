/**
 * "Watch it build" demos for the HTML track.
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
    S('<table border="1">\n  <caption>Price list</caption>', 'table starts the grid. caption is its title.'),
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
  8: { title: 'The homepage, from plan to page', steps: [
    S('<header>\n  <h1>Kavi Tea Kadai</h1>\n  <nav><a href="#menu">Menu</a> | <a href="#order">Order</a></nav>\n</header>', 'Plan step 1: the header with the title and menu.'),
    S('<main>\n  <section id="menu">\n    <h2>Menu</h2>\n    <ul><li>Masala tea</li><li>Filter coffee</li><li>Vada</li></ul>\n  </section>', 'Plan step 2: the menu section with a list.'),
    S('  <section id="order">\n    <h2>Order</h2>\n    <form><label for="n">Name</label> <input id="n"> <button>Order</button></form>\n  </section>\n</main>', 'Plan step 3: the order section with a form.'),
    S('<footer><p>Chennai Central · <a href="tel:+919800000000">Call Kavi</a></p></footer>', 'Plan step 4: the footer. A complete page, built zone by zone.')
  ] }
};

/** The demo for an HTML lesson chapter ("Chapter 3 — ..."), or null. */
export function htmlDemoFor(lessonId, chapterTitle) {
  if (lessonId !== 'html') return null;
  const m = String(chapterTitle || '').match(/Chapter\s+(\d+)/i);
  return m ? HTML_DEMOS[Number(m[1])] || null : null;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

const PAGE_CSS = 'body{font:16px/1.5 system-ui,sans-serif;color:#1d2430;background:#fff;margin:16px}table{border-collapse:collapse}td,th{padding:4px 10px}label{margin-right:6px}input,select,button{margin:4px 6px 4px 0;font:inherit}';

/** Opens the build-up demo in a modal and plays it. */
export function showHtmlDemo(demo) {
  if (!demo || document.querySelector('.pydemo-overlay')) return;
  const overlay = document.createElement('div');
  overlay.className = 'pydemo-overlay';
  overlay.innerHTML =
    '<div class="pydemo-modal htmldemo" role="dialog" aria-modal="true" aria-label="' + esc(demo.title) + '">' +
    '<div class="pydemo-head"><span class="pydemo-tag">🎬 Watch it build</span>' +
    '<h3 class="pydemo-title">' + esc(demo.title) + '</h3>' +
    '<button class="pydemo-close" aria-label="Close">✕</button></div>' +
    '<div class="hd-bar"><button class="hd-prev" aria-label="Previous step">◀</button><button class="hd-play">⏸ Pause</button><button class="hd-next" aria-label="Next step">▶</button><span class="hd-count"></span></div>' +
    '<div class="hd-say" aria-live="polite"></div>' +
    '<div class="hd-grid"><div class="hd-pane"><div class="hd-label">Your code</div><pre class="hd-code"></pre></div>' +
    '<div class="hd-pane"><div class="hd-label">The page</div><iframe class="hd-frame" sandbox="" title="Page preview"></iframe></div></div>' +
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
    const html = demo.steps.slice(0, i + 1).map(function (st) { return st.add; }).join('\n');
    $('.hd-frame').srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + PAGE_CSS + '</style></head><body>' + html + '</body></html>';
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
