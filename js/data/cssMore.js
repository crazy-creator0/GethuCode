/**
 * Extra CSS exercises (Dec 2026 deep rework): every CSS chapter gets build, predict,
 * spot-the-bug and review practice, plus brief projects and a capstone.
 * Ids follow css-c<N>-* / css-kc-c<N>-* so the track page groups them by chapter.
 */
const T = (description, checks) => ({ input: [], expected: true, description, checks });
const CLEAR = 'rgba(0, 0, 0, 0)';

export const CSS_MORE = [
  // ---------- Chapter 1 ----------
  {
    id: 'css-c1-bug', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['syntax', 'debugging'],
    title: 'Spot the Bug: The Signboard Won\'t Change',
    whyMatters: 'CSS never shows an error. One missing character silently kills a style, so reading rules carefully is a daily skill.',
    prompt: 'The heading should be **white on brown**, but it stays black on white. The padding works, so the rule is matching. Find the typo and fix it.',
    starterCode: '<style>\n  h1 {\n    color: white\n    background: saddlebrown;\n    padding: 12px;\n  }\n</style>\n<h1>Kavi Tea Kadai</h1>',
    solutionCode: '<style>\n  h1 {\n    color: white;\n    background: saddlebrown;\n    padding: 12px;\n  }\n</style>\n<h1>Kavi Tea Kadai</h1>',
    testCases: [
      T('The heading text is white', [{ type: 'style', selector: 'h1', prop: 'color', value: 'rgb(255, 255, 255)' }]),
      T('The heading background is brown', [{ type: 'style', selector: 'h1', prop: 'background-color', value: 'rgb(139, 69, 19)' }]),
      T('The padding still works', [{ type: 'style', selector: 'h1', prop: 'padding-top', value: '12px' }])
    ],
    hints: ['Look at the end of each declaration. Which one is missing something?', 'Without the `;`, the browser reads `white background: saddlebrown` as one broken value and drops both.'],
    explanation: 'A missing semicolon joins two declarations into one invalid value, so the browser ignores both. The padding line was fine, which is why it still worked.'
  },
  {
    id: 'css-kc-c1-inherit', track: 'css', type: 'mcq', difficulty: 'easy', concepts: ['inheritance'],
    title: 'Predict: Who Gets the Border?',
    whyMatters: 'Knowing which properties inherit explains half of all "why does this look like that?" questions.',
    prompt: 'What does the <p> inside the box get from this CSS?',
    code: ['<style>', '  .box { color: green; border: 2px solid green; }', '</style>', '<div class="box">', '  <p>Masala tea</p>', '</div>'],
    options: [
      { text: 'Green text, but no border of its own', correct: true },
      { text: 'Green text and its own green border', correct: false },
      { text: 'Neither: only the div is styled', correct: false },
      { text: 'Its own border, but black text', correct: false }
    ],
    hints: ['Text properties flow down to children. Box properties stay on the box.', 'Is border a text property or a box property?'],
    explanation: 'color inherits, so the paragraph text is green. border does not inherit (imagine every word getting a border), so only the div has one.'
  },
  // ---------- Chapter 2 ----------
  {
    id: 'css-kc-c3-child', track: 'css', type: 'mcq', difficulty: 'medium', concepts: ['combinators', 'selectors'],
    title: 'Predict: Which Items Turn Red?',
    whyMatters: 'The difference between a space and > decides what your rule touches. Getting it wrong styles far too much or too little.',
    prompt: 'Which list items get a red border?',
    code: ['<style>', '  .menu > li { border: 1px solid red; }', '</style>', '<ul class="menu">', '  <li>Tea', '    <ul><li>Masala</li><li>Ginger</li></ul>', '  </li>', '  <li>Coffee</li>', '</ul>'],
    options: [
      { text: 'Only "Tea" and "Coffee"', correct: true },
      { text: 'All four items', correct: false },
      { text: 'Only "Masala" and "Ginger"', correct: false },
      { text: 'None: > only works with classes', correct: false }
    ],
    hints: ['> means "a direct child".', 'Masala and Ginger are inside an inner <ul>, not directly inside .menu.'],
    explanation: '.menu > li only matches li elements whose parent is .menu: Tea and Coffee. With a space (.menu li), all four would match. Note: if the rule set color instead, the inner items would LOOK red too, because color inherits.'
  },
  {
    id: 'css-c3-zebra', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['nth-child', 'pseudo-classes', 'selectors'],
    title: 'Zebra Price List',
    whyMatters: 'Striped rows make long lists and tables easy to scan. One selector does it, with no extra classes in the HTML.',
    prompt: 'Without adding classes to the HTML:\n- give every **even** `li` a background colour (zebra stripes)\n- make the **last** `li` bold',
    starterCode: '<style>\n  ul { list-style: none; padding: 0; }\n  li { padding: 8px; }\n</style>\n<ul>\n  <li>Masala tea ₹12</li>\n  <li>Ginger tea ₹15</li>\n  <li>Lemon tea ₹12</li>\n  <li>Filter coffee ₹15</li>\n  <li>Total items: 4</li>\n</ul>',
    solutionCode: '<style>\n  ul { list-style: none; padding: 0; }\n  li { padding: 8px; }\n  li:nth-child(even) { background: cornsilk; }\n  li:last-child { font-weight: bold; }\n</style>\n<ul>\n  <li>Masala tea ₹12</li>\n  <li>Ginger tea ₹15</li>\n  <li>Lemon tea ₹12</li>\n  <li>Filter coffee ₹15</li>\n  <li>Total items: 4</li>\n</ul>',
    testCases: [
      T('Uses :nth-child', [{ type: 'rule', selector: 'nth-child' }]),
      T('Even items have a background', [{ type: 'notStyle', selector: 'li:nth-child(2)', prop: 'background-color', value: CLEAR }, { type: 'notStyle', selector: 'li:nth-child(4)', prop: 'background-color', value: CLEAR }]),
      T('Odd items stay plain', [{ type: 'style', selector: 'li:nth-child(1)', prop: 'background-color', value: CLEAR }, { type: 'style', selector: 'li:nth-child(3)', prop: 'background-color', value: CLEAR }]),
      T('The last item is bold', [{ type: 'style', selector: 'li:last-child', prop: 'font-weight', value: '700' }]),
      T('No classes added', [{ type: 'missing', selector: 'li[class]' }])
    ],
    hints: ['`li:nth-child(even) { background: cornsilk; }`', '`li:last-child { font-weight: bold; }`'],
    explanation: ':nth-child(even) matches the 2nd, 4th, 6th... item and :last-child the final one. The HTML stays clean, and adding a new item keeps the stripes correct.'
  },
  // ---------- Chapter 3 ----------
  {
    id: 'css-c4-fluid', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['clamp', 'rem', 'units', 'readability'],
    title: 'A Title That Grows',
    whyMatters: 'Fluid type looks right on every screen with one line, and rem sizes respect readers who set bigger text.',
    prompt: '- give the `h1` a **fluid** size with `clamp()` (for example `clamp(1.75rem, 5vw, 3rem)`)\n- give `p` a font size in **rem** (at least `1rem`)\n- give `p` a unitless `line-height` of 1.4 or more',
    starterCode: '<style>\n  h1 { font-size: 40px; }\n  p { font-size: 13px; }\n</style>\n<h1>Kavi Tea Kadai</h1>\n<p>Fresh masala tea from 6 AM. Ginger, cardamom and a little love in every glass.</p>',
    solutionCode: '<style>\n  h1 { font-size: clamp(1.75rem, 5vw, 3rem); }\n  p { font-size: 1.125rem; line-height: 1.6; }\n</style>\n<h1>Kavi Tea Kadai</h1>\n<p>Fresh masala tea from 6 AM. Ginger, cardamom and a little love in every glass.</p>',
    testCases: [
      T('The h1 uses clamp()', [{ type: 'rule', selector: 'h1', prop: 'font-size', value: 'clamp(' }]),
      T('The paragraph size is in rem', [{ type: 'rule', selector: 'p', prop: 'font-size', value: 'rem' }]),
      T('The paragraph is at least 16px', [{ type: 'notStyle', selector: 'p', prop: 'font-size', value: '13px' }, { type: 'notStyle', selector: 'p', prop: 'font-size', value: '14px' }, { type: 'notStyle', selector: 'p', prop: 'font-size', value: '15px' }]),
      T('The paragraph has a comfortable line height', [{ type: 'rule', selector: 'p', prop: 'line-height' }, { type: 'notStyle', selector: 'p', prop: 'line-height', value: 'normal' }])
    ],
    hints: ['`h1 { font-size: clamp(1.75rem, 5vw, 3rem); }`', '`p { font-size: 1.125rem; line-height: 1.6; }`'],
    explanation: 'clamp(min, ideal, max) lets the heading follow the screen width but never get too small or too big. rem sizes grow when the reader increases their font size; px mostly does not.'
  },
  {
    id: 'css-kc-c4-rem', track: 'css', type: 'mcq', difficulty: 'medium', concepts: ['rem', 'em', 'units'],
    title: 'Predict: How Big Is 1.5rem?',
    whyMatters: 'rem vs em confusion causes text that is mysteriously huge or tiny inside nested components.',
    prompt: 'The page uses the default root size. What is the font size of the <p>?',
    code: ['<style>', '  html { font-size: 16px; }', '  .card { font-size: 20px; }', '  .card p { font-size: 1.5rem; }', '</style>', '<div class="card"><p>Ginger tea</p></div>'],
    options: [
      { text: '24px', correct: true },
      { text: '30px', correct: false },
      { text: '20px', correct: false },
      { text: '1.5px', correct: false }
    ],
    hints: ['rem means "root em": it looks at the <html> font size, not the parent.', '1.5 × 16 = ?'],
    explanation: 'rem always uses the root (<html>) size: 1.5 × 16px = 24px. The card\'s 20px is ignored. 1.5em would have been 1.5 × 20px = 30px.'
  },
  // ---------- Chapter 4 ----------
  {
    id: 'css-c5-inline', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['display', 'inline-block', 'box model'],
    title: 'Badges in a Line',
    whyMatters: 'Tags, chips and badges are everywhere. They need to sit in a line like words but have padding like boxes.',
    prompt: 'The `.tag` spans ignore their vertical padding and overlap. Make each tag:\n- `display: inline-block`\n- with padding (top and bottom too)\n- rounded with `border-radius`',
    starterCode: '<style>\n  .tag { background: darkgreen; color: white; }\n</style>\n<h3>Ginger tea</h3>\n<p><span class="tag">Hot</span> <span class="tag">Vegan</span> <span class="tag">Bestseller</span></p>',
    solutionCode: '<style>\n  .tag { display: inline-block; background: darkgreen; color: white; padding: 4px 10px; border-radius: 99px; margin: 2px; }\n</style>\n<h3>Ginger tea</h3>\n<p><span class="tag">Hot</span> <span class="tag">Vegan</span> <span class="tag">Bestseller</span></p>',
    testCases: [
      T('Tags are inline-block', [{ type: 'style', selector: '.tag', prop: 'display', value: 'inline-block' }]),
      T('Tags have padding', [{ type: 'notStyle', selector: '.tag', prop: 'padding-top', value: '0px' }, { type: 'notStyle', selector: '.tag', prop: 'padding-left', value: '0px' }]),
      T('Tags are rounded', [{ type: 'notStyle', selector: '.tag', prop: 'border-top-left-radius', value: '0px' }])
    ],
    hints: ['Inline elements ignore vertical margin and their vertical padding overlaps the lines around them.', '`display: inline-block; padding: 4px 10px; border-radius: 99px;`'],
    explanation: 'inline-block keeps the tags in the line like words, but lets padding, width and margin work like a box, so the line makes room for them.'
  },
  {
    id: 'css-kc-c5-collapse', track: 'css', type: 'mcq', difficulty: 'medium', concepts: ['margin collapse', 'box model'],
    title: 'Predict: The Gap Between Two Boxes',
    whyMatters: 'Margin collapse is the classic "my spacing is wrong and I don\'t know why" mystery.',
    prompt: 'How much space is between the two boxes?',
    code: ['<style>', '  .a { margin-bottom: 30px; }', '  .b { margin-top: 20px; }', '</style>', '<div class="a">Tea</div>', '<div class="b">Coffee</div>'],
    options: [
      { text: '30px: the margins collapse and the bigger one wins', correct: true },
      { text: '50px: the bottom and the top margin add up to one space', correct: false },
      { text: '20px: the later one wins', correct: false },
      { text: '10px: they subtract', correct: false }
    ],
    hints: ['Vertical margins between stacked blocks don\'t add.', 'They share the space, and the larger margin decides.'],
    explanation: 'Vertical margins of block siblings collapse into one: the larger (30px) wins. Left/right margins never collapse, and inside flex or grid containers they don\'t collapse either.'
  },
  // ---------- Chapter 5 ----------
  {
    id: 'css-kc-c2-rank', track: 'css', type: 'mcq', difficulty: 'medium', concepts: ['specificity', 'cascade'],
    title: 'Predict: Which Rule Wins?',
    whyMatters: 'Specificity is counted in columns, not points. This is exactly where people (and AI tools) get it wrong.',
    prompt: 'What colour is "Ginger tea"?',
    code: ['<style>', '  #menu li { color: blue; }', '  .menu .item.hot { color: green; }', '</style>', '<ul id="menu" class="menu">', '  <li class="item hot">Ginger tea</li>', '</ul>'],
    options: [
      { text: 'Blue: (1,0,1) beats (0,3,0), because one id beats any number of classes', correct: true },
      { text: 'Green: (0,3,0) has three classes, and three classes are worth more than one id', correct: false },
      { text: 'Green: it is written later', correct: false },
      { text: 'Black: the rules cancel out', correct: false }
    ],
    hints: ['Write each selector as (ids, classes, tags).', 'Compare the ids column first.'],
    explanation: '#menu li is (1,0,1). .menu .item.hot is (0,3,0). Columns are compared left to right, and 1 id > 0 ids, so blue wins. Order only matters when specificity is equal.'
  },
  {
    id: 'css-kc-c2-review', track: 'css', type: 'spot', difficulty: 'medium', concepts: ['specificity', 'important', 'review'],
    title: 'Review: The !important Pile',
    whyMatters: 'Reviewing CSS means finding the root cause, not the loudest symptom. One heavy selector can force a whole file into !important.',
    prompt: 'A teammate\'s button colours are a mess of !important. Click the line that **started** the fight: the root cause.',
    code: ['#page .btn { background: gray; }', '.btn { background: saddlebrown !important; }', '.btn.big { background: darkgreen !important; }', '.btn.big.sale { background: crimson !important; }'],
    answerLine: 0,
    hints: ['Why did .btn need !important in the first place?', 'Which line has a selector that a plain class can\'t beat?'],
    explanation: '#page .btn has an id, so a normal .btn rule could never win. Someone added !important to fight it, then every variant needed !important too. Remove the id (use .btn) and all the !important flags can go.'
  },
  // ---------- Chapter 6 ----------
  {
    id: 'css-c6-grow', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['flexbox', 'flex-grow'],
    title: 'Search Bar That Fills the Row',
    whyMatters: 'Search bars, chat inputs and toolbars all use "one item fills the rest". It is one of the most common flex patterns.',
    prompt: '- make `.bar` a flex row with a `gap`\n- the `input` grows to fill all the free space (`flex: 1`)\n- the button keeps its natural size',
    starterCode: '<style>\n  .bar { background: #eee; padding: 8px; }\n  input, button { padding: 8px; font: inherit; }\n</style>\n<div class="bar">\n  <input aria-label="Search the menu" placeholder="Search the menu">\n  <button>Go</button>\n</div>',
    solutionCode: '<style>\n  .bar { display: flex; gap: 8px; background: #eee; padding: 8px; }\n  input, button { padding: 8px; font: inherit; }\n  input { flex: 1; min-width: 0; }\n</style>\n<div class="bar">\n  <input aria-label="Search the menu" placeholder="Search the menu">\n  <button>Go</button>\n</div>',
    testCases: [
      T('The bar is a flex row with a gap', [{ type: 'style', selector: '.bar', prop: 'display', value: 'flex' }, { type: 'notStyle', selector: '.bar', prop: 'column-gap', value: 'normal' }]),
      T('The input grows', [{ type: 'style', selector: 'input', prop: 'flex-grow', value: '1' }, { type: 'sameRow', selector: 'input', other: 'button' }]),
      T('The button does not grow', [{ type: 'style', selector: 'button', prop: 'flex-grow', value: '0' }])
    ],
    hints: ['`.bar { display: flex; gap: 8px; }`', '`input { flex: 1; }` (add `min-width: 0` so it can also shrink on tiny screens).'],
    explanation: 'flex: 1 on the input says "take all the leftover space". The button keeps flex-grow 0, so it stays as wide as its text.'
  },
  {
    id: 'css-kc-c6-axis', track: 'css', type: 'mcq', difficulty: 'medium', concepts: ['flexbox', 'axis'],
    title: 'Predict: Column Direction',
    whyMatters: 'Swapped axes are the number one reason "flex centring doesn\'t work".',
    prompt: 'What does justify-content: center do here?',
    code: ['.box {', '  display: flex;', '  flex-direction: column;', '  justify-content: center;', '  height: 300px;', '}'],
    options: [
      { text: 'Centres the items vertically (top to bottom)', correct: true },
      { text: 'Centres the items horizontally (left to right)', correct: false },
      { text: 'Nothing: justify-content only works in rows', correct: false },
      { text: 'Centres the text inside each item', correct: false }
    ],
    hints: ['justify-content always works along the MAIN axis.', 'In a column, which way does the main axis run?'],
    explanation: 'With flex-direction: column the main axis runs top to bottom, so justify-content centres vertically. To centre left-right you would use align-items: center.'
  },
  // ---------- Chapter 7 ----------
  {
    id: 'css-c7-span', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['grid', 'span'],
    title: 'The Big Special',
    whyMatters: 'Featured items, hero cards and dashboards all have cells that span several columns.',
    prompt: '- `.board` is a grid with **3 equal columns** and a gap\n- `.special` spans **2 columns**',
    starterCode: '<style>\n  .board div { background: cornsilk; padding: 14px; border-radius: 8px; }\n  .board .special { background: gold; }\n</style>\n<div class="board">\n  <div class="special">Today\'s special: Ginger tea</div>\n  <div>Masala tea</div>\n  <div>Lemon tea</div>\n  <div>Filter coffee</div>\n  <div>Rose milk</div>\n</div>',
    solutionCode: '<style>\n  .board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }\n  .board div { background: cornsilk; padding: 14px; border-radius: 8px; }\n  .board .special { background: gold; grid-column: span 2; }\n</style>\n<div class="board">\n  <div class="special">Today\'s special: Ginger tea</div>\n  <div>Masala tea</div>\n  <div>Lemon tea</div>\n  <div>Filter coffee</div>\n  <div>Rose milk</div>\n</div>',
    testCases: [
      T('The board has 3 columns', [{ type: 'gridCols', selector: '.board', min: 3 }]),
      T('The special spans 2 columns', [{ type: 'style', selector: '.special', prop: 'grid-column-start', value: 'span 2' }])
    ],
    hints: ['`.board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }`', '`.board .special { grid-column: span 2; }`'],
    explanation: 'grid-column: span 2 makes the item two cells wide wherever it lands. The other items flow into the remaining cells.'
  },
  {
    id: 'css-c7-areas', track: 'css', type: 'html-code', difficulty: 'hard', concepts: ['grid', 'grid-template-areas', 'layout'],
    title: 'Page Layout with Areas',
    whyMatters: 'Named areas make page layouts readable at a glance, and easy to rearrange in a media query.',
    prompt: 'Make `.page` a grid with **2 columns** (`160px 1fr`) and these areas:\n```\n"head head"\n"side main"\n"foot foot"\n```\nThen place `header`, `aside`, `main` and `footer` with `grid-area`.',
    starterCode: '<style>\n  .page > * { background: cornsilk; padding: 12px; }\n</style>\n<div class="page">\n  <header>Kavi Tea Kadai</header>\n  <aside>Categories</aside>\n  <main>Today\'s menu</main>\n  <footer>© Kavi</footer>\n</div>',
    solutionCode: '<style>\n  .page {\n    display: grid;\n    grid-template-columns: 160px 1fr;\n    grid-template-areas:\n      "head head"\n      "side main"\n      "foot foot";\n    gap: 8px;\n  }\n  header { grid-area: head; }\n  aside { grid-area: side; }\n  main { grid-area: main; }\n  footer { grid-area: foot; }\n  .page > * { background: cornsilk; padding: 12px; }\n</style>\n<div class="page">\n  <header>Kavi Tea Kadai</header>\n  <aside>Categories</aside>\n  <main>Today\'s menu</main>\n  <footer>© Kavi</footer>\n</div>',
    testCases: [
      T('The page is a 2-column grid', [{ type: 'gridCols', selector: '.page', min: 2 }]),
      T('Areas are named', [{ type: 'rule', selector: '.page', prop: 'grid-template-areas' }]),
      T('The header spans the top row', [{ type: 'style', selector: 'header', prop: 'grid-row-start', value: 'head' }]),
      T('Sidebar, main and footer are placed', [{ type: 'style', selector: 'aside', prop: 'grid-row-start', value: 'side' }, { type: 'style', selector: 'main', prop: 'grid-row-start', value: 'main' }, { type: 'style', selector: 'footer', prop: 'grid-row-start', value: 'foot' }])
    ],
    hints: ['Each string in grid-template-areas is one row; each word is one cell.', '`header { grid-area: head; }` and so on for the others.'],
    explanation: 'grid-template-areas draws the layout as text. Each element joins its area with grid-area. To change the layout on phones, you only rewrite the area strings in a media query.'
  },
  // ---------- Chapter 8 ----------
  {
    id: 'css-c8-badge', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['position', 'absolute', 'relative'],
    title: 'The NEW Badge',
    whyMatters: 'Badges, notification dots and close buttons all use the relative parent + absolute child pattern.',
    prompt: 'Put the `.badge` in the **top-right corner of the card**:\n- the `.card` becomes the anchor (`position: relative`)\n- the `.badge` is `position: absolute` with `top` and `right`',
    starterCode: '<style>\n  .card { background: cornsilk; padding: 20px; border-radius: 10px; max-width: 260px; }\n  .badge { background: crimson; color: white; padding: 4px 8px; border-radius: 99px; }\n</style>\n<div class="card">\n  <span class="badge">NEW</span>\n  <h3>Samosa</h3>\n  <p>₹10 · crispy, with mint chutney</p>\n</div>',
    solutionCode: '<style>\n  .card { position: relative; background: cornsilk; padding: 20px; border-radius: 10px; max-width: 260px; }\n  .badge { position: absolute; top: -10px; right: -10px; background: crimson; color: white; padding: 4px 8px; border-radius: 99px; }\n</style>\n<div class="card">\n  <span class="badge">NEW</span>\n  <h3>Samosa</h3>\n  <p>₹10 · crispy, with mint chutney</p>\n</div>',
    testCases: [
      T('The card is the anchor', [{ type: 'style', selector: '.card', prop: 'position', value: 'relative' }]),
      T('The badge is absolute', [{ type: 'style', selector: '.badge', prop: 'position', value: 'absolute' }]),
      T('The badge really sits on the card\'s top-right corner', [{ type: 'corner', selector: '.badge', other: '.card', corner: 'top-right' }])
    ],
    hints: ['Without a positioned parent, an absolute element measures from the whole page.', '`.card { position: relative; }` and `.badge { position: absolute; top: -10px; right: -10px; }`'],
    explanation: 'position: relative on the card keeps it in place but makes it the reference box. The absolute badge leaves the flow and is placed against the card\'s corner.'
  },
  {
    id: 'css-kc-c8-absolute', track: 'css', type: 'mcq', difficulty: 'medium', concepts: ['position', 'containing block'],
    title: 'Predict: Where Does the Badge Go?',
    whyMatters: 'A "flying" absolute element is one of the most common layout bugs, in human and AI-written CSS.',
    prompt: 'None of the badge\'s parents has a position set. Where does it appear?',
    code: ['<style>', '  .badge { position: absolute; top: 0; right: 0; }', '</style>', '<main>', '  <div class="card">', '    <span class="badge">NEW</span> Samosa', '  </div>', '</main>'],
    options: [
      { text: 'In the top-right corner of the page', correct: true },
      { text: 'In the top-right corner of the card', correct: false },
      { text: 'Where it would normally be, unchanged', correct: false },
      { text: 'Nowhere: absolute needs a parent, so it is hidden', correct: false }
    ],
    hints: ['absolute measures from the nearest ancestor whose position is not static.', 'If there is none, what is left?'],
    explanation: 'With no positioned ancestor, the badge is placed against the initial containing block: the top-right of the page. Add position: relative to .card to anchor it there.'
  },
  {
    id: 'css-c8-sticky', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['position', 'sticky'],
    title: 'Sticky Header',
    whyMatters: 'Sticky headers and table headings keep navigation in reach on long pages without covering content.',
    prompt: 'Make the `header` stick to the top of the screen while the long menu scrolls: `position: sticky` and `top: 0`.',
    starterCode: '<style>\n  body { margin: 0; }\n  header { background: saddlebrown; color: white; padding: 12px; }\n  li { padding: 18px 12px; }\n</style>\n<header>Kavi Tea Kadai</header>\n<ul>\n  <li>Masala tea</li><li>Ginger tea</li><li>Lemon tea</li><li>Filter coffee</li>\n  <li>Badam milk</li><li>Rose milk</li><li>Medu vada</li><li>Samosa</li>\n  <li>Biscuit</li><li>Bun butter jam</li>\n</ul>',
    solutionCode: '<style>\n  body { margin: 0; }\n  header { position: sticky; top: 0; background: saddlebrown; color: white; padding: 12px; }\n  li { padding: 18px 12px; }\n</style>\n<header>Kavi Tea Kadai</header>\n<ul>\n  <li>Masala tea</li><li>Ginger tea</li><li>Lemon tea</li><li>Filter coffee</li>\n  <li>Badam milk</li><li>Rose milk</li><li>Medu vada</li><li>Samosa</li>\n  <li>Biscuit</li><li>Bun butter jam</li>\n</ul>',
    testCases: [
      T('The header is sticky', [{ type: 'style', selector: 'header', prop: 'position', value: 'sticky' }]),
      T('It sticks at the very top', [{ type: 'rule', selector: 'header', prop: 'top', value: '0' }])
    ],
    hints: ['sticky needs a side to stick to.', '`header { position: sticky; top: 0; }`'],
    explanation: 'A sticky element scrolls normally until it reaches top: 0, then stays there. Unlike fixed, it keeps its space, so it never covers the first item.'
  },
  // ---------- Chapter 9 ----------
  {
    id: 'css-c9-img', track: 'css', type: 'html-code', difficulty: 'easy', concepts: ['responsive images', 'max-width'],
    title: 'Pictures That Fit',
    whyMatters: 'One oversized image makes a whole phone page scroll sideways. This two-line rule is in almost every stylesheet.',
    prompt: 'The kadai photo is wider than the card. Make every `img` fit its box: `max-width: 100%` and `height: auto`.',
    starterCode: '<style>\n  .card { width: 220px; border: 2px dashed #999; padding: 6px; }\n</style>\n<div class="card">\n  <img src="lessons/img/kadai.svg" alt="Kavi\'s tea kadai" width="600" height="400">\n  <p>Find us near the bus stop.</p>\n</div>',
    solutionCode: '<style>\n  img { max-width: 100%; height: auto; }\n  .card { width: 220px; border: 2px dashed #999; padding: 6px; }\n</style>\n<div class="card">\n  <img src="lessons/img/kadai.svg" alt="Kavi\'s tea kadai" width="600" height="400">\n  <p>Find us near the bus stop.</p>\n</div>',
    testCases: [
      T('The photo stays inside the card', [{ type: 'noOverflow', selector: '.card' }]),
      T('Images keep their shape', [{ type: 'rule', selector: 'img', prop: 'height', value: 'auto' }])
    ],
    hints: ['`img { max-width: 100%; height: auto; }`'],
    explanation: 'max-width: 100% shrinks the image to its container. height: auto overrides the height attribute so the picture keeps its proportions instead of stretching.'
  },
  {
    id: 'css-kc-c9-viewport', track: 'css', type: 'mcq', difficulty: 'medium', concepts: ['viewport', 'media queries', 'responsive'],
    title: 'Predict: The Tiny Desktop Page',
    whyMatters: 'This one missing line makes perfect responsive CSS look broken on every phone.',
    prompt: 'The CSS has a correct mobile-first media query, but the page has no viewport <meta> tag. What do phone users see?',
    code: ['<head>', '  <title>Kavi Tea Kadai</title>', '  <!-- no <meta name="viewport"> -->', '</head>', '<style>', '  .board { grid-template-columns: 1fr; }', '  @media (min-width: 600px) { .board { grid-template-columns: repeat(3, 1fr); } }', '</style>'],
    options: [
      { text: 'A tiny zoomed-out page with 3 columns, because the phone pretends to be about 980px wide', correct: true },
      { text: 'The 1-column phone layout, because the media query asks for the width of the phone\'s screen', correct: false },
      { text: 'An error message', correct: false },
      { text: 'Nothing changes on phones, only tablets are affected', correct: false }
    ],
    hints: ['Without the tag, what width does the phone report?', 'Is 980px wider than 600px?'],
    explanation: 'Without <meta name="viewport" content="width=device-width, initial-scale=1">, mobile browsers lay the page out at about 980px and zoom out. The min-width: 600px query matches, so you get 3 tiny columns.'
  },
  // ---------- Chapter 10 ----------
  {
    id: 'css-c10-shadow', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['box-shadow', 'border-radius', 'transition', 'hover'],
    title: 'Lift the Card',
    whyMatters: 'Soft shadows and a small lift on hover make cards feel clickable. It is in every product grid you have ever used.',
    prompt: '- give `.card` rounded corners and a soft `box-shadow`\n- add a `transition` on `.card`\n- on `.card:hover`, make the shadow bigger',
    starterCode: '<style>\n  body { background: #f6f6f6; padding: 20px; }\n  .card { background: white; padding: 16px; max-width: 240px; }\n</style>\n<div class="card">\n  <h3>Ginger tea</h3>\n  <p>₹15 · strong and spicy</p>\n</div>',
    solutionCode: '<style>\n  body { background: #f6f6f6; padding: 20px; }\n  .card {\n    background: white; padding: 16px; max-width: 240px;\n    border-radius: 12px;\n    box-shadow: 0 2px 6px rgb(0 0 0 / 10%);\n    transition: box-shadow 0.2s, transform 0.2s;\n  }\n  .card:hover { box-shadow: 0 10px 25px rgb(0 0 0 / 15%); transform: translateY(-2px); }\n</style>\n<div class="card">\n  <h3>Ginger tea</h3>\n  <p>₹15 · strong and spicy</p>\n</div>',
    testCases: [
      T('The card has rounded corners', [{ type: 'notStyle', selector: '.card', prop: 'border-top-left-radius', value: '0px' }]),
      T('The card has a shadow', [{ type: 'notStyle', selector: '.card', prop: 'box-shadow', value: 'none' }]),
      T('The card has a transition', [{ type: 'rule', selector: '.card', prop: 'transition' }]),
      T('Hover makes the shadow bigger', [{ type: 'rule', selector: '.card:hover', prop: 'box-shadow' }])
    ],
    hints: ['`box-shadow: 0 2px 6px rgb(0 0 0 / 10%);` is a soft resting shadow.', 'Put the transition on .card (not on :hover), then `.card:hover { box-shadow: 0 10px 25px rgb(0 0 0 / 15%); }`'],
    explanation: 'A soft, see-through shadow lifts the card off the page. The transition on the normal state animates both into and out of hover.'
  },
  {
    id: 'css-c10-cover', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['object-fit', 'aspect-ratio', 'images'],
    title: 'Square Menu Photos',
    whyMatters: 'Real photos come in every shape. object-fit + aspect-ratio gives a neat grid without squashing anyone\'s food.',
    prompt: 'Make every photo in `.grid` a neat **square** that is not squashed:\n- `aspect-ratio: 1`\n- `object-fit: cover`',
    starterCode: '<style>\n  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; max-width: 420px; }\n  .grid img { width: 100%; border-radius: 8px; }\n</style>\n<div class="grid">\n  <img src="lessons/img/kadai.svg" alt="The kadai counter">\n  <img src="lessons/img/tea.svg" alt="A glass of masala tea">\n  <img src="lessons/img/kadai.svg" alt="The kadai at night">\n</div>',
    solutionCode: '<style>\n  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; max-width: 420px; }\n  .grid img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 8px; }\n</style>\n<div class="grid">\n  <img src="lessons/img/kadai.svg" alt="The kadai counter">\n  <img src="lessons/img/tea.svg" alt="A glass of masala tea">\n  <img src="lessons/img/kadai.svg" alt="The kadai at night">\n</div>',
    testCases: [
      T('Photos are square', [{ type: 'notStyle', selector: '.grid img', prop: 'aspect-ratio', value: 'auto' }]),
      T('Photos fill the square without squashing', [{ type: 'style', selector: '.grid img', prop: 'object-fit', value: 'cover' }])
    ],
    hints: ['`aspect-ratio: 1` makes the height equal the width.', '`object-fit: cover` fills the box and crops the edges instead of stretching.'],
    explanation: 'aspect-ratio fixes the box shape, and object-fit: cover fills it like a background with cover: the photo keeps its proportions and the extra edges are cropped.'
  },
  // ---------- Chapter 11 ----------
  {
    id: 'css-c12-anim', track: 'css', type: 'html-code', difficulty: 'hard', concepts: ['keyframes', 'animation', 'reduced motion', 'accessibility'],
    title: 'Pulse the Offer',
    whyMatters: 'Animation draws attention, but it must switch off for people who get dizzy. Shipping both is the professional standard.',
    prompt: '- write a `@keyframes` animation (for example a gentle `scale` pulse)\n- run it on `.offer` (infinite is fine)\n- inside `@media (prefers-reduced-motion: reduce)`, turn the animation **off** for `.offer`',
    starterCode: '<style>\n  .offer { display: inline-block; background: gold; padding: 10px 16px; border-radius: 8px; }\n</style>\n<p class="offer">Buy 2 teas, get a vada free!</p>',
    solutionCode: '<style>\n  @keyframes pulse {\n    from { transform: scale(1); }\n    50% { transform: scale(1.05); }\n    to { transform: scale(1); }\n  }\n  .offer { display: inline-block; background: gold; padding: 10px 16px; border-radius: 8px; animation: pulse 1.5s ease-in-out infinite; }\n  @media (prefers-reduced-motion: reduce) {\n    .offer { animation: none; }\n  }\n</style>\n<p class="offer">Buy 2 teas, get a vada free!</p>',
    testCases: [
      T('There is a @keyframes animation', [{ type: 'source', value: '@keyframes' }]),
      T('The offer runs it', [{ type: 'notStyle', selector: '.offer', prop: 'animation-name', value: 'none' }]),
      T('Reduced motion turns it off', [{ type: 'rule', selector: '.offer', media: 'prefers-reduced-motion' }])
    ],
    hints: ['`@keyframes pulse { 50% { transform: scale(1.05); } }` and `.offer { animation: pulse 1.5s ease-in-out infinite; }`', '`@media (prefers-reduced-motion: reduce) { .offer { animation: none; } }`'],
    explanation: '@keyframes describes the steps, animation runs them. The reduced-motion query respects a setting people turn on when motion makes them unwell.'
  },
  {
    id: 'css-kc-c12-snap', track: 'css', type: 'mcq', difficulty: 'medium', concepts: ['transition', 'hover'],
    title: 'Predict: The Snapping Button',
    whyMatters: 'Where you put transition decides whether hovers feel smooth or glitchy.',
    prompt: 'What happens when the mouse moves onto the button, then away?',
    code: ['button { background: saddlebrown; }', 'button:hover {', '  background: darkgreen;', '  transition: background 0.3s;', '}'],
    options: [
      { text: 'It fades to green smoothly, but snaps straight back to brown', correct: true },
      { text: 'It fades smoothly both ways', correct: false },
      { text: 'It snaps both ways, because transitions don\'t work on :hover', correct: false },
      { text: 'It stays green after the mouse leaves', correct: false }
    ],
    hints: ['When the mouse leaves, which rule applies to the button?', 'Does that rule have a transition?'],
    explanation: 'The transition only exists while :hover matches. Going in, the hover rule (with its transition) applies, so it fades. Going out, the normal rule has no transition, so it snaps. Put transition on the normal state.'
  },
  // ---------- Chapter 12 ----------
  {
    id: 'css-c19-focus', track: 'css', type: 'html-code', difficulty: 'medium', concepts: ['focus-visible', 'accessibility', 'outline'],
    title: 'Bring Back the Focus Ring',
    whyMatters: 'Removing focus outlines is one of the most common accessibility failures, and AI-written CSS does it often.',
    prompt: 'Someone removed every focus outline, so keyboard users are lost. Fix it:\n- delete the `outline: none` rule\n- add a clear `:focus-visible` style with an `outline` (for example `3px solid darkorange`)',
    starterCode: '<style>\n  *:focus { outline: none; }\n  a, button { color: saddlebrown; font: inherit; }\n</style>\n<nav><a href="#menu">Menu</a> <a href="#order">Order</a></nav>\n<button>Order now</button>',
    solutionCode: '<style>\n  a, button { color: saddlebrown; font: inherit; }\n  :focus-visible { outline: 3px solid darkorange; outline-offset: 2px; }\n</style>\n<nav><a href="#menu">Menu</a> <a href="#order">Order</a></nav>\n<button>Order now</button>',
    testCases: [
      T('Focus outlines are no longer removed', [{ type: 'notSource', value: 'outline: none' }, { type: 'notSource', value: 'outline:none' }]),
      T('Links and the button show a focus ring', [{ type: 'focusVisible', selector: 'nav a' }, { type: 'focusVisible', selector: 'button' }])
    ],
    hints: ['Remove the whole `*:focus { outline: none; }` line.', '`:focus-visible { outline: 3px solid darkorange; outline-offset: 2px; }`'],
    explanation: ':focus-visible shows the ring for keyboard users without showing it on every mouse click, which is usually why people removed it in the first place.'
  },
  {
    id: 'css-kc-c19-review', track: 'css', type: 'spot', difficulty: 'medium', concepts: ['review', 'responsive', 'ai review'],
    title: 'Review: The AI-Written Stylesheet',
    whyMatters: 'AI tools test on one screen. Spotting the line that breaks phones is exactly the judgement employers pay for.',
    prompt: 'An AI tool wrote this CSS. On phones the whole page scrolls sideways. Click the line that causes it.',
    code: ['* { box-sizing: border-box; }', 'body { font-family: system-ui, sans-serif; line-height: 1.6; }', '.page { width: 1200px; margin: 0 auto; }', '.menu { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); }', 'img { max-width: 100%; height: auto; }'],
    answerLine: 2,
    hints: ['Which line sets a size that is bigger than a 360px phone?', 'A fixed width can\'t shrink.'],
    explanation: 'width: 1200px forces the page to 1200px on a 360px phone. Use max-width: 1200px (or width: min(100%, 1200px)) so it can shrink.'
  },
  {
    id: 'css-c19-card', track: 'css', type: 'html-code', difficulty: 'hard', level: 'mastery', concepts: ['variables', 'flexbox', 'position', 'box-shadow', 'focus-visible', 'accessibility'],
    title: 'Project: Café Price Card',
    whyMatters: 'A brief, not a step list: you decide the CSS. This is how real tickets look.',
    prompt: 'Brief from Kavi: "A price card for our new filter coffee."\n- tokens: a `--brand` variable on `:root`, used by the button\n- `.card`: padding, rounded corners, soft shadow, `max-width` and centred, `position: relative`\n- `.row`: name left, price right (flex + `space-between`)\n- `.badge`: in the card\'s top-right corner (absolute)\n- `button`: a visible `:focus-visible` style\n- no `!important`',
    starterCode: '<style>\n  /* your CSS */\n</style>\n<div class="card">\n  <span class="badge">NEW</span>\n  <div class="row"><h3>Filter coffee</h3><strong class="price">₹15</strong></div>\n  <p>Fresh decoction, frothy milk.</p>\n  <button>Add to order</button>\n</div>',
    solutionCode: '<style>\n  :root { --brand: saddlebrown; --radius: 12px; }\n  * { box-sizing: border-box; }\n  body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 24px; }\n  .card { position: relative; max-width: 320px; margin: 0 auto; padding: 20px; border-radius: var(--radius); background: white; box-shadow: 0 6px 18px rgb(0 0 0 / 12%); }\n  .row { display: flex; justify-content: space-between; align-items: baseline; }\n  .badge { position: absolute; top: -10px; right: -10px; background: crimson; color: white; padding: 4px 8px; border-radius: 99px; font-size: .8rem; }\n  button { background: var(--brand); color: white; border: 0; padding: 10px 16px; border-radius: 8px; font: inherit; }\n  button:focus-visible { outline: 3px solid darkorange; outline-offset: 2px; }\n</style>\n<div class="card">\n  <span class="badge">NEW</span>\n  <div class="row"><h3>Filter coffee</h3><strong class="price">₹15</strong></div>\n  <p>Fresh decoction, frothy milk.</p>\n  <button>Add to order</button>\n</div>',
    testCases: [
      T('A --brand token is used by the button', [{ type: 'rule', selector: ':root', prop: '--brand' }, { type: 'rule', selector: 'button', prop: 'background', value: 'var(--brand)' }]),
      T('The card is a centred, rounded, shadowed box', [{ type: 'rule', selector: '.card', prop: 'max-width' }, { type: 'notStyle', selector: '.card', prop: 'margin-left', value: '0px' }, { type: 'notStyle', selector: '.card', prop: 'border-top-left-radius', value: '0px' }, { type: 'notStyle', selector: '.card', prop: 'box-shadow', value: 'none' }, { type: 'notStyle', selector: '.card', prop: 'padding-top', value: '0px' }]),
      T('Name left, price right, on one line', [{ type: 'sameRow', selector: '.row h3', other: '.price' }, { type: 'style', selector: '.row', prop: 'justify-content', value: 'space-between' }]),
      T('The badge sits on the card corner', [{ type: 'corner', selector: '.badge', other: '.card', corner: 'top-right' }]),
      T('The button shows a focus ring', [{ type: 'focusVisible', selector: 'button' }]),
      T('Works on a 360px phone', [{ type: 'fits', width: 360 }]),
      T('No !important', [{ type: 'notSource', value: '!important' }])
    ],
    hints: ['Start with tokens, then the card box, then the row, then the badge, then the button.', 'Chapters 4, 6, 8, 10 and 11 each give one piece.'],
    explanation: 'Tokens keep colours in one place, the card uses the box model and decoration, the row is a one-line flex layout, the badge is relative/absolute, and the focus style keeps it usable by keyboard.'
  },
  {
    id: 'css-c20-capstone', track: 'css', type: 'html-code', difficulty: 'hard', level: 'mastery', concepts: ['variables', 'flexbox', 'grid', 'sticky', 'object-fit', 'media queries', 'reduced motion', 'focus-visible', 'accessibility', 'responsive'],
    title: 'Capstone: Kavi\'s Responsive Menu Page',
    whyMatters: 'Everything in one real page, checked like a code review: layout, responsive, accessible, and clean.',
    prompt: 'Style Kavi\'s menu page from this brief:\n- **tokens**: `:root` with `--brand` (and any others you like); `box-sizing: border-box` on everything\n- **text**: body font in a fallback list, `line-height` 1.4+\n- **header**: sticky at the top, a flex row with `space-between`\n- **menu**: a grid using `repeat(auto-fit, minmax(...))`\n- **photos**: square with `aspect-ratio` and `object-fit: cover`\n- **button**: uses `var(--brand)`, has a `transition`, and a `:focus-visible` outline\n- **motion**: the `.offer` pulse stops inside `@media (prefers-reduced-motion: reduce)`\n- **clean**: no `!important`',
    starterCode: '<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n  @keyframes pulse { 50% { transform: scale(1.04); } }\n  .offer { animation: pulse 1.5s infinite; }\n  /* your CSS */\n</style>\n<header>\n  <h1>Kavi Tea Kadai</h1>\n  <nav><a href="#menu">Menu</a> <a href="#order">Order</a></nav>\n</header>\n<main>\n  <p class="offer">Buy 2 teas, get a vada free!</p>\n  <section id="menu" class="menu">\n    <article class="card"><img src="lessons/img/tea.svg" alt="Masala tea in a glass"><h2>Masala tea</h2><p>₹12</p></article>\n    <article class="card"><img src="lessons/img/kadai.svg" alt="Filter coffee at the counter"><h2>Filter coffee</h2><p>₹15</p></article>\n    <article class="card"><img src="lessons/img/tea.svg" alt="Ginger tea"><h2>Ginger tea</h2><p>₹15</p></article>\n  </section>\n  <button id="order">Order now</button>\n</main>',
    solutionCode: '<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n  @keyframes pulse { 50% { transform: scale(1.04); } }\n  .offer { animation: pulse 1.5s infinite; }\n  :root { --brand: saddlebrown; --soft: cornsilk; --radius: 12px; }\n  *, *::before, *::after { box-sizing: border-box; }\n  body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; line-height: 1.6; color: #222; }\n  header { position: sticky; top: 0; display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: var(--brand); color: white; }\n  header h1 { font-size: clamp(1.25rem, 4vw, 1.75rem); margin: 0; }\n  header a { color: white; margin-left: 12px; }\n  main { padding: 16px; max-width: 1000px; margin: 0 auto; }\n  .offer { display: inline-block; background: gold; padding: 8px 14px; border-radius: 8px; }\n  .menu { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }\n  .card { background: var(--soft); padding: 12px; border-radius: var(--radius); }\n  .card img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 8px; }\n  .card h2 { font-size: 1.125rem; margin: 8px 0 0; }\n  button { margin-top: 16px; background: var(--brand); color: white; border: 0; padding: 12px 20px; border-radius: 8px; font: inherit; transition: background-color 0.2s; }\n  button:hover { background-color: darkgreen; }\n  :focus-visible { outline: 3px solid darkorange; outline-offset: 2px; }\n  @media (prefers-reduced-motion: reduce) { .offer { animation: none; } }\n</style>\n<header>\n  <h1>Kavi Tea Kadai</h1>\n  <nav><a href="#menu">Menu</a> <a href="#order">Order</a></nav>\n</header>\n<main>\n  <p class="offer">Buy 2 teas, get a vada free!</p>\n  <section id="menu" class="menu">\n    <article class="card"><img src="lessons/img/tea.svg" alt="Masala tea in a glass"><h2>Masala tea</h2><p>₹12</p></article>\n    <article class="card"><img src="lessons/img/kadai.svg" alt="Filter coffee at the counter"><h2>Filter coffee</h2><p>₹15</p></article>\n    <article class="card"><img src="lessons/img/tea.svg" alt="Ginger tea"><h2>Ginger tea</h2><p>₹15</p></article>\n  </section>\n  <button id="order">Order now</button>\n</main>',
    testCases: [
      T('Tokens and border-box', [{ type: 'rule', selector: ':root', prop: '--brand' }, { type: 'style', selector: '.card', prop: 'box-sizing', value: 'border-box' }]),
      T('Readable body text', [{ type: 'rule', selector: 'body', prop: 'font-family', value: ',' }, { type: 'rule', selector: 'body', prop: 'line-height' }]),
      T('Sticky flex header', [{ type: 'style', selector: 'header', prop: 'position', value: 'sticky' }, { type: 'style', selector: 'header', prop: 'display', value: 'flex' }, { type: 'style', selector: 'header', prop: 'justify-content', value: 'space-between' }]),
      T('Responsive auto-fit menu grid', [{ type: 'rule', selector: '.menu', prop: 'grid-template-columns', value: 'auto-fit' }, { type: 'gridCols', selector: '.menu', min: 3 }]),
      T('Square photos that are not squashed', [{ type: 'notStyle', selector: '.card img', prop: 'aspect-ratio', value: 'auto' }, { type: 'style', selector: '.card img', prop: 'object-fit', value: 'cover' }]),
      T('Brand button with a transition', [{ type: 'rule', selector: 'button', prop: 'background', value: 'var(--brand)' }, { type: 'rule', selector: 'button', prop: 'transition' }]),
      T('Visible keyboard focus', [{ type: 'focusVisible', selector: 'header a' }, { type: 'focusVisible', selector: 'button' }]),
      T('Works on a 360px phone: 1 column, no sideways scroll', [{ type: 'gridCols', selector: '.menu', max: 1, width: 360 }, { type: 'fits', width: 360 }]),
      T('Motion stops for reduced motion', [{ type: 'rule', selector: '.offer', media: 'prefers-reduced-motion' }]),
      T('No !important', [{ type: 'notSource', value: '!important' }])
    ],
    hints: ['Work through Divya\'s plan in order: tokens, base, header, menu, cards, button, focus, motion.', 'Every line of the brief maps to one chapter. Check the chapter\'s "ivlothaan" box if you are stuck.'],
    explanation: 'This page uses every CSS chapter: tokens and the cascade, text, the box model, flex and grid, sticky positioning, object-fit, transitions, focus and reduced motion. Passing it with no !important means your CSS is clean enough for a real team.'
  }
];
