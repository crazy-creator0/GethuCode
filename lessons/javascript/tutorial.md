# JavaScript Core

## Chapter 1 — Hello, JavaScript

> [!story] The page that does nothing
> Kavi's homepage looks great now. But Divya clicks the "Order now" button and... nothing happens. "It's a painting of a button," she says. HTML is **what** is on the page, CSS is **how it looks**, and JavaScript is **what it does**.

> [!analogy] The shop and the shopkeeper
> HTML is the shop. CSS is the paint. JavaScript is Kavi himself: he takes orders, counts money and changes the "Today's special" board.

**What you will learn in this chapter:**

| Kavi's kadai | JavaScript idea | Lab |
|---|---|---|
| Kavi talking to himself while working | `console.log` | 1.1 |
| Labelled jars on the shelf | `let` and `const` | 1.2 |
| Tea powder, coins, yes/no | strings, numbers, booleans | 1.3 |

### Lab 1.1 — Talking Out Loud: `console.log`

`console.log(...)` prints a message to the **console**: the black box under the preview. Programmers use it all day to see what their code is doing.

```js
console.log("Vanakkam!");
console.log(12 + 15);
console.log("Teas sold:", 40);
```

> [!tip]
> In a real browser, press **F12** (or right-click → Inspect) and open the **Console** tab. Every website has one.

### Lab 1.2 — Jars with Labels: `let` and `const`

A **variable** is a labelled jar that holds a value.

```js
const shopName = "Kavi Tea Kadai";  // const: this label never points to a new value
let teasSold = 0;                   // let: this value will change

teasSold = teasSold + 1;
teasSold += 1;                      // the short way
console.log(shopName, "sold", teasSold, "teas");
```

> [!mistake]
> Using `const` for something that changes. `const count = 0; count = 1;` throws an error. Use `const` by default, and `let` only when the value really changes. Never use the old `var`.

### Lab 1.3 — Kinds of Values

```js
const item = "Masala tea";   // string: text, in quotes
const price = 12;            // number: no quotes
const isHot = true;          // boolean: true or false

console.log(typeof item, typeof price, typeof isHot);
console.log(`${item} costs ₹${price}`);   // template literal: values inside text
```

The backticks `` ` `` make a **template literal**. Anything inside `${ }` is replaced by its value.

> [!ivlothaan]
> `console.log` to see things. `const` for labels that stay, `let` for values that change. Text in quotes, numbers without. Backticks to mix them. That's your first JavaScript.

**→ Challenge: Vanakkam, Customer**

**→ Challenge: Kavi's First Bill**

---

## Chapter 2 — Making Decisions

> [!story]
> At 10 PM a customer messages: "Are you open?" Kavi wants the website to answer by itself. The code must **decide**: if the time is right, say "Open", else say "Closed".

**What you will learn in this chapter:**

| Kavi's kadai | JavaScript idea | Lab |
|---|---|---|
| "If it's after 6, open the shutter" | `if` / `else` | 2.1 |
| Comparing amounts | `===`, `>`, `&&`, `||` | 2.2 |
| "2" + "3" = "23"?! | text vs numbers | 2.3 |

### Lab 2.1 — `if` and `else`

Change `hour` and run it again:

```js
const hour = 7;

if (hour >= 6 && hour < 22) {
  console.log("Open: come for tea!");
} else {
  console.log("Closed. See you at 6 AM.");
}
```

### Lab 2.2 — Comparisons

| Write | Means |
|---|---|
| `a === b` | equal (same value **and** same type) |
| `a !== b` | not equal |
| `a > b`, `a <= b` | bigger, smaller or equal |
| `x && y` | both are true |
| `x \|\| y` | at least one is true |
| `!x` | not x |

```js
const glasses = 3;
console.log(glasses === 3);     // true
console.log(glasses === "3");   // false: number vs string
console.log(glasses == "3");    // true, but == guesses. Avoid it.

const msg = glasses > 2 ? "Bulk order!" : "Normal order";   // a one-line if/else
console.log(msg);
```

> [!mistake]
> Using `=` instead of `===`. `if (hour = 6)` **sets** hour to 6 instead of comparing. One `=` puts a value in the jar. Three `===` compares.

### Lab 2.3 — The "23" Bug

Everything typed into an input box comes in as **text**. And `+` on text glues it together:

```js
const teas = "2";      // from an input box
const coffees = "3";

console.log(teas + coffees);                  // "23"  ✗
console.log(Number(teas) + Number(coffees));  // 5     ✓
```

> [!ivlothaan]
> `if (condition) { ... } else { ... }`. Compare with `===`, combine with `&&` and `||`. And convert input text to numbers with `Number()` before you add.

**→ Challenge: Is the Kadai Open?**

**→ Challenge: Spot the Bug: 2 + 3 = 23?**

---

## Chapter 3 — Functions: Recipes You Can Reuse

> [!story]
> Kavi calculates bills fifty times a day: price × glasses, maybe a discount. Writing the same maths again and again is slow and mistakes creep in. A **function** writes the recipe once and uses it whenever needed.

**What you will learn in this chapter:**

| Kavi's kadai | JavaScript idea | Lab |
|---|---|---|
| A recipe card | `function`, parameters, `return` | 3.1 |
| A short recipe card | arrow functions, default values | 3.2 |

### Lab 3.1 — Write the Recipe Once

```js
function bill(price, glasses) {     // price and glasses are parameters (the ingredients)
  return price * glasses;           // return hands the answer back
}

console.log(bill(12, 2));   // 24
console.log(bill(15, 3));   // 45
```

> [!analogy] A recipe card
> The function is the recipe card. Parameters are the ingredients you bring. `return` is the tea you get back. You can follow the same card for any amount.

> [!mistake]
> Forgetting `return`. The function does the maths, then throws the answer away, and you get `undefined`. If a function "gives nothing", check for `return`.

### Lab 3.2 — Arrow Functions and Defaults

Modern code often writes small functions as **arrow functions**:

```js
const bill = (price, glasses = 1) => price * glasses;   // glasses defaults to 1

console.log(bill(12));      // 12, because glasses was left out
console.log(bill(12, 4));   // 48

const shout = (text) => {   // with { } you need return
  return text.toUpperCase() + "!";
};
console.log(shout("tea ready"));
```

> [!ivlothaan]
> A function = a named recipe. Ingredients in `( )`, answer out with `return`. Arrow form: `(a, b) => a * b`. Default values: `b = 1`.

**→ Challenge: Morning Discount**

---

## Chapter 4 — Arrays and Loops

> [!story]
> At the end of the day, Kavi has a list of every sale. He wants the total, and the items that cost ₹15 or less for the "budget" board. Lists of things are **arrays**.

**What you will learn in this chapter:**

| Kavi's kadai | JavaScript idea | Lab |
|---|---|---|
| The day's sales notebook | arrays, `push`, `length` | 4.1 |
| Going through every line | `for...of` | 4.2 |
| "Only the cheap ones" / "only the names" | `filter`, `map`, `reduce` | 4.3 |

### Lab 4.1 — A List of Things

```js
const sales = [12, 15, 10];
sales.push(25);                    // add to the end
console.log(sales);                // [12, 15, 10, 25]
console.log(sales.length);         // 4
console.log(sales[0]);             // 12: counting starts at 0
console.log(sales.includes(15));   // true
```

### Lab 4.2 — Loop Through It

```js
const sales = [12, 15, 10, 25];
let total = 0;

for (const amount of sales) {
  total += amount;
  console.log("added", amount, "→ total", total);
}
```

### Lab 4.3 — `filter`, `map`, `reduce`

These three do most of the list work in real apps:

```js
const menu = [
  { name: "Masala tea", price: 12 },
  { name: "Badam milk", price: 25 },
  { name: "Medu vada", price: 10 },
];

const cheap = menu.filter(item => item.price <= 15);   // keep some
const names = cheap.map(item => item.name);            // change each one
const total = menu.reduce((sum, item) => sum + item.price, 0);  // boil down to one value

console.log(names);   // ["Masala tea", "Medu vada"]
console.log(total);   // 47
```

> [!analogy]
> - `filter` = a sieve: only what passes the test goes through.
> - `map` = a machine: every item goes in, a changed item comes out.
> - `reduce` = a piggy bank: everything goes in, one total comes out.

> [!ivlothaan]
> `[a, b, c]` is a list. `for (const x of list)` walks through it. `filter` keeps, `map` changes, `reduce` totals. That's 90% of list code.

**→ Challenge: Under ₹15**

**→ Challenge: Day's Sales**

---

## Chapter 5 — Objects: Things with Details

> [!story]
> An order is not one value. It's an item, a quantity, a price, a customer name. JavaScript keeps all of that together in an **object**.

**What you will learn in this chapter:**

| Kavi's kadai | JavaScript idea | Lab |
|---|---|---|
| An order slip | `{ key: value }` | 5.1 |
| Copying details off the slip | destructuring, spread | 5.2 |
| Sending the slip to the kitchen | JSON | 5.3 |

### Lab 5.1 — An Object

```js
const order = {
  customer: "Mani",
  item: "Masala tea",
  qty: 2,
  price: 12,
};

console.log(order.item);                 // dot to read
order.qty = 3;                           // or change
console.log(order.qty * order.price);    // 36
console.log(order.table ?? "takeaway");  // ?? gives a fallback when it's missing
```

### Lab 5.2 — Destructuring and Spread

```js
const order = { customer: "Mani", item: "Masala tea", qty: 2, price: 12 };

const { item, qty } = order;                      // pull out two values
console.log(`${qty} × ${item}`);

const bigger = { ...order, qty: 5 };              // copy, then change one thing
console.log(order.qty, bigger.qty);               // 2 5
```

### Lab 5.3 — JSON: Objects as Text

To save data or send it over the internet, objects become **JSON text**, and back:

```js
const order = { item: "Vada", qty: 2 };
const text = JSON.stringify(order);
console.log(text);                    // '{"item":"Vada","qty":2}'
const back = JSON.parse(text);
console.log(back.qty);                // 2
```

> [!ivlothaan]
> `{ key: value }` groups details. Read with `obj.key`. Pull out with `const { a, b } = obj`. Copy with `{ ...obj }`. Turn into text with `JSON.stringify`, back with `JSON.parse`.

**→ Challenge: Order Slip**

---

## Chapter 6 — The DOM: JavaScript Meets the Page

> [!story]
> Kavi wants to change "Today's special" every morning without editing the HTML file. JavaScript can reach into the page, find any element and change it. The page as JavaScript sees it is called the **DOM**.

**What you will learn in this chapter:**

| Kavi's kadai | JavaScript idea | Lab |
|---|---|---|
| Finding the right board | `querySelector` | 6.1 |
| Rewriting the board | `textContent`, `classList` | 6.2 |
| Adding a new board | `createElement`, `append` | 6.3 |

### Lab 6.1 + 6.2 — Find It, Change It

`document.querySelector` takes the **same selectors as CSS** and returns the first match:

```html
<style>.hot { color: #b3261e; }</style>
<h2 id="special">Loading...</h2>
<p class="note">Fresh every morning</p>

<script>
  const special = document.querySelector("#special");
  special.textContent = "Ginger tea";     // change the text
  special.classList.add("hot");           // add a class (CSS does the colour)

  document.querySelector(".note").style.fontStyle = "italic";
</script>
```

> [!mistake]
> Using `innerHTML` with text a user typed. `el.innerHTML = userText` lets someone sneak in their own HTML and scripts (an XSS attack). For text, always use `textContent`.

### Lab 6.3 — Build Elements from Data

Real pages are built from data. Here the menu comes from an array:

```html
<ul id="menu"></ul>
<script>
  const items = ["Masala tea", "Filter coffee", "Medu vada"];
  const menu = document.querySelector("#menu");

  for (const name of items) {
    const li = document.createElement("li");   // 1. make
    li.textContent = name;                     // 2. fill
    menu.append(li);                           // 3. put on the page
  }
</script>
```

> [!ivlothaan]
> Find with `querySelector("css selector")`. Change with `textContent` and `classList`. Make new ones with `createElement` + `append`. That's how every website changes itself.

**→ Challenge: Change Today's Special**

**→ Challenge: Build the Menu from Data**

---

## Chapter 7 — Events: When Something Happens

> [!story]
> Finally, the "Order now" button. Kavi wants: click → count goes up. Type a name → submit → the order appears in the list. Code that waits for the user is driven by **events**.

**What you will learn in this chapter:**

| Kavi's kadai | JavaScript idea | Lab |
|---|---|---|
| The shop bell | `addEventListener("click")` | 7.1 |
| Writing the order down | `input` and `submit` events | 7.2 |

### Lab 7.1 — Click

Click the button in the preview:

```html
<p>Teas sold today: <span id="count">0</span></p>
<button id="add">+1 tea</button>

<script>
  let count = 0;
  const shown = document.querySelector("#count");

  document.querySelector("#add").addEventListener("click", () => {
    count++;                        // 1. change the data
    shown.textContent = count;      // 2. show it
  });
</script>
```

> [!analogy] The shop bell
> `addEventListener` is like telling Kavi: "**when** the bell rings, go to the counter". He doesn't stand at the counter all day. He waits, and reacts when it happens.

### Lab 7.2 — Typing and Submitting

```html
<form id="order">
  <label for="name">Name</label>
  <input id="name">
  <button>Order</button>
</form>
<p id="hello"></p>
<ul id="orders"></ul>

<script>
  const input = document.querySelector("#name");

  input.addEventListener("input", () => {          // every key press
    document.querySelector("#hello").textContent = "Hi " + input.value;
  });

  document.querySelector("#order").addEventListener("submit", (event) => {
    event.preventDefault();                        // don't reload the page!
    const li = document.createElement("li");
    li.textContent = input.value;
    document.querySelector("#orders").append(li);
    input.value = "";
  });
</script>
```

> [!mistake]
> Forgetting `event.preventDefault()` in a submit handler. The form reloads the page, your new list item flashes for a moment and disappears.

> [!ivlothaan]
> `element.addEventListener("click", () => { ... })`. Change the data, then update the page. For forms: listen to `submit`, call `preventDefault()` first.

**→ Challenge: Tea Counter**

**→ Challenge: Take the Order**

---

## Chapter 8 — Waiting: Async and Fetch

> [!story]
> The menu now lives on a server, so Kavi can change it from his phone. But asking a server takes time, maybe a second, maybe it fails. JavaScript must **wait without freezing** the page.

**What you will learn in this chapter:**

| Kavi's kadai | JavaScript idea | Lab |
|---|---|---|
| "I'll bring your tea in 2 minutes" | `setTimeout`, promises | 8.1 |
| Waiting nicely | `async` / `await` | 8.2 |
| Asking the server | `fetch` + `try/catch` | 8.3 |

### Lab 8.1 — Later, Not Now

```js
console.log("1. Order taken");
setTimeout(() => console.log("3. Tea is ready!"), 1000);   // runs after 1 second
console.log("2. Next customer, please");
```

The tea comes **after** "next customer". JavaScript doesn't stand and wait; it carries on and comes back later.

A **promise** is a token: "your tea is coming". It either **resolves** (here's your tea) or **rejects** (sorry, no milk).

### Lab 8.2 — `async` / `await`

```js
function makeTea() {
  return new Promise(resolve => setTimeout(() => resolve("Masala tea"), 800));
}

async function serve() {
  console.log("Making...");
  const tea = await makeTea();     // wait here, without freezing the page
  console.log("Here you go:", tea);
}

serve();
```

### Lab 8.3 — `fetch` with Error Handling

`fetch(url)` asks a server for data and returns a promise. Real code looks like this:

```js
async function loadMenu() {
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/todos?_limit=3");
    if (!res.ok) throw new Error("Server said " + res.status);
    const items = await res.json();
    console.log("Got", items.length, "items");
  } catch (err) {
    console.log("Could not load the menu:", err.message);   // show a friendly message
  }
}

loadMenu();
```

> [!mistake]
> No `try/catch` around `await fetch(...)`. On a bad network the error is unhandled, and the page just sits there, empty, with no message.

> [!ivlothaan]
> Slow things return promises. Put `await` in front of them inside an `async` function. Wrap it in `try/catch` so a failure shows a message instead of a blank page.

**→ Challenge: Load the Menu**

---

## Chapter 9 — Errors and Saving Data

> [!story]
> Customers want their cart to still be there when they come back tomorrow. The browser can save data with `localStorage`. But saved data can be missing or broken, and the app must not crash because of it.

**What you will learn in this chapter:**

| Kavi's kadai | JavaScript idea | Lab |
|---|---|---|
| A safety net | `try` / `catch`, `throw` | 9.1 |
| A notebook that stays overnight | `localStorage` + JSON | 9.2 |

### Lab 9.1 — `try` / `catch`

```js
function parsePrice(text) {
  const n = Number(text);
  if (Number.isNaN(n) || n < 0) throw new Error(`"${text}" is not a price`);
  return n;
}

try {
  console.log(parsePrice("12"));
  console.log(parsePrice("twelve"));   // throws
  console.log("never printed");
} catch (err) {
  console.log("Problem:", err.message);
}
```

### Lab 9.2 — `localStorage`

`localStorage` keeps **text** in the browser, even after it is closed. Store objects as JSON:

```js
const cart = ["Masala tea", "Vada"];
localStorage.setItem("cart", JSON.stringify(cart));     // save

const saved = localStorage.getItem("cart");             // load (text, or null)
console.log(JSON.parse(saved));
```

> [!mistake]
> Trusting saved data. If nothing was saved, `getItem` returns `null`. If an old version saved something else, `JSON.parse` can throw. Always have a fallback, like an empty cart.

> [!ivlothaan]
> `try { risky } catch (err) { fallback }`. Save with `localStorage.setItem(key, JSON.stringify(data))`, load with `JSON.parse(localStorage.getItem(key))`, and guard it.

**→ Challenge: Spot the Bug: The Broken Cart**

---

## Chapter 10 — Project: Kavi's Order App

> [!story] Opening day, part 3
> The page has structure (HTML) and style (CSS). Now it gets a brain. Customers tap menu items, see their cart and the total, and can clear it.

**What you will learn in this chapter:**

| Kavi's kadai | JavaScript idea | Lab |
|---|---|---|
| One notebook, one truth | data first, then draw the page | 10.1 |
| Build the app | everything from Chapters 1–9 | Project |

### Lab 10.1 — Data First, Then Draw

The professional pattern: keep the data in **one array**, and write **one function** that draws the page from it. Every click changes the data and calls that function.

```html
<button id="tea">Masala tea ₹12</button>
<ul id="cart"></ul>
<p>Total: ₹<span id="total">0</span></p>

<script>
  const cart = [];                                       // 1. the data

  function render() {                                    // 2. data → page
    const list = document.querySelector("#cart");
    list.innerHTML = "";
    for (const item of cart) {
      const li = document.createElement("li");
      li.textContent = item.name;
      list.append(li);
    }
    const sum = cart.reduce((s, item) => s + item.price, 0);
    document.querySelector("#total").textContent = sum;
  }

  document.querySelector("#tea").addEventListener("click", () => {
    cart.push({ name: "Masala tea", price: 12 });        // 3. change data, redraw
    render();
  });
</script>
```

> [!tip]
> This "data → render" idea is exactly what React does for you. Learn it by hand here, and React will feel obvious. It's also how you check AI-written code: is there one source of truth, or is the data scattered across the page?

### Final Project — Kavi's Order App

Use `data-name` and `data-price` on each menu button (`btn.dataset.name`) so **one** listener works for every item. Add a **Clear** button too.

> [!ivlothaan]
> Data in an array, one `render()` function, events that change the data and call render. You just built the core of every web app. Next stop: React.

**→ Challenge: Kavi's Order App**

---

---

## Chapter 11 — The Event Loop (How JavaScript Really Works)

> [!story] Going deeper
> Kavi's app works. The chapters from here explain **how JavaScript really works** underneath: the event loop, performance tricks and patterns that senior developers and interviewers care about. Take them one at a time, after the project.

This is the most asked JavaScript interview question at senior level. If you don't understand the event loop, async code feels like magic and bugs feel random.

### JavaScript Is Single-Threaded

JavaScript can only do **one thing at a time**. There's one call stack, one thread. Yet it handles timers, network requests, and user events simultaneously. How?

```
┌─────────────────────────────────────────────────────┐
│                   JavaScript Engine                  │
│                                                     │
│  ┌──────────────┐    ┌─────────────────────────┐   │
│  │  Call Stack  │    │    Web APIs (Browser)   │   │
│  │              │    │  setTimeout / fetch /   │   │
│  │  main()      │    │  DOM events / Promises  │   │
│  │  console.log │    └──────────┬──────────────┘   │
│  └──────────────┘               │                   │
│                        ┌────────▼────────┐          │
│                        │  Microtask Queue│ ← Promises│
│                        │  (priority!)   │           │
│                        └────────┬────────┘          │
│                        ┌────────▼────────┐          │
│                        │  Macrotask Queue│ ← setTimeout│
│                        │                │           │
│                        └────────┬────────┘          │
│                                 │                   │
│              ┌──────────────────▼──────────────┐   │
│              │         Event Loop              │   │
│              │  "Is stack empty? Run next task"│   │
│              └─────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

### The Rules

1. **Synchronous code** runs immediately on the call stack
2. When the stack is empty, the **Event Loop** checks queues
3. **Microtask queue** (Promises, `queueMicrotask`) runs FIRST — completely emptied
4. **Macrotask queue** (setTimeout, setInterval, I/O events) runs ONE task per loop

### The Classic Interview Question

```js
console.log("1 — synchronous");

setTimeout(() => console.log("2 — setTimeout (macrotask)"), 0);

Promise.resolve().then(() => console.log("3 — Promise (microtask)"));

console.log("4 — synchronous");

// Output order:
// 1 — synchronous    ← runs immediately
// 4 — synchronous    ← runs immediately (same stack)
// 3 — Promise (microtask) ← microtask queue emptied first
// 2 — setTimeout (macrotask) ← macrotask runs after

// Why? Even though setTimeout has 0ms delay,
// ALL microtasks run before ANY macrotask.
```

### Real-World Impact

```js
// Why this matters in real code:

async function fetchUser() {
  console.log("A — fetchUser called");          // sync
  const data = await fetch("/api/user");         // suspends here (macrotask for network)
  console.log("B — after await");               // microtask resume
  return data;
}

console.log("X — before call");
fetchUser();
console.log("Y — after call (sync!)");

// Output:
// X — before call
// A — fetchUser called
// Y — after call (sync!)   ← because await suspends fetchUser, not the caller!
// B — after await           ← runs when network responds
```

> **Key insight:** `await` doesn't block your whole program — it only suspends the current function and lets everything else keep running. This is exactly why the event loop exists.

### Try It — Event Loop Visualizer

```js
console.log("=== Event Loop Demo ===");
console.log("Step 1: sync code starts");

setTimeout(() => console.log("Step 4: setTimeout fires (macrotask)"), 0);

Promise.resolve()
  .then(() => console.log("Step 3a: first Promise"))
  .then(() => console.log("Step 3b: chained Promise (still microtask!)"));

console.log("Step 2: sync code ends");

// Expected: 1, 2, 3a, 3b, 4
// Chained .then() creates new microtasks — they ALL run before setTimeout
```

---

## Chapter 12 — Debounce & Throttle (Performance Patterns)

These two patterns appear in nearly every production codebase. Search bars, autocomplete, scroll handlers, resize listeners, button click protection — all use one of these.

### The Problem

```js
// User types into a search box. Without debounce:
input.addEventListener("input", (e) => {
  fetch(`/api/search?q=${e.target.value}`); // fires on EVERY keystroke!
  // User types "react" = 5 API calls: "r", "re", "rea", "reac", "react"
  // On a real keyboard at 60wpm = ~300 API calls per minute
  // Result: server overload, rate limits hit, poor UX
});
```

### Debounce — Wait Until They Stop

Debounce waits until the user **stops** doing something for a set time, THEN fires.

```js
// The debounce function — understand it, you'll use it forever
function debounce(fn, delay) {
  let timer;                          // remember the pending timer
  return function(...args) {
    clearTimeout(timer);              // cancel previous call
    timer = setTimeout(() => {        // schedule new call
      fn.apply(this, args);
    }, delay);
  };
}

// Usage: search fires only 300ms AFTER the user stops typing
const searchAPI = debounce((query) => {
  console.log("Searching for:", query); // only one call!
  fetch(`/api/search?q=${query}`);
}, 300);

input.addEventListener("input", (e) => searchAPI(e.target.value));

// User types "react" quickly:
// r   → timer set (300ms)
// re  → timer RESET (300ms)
// rea → timer RESET
// reac→ timer RESET
// react → timer RESET... 300ms pass → ONE call: "react"
```

### Throttle — Fire at Most Once Per Interval

Throttle limits how often a function fires. Unlike debounce it fires regularly (not just at the end).

```js
// Throttle — fire at most once every `limit` ms
function throttle(fn, limit) {
  let inCooldown = false;
  return function(...args) {
    if (inCooldown) return;           // ignore calls during cooldown
    fn.apply(this, args);             // fire!
    inCooldown = true;
    setTimeout(() => inCooldown = false, limit); // reset after cooldown
  };
}

// Usage: scroll handler fires at most every 100ms
const handleScroll = throttle(() => {
  const scrollY = window.scrollY;
  console.log("Scroll position:", scrollY);
  // update sticky header, animate elements, etc.
}, 100);

window.addEventListener("scroll", handleScroll);
// Without throttle: fires ~60 times per second while scrolling
// With throttle(100ms): fires at most 10 times per second
```

### When to Use Which

| Pattern | Use When | Example |
|---------|----------|---------|
| **Debounce** | Fire AFTER user stops | Search input, URL slug generator, auto-save |
| **Throttle** | Fire REGULARLY, not too often | Scroll handler, resize listener, game loop |

### Try It — See the Difference

```js
// Visual comparison of debounce vs throttle
function debounce(fn, delay) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
}

function throttle(fn, limit) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= limit) { last = now; fn(...args); }
  };
}

let callCount = { raw: 0, debounced: 0, throttled: 0 };

const rawHandler      = ()        => { callCount.raw++;       };
const debouncedSearch = debounce(() => { callCount.debounced++;}, 300);
const throttledScroll = throttle(() => { callCount.throttled++;}, 100);

// Simulate 20 rapid calls over 500ms
let i = 0;
const interval = setInterval(() => {
  rawHandler(); debouncedSearch(); throttledScroll();
  i++;
  if (i === 20) {
    clearInterval(interval);
    setTimeout(() => {
      console.log("After 20 rapid calls:");
      console.log("  Raw (no pattern):  ", callCount.raw, "calls");
      console.log("  Debounce (300ms):  ", callCount.debounced, "calls (fires once at the end)");
      console.log("  Throttle (100ms):  ", callCount.throttled, "calls (fires ~5x over 500ms)");
    }, 350);
  }
}, 25);
```

---

## Chapter 13 — Web Storage (localStorage, sessionStorage, Cookies)

Every web application stores data in the browser — user preferences, auth tokens, shopping carts, cached API responses. There are three ways to do it, each with different lifetimes and purposes.

### The Three Options

```js
// 1. localStorage — persists FOREVER until explicitly cleared
localStorage.setItem("theme", "dark");
localStorage.setItem("user", JSON.stringify({ id: 42, name: "Alice" }));

const theme = localStorage.getItem("theme");             // "dark"
const user  = JSON.parse(localStorage.getItem("user")); // { id: 42, name: "Alice" }
localStorage.removeItem("theme");                        // remove one
localStorage.clear();                                    // remove all

// 2. sessionStorage — cleared when the TAB is closed
sessionStorage.setItem("draftForm", JSON.stringify({ title: "My Draft" }));
const draft = JSON.parse(sessionStorage.getItem("draftForm"));

// 3. Cookies — sent with EVERY HTTP request to your server
// Set via JS (limited control) or Set-Cookie header (preferred for auth)
document.cookie = "visited=true; max-age=86400; path=/"; // expires in 1 day
```

### When to Use Each

| Storage | Lifetime | Sent to Server? | Size | Best For |
|---------|----------|-----------------|------|---------|
| `localStorage` | Forever | ❌ No | ~5MB | Theme, language, saved preferences |
| `sessionStorage` | Tab closes | ❌ No | ~5MB | Form drafts, multi-step wizard state |
| `Cookie` (HttpOnly) | Configurable | ✅ Yes | 4KB | Auth tokens, session IDs |
| `Cookie` (JS-readable) | Configurable | ✅ Yes | 4KB | GDPR consent, A/B test flags |

### Building a Theme System with localStorage

```js
// A complete dark/light mode system using localStorage
const THEME_KEY = "app-theme";

function getTheme() {
  // Priority: saved preference → OS preference → default
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) return saved;

  // Respect OS dark mode preference
  if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  return "light";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  console.log("Theme set to:", theme);
}

function toggleTheme() {
  const current = getTheme();
  applyTheme(current === "dark" ? "light" : "dark");
}

// Apply on load
applyTheme(getTheme());

document.getElementById("demo-btn").textContent = "Toggle Theme";
document.getElementById("demo-btn").onclick = () => {
  toggleTheme();
  document.getElementById("demo-text").textContent =
    "Current theme: " + getTheme() + " (saved to localStorage!)";
};
document.getElementById("demo-title").textContent = "Theme Switcher";
document.getElementById("demo-text").textContent = "Current theme: " + getTheme();
```

### The Auth Token Pattern

```js
// How auth tokens are stored in real apps
// (Simplified — in production, use HttpOnly cookies for security)

const Auth = {
  // Store token after login
  login(token, user) {
    localStorage.setItem("auth_token", token);
    localStorage.setItem("auth_user", JSON.stringify(user));
    console.log("Logged in as:", user.name);
  },

  // Get token for API requests
  getToken() {
    return localStorage.getItem("auth_token");
  },

  // Check if logged in
  isLoggedIn() {
    return !!this.getToken();
  },

  // Clear on logout
  logout() {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    console.log("Logged out");
  },

  // Get current user
  getUser() {
    const raw = localStorage.getItem("auth_user");
    return raw ? JSON.parse(raw) : null;
  }
};

// Usage:
Auth.login("eyJhbGciOiJIUzI1NiJ9...", { id: 1, name: "Alice", role: "admin" });
console.log("Logged in?", Auth.isLoggedIn());   // true
console.log("User:", Auth.getUser().name);       // "Alice"
console.log("Token:", Auth.getToken().slice(0,20) + "..."); // token preview
Auth.logout();
console.log("Logged in?", Auth.isLoggedIn());   // false
```

> ⚠️ **Security note:** Never store sensitive tokens in localStorage if your site has any XSS vulnerability. Prefer HttpOnly cookies for auth tokens — JavaScript can't read them, so XSS attacks can't steal them.

---

## Chapter 14 — Intersection Observer (Lazy Loading & Infinite Scroll)

The Intersection Observer API tells you when an element enters or leaves the viewport. Without it, you'd have to listen to scroll events and do expensive `getBoundingClientRect()` calls on every scroll — killing performance.

### The Pattern

```js
// Create an observer
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Element just became visible in the viewport
      console.log(entry.target.id, "is now visible");
      entry.target.classList.add("visible");

      // Stop watching this element (for one-shot animations)
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.1,    // fire when 10% of element is visible
  rootMargin: "0px"  // no extra margin
});

// Watch elements
document.querySelectorAll(".animate-on-scroll").forEach(el => {
  observer.observe(el);
});
```

### Lazy Loading Images

```js
// Only load images when they're about to appear on screen
// Saves bandwidth — user might never scroll to see some images

const imageObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      img.src = img.dataset.src;        // load real image from data-src
      img.classList.add("loaded");
      imageObserver.unobserve(img);     // stop watching
    }
  });
}, { rootMargin: "200px" }); // start loading 200px before visible

// HTML: <img data-src="real-image.jpg" src="tiny-placeholder.jpg">
document.querySelectorAll("img[data-src]").forEach(img => {
  imageObserver.observe(img);
});
```

### Infinite Scroll

```js
// Load more content when the user reaches a "sentinel" element at the bottom
const sentinel = document.getElementById("load-more-trigger");
let page = 1;

const infiniteScrollObserver = new IntersectionObserver(async (entries) => {
  if (entries[0].isIntersecting) {
    page++;
    console.log("Loading page", page, "...");
    // In real code: fetch more items and append to list
    const newItems = await fetchPage(page);
    appendItemsToList(newItems);
    if (newItems.length < 20) {
      infiniteScrollObserver.unobserve(sentinel); // no more pages
      sentinel.textContent = "All caught up!";
    }
  }
});

infiniteScrollObserver.observe(sentinel);
```

### Try It — Scroll Reveal

```js
// Animate elements as they scroll into view
const box = document.getElementById("demo-box");
box.innerHTML = `
  <div style="font-family:system-ui;padding:12px;background:#141922;border-radius:8px">
    <p style="color:#8a93a3;margin:0 0 8px;font-size:13px">Intersection Observer detects visibility changes without scroll events</p>
    <div id="observe-target" style="padding:12px;background:#1e2530;border-radius:6px;border:1px solid #2a3342;transition:all 0.4s">
      <span style="color:#5fa8ff">👁</span> <span id="obs-status" style="color:#e7eaf0">Watching this element...</span>
    </div>
    <p style="color:#8a93a3;font-size:12px;margin:8px 0 0">Visible: <span id="obs-count" style="color:#35d999">0</span> times</p>
  </div>
`;

let count = 0;
const target = document.getElementById("observe-target");
const obs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    count++;
    document.getElementById("obs-status").textContent =
      e.isIntersecting ? "✅ Element is VISIBLE" : "❌ Element left viewport";
    document.getElementById("obs-count").textContent = count;
    target.style.background = e.isIntersecting ? "#0d2a1a" : "#1e2530";
    target.style.borderColor = e.isIntersecting ? "#35d999" : "#2a3342";
  });
}, { threshold: 0.5 });

obs.observe(target);
document.getElementById("demo-title").textContent = "Intersection Observer";
document.getElementById("demo-text").textContent = "Scroll the preview pane up and down";
```

---

## Chapter 15 — Regular Expressions (Pattern Matching)

Regular expressions (RegEx) are patterns for matching, searching, and replacing text. They appear in form validation, URL parsing, data transformation, and log analysis.

### The Syntax

```js
// Two ways to create a regex:
const pattern1 = /hello/i;           // literal — i = case-insensitive
const pattern2 = new RegExp("hello", "i"); // constructor (for dynamic patterns)

// Common flags:
// i — case insensitive
// g — global (find ALL matches, not just first)
// m — multiline (^ and $ match line start/end)
```

### Core Methods

```js
const email = "alice@example.com";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// test() — returns boolean (use for validation)
console.log(emailPattern.test("valid@email.com"));    // true
console.log(emailPattern.test("not-an-email"));       // false

// match() — returns matches array
const text = "Call us: 020-1234-5678 or 0800-999-0000";
const phones = text.match(/\d{3,4}-\d{3,4}-\d{4}/g);
console.log(phones); // ["020-1234-5678", "0800-999-0000"]

// replace() — replace matches
const dirty = "Hello   world   !";
const clean = dirty.replace(/\s+/g, " ").trim();
console.log(clean); // "Hello world !"

// split() — split by pattern
const csv = "Alice,Bob,,Carol";
const names = csv.split(/,+/);  // one or more commas
console.log(names); // ["Alice", "Bob", "Carol"]
```

### The Common Patterns (Bookmark These)

```js
// Form validation patterns — copy and use in every project
const patterns = {
  email:    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i,
  phone:    /^\+?[\d\s\-()]{7,15}$/,
  url:      /^https?:\/\/.+\..+/i,
  password: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/, // ≥8 chars, letter + digit
  postcode: /^[A-Z]{1,2}\d{1,2}[A-Z]?\s?\d[A-Z]{2}$/i, // UK postcode
  slug:     /^[a-z0-9-]+$/,               // URL-safe slug
  hexColor: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
};

function validate(field, value) {
  const valid = patterns[field]?.test(value);
  console.log(`${field}: "${value}" → ${valid ? "✅ valid" : "❌ invalid"}`);
}

validate("email",    "alice@example.com");  // ✅
validate("email",    "not-an-email");        // ❌
validate("password", "pass1234");            // ✅ (letter + digit + 8 chars)
validate("password", "password");            // ❌ (no digit)
validate("slug",     "my-blog-post");        // ✅
validate("slug",     "My Blog Post!");       // ❌ (spaces, uppercase, !)
```

### Capture Groups (Extracting Data)

```js
// Capture groups with () — extract specific parts of a match
const dateStr = "Event on 2026-07-04 at 14:30";
const datePattern = /(\d{4})-(\d{2})-(\d{2})/;
const match = dateStr.match(datePattern);

if (match) {
  const [fullMatch, year, month, day] = match;
  console.log("Year:", year);   // "2026"
  console.log("Month:", month); // "07"
  console.log("Day:", day);     // "04"
}

// Named capture groups (much more readable)
const namedPattern = /(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/;
const { groups } = dateStr.match(namedPattern);
console.log(groups); // { year: "2026", month: "07", day: "04" }
```

---

## Chapter 16 — requestAnimationFrame (Smooth Animations)

`requestAnimationFrame` (rAF) is how browsers tell you: "I'm about to paint the next frame — run your animation code NOW so it's ready." It syncs your JavaScript with the browser's ~60fps rendering cycle.

### Why Not setInterval?

```js
// ❌ BAD: setInterval for animation
setInterval(() => {
  element.style.left = (parseFloat(element.style.left) + 1) + "px";
}, 16); // ~60fps? No! setInterval is not synced to screen refresh
// Problems:
// 1. Timer fires even when tab is hidden (wastes CPU)
// 2. Not synced to display refresh rate (causes jank on 120Hz screens)
// 3. Can't be paused/cancelled efficiently

// ✅ GOOD: requestAnimationFrame
function animate() {
  element.style.left = (parseFloat(element.style.left) + 1) + "px";
  requestAnimationFrame(animate); // schedule next frame
}
requestAnimationFrame(animate); // kick off
// Browser calls animate() exactly when it's about to paint
// Auto-pauses when tab is hidden — saves battery
```

### A Complete Animation Loop

```js
// Professional animation pattern with timing and pause/resume
function createAnimation(updateFn) {
  let frameId = null;
  let startTime = null;
  let paused = false;

  function loop(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;  // ms since animation started

    updateFn(elapsed);  // let the caller decide what to animate

    if (!paused) {
      frameId = requestAnimationFrame(loop);
    }
  }

  return {
    start() { paused = false; frameId = requestAnimationFrame(loop); },
    pause() { paused = true; cancelAnimationFrame(frameId); },
    stop()  { paused = true; cancelAnimationFrame(frameId); startTime = null; },
  };
}

// Usage:
const box = document.getElementById("animated-box");
const anim = createAnimation((elapsed) => {
  const x = Math.sin(elapsed / 500) * 100; // oscillate -100 to +100px
  box.style.transform = `translateX(${x}px)`;
});

anim.start();
// Later: anim.pause(); anim.start(); anim.stop();
```

### Try It — Smooth Counter

```js
// Animate a number counting up using rAF — much smoother than setInterval
function animateCounter(target, duration, element) {
  const start = performance.now();

  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);

    // Ease-out: starts fast, slows down
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);

    element.textContent = current.toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      element.textContent = target.toLocaleString() + " ✅";
    }
  }

  requestAnimationFrame(tick);
}

const display = document.getElementById("demo-box");
display.innerHTML = `
  <div style="font-family:system-ui;padding:20px;text-align:center;background:#141922;border-radius:8px">
    <div id="counter" style="font-size:3rem;font-weight:700;color:#5fa8ff;font-variant-numeric:tabular-nums">0</div>
    <div style="color:#8a93a3;font-size:13px">Lines of code written today</div>
  </div>
`;

document.getElementById("demo-title").textContent = "requestAnimationFrame";
document.getElementById("demo-btn").textContent = "Animate!";
document.getElementById("demo-btn").onclick = () => {
  document.getElementById("counter").textContent = "0";
  animateCounter(42847, 2000, document.getElementById("counter"));
};
animateCounter(42847, 2000, document.getElementById("counter"));
```

---

## Chapter 17 — Memory Leaks & Garbage Collection (Expert Level)

JavaScript automatically manages memory, cleaning up objects when they are no longer needed (Garbage Collection). However, if you accidentally keep a *reference* to an object, the garbage collector can't free it. This is a **Memory Leak**.

### Common Leak 1: Uncleared Event Listeners

```js
function setupFeature() {
  const massiveData = new Array(1000000).fill("data");

  // If we never call removeEventListener when the feature is destroyed,
  // the listener closure holds onto `massiveData` forever.
  window.addEventListener("resize", function handler() {
    console.log("Resized!", massiveData[0]);
  });
}

// ❌ BAD: setupFeature() is called, but the listener is never cleaned up
```

### Common Leak 2: Detached DOM Nodes

```js
let detachedNodes = [];

function removeElement() {
  const el = document.getElementById("target");
  document.body.removeChild(el);

  // We removed it from the DOM, BUT we kept a reference in an array.
  // The browser CANNOT garbage collect it. It stays in memory forever.
  detachedNodes.push(el);
}
```

### Common Leak 3: Uncleared Timers

```js
function startPolling() {
  const cache = { data: "large object" };

  // If this interval is never cleared with clearInterval(),
  // the closure keeps `cache` alive infinitely.
  setInterval(() => {
    console.log("Polling with", cache);
  }, 1000);
}
```

> **Expert Rule:** Every time you add an event listener, set an interval, or store a DOM node in a variable, ask yourself: *"When and where do I clean this up?"*

---

## Chapter 18 — WeakMap & WeakSet (Memory-Safe Data)

If you need to associate data with an object (like caching results or storing private data) without causing a memory leak, use `WeakMap` or `WeakSet`.

### The Problem with standard Maps

```js
const cache = new Map();
let user = { name: "Alice" };

cache.set(user, "Premium Account Data");

// The user logs out, so we delete our reference to the user object.
user = null;

// MEMORY LEAK! The standard Map still holds a reference to the original
// user object as a key. The garbage collector cannot clean it up.
```

### The Solution: WeakMap

A `WeakMap` holds "weak" references to its keys. If there are no other references to the key object in the rest of the program, the garbage collector will automatically delete the key-value pair from the WeakMap!

```js
const weakCache = new WeakMap();
let activeUser = { name: "Bob" };

// Keys MUST be objects (not strings/numbers)
weakCache.set(activeUser, "Secret Data");

activeUser = null;
// Automatically, instantly garbage collected! The WeakMap is now effectively empty.
```

### Private Class Data (The Classic WeakMap Pattern)

```js
const privateData = new WeakMap();

class BankAccount {
  constructor(balance) {
    // Store the sensitive balance in the WeakMap, keyed to THIS instance
    privateData.set(this, { balance: balance });
  }

  getBalance() {
    return privateData.get(this).balance;
  }
}

const myAccount = new BankAccount(500);
console.log(myAccount.getBalance()); // 500
console.log(myAccount.balance);      // undefined (it's safe!)

// When myAccount is destroyed, the private data is garbage collected.
```

---

## Chapter 19 — Design Patterns (Module, Factory, Observer)

Design patterns are proven templates for writing maintainable code. Senior developers use them daily.

### 1. The Factory Pattern

Creates multiple objects without using `class` or `new`. Great for functional programming.

```js
// Factory function returning an object
function createUser(name, role) {
  // Private variables
  const id = Math.random().toString(36).substr(2, 9);
  let isActive = true;

  return {
    name,
    role,
    getId: () => id, // closure gives access to private ID
    deactivate: () => { isActive = false; }
  };
}

const admin = createUser("Alice", "Admin");
```

### 2. The Singleton Pattern

Ensures a class only has ONE instance across the entire application (like a database connection or global config).

```js
class Config {
  constructor() {
    if (Config.instance) {
      return Config.instance; // Return existing instance if it exists
    }
    this.settings = { theme: "dark", language: "en" };
    Config.instance = this; // Save the instance
  }
}

const config1 = new Config();
const config2 = new Config();
console.log(config1 === config2); // true (exact same object in memory)
```

### 3. The Observer (Pub/Sub) Pattern

Objects subscribe to events, and a publisher notifies them when something happens. This is exactly how DOM `addEventListener` works!

```js
class EventEmitter {
  constructor() {
    this.events = {}; // Store events and their listener functions
  }

  subscribe(eventName, callback) {
    if (!this.events[eventName]) this.events[eventName] = [];
    this.events[eventName].push(callback);
  }

  emit(eventName, data) {
    if (this.events[eventName]) {
      this.events[eventName].forEach(callback => callback(data));
    }
  }
}

const bus = new EventEmitter();

// Subscribing to events
bus.subscribe("userLogin", (user) => console.log(`Welcome ${user}!`));
bus.subscribe("userLogin", (user) => updateUIFor(user));

// Somewhere else in the app:
bus.emit("userLogin", "Alice"); // Triggers both callbacks instantly!
```

---

## Chapter 20 — Proxy & Reflect (Metaprogramming)

The `Proxy` object lets you intercept and redefine fundamental operations (like reading a property, writing to it, or calling a function). It's the "magic" behind libraries like Vue 3 and MobX.

### Basic Proxy: The Interceptor

```js
const targetObj = { name: "Alice", age: 25 };

// We create a "handler" that defines our intercepts (called "traps")
const handler = {
  get: function(target, property) {
    console.log(`Reading property: ${property}`);
    if (property === "age") return target[property] + " years old";
    return target[property];
  },
  set: function(target, property, value) {
    console.log(`Writing ${value} to ${property}`);
    if (property === "age" && typeof value !== "number") {
      throw new TypeError("Age must be a number!");
    }
    target[property] = value;
    return true; // indicates success
  }
};

const proxyUser = new Proxy(targetObj, handler);

// The get trap intercepts the read
console.log(proxyUser.age);
// Console: "Reading property: age"
// Returns: "25 years old"

// The set trap intercepts the write
proxyUser.age = 26;
// Console: "Writing 26 to age"

// proxyUser.age = "twenty"; // Throws TypeError!
```

### Reflect: The Companion

Whenever you intercept an action with a Proxy, you often want to perform the original, default action after you've run your custom logic. `Reflect` provides the standard default behavior.

```js
const smartObject = new Proxy({ a: 1 }, {
  get(target, prop) {
    console.log(`Accessed ${prop}`);
    // Instead of doing `return target[prop]`, we use Reflect to guarantee
    // the absolute standard, bug-free lookup behavior.
    return Reflect.get(target, prop);
  }
});
```

---

## Chapter 21 — What Is a Backend? (The Bridge)

You've learned JavaScript in the browser. But JavaScript also runs on the **server** — a computer that receives requests from your browser and sends back data. This is called the **backend** (or server-side).

### The Full Picture

```
Your Browser (Frontend)              Server (Backend)
┌───────────────────────┐           ┌───────────────────────┐
│ HTML / CSS / JS       │           │ Node.js / Python /    │
│                       │  HTTP →   │ Java / Go / PHP / Rust│
│ What you've built:    │           │                       │
│ • Structure (HTML)    │  ← JSON   │ • Reads the database  │
│ • Style (CSS)         │           │ • Runs business logic │
│ • Behavior (JS)       │           │ • Handles auth/login  │
│                       │           │ • Sends emails        │
└───────────────────────┘           └───────────────────────┘
                                           │
                                    ┌──────▼──────┐
                                    │  Database   │
                                    │  (SQL/NoSQL)│
                                    └─────────────┘
```

### Why Can't the Frontend Do Everything?

Things the browser **cannot** do safely:
- Store passwords (user can open DevTools and read any JS variable)
- Query the database directly (anyone could read or delete all records)
- Send emails (requires server credentials)
- Charge a credit card (requires secret API keys)
- Run tasks on a schedule (browser only runs when the tab is open)

All of this lives on the backend — running 24/7 on a server the user never touches.

### How Frontend and Backend Talk

```js
// Frontend (your browser JS) makes a request:
const response = await fetch("https://api.yourapp.com/users/42");
const user = await response.json();
console.log(user.name); // "Alice"

// Backend (Node.js / Express) receives it and responds:
// app.get("/users/:id", async (req, res) => {
//   const user = await db.query("SELECT * FROM users WHERE id = $1", [req.params.id]);
//   res.json(user);
// });
```

### What You'll Learn in Tier 3

After completing TypeScript and React, you'll choose a backend language:

| Language | Framework | Best Known For |
|---|---|---|
| **Node.js** (JS!) | Express / Fastify | Same language front & back, huge ecosystem |
| **Python** | Flask / FastAPI | Data science, rapid prototyping |
| **Java** | Spring Boot | Enterprise systems, strong typing |
| **Go** | Gin | High performance, low latency |
| **Rust** | Actix | Systems-level speed, memory safety |
| **PHP** | Laravel | Legacy web, WordPress ecosystem |

> **Good news:** Everything you've learned about variables, functions, arrays, async/await, and error handling applies directly to backend development. The patterns are the same — only the environment changes.

---
