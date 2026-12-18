# JavaScript Core

> **JavaScript is the language of the web.** It makes pages interactive, fetches data from servers, validates forms, and animates elements. In this module, you'll go from zero to writing real JavaScript that professional developers use every day.

---

## Chapter 1 — Variables & Scope

JavaScript has three ways to declare variables. You'll use `const` and `let` in 99% of modern code. `var` exists in old code — we explain it so you can recognize it, not so you'll use it.

### const — The Default Choice

Use `const` whenever the variable won't be reassigned (which is most of the time).

```js
// const — block-scoped, cannot be reassigned
const name = "Sarah";
// name = "John"; // ← TypeError: Assignment to constant variable

// IMPORTANT: const means the REFERENCE is constant, not the contents
const user = { name: "Sarah", age: 28 };
user.age = 29;        // ✅ allowed — mutating the object is fine
user.role = "admin";  // ✅ allowed — adding new properties is fine
// user = {};         // ❌ NOT allowed — can't reassign the variable

console.log(user); // { name: 'Sarah', age: 29, role: 'admin' }

const tags = ["html", "css"];
tags.push("js");  // ✅ allowed — mutating the array is fine
// tags = [];     // ❌ NOT allowed — can't reassign

console.log(tags); // ['html', 'css', 'js']
```

### let — When You Need to Reassign

Use `let` when the variable's value will change (counters, accumulators, loop variables).

```js
// let — block-scoped, CAN be reassigned
let score = 0;
score += 10;
score += 5;
console.log("Score:", score); // 15

let status = "loading";
// ... later
status = "done";
console.log("Status:", status); // "done"

// Block scope: variables vanish outside their { } block
{
  const secret = "hidden";
  console.log("Inside block:", secret); // "hidden"
}
// console.log(secret); // ← ReferenceError: secret is not defined
```

> **Rule of thumb:** Start with `const`. Only switch to `let` if you get an assignment error. Never start with `var`.

### var — Legacy (You'll See It, Don't Use It)

`var` was the only option before 2015. You'll find it in old tutorials, legacy codebases, and Stack Overflow answers from before 2016. Know what it does; don't write new code with it.

```js
// var leaks out of blocks (not block-scoped — function-scoped instead)
function legacyExample() {
  for (var i = 0; i < 3; i++) {
    // i is visible here inside the loop
  }
  console.log("i leaked outside the loop:", i); // 3 — var leaks!
  // With let: this would be ReferenceError
}
legacyExample();

// Hoisting: var declarations are silently "lifted" to top of function
console.log(hoisted); // undefined — no error, just confusing
var hoisted = "value";
console.log(hoisted); // "value"
// With const/let: accessing before declaration = ReferenceError (much clearer)
```

---

## Chapter 2 — Data Types & Type Coercion

JavaScript is dynamically typed — variables can hold any type and types can change at runtime.

### The 7 Primitive Types

```js
// 1. Number — ALL numbers (no separate int/float)
const integer = 42;
const float   = 3.14;
const negative = -100;
const infinity = Infinity;       // 1/0 gives Infinity
const notANumber = NaN;          // Not-a-Number, result of invalid math

// IEEE 754 floating-point surprise — memorize this!
console.log(0.1 + 0.2);         // 0.30000000000000004 — NOT 0.3!
console.log(0.1 + 0.2 === 0.3); // false — floating point trap
// Fix: use toFixed or multiply to integers
console.log((0.1 * 10 + 0.2 * 10) / 10 === 0.3); // true

// 2. String
const single = 'Hello';
const double = "World";
const template = `${single}, ${double}!`; // template literals — prefer these
console.log(template); // Hello, World!
console.log(`2 + 2 = ${2 + 2}`); // expressions work inside ${}

// 3. Boolean
const isLoggedIn = true;
const isAdmin    = false;

// 4. null — intentional absence of value
const selectedUser = null; // "no user selected"

// 5. undefined — value not assigned yet
let pending;
console.log(pending); // undefined

// 6. BigInt — integers beyond Number.MAX_SAFE_INTEGER
const huge = 9007199254740993n; // n suffix = BigInt
```

### Type Coercion — JS's Double-Edged Sword

```js
// EXPLICIT coercion — you control it (always prefer this)
console.log(Number("42"));    // 42
console.log(Number(""));      // 0
console.log(Number("abc"));   // NaN
console.log(String(42));      // "42"
console.log(Boolean(0));      // false
console.log(Boolean("hi"));   // true

// IMPLICIT coercion — JS does it automatically (source of bugs!)
console.log("5" + 3);         // "53" — + with string = concatenation
console.log("5" - 3);         // 2  — arithmetic converts string to number
console.log("5" * "3");       // 15 — both converted to numbers
console.log(true + true);     // 2  — booleans coerce to 1/0
console.log([] + []);          // "" — arrays coerce to empty strings!
console.log([] + {});          // "[object Object]"

// THE 6 FALSY VALUES — know these cold
if (!0)         console.log("0 is falsy");
if (!"")        console.log("empty string is falsy");
if (!null)      console.log("null is falsy");
if (!undefined) console.log("undefined is falsy");
if (!NaN)       console.log("NaN is falsy");
if (!false)     console.log("false is falsy");

// EVERYTHING else is truthy — including:
if ("0")        console.log('"0" is truthy — it is a non-empty string');
if ([])         console.log('[] is truthy — empty array is still an object');
if ({})         console.log('{} is truthy — empty object is still an object');
```

---

### 🏋️ Exercise 1: Type Coercion Check
Write down what each of these evaluate to, then check your answers:
1. `Boolean("false")`
2. `"10" - 2`
3. `"10" + 2`
*(Answers: 1: true (non-empty string), 2: 8 (coerced to number), 3: "102" (coerced to string))*

---

## Chapter 3 — Functions & Closures

Functions are the fundamental unit of code reuse in JavaScript. Master every form.

### Four Ways to Write Functions

```js
// 1. Function Declaration — hoisted (can call BEFORE the declaration)
function greet(name) {
  return `Hello, ${name}!`;
}
console.log(greet("Alice")); // Hello, Alice!

// 2. Function Expression — NOT hoisted (variable is const/let)
const double = function(n) {
  return n * 2;
};

// 3. Arrow Function — shorter syntax, inherits `this` from parent scope
const triple = (n) => n * 3;        // single expression: return is implicit
const quadruple = n => n * 4;       // single param: parens optional
const add = (a, b) => a + b;        // multiple params: parens required
const square = n => {               // multiple lines: need {} and explicit return
  const result = n * n;
  return result;
};

console.log(double(5));    // 10
console.log(triple(5));    // 15
console.log(add(3, 4));    // 7
console.log(square(6));    // 36

// 4. Method shorthand (inside objects)
const calculator = {
  value: 0,
  add(n)      { this.value += n; return this; }, // returns this for chaining
  subtract(n) { this.value -= n; return this; },
  result()    { return this.value; }
};
console.log(calculator.add(10).add(5).subtract(3).result()); // 12
```

### Default Parameters & Rest/Spread

```js
// Default parameters — fallback when argument is undefined
function createUser(name, role = "member", active = true) {
  return { name, role, active }; // shorthand: { name: name } = { name }
}
console.log(createUser("Bob"));           // { name:'Bob', role:'member', active:true }
console.log(createUser("Admin", "admin")); // { name:'Admin', role:'admin', active:true }

// Rest parameters — collects extra arguments into an array
function sum(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}
console.log(sum(1, 2, 3, 4, 5)); // 15
console.log(sum(10, 20));          // 30

// Spread operator — expands array into individual arguments
const nums = [3, 1, 4, 1, 5, 9];
console.log(Math.max(...nums));   // 9 — same as Math.max(3,1,4,1,5,9)
const combined = [...nums, 2, 6]; // copy + add elements
console.log(combined);
```

### Closures — The Superpower

```js
// A closure is a function that REMEMBERS the variables from its outer scope
// even after the outer function has finished executing

function makeCounter(startValue = 0) {
  let count = startValue; // this variable is "closed over"

  return {
    increment() { count++; return count; },
    decrement() { count--; return count; },
    reset()     { count = startValue; return count; },
    value()     { return count; }
  };
}

const counter = makeCounter(10);
console.log(counter.increment()); // 11
console.log(counter.increment()); // 12
console.log(counter.decrement()); // 11
console.log(counter.value());     // 11
// count is PRIVATE — nobody outside can access it directly

// Real-world closure: memoization (caching expensive function results)
function memoize(fn) {
  const cache = {};
  return function(...args) {
    const key = JSON.stringify(args);
    if (key in cache) {
      console.log("Cache hit for", key);
      return cache[key];
    }
    const result = fn(...args);
    cache[key] = result;
    return result;
  };
}

const slowSquare = memoize(n => {
  // Simulate slow computation
  return n * n;
});

console.log(slowSquare(4));  // computes: 16
console.log(slowSquare(4));  // Cache hit — 16
console.log(slowSquare(5));  // computes: 25
```

---

### 🏋️ Exercise 2: Write a Function
Write an arrow function `greet` that takes a `name` and returns `"Hello, {name}!"`. If no name is provided, default to `"Guest"`.
*(Answer: `const greet = (name = "Guest") => \`Hello, ${name}!\`;`)*

---

### 🏋️ Exercise 2B: Write Your Own Closure

Using what you just learned, write a function `makeMultiplier(factor)` that returns a new function. The returned function should take a number and multiply it by `factor`.

```js
// Your code here:
// function makeMultiplier(factor) { ... }

// Expected usage:
// const triple = makeMultiplier(3);
// console.log(triple(5));   // 15
// console.log(triple(10));  // 30
// const double = makeMultiplier(2);
// console.log(double(7));   // 14

// ANSWER (try first before looking!):
function makeMultiplier(factor) {
  return function(number) {
    return number * factor;  // 'factor' is closed over from outer scope
  };
}

const triple = makeMultiplier(3);
console.log(triple(5));   // 15
console.log(triple(10));  // 30

const double = makeMultiplier(2);
console.log(double(7));   // 14

// Why does this work? triple remembers factor=3 even after makeMultiplier finished.
// That memory is the closure.
console.log("Each returned function remembers its own factor:", triple(1), double(1));
```

## Chapter 4 — Arrays & Functional Methods

Arrays are the backbone of data manipulation in JS. These methods are used in every real project.

### Array Creation & Basic Methods

```js
// Creation
const fruits = ["apple", "banana", "cherry"];
const matrix = [[1,2,3], [4,5,6], [7,8,9]]; // 2D array

// Access & modification
console.log(fruits[0]);        // "apple"
console.log(fruits.at(-1));    // "cherry" — negative index from end
console.log(fruits.length);    // 3

fruits.push("date");           // add to END
fruits.unshift("avocado");     // add to START
const last = fruits.pop();     // remove + return from END
const first = fruits.shift();  // remove + return from START

console.log(fruits); // ["banana", "cherry", "date"]

// Slice (non-mutating) vs Splice (mutating!)
const animals = ["cat", "dog", "fish", "bird", "horse"];
console.log(animals.slice(1, 3));    // ["dog", "fish"] — original unchanged
animals.splice(2, 1, "snake");       // remove 1 at index 2, insert "snake"
console.log(animals);                // ["cat", "dog", "snake", "bird", "horse"]
```

### The Big 5 Functional Array Methods

```js
const products = [
  { name: "Laptop",  price: 999,  category: "electronics", inStock: true  },
  { name: "T-Shirt", price: 29,   category: "clothing",    inStock: true  },
  { name: "Monitor", price: 450,  category: "electronics", inStock: false },
  { name: "Jeans",   price: 79,   category: "clothing",    inStock: true  },
  { name: "Keyboard",price: 149,  category: "electronics", inStock: true  },
];

// 1. MAP — transform every element, returns NEW array of same length
const names = products.map(p => p.name);
console.log("Names:", names); // ["Laptop", "T-Shirt", "Monitor", "Jeans", "Keyboard"]

const withTax = products.map(p => ({
  ...p,               // spread existing properties
  priceWithTax: (p.price * 1.1).toFixed(2)  // add new property
}));

// 2. FILTER — keep elements matching condition, returns NEW array (possibly shorter)
const inStock      = products.filter(p => p.inStock);
const electronics  = products.filter(p => p.category === "electronics");
const affordable   = products.filter(p => p.price < 200);
console.log("In stock count:", inStock.length);      // 4
console.log("Electronics:", electronics.map(p => p.name));

// 3. REDUCE — collapse array to single value (most powerful, most complex)
const totalValue = products.reduce((sum, p) => sum + p.price, 0);
console.log("Total:", totalValue); // 1706

// Group by category using reduce
// How does this work? Same loop you already know, just stored differently:
// Start with an empty "bucket list" object {}
// For each product: if there's no bucket for its category yet, create one
// Then push the product name into that bucket
// After all products: you have one bucket per category, each full of its items
const byCategory = products.reduce((groups, product) => {
  const key = product.category;               // e.g. "electronics"
  if (!groups[key]) groups[key] = [];         // create bucket if first time
  groups[key].push(product.name);             // add to that bucket
  return groups;                              // pass the updated buckets forward
}, {});                                       // start: empty object = no buckets yet
console.log(byCategory);
// { electronics: ["Laptop","Monitor","Keyboard"], clothing: ["T-Shirt","Jeans"] }
// Used in dashboards, reports, filtering UIs — you'll write this pattern constantly.

// 4. FIND — returns FIRST match (or undefined)
const laptop = products.find(p => p.name === "Laptop");
console.log("Found:", laptop.price); // 999

// 5. SOME / EVERY — boolean checks
console.log(products.some(p => p.price > 500));      // true (Laptop is 999)
console.log(products.every(p => p.price > 10));      // true
console.log(products.every(p => p.inStock));          // false (Monitor is out)

// CHAINING — combine multiple methods in one readable pipeline
const result = products
  .filter(p => p.inStock)           // only in-stock items
  .filter(p => p.price < 500)       // under $500
  .map(p => `${p.name}: $${p.price}`) // format as string
  .sort();                           // alphabetical sort

console.log(result);
```

---

### 🏋️ Exercise 3: Array Methods
Given `const nums = [1, 2, 3, 4]`, use array methods to:
1. Filter for only even numbers.
2. Map the array to multiply each number by 10.
*(Answers: 1: `nums.filter(n => n % 2 === 0)`, 2: `nums.map(n => n * 10)`)*

---

### 🏋️ Exercise 3B: Chain Methods

Given the `products` array above, write ONE chained expression (using `.filter()`, `.map()`, and `.reduce()`) to calculate the **total value of all in-stock electronics**.

```js
const products = [
  { name: "Laptop",   price: 999,  category: "electronics", inStock: true  },
  { name: "T-Shirt",  price: 29,   category: "clothing",    inStock: true  },
  { name: "Monitor",  price: 450,  category: "electronics", inStock: false },
  { name: "Jeans",    price: 79,   category: "clothing",    inStock: true  },
  { name: "Keyboard", price: 149,  category: "electronics", inStock: true  },
];

// Your one-liner here:
// const totalInStockElectronics = products...;

// ANSWER:
const totalInStockElectronics = products
  .filter(p => p.inStock && p.category === "electronics")  // Laptop ($999) + Keyboard ($149)
  .map(p => p.price)          // [999, 149]
  .reduce((sum, price) => sum + price, 0); // 1148

console.log("Total in-stock electronics: $" + totalInStockElectronics); // $1148

// Breakdown:
const inStockElectronics = products.filter(p => p.inStock && p.category === "electronics");
console.log("In-stock electronics:", inStockElectronics.map(p => p.name)); // ["Laptop", "Keyboard"]
```

## Chapter 5 — Objects, Destructuring & Prototypes

### Object Creation Patterns

```js
// Literal syntax (most common)
const person = {
  firstName: "Maya",
  lastName:  "Patel",
  age:       32,
  address: {
    city:    "Mumbai",
    country: "India"
  },
  // Method shorthand (ES6)
  fullName() {
    return `${this.firstName} ${this.lastName}`;
  },
  // Computed property name
  ["greeting_" + "en"]: "Hello!"
};

console.log(person.fullName());         // "Maya Patel"
console.log(person.address.city);       // "Mumbai"
console.log(person["greeting_en"]);     // "Hello!"

// Optional chaining — safe property access on potentially null/undefined
const city = person?.address?.city;     // "Mumbai" — no error even if address is undefined
const zip  = person?.address?.zip;      // undefined — no error
console.log(city, zip);

// Nullish coalescing — default value only for null/undefined (not 0 or "")
const displayAge = person.age ?? "Age unknown";
console.log(displayAge); // 32
```

### Destructuring — The Game Changer

```js
// Object destructuring
const { firstName, age, address: { city } } = person;
console.log(firstName, age, city); // "Maya" 32 "Mumbai"

// With rename + default
const { firstName: name, role = "member" } = person;
console.log(name, role); // "Maya" "member"

// Array destructuring
const rgb = [255, 128, 0];
const [r, g, b] = rgb;
console.log(r, g, b); // 255 128 0

// Skip elements
const [first, , third] = [10, 20, 30];
console.log(first, third); // 10 30

// Swap without temp variable
let x = 1, y = 2;
[x, y] = [y, x];
console.log(x, y); // 2 1

// Function parameter destructuring — very common in React!
function renderUser({ name, avatar = "default.png", role = "user" }) {
  return `<div><img src="${avatar}"><span>${name} (${role})</span></div>`;
}
console.log(renderUser({ name: "Bob", role: "admin" }));
```

### Prototypes & Classes

```js
// Class syntax (ES6 sugar over prototype chain)
class Animal {
  #name; // private field (# prefix = truly private, not accessible outside)

  constructor(name, sound) {
    this.#name = name;
    this.sound = sound;
  }

  speak() {
    return `${this.#name} says ${this.sound}`;
  }

  get name() { return this.#name; } // getter — access like a property

  static create(name, sound) {      // static — called on class, not instance
    return new Animal(name, sound);
  }
}

class Dog extends Animal {          // inheritance
  constructor(name) {
    super(name, "Woof");            // must call super before using this
    this.tricks = [];
  }

  learn(trick) {
    this.tricks.push(trick);
    return this;                    // method chaining
  }

  speak() {
    return super.speak() + "! 🐶"; // call parent method
  }
}

const dog = new Dog("Rex");
dog.learn("sit").learn("shake").learn("roll over");
console.log(dog.speak());           // "Rex says Woof! 🐶"
console.log(dog.tricks);            // ["sit", "shake", "roll over"]
console.log(dog instanceof Animal); // true — Dog extends Animal
```

---

### 🏋️ Exercise 4B: Fix the `this` Bug

The code below has a `this` binding bug. The `handleClick` method loses its context when passed to an event listener. Fix it three ways.

```js
// Buggy version:
const counter = {
  count: 0,
  handleClick() {
    this.count++;  // 'this' is wrong when called as a callback
    console.log("Count:", this.count);
  }
};

// These would be wrong (this = the button element or undefined):
// document.getElementById("demo-btn").addEventListener("click", counter.handleClick);

// FIX 1: .bind() — creates a new function with 'this' permanently set
const boundClick = counter.handleClick.bind(counter);
console.log("Fix 1 (.bind):    works");
boundClick(); // this = counter
boundClick(); // count: 2

// Reset
counter.count = 0;

// FIX 2: Arrow function wrapper — arrow inherits 'this' from surrounding context
const arrowClick = () => counter.handleClick();
arrowClick(); // this = counter (because handleClick is called ON counter)
controller = counter; // just for demo
console.log("Fix 2 (arrow):    works");

// FIX 3: Class with arrow function property (auto-binds)
class Counter {
  count = 0;
  // Arrow function as class field — 'this' is always bound to the instance
  handleClick = () => {
    this.count++;
    console.log("Class count:", this.count);
  };
}

const c = new Counter();
c.handleClick(); // Count: 1
c.handleClick(); // Count: 2
console.log("Fix 3 (class arrow field): works");
```

## Chapter 6 — Promises & Async/Await

JavaScript is single-threaded but non-blocking. Asynchronous code is how you handle things that take time (network requests, file I/O, timers).

### The Problem: Callback Hell

```js
// Old way — nested callbacks become unmaintainable ("Pyramid of Doom")
// setTimeout simulates an async operation (like a network request)
setTimeout(function() {
  console.log("Step 1: User logged in");
  setTimeout(function() {
    console.log("Step 2: Profile loaded");
    setTimeout(function() {
      console.log("Step 3: Dashboard rendered");
      // Imagine this going 5-6 levels deep — real code looked like this before Promises
    }, 500);
  }, 500);
}, 500);
```

### Promises — The Clean Way

```js
// Creating a Promise
function delay(ms) {
  return new Promise(function(resolve, reject) {
    // resolve(value) — signals success
    // reject(error)  — signals failure
    setTimeout(() => resolve(`Done after ${ms}ms`), ms);
  });
}

// .then() chains / .catch() handles errors
delay(100)
  .then(result => {
    console.log(result);           // "Done after 100ms"
    return delay(200);             // return another Promise — chains!
  })
  .then(result => {
    console.log(result);           // "Done after 200ms"
    return "Final value";
  })
  .then(val => console.log(val))   // "Final value"
  .catch(err => console.error(err)); // catches any error in the chain

// Promise.all — run multiple in PARALLEL, wait for all
Promise.all([delay(100), delay(200), delay(150)])
  .then(results => console.log("All done:", results));

// Promise.race — resolves/rejects with the FIRST one that settles
Promise.race([delay(300), delay(100)])
  .then(result => console.log("Winner:", result)); // "Done after 100ms"
```

### Async/Await — Promises with Synchronous Syntax

```js
// async function always returns a Promise
async function fetchUserData(userId) {
  // await pauses execution of THIS function until the Promise resolves
  // The JavaScript engine continues running other code during the wait
  
  const user = await delay(100).then(() => ({ id: userId, name: "Alice", age: 28 }));
  console.log("Got user:", user.name);
  
  const posts = await delay(50).then(() => ["Post 1", "Post 2", "Post 3"]);
  console.log("Got posts:", posts.length);
  
  return { user, posts }; // returns a fulfilled Promise with this value
}

// Error handling with try/catch
async function safeFetch(userId) {
  try {
    const data = await fetchUserData(userId);
    console.log("Success:", data.user.name, "has", data.posts.length, "posts");
    return data;
  } catch (error) {
    console.error("Failed:", error.message);
    return null; // return safe fallback
  }
}

safeFetch(42);

// Parallel execution with async/await
async function loadDashboard() {
  // WRONG — sequential, each waits for previous (slow!)
  // const user  = await getUser();
  // const posts = await getPosts(); // doesn't start until getUser completes

  // RIGHT — parallel, both start at the same time
  const [userResult, postsResult] = await Promise.all([
    delay(200).then(() => "User data"),
    delay(150).then(() => "Posts data")
  ]);
  console.log("Dashboard ready:", userResult, postsResult);
}

loadDashboard();
```

---

### 🏋️ Exercise 5B: Async Error Handling

Write an `async` function `loadUserSafely(username)` that fetches from `https://api.github.com/users/{username}`, handles errors gracefully (user not found, network error), and returns an object: `{ success: true, data }` on success or `{ success: false, error }` on failure.

```js
// Your solution:
// async function loadUserSafely(username) { ... }

// ANSWER:
async function loadUserSafely(username) {
  try {
    const response = await fetch(`https://api.github.com/users/${username}`);

    // Check HTTP status — fetch() doesn't throw on 404!
    if (!response.ok) {
      throw new Error(`User not found (HTTP ${response.status})`);
    }

    const data = await response.json();
    return { success: true, data };

  } catch (error) {
    // Catches both network errors AND our thrown error above
    return { success: false, error: error.message };
  }
}

// Test it:
async function main() {
  const result1 = await loadUserSafely("octocat");
  if (result1.success) {
    console.log("✅ Found:", result1.data.name, "(", result1.data.public_repos, "repos)");
  }

  const result2 = await loadUserSafely("this-user-definitely-does-not-exist-xyz-999");
  if (!result2.success) {
    console.log("❌ Error:", result2.error);
  }
}

main();
```

### Fetching Real Data (APIs)

The most common use of `async/await` is fetching data from a server using the built-in `fetch()` function.

```js
async function getUserInfo(username) {
  try {
    // 1. Fetch the data from the API
    const response = await fetch(`https://api.github.com/users/${username}`);
    
    // 2. Check if the response was successful (HTTP 200)
    if (!response.ok) {
      throw new Error(`Failed to fetch user: ${response.status}`);
    }
    
    // 3. Parse the JSON body
    const data = await response.json();
    
    // 4. Use the data
    console.log(`${data.name} has ${data.public_repos} public repos.`);
    return data;
  } catch (error) {
    console.error("Error fetching data:", error.message);
  }
}

getUserInfo("octocat");
```

---

## Chapter 7 — DOM Manipulation & Events

The DOM (Document Object Model) is the JS interface to HTML. This is where JS meets the browser. Let's learn it in 4 incremental steps.

### Step 1: Selecting and Changing Text

To change the page, you first have to grab the element you want to change.

```html
<h1 id="title">Hello World</h1>
<p class="desc">Learning DOM</p>

<script>
  // 1. Select by ID
  const title = document.getElementById("title");
  
  // 2. Select by CSS Selector (most flexible)
  const desc = document.querySelector(".desc");
  
  // 3. Change the text content
  title.textContent = "Hello JavaScript!";
  
  // 4. Change the CSS styles
  desc.style.color = "blue";
</script>
```

### Step 2: Creating and Appending Elements

You can build entirely new HTML elements from scratch and inject them into the page.

```html
<ul id="list"></ul>

<script>
  const list = document.getElementById("list");
  
  // 1. Create a new element in memory
  const newItem = document.createElement("li");
  
  // 2. Customize it
  newItem.textContent = "I was created by JS!";
  newItem.className = "list-item";
  
  // 3. Append it to the page
  list.appendChild(newItem);
</script>
```

### Step 3: Handling Clicks (Events)

JavaScript can listen for user interactions like clicks, typing, and hovering.

```html
<button id="myBtn">Click me: 0</button>

<script>
  const btn = document.getElementById("myBtn");
  let clicks = 0;
  
  // Add an event listener
  btn.addEventListener("click", function() {
    clicks++;
    btn.textContent = `Click me: ${clicks}`;
  });
</script>
```

### Step 4: Putting it all together

Let's combine these concepts into a simple feature: A button that adds items to a list.

```html
<input type="text" id="itemInput" placeholder="New item...">
<button id="addBtn">Add to List</button>
<ul id="myList"></ul>

<script>
  const input = document.getElementById("itemInput");
  const addBtn = document.getElementById("addBtn");
  const myList = document.getElementById("myList");
  
  addBtn.addEventListener("click", function() {
    const text = input.value;
    if (text === "") return; // Guard clause against empty items
    
    // Create new list item
    const li = document.createElement("li");
    li.textContent = text;
    
    // Append to list
    myList.appendChild(li);
    
    // Clear input
    input.value = "";
  });
</script>
```

---

## Chapter 8 — Error Handling & Defensive Programming

Real applications fail. How you handle failure defines your app's reliability.

```js
// ── Basic try/catch/finally ──────────────────────────────
function parseJSON(str) {
  try {
    const parsed = JSON.parse(str);    // throws SyntaxError on invalid JSON
    return { success: true, data: parsed };
  } catch (error) {
    // error.name = error type ("SyntaxError", "TypeError", etc.)
    // error.message = human-readable description
    return { success: false, error: error.message };
  } finally {
    // finally ALWAYS runs — used for cleanup (close connections, hide spinners)
    console.log("Parsing attempt complete");
  }
}

console.log(parseJSON('{"name":"Alice","age":28}')); // success
console.log(parseJSON('invalid json'));               // error

// ── Custom Error Types ───────────────────────────────────
class ValidationError extends Error {
  constructor(field, message) {
    super(message);           // calls Error constructor
    this.name  = "ValidationError";
    this.field = field;       // custom property
  }
}

class NetworkError extends Error {
  constructor(status, url) {
    super(`HTTP ${status} for ${url}`);
    this.name   = "NetworkError";
    this.status = status;
  }
}

function validateEmail(email) {
  if (!email)                    throw new ValidationError("email", "Email is required");
  if (!email.includes("@"))      throw new ValidationError("email", "Invalid email format");
  if (email.length > 254)        throw new ValidationError("email", "Email too long");
  return email.toLowerCase().trim();
}

try {
  console.log(validateEmail("alice@example.com"));  // "alice@example.com"
  console.log(validateEmail("not-an-email"));       // throws
} catch (error) {
  if (error instanceof ValidationError) {
    console.error(`Validation failed for field "${error.field}": ${error.message}`);
  } else {
    throw error; // re-throw unexpected errors — don't swallow them silently
  }
}

// ── Defensive Programming Patterns ──────────────────────
// Guard clauses — return early instead of deep nesting
function processOrder(order) {
  if (!order)          return { error: "No order provided" };
  if (!order.items)    return { error: "Order has no items" };
  if (order.items.length === 0) return { error: "Order is empty" };
  if (!order.userId)   return { error: "No user associated" };

  // Happy path — only reached if all guards pass
  const total = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return { success: true, total, itemCount: order.items.length };
}

console.log(processOrder(null));                        // { error: "No order provided" }
console.log(processOrder({ items: [], userId: 1 }));    // { error: "Order is empty" }
console.log(processOrder({
  userId: 1,
  items: [{ price: 10, qty: 2 }, { price: 5, qty: 3 }]
})); // { success: true, total: 35, itemCount: 2 }
```

---

## Chapter 9 — Modern ES6+ Features You'll Use Daily

### Modules (import/export)

> ⚠️ **Browser compatibility note:** `import`/`export` require either:
> - A `<script type="module">` tag in HTML, OR
> - A build tool like **Vite** or **webpack** (which is how React projects work)
>
> Copy-pasting these examples into a plain `<script>` tag gives `Unexpected token 'export'`. In this course the live preview runs as a regular script, so module syntax won't execute — but you'll use it constantly once you set up a real project.

```js
// math.js — named exports
export const PI = 3.14159;
export function add(a, b) { return a + b; }
export function multiply(a, b) { return a * b; }
export default class Calculator { /* ... */ } // one default export per file

// main.js — imports
import Calculator, { PI, add, multiply } from "./math.js";
import * as MathUtils from "./math.js"; // import everything as namespace
console.log(add(2, 3));        // 5
console.log(MathUtils.PI);     // 3.14159
```

### Destructuring Patterns

```js
// Rename + defaults in function params (extremely common in React)
function Button({ label, onClick, variant = "primary", disabled = false }) {
  console.log(label, variant, disabled);
}

// Object shorthand
const x = 10, y = 20;
const point = { x, y };  // same as { x: x, y: y }
console.log(point);       // { x: 10, y: 20 }

// Dynamic property names
const fieldName = "email";
const config = {
  [fieldName]: "user@example.com",         // computed key
  [`validate_${fieldName}`]: true           // computed key with template
};
console.log(config); // { email: "user@example.com", validate_email: true }
```

### Optional Chaining & Nullish Coalescing

```js
// Optional chaining (?.) — safe navigation through null/undefined
const user = {
  name: "Bob",
  address: { city: "Berlin" },
  getAge: () => 30
};

console.log(user?.name);              // "Bob"
console.log(user?.address?.zip);      // undefined (no error!)
console.log(user?.phone?.number);     // undefined (no error!)
console.log(user?.getAge?.());        // 30
console.log(user?.nonExistent?.());   // undefined (no error!)

// Nullish coalescing (??) — default only for null/undefined
// Different from || which also triggers for 0, "", false!
const userAge  = 0;
console.log(userAge || "Unknown");   // "Unknown" — BAD! 0 is a valid age
console.log(userAge ?? "Unknown");   // 0 — CORRECT! only null/undefined triggers ??

// Combining ?. with ??
const displayName = user?.profile?.displayName ?? user?.name ?? "Anonymous";
console.log(displayName); // "Bob" (profile.displayName is undefined, falls back to name)
```

### Iterators and Generators

```js
// Spread and rest with objects
const defaults = { theme: "dark", language: "en", fontSize: 14 };
const userPrefs = { fontSize: 18, showSidebar: true };

// Merge objects (later properties override earlier)
const finalConfig = { ...defaults, ...userPrefs };
console.log(finalConfig);
// { theme: "dark", language: "en", fontSize: 18, showSidebar: true }

// for...of — iterate any iterable (arrays, strings, Maps, Sets)
const colors = ["red", "green", "blue"];
for (const color of colors) {
  console.log(color);
}

// for...of with destructuring + entries()
for (const [index, color] of colors.entries()) {
  console.log(`${index}: ${color}`);
}


```

---

## Chapter 9B — The Event Loop (How JavaScript Really Works)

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

## Chapter 9C — Debounce & Throttle (Performance Patterns)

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

## Chapter 9D — Web Storage (localStorage, sessionStorage, Cookies)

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

## Chapter 9E — Intersection Observer (Lazy Loading & Infinite Scroll)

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

## Chapter 9F — Regular Expressions (Pattern Matching)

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

## Chapter 9G — requestAnimationFrame (Smooth Animations)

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

## Chapter 9H — Memory Leaks & Garbage Collection (Expert Level)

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

## Chapter 9I — WeakMap & WeakSet (Memory-Safe Data)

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

## Chapter 9J — Design Patterns (Module, Factory, Observer)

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

## Chapter 9K — Proxy & Reflect (Metaprogramming)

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

## Chapter 10 — Real Project: To-Do List App


Let's build a real application by combining everything from this course: DOM manipulation, events, arrays, and styling. We will build a Task Manager incrementally.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Task Manager</title>
  <style>
    body { font-family: sans-serif; background: #0a0c10; color: #e7eaf0; padding: 20px; }
    .container { max-width: 400px; margin: 0 auto; background: #141922; padding: 20px; border-radius: 8px; }
    .flex { display: flex; gap: 10px; margin-bottom: 20px; }
    input { flex: 1; padding: 10px; border-radius: 4px; border: 1px solid #333; background: #222; color: white; }
    button { padding: 10px 15px; background: #5fa8ff; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; }
    ul { list-style: none; padding: 0; }
    li { display: flex; justify-content: space-between; padding: 10px; background: #222; margin-bottom: 5px; border-radius: 4px; }
    li.done { text-decoration: line-through; opacity: 0.6; }
    .del-btn { background: #ff6b6b; padding: 5px 10px; color: white; border: none; border-radius: 4px; cursor: pointer; }
  </style>
</head>
<body>

<div class="container">
  <h2>Task Manager</h2>
  <div class="flex">
    <input type="text" id="taskInput" placeholder="Add a new task...">
    <button id="addBtn">Add</button>
  </div>
  <ul id="taskList"></ul>
</div>

<script>
  // 1. App State
  let tasks = [];
  let nextId = 1;

  // 2. DOM Elements
  const input = document.getElementById("taskInput");
  const addBtn = document.getElementById("addBtn");
  const taskList = document.getElementById("taskList");

  // 3. Render Function (Updates the DOM based on state)
  function render() {
    taskList.innerHTML = ""; // Clear existing list
    
    tasks.forEach(task => {
      const li = document.createElement("li");
      if (task.done) li.classList.add("done");
      
      const span = document.createElement("span");
      span.textContent = task.text;
      
      const actions = document.createElement("div");
      
      const toggleBtn = document.createElement("button");
      toggleBtn.textContent = task.done ? "Undo" : "Done";
      toggleBtn.style.marginRight = "5px";
      toggleBtn.onclick = () => {
        task.done = !task.done;
        render(); // Re-render when state changes
      };
      
      const delBtn = document.createElement("button");
      delBtn.textContent = "Delete";
      delBtn.className = "del-btn";
      delBtn.onclick = () => {
        tasks = tasks.filter(t => t.id !== task.id);
        render(); // Re-render when state changes
      };
      
      actions.appendChild(toggleBtn);
      actions.appendChild(delBtn);
      
      li.appendChild(span);
      li.appendChild(actions);
      taskList.appendChild(li);
    });
  }

  // 4. Event Listeners
  addBtn.addEventListener("click", () => {
    const text = input.value.trim();
    if (!text) return;
    
    tasks.push({ id: nextId++, text, done: false });
    input.value = "";
    render();
  });
  
  // Allow pressing Enter
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addBtn.click();
  });

  // Initial render
  render();
</script>

</body>
</html>
```

### Why this structure?
Notice how we separated the **State** (`tasks` array) from the **Render logic** (updating the DOM). Every time the state changes (adding, deleting, toggling), we simply update the array and call `render()` to sync the DOM. This pattern is exactly how modern frameworks like React work under the hood!

---

---

## Chapter 10B — What Is a Backend? (The Bridge)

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

## Chapter 11 — What You've Mastered

In this course you went from zero to building real JavaScript applications. You now know:

- ✅ Variables with `const`/`let` and why `var` is avoided
- ✅ All 7 primitive types and the falsy values
- ✅ Every function syntax including arrow functions and closures
- ✅ The Big 5 array methods: `map`, `filter`, `reduce`, `find`, `some`/`every`
- ✅ Object destructuring, spread, and optional chaining
- ✅ Promises and `async/await` for asynchronous programming
- ✅ DOM manipulation with `getElementById`, `querySelector`, `createElement`
- ✅ Event delegation — one listener instead of many
- ✅ Error handling with `try/catch` and custom Error classes
- ✅ Modern ES6+ features used in every professional codebase

**What's next?** With JavaScript mastered, you're ready for **React** — the library that takes these fundamentals and uses them to build complex UIs with components and state management.
