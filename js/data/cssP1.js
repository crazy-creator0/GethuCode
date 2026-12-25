/**
 * CSS P1 exercises (Dec 2026): deeper cascade, box model, flex and grid maths, stacking,
 * modern CSS, accessibility, architecture and rendering. Graded by behaviour where possible.
 */
const T = (description, checks) => ({ input: [], expected: true, description, checks });

export const CSS_P1 = [
  {
    id: 'css-c5-flowroot', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['block formatting context', 'flow-root', 'float', 'box model'],
    title: 'Contain the Floating Photo',
    whyMatters: 'A parent that does not wrap its floated child is a classic bug in articles, cards and old layouts.',
    prompt: 'The photo hangs out below the card because it floats. Make the `.card` grow to contain it. (Hint: one `display` value was made exactly for this.)',
    starterCode: '<style>\n  .card { background: cornsilk; border: 2px solid peru; padding: 8px; }\n  .pic { float: left; width: 90px; height: 110px; background: peru; margin-right: 8px; }\n</style>\n<div class="card">\n  <div class="pic"></div>\n  Filter coffee: fresh decoction, frothy milk.\n</div>\n<p>Next section</p>',
    solutionCode: '<style>\n  .card { display: flow-root; background: cornsilk; border: 2px solid peru; padding: 8px; }\n  .pic { float: left; width: 90px; height: 110px; background: peru; margin-right: 8px; }\n</style>\n<div class="card">\n  <div class="pic"></div>\n  Filter coffee: fresh decoction, frothy milk.\n</div>\n<p>Next section</p>',
    testCases: [
      T('The card wraps the floating photo', [{ type: 'contains', selector: '.card', other: '.pic' }]),
      T('The photo still floats beside the text', [{ type: 'style', selector: '.pic', prop: 'float', value: 'left' }])
    ],
    hints: ['A float is taken out of its parent\'s height, unless the parent starts a new block formatting context.', '`.card { display: flow-root; }`'],
    explanation: 'display: flow-root makes the card a new block formatting context, and a BFC always contains its floats. overflow: auto works too, but can clip shadows and focus rings.'
  },
  {
    id: 'css-kc-c2-layer', track: 'css', type: 'mcq', difficulty: 'hard', concepts: ['cascade layers', 'cascade', 'specificity'],
    title: 'Predict: Layer or Specificity?',
    whyMatters: 'Layers are checked before specificity. Teams adopting @layer get surprised by exactly this.',
    prompt: 'What colour is the link?',
    code: ['<style>', '  @layer base, components;', '  @layer components {', '    #menu a { color: crimson; }', '  }', '  a.link { color: green; }', '</style>', '<nav id="menu"><a class="link" href="#">Order</a></nav>'],
    options: [
      { text: 'Green: unlayered normal styles beat every layer, before specificity is compared', correct: true },
      { text: 'Crimson: #menu a has an id, so it is more specific than the unlayered rule with a class', correct: false },
      { text: 'Crimson: components is the last layer, so it wins', correct: false },
      { text: 'The browser default blue', correct: false }
    ],
    hints: ['The cascade checks layers before specificity.', 'Where does CSS that is not in any layer go in the layer order?'],
    explanation: 'Unlayered normal declarations act like a final layer above all named layers, so a.link (0,1,1) beats #menu a (1,0,1) here. Specificity only decides inside the same layer. (For !important it flips: layered important beats unlayered important.)'
  },
  {
    id: 'css-kc-c3-is', track: 'css', type: 'mcq', difficulty: 'hard', concepts: ['specificity', ':is()', 'cascade'],
    title: 'Predict: The Specificity of :is()',
    whyMatters: ':is() quietly carries the weight of its heaviest argument, which surprises people reviewing modern CSS.',
    prompt: 'The list has class "menu" and no id. What colour is the item?',
    code: ['<style>', '  :is(#today, .menu) li { color: crimson; }', '  .menu li.item { color: green; }', '</style>', '<ul class="menu"><li class="item">Tea</li></ul>'],
    options: [
      { text: 'Crimson: :is() takes its most specific argument (#today), so it is (1,0,1)', correct: true },
      { text: 'Green: (0,2,1) beats :is(), because the list has no id and #today did not match', correct: false },
      { text: 'Green: it is written later', correct: false },
      { text: 'Crimson, because :is() always wins', correct: false }
    ],
    hints: ['Specificity is calculated from the selector, not from what matched.', 'What is the most specific selector inside :is()?'],
    explanation: ':is(#today, .menu) li counts as (1,0,1) even when only .menu matched. (1,0,1) beats .menu li.item (0,2,1). Use :where() if you want a list without any weight.'
  },
  {
    id: 'css-kc-c6-grow', track: 'css', type: 'mcq', difficulty: 'hard', concepts: ['flexbox', 'flex-grow', 'flex-basis'],
    title: 'Calculate: How Wide After flex-grow?',
    whyMatters: 'When you can do the flex maths, you stop guessing values and can explain any flex layout.',
    prompt: 'The container is exactly 500px wide, with no gap, padding or borders. How wide are a and b?',
    code: ['.row { display: flex; width: 500px; }', '.a { flex: 1 1 100px; }', '.b { flex: 3 1 100px; }'],
    options: [
      { text: 'a = 175px, b = 325px', correct: true },
      { text: 'a = 125px, b = 375px', correct: false },
      { text: 'a = 250px, b = 250px', correct: false },
      { text: 'a = 100px, b = 400px', correct: false }
    ],
    hints: ['Start from the base sizes: 100 + 100. How much free space is left?', 'Share the 300px free space in the ratio 1 : 3.'],
    explanation: 'Free space = 500 − 200 = 300px. Shared 1 : 3 gives +75 and +225. So a = 100 + 75 = 175px and b = 100 + 225 = 325px. Grow splits the FREE space, not the total width.'
  },
  {
    id: 'css-c6-overflow', track: 'css', type: 'html-code', difficulty: 'hard', concepts: ['flexbox', 'min-width', 'overflow', 'debugging'],
    title: 'Fix the Overflowing Link Bar',
    whyMatters: 'Long URLs, emails and order IDs break layouts on phones every day. The cause is the flex automatic minimum size.',
    prompt: 'The long link pushes out of the dashed bar. Fix it so the text wraps **inside** the bar. Keep the bar a flex row, and don\'t hide the text with `overflow: hidden`.',
    starterCode: '<style>\n  .bar { display: flex; gap: 8px; width: 300px; border: 2px dashed crimson; padding: 4px; }\n  .bar .text { flex: 1; }\n</style>\n<div class="bar">\n  <span>🔗</span>\n  <span class="text">https://kavi-tea-kadai.example.com/orders/track/0000123456789-ginger-tea</span>\n</div>',
    solutionCode: '<style>\n  .bar { display: flex; gap: 8px; width: 300px; border: 2px dashed crimson; padding: 4px; }\n  .bar .text { flex: 1; min-width: 0; overflow-wrap: anywhere; }\n</style>\n<div class="bar">\n  <span>🔗</span>\n  <span class="text">https://kavi-tea-kadai.example.com/orders/track/0000123456789-ginger-tea</span>\n</div>',
    testCases: [
      T('Nothing spills out of the bar', [{ type: 'noOverflow', selector: '.bar' }, { type: 'contains', selector: '.bar', other: '.text' }]),
      T('The bar is still a flex row', [{ type: 'style', selector: '.bar', prop: 'display', value: 'flex' }, { type: 'sameRow', selector: '.bar span', other: '.text' }]),
      T('The text is not just hidden', [{ type: 'notStyle', selector: '.text', prop: 'overflow-x', value: 'hidden' }, { type: 'notStyle', selector: '.bar', prop: 'overflow-x', value: 'hidden' }])
    ],
    hints: ['Flex items have min-width: auto: they refuse to shrink below their content.', 'Let the text shrink (`min-width: 0`) and let the URL break (`overflow-wrap: anywhere`).'],
    explanation: 'The span\'s automatic minimum size was the whole unbroken URL. min-width: 0 lets it shrink, and overflow-wrap: anywhere lets the URL break across lines.'
  },
  {
    id: 'css-c6-footer', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['flexbox', 'layout', 'sticky footer'],
    title: 'Sticky Footer',
    whyMatters: 'Short pages with a footer floating in the middle look broken. This layout is on almost every site.',
    prompt: 'The page has little content, so the footer floats halfway up the screen. Make the footer sit at the **bottom of the screen** when the content is short (it should still go below long content). Any layout method that works is fine.',
    starterCode: '<style>\n  body { margin: 0; font-family: system-ui, sans-serif; }\n  header, footer { background: saddlebrown; color: white; padding: 12px; }\n  main { padding: 12px; }\n</style>\n<header>Kavi Tea Kadai</header>\n<main>Short page.</main>\n<footer>© Kavi Tea Kadai</footer>',
    solutionCode: '<style>\n  body { margin: 0; font-family: system-ui, sans-serif; min-height: 100vh; display: flex; flex-direction: column; }\n  header, footer { background: saddlebrown; color: white; padding: 12px; }\n  main { padding: 12px; flex: 1; }\n</style>\n<header>Kavi Tea Kadai</header>\n<main>Short page.</main>\n<footer>© Kavi Tea Kadai</footer>',
    testCases: [
      T('The footer touches the bottom of the screen', [{ type: 'touchesBottom', selector: 'footer' }]),
      T('The header stays at the top', [{ type: 'style', selector: 'header', prop: 'position', value: 'static' }]),
      T('The footer is not fixed over the content', [{ type: 'notStyle', selector: 'footer', prop: 'position', value: 'fixed' }, { type: 'notStyle', selector: 'footer', prop: 'position', value: 'absolute' }])
    ],
    hints: ['The page must be at least as tall as the screen.', 'A column flex body with `min-height: 100vh` (or `100dvh`) and `main { flex: 1 }` pushes the footer down.'],
    explanation: 'min-height makes the body at least one screen tall, and flex: 1 on main takes the spare height. With long content, main simply grows and the footer follows it. position: fixed would cover content instead.'
  },
  {
    id: 'css-kc-c7-implicit', track: 'css', type: 'mcq', difficulty: 'medium', concepts: ['grid', 'implicit grid', 'auto-placement'],
    title: 'Predict: Where Does Item 7 Go?',
    whyMatters: 'Understanding the implicit grid explains "mystery rows" and odd heights in card grids.',
    prompt: 'The grid has 7 items. Where is item 7, and how tall is its row?',
    code: ['.g {', '  display: grid;', '  grid-template-columns: repeat(3, 1fr);', '  grid-template-rows: 80px;', '  grid-auto-rows: 40px;', '}'],
    options: [
      { text: 'Row 3, column 1, in a 40px row', correct: true },
      { text: 'Row 1: extra items overlap the first row', correct: false },
      { text: 'Row 3, column 1, in an 80px row', correct: false },
      { text: 'It is hidden: there is only one row defined', correct: false }
    ],
    hints: ['Only row 1 is explicit. Rows 2 and 3 are created automatically.', 'Which property sizes the automatically created rows?'],
    explanation: 'Items 1-3 fill the explicit 80px row. The grid then creates implicit rows sized by grid-auto-rows (40px): items 4-6 go in row 2 and item 7 starts row 3, column 1.'
  },
  {
    id: 'css-c7-subgrid', track: 'css', type: 'html-code', difficulty: 'hard', concepts: ['grid', 'subgrid', 'layout', 'alignment'],
    title: 'Line Up the Card Buttons',
    whyMatters: 'Product grids look messy when buttons sit at different heights. Subgrid (or a flex column) fixes it for any content length.',
    prompt: 'The three cards have titles and descriptions of different lengths, so the **Add** buttons sit at different heights. Make all the buttons line up. Subgrid is the modern way, a flex column with `margin-top: auto` also works: the test checks the result.',
    starterCode: '<style>\n  .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }\n  .card { background: honeydew; padding: 8px; border-radius: 8px; }\n  .card h3 { margin: 0; font-size: 1rem; }\n</style>\n<div class="cards">\n  <div class="card"><h3>Tea</h3><p>Short.</p><button>Add</button></div>\n  <div class="card"><h3>Filter coffee with jaggery and cardamom</h3><p>A longer description that wraps over several lines in this card.</p><button>Add</button></div>\n  <div class="card"><h3>Vada</h3><p>Crispy.</p><button>Add</button></div>\n</div>',
    solutionCode: '<style>\n  .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }\n  .card { display: grid; grid-row: span 3; grid-template-rows: subgrid; gap: 4px; background: honeydew; padding: 8px; border-radius: 8px; }\n  .card h3 { margin: 0; font-size: 1rem; }\n</style>\n<div class="cards">\n  <div class="card"><h3>Tea</h3><p>Short.</p><button>Add</button></div>\n  <div class="card"><h3>Filter coffee with jaggery and cardamom</h3><p>A longer description that wraps over several lines in this card.</p><button>Add</button></div>\n  <div class="card"><h3>Vada</h3><p>Crispy.</p><button>Add</button></div>\n</div>',
    testCases: [
      T('All Add buttons line up', [{ type: 'sameTop', selector: '.card button' }]),
      T('Still three cards in a row', [{ type: 'gridCols', selector: '.cards', min: 3 }])
    ],
    hints: ['Each card needs to share the same row lines, or push its button to the bottom.', 'Subgrid: `.card { display: grid; grid-row: span 3; grid-template-rows: subgrid; }`'],
    explanation: 'With subgrid, every card uses the parent grid\'s three row tracks, so titles, texts and buttons share row lines across cards. A flex column with margin-top: auto on the button also aligns the buttons, because grid items stretch to equal height.'
  },
  {
    id: 'css-kc-c8-fixed', track: 'css', type: 'mcq', difficulty: 'hard', concepts: ['position', 'fixed', 'transform', 'containing block'],
    title: 'Predict: The Fixed Button That Scrolls Away',
    whyMatters: 'A transform added for an animation can silently break every fixed or absolute child. Knowing why saves hours.',
    prompt: 'The chat button is position: fixed, but it scrolls away with the card. Why?',
    code: ['.card { transform: translateY(0); }', '.chat { position: fixed; bottom: 16px; right: 16px; }', '', '<div class="card">', '  <button class="chat">Chat</button>', '</div>'],
    options: [
      { text: 'The transform makes .card the containing block, so "fixed" is measured from the card', correct: true },
      { text: 'position: fixed does not work on buttons', correct: false },
      { text: 'It needs z-index: 9999', correct: false },
      { text: 'position: fixed only works for direct children of <body>, and this button is inside a card', correct: false }
    ],
    hints: ['What is the containing block of a fixed element normally?', 'Which properties on an ancestor change that?'],
    explanation: 'transform (also filter, perspective, contain: paint, will-change: transform) on an ancestor makes it the containing block for fixed descendants. Move the button outside the transformed element, or remove the transform.'
  },
  {
    id: 'css-c9-print', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['media queries', 'print', 'responsive'],
    title: 'Print the Bill',
    whyMatters: 'Bills, tickets and recipes get printed or saved as PDF. A print stylesheet removes the website clutter.',
    prompt: 'When the bill is printed, hide the `nav` and the `button` with an `@media print` block. On screen, they must still show.',
    starterCode: '<style>\n  nav { background: saddlebrown; padding: 8px; }\n  nav a { color: white; }\n</style>\n<nav><a href="#menu">Menu</a> <a href="#order">Order</a></nav>\n<section class="bill">\n  <h1>Bill #0451</h1>\n  <p>Masala tea × 2 = ₹24</p>\n  <p>Total: ₹24</p>\n</section>\n<button>Print</button>',
    solutionCode: '<style>\n  nav { background: saddlebrown; padding: 8px; }\n  nav a { color: white; }\n  @media print {\n    nav, button { display: none; }\n  }\n</style>\n<nav><a href="#menu">Menu</a> <a href="#order">Order</a></nav>\n<section class="bill">\n  <h1>Bill #0451</h1>\n  <p>Masala tea × 2 = ₹24</p>\n  <p>Total: ₹24</p>\n</section>\n<button>Print</button>',
    testCases: [
      T('Print hides the nav and the button', [{ type: 'rule', selector: 'nav', media: 'print', prop: 'display', value: 'none' }, { type: 'rule', selector: 'button', media: 'print', prop: 'display', value: 'none' }]),
      T('On screen they still show', [{ type: 'notStyle', selector: 'nav', prop: 'display', value: 'none' }, { type: 'notStyle', selector: 'button', prop: 'display', value: 'none' }])
    ],
    hints: ['`@media print { ... }` only applies when printing.', '`@media print { nav, button { display: none; } }`'],
    explanation: 'Rules inside @media print only apply on paper and in "Save as PDF", so the screen version is untouched.'
  },
  {
    id: 'css-kc-c12-redo', track: 'css', type: 'mcq', difficulty: 'medium', concepts: ['performance', 'rendering', 'layout', 'paint'],
    title: 'Predict: What Does the Browser Redo?',
    whyMatters: 'Knowing the pipeline tells you why some animations stutter, and what to measure.',
    prompt: 'A card animates its width from 200px to 260px on hover. Which stages does the browser have to redo each frame?',
    code: ['.card { width: 200px; transition: width .3s; }', '.card:hover { width: 260px; }'],
    options: [
      { text: 'Layout, paint and composite: a new size moves things around', correct: true },
      { text: 'Only composite: the finished picture of the card is stretched', correct: false },
      { text: 'Only paint', correct: false },
      { text: 'Nothing: transitions are pre-calculated', correct: false }
    ],
    hints: ['Width changes where other boxes go.', 'After layout changes, the pixels must be painted again.'],
    explanation: 'Width affects layout, so every frame runs layout, then paint, then composite. A transform: scale() might be cheaper because it can often skip layout and paint, but measure it in DevTools Performance before deciding.'
  },
  {
    id: 'css-kc-c13-fallback', track: 'css', type: 'mcq', difficulty: 'medium', concepts: ['compatibility', 'fallback', 'cascade'],
    title: 'Predict: The Fallback Line',
    whyMatters: 'The cascade itself is the simplest fallback system. Professionals use it every time they adopt a new feature.',
    prompt: 'An old browser that doesn\'t understand oklch() shows this button. What background does it get?',
    code: ['.btn {', '  background: #8b4513;', '  background: oklch(45% 0.1 50);', '}'],
    options: [
      { text: '#8b4513: the browser drops the declaration it doesn\'t understand and keeps the earlier one', correct: true },
      { text: 'No background: one declaration that it doesn\'t understand makes the whole rule invalid, so all of it is skipped', correct: false },
      { text: 'Black: oklch is converted to the nearest colour', correct: false },
      { text: 'The page shows an error', correct: false }
    ],
    hints: ['What does CSS do with a value it can\'t parse?', 'Only that one declaration is dropped.'],
    explanation: 'Invalid declarations are dropped one by one, so the old browser keeps #8b4513 and a new browser overrides it with oklch(). Put the safe value first, the modern one second.'
  },
  {
    id: 'css-c13-supports', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['@supports', 'compatibility', 'progressive enhancement', 'fallback'],
    title: 'Safe Upgrade with @supports',
    whyMatters: 'Using new CSS safely, with a working fallback, is what separates a professional from a copy-paster.',
    prompt: 'Upgrade the page without breaking old browsers:\n- in `.btn`, add a plain colour `background` **before** the `color-mix()` line\n- by default `.cards` is a wrapping **flex** row\n- inside `@supports (display: grid)`, make `.cards` a 3-column grid',
    starterCode: '<style>\n  .btn { background: color-mix(in oklch, saddlebrown, white 15%); color: white; border: 0; padding: 10px 16px; }\n  .cards div { background: cornsilk; padding: 8px; flex: 1 1 120px; }\n</style>\n<button class="btn">Order</button>\n<div class="cards"><div>Tea</div><div>Coffee</div><div>Vada</div></div>',
    solutionCode: '<style>\n  .btn { background: #a0522d; background: color-mix(in oklch, saddlebrown, white 15%); color: white; border: 0; padding: 10px 16px; }\n  .cards { display: flex; flex-wrap: wrap; gap: 8px; }\n  @supports (display: grid) {\n    .cards { display: grid; grid-template-columns: repeat(3, 1fr); }\n  }\n  .cards div { background: cornsilk; padding: 8px; flex: 1 1 120px; }\n</style>\n<button class="btn">Order</button>\n<div class="cards"><div>Tea</div><div>Coffee</div><div>Vada</div></div>',
    testCases: [
      T('A plain fallback colour comes before color-mix()', [{ type: 'match', value: 'background(-color)?\\s*:\\s*(#[0-9a-f]{3,8}|rgb[^;]*|[a-z]+)\\s*;[^}]*background(-color)?\\s*:\\s*color-mix' }]),
      T('The flex fallback is there', [{ type: 'rule', selector: '.cards', prop: 'flex-wrap', value: 'wrap' }]),
      T('Grid is added inside @supports', [{ type: 'source', value: '@supports' }, { type: 'gridCols', selector: '.cards', min: 3 }])
    ],
    hints: ['Browsers drop declarations they don\'t understand and keep the one before.', '`@supports (display: grid) { .cards { display: grid; grid-template-columns: repeat(3, 1fr); } }`'],
    explanation: 'The cascade gives the colour fallback for free. @supports adds the grid only where it works; everyone else keeps the flex row, which is still a good layout.'
  },
  {
    id: 'css-c14-targets', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['accessibility', 'touch targets', 'focus-visible'],
    title: 'Bigger Tap Targets',
    whyMatters: 'Tiny buttons are hard for thumbs, older hands and tremors. WCAG 2.2 sets a minimum; 44px is comfortable.',
    prompt: 'The size chips are tiny. Make every `.chip` at least **44 × 44px** (without making the text huge), and keep a visible keyboard focus ring.',
    starterCode: '<style>\n  .chip { font: 12px system-ui; padding: 2px 4px; border: 1px solid #999; border-radius: 99px; background: white; }\n  .chip:focus { outline: none; }\n</style>\n<p>Size: <button class="chip">S</button> <button class="chip">M</button> <button class="chip">L</button></p>',
    solutionCode: '<style>\n  .chip { font: 14px system-ui; min-width: 44px; min-height: 44px; padding: 0 12px; border: 1px solid #999; border-radius: 99px; background: white; }\n  .chip:focus-visible { outline: 3px solid darkorange; outline-offset: 2px; }\n</style>\n<p>Size: <button class="chip">S</button> <button class="chip">M</button> <button class="chip">L</button></p>',
    testCases: [
      T('Every chip is at least 44 × 44px', [{ type: 'minSize', selector: '.chip', min: 44 }]),
      T('The text is not blown up to make it big', [{ type: 'notStyle', selector: '.chip', prop: 'font-size', value: '32px' }]),
      T('Keyboard focus is visible', [{ type: 'focusVisible', selector: '.chip' }])
    ],
    hints: ['`min-width` and `min-height` grow the target without changing the text.', 'Replace `outline: none` with a `:focus-visible` outline.'],
    explanation: 'min-width / min-height make a comfortable target while the text stays the same size. The focus ring is what keyboard users follow.'
  },
  {
    id: 'css-c14-rescue', track: 'css', type: 'html-code', difficulty: 'hard', level: 'mastery', concepts: ['accessibility', 'contrast', 'focus-visible', 'reduced motion', 'touch targets', 'responsive', 'debugging'],
    title: 'Accessibility Rescue: Kavi\'s Old Page',
    whyMatters: 'Fixing someone else\'s inaccessible page is real work you will be paid for. Every fix here is a WCAG failure seen on real sites.',
    prompt: 'This page looks fine but fails many people. Find and fix the CSS problems:\n- the grey note text is too faint (needs 4.5:1)\n- focus outlines are removed\n- the nav is shown in reverse order (screen order ≠ Tab order)\n- the close button is a tiny target (needs 24 × 24px or more)\n- the banner animates forever, even for reduced motion\n- the page scrolls sideways on a 360px phone',
    starterCode: '<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n  * { box-sizing: border-box; }\n  *:focus { outline: none; }\n  body { font-family: system-ui, sans-serif; margin: 0; }\n  nav { display: flex; flex-direction: row-reverse; gap: 12px; padding: 8px; background: saddlebrown; }\n  nav a { color: white; }\n  .page { width: 600px; padding: 12px; }\n  .note { color: #b5b5b5; }\n  .close { font-size: 10px; padding: 0; border: 0; background: none; }\n  @keyframes blink { 50% { opacity: .3; } }\n  .banner { animation: blink 1s infinite; background: gold; padding: 8px; }\n</style>\n<nav><a href="#menu">Menu</a><a href="#order">Order</a><a href="#contact">Contact</a></nav>\n<div class="page">\n  <div class="banner">Sale today! <button class="close" aria-label="Close sale banner">×</button></div>\n  <p class="note">Prices include GST.</p>\n</div>',
    solutionCode: '<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n  * { box-sizing: border-box; }\n  :focus-visible { outline: 3px solid darkorange; outline-offset: 2px; }\n  body { font-family: system-ui, sans-serif; margin: 0; }\n  nav { display: flex; gap: 12px; padding: 8px; background: saddlebrown; }\n  nav a { color: white; }\n  .page { max-width: 600px; padding: 12px; }\n  .note { color: #595959; }\n  .close { font-size: 16px; min-width: 32px; min-height: 32px; border: 0; background: none; }\n  @keyframes blink { 50% { opacity: .3; } }\n  .banner { animation: blink 1s infinite; background: gold; padding: 8px; }\n  @media (prefers-reduced-motion: reduce) { .banner { animation: none; } }\n</style>\n<nav><a href="#menu">Menu</a><a href="#order">Order</a><a href="#contact">Contact</a></nav>\n<div class="page">\n  <div class="banner">Sale today! <button class="close" aria-label="Close sale banner">×</button></div>\n  <p class="note">Prices include GST.</p>\n</div>',
    testCases: [
      T('The note text has 4.5:1 contrast', [{ type: 'contrast', selector: '.note', min: 4.5 }]),
      T('Links and buttons show a focus ring', [{ type: 'focusVisible', selector: 'nav a' }, { type: 'focusVisible', selector: '.close' }]),
      T('The nav reads in the same order as the HTML', [{ type: 'notStyle', selector: 'nav', prop: 'flex-direction', value: 'row-reverse' }]),
      T('The close button is a usable target', [{ type: 'minSize', selector: '.close', min: 24 }]),
      T('Reduced motion stops the banner', [{ type: 'rule', selector: '.banner', media: 'prefers-reduced-motion' }]),
      T('No sideways scroll on a 360px phone', [{ type: 'fits', width: 360 }])
    ],
    hints: ['Go through the list one by one, and check each in the preview: Tab, zoom out, narrow the window.', 'Contrast: try #595959 on white. Width: max-width instead of width.'],
    explanation: 'Each fix maps to a WCAG rule: 1.4.3 contrast, 2.4.7 focus visible, 1.3.2 meaningful sequence, 2.5.8 target size, 2.3.3 animation from interactions (and user comfort), 1.4.10 reflow. The automated checks catch these, but a manual Tab-through and zoom test is still needed.'
  },
  {
    id: 'css-c15-refactor', track: 'css', type: 'html-code', difficulty: 'hard', concepts: ['refactoring', 'specificity', 'important', 'architecture', 'BEM'],
    title: 'Refactor: Remove the !important Flags',
    whyMatters: 'Cleaning up legacy CSS without changing how the page looks is one of the most valuable skills on a real team.',
    prompt: 'Rewrite this CSS so the page looks **exactly the same** but:\n- no `!important`\n- no ids in the CSS (`#page`)\nThe buttons must stay: normal = saddlebrown, `.btn--sale` = crimson.',
    starterCode: '<style>\n  #page .btn { background: gray; color: white; border: 0; padding: 8px 14px; }\n  .btn { background: saddlebrown !important; }\n  .btn--sale { background: crimson !important; }\n  #page h1 { color: saddlebrown; }\n</style>\n<div id="page">\n  <h1>Kavi Tea Kadai</h1>\n  <button class="btn">Order</button>\n  <button class="btn btn--sale">Sale: order now</button>\n</div>',
    solutionCode: '<style>\n  .btn { background: saddlebrown; color: white; border: 0; padding: 8px 14px; }\n  .btn--sale { background: crimson; }\n  h1 { color: saddlebrown; }\n</style>\n<div id="page">\n  <h1>Kavi Tea Kadai</h1>\n  <button class="btn">Order</button>\n  <button class="btn btn--sale">Sale: order now</button>\n</div>',
    testCases: [
      T('Normal buttons are saddlebrown with white text', [{ type: 'style', selector: '.btn:not(.btn--sale)', prop: 'background-color', value: 'rgb(139, 69, 19)' }, { type: 'style', selector: '.btn', prop: 'color', value: 'rgb(255, 255, 255)' }]),
      T('Sale buttons are crimson', [{ type: 'style', selector: '.btn--sale', prop: 'background-color', value: 'rgb(220, 20, 60)' }]),
      T('The heading is still saddlebrown', [{ type: 'style', selector: 'h1', prop: 'color', value: 'rgb(139, 69, 19)' }]),
      T('No !important and no ids in the CSS', [{ type: 'notSource', value: '!important' }, { type: 'notSource', value: '#page' }])
    ],
    hints: ['The id selector is why everything else needed !important.', 'With only single classes, `.btn--sale` written after `.btn` wins by order.'],
    explanation: 'Removing the id drops every selector to one class, so normal order decides: .btn--sale comes later and wins. No !important needed. This is the core move of most legacy refactors.'
  },
  {
    id: 'css-kc-c15-bem', track: 'css', type: 'mcq', difficulty: 'easy', concepts: ['BEM', 'naming', 'architecture'],
    title: 'Review: Which Class Name Fits BEM?',
    whyMatters: 'Consistent naming lets a team find and change styles without fear.',
    prompt: 'In BEM, what is the class for the price element inside the card block, in its "sale" variant?',
    options: [
      { text: 'card__price--sale', correct: true },
      { text: 'card-price-sale', correct: false },
      { text: 'card--price__sale', correct: false },
      { text: 'sale.card.price', correct: false }
    ],
    hints: ['Block__Element--Modifier.', 'The block is card, the element is price, the modifier is sale.'],
    explanation: 'BEM is block__element--modifier: card__price--sale. Usually it is used together with the base class: class="card__price card__price--sale".'
  },
  {
    id: 'css-c16-cls', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['performance', 'layout shift', 'aspect-ratio', 'images'],
    title: 'Stop the Jumping Menu',
    whyMatters: 'Layout shift makes people tap the wrong thing and hurts search ranking (Core Web Vitals CLS).',
    prompt: 'When the photos load, the menu text jumps down. Reserve the space for each image **before** it loads: give the images `width`/`height` attributes or a CSS `aspect-ratio` (4 / 3).',
    starterCode: '<style>\n  .item img { width: 100%; max-width: 240px; display: block; }\n</style>\n<div class="item"><img src="lessons/img/kadai.svg" alt="The kadai counter"><p>Masala tea ₹12</p></div>\n<div class="item"><img src="lessons/img/tea.svg" alt="A glass of tea"><p>Ginger tea ₹15</p></div>',
    solutionCode: '<style>\n  .item img { width: 100%; max-width: 240px; height: auto; aspect-ratio: 4 / 3; display: block; }\n</style>\n<div class="item"><img src="lessons/img/kadai.svg" alt="The kadai counter"><p>Masala tea ₹12</p></div>\n<div class="item"><img src="lessons/img/tea.svg" alt="A glass of tea"><p>Ginger tea ₹15</p></div>',
    testCases: [
      T('Every image has a reserved shape before it loads', [{ type: 'notStyle', selector: '.item img', prop: 'aspect-ratio', value: 'auto' }, { type: 'notStyle', selector: '.item:last-child img', prop: 'aspect-ratio', value: 'auto' }])
    ],
    hints: ['The browser can only reserve space if it knows the shape.', '`aspect-ratio: 4 / 3;` (with `height: auto`), or `width="400" height="300"` on each img.'],
    explanation: 'With a known aspect ratio the browser reserves the right height immediately, so nothing moves when the image arrives. width/height attributes give the same ratio automatically.'
  },
  {
    id: 'css-kc-c16-cheap', track: 'css', type: 'mcq', difficulty: 'medium', concepts: ['performance', 'rendering', 'compositing'],
    title: 'Predict: Which Change Is Cheapest?',
    whyMatters: 'Choosing what to animate is a performance decision. The honest answer includes "usually" and "measure".',
    prompt: 'You want a card to slide 20px to the right on hover. Which change is usually the cheapest for the browser?',
    options: [
      { text: 'transform: translateX(20px), because it can often skip layout and paint (measure to confirm)', correct: true },
      { text: 'left: 20px on an element with position: relative, because it moves only this one element and nothing around it', correct: false },
      { text: 'margin-left: 20px', correct: false },
      { text: 'They are all exactly the same cost', correct: false }
    ],
    hints: ['Which ones change the layout of other boxes?', 'Transforms change how a box is drawn, not where layout puts it.'],
    explanation: 'left and margin-left trigger layout (and margin also moves siblings). transform usually only needs compositing. "Usually" matters: big layers or many elements can still be slow, so check DevTools Performance.'
  }
];
