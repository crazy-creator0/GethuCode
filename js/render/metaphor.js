import { escHtml as esc } from '../utils/dom.js';
import { trapFocus, releaseFocus } from '../utils/focus.js';

export const METAPHORS = [
  {
    id:'variables', name:'Variables = Labeled Box', icon:'📦', track:'jscore',
    desc:'A variable is a labeled box that holds a value. You put a value in, take it out, or replace it.',
    steps:[
      { label:'Create a box', visual:'box-create', text:'You declare a variable with <code>let count = 5</code>. Think of it like getting an empty box and writing "count" on the label. The box now exists in memory, ready to hold something.' },
      { label:'Store a value', visual:'box-store', text:'The <code>= 5</code> part puts the number 5 inside the box. The box is no longer empty — it contains the value 5. You can look inside the box any time by using the name <code>count</code>.' },
      { label:'Read the value', visual:'box-read', text:'When you use <code>count + 3</code>, JavaScript looks at the label, opens the box, and reads 5. The result is 8. Reading doesn\'t remove the value — the box still holds 5.' },
      { label:'Replace the value', visual:'box-replace', text:'When you write <code>count = 10</code>, you take 5 out and put 10 in. The label stays "count" but the contents changed. The old value 5 is gone forever.' },
      { label:'Box reused in an expression', visual:'box-use', text:'<code>let result = count * 2</code> creates a SECOND box labeled "result". It reads count (10), multiplies by 2, and stores 20 in the new box. Two boxes, two labels, independent values.' }
    ]
  },
  {
    id:'const-vs-let', name:'const vs let = Sealed vs Open Box', icon:'🔒', track:'jscore',
    desc:'const is a sealed box (can\'t replace contents). let is an open box (can swap contents freely).',
    steps:[
      { label:'Declare const', visual:'const-seal', text:'<code>const pi = 3.14</code> creates a box labeled "pi" and SEALS it shut. The value is locked in. You can read it, but you cannot replace what\'s inside.' },
      { label:'Read from const', visual:'const-read', text:'<code>pi * 2</code> works fine. You look inside the sealed box, see 3.14, and use it. Reading is always allowed.' },
      { label:'Const reassignment fails', visual:'const-fail', text:'<code>pi = 3.14159</code> — JavaScript tries to open the sealed box and replace the value. The seal SNAPS. Error: "Assignment to constant variable." The original value stays intact.' },
      { label:'let reassignment works', visual:'let-open', text:'<code>let radius = 5</code> is an open box. <code>radius = 10</code> works — the lid opens, 5 is removed, 10 is placed inside. Same label, new value. No error because the box was never sealed.' }
    ]
  },
  {
    id:'datatypes', name:'Data Types = Bag of Labeled Boxes', icon:'👜', track:'jscore',
    desc:'Each data type is a distinct box shape and color. JavaScript picks the right box automatically.',
    steps:[
      { label:'String box', visual:'dt-string', text:'<code>"hello"</code> creates a red, rounded box. Strings are text wrapped in quotes. They come in a soft, rounded container.' },
      { label:'Number box', visual:'dt-number', text:'<code>42</code> creates a blue, angular box. Numbers are square-edged, precise. No quotes needed.' },
      { label:'Boolean box', visual:'dt-boolean', text:'<code>true</code> creates a small green box. Booleans can only be true or false — like a light switch. Tiny box, huge impact.' },
      { label:'Array box', visual:'dt-array', text:'<code>[1, 2, 3]</code> creates a larger multi-compartment box. Arrays hold multiple values in numbered slots (index 0, 1, 2). One box, many compartments.' },
      { label:'Object box', visual:'dt-object', text:'<code>{name: "Alice", age: 30}</code> creates a filing cabinet. Each property is a labeled folder inside. Objects organize related data by name, not position.' }
    ]
  },
  {
    id:'equality', name:'== vs === = Double-Filter vs Single-Filter', icon:'🔍', track:'jscore',
    desc:'== lets some things through after converting them. === is strict — no conversion, exact match only.',
    steps:[
      { label:'The strict filter (===)', visual:'eq-strict', text:'<code>5 === "5"</code> — imagine a single strict gate. The gate asks "same type AND same value?" The number 5 and the string "5" are different types. The gate blocks them.' },
      { label:'Strict passes', visual:'eq-strict-pass', text:'<code>5 === 5</code> — both are numbers, both are 5. Same type, same value. The strict gate opens. Result: true.' },
      { label:'The loose filter (==)', visual:'eq-loose', text:'<code>5 == "5"</code> — the loose gate has TWO stages. First: "same type?" No. Second: "can I convert one?" It converts "5" string → 5 number. Now they match. Gate opens.' },
      { label:'Loose conversion gotcha', visual:'eq-loose-gotcha', text:'<code>0 == false</code> — the loose gate converts false to 0. They match! But 0 is not the same as false conceptually. This is why <code>===</code> is preferred — loose equality can surprise you.' }
    ]
  },
  {
    id:'functions', name:'Functions = Vending Machine', icon:'🏪', track:'jscore',
    desc:'A function is a machine. You insert ingredients (arguments), it processes them, and out comes a product (return value).',
    steps:[
      { label:'Define the machine', visual:'fn-define', text:'<code>function add(a, b) { return a + b; }</code> builds the vending machine. It has two slots (a and b) and a recipe (add them). The machine is ready but hasn\'t been used yet.' },
      { label:'Insert arguments', visual:'fn-call', text:'<code>add(3, 5)</code> — you drop 3 into slot A and 5 into slot B. The machine whirs to life.' },
      { label:'Processing', visual:'fn-process', text:'Inside the machine: a=3, b=5. The recipe runs: 3 + 5 = 8. The machine is computing.' },
      { label:'Return value', visual:'fn-return', text:'The machine dispenses 8 at the output tray. This is the <code>return</code> value. You catch it: <code>let result = add(3, 5)</code>; result is now 8.' },
      { label:'Different inputs, same machine', visual:'fn-reuse', text:'<code>add(10, 20)</code> — same machine, new inputs. Slot A=10, Slot B=20, recipe runs, 30 comes out. The function is reusable with any inputs.' }
    ]
  },
  {
    id:'closure', name:'Closure = Backpack', icon:'🎒', track:'jscore',
    desc:'An inner function carries a backpack containing the outer function\'s variables, even after the outer function has finished.',
    steps:[
      { label:'Outer function creates variables', visual:'closure-create', text:'<code>function outer() { let secret = 42; }</code> creates a local variable <code>secret</code>. Like a room with a locked drawer containing the number 42.' },
      { label:'Inner function defined inside', visual:'closure-inner', text:'<code>function outer() { let secret = 42; function inner() { return secret; } }</code> — the inner function is defined INSIDE the outer. It can see <code>secret</code> because it\'s in the same room.' },
      { label:'Return the inner function', visual:'closure-return', text:'<code>return inner;</code> — the outer function finishes and returns... but wait. The inner function doesn\'t leave empty-handed. It packs <code>secret</code> (42) into its backpack before leaving.' },
      { label:'Call the returned function', visual:'closure-call', text:'<code>let fn = outer(); fn(); // 42</code> — you call <code>fn()</code>, which is the inner function. It opens its backpack and finds <code>secret = 42</code>. Even though <code>outer()</code> finished long ago, the backpack preserved the variable.' },
      { label:'Each call creates a new backpack', visual:'closure-new', text:'<code>outer()() // 42</code> — each call to <code>outer()</code> creates a NEW <code>secret</code> and a NEW inner function with its OWN backpack. Multiple backpacks, each holding its own copy.' }
    ]
  },
  {
    id:'this-binding', name:'this = Walkie-Talkie', icon:'📻', track:'jscore',
    desc:'`this` is a walkie-talkie. Its frequency channel depends on HOW the function is called, not where it\'s defined.',
    steps:[
      { label:'Method call — object channel', visual:'this-method', text:'<code>obj.say()</code> — the function is called as a method of obj. The walkie-talkie is tuned to obj\'s channel. <code>this</code> = obj.' },
      { label:'Function call — global channel', visual:'this-global', text:'<code>say()</code> — bare function call, no object. The walkie-talkie defaults to the global channel (window in browser, undefined in strict mode). <code>this</code> = window/undefined.' },
      { label:'Arrow functions — inherits channel', visual:'this-arrow', text:'Arrow functions DON\'T have their own walkie-talkie. They listen to the channel of whatever function encloses them. <code>this</code> = outer function\'s this.' },
      { label:'Call/apply — manually tune', visual:'this-call', text:'<code>say.call(obj)</code> — you manually TUNE the walkie-talkie to obj\'s channel. Even if <code>say</code> is a standalone function, <code>this</code> becomes obj for this one call.' },
      { label:'Bind — permanently lock channel', visual:'this-bind', text:'<code>let bound = say.bind(obj)</code> — creates a NEW function where the walkie-talkie is PERMANENTLY locked to obj\'s channel. No matter how you call <code>bound()</code>, <code>this</code> = obj.' }
    ]
  },
  {
    id:'event-loop', name:'Event Loop = Conveyor Belt', icon:'⚙️', track:'jscore',
    desc:'JavaScript runs one task at a time on the Call Stack. Other tasks wait on a conveyor belt (Task Queue). The Event Loop moves tasks from belt to stack when the stack is empty.',
    steps:[
      { label:'Call Stack running sync code', visual:'el-stack', text:'<code>console.log("A")</code> is placed on the call stack. The stack executes it immediately. Output: A. The stack is now empty.' },
      { label:'setTimeout arrives', visual:'el-set-timeout', text:'<code>setTimeout(() => console.log("B"), 0)</code> — the timer immediately fires (0ms), but its callback goes to the TASK QUEUE (the conveyor belt). NOT to the call stack.' },
      { label:'Promise goes to microtask queue', visual:'el-microtask', text:'<code>Promise.resolve().then(() => console.log("C"))</code> — the .then callback goes to the MICROTASK QUEUE (express lane conveyor belt). This has priority over regular tasks.' },
      { label:'More sync code runs', visual:'el-sync', text:'<code>console.log("D")</code> goes on the call stack and runs. Output: D. Stack is empty again.' },
      { label:'Drain microtasks first', visual:'el-drain-micro', text:'The event loop checks: any microtasks? Yes — the Promise callback. It moves from the express belt to the stack. Output: C.' },
      { label:'Then drain task queue', visual:'el-drain-macro', text:'Now the event loop checks: any regular tasks? Yes — the setTimeout callback. It moves from the main belt to the stack. Output: B. Final output: A, D, C, B.' }
    ]
  },
  {
    id:'promises', name:'Promises = Restaurant Order Ticket', icon:'🍽️', track:'jscore',
    desc:'A Promise is a restaurant order ticket. You place an order, get a ticket (pending), and eventually receive food (fulfilled) or a burnt dish (rejected).',
    steps:[
      { label:'Place order (create Promise)', visual:'promise-create', text:'<code>fetch("/api/data")</code> is like placing an order at a restaurant. The waiter takes your order and gives you a ticket. The ticket says "pending" — the food isn\'t ready yet, but you have a guarantee.' },
      { label:'Pending state', visual:'promise-pending', text:'The ticket reads "pending". The kitchen is working. You go about your life — you don\'t stand at the counter waiting. With Promises, your code keeps running too.' },
      { label:'Fulfilled (food ready)', visual:'promise-fulfilled', text:'The kitchen finishes your order. The waiter calls your ticket number. Your <code>.then()</code> handler fires with the response data. Promise state: fulfilled.' },
      { label:'Rejected (order failed)', visual:'promise-rejected', text:'The kitchen burns your food. The waiter calls your ticket number with bad news. Your <code>.catch()</code> handler fires with an error. Promise state: rejected.' },
      { label:'Chaining tickets', visual:'promise-chain', text:'<code>fetch(url).then(res => res.json()).then(data => render(data))</code> — each .then() is a new ticket. The first fulfillment starts the next order. A chain of restaurant counters.' }
    ]
  },
  {
    id:'http', name:'HTTP/REST = Mail Room', icon:'📬', track:'node',
    desc:'An HTTP request is an envelope. The method is the type of letter, the URL is the address, headers are delivery instructions, and the body is the contents.',
    steps:[
      { label:'Prepare the envelope', visual:'http-envelope', text:'You write an HTTP request. Method = GET (I want to read something). URL = /api/users (address). Headers = "Accept: application/json" (delivery instruction: I want JSON back).' },
      { label:'Send it', visual:'http-send', text:'The browser (mail carrier) delivers your envelope to the server at the address /api/users. The request travels over the network.' },
      { label:'Server processes', visual:'http-server', text:'The server receives the envelope. It reads the method (GET), looks up /api/users, and prepares a response. "Here is the list of users in JSON format."' },
      { label:'Response comes back', visual:'http-response', text:'The server sends back an envelope. Status code: 200 (OK). Body: the JSON data. Headers: Content-Type, date, etc. The browser receives it.' },
      { label:'Different HTTP methods', visual:'http-methods', text:'GET = "I want to read". POST = "I want to CREATE something new" (includes a body/form). PUT = "I want to REPLACE something". DELETE = "I want to remove something". Each is a different type of letter.' }
    ]
  },
  {
    id:'css-cascade', name:'CSS Cascade = Waterfall', icon:'🌊', track:'css',
    desc:'CSS rules flow down a waterfall. Rules from higher sources (more specific selectors) land LOWER on the waterfall and win over rules above them.',
    steps:[
      { label:'Stylesheet source (origin)', visual:'cascade-origin', text:'The waterfall has three tiers. TOP: User-Agent styles (browser defaults). MIDDLE: Author styles (your CSS). BOTTOM: User styles (browser settings, custom CSS). Author styles win over browser defaults.' },
      { label:'Specificity tier', visual:'cascade-specificity', text:'Within author styles, the waterfall has more levels. Element selectors (p, div) are the HIGHEST level (weakest). Classes (.btn) are LOWER. IDs (#nav) are even LOWER. Inline styles are at the BOTTOM (strongest).' },
      { label:'Source order tiebreak', visual:'cascade-order', text:'If two rules have the same specificity, the one declared LATER in the stylesheet wins. Like two streams merging — the one on the right (later) flows on top.' },
      { label:'!important — emergency dam', visual:'cascade-important', text:'<code>!important</code> is an emergency dam that reverses the flow. It pushes a rule ABOVE everything else, even inline styles. Use it only as a last resort — it breaks the natural waterfall.' },
      { label:'@layer — organized tiers', visual:'cascade-layer', text:'<code>@layer</code> lets you organize the waterfall into named tiers: <code>@layer base, components, utilities;</code>. Rules in later layers override earlier ones, regardless of specificity.' }
    ]
  },
  {
    id:'css-grid', name:'CSS Grid = City Blocks', icon:'🏙️', track:'css',
    desc:'CSS Grid divides your page into city blocks. You draw the streets (grid lines), which form blocks (grid cells), and you place buildings (elements) on specific blocks.',
    steps:[
      { label:'Draw the streets', visual:'grid-lines', text:'<code>display: grid; grid-template-columns: 1fr 1fr 1fr; grid-template-rows: 100px 200px;</code> — you draw 3 vertical streets and 2 horizontal streets. This creates a 3×2 grid of blocks, like a city intersection.' },
      { label:'Blocks form', visual:'grid-cells', text:'The intersections form 6 blocks (cells). Each block is a space where you can place content. In CSS Grid, these are called grid cells. They form naturally from the grid lines.' },
      { label:'Place items', visual:'grid-place', text:'<code>grid-column: 1 / 3; grid-row: 1 / 2;</code> — you tell item A to start at vertical street 1 and end at vertical street 3 (spanning 2 columns), and horizontal street 1 to 2 (1 row). Item A occupies 2 blocks.' },
      { label:'Grid tracks (rows and columns)', visual:'grid-tracks', text:'Each row and column between lines is a TRACK. <code>1fr</code> = one fraction of available space. Three columns with 1fr each means each gets 1/3 of the width. Auto-sizing: <code>auto</code> sizes to content, <code>minmax(100px, 1fr)</code> sets min-max bounds.' },
      { label:'Responsive grid', visual:'grid-responsive', text:'<code>grid-template-columns: repeat(auto-fit, minmax(250px, 1fr))</code> — the grid automatically creates as many 250px+ columns as fit the screen. 4 columns on a 1200px screen, 2 on 600px, 1 on 300px. No media queries needed.' }
    ]
  }
];

let currentMetaphorIndex = -1;
let currentStepIndex = 0;

export function openMetaphor(id) {
  const idx = METAPHORS.findIndex(m => m.id === id);
  if (idx === -1) return;
  currentMetaphorIndex = idx;
  currentStepIndex = 0;
  renderMetaphorModal();
}

export function openMetaphorList() {
  renderMetaphorListModal();
}

function renderMetaphorListModal() {
  if (document.querySelector('.metaphor-overlay')) return;
  const overlay = document.createElement('div');
  overlay.className = 'metaphor-overlay';
  overlay.innerHTML =
    '<div class="metaphor-modal">' +
      '<div class="metaphor-header">' +
        '<span class="metaphor-title">🧠 AnimLab — Concept Visualizer</span>' +
        '<button class="metaphor-close" id="metaphorClose">✕</button>' +
      '</div>' +
      '<div class="metaphor-body">' +
        '<p class="metaphor-intro">Each major concept has a step-through visual metaphor. Click any to explore — each step explains a state change in plain English.</p>' +
        '<div class="metaphor-grid" id="metaphorGrid">' +
          METAPHORS.map(m => '' +
            '<div class="metaphor-card" data-id="' + esc(m.id) + '">' +
              '<div class="metaphor-card-icon">' + m.icon + '</div>' +
              '<div class="metaphor-card-name">' + esc(m.name) + '</div>' +
              '<div class="metaphor-card-desc">' + esc(m.desc) + '</div>' +
              '<div class="metaphor-card-steps">' + m.steps.length + ' steps</div>' +
            '</div>'
          ).join('') +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(overlay);
  trapFocus(overlay);
  document.getElementById('metaphorClose').onclick = () => { releaseFocus(); overlay.remove(); };
  overlay.onclick = e => { if (e.target === overlay) { releaseFocus(); overlay.remove(); } };
  document.querySelectorAll('.metaphor-card').forEach(el => {
    el.onclick = () => { releaseFocus(); overlay.remove(); openMetaphor(el.dataset.id); };
  });
}

function renderVisual(visualId, stepIndex) {
  const visuals = {
    // Variables
    'box-create': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="100" y="30" width="120" height="80" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="160" y="50" text-anchor="middle" fill="#38bdf8" font-size="11" font-family="monospace">label: count</text><text x="160" y="90" text-anchor="middle" fill="#64748b" font-size="10" font-family="monospace">(empty box)</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Step 1: Box created. Ready for value.</text></svg>`,
    'box-store': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="100" y="30" width="120" height="80" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="160" y="50" text-anchor="middle" fill="#38bdf8" font-size="11" font-family="monospace">label: count</text><circle cx="160" cy="80" r="18" fill="#4ade80"/><text x="160" y="85" text-anchor="middle" fill="#000" font-size="14" font-family="monospace" font-weight="bold">5</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Step 2: Value 5 placed inside the box.</text></svg>`,
    'box-read': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="100" y="30" width="120" height="80" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="160" y="50" text-anchor="middle" fill="#38bdf8" font-size="11" font-family="monospace">label: count</text><circle cx="160" cy="80" r="18" fill="#4ade80"/><text x="160" y="85" text-anchor="middle" fill="#000" font-size="14" font-family="monospace" font-weight="bold">5</text><path d="M230 70 L270 70 L270 50 L300 65 L270 80 L270 60 L230 60" fill="#fbbf24"/><text x="265" y="45" text-anchor="middle" fill="#94a3b8" font-size="9" font-family="monospace">reading</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Step 3: Reading the value. Box stays unchanged.</text></svg>`,
    'box-replace': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="100" y="30" width="120" height="80" rx="4" fill="#1e293b" stroke="#f97316" stroke-width="2" stroke-dasharray="4"/><text x="160" y="50" text-anchor="middle" fill="#38bdf8" font-size="11" font-family="monospace">label: count</text><text x="120" y="85" text-anchor="middle" fill="#64748b" font-size="18" font-family="monospace" text-decoration="line-through">5</text><circle cx="180" cy="80" r="18" fill="#4ade80"/><text x="180" y="85" text-anchor="middle" fill="#000" font-size="14" font-family="monospace" font-weight="bold">10</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Step 4: Value replaced. 5 out, 10 in.</text></svg>`,
    'box-use': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="20" y="20" width="100" height="70" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="70" y="38" text-anchor="middle" fill="#38bdf8" font-size="10" font-family="monospace">label: count</text><circle cx="70" cy="60" r="15" fill="#4ade80"/><text x="70" y="65" text-anchor="middle" fill="#000" font-size="12" font-weight="bold">10</text><rect x="190" y="20" width="110" height="70" rx="4" fill="#1e293b" stroke="#a78bfa" stroke-width="2"/><text x="245" y="38" text-anchor="middle" fill="#a78bfa" font-size="10" font-family="monospace">label: result</text><circle cx="245" cy="60" r="15" fill="#fbbf24"/><text x="245" y="65" text-anchor="middle" fill="#000" font-size="12" font-weight="bold">20</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Step 5: Two boxes: count × 2 → result.</text></svg>`,

    // const vs let
    'const-seal': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="100" y="30" width="120" height="80" rx="4" fill="#1e293b" stroke="#f97316" stroke-width="3"/><text x="160" y="50" text-anchor="middle" fill="#f97316" font-size="11" font-family="monospace">label: pi (SEALED)</text><circle cx="160" cy="78" r="18" fill="#4ade80"/><text x="160" y="83" text-anchor="middle" fill="#000" font-size="14" font-weight="bold">3.14</text><rect x="135" y="96" width="50" height="8" rx="2" fill="#f97316"/><text x="135" y="108" fill="#f97316" font-size="8" font-family="monospace">SEAL</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">const creates a SEALED box. Contents locked.</text></svg>`,
    'const-read': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="100" y="30" width="120" height="80" rx="4" fill="#1e293b" stroke="#f97316" stroke-width="3"/><text x="160" y="50" text-anchor="middle" fill="#f97316" font-size="11" font-family="monospace">label: pi (SEALED)</text><circle cx="160" cy="78" r="18" fill="#4ade80"/><text x="160" y="83" text-anchor="middle" fill="#000" font-size="14" font-weight="bold">3.14</text><rect x="135" y="96" width="50" height="8" rx="2" fill="#f97316"/><path d="M230 60 L270 60 L270 40 L300 55 L270 70 L270 50 L230 50" fill="#fbbf24"/><text x="265" y="35" text-anchor="middle" fill="#94a3b8" font-size="9" font-family="monospace">read ok</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Reading is OK — sealed box is readable.</text></svg>`,
    'const-fail': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="100" y="30" width="120" height="80" rx="4" fill="#1e293b" stroke="#ef4444" stroke-width="3"/><text x="160" y="50" text-anchor="middle" fill="#f97316" font-size="11" font-family="monospace">label: pi (SEALED)</text><circle cx="160" cy="78" r="18" fill="#4ade80"/><text x="160" y="83" text-anchor="middle" fill="#000" font-size="14" font-weight="bold">3.14</text><rect x="135" y="96" width="50" height="8" rx="2" fill="#ef4444"/><text x="160" y="115" text-anchor="middle" fill="#ef4444" font-size="9" font-family="monospace">SEAL BROKEN!</text><path d="M220 55 L250 35 M220 35 L250 55" stroke="#ef4444" stroke-width="3"/><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Error: Assignment to constant variable.</text></svg>`,
    'let-open': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="100" y="30" width="120" height="80" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="160" y="50" text-anchor="middle" fill="#38bdf8" font-size="11" font-family="monospace">label: radius</text><circle cx="140" cy="78" r="16" fill="#64748b"/><text x="140" y="83" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">5</text><text x="160" y="98" fill="#64748b" font-size="9" font-family="monospace">(open lid)</text><circle cx="200" cy="78" r="16" fill="#4ade80"/><text x="200" y="83" text-anchor="middle" fill="#000" font-size="12" font-weight="bold">10</text><path d="M165 60 L185 60" stroke="#4ade80" stroke-width="2" marker-end="url(#arrow)"/><defs><marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10" fill="#4ade80"/></marker></defs><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">let allows swapping. Old value out, new in.</text></svg>`,

    // Data Types
    'dt-string': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="100" y="40" width="120" height="60" rx="15" fill="#ef4444" opacity="0.2" stroke="#ef4444" stroke-width="2"/><text x="160" y="75" text-anchor="middle" fill="#ef4444" font-size="13" font-family="monospace">"hello"</text><text x="160" y="115" text-anchor="middle" fill="#ef4444" font-size="9" font-family="monospace">STRING — red rounded box</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Strings hold text. Rounded shape, red color.</text></svg>`,
    'dt-number': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="105" y="40" width="110" height="60" rx="3" fill="#3b82f6" opacity="0.2" stroke="#3b82f6" stroke-width="2"/><text x="160" y="75" text-anchor="middle" fill="#3b82f6" font-size="16" font-family="monospace" font-weight="bold">42</text><text x="160" y="115" text-anchor="middle" fill="#3b82f6" font-size="9" font-family="monospace">NUMBER — blue angular box</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Numbers are square-edged, precise.</text></svg>`,
    'dt-boolean': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="120" y="50" width="60" height="40" rx="3" fill="#4ade80" opacity="0.2" stroke="#4ade80" stroke-width="2"/><text x="150" y="75" text-anchor="middle" fill="#4ade80" font-size="13" font-family="monospace" font-weight="bold">true</text><text x="160" y="115" text-anchor="middle" fill="#4ade80" font-size="9" font-family="monospace">BOOLEAN — green mini box</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Boolean: only true or false. Tiny but powerful.</text></svg>`,
    'dt-array': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="80" y="30" width="160" height="70" rx="4" fill="#a78bfa" opacity="0.2" stroke="#a78bfa" stroke-width="2"/><text x="120" y="50" text-anchor="middle" fill="#a78bfa" font-size="9" font-family="monospace">[0]</text><text x="160" y="50" text-anchor="middle" fill="#a78bfa" font-size="9" font-family="monospace">[1]</text><text x="200" y="50" text-anchor="middle" fill="#a78bfa" font-size="9" font-family="monospace">[2]</text><rect x="95" y="55" width="50" height="30" rx="3" fill="#a78bfa" opacity="0.3"/><rect x="135" y="55" width="50" height="30" rx="3" fill="#a78bfa" opacity="0.3"/><rect x="175" y="55" width="50" height="30" rx="3" fill="#a78bfa" opacity="0.3"/><text x="120" y="74" text-anchor="middle" fill="#fff" font-size="9">1</text><text x="160" y="74" text-anchor="middle" fill="#fff" font-size="9">2</text><text x="200" y="74" text-anchor="middle" fill="#fff" font-size="9">3</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Array: multi-compartment box with numbered slots.</text></svg>`,
    'dt-object': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="80" y="20" width="160" height="90" rx="4" fill="#fbbf24" opacity="0.15" stroke="#fbbf24" stroke-width="2"/><text x="160" y="38" text-anchor="middle" fill="#fbbf24" font-size="9" font-family="monospace">FILING CABINET</text><rect x="92" y="45" width="136" height="18" rx="2" fill="#fbbf24" opacity="0.2"/><text x="100" y="58" fill="#fbbf24" font-size="8" font-family="monospace">name: "Alice"</text><rect x="92" y="67" width="136" height="18" rx="2" fill="#fbbf24" opacity="0.2"/><text x="100" y="80" fill="#fbbf24" font-size="8" font-family="monospace">age: 30</text><rect x="92" y="89" width="136" height="18" rx="2" fill="#fbbf24" opacity="0.2"/><text x="100" y="102" fill="#fbbf24" font-size="8" font-family="monospace">role: "Engineer"</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Object: filing cabinet with labeled folders.</text></svg>`,

    // Equality
    'eq-strict': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><text x="80" y="50" text-anchor="middle" fill="#3b82f6" font-size="16" font-weight="bold">5</text><text x="240" y="50" text-anchor="middle" fill="#ef4444" font-size="16" font-weight="bold">"5"</text><rect x="120" y="65" width="80" height="40" rx="5" fill="#1e293b" stroke="#ef4444" stroke-width="2"/><text x="160" y="80" text-anchor="middle" fill="#ef4444" font-size="8" font-family="monospace">STRICT GATE</text><text x="160" y="95" text-anchor="middle" fill="#ef4444" font-size="7" font-family="monospace">Same type?</text><path d="M145 65 L145 55 L175 55 L175 65" fill="none" stroke="#ef4444" stroke-width="2"/><text x="160" y="52" text-anchor="middle" fill="#ef4444" font-size="8">X</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">=== checks type first. Number ≠ String. Blocked.</text></svg>`,
    'eq-strict-pass': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><text x="80" y="50" text-anchor="middle" fill="#3b82f6" font-size="16" font-weight="bold">5</text><text x="240" y="50" text-anchor="middle" fill="#3b82f6" font-size="16" font-weight="bold">5</text><rect x="120" y="65" width="80" height="40" rx="5" fill="#1e293b" stroke="#4ade80" stroke-width="2"/><text x="160" y="80" text-anchor="middle" fill="#4ade80" font-size="8" font-family="monospace">STRICT GATE</text><text x="160" y="95" text-anchor="middle" fill="#4ade80" font-size="7" font-family="monospace">Both number 5 ✓</text><path d="M145 65 L145 55 L175 55 L175 65" fill="#4ade80"/><text x="160" y="52" text-anchor="middle" fill="#000" font-size="9">✓</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">=== same type AND same value. Passes.</text></svg>`,
    'eq-loose': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><text x="80" y="50" text-anchor="middle" fill="#3b82f6" font-size="16" font-weight="bold">5</text><text x="240" y="50" text-anchor="middle" fill="#ef4444" font-size="16" font-weight="bold">"5"</text><rect x="105" y="65" width="110" height="55" rx="5" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/><text x="160" y="78" text-anchor="middle" fill="#fbbf24" font-size="8" font-family="monospace">LOOSE GATE (==")</text><text x="160" y="90" text-anchor="middle" fill="#fbbf24" font-size="7" font-family="monospace">Stage 1: Different types?</text><text x="160" y="102" text-anchor="middle" fill="#4ade80" font-size="7" font-family="monospace">Stage 2: Convert "5" → 5. Match!</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">== converts "5" to 5. Then they match. True.</text></svg>`,
    'eq-loose-gotcha': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><text x="80" y="50" text-anchor="middle" fill="#3b82f6" font-size="16" font-weight="bold">0</text><text x="240" y="50" text-anchor="middle" fill="#4ade80" font-size="16" font-weight="bold">false</text><rect x="105" y="65" width="110" height="55" rx="5" fill="#1e293b" stroke="#ef4444" stroke-width="2"/><text x="160" y="78" text-anchor="middle" fill="#fbbf24" font-size="8" font-family="monospace">LOOSE GATE (==")</text><text x="160" y="90" text-anchor="middle" fill="#ef4444" font-size="7" font-family="monospace">0 converts to false. MATCHES!</text><text x="160" y="102" text-anchor="middle" fill="#ef4444" font-size="7" font-family="monospace">But 0 is NOT the same as false!</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">0 == false → true. Gotcha! Always use ===.</text></svg>`,

    // Functions
    'fn-define': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="60" y="25" width="200" height="100" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="160" y="45" text-anchor="middle" fill="#38bdf8" font-size="11" font-family="monospace" font-weight="bold">VENDING MACHINE</text><text x="160" y="62" text-anchor="middle" fill="#94a3b8" font-size="9" font-family="monospace">function add(a, b) { return a + b; }</text><rect x="80" y="72" width="50" height="30" rx="3" fill="#3b82f6" opacity="0.3"/><text x="105" y="90" text-anchor="middle" fill="#3b82f6" font-size="9" font-family="monospace">Slot A</text><rect x="190" y="72" width="50" height="30" rx="3" fill="#3b82f6" opacity="0.3"/><text x="215" y="90" text-anchor="middle" fill="#3b82f6" font-size="9" font-family="monospace">Slot B</text><rect x="130" y="110" width="60" height="10" rx="2" fill="#4ade80"/><text x="160" y="118" text-anchor="middle" fill="#000" font-size="7" font-family="monospace">OUTPUT</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Machine defined. Two slots, one recipe, one output.</text></svg>`,
    'fn-call': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="60" y="25" width="200" height="100" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="160" y="45" text-anchor="middle" fill="#38bdf8" font-size="11" font-family="monospace" font-weight="bold">VENDING MACHINE</text><rect x="80" y="72" width="50" height="30" rx="3" fill="#3b82f6" opacity="0.3" stroke="#4ade80" stroke-width="2"/><text x="105" y="90" text-anchor="middle" fill="#4ade80" font-size="9" font-family="monospace">3</text><rect x="190" y="72" width="50" height="30" rx="3" fill="#3b82f6" opacity="0.3" stroke="#4ade80" stroke-width="2"/><text x="215" y="90" text-anchor="middle" fill="#4ade80" font-size="9" font-family="monospace">5</text><text x="160" y="62" text-anchor="middle" fill="#fbbf24" font-size="9" font-family="monospace">add(3, 5) — dropping in arguments</text><rect x="130" y="110" width="60" height="10" rx="2" fill="#64748b"/><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">3 dropped in Slot A. 5 dropped in Slot B.</text></svg>`,
    'fn-process': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="60" y="25" width="200" height="100" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="160" y="45" text-anchor="middle" fill="#38bdf8" font-size="11" font-family="monospace" font-weight="bold">VENDING MACHINE</text><text x="160" y="68" text-anchor="middle" fill="#fbbf24" font-size="10" font-family="monospace">3 + 5 = 8 (processing...)</text><circle cx="160" cy="96" r="18" fill="#fbbf24" opacity="0.3" stroke="#fbbf24" stroke-width="2"/><text x="160" y="101" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="bold">?</text><rect x="130" y="110" width="60" height="10" rx="2" fill="#64748b"/><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Machine computing: a + b = 3 + 5 = 8.</text></svg>`,
    'fn-return': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="60" y="25" width="200" height="100" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="160" y="45" text-anchor="middle" fill="#38bdf8" font-size="11" font-family="monospace" font-weight="bold">VENDING MACHINE</text><rect x="130" y="110" width="60" height="10" rx="2" fill="#4ade80"/><text x="160" y="118" text-anchor="middle" fill="#000" font-size="7" font-family="monospace">8 dispensed!</text><path d="M160 105 L160 95" stroke="#4ade80" stroke-width="2"/><circle cx="160" cy="90" r="16" fill="#4ade80"/><text x="160" y="95" text-anchor="middle" fill="#000" font-size="14" font-weight="bold">8</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Result 8 dispensed at output tray. Return value!</text></svg>`,
    'fn-reuse': `<svg viewBox="0 0 320 180" style="width:100%;height:100%"><rect x="60" y="25" width="200" height="100" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="160" y="45" text-anchor="middle" fill="#38bdf8" font-size="11" font-family="monospace" font-weight="bold">VENDING MACHINE</text><text x="160" y="60" text-anchor="middle" fill="#fbbf24" font-size="9" font-family="monospace">add(10, 20) — new inputs</text><rect x="80" y="72" width="50" height="30" rx="3" fill="#3b82f6" opacity="0.3" stroke="#4ade80" stroke-width="2"/><text x="105" y="90" text-anchor="middle" fill="#4ade80" font-size="9" font-family="monospace">10</text><rect x="190" y="72" width="50" height="30" rx="3" fill="#3b82f6" opacity="0.3" stroke="#4ade80" stroke-width="2"/><text x="215" y="90" text-anchor="middle" fill="#4ade80" font-size="9" font-family="monospace">20</text><circle cx="160" cy="100" r="14" fill="#4ade80"/><text x="160" y="105" text-anchor="middle" fill="#000" font-size="12" font-weight="bold">30</text><text x="160" y="170" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">Same machine. 10 + 20 = 30. Reusable with any inputs.</text></svg>`
  };

  const svg = visuals[visualId];
  if (!svg) {
    return `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#64748b;font-size:12px;font-family:monospace">Visual: ${visualId}</div>`;
  }
  return svg;
}

function renderMetaphorModal() {
  const m = METAPHORS[currentMetaphorIndex];
  if (!m) return;

  const existing = document.querySelector('.metaphor-overlay');
  if (existing) existing.remove();

  const step = m.steps[currentStepIndex];
  const total = m.steps.length;

  const overlay = document.createElement('div');
  overlay.className = 'metaphor-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;z-index:10000;';

  const modal = document.createElement('div');
  modal.style.cssText = 'background:#0f172a;border:1px solid #334155;border-radius:12px;width:640px;max-width:92vw;max-height:90vh;display:flex;flex-direction:column;';

  // Header
  const header = document.createElement('div');
  header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid #334155;';
  header.innerHTML = '<span style="font-size:15px;font-weight:700;color:#f1f5f9;">' + m.icon + ' ' + esc(m.name) + '</span>' +
    '<button id="metaphorCloseBtn" style="background:none;border:none;color:#94a3b8;font-size:18px;cursor:pointer;padding:4px;">✕</button>';

  // Visual area
  const visualArea = document.createElement('div');
  visualArea.style.cssText = 'padding:18px;min-height:200px;display:flex;align-items:center;justify-content:center;background:#0a0c10;';
  const visualContainer = document.createElement('div');
  visualContainer.style.cssText = 'width:100%;max-width:500px;height:190px;';
  visualContainer.innerHTML = renderVisual(step.visual, currentStepIndex);
  visualArea.appendChild(visualContainer);

  // Narration area
  const narration = document.createElement('div');
  narration.style.cssText = 'padding:14px 18px;background:#1e293b;border-top:1px solid #334155;border-bottom:1px solid #334155;min-height:70px;';
  
  const stepLabel = document.createElement('div');
  stepLabel.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;';
  stepLabel.innerHTML = '<span style="color:#38bdf8;font-size:11px;font-family:monospace;font-weight:600;">' + esc(step.label) + '</span>' +
    '<span style="color:#64748b;font-size:10px;font-family:monospace;">Step ' + (currentStepIndex + 1) + ' of ' + total + '</span>';

  const stepText = document.createElement('div');
  stepText.style.cssText = 'color:#cbd5e1;font-size:13px;line-height:1.6;';
  stepText.innerHTML = step.text;

  narration.appendChild(stepLabel);
  narration.appendChild(stepText);

  // Footer with navigation
  const footer = document.createElement('div');
  footer.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:12px 18px;';

  const dots = document.createElement('div');
  dots.style.cssText = 'display:flex;gap:6px;';
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('div');
    dot.style.cssText = 'width:8px;height:8px;border-radius:50%;background:' + (i === currentStepIndex ? '#38bdf8' : '#334155') + ';cursor:pointer;';
    const fn = (function(idx) {
      return function() { currentStepIndex = idx; renderMetaphorModal(); };
    })(i);
    dot.onclick = fn;
    dots.appendChild(dot);
  }
  footer.appendChild(dots);

  const navBtns = document.createElement('div');
  navBtns.style.cssText = 'display:flex;gap:8px;';

  const prevBtn = document.createElement('button');
  prevBtn.textContent = '◀ Previous';
  prevBtn.style.cssText = 'padding:6px 14px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#94a3b8;cursor:pointer;font-size:12px;' + (currentStepIndex === 0 ? 'opacity:0.4;cursor:default;' : '');
  prevBtn.disabled = currentStepIndex === 0;
  prevBtn.onclick = function() { if (currentStepIndex > 0) { currentStepIndex--; renderMetaphorModal(); } };

  const nextBtn = document.createElement('button');
  if (currentStepIndex < total - 1) {
    nextBtn.textContent = 'Next ▶';
    nextBtn.onclick = function() { currentStepIndex++; renderMetaphorModal(); };
  } else {
    nextBtn.textContent = '✓ Complete';
    nextBtn.onclick = function() { releaseFocus(); overlay.remove(); openMetaphorList(); };
    nextBtn.style.cssText = 'padding:6px 14px;border-radius:6px;border:none;background:#4ade80;color:#000;cursor:pointer;font-size:12px;font-weight:600;';
  }
  if (!nextBtn.style.cssText) {
    nextBtn.style.cssText = 'padding:6px 14px;border-radius:6px;border:1px solid #38bdf8;background:#38bdf8;color:#000;cursor:pointer;font-size:12px;font-weight:600;';
  }

  navBtns.appendChild(prevBtn);
  navBtns.appendChild(nextBtn);
  footer.appendChild(navBtns);

  modal.appendChild(header);
  modal.appendChild(visualArea);
  modal.appendChild(narration);
  modal.appendChild(footer);
  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  trapFocus(overlay);

  document.getElementById('metaphorCloseBtn').onclick = () => { releaseFocus(); overlay.remove(); };
  overlay.onclick = function(e) { if (e.target === overlay) { releaseFocus(); overlay.remove(); } };
}
