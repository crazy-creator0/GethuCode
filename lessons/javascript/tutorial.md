# JavaScript Core

## Chapter 1 — Hello, JavaScript

> [!story] The page that does nothing
> Kavi's homepage looks great now. But Divya clicks the "Order now" button and nothing happens. "It's a painting of a button," she says. HTML is **what** is on the page, CSS is **how it looks**, and JavaScript is **what it does**: it counts, decides, remembers and reacts.

> [!analogy] The shop and the shopkeeper
> HTML is the shop. CSS is the paint. JavaScript is Kavi himself: he takes orders, adds up bills and changes the "Today's special" board.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Where JavaScript Runs | 1.1 |
| Talking Out Loud: `console.log` | 1.2 |
| Statements, Comments and Semicolons | 1.3 |
| Reading Your First Error | 1.4 |
| How Challenges Work: a Box That `return`s | 1.5 |

### Lab 1.1 — Where JavaScript Runs

JavaScript runs in every browser, on servers (Node.js) and even in phone apps. In a web page you add it with a `<script>` tag:

```html
<h1 id="title">Kavi Tea Kadai</h1>
<script>
  // This line runs when the browser reaches the <script> tag
  document.querySelector("#title").textContent = "Kavi Tea Kadai: open now!";
</script>
```

| Where | How | Real-world use |
|---|---|---|
| inside the page | `<script> … </script>` | learning, tiny pages |
| a separate file | `<script src="app.js" defer></script>` in `<head>` | every real site |
| as a module | `<script type="module" src="main.js"></script>` | modern apps (Chapter 15) |
| the browser console | F12 → Console, type and press Enter | trying things, debugging |
| a server | `node app.js` | backends, tools (Node.js track) |

> [!tip]
> `defer` means "download now, run after the HTML is ready". Without it, a script in `<head>` runs before the page exists and can't find your elements.

> [!mistake]
> **Putting a plain `<script src>` in `<head>` without `defer`:** `document.querySelector("#title")` returns `null`, because the `<h1>` isn't there yet.

**→ Challenge: Predict: Script Before the Page**

### Lab 1.2 — Talking Out Loud: `console.log`

`console.log(...)` prints to the **console**: the box under the preview here, or F12 → Console in a real browser. Programmers use it all day to see what their code is doing.

```js
console.log("Vanakkam!");            // text
console.log(12 + 15);                // a sum: 27
console.log("Teas sold:", 40);       // several values, separated by spaces
console.log("Line 1\nLine 2");       // \n = new line
console.warn("Milk is running low"); // a yellow warning
console.error("Gas cylinder empty"); // a red error
console.table([{ item: "Tea", price: 12 }, { item: "Vada", price: 10 }]);
```

| Command | Shows | Use |
|---|---|---|
| `console.log(x)` | any value | checking what your code holds |
| `console.warn(x)` / `console.error(x)` | yellow / red message | problems you want to stand out |
| `console.table(list)` | a table | arrays of objects (orders, users) |
| `console.clear()` | empties the console | a fresh start |

> [!mistake]
> **Leaving dozens of `console.log` lines in finished code.** They slow pages a little and leak information. Remove them, or use the debugger (Chapter 13).

> [!try]
> Print your name, your age plus 10, and a table of three of your favourite snacks.

**→ Challenge: The Morning Report**

### Lab 1.3 — Statements, Comments and Semicolons

A program is a list of **statements**, run top to bottom, one at a time.

```js
// A comment: JavaScript ignores everything after // on this line
console.log("1. Light the stove");
console.log("2. Boil the milk");   // runs second

/* A block comment
   can span many lines */
console.log("3. Add tea powder");
```

| Thing | Looks like | Use |
|---|---|---|
| statement | `console.log("Hi");` | one instruction |
| semicolon | `;` | ends a statement (optional, but be consistent) |
| line comment | `// why I did this` | explain **why**, not what |
| block comment | `/* … */` | longer notes, turning code off while testing |
| block | `{ … }` | groups statements (used by `if`, loops, functions) |

> [!mistake]
> **Comments that repeat the code:** `count++; // add one to count` says nothing new. Write *why*: `count++; // a refill counts as a new tea`.
> **Case matters:** `Console.log` and `console.Log` are errors. JavaScript is case-sensitive.

**→ Challenge: Predict: What Prints First?**

### Lab 1.4 — Reading Your First Error

Errors are not failure. They are JavaScript telling you exactly what went wrong, and where.

```js
console.log("This line runs");
console.log(shopName);          // ReferenceError: shopName is not defined
console.log("This line never runs, because the error stopped the program");
```

| Error | Means | Usual fix |
|---|---|---|
| `ReferenceError: x is not defined` | you used a name that doesn't exist | typo, or declare it first |
| `TypeError: x is not a function` | you called something that isn't a function | check the name and what it holds |
| `TypeError: Cannot read properties of null` | you used `.something` on nothing | the element wasn't found (check the selector, `defer`) |
| `SyntaxError: Unexpected token` | the code isn't valid JavaScript | a missing `)`, `}` or quote |

> [!tip]
> Read errors **from the top**: the message, then the file and line number (`app.js:12`). Click it in DevTools to jump to the line.

**→ Challenge: Review: Which Line Breaks?**

### Lab 1.5 — How Challenges Work: a Box That `return`s

Every challenge gives you a **function**: a named box of code. You write lines inside it, and `return` hands the answer back so the checker can test it. (Chapter 5 teaches functions properly; for now, just fill the box.)

```js
function shopName() {
  return "Kavi Tea Kadai";     // the answer goes after return
}

function teaPrice() {
  const price = 12;
  return price;                // return a value you worked out
}

console.log(shopName());       // call the box with (), then print what it returned
console.log(teaPrice() * 2);   // 24
```

| Word | Means |
|---|---|
| `function name() { … }` | a box of code with a name |
| `return value` | "my answer is this", and the box stops here |
| `name()` | run the box (call it) |

> [!mistake]
> **`console.log` instead of `return`:** the checker reads what you *return*. Printing it shows the value, but the function still returns `undefined`.
> **Code after `return`:** it never runs. `return` leaves the function.

> [!try]
> Write `function myName() { return "…"; }` with your own name, then print `myName()`.

> [!ivlothaan]
> JavaScript makes pages do things. Put it in a file with `defer`. `console.log` to see values. Statements run top to bottom. An error message tells you what and where: read it, don't fear it.

**→ Challenge: Fix the Error: Not Defined**

**→ Challenge: Return, Don't Print**

---

## Chapter 2 — Values, Variables and Types

> [!story]
> Kavi's notebook is a mess: "tea 12", "vada 10", "Mani owes 24", "open? yes". Divya explains that a computer needs to know **what kind** of value each thing is: text, a number, or yes/no. Mixing them up is how "2 + 3" becomes "23".

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Jars with Labels: `let` and `const` | 2.1 |
| Strings and Template Literals | 2.2 |
| Numbers and Maths | 2.3 |
| Booleans, `null`, `undefined` and `typeof` | 2.4 |
| Type Conversion: The "23" Bug | 2.5 |

### Lab 2.1 — Jars with Labels: `let` and `const`

A **variable** is a labelled jar that holds a value.

```js
const shopName = "Kavi Tea Kadai";  // const: this label always points to the same value
let teasSold = 0;                   // let: this value will change

teasSold = teasSold + 1;            // put a new value in the jar
teasSold += 1;                      // the short way (also -=, *=, /=)
teasSold++;                         // add exactly one
console.log(shopName, "sold", teasSold, "teas");   // 3
```

| Keyword | Can change? | Use |
|---|---|---|
| `const` | no new value | **the default**: names, settings, prices, elements |
| `let` | yes | counters, totals, things that really change |
| `var` | yes (old, leaky scope) | never in new code; you'll only read it in old code |

Good names: `teasSold`, `isOpen`, `menuItems` (camelCase, says what it holds). Bad: `x`, `data2`, `temp`.

> [!mistake]
> **Changing a `const`:** `const count = 0; count = 1;` → `TypeError: Assignment to constant variable.` Use `let` for values that change.
> **Using a variable before declaring it:** `console.log(total); let total = 5;` → `ReferenceError`.
> **Thinking `const` freezes things:** `const cart = []; cart.push("tea");` works. `const` stops you pointing the label at a *new* value; it doesn't stop changing what's inside an array or object.

> [!try]
> Make `const price = 12` and `let glasses = 3`. Add one more glass, then print the total bill.

**→ Challenge: Predict: Can a const Array Change?**

### Lab 2.2 — Strings and Template Literals

A **string** is text in quotes: `"…"`, `'…'` or backticks `` `…` ``.

```js
const item = "Masala tea";
const price = 12;

console.log(item + " costs ₹" + price);            // joining with +
console.log(`${item} costs ₹${price}`);             // template literal: values inside ${ }
console.log(`Two glasses: ₹${price * 2}`);          // any expression works inside ${ }
console.log(`Line one
line two`);                                         // backticks can span lines
console.log('Kavi\'s kadai', "He said \"Vanakkam\"");  // \ escapes a quote
console.log(item.length, item.toUpperCase(), item.includes("tea"));
```

| Need | Code | Result |
|---|---|---|
| put values in text | `` `Hi ${name}` `` | `Hi Mani` |
| length | `"tea".length` | `3` |
| upper / lower case | `s.toUpperCase()`, `s.toLowerCase()` | `TEA`, `tea` |
| contains? | `s.includes("tea")` | `true` |
| remove spaces at ends | `"  tea ".trim()` | `"tea"` (always do this to typed input) |

> [!mistake]
> **Quotes instead of backticks:** `"Hi ${name}"` prints `${name}` literally. `${ }` only works inside backticks.

**→ Challenge: Vanakkam, Customer**

### Lab 2.3 — Numbers and Maths

JavaScript has one number type for whole and decimal numbers.

```js
console.log(12 + 3, 12 - 3, 12 * 3, 12 / 5);   // 15 9 36 2.4
console.log(17 % 5);       // 2: the remainder (is it even? n % 2 === 0)
console.log(2 ** 3);       // 8: power
console.log(2 + 3 * 4, (2 + 3) * 4);            // 14 20: * before +, brackets first
console.log(0.1 + 0.2);    // 0.30000000000000004 !
console.log(10 / 0, "tea" * 2);                 // Infinity NaN
console.log(Math.round(2.5), Math.floor(2.9), Math.ceil(2.1), Math.max(4, 9, 2));
```

| Operator / tool | Example | Real-world use |
|---|---|---|
| `+ - * /` | `price * qty` | bills, totals |
| `%` remainder | `n % 2 === 0` | even/odd, every 3rd item, wrap around |
| `Math.round / floor / ceil` | `Math.ceil(people / 4)` | rounding, "how many tables" |
| `Math.max / min` | `Math.max(0, stock - sold)` | never below zero |
| `toFixed(2)` | `(24.5).toFixed(2)` → `"24.50"` | **showing** money (it returns text) |

> [!mistake]
> **Money with decimals:** `0.1 + 0.2` isn't exactly `0.3`, because computers store decimals in binary. For money, count in the smallest unit (paise: `1250` not `12.50`) and divide only when you display it.
> **`NaN` spreads:** any maths with `NaN` gives `NaN`. Check input with `Number.isNaN(x)`.

> [!try]
> How many full ₹12 teas can you buy with ₹100, and how much change is left? (Use `Math.floor` and `%`.)

**→ Challenge: Kavi's First Bill**

**→ Challenge: Total in Paise**

### Lab 2.4 — Booleans, `null`, `undefined` and `typeof`

```js
const isOpen = true;            // boolean: true or false
let customer;                   // undefined: declared, no value yet
const discount = null;          // null: "deliberately nothing"

console.log(typeof "tea", typeof 12, typeof isOpen);   // string number boolean
console.log(typeof customer, typeof discount);        // undefined object (!)
console.log(typeof [1, 2], Array.isArray([1, 2]));     // object true
console.log(customer === undefined, discount === null);
```

| Value | `typeof` | Means |
|---|---|---|
| `"tea"` | `string` | text |
| `12`, `1.5`, `NaN` | `number` | numbers (even "not a number"!) |
| `true` / `false` | `boolean` | yes / no |
| `undefined` | `undefined` | nothing assigned yet |
| `null` | `object` (a famous old bug) | "empty on purpose" |
| `[]`, `{}` | `object` | arrays and objects (use `Array.isArray` for arrays) |
| `function(){}` | `function` | functions |

> [!mistake]
> **`typeof null === "object"`** is a 1995 bug kept for compatibility. Check null with `x === null`.

**→ Challenge: Predict: What Is typeof null?**

### Lab 2.5 — Type Conversion: The "23" Bug

Everything typed into an input box, read from a URL or from `localStorage` is **text**. And `+` on text glues it together:

```js
const teas = "2";      // from an input box
const coffees = "3";

console.log(teas + coffees);                  // "23"  ✗ glued
console.log(Number(teas) + Number(coffees));  // 5     ✓
console.log(teas * coffees);                  // 6: - * / convert automatically, + does not
console.log(Number("12.5"), parseInt("12px"), parseFloat("12.5kg"));  // 12.5 12 12.5
console.log(Number(""), Number("abc"), Number(" 7 "));                // 0 NaN 7
console.log(String(42), (42).toString(), `${42}`);                    // "42" three ways
console.log(Boolean(""), Boolean("0"), Boolean(0));                   // false true false
```

| Convert | Best way | Watch out |
|---|---|---|
| text → number | `Number(text)` | `Number("")` is `0`; `Number("abc")` is `NaN` |
| "12px" → 12 | `parseInt(text, 10)` | stops at the first non-digit |
| number → text | `String(n)` or a template literal | |
| anything → true/false | `Boolean(x)` | only `0, "", null, undefined, NaN, false` are false |

> [!ivlothaan]
> `const` by default, `let` when it changes. Strings in quotes, `${ }` inside backticks. Numbers can surprise you (`0.1 + 0.2`, `NaN`); count money in paise. Input is always text: convert with `Number()` before you add.

**→ Challenge: Spot the Bug: 2 + 3 = 23?**

---

## Chapter 3 — Operators and Decisions

> [!story]
> At 10 PM a customer messages: "Are you open?" Then another asks about delivery charges, and a third wants a large glass. Kavi wants the website to answer by itself. The code must **decide**: if this, do that, otherwise something else.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Comparisons | 3.1 |
| `if`, `else if`, `else` | 3.2 |
| `&&`, `||`, `!` and Truthy / Falsy | 3.3 |
| Ternary `? :` and `switch` | 3.4 |
| Safe Defaults: `??`, `||` and `?.` | 3.5 |

### Lab 3.1 — Comparisons

A comparison gives back `true` or `false`.

```js
const glasses = 3;
console.log(glasses === 3);      // true: same value AND same type
console.log(glasses === "3");    // false: number vs string
console.log(glasses == "3");     // true: == converts types first. Avoid it.
console.log(glasses !== 4);      // true
console.log(glasses > 2, glasses <= 3);         // true true
console.log("apple" < "banana", "Z" < "a");     // true true: text compares by character code
console.log(NaN === NaN, Number.isNaN(NaN));    // false true
```

| Write | Means | Example |
|---|---|---|
| `a === b` | equal, same type | `status === "paid"` |
| `a !== b` | not equal | `qty !== 0` |
| `a > b`, `a >= b`, `a < b`, `a <= b` | size order | `age >= 18` |
| `==`, `!=` | equal after converting types | don't use: `0 == ""` is `true` |

> [!mistake]
> **`=` instead of `===`:** `if (hour = 6)` *sets* hour to 6 (and is always true). One `=` puts a value in the jar; three `===` compares.
> **Comparing number text:** `"10" < "9"` is `true` (character by character). Convert with `Number()` first.

**→ Challenge: Coercion trap**

### Lab 3.2 — `if`, `else if`, `else`

Change `hour` and run it again:

```js
const hour = 7;

if (hour < 6) {
  console.log("Closed. We open at 6 AM.");
} else if (hour < 12) {
  console.log("Open: morning tea and vada!");
} else if (hour < 22) {
  console.log("Open: evening snacks.");
} else {
  console.log("Closed for the night.");
}
```

The checks run **top to bottom**, and only the first true branch runs. Order matters: put the narrowest condition first.

| Pattern | Use |
|---|---|
| `if (…) { … }` | do something only sometimes |
| `if … else` | one of two |
| `if … else if … else` | ranges: price tiers, grades, time of day |
| nested `if` | a check inside a check (keep it shallow!) |

> [!mistake]
> **Wrong order:** `if (bill > 100) … else if (bill > 500) …`: the second branch can never run, because 600 is already > 100. Check the biggest first, or use ranges.

> [!try]
> Add a branch so 12–15 says "Lunch time: meals ready".

**→ Challenge: Delivery Charge**

**→ Challenge: Review: Which Line Assigns Instead of Compares?**

### Lab 3.3 — `&&`, `||`, `!` and Truthy / Falsy

```js
const hour = 20, isHoliday = false;

console.log(hour >= 6 && hour < 22);     // AND: both must be true
console.log(isHoliday || hour > 21);     // OR: at least one
console.log(!isHoliday);                 // NOT: flips it

// Any value can be used as a condition:
const name = "";
if (name) { console.log("Hi " + name); } else { console.log("Please type your name"); }

console.log(Boolean(0), Boolean(""), Boolean(null), Boolean(undefined), Boolean(NaN));   // all false
console.log(Boolean("0"), Boolean([]), Boolean({}), Boolean(-1));                       // all true!
```

| Falsy (the only 6 + `false`) | Truthy (everything else) |
|---|---|
| `false`, `0`, `""`, `null`, `undefined`, `NaN` | `"0"`, `" "`, `[]`, `{}`, `-1`, `"false"` |

| Pattern | Use |
|---|---|
| `if (isOpen && hasMilk)` | every condition needed |
| `if (isAdmin \|\| isOwner)` | any one is enough |
| `if (!email)` | "is it empty?" |
| `isLoggedIn && showMenu()` | run only if true (short-circuit) |

> [!mistake]
> **An empty array is truthy:** `if (cart)` is true even for `[]`. Check `if (cart.length > 0)`.
> **`0` is falsy:** `if (qty)` treats a real quantity of 0 as "missing".

**→ Challenge: Coercion + array gotcha**

**→ Challenge: Is the Kadai Open?**

**→ Challenge: Predict: Truthy or Falsy?**

### Lab 3.4 — Ternary `? :` and `switch`

```js
const glasses = 3;
const msg = glasses > 2 ? "Bulk order!" : "Normal order";   // condition ? ifTrue : ifFalse
console.log(msg);

const size = "large";
let price;
switch (size) {
  case "small":
    price = 10;
    break;              // stop here!
  case "medium":
    price = 12;
    break;
  case "large":
    price = 15;
    break;
  default:
    price = 12;         // anything else
}
console.log(size, price);

// Often cleaner: a lookup object (Chapter 7)
const PRICES = { small: 10, medium: 12, large: 15 };
console.log(PRICES[size] ?? 12);
```

| Tool | Best for |
|---|---|
| ternary `a ? b : c` | choosing between **two values** in one line (text, a class name) |
| `switch` | one value compared to many fixed options |
| lookup object | mapping options to values: often shorter than `switch` |

> [!mistake]
> **Forgetting `break` in `switch`:** it "falls through" and runs the next case too.
> **Nested ternaries:** `a ? b : c ? d : e` is hard to read. Use `if` or a lookup.

**→ Challenge: Tea Size Price**

### Lab 3.5 — Safe Defaults: `??`, `||` and `?.`

```js
const qty = 0;
console.log(qty || 1);        // 1  ✗ || replaces ANY falsy value, even a real 0
console.log(qty ?? 1);        // 0  ✓ ?? replaces only null or undefined

const order = { customer: { name: "Mani" } };
console.log(order.customer?.name);          // "Mani"
console.log(order.delivery?.address);       // undefined, instead of a crash
console.log(order.delivery?.address ?? "Pick up at the shop");

let note = null;
note ??= "No note";                          // set only if null/undefined
console.log(note);
```

| Operator | Means | Real-world use |
|---|---|---|
| `a ?? b` | `a`, unless it's `null`/`undefined` | defaults for settings, quantities, API data |
| `a \|\| b` | `a`, unless it's any falsy value | defaults for text where `""` should be replaced |
| `a?.b` | `a.b`, or `undefined` if `a` is missing | API responses with optional parts |
| `a?.()` | call `a` only if it exists | optional callbacks |
| `x ??= y` | set x only if it's empty | filling defaults |

> [!ivlothaan]
> Compare with `===`. `if / else if / else` runs the first true branch. `&&` both, `||` either, `!` not. Six values are falsy; everything else, even `[]`, is truthy. Use `??` for defaults (keeps 0), `?.` for data that might be missing.

**→ Challenge: Spot the Bug: Zero Glasses**

---

## Chapter 4 — Loops

> [!story]
> At closing time Kavi adds up 140 bills by hand. Divya laughs: "You're doing the same step 140 times. That's exactly what computers are for." A **loop** repeats code, once per item or until a condition changes.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The `for` Loop | 4.1 |
| `while` and `do … while` | 4.2 |
| `for … of` and `for … in` | 4.3 |
| `break`, `continue` and Nested Loops | 4.4 |
| Five Loop Patterns You'll Use Forever | 4.5 |

### Lab 4.1 — The `for` Loop

```js
for (let i = 1; i <= 5; i++) {
  console.log("Glass", i);
}
//   start      keep going while   after each round
// let i = 1;   i <= 5;            i++

for (let i = 10; i > 0; i -= 3) console.log("countdown", i);   // 10 7 4 1

const prices = [12, 15, 10];
for (let i = 0; i < prices.length; i++) {
  console.log(`Item ${i}: ₹${prices[i]}`);     // arrays start at index 0
}
```

| Part | Example | Means |
|---|---|---|
| start | `let i = 0` | runs once, before the loop |
| condition | `i < list.length` | checked before **every** round; false → stop |
| step | `i++` | runs after every round |

> [!mistake]
> **Off by one:** `i <= list.length` runs one round too many and reads `undefined`. For indexes use `i < list.length`.
> **Infinite loop:** forgetting `i++`, or a condition that is never false, freezes the tab. Close it and fix the step.

> [!try]
> Print the 12 times table: `12 × 1 = 12` up to `12 × 10 = 120`.

**→ Challenge: Predict: How Many Rounds?**

**→ Challenge: Review: The Off-by-One Loop**

### Lab 4.2 — `while` and `do … while`

Use `while` when you don't know how many rounds you need.

```js
let milk = 1000;           // ml
let glasses = 0;
while (milk >= 150) {      // keep pouring while there's enough for a glass
  milk -= 150;
  glasses++;
}
console.log(glasses, "glasses,", milk, "ml left");   // 6 glasses, 100 ml left

let tries = 0;
do {
  tries++;                 // runs at least once, then checks
} while (tries < 3);
console.log("tried", tries, "times");
```

| Loop | Use when |
|---|---|
| `for` | you know the count (or the list) |
| `while` | repeat until something changes (stock runs out, a game ends) |
| `do … while` | must run at least once (ask, then check) |

**→ Challenge: How Long Until It Boils?**

### Lab 4.3 — `for … of` and `for … in`

```js
const menu = ["Tea", "Coffee", "Vada"];
for (const item of menu) {          // of = each VALUE (arrays, strings)
  console.log(item);
}
for (const letter of "Chai") console.log(letter);

const prices = { tea: 12, coffee: 15 };
for (const key in prices) {         // in = each KEY of an object
  console.log(key, prices[key]);
}
for (const [item, price] of Object.entries(prices)) {   // keys and values together
  console.log(`${item}: ₹${price}`);
}
```

| Loop | Gives you | Use on |
|---|---|---|
| `for (const x of list)` | each value | arrays, strings, Maps, Sets |
| `for (const k in obj)` | each key (as text) | plain objects |
| `Object.entries(obj)` + `for…of` | `[key, value]` pairs | objects, when you need both |
| `list.forEach(x => …)` | each value (Chapter 6) | arrays |

> [!mistake]
> **`for…in` on an array:** you get the indexes as *strings* ("0", "1"), not the items. Use `for…of`.

**→ Challenge: Count the Big Orders**

### Lab 4.4 — `break`, `continue` and Nested Loops

```js
const stock = [5, 3, 0, 8];
for (const s of stock) {
  if (s === 0) {
    console.log("Out of stock found: stop checking");
    break;                         // leave the loop now
  }
  console.log("in stock:", s);
}

for (let n = 1; n <= 6; n++) {
  if (n % 2 === 1) continue;       // skip odd numbers, go to the next round
  console.log("even", n);
}

for (let row = 1; row <= 3; row++) {        // a loop inside a loop
  let line = "";
  for (let col = 1; col <= 3; col++) line += `${row * col}\t`;
  console.log(line);
}
```

| Keyword | Does |
|---|---|
| `break` | stop the whole loop |
| `continue` | skip the rest of this round |
| nested loops | grids, tables, comparing every pair (can get slow: Chapter 16) |

**→ Challenge: Find the First Empty Jar**

### Lab 4.5 — Five Loop Patterns You'll Use Forever

Almost every loop is one of these:

```js
const bills = [120, 45, 300, 80, 45];

let total = 0;                                    // 1. SUM
for (const b of bills) total += b;

let big = 0;                                      // 2. COUNT
for (const b of bills) if (b >= 100) big++;

let firstSmall = null;                            // 3. FIND (then stop)
for (const b of bills) { if (b < 50) { firstSmall = b; break; } }

let max = bills[0];                               // 4. BEST (max / min)
for (const b of bills) if (b > max) max = b;

let report = "";                                  // 5. BUILD a result
for (const b of bills) report += `₹${b}\n`;

console.log({ total, big, firstSmall, max });
console.log(report);
```

| Pattern | Starts with | Real-world use |
|---|---|---|
| sum | `0` | bill totals, scores |
| count | `0` | how many orders above ₹100 |
| find | `null`, then `break` | first unpaid bill |
| best | the first item | top seller, cheapest item |
| build | `""` or `[]` | receipts, lists, HTML |

> [!ivlothaan]
> `for` when you know the count, `while` until something changes, `for…of` for each item, `for…in` for object keys. `break` stops, `continue` skips. Most loops are sum, count, find, best or build.

**→ Challenge: Day's Sales**

**→ Challenge: The Price Board**

**→ Challenge: FizzBuzz**

---

## Chapter 5 — Functions

> [!story]
> Divya has written the bill calculation in five places: the counter, the parcel page, the WhatsApp order, the receipt and the daily report. Kavi changes the parcel charge, and four of them are now wrong. A **function** is a recipe written once and used everywhere: change it in one place, and everything follows.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Write the Recipe Once | 5.1 |
| Arrow Functions and Function Expressions | 5.2 |
| Parameters: Defaults, Rest and Options Objects | 5.3 |
| Scope: Where a Name Lives | 5.4 |
| Functions as Values: Callbacks | 5.5 |
| Closures: Functions That Remember | 5.6 |
| Pure Functions and Side Effects | 5.7 |

### Lab 5.1 — Write the Recipe Once

```js
function bill(price, glasses) {        // price, glasses = parameters (inputs)
  const total = price * glasses;
  return total;                         // the output
}

console.log(bill(12, 3));               // 36   (12 and 3 are arguments)
console.log(bill(15, 2) + bill(10, 1)); // 40: a call is just a value
const today = bill(12, 40);
console.log(`Today: ₹${today}`);

function greet(name) {
  console.log("Vanakkam", name);        // no return: gives back undefined
}
console.log(greet("Mani"));             // prints, then undefined
```

| Part | Example | Means |
|---|---|---|
| declare | `function bill(price, glasses) { … }` | write the recipe |
| parameters | `price, glasses` | the inputs' names inside |
| `return` | `return total;` | the answer; also stops the function |
| call | `bill(12, 3)` | use the recipe |

> [!mistake]
> **Forgetting `return`:** the function works but gives back `undefined`.
> **Forgetting the `()`:** `bill` is the recipe itself; `bill()` runs it.
> **Wrong argument order:** `bill(3, 12)` and `bill(12, 3)` are the same here only by luck. For many inputs, pass an object (Lab 5.3).

**→ Challenge: Write the Recipe: Change**

### Lab 5.2 — Arrow Functions and Function Expressions

```js
const double = (n) => n * 2;                // one expression: return is automatic
const add = (a, b) => a + b;
const shout = text => text.toUpperCase();   // one parameter: () optional
const now = () => "6 AM";                    // no parameters
const slip = (item, qty) => {               // { } body: write return yourself
  const line = `${qty} × ${item}`;
  return line;
};
const makeOrder = (item) => ({ item, qty: 1 });   // returning an object: wrap in ( )

const triple = function (n) { return n * 3; };    // a function expression
console.log(double(6), add(2, 3), shout("tea"), now(), slip("Vada", 2), makeOrder("Tea"), triple(4));
```

| Style | Example | Use |
|---|---|---|
| declaration | `function bill() {}` | main named functions (can be called before they appear) |
| arrow, one line | `n => n * 2` | small helpers, callbacks (`map`, `filter`) |
| arrow with `{}` | `(a) => { …; return x; }` | several steps |
| expression | `const f = function () {}` | older code; same idea |

> [!mistake]
> **Arrow with `{}` and no `return`:** `const double = n => { n * 2 };` returns `undefined`. Remove the braces, or write `return`.

**→ Challenge: Review: The Missing return**

### Lab 5.3 — Parameters: Defaults, Rest and Options Objects

```js
function bill(price, glasses = 1, parcel = false) {       // defaults
  return price * glasses + (parcel ? 5 : 0);
}
console.log(bill(12), bill(12, 3), bill(12, 3, true));     // 12 36 41

function total(...amounts) {                              // rest: any number → an array
  let sum = 0;
  for (const a of amounts) sum += a;
  return sum;
}
console.log(total(12, 15), total(10, 10, 10, 10), total());   // 27 40 0

function order({ item, qty = 1, sugar = true }) {          // one options object, destructured
  return `${qty} × ${item}${sugar ? "" : " (no sugar)"}`;
}
console.log(order({ item: "Tea", sugar: false }));         // names make calls readable
```

| Feature | Example | Real-world use |
|---|---|---|
| default | `(qty = 1)` | optional inputs |
| rest | `(...items)` | "any number of" (sum, logging) |
| options object | `({ item, qty })` | 3+ inputs, or optional ones in any order |
| spread when calling | `Math.max(...prices)` | pass an array as separate arguments |

**→ Challenge: Morning Discount**

**→ Challenge: Total of Any Number of Items**

### Lab 5.4 — Scope: Where a Name Lives

```js
const shop = "Kavi Tea Kadai";        // global: visible everywhere below

function openShop() {
  const time = "6 AM";                // local: only inside this function
  if (true) {
    let note = "sweep first";         // block scope: only inside these { }
    console.log(shop, time, note);
  }
  // console.log(note);               // ReferenceError: note lives in the block above
}
openShop();

let count = 1;
function test() {
  let count = 99;                     // a NEW count that hides (shadows) the outer one
  return count;
}
console.log(test(), count);           // 99 1

console.log(early());                 // works: function declarations are hoisted
function early() { return "I was declared below!"; }
```

| Rule | Means |
|---|---|
| block scope | `let` / `const` live only inside their `{ }` |
| function scope | variables inside a function aren't visible outside |
| inner sees outer | a function can read variables from where it was written |
| hoisting | function **declarations** can be called before their line; `let`/`const` can't be used before |

> [!mistake]
> **Global variables everywhere:** any code can change them, so bugs hide. Keep variables in the smallest scope that works.

**→ Challenge: Predict: The Scope Puzzle**

### Lab 5.5 — Functions as Values: Callbacks

Functions are values: you can store them, pass them in and return them.

```js
function forEachPrice(prices, action) {     // action is a callback
  for (const p of prices) action(p);
}
forEachPrice([12, 15], p => console.log(`₹${p}`));

function applyToAll(prices, change) {      // a higher-order function
  const result = [];
  for (const p of prices) result.push(change(p));
  return result;
}
console.log(applyToAll([12, 15, 10], p => p + 2));         // price rise
console.log(applyToAll([12, 15, 10], p => Math.round(p * 0.9)));   // 10% off

setTimeout(() => console.log("Tea is ready (1 second later)"), 1000);  // the browser calls you back
```

| You've seen | The callback |
|---|---|
| `button.addEventListener("click", fn)` | runs on every click (Chapter 10) |
| `list.map(fn)`, `filter(fn)` | runs for every item (Chapter 6) |
| `setTimeout(fn, ms)` | runs later (Chapter 11) |

> [!mistake]
> **Calling instead of passing:** `setTimeout(makeTea(), 1000)` runs `makeTea` *now*. Pass the function itself: `setTimeout(makeTea, 1000)`.

**→ Challenge: Apply to Every Price**

### Lab 5.6 — Closures: Functions That Remember

A function remembers the variables from where it was **created**, even after that outer function has finished.

```js
function makeCounter() {
  let count = 0;                  // private: nothing outside can touch it
  return function () {
    count++;
    return count;
  };
}
const teaCounter = makeCounter();
const coffeeCounter = makeCounter();      // its own, separate count
console.log(teaCounter(), teaCounter(), teaCounter());   // 1 2 3
console.log(coffeeCounter());                            // 1

function priceWithTax(rate) {
  return price => Math.round(price * (1 + rate));       // remembers rate
}
const withGst = priceWithTax(0.05);
console.log(withGst(100), withGst(240));                 // 105 252
```

| Use | Example |
|---|---|
| private state | counters, "has this run yet?" |
| function factories | `priceWithTax(0.05)` |
| event handlers that remember data | a delete button that remembers its item's id |
| debounce, once, memoize | Chapter 14 and 16 |

**→ Challenge: Closures 101**

**→ Challenge: Make a Token Counter**

### Lab 5.7 — Pure Functions and Side Effects

```js
// PURE: same input → same output, and changes nothing outside
const lineTotal = (price, qty) => price * qty;

// SIDE EFFECTS: changes or reads the outside world
let dailyTotal = 0;
function addSale(amount) {
  dailyTotal += amount;              // changes a variable outside
  console.log("sale added");          // prints
}
addSale(lineTotal(12, 2));
console.log(dailyTotal);
```

| Pure | Has side effects |
|---|---|
| calculations, formatting, validation | changing the page, saving, fetching, logging, timers |
| easy to test and reuse | needed, but keep them few and at the edges |

> [!ivlothaan]
> A function is a recipe: inputs (parameters) → `return` the output. Arrows for small helpers. Defaults, rest `...` and options objects for flexible inputs. Variables live in their block. Functions are values you can pass in (callbacks) and they remember where they were made (closures). Prefer pure functions; keep side effects few.

**→ Challenge: Predict: Pure or Not?**

---

## Chapter 6 — Arrays

> [!story]
> Kavi's menu, today's orders, the list of regular customers: all lists. Divya needs to add to them, pick the cheap items, total the orders and sort by price. An **array** is an ordered list, and its built-in methods do most of that work in one line.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Make, Read and Change a List | 6.1 |
| Slice, Splice, Spread and Copies | 6.2 |
| `map` and `filter`: Transform and Select | 6.3 |
| Searching: `find`, `some`, `every` | 6.4 |
| `reduce`: Many Values Into One | 6.5 |
| Sorting Correctly | 6.6 |

### Lab 6.1 — Make, Read and Change a List

```js
const menu = ["Tea", "Coffee", "Vada"];
console.log(menu[0], menu[2], menu.length);   // Tea Vada 3: indexes start at 0
console.log(menu.at(-1));                     // Vada: the last one
console.log(menu[5]);                         // undefined: no error, just nothing

menu.push("Bajji");          // add to the end
menu.unshift("Water");       // add to the start
const last = menu.pop();     // remove from the end (returns it)
const first = menu.shift();  // remove from the start
menu[1] = "Filter coffee";   // replace
console.log(menu, last, first);
console.log(menu.includes("Tea"), menu.indexOf("Vada"), menu.indexOf("Pizza"));   // true 2 -1
console.log(menu.join(" · "));
```

| Method | Does | Changes the array? |
|---|---|---|
| `push(x)` / `pop()` | add / remove at the end | yes |
| `unshift(x)` / `shift()` | add / remove at the start | yes |
| `includes(x)` | is it there? | no |
| `indexOf(x)` | where? (`-1` = not found) | no |
| `at(-1)` | last item | no |
| `join(", ")` | one string | no |

> [!mistake]
> **`if (menu.indexOf("Tea"))`**: "Tea" at index 0 is falsy! Use `includes`, or `indexOf(...) !== -1`.

**→ Challenge: Next in the Queue**

### Lab 6.2 — Slice, Splice, Spread and Copies

```js
const menu = ["Tea", "Coffee", "Vada", "Bajji", "Bun"];
console.log(menu.slice(1, 3));     // ["Coffee", "Vada"]: a COPY of a part (end not included)
console.log(menu.slice(-2));       // last two

const copy = [...menu];            // spread: a new array with the same items
copy.push("Samosa");
console.log(menu.length, copy.length);    // 5 6: the original is safe

const same = menu;                 // NOT a copy: two labels, one array
same.push("Halwa");
console.log(menu.length);          // 6!

const removed = menu.splice(1, 2);         // CHANGES menu: remove 2 items at index 1
console.log(removed, menu);
const both = [...["Tea"], ...["Vada", "Bun"]];   // join lists
console.log(both);
```

| Need | Use | Original changed? |
|---|---|---|
| part of a list | `slice(start, end)` | no |
| a copy | `[...list]` | no |
| join lists | `[...a, ...b]` or `a.concat(b)` | no |
| remove / insert in the middle | `splice(i, count, ...new)` | **yes** |
| new array with one item replaced | `list.with(i, value)` | no (Baseline 2023) |

> [!mistake]
> **`const b = a` and thinking it's a copy.** Arrays are shared by reference (Chapter 7 explains why). Copy with `[...a]`.

**→ Challenge: Put the Special on Top**

### Lab 6.3 — `map` and `filter`: Transform and Select

```js
const menu = [
  { name: "Tea", price: 12 },
  { name: "Coffee", price: 15 },
  { name: "Vada", price: 10 },
  { name: "Mini meals", price: 60 }
];

const names = menu.map(item => item.name);                    // transform each → same length
const withGst = menu.map(item => ({ ...item, price: Math.round(item.price * 1.05) }));
const cheap = menu.filter(item => item.price <= 15);          // keep some → shorter
const cheapNames = menu.filter(i => i.price <= 15).map(i => i.name);   // chain them

console.log(names, withGst, cheap.length, cheapNames);
menu.forEach((item, i) => console.log(i + 1, item.name));      // just DO something per item
```

| Method | Returns | Real-world use |
|---|---|---|
| `map(fn)` | new array, same length | prices with tax, names for a dropdown, data → HTML |
| `filter(fn)` | new array, only items where `fn` is true | search results, "only unpaid", "in stock" |
| `forEach(fn)` | `undefined` | logging, updating the page |

> [!mistake]
> **Using `forEach` to build a list:** `const names = menu.forEach(i => i.name)` is `undefined`. Use `map`.
> **Forgetting to return in `{ }`:** `menu.map(i => { i.name })` gives `[undefined, …]`.

**→ Challenge: Under ₹15**

**→ Challenge: Add GST to Every Price**

**→ Challenge: Review: Where Did the List Go?**

### Lab 6.4 — Searching: `find`, `some`, `every`

```js
const orders = [
  { id: 1, item: "Tea", paid: true },
  { id: 2, item: "Vada", paid: false },
  { id: 3, item: "Coffee", paid: true }
];

console.log(orders.find(o => o.id === 2));        // the first match (or undefined)
console.log(orders.findIndex(o => o.id === 2));   // its index (or -1)
console.log(orders.some(o => !o.paid));           // is ANY unpaid? true
console.log(orders.every(o => o.paid));           // are ALL paid? false
console.log(orders.findLast(o => o.paid).item);   // the last match: Coffee
```

| Question | Method |
|---|---|
| "give me the one with id 2" | `find` |
| "where is it?" (to replace or remove) | `findIndex` |
| "is there at least one…?" | `some` |
| "are all of them…?" | `every` |
| "is this exact value in the list?" | `includes` |

**→ Challenge: Is Anything Unpaid?**

### Lab 6.5 — `reduce`: Many Values Into One

```js
const bills = [120, 45, 300];
const total = bills.reduce((sum, b) => sum + b, 0);        // 0 is the starting value
console.log(total);                                          // 465

const sold = ["Tea", "Vada", "Tea", "Coffee", "Tea"];
const counts = sold.reduce((acc, item) => {
  acc[item] = (acc[item] ?? 0) + 1;
  return acc;                                               // always return the accumulator
}, {});
console.log(counts);                                         // { Tea: 3, Vada: 1, Coffee: 1 }

const menu = [{ name: "Tea", type: "drink" }, { name: "Vada", type: "snack" }, { name: "Coffee", type: "drink" }];
console.log(Object.groupBy(menu, item => item.type));        // grouping (Baseline 2024)
```

| Use reduce for | Start value |
|---|---|
| sum, product | `0` / `1` |
| counting how many of each | `{}` |
| the best item | the first item |
| grouping | `{}` (or `Object.groupBy`) |

> [!mistake]
> **No start value:** `[].reduce((a, b) => a + b)` throws on an empty array. Always give the second argument.
> **Over-using reduce:** if a `for…of` loop is clearer, use it. Readable beats clever.

**→ Challenge: JavaScript Array Methods Review**

**→ Challenge: Count Each Item Sold**

### Lab 6.6 — Sorting Correctly

```js
const prices = [100, 25, 3, 12];
console.log([...prices].sort());                  // [100, 12, 25, 3] ✗ sorted as TEXT
console.log([...prices].sort((a, b) => a - b));   // [3, 12, 25, 100] ✓ low → high
console.log([...prices].sort((a, b) => b - a));   // high → low

const menu = [{ name: "Vada", price: 10 }, { name: "Tea", price: 12 }, { name: "Bajji", price: 10 }];
const byPrice = menu.toSorted((a, b) => a.price - b.price);           // copy, sorted (Baseline 2023)
const byName = menu.toSorted((a, b) => a.name.localeCompare(b.name));  // text: A → Z, any language
console.log(byPrice.map(i => i.name), byName.map(i => i.name), menu.map(i => i.name));
```

| Need | Code |
|---|---|
| numbers low → high | `sort((a, b) => a - b)` |
| text A → Z | `sort((a, b) => a.localeCompare(b))` |
| by a field | `sort((a, b) => a.price - b.price)` |
| keep the original | `toSorted(...)` or `[...list].sort(...)` |
| reverse | `toReversed()` / `reverse()` (changes!) |

> [!mistake]
> **`sort()` with no compare function on numbers** sorts them as text. **`sort()` changes the array** in place: use `toSorted` or copy first, especially with data you got from someone else.

> [!ivlothaan]
> Read with `[i]` and `at(-1)`; add/remove with push/pop. Copy with `[...list]`. `map` transforms, `filter` selects, `find`/`some`/`every` search, `reduce` combines. Sort numbers with `(a, b) => a - b`, and prefer methods that don't change the original.

**→ Challenge: Sort the Menu by Price**

**→ Challenge: Predict: Sorting Numbers**

---

## Chapter 7 — Objects, Maps and Sets

> [!story]
> An order isn't just "Tea". It's who ordered, what, how many, how much, paid or not, parcel or not. Divya keeps all those details together in one **object**, like a filled-in order slip. And for "unique customers today" and "price of each item", she meets two helpers: **Set** and **Map**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Objects: Things With Details | 7.1 |
| Methods and `this` | 7.2 |
| Destructuring and Spread | 7.3 |
| References: Why Copies Surprise You | 7.4 |
| Looping Over Objects: keys, values, entries | 7.5 |
| JSON: Objects as Text | 7.6 |
| `Set` and `Map` | 7.7 |

### Lab 7.1 — Objects: Things With Details

```js
const order = {
  id: 101,
  customer: "Mani",
  item: "Masala tea",
  qty: 2,
  paid: false,
  address: { street: "Gandhi Road", city: "Chennai" }   // objects inside objects
};

console.log(order.customer, order.address.city);   // dot notation
const field = "qty";
console.log(order[field], order["item"]);           // brackets: when the key is in a variable

order.paid = true;              // change
order.note = "less sugar";      // add a new key
delete order.note;              // remove a key
console.log("paid" in order, Object.hasOwn(order, "note"));   // true false
console.log(order);
```

| Need | Code |
|---|---|
| read | `obj.key` or `obj[variable]` |
| add / change | `obj.key = value` |
| remove | `delete obj.key` |
| does it have a key? | `"key" in obj`, `Object.hasOwn(obj, "key")` |
| missing key | gives `undefined` (use `?.` for nested: Lab 3.5) |
| key and value from variables | `{ item, qty }` is short for `{ item: item, qty: qty }` |

> [!mistake]
> **`order.field` when the key is in a variable:** looks for a key literally named "field". Use `order[field]`.

**→ Challenge: Show Any Field**

### Lab 7.2 — Methods and `this`

A function stored in an object is a **method**. Inside it, `this` is the object before the dot.

```js
const cart = {
  items: [],
  add(item, price) {                 // method shorthand
    this.items.push({ item, price });
    return this;                     // returning this allows chaining
  },
  total() {
    return this.items.reduce((s, i) => s + i.price, 0);
  }
};
cart.add("Tea", 12).add("Vada", 10);
console.log(cart.total(), cart.items.length);   // 22 2
```

> [!mistake]
> **Arrow functions as methods:** `total: () => this.items…` breaks, because arrows don't have their own `this`. Use the method shorthand `total() { … }`. (`this` in depth: Chapter 15.)

**→ Challenge: The Sugar Jar**

### Lab 7.3 — Destructuring and Spread

```js
const order = { item: "Tea", qty: 2, price: 12, customer: { name: "Mani" } };

const { item, qty } = order;                         // pull out values
const { price: rate, sugar = "normal" } = order;     // rename, and a default
const { customer: { name } } = order;                // nested
const { item: _, ...rest } = order;                  // everything except item
console.log(item, qty, rate, sugar, name, rest);

const [first, second, ...others] = ["Tea", "Vada", "Bun", "Bajji"];   // arrays too
console.log(first, second, others);

const updated = { ...order, qty: 3 };                // copy with one change
const merged = { ...{ sugar: true }, ...{ sugar: false, milk: true } };   // later wins
console.log(updated.qty, order.qty, merged);

let a = 1, b = 2;
[a, b] = [b, a];                                     // swap
console.log(a, b);
```

| Pattern | Real-world use |
|---|---|
| `const { a, b } = obj` | function parameters, API responses, React props |
| `{ ...obj, key: newValue }` | updating state without changing the original (React!) |
| `{ ...defaults, ...options }` | settings with defaults |
| `const [x, y] = list` | functions returning two values, `useState` in React |

**→ Challenge: Order Slip**

**→ Challenge: Update Without Changing**

### Lab 7.4 — References: Why Copies Surprise You

Numbers and strings are **copied**. Objects and arrays are **shared**: the variable holds an address, not the thing.

```js
let a = 5;
let b = a;
b++;
console.log(a, b);                      // 5 6: numbers are copied

const order = { item: "Tea", extras: ["ginger"] };
const sameOrder = order;                // same object, two labels
sameOrder.item = "Coffee";
console.log(order.item);                // Coffee!

const shallow = { ...order };           // new outer object…
shallow.extras.push("cardamom");        // …but extras is still shared
console.log(order.extras);              // ["ginger", "cardamom"]!

const deep = structuredClone(order);    // a full, deep copy
deep.extras.push("sugar");
console.log(order.extras.length, deep.extras.length);   // 2 3

console.log({ a: 1 } === { a: 1 });     // false: two different objects
console.log(order === sameOrder);       // true: the same object
```

| Copy | Code | Nested parts |
|---|---|---|
| none (shared) | `const b = a` | shared |
| shallow | `{ ...a }`, `[...a]`, `Object.assign({}, a)` | still shared |
| deep | `structuredClone(a)` | copied (not functions) |

> [!mistake]
> **Comparing objects with `===`** checks "same object?", not "same contents". Compare the fields you care about.

**→ Challenge: Predict: Are They Equal?**

**→ Challenge: Review: The Shared Order**

### Lab 7.5 — Looping Over Objects: keys, values, entries

```js
const prices = { tea: 12, coffee: 15, vada: 10 };

console.log(Object.keys(prices));       // ["tea", "coffee", "vada"]
console.log(Object.values(prices));     // [12, 15, 10]
console.log(Object.entries(prices));    // [["tea", 12], …]

const total = Object.values(prices).reduce((s, p) => s + p, 0);
const doubled = Object.fromEntries(Object.entries(prices).map(([k, v]) => [k, v * 2]));
console.log(total, doubled);

for (const [item, price] of Object.entries(prices)) console.log(`${item}: ₹${price}`);
```

| Need | Code |
|---|---|
| list the keys | `Object.keys(obj)` |
| sum the values | `Object.values(obj).reduce(...)` |
| change every value | `Object.fromEntries(Object.entries(obj).map(...))` |
| how many keys | `Object.keys(obj).length` |

**→ Challenge: Double Every Price**

### Lab 7.6 — JSON: Objects as Text

Servers and `localStorage` only speak **text**. JSON is how objects travel.

```js
const order = { item: "Tea", qty: 2, paid: false, when: undefined };

const text = JSON.stringify(order);              // object → text
console.log(text);                               // {"item":"Tea","qty":2,"paid":false}  (undefined is dropped)
console.log(JSON.stringify(order, null, 2));     // pretty-printed

const back = JSON.parse(text);                   // text → object
console.log(back.qty + 1);                       // 3: a real number again

try {
  JSON.parse("{bad json}");
} catch (err) {
  console.log("Broken JSON:", err.message);       // always guard parse (Chapter 13)
}
```

| Rule of JSON | Example |
|---|---|
| keys in double quotes | `{"item":"Tea"}` |
| no functions, no `undefined` | dropped by `stringify` |
| dates become text | turn them back with `new Date(text)` |

**→ Challenge: Read a Saved Order**

### Lab 7.7 — `Set` and `Map`

```js
const customers = ["Mani", "Priya", "Mani", "Ravi", "Priya"];
const unique = new Set(customers);               // no duplicates
console.log(unique.size, [...unique]);           // 3 ["Mani", "Priya", "Ravi"]
unique.add("Kumar");
console.log(unique.has("Ravi"));                 // fast "is it in?"

const stock = new Map();                         // keys of ANY type, in insertion order
stock.set("tea", 40).set("vada", 25);
stock.set("tea", stock.get("tea") - 1);
console.log(stock.get("tea"), stock.has("bun"), stock.size);
for (const [item, n] of stock) console.log(item, n);
```

| Use | When |
|---|---|
| `Set` | unique values, fast `has`, removing duplicates (`[...new Set(list)]`) |
| `Map` | a lookup table you add to/remove from often, or keys that aren't strings |
| plain object | fixed records (an order, a user), JSON data |

> [!ivlothaan]
> Objects hold named details: `obj.key`, `obj[var]`. Methods use `this`. Destructure to pull values out, spread to copy-with-changes. Objects are shared by reference: copy with spread (shallow) or `structuredClone` (deep). JSON turns objects into text and back. `Set` for unique values, `Map` for lookup tables.

**→ Challenge: Unique Customers**

**→ Challenge: Array Dedup**

---

## Chapter 8 — Strings, Numbers and Dates

> [!story]
> Customers type " MASALA tea " in the search box and find nothing. The bill shows ₹1250 instead of ₹1,250.00. A phone number arrives as "98400-12345". And the "Pongal offer ends in N days" banner shows the wrong number. Real data is messy: this chapter cleans, checks and formats it.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| String Methods You'll Use Every Day | 8.1 |
| Cleaning User Input | 8.2 |
| Patterns With Regular Expressions | 8.3 |
| Formatting Numbers and Money | 8.4 |
| `Math` and Random Numbers | 8.5 |
| Dates and Times | 8.6 |

### Lab 8.1 — String Methods You'll Use Every Day

Strings never change: every method **returns a new string**.

```js
const s = "Masala Tea";
console.log(s.toLowerCase(), s.toUpperCase());
console.log(s.slice(0, 6), s.slice(-3));          // "Masala" "Tea"
console.log(s.split(" "));                         // ["Masala", "Tea"]
console.log("Tea,Vada,Bun".split(","));            // text → array
console.log(["Tea", "Vada"].join(" + "));          // array → text
console.log(s.replace("Tea", "Chai"), "a-b-c".replaceAll("-", "/"));
console.log(s.startsWith("Mas"), s.endsWith("Tea"), s.includes("ala"));
console.log("7".padStart(3, "0"), "Tea".padEnd(8, ".") + "₹12");   // "007"  "Tea.....₹12"
console.log("  hi  ".trim(), "Tea".repeat(3), s[0], s.at(-1));
```

| Need | Method | Real-world use |
|---|---|---|
| part of text | `slice(start, end)` | first letter, last 4 digits of a card |
| text → list | `split(",")` | CSV lines, tags, words |
| list → text | `join(", ")` | receipts, addresses |
| replace | `replace` (first) / `replaceAll` | cleaning input, templates |
| check | `includes`, `startsWith`, `endsWith` | search, file types (`.pdf`) |
| fixed width | `padStart`, `padEnd` | order numbers `007`, aligned receipts |

> [!mistake]
> **Expecting a string to change in place:** `name.toUpperCase();` alone does nothing. Use the result: `name = name.toUpperCase();`.

**→ Challenge: Reverse a String**

**→ Challenge: Customer Initials**

### Lab 8.2 — Cleaning User Input

```js
function clean(text) {
  return text.trim().toLowerCase().replace(/\s+/g, " ");   // trim, lower, single spaces
}
const menu = ["Masala tea", "Ginger tea", "Filter coffee"];
const search = "  MASALA   tea ";
const found = menu.filter(item => clean(item).includes(clean(search)));
console.log(found);

const name = "  priya  ";
const pretty = name.trim()[0].toUpperCase() + name.trim().slice(1).toLowerCase();
console.log(pretty);                                          // "Priya"
```

> [!tip]
> Clean **both sides** of a comparison: the user's text and the data. Search, login emails, coupon codes and tags all need it.

**→ Challenge: Clean the Search**

### Lab 8.3 — Patterns With Regular Expressions

A **regular expression** (regex) describes a pattern of text, between `/` slashes.

```js
const phone = /^[6-9]\d{9}$/;                        // Indian mobile: 10 digits, starts 6–9
console.log(phone.test("9840012345"), phone.test("12345"));   // true false

const raw = "98400-12345";
console.log(raw.replace(/\D/g, ""));                 // remove everything that isn't a digit

const pin = /^\d{6}$/;
console.log(pin.test("600001"));

const msg = "Order 101 and 205 are ready";
console.log(msg.match(/\d+/g));                      // ["101", "205"]

const date = "2026-01-14".match(/(\d{4})-(\d{2})-(\d{2})/);
console.log(date[1], date[2], date[3]);              // capture groups: year month day
```

| Piece | Means | Piece | Means |
|---|---|---|---|
| `\d` | a digit | `^` / `$` | start / end of the text |
| `\D` | not a digit | `{9}` | exactly 9 times |
| `\s` | a space | `+` | one or more |
| `\w` | letter, digit or `_` | `[6-9]` | one of these |
| `g` flag | all matches | `i` flag | ignore case |

> [!mistake]
> **Forgetting `^…$`:** `/\d{6}/` also matches "1234567" (it contains 6 digits). Anchor patterns that must match the **whole** text.
> **Regex for everything:** emails and HTML are too complex for a simple regex. Use `<input type="email">` and real parsers.

**→ Challenge: Valid Mobile Number**

### Lab 8.4 — Formatting Numbers and Money

```js
const amount = 125000.5;
console.log(amount.toFixed(2));                       // "125000.50": text, 2 decimals
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
console.log(inr.format(amount));                      // ₹1,25,000.50 (lakh grouping!)
console.log(new Intl.NumberFormat("en-IN").format(1234567));       // 12,34,567
console.log(new Intl.NumberFormat("en-US").format(1234567));       // 1,234,567
console.log(new Intl.NumberFormat("en-IN", { style: "percent" }).format(0.18));   // 18%
console.log(new Intl.NumberFormat("en-IN", { notation: "compact" }).format(2500000));  // 25L

const paise = 1250;                                   // store money as whole paise…
console.log(inr.format(paise / 100));                 // …format only to show it
```

| Need | Use |
|---|---|
| show ₹ with Indian commas | `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })` |
| fixed decimals for display | `toFixed(2)` (returns text) |
| compact (25L, 1.2K) | `notation: "compact"` |
| calculate money | whole paise, then divide when displaying |

> [!mistake]
> **Doing maths on `toFixed` results:** `(1.5).toFixed(2) + 1` is `"1.501"` (text!). Format last.

**→ Challenge: Format the Bill in Rupees**

### Lab 8.5 — `Math` and Random Numbers

```js
console.log(Math.round(4.5), Math.floor(4.9), Math.ceil(4.1), Math.trunc(-4.9));   // 5 4 5 -4
console.log(Math.abs(-7), Math.min(3, 1, 2), Math.max(...[3, 9, 4]));
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
console.log(clamp(120, 0, 100));                       // 100

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;   // min..max
console.log(randomInt(1, 6));                          // a dice roll
const roundTo = (n, step) => Math.round(n / step) * step;
console.log(roundTo(37, 5));                           // 35: round to the nearest ₹5
```

> [!mistake]
> **`Math.random()` for passwords or tokens:** it's not secure. Use `crypto.getRandomValues` or `crypto.randomUUID()`.

**→ Challenge: Spot the Bug: The Unfair Lucky Draw**

### Lab 8.6 — Dates and Times

```js
const pongal = new Date(2027, 0, 14);         // year, MONTH (0 = January!), day
const today = new Date(2027, 0, 4);
console.log(pongal.getFullYear(), pongal.getMonth(), pongal.getDate(), pongal.getDay());   // 2027 0 14 4(Thu)

const DAY = 24 * 60 * 60 * 1000;
const daysLeft = Math.round((pongal - today) / DAY);    // dates subtract as milliseconds
console.log(`Pongal offer ends in ${daysLeft} days`);

const f = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
console.log(f.format(pongal));                           // Thursday, 14 January 2027
console.log(new Date("2027-01-14").toISOString());       // a standard text form for servers
console.log(new Date(2027, 0, 31 + 1).getDate());        // 1: dates roll over to Feb 1
```

| Need | Code |
|---|---|
| now | `new Date()` |
| a date | `new Date(2027, 0, 14)` (months from 0) or `new Date("2027-01-14")` |
| difference in days | `Math.round((d2 - d1) / 86400000)` |
| show nicely | `Intl.DateTimeFormat("en-IN", { … })` |
| send to a server | `date.toISOString()` |

> [!mistake]
> **Month 1 is February.** `new Date(2027, 1, 14)` is 14 Feb. **Time zones:** `new Date("2027-01-14")` is midnight UTC, which is 5:30 AM in India. For serious date work, keep everything in UTC and format at the end.

> [!ivlothaan]
> String methods return new strings: slice, split, join, replace, trim. Clean input before comparing. Regex for patterns (`^`, `$`, `\d`, `{n}`). Format money with `Intl.NumberFormat("en-IN")`, calculate in paise. Dates: months start at 0, subtract to get milliseconds, format with `Intl.DateTimeFormat`.

**→ Challenge: Days Until the Offer Ends**

**→ Challenge: Predict: Which Month Is It?**

---

## Chapter 9 — The DOM: JavaScript Meets the Page

> [!story]
> Kavi wants to change "Today's special" every morning without editing the HTML file, show "OPEN" or "CLOSED" in the right colour, and build the menu from his price list. JavaScript can reach into the page, find any element and change it. The page, as JavaScript sees it, is a tree of objects called the **DOM** (Document Object Model).

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Finding Elements | 9.1 |
| Changing Text, Attributes, Classes and Styles | 9.2 |
| Creating, Inserting and Removing | 9.3 |
| Render the Page From Data | 9.4 |
| `innerHTML` vs `textContent`: Safety | 9.5 |
| Moving Around the Tree, and Sizes | 9.6 |

### Lab 9.1 — Finding Elements

`document.querySelector` takes the **same selectors as CSS** and returns the first match:

```html
<h1 id="title">Kavi Tea Kadai</h1>
<ul class="menu">
  <li data-price="12">Tea</li>
  <li data-price="15">Coffee</li>
  <li data-price="10">Vada</li>
</ul>
<script>
  const title = document.querySelector("#title");           // first match, or null
  const items = document.querySelectorAll(".menu li");       // ALL matches (a NodeList)
  console.log(title.textContent, items.length);

  items.forEach(li => console.log(li.textContent));          // NodeList has forEach
  const names = [...items].map(li => li.textContent);        // spread → real array for map/filter
  console.log(names);

  const cheap = document.querySelector('[data-price="10"]');   // any CSS selector works
  console.log(cheap.closest("ul").className);                  // closest: nearest ancestor that matches
</script>
```

| Method | Returns | Use |
|---|---|---|
| `querySelector(sel)` | first match or `null` | one element |
| `querySelectorAll(sel)` | NodeList (maybe empty) | many elements |
| `getElementById("id")` | element or `null` | fastest for ids (no `#`) |
| `el.closest(sel)` | nearest ancestor matching | "which card was clicked?" (Chapter 10) |
| `el.querySelector(sel)` | search inside `el` only | parts of one component |

> [!mistake]
> **`null` errors:** `document.querySelector("#titel").textContent` → `Cannot read properties of null`. Check the selector, and that the script runs after the HTML (`defer`).
> **Treating a NodeList like an array:** it has `forEach` but no `map`. Use `[...list]`.

**→ Challenge: Predict: What Does querySelectorAll Return?**

### Lab 9.2 — Changing Text, Attributes, Classes and Styles

```html
<style>.open { color: #166534; } .closed { color: #b3261e; } .big { font-size: 1.5rem; }</style>
<p id="status" class="big">Checking…</p>
<img id="pic" alt="" width="60" height="60">
<a id="map" href="#">Find us</a>
<button id="order" data-item="tea" data-price="12">Order</button>
<script>
  const status = document.querySelector("#status");
  const hour = 20;
  const isOpen = hour >= 6 && hour < 22;
  status.textContent = isOpen ? "OPEN" : "CLOSED";          // text
  status.classList.add(isOpen ? "open" : "closed");          // classes: let CSS do the looks
  status.classList.toggle("big", isOpen);                    // on/off by a condition

  const pic = document.querySelector("#pic");
  pic.src = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'><circle cx='30' cy='30' r='28' fill='peru'/></svg>";
  pic.alt = "Kavi's logo";                                   // properties
  document.querySelector("#map").setAttribute("href", "https://maps.google.com");

  const btn = document.querySelector("#order");
  console.log(btn.dataset.item, Number(btn.dataset.price));  // data-* attributes
  btn.style.padding = "8px 16px";                            // inline style (prefer classes)
</script>
```

| Change | Code | Note |
|---|---|---|
| text | `el.textContent = "…"` | safe for any text |
| classes | `classList.add / remove / toggle / contains` | best way to change looks |
| attributes | `el.src`, `el.href`, `setAttribute(name, value)` | `getAttribute` to read |
| data | `el.dataset.price` ↔ `data-price` | store small facts on elements |
| style | `el.style.color = "red"` | only for values computed in JS |
| form values | `input.value`, `checkbox.checked` | Chapter 10 |

**→ Challenge: Change Today's Special**

**→ Challenge: Open or Closed Sign**

**→ Challenge: Prices From data- Attributes**

### Lab 9.3 — Creating, Inserting and Removing

```html
<ul id="menu"><li>Tea</li></ul>
<p id="msg">Old message</p>
<script>
  const menu = document.querySelector("#menu");
  const li = document.createElement("li");    // 1. make
  li.textContent = "Coffee";                  // 2. fill
  li.className = "new";
  menu.append(li);                            // 3. put it at the end
  menu.prepend(Object.assign(document.createElement("li"), { textContent: "Water" }));   // at the start

  const note = document.createElement("small");
  note.textContent = " (fresh)";
  li.append(note);                            // elements inside elements

  document.querySelector("#msg").remove();    // delete from the page
  console.log(menu.children.length);          // 3
  // menu.replaceChildren();                  // empty it completely
</script>
```

| Method | Does |
|---|---|
| `document.createElement("li")` | a new element (not on the page yet) |
| `parent.append(a, b, "text")` | add at the end |
| `parent.prepend(x)` | add at the start |
| `el.before(x)` / `el.after(x)` | next to `el` |
| `el.remove()` | delete |
| `parent.replaceChildren(...items)` | swap all children (or empty it) |

**→ Challenge: Change the Menu Board**

### Lab 9.4 — Render the Page From Data

The professional pattern: keep the **data** in JavaScript, and write one `render()` function that draws the page from it. Change the data → call `render()` again.

```html
<ul id="menu"></ul>
<p>Items: <b id="count"></b></p>
<script>
  const menu = [
    { name: "Masala tea", price: 12, soldOut: false },
    { name: "Filter coffee", price: 15, soldOut: true },
    { name: "Medu vada", price: 10, soldOut: false }
  ];

  function render() {
    const list = document.querySelector("#menu");
    const rows = menu.map(item => {
      const li = document.createElement("li");
      li.textContent = `${item.name} · ₹${item.price}`;
      if (item.soldOut) li.append(" (sold out)");
      return li;
    });
    list.replaceChildren(...rows);              // redraw in one step
    document.querySelector("#count").textContent = menu.filter(i => !i.soldOut).length;
  }

  render();
  menu.push({ name: "Bajji", price: 15, soldOut: false });   // the data changes…
  render();                                                  // …draw again
</script>
```

> [!analogy] The menu board and the notebook
> The notebook (data) is the truth. The board (DOM) is just a copy drawn from it. Never read prices back from the board; update the notebook, then redraw. This is exactly how React works.

**→ Challenge: Build the Menu from Data**

### Lab 9.5 — `innerHTML` vs `textContent`: Safety

```html
<div id="a"></div>
<div id="b"></div>
<script>
  const typed = 'Mani <img src=x onerror="alert(\'hacked\')">';   // what a user might type
  document.querySelector("#a").textContent = typed;   // SAFE: shown as plain text
  // document.querySelector("#b").innerHTML = typed;  // DANGER: the img runs the attacker's code
  document.querySelector("#b").innerHTML = "<b>Bold</b> from YOUR OWN fixed HTML is fine";
</script>
```

| Use | When |
|---|---|
| `textContent` | anything that came from a user, a URL or a server |
| `createElement` + `textContent` | building elements from data |
| `innerHTML` | only for fixed HTML you wrote yourself |

> [!mistake]
> **`innerHTML` with user data** is a cross-site scripting (XSS) hole: an attacker's script runs on your site with your users' logins. It is one of the most common real security bugs.

**→ Challenge: Show the Name Safely**

### Lab 9.6 — Moving Around the Tree, and Sizes

```html
<div class="card" id="c1">
  <h3>Tea</h3>
  <p>₹12</p>
  <button>Add</button>
</div>
<script>
  const btn = document.querySelector("#c1 button");
  const card = btn.closest(".card");                  // up to the nearest .card
  console.log(card.id, btn.parentElement.tagName);
  console.log(card.children.length, card.firstElementChild.textContent);
  console.log(btn.previousElementSibling.textContent);   // the <p>
  const box = card.getBoundingClientRect();            // size and position on screen
  console.log(Math.round(box.width) > 0);
  // card.scrollIntoView({ behavior: "smooth" });       // scroll to it
</script>
```

> [!ivlothaan]
> Find with `querySelector` (one) or `querySelectorAll` (many). Change with `textContent`, `classList`, properties and `dataset`. Make with `createElement` + `append`, delete with `remove()`. Keep data in JS and `render()` the page from it. Never put user text in `innerHTML`.

**→ Challenge: Which Card Is It In?**

---

## Chapter 10 — Events and Forms

> [!story]
> Finally, the "Order now" button. Kavi wants: click → the count goes up. Type a name → submit → the order appears in the list. Tap "Remove" on any order → it disappears. Code that waits for the user is driven by **events**.

> [!analogy] The shop bell
> `addEventListener` is like telling Kavi: "**when** the bell rings, go to the counter". He doesn't stand at the counter all day. He waits, and reacts when it happens.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Listening for Clicks | 10.1 |
| The Event Object | 10.2 |
| Event Delegation: One Listener for Many Items | 10.3 |
| Forms: Submit, Read and Validate | 10.4 |
| Keyboard and Accessibility | 10.5 |
| Common Event Patterns | 10.6 |

### Lab 10.1 — Listening for Clicks

Click the buttons in the preview:

```html
<p>Teas sold today: <span id="count">0</span></p>
<button id="add">+1 tea</button>
<button id="reset">Reset</button>
<script>
  let count = 0;
  const shown = document.querySelector("#count");

  function update() { shown.textContent = count; }

  document.querySelector("#add").addEventListener("click", () => {
    count++;            // 1. change the data
    update();           // 2. show it
  });
  document.querySelector("#reset").addEventListener("click", () => { count = 0; update(); });
</script>
```

| Part | Example |
|---|---|
| the element | `button` |
| the event name | `"click"` (no "on") |
| the handler | a function the browser calls each time |
| remove it later | `el.removeEventListener("click", sameFunction)` |
| run only once | `addEventListener("click", fn, { once: true })` |

> [!mistake]
> **`addEventListener("click", update())`** calls `update` immediately and passes its result. Pass the function: `update`, or `() => update()`.
> **`onclick="…"` in HTML:** mixes JS into HTML and allows only one handler. Use `addEventListener`.

**→ Challenge: Tea Counter**

### Lab 10.2 — The Event Object

The browser passes an **event object** to your handler with details about what happened.

```html
<button id="b" data-item="Tea">Order tea</button>
<input id="search" placeholder="Type and watch the console">
<script>
  document.querySelector("#b").addEventListener("click", (event) => {
    console.log(event.type);                    // "click"
    console.log(event.target.dataset.item);     // the element that was clicked: "Tea"
    console.log(event.clientX, event.clientY);  // where the mouse was
  });
  document.querySelector("#search").addEventListener("keydown", (e) => {
    console.log(e.key);                         // "a", "Enter", "Escape"…
    if (e.key === "Escape") e.target.value = "";
  });
</script>
```

| Event | Fires when | Use |
|---|---|---|
| `click` | clicked, tapped, or Enter/Space on a button | buttons, links, cards |
| `input` | the value changes (every key) | live search, character counters |
| `change` | value committed (select, checkbox, blur) | dropdowns, toggles |
| `submit` | a form is submitted | orders, logins |
| `keydown` | a key goes down | shortcuts, Escape to close |
| `focus` / `blur` | an element gets / loses focus | showing help text |
| `DOMContentLoaded` | HTML is ready | starting your app (or use `defer`) |

**→ Challenge: Ask the Event**

### Lab 10.3 — Event Delegation: One Listener for Many Items

Events **bubble** up from the clicked element to its parents. So one listener on the list can handle every button inside it, even buttons added later.

```html
<ul id="orders">
  <li>Mani: Tea <button class="remove">Remove</button></li>
  <li>Priya: Vada <button class="remove">Remove</button></li>
</ul>
<button id="add">Add an order</button>
<script>
  const list = document.querySelector("#orders");

  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".remove");    // was a Remove button (or inside one) clicked?
    if (!btn) return;                            // clicked something else: ignore
    btn.closest("li").remove();
  });

  document.querySelector("#add").addEventListener("click", () => {
    const li = document.createElement("li");
    li.innerHTML = 'Ravi: Coffee <button class="remove">Remove</button>';   // fixed HTML: safe
    list.append(li);                             // works with the same single listener!
  });
</script>
```

| Why delegate | |
|---|---|
| items added later | work automatically |
| 1 listener instead of 1000 | less memory, faster |
| `e.target.closest(sel)` | finds the button even if you clicked an icon inside it |

**→ Challenge: Remove Any Order**

**→ Challenge: Predict: Which Element Is e.target?**

### Lab 10.4 — Forms: Submit, Read and Validate

```html
<form id="order" novalidate>
  <label for="name">Name</label>
  <input id="name" required minlength="2">
  <label for="qty">Glasses</label>
  <input id="qty" type="number" min="1" value="1">
  <label><input id="parcel" type="checkbox"> Parcel</label>
  <button>Order</button>
  <p id="error" role="alert"></p>
</form>
<ul id="orders"></ul>
<script>
  const form = document.querySelector("#order");
  form.addEventListener("submit", (event) => {
    event.preventDefault();                               // 1. don't reload the page!
    const name = form.elements.name.value.trim();         // 2. read (and clean) values
    const qty = Number(form.elements.qty.value);          //    numbers come as text
    const parcel = form.elements.parcel.checked;
    const error = document.querySelector("#error");
    if (name.length < 2 || qty < 1) {                     // 3. validate
      error.textContent = "Please enter a name and at least 1 glass.";
      return;
    }
    error.textContent = "";
    const li = document.createElement("li");              // 4. use the data
    li.textContent = `${name}: ${qty} tea${parcel ? " (parcel)" : ""}`;
    document.querySelector("#orders").append(li);
    form.reset();                                         // 5. clear the form
    form.elements.name.focus();
  });
</script>
```

| Step | Code |
|---|---|
| stop the reload | `event.preventDefault()` |
| text value | `input.value.trim()` |
| number value | `Number(input.value)` or `input.valueAsNumber` |
| checkbox | `checkbox.checked` |
| all fields at once | `Object.fromEntries(new FormData(form))` |
| browser's own checks | `form.checkValidity()`, `required`, `min`, `pattern` |
| clear | `form.reset()` |

> [!mistake]
> **Forgetting `preventDefault()`:** the page reloads and your new item vanishes.
> **Listening to the button's click instead of the form's `submit`:** pressing Enter in a field won't work.
> **Validating only in JavaScript:** a server must check again. Browser checks are for the user's convenience, not security.

**→ Challenge: Take the Order**

**→ Challenge: Validate Before Adding**

### Lab 10.5 — Keyboard and Accessibility

Everything you can do with a mouse must work with a keyboard.

```html
<button id="real">I'm a real button</button>
<div id="fake" class="fake">I'm a div pretending</div>
<script>
  document.querySelector("#real").addEventListener("click", () => console.log("button: works with mouse, Tab + Enter, Space, screen readers"));
  document.querySelector("#fake").addEventListener("click", () => console.log("div: mouse only!"));

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
      e.preventDefault();
      console.log("Shortcut: focus the search box");
    }
  });
</script>
```

| Do | Don't |
|---|---|
| `<button>` for actions, `<a href>` for navigation | `click` handlers on `<div>`/`<span>` |
| move focus to new content (a dialog, an error) | leave keyboard users lost |
| `Escape` closes dialogs and menus | trap focus with no way out |
| announce updates with `role="status"`/`"alert"` | change things silently |

**→ Challenge: Close It With Escape**

### Lab 10.6 — Common Event Patterns

```html
<input id="search" placeholder="Search the menu">
<p id="out"></p>
<a id="link" href="https://example.com">A link we handle ourselves</a>
<script>
  const menu = ["Masala tea", "Ginger tea", "Filter coffee", "Medu vada"];
  const out = document.querySelector("#out");
  document.querySelector("#search").addEventListener("input", (e) => {    // live search
    const q = e.target.value.trim().toLowerCase();
    out.textContent = menu.filter(m => m.toLowerCase().includes(q)).join(", ") || "No match";
  });
  document.querySelector("#link").addEventListener("click", (e) => {
    e.preventDefault();                       // stop the default action (following the link)
    console.log("Handled in JS instead");
  });
  out.addEventListener("click", (e) => e.stopPropagation());   // stop bubbling (use rarely)
</script>
```

> [!ivlothaan]
> `el.addEventListener("event", handler)`: change the data, then update the page. The handler gets an event object (`e.target`, `e.key`). Delegate: one listener on the parent + `e.target.closest()`. Forms: listen to `submit`, `preventDefault()`, read, clean, validate, then use. Use real buttons so the keyboard works.

**→ Challenge: Live Menu Search**

---

## Chapter 11 — Asynchronous JavaScript

> [!story]
> Kavi's menu now lives on a server, so he can change it from his phone. But asking a server takes time: maybe half a second, maybe it fails. If JavaScript just stood and waited, the whole page would freeze, like Kavi refusing to serve anyone while the milk boils. **Async** code starts the slow job, keeps serving, and comes back when the job is done.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| One Cook, Many Orders: The Event Loop | 11.1 |
| Timers: `setTimeout` and `setInterval` | 11.2 |
| Callbacks and Why We Moved On | 11.3 |
| Promises: A Token for a Future Value | 11.4 |
| `async` / `await`: Async Code That Reads Like a Recipe | 11.5 |
| Many at Once: `Promise.all` and Friends | 11.6 |

### Lab 11.1 — One Cook, Many Orders: The Event Loop

JavaScript has **one** thread: it does one thing at a time. Slow jobs (timers, network, clicks) are handed to the browser, and their callbacks wait in queues until the current code finishes.

```text
 Call stack (now)          Browser (Web APIs)          Queues (waiting to run)
 ┌──────────────┐          timers, fetch, events       microtasks: promise callbacks  ← first
 │ your code    │  ──────▶ do the slow work     ──────▶ tasks: setTimeout, clicks     ← then one
 └──────────────┘                                      
        ▲                                                       │
        └──────────── Event loop: "stack empty? run the next queued callback" ◀───┘
```

```js
console.log("1: order taken");
setTimeout(() => console.log("4: timer (task queue)"), 0);
Promise.resolve().then(() => console.log("3: promise (microtask queue)"));
console.log("2: still serving");
// 1, 2, 3, 4: sync code first, then ALL microtasks, then one task
```

| Rule | Means |
|---|---|
| sync code runs to the end first | nothing interrupts it, even a 0 ms timer |
| microtasks (promises, `await`) next | all of them, before any timer |
| tasks (timers, events) one at a time | after each, microtasks run again |
| a long loop blocks everything | clicks and painting wait (Chapter 18) |

> [!mistake]
> **`setTimeout(fn, 0)` runs "immediately":** no, it runs after the current code and all promise callbacks.

**→ Challenge: Predict: The Late Timer**

### Lab 11.2 — Timers: `setTimeout` and `setInterval`

```js
const id = setTimeout(() => console.log("Tea is ready"), 1500);   // once, after 1.5 s
// clearTimeout(id);                                               // cancel it

let seconds = 3;
const timer = setInterval(() => {                                  // again and again
  console.log(`Shop opens in ${seconds}…`);
  seconds--;
  if (seconds === 0) {
    clearInterval(timer);                                          // always stop intervals
    console.log("Open!");
  }
}, 1000);
```

| Function | Use |
|---|---|
| `setTimeout(fn, ms)` | do once, later: hide a toast, retry after a delay |
| `setInterval(fn, ms)` | repeat: clocks, polling, slideshows |
| `clearTimeout(id)` / `clearInterval(id)` | cancel (debounce, leaving a page) |

> [!mistake]
> **Forgetting `clearInterval`:** it runs forever, even after the element is gone (a memory leak, Chapter 18).
> **Trusting the delay exactly:** `1000` means "at least 1000 ms", not exactly.

**→ Challenge: The Kettle Countdown**

### Lab 11.3 — Callbacks and Why We Moved On

The first async style: "call me back when you're done".

```js
function boilMilk(done) { setTimeout(() => done("milk boiled"), 300); }
function addTea(done) { setTimeout(() => done("tea added"), 300); }
function pour(done) { setTimeout(() => done("poured"), 300); }

boilMilk(a => {
  console.log(a);
  addTea(b => {
    console.log(b);
    pour(c => {
      console.log(c);                 // three steps = three levels deep…
    });
  });
});
```

Each step nests deeper ("callback hell"), and handling an error in each level is painful. **Promises** fix this.

**→ Challenge: Two Steps With Callbacks**

### Lab 11.4 — Promises: A Token for a Future Value

A **promise** is like the token Kavi gives you: "your tea isn't ready yet, but this token will become it". It is **pending**, then either **fulfilled** (with a value) or **rejected** (with an error).

```js
function makeTea(sugar) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (sugar > 3) reject(new Error("Too sweet!"));
      else resolve(`Tea with ${sugar} sugar`);
    }, 300);
  });
}

makeTea(1)
  .then(tea => { console.log(tea); return makeTea(2); })   // return a promise → chain it
  .then(tea => console.log(tea))
  .catch(err => console.log("Problem:", err.message))       // one catch for the whole chain
  .finally(() => console.log("Counter cleaned"));

makeTea(5).catch(err => console.log("Second order:", err.message));
```

| Part | Runs when |
|---|---|
| `.then(value => …)` | fulfilled |
| `.catch(err => …)` | rejected (anywhere earlier in the chain) |
| `.finally(() => …)` | either way (hide a spinner) |
| `Promise.resolve(x)` / `Promise.reject(e)` | an already-settled promise (great for tests) |

> [!mistake]
> **Not returning inside `.then`:** `.then(() => { makeTea(2); })` starts the tea but the chain doesn't wait for it. Return the promise.

**→ Challenge: Event loop ordering**

**→ Challenge: Event loop microtask ordering**

**→ Challenge: Predict: The Event Loop Order**

### Lab 11.5 — `async` / `await`: Async Code That Reads Like a Recipe

`await` pauses **this function** until the promise settles, without freezing the page. Errors become normal `try/catch`.

```js
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function serveOrder(name) {
  console.log(`Taking ${name}'s order`);
  await wait(300);                          // pause here, the page keeps running
  console.log(`Serving ${name}`);
  return `${name} served`;                  // an async function always returns a promise
}

async function main() {
  try {
    const result = await serveOrder("Mani");
    console.log(result);
    await Promise.reject(new Error("Out of milk"));
  } catch (err) {
    console.log("Caught:", err.message);
  } finally {
    console.log("Next customer");
  }
}
main();
console.log("This prints before 'Serving Mani'");   // main() didn't block us
```

| Write | Means |
|---|---|
| `async function f()` | f returns a promise; `await` allowed inside |
| `const x = await p` | wait for p, give me its value (or throw its error) |
| `try { await … } catch (e) {}` | handle async errors |
| top-level `await` | allowed in modules (`type="module"`) |

> [!mistake]
> **Forgetting `await`:** `const menu = getMenu();` gives you a pending promise, not the menu. `menu.length` is `undefined`.
> **`await` in `forEach`:** `forEach` doesn't wait. Use `for…of` with `await`, or `Promise.all`.

**→ Challenge: Load the Menu**

**→ Challenge: Wait, Then Serve**

**→ Challenge: Review: The Forgotten await**

### Lab 11.6 — Many at Once: `Promise.all` and Friends

```js
const wait = (ms, value, fail) => new Promise((res, rej) => setTimeout(() => fail ? rej(new Error(value)) : res(value), ms));

async function demo() {
  console.time("one by one");
  const a = await wait(300, "menu");
  const b = await wait(300, "offers");
  console.timeEnd("one by one");                  // ~600 ms: second waited for first

  console.time("together");
  const [menu, offers] = await Promise.all([wait(300, "menu"), wait(300, "offers")]);
  console.timeEnd("together");                    // ~300 ms: both at once
  console.log(menu, offers);

  const results = await Promise.allSettled([wait(100, "tea"), wait(100, "no milk", true)]);
  console.log(results.map(r => r.status));        // ["fulfilled", "rejected"]

  const fastest = await Promise.race([wait(200, "slow server"), wait(50, "fast server")]);
  console.log(fastest);
}
demo();
```

| Helper | Resolves when | Use |
|---|---|---|
| `Promise.all([...])` | all succeed (rejects on the first failure) | load menu + offers + user together |
| `Promise.allSettled([...])` | all finish, success or not | "send 20 messages, report which failed" |
| `Promise.race([...])` | the first one settles | timeouts |
| `Promise.any([...])` | the first success | try several mirrors/servers |

> [!ivlothaan]
> One thread: sync code first, then promise callbacks, then timers and events. Timers: `setTimeout`, `setInterval`, always clear. A promise is a token for a future value: `then` / `catch` / `finally`. `async`/`await` makes it read top to bottom, with `try/catch`. Independent jobs? `Promise.all` runs them together.

**→ Challenge: Load Everything at Once**

**→ Challenge: Some Messages Can Fail**

---

## Chapter 12 — Fetch and APIs

> [!story]
> Kavi's nephew builds a small server: it sends today's menu and accepts orders. Divya's page must **ask** the server for data, **send** orders to it, and stay friendly when the network is slow or the server says no. The browser's tool for this is `fetch`.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| What an API Is | 12.1 |
| `GET` With `fetch` and `res.ok` | 12.2 |
| Loading, Error and Empty States | 12.3 |
| Sending Data: `POST` JSON | 12.4 |
| Building URLs Safely | 12.5 |
| Timeouts, Cancelling and CORS | 12.6 |

### Lab 12.1 — What an API Is

An **API** is a set of URLs that send and receive data, usually as JSON. Your page sends an HTTP **request**; the server sends a **response** with a **status code**.

```text
Request:   GET  https://api.kavitea.example/menu?category=drinks
           Accept: application/json

Response:  200 OK
           Content-Type: application/json
           [{"id":1,"name":"Masala tea","price":12}, {"id":2,"name":"Filter coffee","price":15}]
```

| Method | Means | Example |
|---|---|---|
| `GET` | read | the menu, one order |
| `POST` | create | place an order |
| `PUT` / `PATCH` | replace / update | change the quantity |
| `DELETE` | remove | cancel an order |

| Status | Means | What your page does |
|---|---|---|
| `200`–`299` | success (201 = created) | show the data |
| `400` | bad request (your data is wrong) | show the server's message |
| `401` / `403` | not logged in / not allowed | send to login / hide the button |
| `404` | not found | "That item doesn't exist" |
| `429` | too many requests | wait, then retry |
| `500`–`599` | the server broke | "Something went wrong, try again" |

**→ Challenge: What Does the Status Say?**

### Lab 12.2 — `GET` With `fetch` and `res.ok`

Real code looks like the commented lines. The runnable example uses a **fake server** with the same shape, so it works anywhere:

```js
// A pretend server: answers like fetch does, after 300 ms
function fakeFetch(url) {
  const routes = { "/menu": [{ name: "Masala tea", price: 12 }, { name: "Vada", price: 10 }] };
  return new Promise(resolve => setTimeout(() => {
    const data = routes[url];
    resolve({ ok: !!data, status: data ? 200 : 404, json: async () => data ?? { error: "Not found" } });
  }, 300));
}

async function loadMenu(url) {
  // const res = await fetch(url);          ← the real thing
  const res = await fakeFetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);   // fetch does NOT throw on 404/500!
  return res.json();                                   // body → object (also a promise)
}

loadMenu("/menu").then(menu => console.log(menu.map(i => i.name)));
loadMenu("/menuu").catch(err => console.log("Failed:", err.message));
```

| Step | Code |
|---|---|
| send | `const res = await fetch(url)` |
| check | `if (!res.ok) throw new Error(...)` |
| read JSON | `const data = await res.json()` |
| read text | `await res.text()` |
| network down | `fetch` rejects → `catch` |

> [!mistake]
> **Not checking `res.ok`:** `fetch` only rejects when the network fails. A 404 or 500 "succeeds", and you try to show an error page as a menu.

**→ Challenge: Check the Response First**

**→ Challenge: Predict: fetch and a 404**

**→ Challenge: Review: The Unchecked Response**

### Lab 12.3 — Loading, Error and Empty States

Every screen that fetches data has four states. Show all of them.

```html
<button id="load">Load menu</button>
<button id="fail">Load (server down)</button>
<p id="state" role="status"></p>
<ul id="menu"></ul>
<script>
  const fakeFetch = (fail) => new Promise((res, rej) => setTimeout(() =>
    fail ? rej(new Error("Network error")) : res({ ok: true, json: async () => [{ name: "Tea" }, { name: "Vada" }] }), 600));

  async function show(fail) {
    const state = document.querySelector("#state");
    const list = document.querySelector("#menu");
    state.textContent = "Loading…";                 // 1. loading
    list.replaceChildren();
    try {
      const res = await fakeFetch(fail);
      const items = await res.json();
      if (items.length === 0) { state.textContent = "No items today."; return; }   // 2. empty
      list.replaceChildren(...items.map(i => Object.assign(document.createElement("li"), { textContent: i.name })));
      state.textContent = "";                       // 3. data
    } catch (err) {
      state.textContent = "Couldn't load the menu. Check your connection and try again.";   // 4. error
    }
  }
  document.querySelector("#load").addEventListener("click", () => show(false));
  document.querySelector("#fail").addEventListener("click", () => show(true));
</script>
```

| State | Show |
|---|---|
| loading | a spinner or "Loading…", disable the button |
| error | a human message + a retry button (never a blank page) |
| empty | "No orders yet" + what to do next |
| data | the content |

**→ Challenge: Loading, Error, Data**

### Lab 12.4 — Sending Data: `POST` JSON

```js
const order = { item: "Masala tea", qty: 2, parcel: true };

const options = {
  method: "POST",
  headers: { "Content-Type": "application/json" },   // tell the server it's JSON
  body: JSON.stringify(order)                          // objects must become text
};
console.log(options);

// Real code:
// const res = await fetch("https://api.kavitea.example/orders", options);
// if (!res.ok) throw new Error(`HTTP ${res.status}`);
// const saved = await res.json();     // usually the created order, with its new id
```

| Piece | Why |
|---|---|
| `method: "POST"` | default is GET |
| `Content-Type: application/json` | so the server parses the body as JSON |
| `body: JSON.stringify(data)` | the body must be text |
| `Authorization: "Bearer …"` | logged-in requests (tokens: Chapter 14) |

**→ Challenge: Send the Order as JSON**

### Lab 12.5 — Building URLs Safely

```js
const params = new URLSearchParams({ q: "masala tea", maxPrice: 20, veg: true });
console.log(`/menu?${params}`);                // /menu?q=masala+tea&maxPrice=20&veg=true

const url = new URL("https://api.kavitea.example/menu");
url.searchParams.set("q", "tea & coffee");     // & is encoded safely
url.searchParams.append("tag", "hot");
console.log(url.toString());

const fromPage = new URL("https://kavitea.example/shop?category=snacks&page=2");
console.log(fromPage.searchParams.get("category"), Number(fromPage.searchParams.get("page")));
```

> [!mistake]
> **Gluing user text into URLs:** `"/menu?q=" + text` breaks on `&`, `#` or spaces. Use `URLSearchParams`.

**→ Challenge: Build the Search URL**

### Lab 12.6 — Timeouts, Cancelling and CORS

```js
// Cancel a request that's no longer needed (the user typed again, or left the page)
const controller = new AbortController();
const slow = new Promise((resolve, reject) => {
  const t = setTimeout(() => resolve("menu"), 2000);
  controller.signal.addEventListener("abort", () => { clearTimeout(t); reject(new DOMException("Aborted", "AbortError")); });
});
setTimeout(() => controller.abort(), 300);
slow.catch(err => console.log(err.name));        // AbortError

// Real code: fetch(url, { signal: controller.signal })
// or a built-in timeout: fetch(url, { signal: AbortSignal.timeout(5000) })
```

| Problem | Fix |
|---|---|
| request hangs forever | `AbortSignal.timeout(5000)` |
| old search results arrive after new ones | abort the previous request |
| "blocked by CORS policy" | the **server** must allow your site (`Access-Control-Allow-Origin`); you can't fix it in the browser |
| API keys in front-end code | everyone can read them: keep secrets on a server |

> [!ivlothaan]
> `fetch(url)` → check `res.ok` → `await res.json()`. Wrap in `try/catch` for network errors. Show loading, error, empty and data states. POST with `method`, a JSON `Content-Type` and `JSON.stringify(body)`. Build URLs with `URLSearchParams`. Abort what you no longer need; CORS is fixed on the server.

**→ Challenge: Cancel the Old Search**

---

## Chapter 13 — Errors and Debugging

> [!story]
> A customer's saved cart is broken, and Kavi's whole order page goes blank. Another day, a total is wrong by ₹10 and nobody knows why. Divya learns two skills: write code that **fails politely**, and **find the cause** of a bug step by step instead of guessing.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Kinds of Errors and the Stack Trace | 13.1 |
| `try`, `catch`, `finally` | 13.2 |
| `throw`: Making Your Own Errors | 13.3 |
| Defensive Code | 13.4 |
| The Debugger and Console Tools | 13.5 |
| Errors in Async Code | 13.6 |

### Lab 13.1 — Kinds of Errors and the Stack Trace

```js
function total(cart) { return cart.reduce((s, i) => s + i.price, 0); }
function checkout(cart) { return total(cart); }

try {
  checkout(null);
} catch (err) {
  console.log(err.name);      // TypeError
  console.log(err.message);   // Cannot read properties of null (reading 'reduce')
  console.log(err.stack.split("\n").slice(0, 3).join("\n"));   // where: total ← checkout ← …
}
```

| Error | Usual cause |
|---|---|
| `SyntaxError` | invalid code (a missing bracket), or `JSON.parse` on bad text |
| `ReferenceError` | a name that doesn't exist (typo, wrong scope) |
| `TypeError` | the wrong kind of value: calling a non-function, `.x` on `null`/`undefined` |
| `RangeError` | a number out of range, too-deep recursion |

> [!tip]
> The **stack trace** lists the chain of calls, newest first. Find the first line that is **your** code: that's where to look.

**→ Challenge: Review: Read the Stack Trace**

### Lab 13.2 — `try`, `catch`, `finally`

```js
function readCart(text) {
  try {
    const cart = JSON.parse(text);              // may throw
    return Array.isArray(cart) ? cart : [];
  } catch (err) {
    console.log("Broken cart, starting fresh:", err.message);
    return [];                                  // recover with a safe value
  } finally {
    console.log("checked the cart");             // always runs
  }
}
console.log(readCart('["Tea"]'), readCart("{oops"), readCart(null));
```

| Use `try/catch` when | Don't |
|---|---|
| parsing data you don't control (JSON, URLs) | wrap every line "just in case" |
| network and storage calls | hide a bug you should fix |
| you can **recover** or show a message | catch and do nothing |

> [!mistake]
> **The silent catch:** `catch (e) {}` hides errors forever. At least log it, and tell the user something went wrong.

**→ Challenge: Always Close the Shutter**

**→ Challenge: Predict: Does finally Run?**

**→ Challenge: Review: The Swallowed Error**

### Lab 13.3 — `throw`: Making Your Own Errors

```js
class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function placeOrder(qty) {
  if (!Number.isInteger(qty)) throw new TypeError("qty must be a whole number");
  if (qty < 1) throw new ValidationError("qty", "Order at least 1 glass");
  if (qty > 50) throw new ValidationError("qty", "For more than 50, please call the shop");
  return `Order for ${qty} placed`;
}

for (const q of [2, 0, 80, 1.5]) {
  try {
    console.log(placeOrder(q));
  } catch (err) {
    if (err instanceof ValidationError) console.log(`Form error on ${err.field}: ${err.message}`);
    else console.log("Bug:", err.message);
  }
}
```

| Do | Why |
|---|---|
| `throw new Error("clear message")` | a stack trace and a message, not `throw "text"` |
| throw early on bad input | the error points at the real cause |
| custom error classes | handle form errors differently from bugs |

**→ Challenge: Throw a Helpful Error**

### Lab 13.4 — Defensive Code

```js
function deliveryCity(order) {
  return order?.customer?.address?.city ?? "Pick up at the shop";   // missing parts → a default
}
console.log(deliveryCity({ customer: { address: { city: "Madurai" } } }));
console.log(deliveryCity({}));
console.log(deliveryCity(null));

function lineTotal(price, qty) {
  if (typeof price !== "number" || Number.isNaN(price)) throw new TypeError("price must be a number");
  if (qty <= 0) return 0;              // guard clause: handle the odd case first, then the normal path
  return price * qty;
}
console.log(lineTotal(12, 3), lineTotal(12, 0));
```

| Technique | Example |
|---|---|
| optional chaining + default | `data?.items ?? []` |
| guard clauses | `if (!user) return;` at the top |
| validate at the edges | check input from forms, URLs, APIs, storage |
| `Number.isFinite(x)` | rejects `NaN` and `Infinity` |

**→ Challenge: Spot the Bug: The Broken Cart**

**→ Challenge: Parse the Price Safely**

### Lab 13.5 — The Debugger and Console Tools

`console.log` is a torch. The **debugger** is a pause button: it stops the code on a line so you can look at every variable.

```js
function bill(items) {
  let total = 0;
  for (const i of items) {
    // debugger;              ← remove the // and open DevTools: the code pauses here
    total += i.price * i.qty;
  }
  return total;
}
const items = [{ name: "Tea", price: 12, qty: 2 }, { name: "Vada", price: "10", qty: 1 }];
console.table(items);
console.assert(typeof items[1].price === "number", "Vada price is not a number!");
console.time("bill");
console.log(bill(items));     // "2410"?! the table and the assert showed why
console.timeEnd("bill");
```

| Tool | Use |
|---|---|
| breakpoint (click a line number in Sources) | pause and look at all variables |
| step over / into / out | walk through code one line at a time |
| Watch, Scope panels | values right now |
| `debugger;` | a breakpoint in code |
| `console.table`, `console.assert`, `console.time` | see data, check assumptions, measure |
| conditional breakpoint | pause only when `qty > 50` |

> [!tip]
> A debugging method: **reproduce** → **read** the error → **form a guess** → **check it** (breakpoint or log) → fix → test again. Change one thing at a time.

**→ Challenge: Pick the Tool: Order 4,812**

### Lab 13.6 — Errors in Async Code

```js
const getMenu = () => Promise.reject(new Error("Server is down"));

getMenu().catch(err => console.log("then/catch style:", err.message));

async function load() {
  try {
    await getMenu();                 // without await, try/catch can't catch it
  } catch (err) {
    console.log("async/await style:", err.message);
  }
}
load();

window.addEventListener("unhandledrejection", e => console.log("Nobody caught:", e.reason.message));
getMenu();                           // a promise with no catch → unhandledrejection
```

> [!ivlothaan]
> Read the error name, message and the first stack line in your code. `try/catch` where you can recover; never swallow errors silently. `throw new Error("clear message")` early on bad input. Guard with `?.`, `??` and guard clauses. Debug with breakpoints: reproduce, read, guess, check, fix.

**→ Challenge: Spot the Bug: The catch That Never Runs**

---

## Chapter 14 — Browser APIs and Storage

> [!story]
> Customers complain: "I added three teas, refreshed, and my cart was empty." "The search jumps around while I type." "The menu page is slow because of 200 photos." The browser has built-in tools for all of these: storage that survives a refresh, timers that calm busy events, and observers that load things only when needed.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| `localStorage`: Remember Things | 14.1 |
| Debounce and Throttle | 14.2 |
| `IntersectionObserver`: React When Things Come Into View | 14.3 |
| `requestAnimationFrame`: Smooth Animation in JS | 14.4 |
| URL, History and Clipboard | 14.5 |

### Lab 14.1 — `localStorage`: Remember Things

`localStorage` keeps **text** in the browser, per website, even after the tab is closed.

```js
const cart = [{ item: "Tea", qty: 2 }];

localStorage.setItem("cart", JSON.stringify(cart));       // save: objects → text

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) ?? []; // null if never saved
  } catch {
    return [];                                              // broken text → start fresh
  }
}
console.log(loadCart());

localStorage.setItem("visits", 5);
console.log(typeof localStorage.getItem("visits"));        // "string": everything is text
localStorage.removeItem("visits");
// localStorage.clear();                                   // remove everything for this site
```

| Storage | Lasts | Size | Use |
|---|---|---|---|
| `localStorage` | until cleared | ~5 MB | cart, theme, drafts, preferences |
| `sessionStorage` | until the tab closes | ~5 MB | a form wizard's steps |
| cookies | you set the expiry; sent to the server | ~4 KB | login sessions (set by the server) |
| IndexedDB | until cleared | large | offline data, files (PWA track) |

> [!mistake]
> **Storing login tokens or secrets in `localStorage`:** any script on the page (including one injected by XSS) can read it. Prefer `HttpOnly` cookies set by the server.
> **Forgetting it's text:** `getItem("count") + 1` gives `"51"`. Parse it.

**→ Challenge: Save and Load the Cart**

**→ Challenge: Predict: What Does localStorage Store?**

**→ Challenge: Predict: Where Should a Login Token Live?**

### Lab 14.2 — Debounce and Throttle

Some events fire **many times a second** (`input`, `scroll`, `resize`). Two patterns calm them down:

```js
function debounce(fn, ms) {             // run only after things go quiet for ms
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function throttle(fn, ms) {             // run at most once every ms
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= ms) { last = now; fn(...args); }
  };
}

const search = debounce(q => console.log("search for:", q), 300);
"masala".split("").forEach((_, i, a) => setTimeout(() => search(a.slice(0, i + 1).join("")), i * 50));
// prints once: "search for: masala"

const onScroll = throttle(() => console.log("checked scroll position"), 200);
for (let i = 0; i < 10; i++) setTimeout(onScroll, i * 50);   // prints ~3 times, not 10
```

| Pattern | Use when | Examples |
|---|---|---|
| debounce | you only care about the **final** value | search-as-you-type, autosave, resize-then-layout |
| throttle | you need **regular** updates while it continues | scroll progress bar, infinite scroll, dragging |

**→ Challenge: Broken debounce**

**→ Challenge: Write debounce**

**→ Challenge: Predict: Debounce or Throttle?**

### Lab 14.3 — `IntersectionObserver`: React When Things Come Into View

```html
<style>
  .box { height: 120px; margin: 16px 0; background: #eee; opacity: .2; transition: opacity .4s; display: grid; place-items: center; }
  .box.seen { opacity: 1; background: #fde68a; }
  @media (prefers-reduced-motion: reduce) { .box { transition: none; } }
</style>
<p>Scroll down inside the preview ↓</p>
<div class="box">Tea</div><div class="box">Coffee</div><div class="box">Vada</div><div class="box">Bajji</div><div class="box">Bun</div>
<script>
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("seen");
        observer.unobserve(entry.target);      // only once
      }
    }
  }, { threshold: 0.5 });                       // half visible
  document.querySelectorAll(".box").forEach(b => observer.observe(b));
</script>
```

| Use | How |
|---|---|
| lazy-load images | set `img.src` when it's near the screen (or just use `loading="lazy"`) |
| infinite scroll | observe a "sentinel" at the bottom; load more when it appears |
| reveal animations | add a class when visible |
| "did they read it?" analytics | observe the end of an article |

> [!mistake]
> **Checking `getBoundingClientRect()` on every scroll event:** it's slow and forces layout. Observers do it efficiently.

**→ Challenge: Show the Cards Once**

### Lab 14.4 — `requestAnimationFrame`: Smooth Animation in JS

```html
<p>Total sales today: ₹<b id="n">0</b></p>
<script>
  function countUp(el, to, ms) {
    const start = performance.now();
    function frame(now) {
      const progress = Math.min(1, (now - start) / ms);
      el.textContent = Math.round(to * progress).toLocaleString("en-IN");
      if (progress < 1) requestAnimationFrame(frame);   // ask for the next frame
    }
    requestAnimationFrame(frame);
  }
  countUp(document.querySelector("#n"), 125000, 1200);
</script>
```

| Why `requestAnimationFrame` | |
|---|---|
| runs right before the screen repaints | smooth, no wasted frames |
| pauses in background tabs | saves battery |
| use time, not frame count | same speed on 60 Hz and 120 Hz screens |

> [!tip]
> For most animations, **CSS** transitions are simpler and faster. Use `requestAnimationFrame` for things CSS can't do: counters, canvas, games, drag.

**→ Challenge: Count Up to Today's Sales**

### Lab 14.5 — URL, History and Clipboard

```js
const url = new URL("https://kavitea.example/menu?category=snacks&sort=price");
console.log(url.pathname, url.searchParams.get("category"));

// Change the address bar without reloading (single-page apps do this):
// history.pushState({}, "", "/menu?category=drinks");
// window.addEventListener("popstate", () => render());     // Back button

// Copy text (must be triggered by a user action, on https):
// await navigator.clipboard.writeText("KAVI10");

console.log(navigator.language, navigator.onLine);
console.log(crypto.randomUUID());                         // a unique id for new orders
```

| API | Use |
|---|---|
| `location`, `new URL(location.href)` | read filters from the URL (shareable links) |
| `history.pushState` + `popstate` | change the URL in single-page apps |
| `navigator.clipboard` | "Copy coupon code" buttons |
| `navigator.onLine` + `online`/`offline` events | "You are offline" banners |
| `crypto.randomUUID()` | unique ids |
| `navigator.geolocation`, Notifications… | ask permission first; PWA track |

> [!ivlothaan]
> `localStorage` keeps text forever: `JSON.stringify` to save, `JSON.parse` in a `try` to load; no secrets. Debounce for "final value", throttle for "regular updates". `IntersectionObserver` instead of scroll maths. `requestAnimationFrame` for JS animation. The URL can hold state that users share.

**→ Challenge: Read the Filters From the URL**

---

## Chapter 15 — Modules and Classes

> [!story]
> Divya's `app.js` is now 1,400 lines: cart code, menu code, form code and helpers all tangled together. Finding anything takes ages. She splits it into **modules** (one file per job) and uses **classes** to make many similar things, like one `Order` blueprint for hundreds of orders.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| ES Modules: One File, One Job | 15.1 |
| Classes: A Blueprint for Objects | 15.2 |
| Private Fields and Validation | 15.3 |
| Inheritance: `extends` and `super` | 15.4 |
| `this`: Who Called Me? | 15.5 |
| Under the Hood: Prototypes | 15.6 |

### Lab 15.1 — ES Modules: One File, One Job

A module is a file that **exports** what others may use and **imports** what it needs. (Multi-file examples are shown as text; your editor and Vite run them for real.)

```text
// money.js
export const GST = 0.05;
export function rupees(paise) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(paise / 100);
}
export default function addGst(paise) { return Math.round(paise * (1 + GST)); }

// cart.js
import addGst, { rupees, GST } from "./money.js";   // default + named
import * as money from "./money.js";                 // everything, as an object
export function cartTotal(items) { return addGst(items.reduce((s, i) => s + i.paise, 0)); }

// index.html
<script type="module" src="./main.js"></script>       // modules are deferred automatically
```

| Syntax | Means |
|---|---|
| `export function f()` / `export const x` | a named export |
| `export default …` | the main thing of the file (one per file) |
| `import { f, x } from "./file.js"` | named imports (exact names) |
| `import anyName from "./file.js"` | the default export |
| `import { f as format }` | rename |
| `await import("./big.js")` | load later, only when needed (code splitting) |

> [!mistake]
> **Missing `.js` or `./`** in browser imports: `import x from "money"` fails without a bundler. Write `"./money.js"`.
> **Opening the file with `file://`:** modules need a server (Vite: `npm run dev`).

**→ Challenge: Predict: Named or Default Import?**

### Lab 15.2 — Classes: A Blueprint for Objects

```js
class Order {
  static nextId = 1;                 // shared by all orders
  status = "new";                    // a field with a default

  constructor(customer, items = []) {
    this.id = Order.nextId++;
    this.customer = customer;
    this.items = items;
  }

  add(name, price, qty = 1) {        // a method
    this.items.push({ name, price, qty });
    return this;                     // allows chaining
  }

  get total() {                      // a getter: used like a property
    return this.items.reduce((s, i) => s + i.price * i.qty, 0);
  }
}

const a = new Order("Mani").add("Tea", 12, 2).add("Vada", 10);
const b = new Order("Priya").add("Coffee", 15);
console.log(a.id, a.customer, a.total, a.status);   // 1 Mani 34 new
console.log(b.id, b.total, a instanceof Order);     // 2 15 true
```

| Part | Example | Use |
|---|---|---|
| `constructor(...)` | sets up each new object | required data |
| fields | `status = "new"` | defaults |
| methods | `add() {}` | behaviour |
| `get total()` | computed value | totals, full names |
| `static` | `Order.nextId` | belongs to the class, not each object |
| `new Order(...)` | make one | |

**→ Challenge: A Cart Class**

### Lab 15.3 — Private Fields and Validation

```js
class Wallet {
  #balance = 0;                          // # = private: only code inside the class can touch it

  deposit(amount) {
    if (amount <= 0) throw new RangeError("Deposit must be positive");
    this.#balance += amount;
  }
  pay(amount) {
    if (amount > this.#balance) throw new Error("Not enough balance");
    this.#balance -= amount;
  }
  get balance() { return this.#balance; }   // read-only from outside
}

const w = new Wallet();
w.deposit(100);
w.pay(36);
console.log(w.balance);       // 64
w.balance = 1000000;          // ignored: there is no setter
console.log(w.balance);       // 64
// w.#balance                 // SyntaxError outside the class
```

> [!tip]
> Private fields protect **rules** (a balance can't go negative). Everything must go through methods that check them.

**→ Challenge: A Wallet With a Private Balance**

### Lab 15.4 — Inheritance: `extends` and `super`

```js
class Order {
  constructor(customer) { this.customer = customer; this.items = []; }
  add(name, price) { this.items.push({ name, price }); return this; }
  get total() { return this.items.reduce((s, i) => s + i.price, 0); }
  describe() { return `${this.customer}: ₹${this.total}`; }
}

class ParcelOrder extends Order {
  constructor(customer, address) {
    super(customer);                  // run Order's constructor first
    this.address = address;
  }
  get total() { return super.total + 10; }                       // parcel charge
  describe() { return `${super.describe()} → ${this.address}`; }  // extend, don't copy
}

const p = new ParcelOrder("Ravi", "Anna Nagar").add("Tea", 12).add("Bun", 8);
console.log(p.describe(), p instanceof Order);
```

> [!mistake]
> **Deep inheritance trees** (Animal → Pet → Dog → Puppy…) get hard to change. Prefer small classes and composition (an object that *has* a helper rather than *is* one).

**→ Challenge: Parcel Orders Cost More**

### Lab 15.5 — `this`: Who Called Me?

`this` is decided by **how a function is called**, not where it's written. Arrow functions don't have their own `this`; they use the surrounding one.

```js
const counter = {
  count: 0,
  inc() { this.count++; return this.count; }
};
console.log(counter.inc());            // 1: called as counter.inc → this = counter

const inc = counter.inc;
try { console.log("plain call:", inc()); } catch (e) { console.log("Lost this:", e.message); }   // NaN, or a TypeError in modules: this is lost

const bound = counter.inc.bind(counter);   // fix 1: bind
console.log(bound());                      // 2

class Timer {
  seconds = 0;
  start() {
    setTimeout(() => {                     // fix 2: arrow keeps start()'s this
      this.seconds++;
      console.log("Timer seconds:", this.seconds);
    }, 100);
  }
}
new Timer().start();
```

| Call | `this` is |
|---|---|
| `obj.method()` | `obj` |
| `fn()` (plain, in modules/strict) | `undefined` |
| `new Thing()` | the new object |
| arrow function | whatever `this` was outside it |
| `fn.bind(x)` | `x`, forever |
| event listener (`function`) | the element |

**→ Challenge: this binding**

**→ Challenge: Fix the Lost this**

**→ Challenge: Predict: this Inside a Callback**

### Lab 15.6 — Under the Hood: Prototypes

Classes are a nicer way to write JavaScript's older system: **prototypes**. Every object has a hidden link to another object where it looks up missing properties.

```js
class Tea { constructor(name) { this.name = name; } serve() { return `Serving ${this.name}`; } }
const t = new Tea("Masala");
console.log(Object.getPrototypeOf(t) === Tea.prototype);   // true: serve lives here, shared
console.log(t.hasOwnProperty("name"), t.hasOwnProperty("serve"));   // true false
console.log(typeof Tea);                                    // "function": a class is a function

const arr = [1, 2];
console.log(Object.getPrototypeOf(arr) === Array.prototype);   // where map/filter live
```

> [!ivlothaan]
> Modules: one file, one job; `export` what others need, `import` what you use. Classes: a blueprint with a `constructor`, fields, methods, getters and `#private` data. `extends` + `super` to build on a class. `this` depends on how a function is called: arrows keep the outer `this`, `bind` fixes it.

**→ Challenge: Own, Borrowed or Missing?**

---

## Chapter 16 — Data Structures and Algorithms for Frontend

> [!story]
> People told Divya, "Without DSA you can't get a job." It sounded scary: trees, graphs, LeetCode. Then she noticed her own app: the search got slow with 5,000 items, the "undo" button needed a list of past states, and the category menu was a tree. **DSA is just choosing the right container and the right steps for the job.** This chapter teaches the part frontend developers actually use, with Kavi's data.

> [!ivlothaan] Not scared?
> You already know the hard part: arrays, objects, loops, functions. DSA adds one question: **"how much work does this do when the data gets 100 times bigger?"**

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Big-O by Feel: Counting Steps | 16.1 |
| Pick the Right Container: Array, Set, Map | 16.2 |
| Stacks and Queues | 16.3 |
| Searching: Linear and Binary | 16.4 |
| Sorting: How It Works and How to Use It | 16.5 |
| Recursion: Trees in Your UI | 16.6 |
| Five Patterns That Solve Most Problems | 16.7 |

### Lab 16.1 — Big-O by Feel: Counting Steps

**Big-O** describes how the work grows as the data grows (`n` = number of items).

```js
const menu = Array.from({ length: 10000 }, (_, i) => ({ id: i, name: `Item ${i}`, price: i % 50 }));

let steps = 0;
const first = menu[0];                                 // O(1): one step, any size
steps = 0; for (const m of menu) steps++;              // O(n): one step per item
console.log("O(n) steps:", steps);

steps = 0;
for (let i = 0; i < 100; i++) for (let j = 0; j < 100; j++) steps++;   // O(n²) for just 100 items
console.log("O(n²) steps for 100 items:", steps);      // 10,000!

steps = 0; let lo = 0, hi = menu.length - 1;           // O(log n): halve each time
while (lo <= hi) { steps++; const mid = (lo + hi) >> 1; if (menu[mid].id === 7777) break; if (menu[mid].id < 7777) lo = mid + 1; else hi = mid - 1; }
console.log("binary search steps for 10,000:", steps); // ~13
```

| Big-O | Name | 1,000 items ≈ | Frontend example |
|---|---|---|---|
| O(1) | constant | 1 step | `arr[i]`, `map.get(k)`, `set.has(x)` |
| O(log n) | logarithmic | 10 | binary search in a sorted list |
| O(n) | linear | 1,000 | one loop: `filter`, `find`, `includes` |
| O(n log n) | | 10,000 | `sort` |
| O(n²) | quadratic | 1,000,000 | a loop inside a loop over the same data |

> [!tip]
> You don't need maths proofs. Ask: "Is there a loop inside a loop over big data?" If yes, there's usually a faster way with a `Set` or `Map`.

**→ Challenge: Predict: How Much Work?**

### Lab 16.2 — Pick the Right Container: Array, Set, Map

```js
const orders = Array.from({ length: 20000 }, (_, i) => ({ id: i, customer: `C${i % 5000}` }));
const vipIds = Array.from({ length: 5000 }, (_, i) => `C${i * 3}`);

console.time("array includes (O(n²))");
const slow = orders.filter(o => vipIds.includes(o.customer));     // includes scans the whole array each time
console.timeEnd("array includes (O(n²))");

console.time("Set has (O(n))");
const vipSet = new Set(vipIds);                                     // build once: O(n)
const fast = orders.filter(o => vipSet.has(o.customer));            // has: O(1)
console.timeEnd("Set has (O(n))");
console.log(slow.length === fast.length);

const byId = new Map(orders.map(o => [o.id, o]));                   // index by id
console.log(byId.get(12345));                                       // instant lookup
```

| Need | Use | Why |
|---|---|---|
| ordered list, loop over all | Array | simple, keeps order |
| "is X in here?" many times | Set | `has` is O(1) |
| find by id / key many times | Map (or object) | `get` is O(1) |
| unique values | Set | removes duplicates |
| count things | Map / object | frequency counter (Lab 16.7) |

**→ Challenge: Two Sum**

**→ Challenge: Predict: Which Is Faster?**

### Lab 16.3 — Stacks and Queues

```js
// STACK: last in, first out (a pile of plates). Undo, back button, bracket matching.
const history = [];
history.push("typed 'Masala'");
history.push("typed ' tea'");
history.push("made it bold");
console.log("Undo:", history.pop());     // made it bold
console.log("Undo:", history.pop());     // typed ' tea'

// QUEUE: first in, first out (the line at the counter). Order processing, notifications, BFS.
const queue = ["Mani", "Priya", "Ravi"];
queue.push("Kumar");                      // joins at the back
console.log("Serving:", queue.shift());   // Mani: first come, first served
console.log("Waiting:", queue);

function balanced(text) {                 // a classic stack problem
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of text) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (pairs[ch]) { if (stack.pop() !== pairs[ch]) return false; }
  }
  return stack.length === 0;
}
console.log(balanced("f(a[1]) { }"), balanced("f(a[1)]"));
```

| Structure | Add | Remove | Real use |
|---|---|---|---|
| stack | `push` | `pop` (last) | undo/redo, navigation history, parsing |
| queue | `push` | `shift` (first) | job queues, toasts shown in order, BFS |

**→ Challenge: Valid Parentheses**

**→ Challenge: Undo the Last Change**

### Lab 16.4 — Searching: Linear and Binary

```js
const prices = [5, 8, 10, 12, 15, 20, 25, 40, 60];       // SORTED

function linearSearch(list, target) {                     // O(n): check each
  for (let i = 0; i < list.length; i++) if (list[i] === target) return i;
  return -1;
}

function binarySearch(list, target) {                     // O(log n): halve each time (needs sorted!)
  let lo = 0, hi = list.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (list[mid] === target) return mid;
    if (list[mid] < target) lo = mid + 1;                  // target is in the right half
    else hi = mid - 1;                                     // left half
  }
  return -1;
}
console.log(linearSearch(prices, 25), binarySearch(prices, 25), binarySearch(prices, 7));
```

| Use | When |
|---|---|
| `find` / `indexOf` (linear) | small or unsorted data: almost always fine |
| binary search | big **sorted** data searched often (timelines, price ranges) |
| a `Map` index | lookups by exact key |

**→ Challenge: Binary Search the Price List**

### Lab 16.5 — Sorting: How It Works and How to Use It

```js
// Insertion sort: how you sort cards in your hand. O(n²), but easy to understand.
function insertionSort(list) {
  const a = [...list];
  for (let i = 1; i < a.length; i++) {
    const card = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > card) { a[j + 1] = a[j]; j--; }   // shift bigger cards right
    a[j + 1] = card;
  }
  return a;
}
console.log(insertionSort([12, 5, 40, 8, 15]));

// In real code, use the built-in sort (O(n log n), stable) with a compare function:
const menu = [{ n: "Tea", p: 12, sold: 40 }, { n: "Vada", p: 10, sold: 40 }, { n: "Bun", p: 8, sold: 12 }];
const top = menu.toSorted((a, b) => b.sold - a.sold || a.p - b.p);   // most sold, then cheaper first
console.log(top.map(m => m.n));
```

| Compare function returns | Meaning |
|---|---|
| negative | `a` comes first |
| positive | `b` comes first |
| `0` | keep their order (sort is **stable**) |
| `a.x - b.x \|\| a.y - b.y` | sort by x, then by y |

**→ Challenge: The Best-Seller List**

### Lab 16.6 — Recursion: Trees in Your UI

A **recursive** function calls itself on a smaller part, until a **base case** stops it. Perfect for nested data: menus, folders, comment threads.

```js
const categories = {
  name: "Menu",
  children: [
    { name: "Drinks", children: [{ name: "Tea", children: [] }, { name: "Coffee", children: [] }] },
    { name: "Snacks", children: [{ name: "Fried", children: [{ name: "Vada", children: [] }, { name: "Bajji", children: [] }] }] }
  ]
};

function countAll(node) {
  let count = 1;                                   // this node
  for (const child of node.children) count += countAll(child);   // + everything below
  return count;                                    // base case: no children → 1
}

function printTree(node, depth = 0) {
  console.log("  ".repeat(depth) + "• " + node.name);
  node.children.forEach(c => printTree(c, depth + 1));
}

console.log(countAll(categories));                 // 8
printTree(categories);
```

> [!mistake]
> **No base case:** the function calls itself forever → `RangeError: Maximum call stack size exceeded`.

**→ Challenge: Count Every Category**

### Lab 16.7 — Five Patterns That Solve Most Problems

```js
// 1. FREQUENCY COUNTER (Map): count, then answer. O(n)
const sold = ["Tea", "Vada", "Tea", "Bun", "Tea"];
const freq = new Map();
for (const s of sold) freq.set(s, (freq.get(s) ?? 0) + 1);
console.log([...freq].sort((a, b) => b[1] - a[1])[0]);     // best seller

// 2. LOOKUP MAP: "two items that add up to ₹25". O(n) instead of O(n²)
function pairFor(prices, total) {
  const seen = new Map();                                    // price → index
  for (let i = 0; i < prices.length; i++) {
    const need = total - prices[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(prices[i], i);
  }
  return null;
}
console.log(pairFor([12, 8, 10, 15], 25));                   // [2, 3]: 10 + 15

// 3. TWO POINTERS: walk from both ends
const isPalindrome = s => { const t = s.toLowerCase().replace(/[^a-z0-9]/g, ""); let i = 0, j = t.length - 1; while (i < j) if (t[i++] !== t[j--]) return false; return true; };
console.log(isPalindrome("Malayalam"));

// 4. SLIDING WINDOW: best 3 days in a row, O(n)
function bestRun(sales, k) {
  let sum = sales.slice(0, k).reduce((a, b) => a + b, 0), best = sum;
  for (let i = k; i < sales.length; i++) { sum += sales[i] - sales[i - k]; best = Math.max(best, sum); }
  return best;
}
console.log(bestRun([300, 450, 200, 600, 700, 100], 3));     // 1500

// 5. GROUP BY: turn a flat list into sections
console.log(Object.groupBy([{ n: "Tea", t: "drink" }, { n: "Vada", t: "snack" }, { n: "Coffee", t: "drink" }], x => x.t));
```

| Problem smells like… | Try |
|---|---|
| "how many of each", "most common", "anagram" | frequency counter |
| "find a pair / a match", "seen before?" | Map / Set lookup |
| sorted data, "from both ends", palindromes | two pointers |
| "best / longest run of k in a row" | sliding window |
| "show by category / date" | group by |

> [!ivlothaan]
> Big-O = how work grows: avoid a loop inside a loop on big data. `Set`/`Map` make lookups instant. Stack = undo, queue = waiting line. Binary search needs sorted data. Recursion walks trees, with a base case. Most interview and real problems are a frequency counter, a lookup map, two pointers, a sliding window or a group by.

**→ Challenge: Two Items That Make the Total**

**→ Challenge: Best Three Days in a Row**

**→ Challenge: Is It a Palindrome?**

---

## Chapter 17 — Patterns and Clean Code

> [!story]
> Six months later, Divya opens her old code to add a feature and can't understand it herself. Functions named `doIt2`, the same calculation in four places, and a change in one file breaking three others. Clean code isn't about looking clever: it's about the **next person** (often you) understanding and changing it safely.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Names and Small Functions | 17.1 |
| Immutability and Composition | 17.2 |
| Observer / Pub-Sub: "Tell Me When It Changes" | 17.3 |
| Factory and Module Patterns | 17.4 |
| Memoize and Once: Remember Results | 17.5 |
| Proxy: Intercepting Objects (Advanced) | 17.6 |

### Lab 17.1 — Names and Small Functions

```js
// Before: what does this do?
function p(a) { let t = 0; for (const x of a) { if (x.s !== "c") t += x.p * x.q; } return t > 500 ? t * 0.9 : t; }

// After: names say what, small functions say how
const BULK_LIMIT = 500;
const BULK_DISCOUNT = 0.1;
const isActive = order => order.status !== "cancelled";
const lineTotal = order => order.price * order.qty;
const applyBulkDiscount = total => (total > BULK_LIMIT ? total * (1 - BULK_DISCOUNT) : total);

function billTotal(orders) {
  const total = orders.filter(isActive).map(lineTotal).reduce((a, b) => a + b, 0);
  return applyBulkDiscount(total);
}

const orders = [{ price: 12, qty: 30, status: "paid" }, { price: 10, qty: 30, status: "cancelled" }, { price: 15, qty: 20, status: "paid" }];
console.log(p(orders.map(o => ({ p: o.price, q: o.qty, s: o.status[0] }))), billTotal(orders));   // same answer
```

| Rule | Example |
|---|---|
| names say what it is / does | `isOpen`, `cartTotal`, `formatRupees` |
| booleans read like questions | `isPaid`, `hasStock`, `canEdit` |
| no magic numbers | `const BULK_LIMIT = 500` |
| one function, one job | `lineTotal`, `applyBulkDiscount` |
| don't repeat yourself (DRY), but not too early | extract after the 2nd or 3rd copy |

**→ Challenge: Review: The Magic Number**

### Lab 17.2 — Immutability and Composition

```js
const pipe = (...fns) => input => fns.reduce((value, fn) => fn(value), input);

const addGst = paise => Math.round(paise * 1.05);
const roundTo10 = paise => Math.round(paise / 1000) * 1000;
const toRupees = paise => `₹${(paise / 100).toFixed(2)}`;

const priceLabel = pipe(addGst, roundTo10, toRupees);    // small pieces, combined
console.log(priceLabel(1199), priceLabel(24000));

const cart = Object.freeze([{ item: "Tea", qty: 1 }]);    // can't be changed by accident
const updated = cart.map(l => (l.item === "Tea" ? { ...l, qty: l.qty + 1 } : l));   // new data instead
console.log(cart[0].qty, updated[0].qty);
```

| Idea | Benefit |
|---|---|
| don't change data, make new data | no surprise changes elsewhere; easy undo; React depends on it |
| small pure functions | easy to test and reuse |
| compose them (`pipe`) | readable steps, top to bottom |

**→ Challenge: pipe the Steps**

### Lab 17.3 — Observer / Pub-Sub: "Tell Me When It Changes"

```js
function createEmitter() {
  const listeners = new Map();                             // event name → Set of functions
  return {
    on(name, fn) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add(fn);
      return () => listeners.get(name).delete(fn);        // return an "unsubscribe" function
    },
    emit(name, data) {
      for (const fn of listeners.get(name) ?? []) fn(data);
    }
  };
}

const shop = createEmitter();
const stopBadge = shop.on("order", o => console.log(`🔔 badge: new order from ${o.customer}`));
shop.on("order", o => console.log(`🧾 printer: ${o.item}`));
shop.emit("order", { customer: "Mani", item: "Tea" });
stopBadge();
shop.emit("order", { customer: "Priya", item: "Vada" });   // only the printer now
```

You've used this already: `addEventListener` is the browser's observer. State libraries, WebSockets and Node's `EventEmitter` all work this way.

**→ Challenge: Build a Tiny Event Emitter**

### Lab 17.4 — Factory and Module Patterns

```js
// FACTORY: a function that builds and returns objects (no `new`, no `this` worries)
function createOrder(customer) {
  const items = [];                                   // private (closure)
  return {
    add(name, price) { items.push({ name, price }); return this; },
    get total() { return items.reduce((s, i) => s + i.price, 0); },
    get count() { return items.length; }
  };
}
const o = createOrder("Ravi").add("Tea", 12).add("Bun", 8);
console.log(o.total, o.count, o.items);               // 20 2 undefined: items is hidden

// SINGLETON via a module: one shared instance for the whole app
// settings.js → export const settings = { currency: "INR", theme: "light" };
```

| Pattern | Use |
|---|---|
| factory function | many similar objects, private data via closures |
| class | many similar objects, inheritance, `instanceof` |
| module (a file) | group related code; one shared instance |
| observer | "notify everyone when X happens" |

**→ Challenge: A Token Counter Factory**

### Lab 17.5 — Memoize and Once: Remember Results

```js
function memoize(fn) {
  const cache = new Map();
  return (arg) => {
    if (cache.has(arg)) return cache.get(arg);       // seen before: instant
    const result = fn(arg);
    cache.set(arg, result);
    return result;
  };
}
let calls = 0;
const slowTax = n => { calls++; for (let i = 0; i < 1e6; i++); return Math.round(n * 1.18); };
const fastTax = memoize(slowTax);
console.log(fastTax(100), fastTax(100), fastTax(200), "real calls:", calls);   // 2, not 3

function once(fn) {
  let done = false, result;
  return (...args) => { if (!done) { done = true; result = fn(...args); } return result; };
}
const placeOrder = once(() => { console.log("Order sent to the kitchen"); return "#101"; });
placeOrder(); placeOrder(); placeOrder();             // a double-click can't send it twice
```

> [!mistake]
> **Memoizing functions that aren't pure:** if the result depends on time or outside data, the cache serves stale answers.

**→ Challenge: Memoize the Slow Price**

**→ Challenge: Only Once**

### Lab 17.6 — Proxy: Intercepting Objects (Advanced)

```js
const stock = new Proxy({ tea: 40, vada: 25 }, {
  get(target, key) {
    if (!(key in target)) { console.log(`No such item: ${String(key)}`); return 0; }
    return Reflect.get(target, key);
  },
  set(target, key, value) {
    if (typeof value !== "number" || value < 0) throw new RangeError(`Bad stock for ${key}`);
    console.log(`stock.${key}: ${target[key]} → ${value}`);
    return Reflect.set(target, key, value);
  }
});
stock.tea = 39;
console.log(stock.pizza);
try { stock.vada = -5; } catch (e) { console.log(e.message); }
```

A `Proxy` sits in front of an object and can watch or change every read and write. Vue's reactivity and many validation libraries are built on it. You'll rarely write one, but knowing it explains "how does the framework know I changed this?".

> [!ivlothaan]
> Name things for what they mean; keep functions small; no magic numbers. Make new data instead of changing old data, and compose small pure functions. Observer = "notify listeners". Factories and modules hide private details. Memoize pure, slow functions; `once` for "only the first time".

**→ Challenge: Predict: What Does the Proxy Print?**

---

## Chapter 18 — Performance and Memory

> [!story]
> Kavi's order dashboard runs all day on an old tablet. By evening it's sluggish, typing lags, and the tab sometimes crashes. Nothing is "broken": the code just does too much work at the wrong time, and forgets to clean up after itself. Fast apps are made by **measuring**, then fixing the real cause.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Don't Block the Main Thread | 18.1 |
| Fast DOM Updates | 18.2 |
| Memory Leaks | 18.3 |
| `WeakMap`, `WeakSet` and `WeakRef` | 18.4 |
| Measure First | 18.5 |

### Lab 18.1 — Don't Block the Main Thread

The same thread runs your JavaScript **and** paints the page and handles clicks. A long loop freezes all of it.

```js
function heavy(n) { let x = 0; for (let i = 0; i < n; i++) x += Math.sqrt(i); return x; }

console.time("one big block");
heavy(3e7);                                    // the page can't react during this
console.timeEnd("one big block");

// Better: split the work into chunks and give the browser a breath between them
async function inChunks(total, chunk) {
  let done = 0;
  while (done < total) {
    heavy(Math.min(chunk, total - done));
    done += chunk;
    await new Promise(r => setTimeout(r, 0));  // yield: clicks and painting can happen
  }
  console.log("finished in chunks");
}
inChunks(3e7, 5e6);
```

| Fix | When |
|---|---|
| do less (filter early, cache results) | always first |
| split into chunks + yield | big one-off jobs |
| debounce/throttle (Lab 14.2) | work triggered by typing/scrolling |
| Web Worker | heavy maths, parsing big files (runs on another thread) |

> [!tip]
> The **INP** web vital (Interaction to Next Paint, good ≤ 200 ms) measures exactly this: how long a tap waits because JavaScript is busy.

**→ Challenge: Work in Small Bites**

### Lab 18.2 — Fast DOM Updates

```html
<ul id="list"></ul>
<p id="t"></p>
<script>
  const list = document.querySelector("#list");
  const data = Array.from({ length: 2000 }, (_, i) => `Order #${i + 1}`);

  let t0 = performance.now();
  const rows = data.map(text => Object.assign(document.createElement("li"), { textContent: text }));
  list.replaceChildren(...rows);                      // one change to the page, not 2000
  document.querySelector("#t").textContent = `2000 rows in ${Math.round(performance.now() - t0)} ms`;

  // Layout thrashing: alternating reads and writes forces layout again and again
  const items = [...list.children].slice(0, 200);
  t0 = performance.now();
  const heights = items.map(li => li.offsetHeight);   // all READS first…
  items.forEach((li, i) => { li.style.minHeight = heights[i] + "px"; });   // …then all WRITES
  console.log("batched read/write:", Math.round(performance.now() - t0), "ms");
</script>
```

| Do | Don't |
|---|---|
| build elements, then insert once (`replaceChildren`, a fragment) | append in a loop to a visible list |
| read all sizes, then write all styles | read-write-read-write (layout thrashing) |
| toggle classes | set many inline styles one by one |
| render only what's visible for huge lists ("virtualisation") | 50,000 rows in the DOM |

**→ Challenge: Render 500 Rows at Once**

**→ Challenge: Review: The Layout Thrash**

### Lab 18.3 — Memory Leaks

A **leak** is memory your app no longer needs but can't be freed, because something still points to it.

```js
// LEAK 1: a timer that is never cleared keeps its callback (and everything it uses) alive
const bigData = new Array(1e5).fill("order");
const poll = setInterval(() => bigData.length, 1000);
clearInterval(poll);                                  // ✓ always clear when done

// LEAK 2: listeners on things that outlive the component
function openWidget() {
  const onResize = () => console.log("resize");
  window.addEventListener("resize", onResize);
  return () => window.removeEventListener("resize", onResize);   // ✓ return a cleanup
}
const close = openWidget();
close();

// LEAK 3: an ever-growing cache or array
const seen = [];
function track(order) { seen.push(order); }           // ✗ grows forever; cap it or use WeakMap
console.log("cleanups done");
```

| Leak | Fix |
|---|---|
| intervals/timeouts | `clearInterval` / `clearTimeout` on cleanup |
| listeners on `window`/`document` | `removeEventListener`, or `{ signal }` with an `AbortController` |
| removed elements still referenced in JS | drop the reference (`el = null`) or use `WeakMap` |
| caches that only grow | a size limit, or `WeakMap` keyed by objects |

> [!tip]
> React's `useEffect` cleanup function exists exactly for leaks 1 and 2. Learn the habit now: **everything you start, you stop**.

**→ Challenge: Clean Up the Listener**

**→ Challenge: Predict: Which One Leaks?**

### Lab 18.4 — `WeakMap`, `WeakSet` and `WeakRef`

```js
const clickCounts = new WeakMap();          // keys must be objects; entries vanish with the key

function countClick(button) {
  clickCounts.set(button, (clickCounts.get(button) ?? 0) + 1);
  return clickCounts.get(button);
}
let btn = { id: "order" };                  // imagine a DOM element
countClick(btn); console.log(countClick(btn));   // 2
btn = null;                                 // the element is gone → its entry can be garbage-collected

const processed = new WeakSet();
const order = { id: 7 };
processed.add(order);
console.log(processed.has(order));
```

| Use | When |
|---|---|
| `WeakMap` | extra data about objects you don't own (elements, other libraries' objects) |
| `WeakSet` | "have I seen this object?" without keeping it alive |
| `Map` | you need to loop over entries or keys are strings/numbers |

**→ Challenge: Cache With a WeakMap**

### Lab 18.5 — Measure First

```js
const t0 = performance.now();
const total = Array.from({ length: 1e6 }, (_, i) => i).reduce((a, b) => a + b, 0);
console.log(total, `${(performance.now() - t0).toFixed(1)} ms`);

performance.mark("render-start");
// … render the menu …
performance.mark("render-end");
performance.measure("render", "render-start", "render-end");
console.log(performance.getEntriesByName("render")[0].duration >= 0);
```

| Tool (DevTools) | Shows |
|---|---|
| Performance panel → Record | long tasks (red corners), what ran, layout and paint |
| Memory panel → heap snapshot | what's using memory; compare two snapshots to find leaks |
| Lighthouse | INP, total blocking time, unused JavaScript |
| `performance.now()`, `console.time` | quick timings in code |

> [!ivlothaan]
> One thread runs your JS and the page: split or move heavy work. Change the DOM in batches; read, then write. Everything you start (timers, listeners) you stop. `WeakMap` for data attached to objects. And always measure before and after.

**→ Challenge: Measure It Properly**

---

## Chapter 19 — Testing JavaScript

> [!story]
> Divya fixes the GST rounding. The bill page is right now, but the daily report quietly breaks, and nobody notices for a week. She starts writing **tests**: small programs that check her code automatically, every time she saves. Now a broken report turns a test red in two seconds, not a week.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Why Test, and What to Test | 19.1 |
| Your First Test (Feel It Here) | 19.2 |
| Arrange, Act, Assert, and Edge Cases | 19.3 |
| Testing Async Code and Mocks | 19.4 |
| Testing the Page Like a User | 19.5 |
| The TDD Loop | 19.6 |

### Lab 19.1 — Why Test, and What to Test

| Kind | Checks | Speed | Tool |
|---|---|---|---|
| **unit** | one function: `billTotal([…])` is 470 | milliseconds | Vitest, Jest |
| **integration** | pieces together: the form adds a row to the cart | fast | Vitest + Testing Library |
| **end-to-end (E2E)** | a real browser clicks through the app | seconds | Playwright, Cypress |

Write **many** unit tests, **some** integration tests, **a few** E2E tests (the "testing pyramid"). Test what matters most: money, rules, things that broke before.

> [!tip]
> A test is just code: call your function with an input, and check the output is what you expected. You've done this in every challenge of this course.

**→ Challenge: Pick the Test: Free Delivery**

### Lab 19.2 — Your First Test (Feel It Here)

Real projects use **Vitest**. This mini version runs right here, so you can see the idea:

```js
// A tiny test runner, just like Vitest's
const results = [];
function test(name, fn) {
  try { fn(); results.push(`✅ ${name}`); } catch (e) { results.push(`❌ ${name}: ${e.message}`); }
}
function expect(actual) {
  return {
    toBe(expected) { if (actual !== expected) throw new Error(`expected ${expected}, got ${actual}`); },
    toEqual(expected) { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); }
  };
}

// The code under test
const deliveryCharge = bill => (bill >= 300 ? 0 : bill >= 100 ? 15 : 30);

test("small bills pay ₹30", () => expect(deliveryCharge(50)).toBe(30));
test("₹100 is the start of the middle tier", () => expect(deliveryCharge(100)).toBe(15));
test("₹300 or more is free", () => expect(deliveryCharge(300)).toBe(0));
test("this one is wrong on purpose", () => expect(deliveryCharge(99)).toBe(15));
console.log(results.join("\n"));
```

The same tests in a real project (`cart.test.js`):

```text
import { describe, it, expect } from "vitest";
import { deliveryCharge } from "./cart.js";

describe("deliveryCharge", () => {
  it("charges ₹30 below ₹100", () => { expect(deliveryCharge(50)).toBe(30); });
  it("is free from ₹300", () => { expect(deliveryCharge(300)).toBe(0); });
});

// terminal:  npx vitest        (re-runs on every save)
```

| Matcher | Checks |
|---|---|
| `toBe(x)` | exactly equal (`===`): numbers, text, booleans |
| `toEqual(obj)` | same contents: arrays, objects |
| `toThrow("msg")` | the function throws |
| `toContain(x)` | an array/text contains x |
| `toBeCloseTo(0.3)` | decimals (avoids `0.1 + 0.2` problems) |

**→ Challenge: Write a Tiny expect**

### Lab 19.3 — Arrange, Act, Assert, and Edge Cases

```text
it("adds GST to the cart total", () => {
  // Arrange: set up the data
  const cart = [{ price: 100, qty: 2 }, { price: 40, qty: 1 }];
  // Act: do the one thing
  const total = cartTotalWithGst(cart);
  // Assert: check the result
  expect(total).toBe(252);
});
```

Most bugs live at the **edges**. For every function, ask:

| Edge | Example inputs |
|---|---|
| empty | `[]`, `""`, `{}` |
| one item | `[x]` |
| boundaries | `99, 100, 299, 300` for tiers |
| zero and negatives | `0`, `-5` |
| missing / wrong type | `null`, `undefined`, `"12"` |
| big | 10,000 items, ₹1 crore |
| weird text | spaces, Tamil text, emoji, `<script>` |

**→ Challenge: Predict: Which Edge Case Is Missing?**

### Lab 19.4 — Testing Async Code and Mocks

```text
import { it, expect, vi } from "vitest";
import { loadMenu } from "./api.js";

it("returns the menu when the server answers", async () => {
  const fakeFetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [{ name: "Tea" }] });
  const menu = await loadMenu(fakeFetch);          // pass the dependency in
  expect(menu).toEqual([{ name: "Tea" }]);
  expect(fakeFetch).toHaveBeenCalledTimes(1);
});

it("throws a clear error on 500", async () => {
  const fakeFetch = vi.fn().mockResolvedValue({ ok: false, status: 500 });
  await expect(loadMenu(fakeFetch)).rejects.toThrow("HTTP 500");
});

it("debounce waits", () => {
  vi.useFakeTimers();                               // control time: no real waiting
  const fn = vi.fn();
  const d = debounce(fn, 300);
  d(); d(); d();
  vi.advanceTimersByTime(300);
  expect(fn).toHaveBeenCalledTimes(1);
});
```

| Tool | Use |
|---|---|
| `async` test + `await` | async functions |
| `vi.fn()` | a fake function that records its calls |
| `mockResolvedValue` | a fake API answer, no network |
| `vi.useFakeTimers()` | test timers instantly |
| pass dependencies in | makes code easy to test (`loadMenu(fetchFn)`) |

> [!mistake]
> **Forgetting `await`/`return` in an async test:** the test finishes before the check runs and passes even when the code is broken.

**→ Challenge: Review: The Test That Always Passes**

**→ Challenge: Predict: Why Mock fetch?**

### Lab 19.5 — Testing the Page Like a User

```text
// Testing Library: find things the way users do (by label and role), not by CSS class
import { screen, fireEvent } from "@testing-library/dom";

it("adds an order when the form is submitted", () => {
  document.body.innerHTML = `<form id="order"><label for="n">Name</label><input id="n"><button>Order</button></form><ul id="orders"></ul>`;
  setupOrderForm();                                       // your code
  fireEvent.input(screen.getByLabelText("Name"), { target: { value: "Mani" } });
  fireEvent.click(screen.getByRole("button", { name: "Order" }));
  expect(screen.getByText("Mani")).toBeTruthy();
});
```

| Query | Why |
|---|---|
| `getByRole("button", { name: "Order" })` | how screen readers and users find it; doubles as an a11y check |
| `getByLabelText("Name")` | forms must have labels |
| `getByText("Mani")` | what the user sees |
| avoid `.querySelector(".btn-3")` | breaks when CSS changes |

**→ Challenge: Review: The Test That Breaks Without a Bug**

### Lab 19.6 — The TDD Loop

**Test-Driven Development**: write a failing test first, then the smallest code to pass it, then clean up.

```text
1. RED      write a test for the next small behaviour → it fails
2. GREEN    write the simplest code that passes
3. REFACTOR improve names and structure; tests stay green
   repeat
```

> [!tip]
> Even without strict TDD, the habit "**bug found → write a test that shows it → fix → test stays forever**" stops the same bug coming back. When AI writes code for you, tests are how you **prove** it works.

> [!ivlothaan]
> A test calls your code and checks the result. Many unit tests, some integration, a few E2E. Arrange, act, assert; test the edges. Mock the network and timers. Test pages the way users use them. Red → green → refactor.

**→ Challenge: Make the Tests Pass**

---

## Chapter 20 — Projects, Capstone and Final Assessment

> [!story] Opening day, part 3
> The page has structure (HTML) and style (CSS). Now it gets a brain. Kavi wants customers to tap menu items, see their cart and the total, and clear it. Then come the real tests: small apps built from a brief, with nobody telling Divya the steps, and a final assessment with no hints at all.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Plan an App: Data, Render, Events | 20.1 |
| Guided Project: Kavi's Order App | 20.2 |
| Build From a Brief | 20.3 |
| The Final Assessment | 20.4 |
| What's Next: TypeScript, React and the Backend | 20.5 |

### Lab 20.1 — Plan an App: Data, Render, Events

Every front-end app, from a counter to Instagram, is three parts:

```text
1. DATA     one source of truth        const cart = [];
2. RENDER   data → page                function render() { … }
3. EVENTS   user action → change data → render()
```

```html
<button id="tea">Masala tea ₹12</button>
<button id="clear">Clear</button>
<ul id="cart"></ul>
<p>Total: ₹<span id="total">0</span></p>
<script>
  const cart = [];                                        // 1. the data

  function render() {                                     // 2. data → page
    const rows = cart.map(item => Object.assign(document.createElement("li"), { textContent: item.name }));
    document.querySelector("#cart").replaceChildren(...rows);
    document.querySelector("#total").textContent = cart.reduce((s, item) => s + item.price, 0);
  }

  document.querySelector("#tea").addEventListener("click", () => {   // 3. events
    cart.push({ name: "Masala tea", price: 12 });
    render();
  });
  document.querySelector("#clear").addEventListener("click", () => { cart.length = 0; render(); });
  render();
</script>
```

| Before you code, write down | Example (order app) |
|---|---|
| the data shape | `cart: [{ name, price, qty }]` |
| what the screen shows from it | rows, total, "empty cart" message |
| every action and how it changes data | add, +/−, remove, clear |
| what must persist | the cart → `localStorage` |
| the edge cases | empty, qty 0, 100 items, refresh |

> [!tip]
> This "data → render" idea is exactly what React does for you. Learn it by hand here, and React will feel obvious. It's also how you check AI-written code: is there one source of truth, or is the data scattered across the page?

**→ Challenge: One Cart, One Truth**

### Lab 20.2 — Guided Project: Kavi's Order App

Use `data-name` and `data-price` on each menu button (`btn.dataset.name`) so **one** listener works for every item. Keep the cart in an array, draw it with `render()`, and add a **Clear** button.

**→ Challenge: Kavi's Order App**

### Lab 20.3 — Build From a Brief

These projects give you a **brief**, not steps. Plan the data, render and events first (Lab 20.1), then build. The checker clicks and types like a user, so any sound approach passes.

| Project | You practise |
|---|---|
| Todo List | add, toggle done, delete (delegation), a live count |
| Quiz App | data-driven questions, scoring, moving to the next step |
| Bill Splitter | pure functions, money in paise, rounding fairly |
| Order Status Board | fetch-style async data with loading and error states |

> [!tip]
> The checker can't judge everything: names, structure, and whether a teammate could change it next month. Read your code a day later and ask: "Is there one source of truth? Can I explain every function in one sentence?"

**→ Challenge: Project: Todo List**

**→ Challenge: Project: Quiz App**

**→ Challenge: Project: Bill Splitter**

**→ Challenge: Project: Order Status Board**

### Lab 20.4 — The Final Assessment

Six tasks across the whole course: the event loop, closures, data transformation, async with retries, DOM events and an app from a brief. **There are no hints and no solutions here.** That is the point: it shows what you can do alone.

| Task | Skill |
|---|---|
| Predict the Output | event loop, promises, timers |
| The Loop and the Closure | scope, closures, `let` vs `var` |
| Group the Orders | arrays, objects, reduce/groupBy |
| Retry the Request | async/await, errors |
| Star Rating | DOM, events, state, accessibility |
| Pagination | data → render, events, edge cases |

> [!tip]
> Stuck? Go back to the chapter, re-read its "ivlothaan" box and redo its exercises. Then come back. Mastery means **85% or more** on your score, plus every project, the capstone and these six tasks.

**→ Challenge: Final: Predict the Output**

**→ Challenge: Final: The Loop and the Closure**

**→ Challenge: Final: Group the Orders**

**→ Challenge: Final: Retry the Request**

**→ Challenge: Final: Star Rating**

**→ Challenge: Final: Pagination**

### Lab 20.5 — What's Next: TypeScript, React and the Backend

```text
Your Browser (Frontend)              Server (Backend)
┌───────────────────────┐           ┌───────────────────────┐
│ HTML · CSS · JS       │  HTTP →   │ Node.js / Python /    │
│ TypeScript, React     │  ← JSON   │ Java / Go / PHP       │
│ what users see & do   │           │ data, rules, logins   │
└───────────────────────┘           └──────────┬────────────┘
                                          Database (SQL)
```

| Next | Why | Builds on |
|---|---|---|
| **TypeScript** | catches "undefined is not a function" before you run | Chapters 2, 5, 7, 15 |
| **React** | data → render, done for you, with components | Chapters 9, 10, 17, 20 |
| **Backend** (Node.js or Python) | secrets, databases, payments live on a server | Chapters 11–13 |

| Work 2× with AI | You check (chapter) |
|---|---|
| AI writes a function | edge cases and tests (19) |
| AI fetches data | `res.ok`, loading/error states, no secrets in the front end (12) |
| AI builds a list UI | one source of truth, delegation, `textContent` not `innerHTML` (9, 10, 20) |
| AI's code is slow | loops inside loops, Set/Map, DOM batching (16, 18) |

> [!ivlothaan]
> Data → render → events is every app. Plan the data and actions before you code. Build from briefs, then prove it alone in the assessment. You now know JavaScript well enough to judge it, which is the skill AI can't replace. Next stop: TypeScript and React.

**→ Challenge: Where Does This Code Belong?**
