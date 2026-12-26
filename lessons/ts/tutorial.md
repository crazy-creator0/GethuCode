# TypeScript: JavaScript With Superpowers

## Chapter 1 — Why TypeScript?

> [!story]
> Kavi's order app is live. On Friday a customer orders 3 teas at ₹12 and the bill says **₹123**. The price came from a form as the text `"12"`, and `"12" + 3` glued the text together. Nobody saw it until Mani complained. Arun, a new developer, says: "TypeScript would have shown a red line under that before we even ran it." This track is about that red line: catching mistakes while you type, not after a customer finds them.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| TypeScript Is JavaScript With Types | 1.1 |
| Reading a Type Error | 1.2 |
| Types Disappear at Runtime | 1.3 |
| Inference: You Write Fewer Types Than You Think | 1.4 |
| How TypeScript Exercises Work | 1.5 |

### Lab 1.1 — TypeScript Is JavaScript With Types

TypeScript adds **types** to JavaScript. A checker (`tsc`, or your editor) reads them and warns you before the code runs. Then the types are erased and normal JavaScript runs.

```ts
function bill(price: number, glasses: number): number {
  return price * glasses;
}

console.log(bill(12, 3));          // 36
console.log(bill("12", 3));        // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.

const shop: string = "Kavi Tea Kadai";
let open: boolean = true;
open = "yes";                      // ❌ Type 'string' is not assignable to type 'boolean'.
console.log(shop, open);
```

Look at the preview: TypeScript lists the two errors **and** the JavaScript still runs, because types never change what the code does.

| Part | Example | Means |
|---|---|---|
| type annotation | `price: number` | "this must be a number" |
| return type | `): number {` | "this function gives back a number" |
| type error | red line, `TS2345` | the checker found a mismatch |
| compile | `tsc` | check types, then write plain `.js` |

> [!analogy]
> Types are labels on Kavi's jars: "SUGAR", "SALT". The labels don't change what's inside. They stop you from putting salt in the tea.

> [!mistake]
> **"TypeScript makes my code slower."** No. Types are removed before running; the JavaScript is the same.
> **"It compiled, so it's correct."** Types catch *shape* mistakes (string vs number), not logic mistakes (`price + glasses` instead of `*`).

**→ Challenge: Predict: Green, but Right?**

### Lab 1.2 — Reading a Type Error

Every error has three parts: **where** (line), **what** (the message) and a **code** (`TS2322`). Read the message slowly; it almost always says the fix.

```ts
type Order = { item: string; qty: number };

const order: Order = { item: "Tea", qty: "2" };        // ❌ Type 'string' is not assignable to type 'number'.
const order2: Order = { item: "Vada" };                 // ❌ Property 'qty' is missing
const order3: Order = { item: "Bun", qty: 1, sugar: true };   // ❌ Object literal may only specify known properties
console.log(order.item);
console.log(order.quantity);                            // ❌ Property 'quantity' does not exist. Did you mean...?
```

| Code | Message starts with | Usually means |
|---|---|---|
| TS2322 | Type 'X' is not assignable to type 'Y' | wrong value for a variable/property |
| TS2345 | Argument of type 'X' is not assignable… | wrong value passed to a function |
| TS2339 | Property 'p' does not exist on type… | typo, or the type doesn't have it |
| TS2741 | Property 'p' is missing… | you forgot a required property |
| TS18047 | 'x' is possibly 'null' | check for null first (Chapter 5) |
| TS7006 | Parameter 'x' implicitly has an 'any' type | add a type to the parameter |

> [!tip]
> Read **the last line** of a long error first. It's the most specific part: the exact property that doesn't match.

**→ Challenge: Read the Error Code**

### Lab 1.3 — Types Disappear at Runtime

Types exist only while checking. In the browser there is no `number` label, only JavaScript. So data that comes **from outside** (forms, APIs, localStorage) can still be wrong.

```ts
type MenuItem = { name: string; price: number };

// TypeScript trusts this claim. Nothing checks it while running!
const fromServer = JSON.parse('{"name":"Tea","price":"12"}') as MenuItem;
console.log(typeof fromServer.price);        // "string"  (the type lied)
console.log(fromServer.price + 3);           // "123"  the Friday bug is back

// The honest version: check, then trust.
const raw: unknown = JSON.parse('{"name":"Tea","price":"12"}');
const price = Number((raw as { price: unknown }).price);
console.log(price + 3);                      // 15
```

| Checked by TypeScript | NOT checked by TypeScript |
|---|---|
| your own code calling your own functions | JSON from a server |
| object shapes you build | form input values (always strings) |
| return types | localStorage, URL params |
| typos in property names | anything cast with `as` |

> [!mistake]
> **Using `as` to silence an error.** `as` says "trust me". It never converts or checks anything. Chapter 9 shows how to check outside data properly.

**→ Challenge: Do Types Exist at Runtime?**

### Lab 1.4 — Inference: You Write Fewer Types Than You Think

TypeScript **infers** (works out) most types from the values. Annotate inputs (parameters) and let TypeScript infer the rest.

```ts
let shop = "Kavi Tea Kadai";        // inferred: string
let teas = 40;                      // inferred: number
const menu = ["Tea", "Coffee"];     // inferred: string[]
const order = { item: "Tea", qty: 2, paid: false };   // { item: string; qty: number; paid: boolean }

teas = "forty";                     // ❌ Type 'string' is not assignable to type 'number'.
menu.push(5);                       // ❌ Argument of type 'number' is not assignable to parameter of type 'string'.

function double(n: number) {        // return type inferred: number
  return n * 2;
}
const big = double(teas);           // big: number
console.log(shop, big, order.item.toUpperCase());
```

| Write a type | Let TypeScript infer |
|---|---|
| function parameters | local variables with a value |
| exported/public function returns (as documentation) | small helper returns |
| empty arrays: `const list: string[] = []` | arrays with items |
| data from outside (`unknown`, then check) | results of your own functions |

> [!tip]
> In your editor, **hover** over any name to see its inferred type. It's the fastest way to learn.

> [!mistake]
> **Annotating everything:** `const x: number = 5` adds noise. **Annotating nothing:** parameters without types become `any` (error in strict mode, TS7006).

**→ Challenge: One Type Is Enough**

### Lab 1.5 — How TypeScript Exercises Work

TypeScript exercises are graded by the **real TypeScript compiler** in strict mode, plus tests:

1. **No type errors** in your code (no red lines).
2. **Type tests:** hidden code that uses your types. Some must compile (`ok`), and some must be **rejected** ("should be an error"). This is how we check your types are strict enough, not just present.
3. **Run tests:** your code runs like the JavaScript exercises.

```ts
// Your code
function bill(price: number, glasses: number): number {
  return price * glasses;
}

// A hidden test that must COMPILE:
const ok: number = bill(12, 3);
// A hidden test that must be an ERROR (so `any` would fail it):
bill("12", 3);   // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.
console.log(ok);
```

> [!try]
> Change `price: number` to `price: any` above. The second test stops being an error: with `any`, TypeScript stops protecting you. That's why `any` fails exercises.

**→ Challenge: Fix the ₹123 Bill**

**→ Challenge: Label the Inputs**

**→ Challenge: Make the Mistake an Error**

---

## Chapter 2 — Basic Types

> [!story]
> Arun starts typing Kavi's app from the bottom up: prices are numbers, item names are strings, the "open" switch is a boolean, and a tea comes in exactly three sizes. Each label he adds turns a future bug into a red line today.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| string, number, boolean | 2.1 |
| Arrays and Tuples | 2.2 |
| Literal Types and Simple Unions | 2.3 |
| any, unknown, never, null and undefined | 2.4 |
| let vs const: Widening and `as const` | 2.5 |

### Lab 2.1 — string, number, boolean

```ts
const item: string = "Masala tea";
const price: number = 12;          // integers and decimals: all `number`
const gst: number = 0.05;
const open: boolean = true;
const big: bigint = 9007199254740993n;   // rare: huge whole numbers

let note = `Today: ${item} ₹${price}`;   // inferred string
note = 42;                          // ❌ Type 'number' is not assignable to type 'string'.

console.log(item.toUpperCase(), price.toFixed(2), open, big);
const shout = () => price.toUpperCase();   // ❌ Property 'toUpperCase' does not exist on type 'number'.
```

| Type | Values | Common methods TypeScript knows |
|---|---|---|
| `string` | `"Tea"`, `` `₹${p}` `` | `.length`, `.toUpperCase()`, `.includes()` |
| `number` | `12`, `0.05`, `NaN` | `.toFixed()`, `Math.round(n)` |
| `boolean` | `true`, `false` | used in `if` |
| `bigint` | `10n` | money in paise at bank scale |

> [!mistake]
> **`String`, `Number`, `Boolean` with capitals** are wrapper objects. Always write lowercase `string`, `number`, `boolean`.

**→ Challenge: Small Letters, Please**

### Lab 2.2 — Arrays and Tuples

```ts
const menu: string[] = ["Tea", "Coffee", "Vada"];
const prices: Array<number> = [12, 15, 10];     // same as number[]
const empty: string[] = [];                      // annotate empty arrays

menu.push("Bun");
prices.push("20");                // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.

// A tuple: fixed length, a type per position
const line: [string, number] = ["Tea", 2];
const [name, qty] = line;         // name: string, qty: number
const wrong: [string, number] = [2, "Tea"];   // ❌ Type 'number' is not assignable to type 'string'.

// readonly: nobody can change it
const sizes: readonly string[] = ["small", "regular", "large"];
sizes.push("jumbo");              // ❌ Property 'push' does not exist on type 'readonly string[]'.

console.log(menu, prices, empty, name, qty, sizes);
```

| Write | Means | Use for |
|---|---|---|
| `string[]` | list of strings, any length | menus, names |
| `Array<number>` | same as `number[]` | when the inside is long: `Array<Order \| null>` |
| `[string, number]` | exactly 2: string then number | pairs like `["Tea", 2]`, React's `useState` |
| `readonly T[]` | can't push/pop/change | config, constants |

> [!mistake]
> **`const` doesn't freeze arrays.** `const menu = []` can still `push`. Use `readonly` (or `as const`, Lab 2.5) to stop changes.

**→ Challenge: Type the Menu**

**→ Challenge: A Line on the Bill (Tuple)**

### Lab 2.3 — Literal Types and Simple Unions

A **literal type** is one exact value. Join them with `|` (a **union**: "one of these") to allow only certain values.

```ts
type Size = "small" | "regular" | "large";
type Rating = 1 | 2 | 3 | 4 | 5;

let cup: Size = "regular";
cup = "large";
cup = "jumbo";                    // ❌ Type '"jumbo"' is not assignable to type 'Size'.

function sizePrice(size: Size): number {
  if (size === "small") return 10;
  if (size === "large") return 18;
  return 12;
}

let id: string | number = 101;    // a union of two types
id = "A-101";
console.log(sizePrice(cup), id);
sizePrice("Large");               // ❌ Argument of type '"Large"' is not assignable to parameter of type 'Size'.
```

| Pattern | Example | Real use |
|---|---|---|
| string literals | `"small" \| "large"` | sizes, statuses, button variants |
| number literals | `1 \| 2 \| 3` | ratings, dice |
| mixed union | `string \| number` | ids that can be either |
| `type` alias | `type Size = …` | give the union a name, reuse it |

> [!tip]
> Your editor autocompletes literal unions. Typing `sizePrice("` shows the three sizes. Typos become impossible.

**→ Challenge: Only Three Sizes**

### Lab 2.4 — any, unknown, never, null and undefined

```ts
// any: turns checking OFF. Avoid.
let anything: any = "Tea";
try {
  anything.fly();                 // no type error...
} catch (e) {
  console.log("...but it crashed while running:", (e as Error).message);
}

// unknown: "I don't know yet". You must check before using.
let data: unknown = JSON.parse('"Tea"');
data.toUpperCase();               // ❌ 'data' is of type 'unknown'.
if (typeof data === "string") {
  console.log(data.toUpperCase()); // fine: checked
}

// null and undefined are their own types in strict mode
let customer: string | null = null;
const len = () => customer.length;   // ❌ 'customer' is possibly 'null'.
customer = "Mani";
console.log(customer.length);     // fine after assignment

// never: a value that can't exist (a function that always throws)
function fail(msg: string): never {
  throw new Error(msg);
}
console.log(typeof fail);
```

| Type | Means | Use |
|---|---|---|
| `any` | anything, no checks | almost never (old JS migration) |
| `unknown` | anything, must check first | JSON, user input, `catch (e)` |
| `null` / `undefined` | empty | `string \| null` for "maybe missing" |
| `never` | impossible | functions that throw, exhaustive checks (Ch 5) |
| `void` | function returns nothing useful | `function log(): void` |

> [!mistake]
> **`any` spreads.** `const x = anything.price` is also `any`, and so is everything built from it. One `any` can silently switch off checking across a file.

**→ Challenge: any swallowing safety**

**→ Challenge: Handle Unknown Data**

**→ Challenge: Spot the Silent any**

### Lab 2.5 — let vs const: Widening and `as const`

```ts
let a = "small";                  // widened to string (it can change)
const b = "small";                // stays the literal "small"

type Size = "small" | "regular" | "large";
let mine: Size = a;               // ❌ Type 'string' is not assignable to type 'Size'.
let yours: Size = b;              // fine

const order = { size: "small" };          // size: string (objects are mutable)
const fixed = { size: "small" } as const; // size: "small", and readonly
const sizes = ["small", "regular", "large"] as const;   // readonly ["small", "regular", "large"]
type FromList = (typeof sizes)[number];   // "small" | "regular" | "large"

const pick: FromList = "regular";
console.log(mine, yours, order.size, fixed.size, pick);
```

| Code | Inferred type |
|---|---|
| `let x = "tea"` | `string` |
| `const x = "tea"` | `"tea"` |
| `{ size: "small" }` | `{ size: string }` |
| `{ size: "small" } as const` | `{ readonly size: "small" }` |
| `["a", "b"] as const` | `readonly ["a", "b"]` |

> [!tip]
> `as const` + `(typeof list)[number]` lets you write a list **once** and get the type for free. No duplicate lists to keep in sync.

**→ Challenge: Why Is It string?**

**→ Challenge: Inference gotcha**

---

## Chapter 3 — Objects: Types and Interfaces

> [!story]
> An order in Kavi's app is an object: item, quantity, size, maybe a note, maybe a customer. Divya's page reads `order.qty`, the kitchen screen reads `order.quantity`, and nobody notices they disagree. Arun writes the shape down **once** as a type, and every screen has to follow it.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Describing an Object | 3.1 |
| Optional and readonly Properties | 3.2 |
| interface vs type, extends and & | 3.3 |
| Index Signatures and Record | 3.4 |
| Structural Typing and Excess Property Checks | 3.5 |

### Lab 3.1 — Describing an Object

```ts
type Order = {
  id: number;
  item: string;
  qty: number;
  paid: boolean;
};

const o: Order = { id: 1, item: "Tea", qty: 2, paid: false };

function line(order: Order): string {
  return `${order.qty} × ${order.item}`;
}

console.log(line(o));
console.log(o.quantity);          // ❌ Property 'quantity' does not exist on type 'Order'.
const bad: Order = { id: 2, item: "Vada" };   // ❌ Type '{ id: number; item: string; }' is missing the following properties
```

| Part | Example | Means |
|---|---|---|
| type alias | `type Order = { … }` | name a shape |
| property | `qty: number;` | must exist, must be a number |
| use as parameter | `(order: Order)` | only accept that shape |
| nested | `customer: { name: string }` | objects inside objects |

> [!mistake]
> **Writing the shape inline everywhere:** `(o: { id: number; item: string })` in five places drifts apart. Name it once with `type`.

**→ Challenge: Write the Order Type**

### Lab 3.2 — Optional and readonly Properties

```ts
type Order = {
  readonly id: number;      // set once, never changed
  item: string;
  qty: number;
  note?: string;            // optional: string | undefined
  customer?: { name: string; phone?: string };
};

const o: Order = { id: 7, item: "Tea", qty: 1 };
o.qty = 2;                  // fine
o.id = 8;                   // ❌ Cannot assign to 'id' because it is a read-only property.

const len = () => o.note.length;    // ❌ 'o.note' is possibly 'undefined'.
console.log(o.note?.length ?? 0);   // 0: optional chaining + default
console.log(o.customer?.phone ?? "no phone");
```

| Write | Means | Real use |
|---|---|---|
| `note?: string` | may be missing | form fields the user can skip |
| `readonly id` | can't be reassigned | ids, created dates |
| `a?.b` | stop if `a` is missing | nested optional data |
| `x ?? d` | default if null/undefined | display fallbacks |

> [!mistake]
> **`?` vs `| undefined`:** `note?: string` means the key may be absent. `note: string | undefined` means the key must be written (even as `undefined`). Use `?` for "optional".

**→ Challenge: Optional Note, Fixed Id**

### Lab 3.3 — interface vs type, extends and &

```ts
interface MenuItem {
  name: string;
  price: number;
}
interface Drink extends MenuItem {     // everything in MenuItem, plus more
  hot: boolean;
}

type Snack = MenuItem & { veg: boolean };   // intersection: both shapes

const tea: Drink = { name: "Tea", price: 12, hot: true };
const vada: Snack = { name: "Vada", price: 10, veg: true };
const cold: Drink = { name: "Juice", price: 30 };   // ❌ Property 'hot' is missing

type Status = "new" | "ready" | "served";   // unions: only with `type`
console.log(tea, vada, ((s: Status) => s)("ready"));
```

| | `interface` | `type` |
|---|---|---|
| object shapes | ✓ | ✓ |
| extend | `extends` | `&` |
| unions, literals, tuples | ✗ | ✓ |
| merge two declarations of same name | ✓ (declaration merging) | ✗ (error) |
| common rule | objects & classes, public APIs | everything else |

> [!tip]
> Pick one style for object shapes in a project and stay consistent. Both are fine; mixing randomly is what confuses teammates.

**→ Challenge: Drinks Extend Menu Items**

**→ Challenge: interface or type?**

### Lab 3.4 — Index Signatures and Record

When you don't know the keys in advance (prices by item name, counts by day), describe the **key type** and **value type**.

```ts
const stock: { [item: string]: number } = { Tea: 40, Vada: 25 };
stock["Bun"] = 10;
stock.Tea = "lots";               // ❌ Type 'string' is not assignable to type 'number'.

type Size = "small" | "regular" | "large";
const sizePrice: Record<Size, number> = { small: 10, regular: 12, large: 18 };
const missing: Record<Size, number> = { small: 10, regular: 12 };   // ❌ Property 'large' is missing

const sales: Record<string, number> = {};
for (const item of ["Tea", "Vada", "Tea"]) {
  sales[item] = (sales[item] ?? 0) + 1;
}
console.log(stock, sizePrice, sales);
```

| Write | Keys | Use |
|---|---|---|
| `{ [k: string]: number }` | any string | dictionaries, counts |
| `Record<string, number>` | same, shorter | the usual choice |
| `Record<Size, number>` | exactly those keys, all required | lookup tables for a union |
| `Map<string, number>` | any, with `.get()` | lots of adds/deletes (JS Ch 7) |

> [!mistake]
> **`Record<string, T>` lies a little:** `sales["Coffee"]` has type `number` even if it's missing. Use `?? 0`, or turn on `noUncheckedIndexedAccess` (Chapter 12).

**→ Challenge: Price for Every Size**

### Lab 3.5 — Structural Typing and Excess Property Checks

TypeScript checks **shape**, not names. If an object has the needed properties, it fits, even if it has more.

```ts
type Point = { x: number; y: number };
function show(p: Point) { return `(${p.x}, ${p.y})`; }

const table = { x: 3, y: 4, label: "Table 3" };
console.log(show(table));               // fine: it has x and y (extra is OK)

show({ x: 1, y: 2, label: "T1" });      // ❌ Object literal may only specify known properties

type Customer = { name: string };
type Supplier = { name: string };
const s: Supplier = { name: "Milk Co" };
const c: Customer = s;                  // fine: same shape, different names
console.log(c.name);
```

| Situation | Extra properties | Why |
|---|---|---|
| fresh object literal `{…}` passed/assigned | ✗ error | probably a typo |
| variable passed | ✓ allowed | it may be a bigger object |
| two types with same shape | compatible | structure matters, not the name |

> [!mistake]
> **Thinking the type name protects you:** `CustomerId` and `OrderId` both `= number` are interchangeable. To make them different, use a **brand** (Chapter 11).

**→ Challenge: Why Does the Literal Fail?**

**→ Challenge: Structural typing surprise**

---

## Chapter 4 — Typed Functions

> [!story]
> Kavi's app has a `bill()` function used by the counter, the parcel page and the daily report. Someone calls it with the arguments swapped, someone else forgets the parcel flag, and a third person passes a callback that returns nothing. Typed functions make every caller follow the same contract.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Parameter and Return Types | 4.1 |
| Optional, Default and Rest Parameters | 4.2 |
| Function Types and Callbacks | 4.3 |
| never, Overloads and Type Predicates (Preview) | 4.4 |
| Typing Functions You Didn't Write | 4.5 |

### Lab 4.1 — Parameter and Return Types

```ts
function bill(price: number, glasses: number): number {
  return price * glasses;
}

const gst = (amount: number): number => Math.round(amount * 0.05);

function receipt(item: string, total: number): string {
  return `${item}: ₹${total}`;
}

function log(message: string): void {    // void: returns nothing useful
  console.log("[kadai]", message);
}

log(receipt("Tea", bill(12, 3) + gst(36)));

function half(n: number): number {      // ❌ Function lacks ending return statement
  if (n > 0) return n / 2;
}
```

| Part | Example | Why |
|---|---|---|
| parameter types | `(price: number)` | callers must pass the right thing |
| return type | `): number` | the function must keep its promise |
| arrow function | `(a: number): number => …` | same rules |
| `void` | `(): void` | "don't use my return value" |

> [!tip]
> Writing the return type catches mistakes **inside** the function (like a missing `return` on one path). Inference alone would just say `number | undefined`.

**→ Challenge: Spot the Missing Return**

### Lab 4.2 — Optional, Default and Rest Parameters

```ts
function bill(price: number, glasses = 1, parcel?: boolean): number {
  return price * glasses + (parcel ? 5 : 0);
}
console.log(bill(12), bill(12, 3), bill(12, 3, true));

function total(...amounts: number[]): number {
  return amounts.reduce((sum, a) => sum + a, 0);
}
console.log(total(12, 15, 10));
total(12, "15");                     // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.

// Many options? Use one typed object, destructured with defaults.
type BillOptions = { price: number; glasses?: number; parcel?: boolean };
function bill2({ price, glasses = 1, parcel = false }: BillOptions): number {
  return price * glasses + (parcel ? 5 : 0);
}
console.log(bill2({ price: 12, parcel: true }));
bill2({ price: 12, glases: 2 });     // ❌ Object literal may only specify known properties
```

| Write | Type inside | Caller may |
|---|---|---|
| `glasses = 1` | `number` | skip it |
| `parcel?: boolean` | `boolean \| undefined` | skip it |
| `...amounts: number[]` | `number[]` | pass any count |
| `{ a, b = 1 }: Opts` | per property | pass an object, in any order |

> [!mistake]
> **Optional parameter before a required one:** `(a?: number, b: number)` is an error. Optional ones go last, or use an options object.

**→ Challenge: Type the Bill Function**

**→ Challenge: Options Object With Defaults**

### Lab 4.3 — Function Types and Callbacks

Functions are values, so they have types too: `(input types) => return type`.

```ts
type PriceRule = (price: number) => number;

const festival: PriceRule = p => p * 0.9;   // p is inferred: number
const normal: PriceRule = p => p;

function applyRule(prices: number[], rule: PriceRule): number[] {
  return prices.map(rule);
}
console.log(applyRule([12, 15], festival));

const broken: PriceRule = p => `${p}`;     // ❌ Type 'string' is not assignable to type 'number'.

// Callback with two parameters, and one that returns nothing
function eachOrder(orders: string[], fn: (item: string, index: number) => void): void {
  orders.forEach(fn);
}
eachOrder(["Tea", "Vada"], (item, i) => console.log(i + 1, item));
```

| Write | Meaning | Seen in |
|---|---|---|
| `(n: number) => number` | takes a number, gives a number | price rules, `map` |
| `(item: T, i: number) => void` | callback, result ignored | `forEach`, event handlers |
| `() => Promise<void>` | async callback | button click → save |
| `type Rule = …` | a named function type | passing strategies around |

> [!tip]
> When a function type is known (like `rule: PriceRule`), you don't need to annotate the callback's parameters. TypeScript infers them from where it's used ("contextual typing").

**→ Challenge: A Price Rule Type**

### Lab 4.4 — never, Overloads and Type Predicates (Preview)

```ts
function fail(message: string): never {      // never returns normally
  throw new Error(message);
}

function priceOf(item: string): number {
  if (item === "Tea") return 12;
  if (item === "Vada") return 10;
  return fail(`No price for ${item}`);       // never fits anywhere, so this is fine
}
console.log(priceOf("Tea"));

// Overloads: different input → different output type
function parse(input: string): number;
function parse(input: string[]): number[];
function parse(input: string | string[]): number | number[] {
  return Array.isArray(input) ? input.map(Number) : Number(input);
}
const one = parse("12");          // number
const many = parse(["12", "15"]); // number[]
console.log(one + 1, many.length);
```

| Tool | When |
|---|---|
| `never` return | function always throws or loops forever |
| overloads | the return type depends on the input type (rare; try a union or generic first) |
| `x is T` predicate | a function that checks a type (Chapter 9) |

> [!mistake]
> **Overusing overloads:** most of the time a union parameter or a generic (Chapter 6) is simpler. Overloads are for library-style APIs.

**→ Challenge: Never Returns**

### Lab 4.5 — Typing Functions You Didn't Write

Real projects use typed libraries. Reading their function types is a daily skill.

```ts
// From lib.dom.d.ts (simplified):
// setTimeout(handler: () => void, timeout?: number): number
const timer: number = setTimeout(() => console.log("tea ready"), 0);

// Array methods are fully typed:
const prices = [12, 15, 10];
const labels: string[] = prices.map(p => `₹${p}`);      // map returns string[] here
const cheap = prices.find(p => p < 11);                  // number | undefined
console.log(labels, cheap ?? "none");

const sorted = prices.toSorted((a, b) => a - b);         // compare fn: (a, b) => number
prices.sort((a, b) => a > b);                            // ❌ Type 'boolean' is not assignable to type 'number'.
console.log(timer > 0, sorted);
```

| Signature | Read it as |
|---|---|
| `find(pred: (v: T) => boolean): T \| undefined` | "may not find it: check for undefined" |
| `map<U>(fn: (v: T) => U): U[]` | "the result type is whatever your callback returns" |
| `sort(compare?: (a: T, b: T) => number)` | "return a number, not a boolean" |

> [!tip]
> Ctrl/Cmd + click a function in your editor jumps to its type. Reading `.d.ts` files is how seniors learn APIs fast.

**→ Challenge: What Does find() Return?**

---

## Chapter 5 — Unions and Narrowing

> [!story]
> An order can be paid by cash, UPI or card, and each one carries different details: cash has `given`, UPI has an `upiId`, card has the last 4 digits. Kavi's old code checked `if (payment.upiId)` and crashed on cash. Arun models "one of these" with a union, and TypeScript forces every screen to check which one it has before touching its details.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Union Types: "One of These" | 5.1 |
| Narrowing With typeof, Truthiness and Equality | 5.2 |
| Narrowing With in, instanceof and Array.isArray | 5.3 |
| Discriminated Unions | 5.4 |
| Exhaustiveness: Never Forget a Case | 5.5 |

### Lab 5.1 — Union Types: "One of These"

```ts
type Id = number | string;

function showId(id: Id): string {
  return id.toUpperCase();          // ❌ Property 'toUpperCase' does not exist on type 'number'.
}

function showId2(id: Id): string {
  if (typeof id === "string") return id.toUpperCase();   // here id: string
  return `#${id}`;                                        // here id: number
}
console.log(showId2(42), showId2("a-7"));
```

With a union you may only use what **all** members share, until you **narrow** (check which one it is).

| Union | Shared without narrowing | After narrowing |
|---|---|---|
| `string \| number` | `.toString()` | `.toUpperCase()` / `.toFixed()` |
| `string \| null` | nothing | everything on `string` |
| `Cash \| Upi` | common properties like `kind` | all properties of that member |

**→ Challenge: A Price in Two Shapes**

### Lab 5.2 — Narrowing With typeof, Truthiness and Equality

```ts
function format(value: string | number | boolean): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return value.toFixed(2);
  return value ? "yes" : "no";        // only boolean is left
}
console.log(format(" Tea "), format(12), format(true));

function greet(name: string | null | undefined): string {
  if (!name) return "Vanakkam!";      // removes null, undefined and ""
  return `Vanakkam, ${name}!`;
}
console.log(greet(null), greet("Mani"));

function sameTable(a: string | number, b: string | boolean) {
  if (a === b) return a.toUpperCase();   // both must be string here
  return "different";
}
console.log(sameTable("t1", "t1"));
```

| Check | Narrows | Careful |
|---|---|---|
| `typeof x === "string"` | primitives | `typeof null === "object"` |
| `if (x)` | removes null/undefined/false | also removes `0` and `""` |
| `x !== null` | removes only null | keeps `0` and `""` |
| `x === y` | to the common type | |

> [!mistake]
> **`if (qty)` on a number:** `0` is falsy, so "0 teas" looks like "no value". Use `qty !== undefined`.

**→ Challenge: Format an Id**

**→ Challenge: What Is Left After the Check?**

**→ Challenge: Spot the Zero Bug**

### Lab 5.3 — Narrowing With in, instanceof and Array.isArray

```ts
type Cash = { given: number };
type Upi = { upiId: string };

function describe(p: Cash | Upi): string {
  if ("upiId" in p) return `UPI from ${p.upiId}`;   // p: Upi
  return `Cash ₹${p.given}`;                        // p: Cash
}
console.log(describe({ given: 50 }), describe({ upiId: "mani@okbank" }));

function when(d: Date | string): string {
  return d instanceof Date ? d.toDateString() : d;   // class check
}
console.log(when("today"));

function count(items: string | string[]): number {
  return Array.isArray(items) ? items.length : 1;
}
console.log(count("Tea"), count(["Tea", "Vada"]));
```

| Check | Use for |
|---|---|
| `"key" in obj` | object types with different keys |
| `x instanceof Date` | classes: `Date`, `Error`, `HTMLElement`, your own |
| `Array.isArray(x)` | `T \| T[]` |

**→ Challenge: Cash or UPI?**

### Lab 5.4 — Discriminated Unions

The best pattern: give every member a shared **tag** property (`kind`, `type`, `status`) with a literal value. Checking the tag narrows everything.

```ts
type Payment =
  | { kind: "cash"; given: number }
  | { kind: "upi"; upiId: string }
  | { kind: "card"; last4: string };

function label(p: Payment): string {
  switch (p.kind) {
    case "cash": return `Cash, change from ₹${p.given}`;
    case "upi":  return `UPI ${p.upiId}`;
    case "card": return `Card ••••${p.last4}`;
  }
}
console.log(label({ kind: "card", last4: "4242" }));

const wrong: Payment = { kind: "upi", given: 50 };   // ❌ Object literal may only specify known properties
```

| Real-world union | Tag | Members |
|---|---|---|
| payments | `kind` | cash, upi, card |
| loading data | `status` | idle, loading, success, error |
| Redux/React actions | `type` | add, remove, clear |
| shapes, events, messages | `type` | each with its own fields |

> [!tip]
> This is the most useful TypeScript pattern in frontend work. You'll use it in React state and reducers constantly.

**→ Challenge: Label Every Payment**

### Lab 5.5 — Exhaustiveness: Never Forget a Case

When Kavi adds a new payment kind, every `switch` must handle it. Make TypeScript tell you.

```ts
type Payment =
  | { kind: "cash"; given: number }
  | { kind: "upi"; upiId: string }
  | { kind: "wallet"; app: string };     // new!

function assertNever(x: never): never {
  throw new Error("Unhandled: " + JSON.stringify(x));
}

function label(p: Payment): string {
  switch (p.kind) {
    case "cash": return "Cash";
    case "upi": return "UPI";
    default: return assertNever(p);      // ❌ Argument of type '{ kind: "wallet"; app: string; }' is not assignable to parameter of type 'never'.
  }
}
console.log(label({ kind: "cash", given: 20 }));
```

Add `case "wallet": return "Wallet";` and the error disappears: every case is covered, so only `never` reaches `default`.

| Without the check | With `assertNever` |
|---|---|
| new kind silently falls through | compile error at every switch that misses it |
| bug found by a customer | bug found by the compiler |

> [!mistake]
> **`default: return "Other"`** hides new cases forever. Use `default` only for `assertNever`.

**→ Challenge: Catch the Forgotten Case**

---

## Chapter 6 — Generics

> [!story]
> Arun writes `firstItem(list)` for the menu. Then Divya needs it for orders, and Kavi for customers. Three copies, or one version that takes `any` and loses all types? Neither. A **generic** is a function with a blank to fill in: "give me a list of *something*, and I'll give you back *that same something*."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Why Generics? | 6.1 |
| Inference and Multiple Type Parameters | 6.2 |
| Constraints: extends and keyof | 6.3 |
| Generic Types and Interfaces | 6.4 |
| Generics in Everyday Code | 6.5 |

### Lab 6.1 — Why Generics?

```ts
function firstAny(list: any[]): any {          // works for everything... and checks nothing
  return list[0];
}
const a = firstAny(["Tea", "Vada"]);
const crash = () => a.toFixed(2);              // no error here... but it would crash: a is a string

function first<T>(list: T[]): T | undefined {  // T = "the type of the items"
  return list[0];
}
const drink = first(["Tea", "Coffee"]);        // T = string, drink: string | undefined
const price = first([12, 15]);                 // T = number
console.log(drink?.toUpperCase(), price?.toFixed(1));
const oops = () => drink?.toFixed(2);          // ❌ Property 'toFixed' does not exist on type 'string'.
```

| Version | Type safety | Reuse |
|---|---|---|
| one function per type | ✓ | ✗ (copies) |
| `any` | ✗ | ✓ |
| generic `<T>` | ✓ | ✓ |

> [!analogy]
> A generic is a tiffin box with a label slot. The box works for idli or rice; whatever you put in is what you get out, and the label says which.

**→ Challenge: A Generic first()**

### Lab 6.2 — Inference and Multiple Type Parameters

You rarely write `<string>` yourself. TypeScript infers `T` from the arguments.

```ts
function pair<A, B>(a: A, b: B): [A, B] {
  return [a, b];
}
const p = pair("Tea", 12);               // [string, number]
const q = pair<string, boolean>("Open", true);   // explicit (rarely needed)

function last<T>(list: readonly T[]): T | undefined {
  return list[list.length - 1];
}
console.log(p, q, last(["a", "b"]));

function mapList<T, U>(list: T[], fn: (item: T) => U): U[] {
  return list.map(fn);
}
const lengths = mapList(["Tea", "Vada"], s => s.length);   // number[]
console.log(lengths);
```

| Name | Convention |
|---|---|
| `T` | the main type ("Type") |
| `U`, `V` | second, third |
| `K`, `V` | key and value (`Map<K, V>`) |
| descriptive | `TItem`, `TResult` in bigger code |

**→ Challenge: Names Meet Prices**

### Lab 6.3 — Constraints: extends and keyof

Sometimes the "something" must have certain properties. `extends` sets a minimum.

```ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
console.log(longest("Masala tea", "Tea"), longest([1, 2], [1, 2, 3]));
longest(10, 20);                                   // ❌ Argument of type 'number' is not assignable

// keyof: the union of an object's keys
type Item = { name: string; price: number; veg: boolean };
type ItemKey = keyof Item;                         // "name" | "price" | "veg"

function pluck<T, K extends keyof T>(list: T[], key: K): T[K][] {
  return list.map(item => item[key]);
}
const menu: Item[] = [{ name: "Tea", price: 12, veg: true }, { name: "Egg puff", price: 20, veg: false }];
const names = pluck(menu, "name");                 // string[]
const prices = pluck(menu, "price");               // number[]
pluck(menu, "cost");                               // ❌ Argument of type '"cost"' is not assignable
console.log(names, prices);
```

| Constraint | Means | Example |
|---|---|---|
| `T extends { length: number }` | anything with a length | strings, arrays |
| `K extends keyof T` | a real key of T | `pluck`, `sortBy`, `groupBy` |
| `T[K]` | the type at that key | `Item["price"]` is `number` |

**→ Challenge: Generic narrowing failure**

**→ Challenge: Pluck a Column**

### Lab 6.4 — Generic Types and Interfaces

Types can have blanks too. This is how API responses, boxes and lists are typed.

```ts
type ApiResponse<T> = {
  ok: boolean;
  data: T;
  error?: string;
};

type MenuItem = { name: string; price: number };
const menuRes: ApiResponse<MenuItem[]> = { ok: true, data: [{ name: "Tea", price: 12 }] };
const countRes: ApiResponse<number> = { ok: true, data: 42 };
const badRes: ApiResponse<number> = { ok: true, data: "42" };   // ❌ Type 'string' is not assignable to type 'number'.

interface Box<T = string> {          // default type
  value: T;
}
const label: Box = { value: "Tea" };          // T = string by default
const qty: Box<number> = { value: 2 };

type Pair<K, V> = { key: K; value: V };
const entry: Pair<string, number> = { key: "Tea", value: 40 };
console.log(menuRes.data[0].name, countRes.data, label, qty, entry);
```

| Type | Where you meet it |
|---|---|
| `Array<T>` | every list |
| `Promise<T>` | every `async` function (Chapter 9) |
| `Map<K, V>`, `Set<T>` | lookups |
| `ApiResponse<T>` | your own API layer |
| `React.useState<T>` | React state (React track) |

**→ Challenge: Longest of Two**

**→ Challenge: Type the API Response**

### Lab 6.5 — Generics in Everyday Code

```ts
function groupBy<T, K extends string>(list: T[], keyOf: (item: T) => K): Record<K, T[]> {
  const out = {} as Record<K, T[]>;
  for (const item of list) {
    const k = keyOf(item);
    (out[k] ??= []).push(item);
  }
  return out;
}

type Order = { item: string; table: "t1" | "t2"; qty: number };
const orders: Order[] = [
  { item: "Tea", table: "t1", qty: 2 },
  { item: "Vada", table: "t2", qty: 1 },
  { item: "Coffee", table: "t1", qty: 1 }
];
const byTable = groupBy(orders, o => o.table);      // Record<"t1" | "t2", Order[]>
console.log(byTable.t1.length, byTable.t2[0].item);

const stock = new Map<string, number>([["Tea", 40]]);
const seen = new Set<string>();
seen.add("Tea");
seen.add(5);                                         // ❌ Argument of type 'number' is not assignable to parameter of type 'string'.
console.log(stock.get("Tea"), seen.size);
```

> [!mistake]
> **Generic that isn't needed:** `function len<T>(s: string): number` uses no `T`. If a type parameter appears only once, you probably don't need it.
> **Returning `T` you didn't receive:** `function make<T>(): T` can't actually build a T. That's a lie waiting to happen.

**→ Challenge: Do You Need a Generic?**

**→ Challenge: Group Orders by Table**

---

## Chapter 7 — Utility Types

> [!story]
> Arun has one `MenuItem` type. Now he needs: a version for the "edit item" form where every field is optional, a public version without the cost price, a read-only version for the display screen, and a price table for every size. Writing four new types by hand means four places to update. **Utility types** build new types from the one you have.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Partial, Required and Readonly | 7.1 |
| Pick and Omit | 7.2 |
| Record: Lookup Tables | 7.3 |
| ReturnType, Parameters, Awaited, NonNullable | 7.4 |
| Deriving Types From Values (typeof, keyof, as const) | 7.5 |

### Lab 7.1 — Partial, Required and Readonly

```ts
type MenuItem = { id: number; name: string; price: number; veg: boolean };

// Editing: the form may change only some fields
function update(item: MenuItem, changes: Partial<MenuItem>): MenuItem {
  return { ...item, ...changes };
}
const tea: MenuItem = { id: 1, name: "Tea", price: 12, veg: true };
console.log(update(tea, { price: 14 }));
update(tea, { price: "14" });                 // ❌ Type 'string' is not assignable to type 'number'.

type Draft = { name?: string; price?: number };
const ready: Required<Draft> = { name: "Bun", price: 8 };   // all needed now

const shown: Readonly<MenuItem> = tea;
shown.price = 1;                               // ❌ Cannot assign to 'price' because it is a read-only property.
console.log(ready, shown.name);
```

| Utility | Makes | Real use |
|---|---|---|
| `Partial<T>` | every property optional | update/patch functions, form drafts |
| `Required<T>` | every property required | after validation |
| `Readonly<T>` | every property read-only | props, state, config |

**→ Challenge: Patch a Menu Item**

### Lab 7.2 — Pick and Omit

```ts
type MenuItem = { id: number; name: string; price: number; cost: number; veg: boolean };

type PublicItem = Omit<MenuItem, "cost">;          // hide the cost price from customers
type PriceTag = Pick<MenuItem, "name" | "price">;   // only what the label needs
type NewItem = Omit<MenuItem, "id">;                // the server creates the id

const tag: PriceTag = { name: "Tea", price: 12 };
const item: PublicItem = { id: 1, name: "Tea", price: 12, veg: true };
const leak: PublicItem = { id: 1, name: "Tea", price: 12, veg: true, cost: 6 };   // ❌ Object literal may only specify known properties
const add: NewItem = { name: "Bun", price: 8, cost: 4, veg: true };
console.log(tag, item, add);
```

| Utility | Keeps | Example |
|---|---|---|
| `Pick<T, K>` | only keys K | card that shows name + price |
| `Omit<T, K>` | everything except K | hide secrets, drop `id` before create |

> [!tip]
> `Omit` does not check that the key exists: `Omit<MenuItem, "cots">` silently does nothing. Double-check spelling (or use `Pick` with the keys you want).

**→ Challenge: Hide the Cost Price**

### Lab 7.3 — Record: Lookup Tables

```ts
type Size = "small" | "regular" | "large";
const sizePrice: Record<Size, number> = { small: 10, regular: 12, large: 18 };

type Status = "new" | "cooking" | "ready";
const statusColor: Record<Status, string> = {
  new: "#999",
  cooking: "#f90",
  ready: "#2a2",
};

const labels: Record<Status, string> = { new: "New", cooking: "Cooking" };   // ❌ Property 'ready' is missing
console.log(sizePrice.large, statusColor.ready, labels);
```

When Kavi adds a `"served"` status, every `Record<Status, …>` table turns red until it gets a value. No screen forgets.

**→ Challenge: Colour for Every Status**

### Lab 7.4 — ReturnType, Parameters, Awaited, NonNullable

These read types **from functions and other types**, so you never copy them.

```ts
function makeOrder(item: string, qty: number) {
  return { item, qty, at: Date.now(), status: "new" as const };
}
type Order = ReturnType<typeof makeOrder>;   // { item: string; qty: number; at: number; status: "new" }
type OrderArgs = Parameters<typeof makeOrder>;   // [item: string, qty: number]

async function loadMenu() {
  return [{ name: "Tea", price: 12 }];
}
type Menu = Awaited<ReturnType<typeof loadMenu>>;   // { name: string; price: number }[]

type MaybeName = string | null | undefined;
type Name = NonNullable<MaybeName>;          // string

const o: Order = makeOrder("Tea", 2);
const args: OrderArgs = ["Vada", 1];
const m: Menu = [{ name: "Bun", price: 8 }];
const n: Name = "Mani";
const bad: Name = null;                      // ❌ Type 'null' is not assignable to type 'string'.
console.log(o.status, makeOrder(...args).item, m.length, n);
```

| Utility | Gives | Real use |
|---|---|---|
| `ReturnType<typeof f>` | what `f` returns | types of factory/selector results |
| `Parameters<typeof f>` | `f`'s arguments as a tuple | wrappers, `debounce(f)` |
| `Awaited<P>` | what a promise resolves to | API helpers |
| `NonNullable<T>` | T without null/undefined | after a null check |

**→ Challenge: Type From the Function**

### Lab 7.5 — Deriving Types From Values (typeof, keyof, as const)

The "single source of truth" trick: write data once, derive types from it.

```ts
const SIZES = ["small", "regular", "large"] as const;
type Size = (typeof SIZES)[number];                  // "small" | "regular" | "large"

const PRICES = { tea: 12, coffee: 15, vada: 10 } as const;
type Item = keyof typeof PRICES;                     // "tea" | "coffee" | "vada"

function price(item: Item, size: Size): number {
  return PRICES[item] + (size === "large" ? 6 : size === "small" ? -2 : 0);
}
console.log(price("tea", "large"));
price("bun", "small");                               // ❌ Argument of type '"bun"' is not assignable to parameter of type
for (const s of SIZES) console.log(s);              // a real array too
```

| From | Write | Get |
|---|---|---|
| array value | `(typeof ARR)[number]` | union of its items |
| object value | `keyof typeof OBJ` | union of its keys |
| object value | `(typeof OBJ)[keyof typeof OBJ]` | union of its values |
| function | `ReturnType<typeof f>` | its result type |

> [!mistake]
> **Forgetting `as const`:** without it, `SIZES` is `string[]`, so `Size` becomes plain `string`, and nothing is checked.

**→ Challenge: Sizes From One List**

**→ Challenge: Which Utility Type?**

---

## Chapter 8 — TypeScript and the DOM

> [!story]
> Kavi's order page reads the quantity box, listens for clicks and updates the total. In JavaScript, a renamed id meant `null.value` and a blank page. TypeScript knows every HTML element type from `lib.dom.d.ts`: it reminds you that an element might not exist, and that only an `<input>` has `.value`.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| querySelector Returns Element | null | 8.1 |
| Handling null: if, ?., ! and a Helper | 8.2 |
| Event Types | 8.3 |
| as vs satisfies | 8.4 |
| A Typed Form Handler | 8.5 |

### Lab 8.1 — querySelector Returns Element | null

The preview has a small demo page: a title `#demo-title`, text `#demo-text`, an input `#demo-input`, a button `#demo-btn` and a box `#demo-box`.

```ts
const title = document.querySelector("#demo-title");     // Element | null
title.textContent = "Kavi Tea Kadai";                    // ❌ 'title' is possibly 'null'.

if (title) title.textContent = "Kavi Tea Kadai";          // narrowed: Element

const h3 = document.querySelector("h3");                  // HTMLHeadingElement | null (tag names are known)
const input = document.querySelector<HTMLInputElement>("#demo-input");   // you say what it is
if (input) {
  input.value = "2";
  console.log("qty box says", input.value);
}
console.log(h3?.tagName);
```

| Call | Type you get |
|---|---|
| `querySelector("h3")` | `HTMLHeadingElement \| null` (from the tag) |
| `querySelector("#id")` | `Element \| null` (TypeScript can't read ids) |
| `querySelector<HTMLInputElement>("#id")` | `HTMLInputElement \| null` |
| `getElementById("id")` | `HTMLElement \| null` |
| `querySelectorAll("li")` | `NodeListOf<HTMLLIElement>` |

> [!mistake]
> **`Element` has no `.value`.** Only `HTMLInputElement`, `HTMLSelectElement`, `HTMLTextAreaElement` do. Ask for the specific type.

**→ Challenge: Read a Box That May Be Missing**

### Lab 8.2 — Handling null: if, ?., ! and a Helper

```ts
// 1. if: safest, and you can show a helpful error
const box = document.querySelector<HTMLDivElement>("#demo-box");
if (!box) throw new Error("#demo-box is missing from the page");
box.style.background = "#fff3cd";                 // box: HTMLDivElement from here on

// 2. ?. : do nothing if missing
document.querySelector("#demo-text")?.classList.add("ready");

// 3. ! : "I promise it exists" (no check at runtime!)
const btn = document.querySelector<HTMLButtonElement>("#demo-btn")!;
btn.textContent = "Order tea";

// 4. A helper that checks once, everywhere
function $<T extends Element>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}
const qty = $<HTMLInputElement>("#demo-input");
qty.value = "3";
console.log(box.tagName, btn.textContent, qty.value);
```

| Way | If missing | Use when |
|---|---|---|
| `if (!el) throw …` | clear error message | the page must have it |
| `el?.x()` | silently skipped | optional parts |
| `el!` | crash later with a vague error | you're certain (tests, right after creating it) |
| helper `$()` | clear error, once | real apps |

> [!mistake]
> **Sprinkling `!` everywhere** turns TypeScript's null safety off. Each `!` is a promise you must keep.

**→ Challenge: Read the Quantity Box**

**→ Challenge: A Safe $ Helper**

**→ Challenge: Spot the Dangerous !**

### Lab 8.3 — Event Types

```ts
const btn = document.querySelector<HTMLButtonElement>("#demo-btn")!;
const input = document.querySelector<HTMLInputElement>("#demo-input")!;

btn.addEventListener("click", (e) => {            // e: MouseEvent (from the event name)
  console.log("clicked at", e.clientX, e.clientY);
});

input.addEventListener("input", (e) => {
  const target = e.target as HTMLInputElement;     // target is EventTarget | null
  console.log("typing:", target.value);
});

input.addEventListener("keydown", (e) => {        // e: KeyboardEvent
  if (e.key === "Enter") console.log("order placed:", input.value);
});

function onSubmit(e: SubmitEvent): void {
  e.preventDefault();
}
input.addEventListener("click", onSubmit);       // ❌ Type 'MouseEvent' is missing the following properties from type 'SubmitEvent'
```

| Event name | `e` type | Useful properties |
|---|---|---|
| `click` | `MouseEvent` | `clientX`, `button` |
| `input`, `change` | `Event` | `target` (cast to the input type) |
| `keydown` | `KeyboardEvent` | `key`, `ctrlKey` |
| `submit` | `SubmitEvent` | `submitter`, `preventDefault()` |

> [!tip]
> `e.currentTarget` is the element you attached the listener to, and is usually a better choice than `e.target` (which can be a child element).

**→ Challenge: Type the Click Handler**

### Lab 8.4 — as vs satisfies

`as` **overrides** TypeScript ("trust me"). `satisfies` **checks** a value against a type but keeps its precise inferred type.

```ts
type Theme = Record<"bg" | "text" | "accent", string>;

const lie = { bg: "#fff", text: "#222" } as Theme;          // no error... accent is missing!
console.log("accent is", lie.accent);                       // undefined at runtime

const theme = { bg: "#fff", text: "#222", accent: "#0a7" } satisfies Theme;
const broken = { bg: "#fff", text: "#222" } satisfies Theme;   // ❌ Property 'accent' is missing

const routes = { home: "/", menu: "/menu" } satisfies Record<string, string>;
routes.menu;           // still known: "menu" exists (with a plain annotation it would be any string key)
console.log(theme.accent, routes.home);
```

| | `as Type` | `satisfies Type` | `: Type` |
|---|---|---|---|
| checks the value | barely | ✓ | ✓ |
| keeps exact inferred type | ✗ | ✓ | ✗ |
| use for | DOM narrowing you're sure of | config objects, lookup tables | normal variables |

> [!mistake]
> **`as` to make an error go away** is the most common way AI-written TypeScript hides bugs. When you see `as`, ask: "what checks this at runtime?"

**→ Challenge: satisfies the Theme**

**→ Challenge: What Does as Check?**

### Lab 8.5 — A Typed Form Handler

```ts
type OrderForm = { item: string; qty: number; parcel: boolean };

function readForm(form: HTMLFormElement): OrderForm {
  const data = new FormData(form);
  const qty = Number(data.get("qty"));
  if (!Number.isInteger(qty) || qty < 1) throw new Error("Quantity must be 1 or more");
  return {
    item: String(data.get("item") ?? ""),
    qty,
    parcel: data.get("parcel") === "on",
  };
}

const form = document.createElement("form");
form.innerHTML = '<input name="item" value="Tea"><input name="qty" value="2"><input type="checkbox" name="parcel" checked>';
const order = readForm(form);
console.log(order);
const wrong: OrderForm = { item: "Tea", qty: "2", parcel: true };   // ❌ Type 'string' is not assignable to type 'number'.
```

| Step | Why |
|---|---|
| `FormData` values are `FormDataEntryValue \| null` | they're strings (or files), never numbers |
| convert with `Number()` / `=== "on"` | turn text into the real type |
| validate, then return the typed object | the rest of the app can trust `OrderForm` |

**→ Challenge: From the Form to a Booking**

---

## Chapter 9 — Async Code and API Data

> [!story]
> Kavi's menu now comes from a server. One morning the server sends `price: "12"` instead of `12`, and another day it sends `null` for the whole menu. The app trusted the data because the code said `as MenuItem[]`. Arun's rule: **data from outside is `unknown` until you check it.** This chapter is how professionals type async code without lying.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Promise&lt;T&gt; and async Functions | 9.1 |
| Don't Lie About JSON | 9.2 |
| Type Guards: functions that check | 9.3 |
| Parse, Don't Trust: Validating API Data | 9.4 |
| Errors Are unknown | 9.5 |
| Loading States as a Discriminated Union | 9.6 |

### Lab 9.1 — Promise&lt;T&gt; and async Functions

```ts
type MenuItem = { name: string; price: number };

function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function loadMenu(): Promise<MenuItem[]> {      // async always returns a Promise
  await wait(100);
  return [{ name: "Tea", price: 12 }, { name: "Vada", price: 10 }];
}

async function main() {
  const menu = await loadMenu();                      // MenuItem[]
  console.log(menu.map(m => m.name).join(", "));
  const p = loadMenu();                               // Promise<MenuItem[]>, forgot await
  const bad = () => p.length;                         // ❌ Property 'length' does not exist on type 'Promise<MenuItem[]>'.
}
main();
```

| Write | Means |
|---|---|
| `Promise<T>` | "a T later" |
| `async function f(): Promise<T>` | returns T, wrapped in a promise |
| `await p` | unwraps `Promise<T>` to `T` |
| `Promise<void>` | finishes, gives nothing |
| `Promise.all([a, b])` | `Promise<[A, B]>`, a typed tuple |

> [!tip]
> A forgotten `await` is a classic bug. TypeScript catches it when you use the result as if it were the value (like `.length` above).

**→ Challenge: Type the Loader**

### Lab 9.2 — Don't Lie About JSON

`res.json()` returns `Promise<any>`. Writing `as MenuItem[]` hides the risk; it doesn't remove it.

```ts
type MenuItem = { name: string; price: number };
const fakeServer = '[{"name":"Tea","price":"12"},{"name":"Vada"}]';

// 🚫 The lie: compiles fine, wrong at runtime
const lying = JSON.parse(fakeServer) as MenuItem[];
console.log(lying[0].price + 1);              // "121"
console.log(typeof lying[1].price);           // "undefined" (no price at all)

// ✅ The truth: unknown, then check
const raw: unknown = JSON.parse(fakeServer);
raw[0];                                       // ❌ 'raw' is of type 'unknown'.
if (Array.isArray(raw)) console.log("items:", raw.length);
```

| Source | Honest type |
|---|---|
| `JSON.parse(text)` | `unknown` |
| `await res.json()` | `unknown` (assign it: `const data: unknown = await res.json()`) |
| `localStorage.getItem(k)` | `string \| null` |
| `catch (e)` | `unknown` |

**→ Challenge: any vs unknown**

**→ Challenge: What Type Is JSON.parse?**

### Lab 9.3 — Type Guards: functions that check

A **type guard** returns `value is Type`. If it returns true, TypeScript narrows the value.

```ts
type MenuItem = { name: string; price: number };

function isMenuItem(x: unknown): x is MenuItem {
  return typeof x === "object" && x !== null
    && typeof (x as MenuItem).name === "string"
    && typeof (x as MenuItem).price === "number";
}

const raw: unknown = JSON.parse('[{"name":"Tea","price":12},{"name":"Bun","price":"8"}]');
if (Array.isArray(raw)) {
  const good = raw.filter(isMenuItem);          // MenuItem[]: filter understands guards
  console.log(good.map(i => `${i.name} ₹${i.price}`));
  console.log("rejected:", raw.length - good.length);
}

function isString(x: unknown): x is string { return typeof x === "string"; }
const values: unknown[] = ["Tea", 12, "Vada"];
const strings = values.filter(isString);        // string[]
console.log(strings.join(" + "));
```

> [!mistake]
> **A guard that doesn't check what it claims.** `function isItem(x: unknown): x is MenuItem { return true; }` compiles, and lies. TypeScript trusts your guard completely, so test it.

**→ Challenge: TypeScript unknown narrowing trap**

**→ Challenge: Write a Type Guard**

### Lab 9.4 — Parse, Don't Trust: Validating API Data

```ts
type MenuItem = { name: string; price: number };
type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function parseMenu(raw: unknown): Result<MenuItem[]> {
  if (!Array.isArray(raw)) return { ok: false, error: "Menu is not a list" };
  const items: MenuItem[] = [];
  for (const [i, x] of raw.entries()) {
    if (typeof x !== "object" || x === null) return { ok: false, error: `Item ${i} is not an object` };
    const { name, price } = x as Record<string, unknown>;
    const p = typeof price === "string" ? Number(price) : price;   // accept "12" too
    if (typeof name !== "string" || typeof p !== "number" || Number.isNaN(p)) {
      return { ok: false, error: `Item ${i} has a bad name or price` };
    }
    items.push({ name, price: p });
  }
  return { ok: true, value: items };
}

const r = parseMenu(JSON.parse('[{"name":"Tea","price":"12"},{"name":"Vada","price":10}]'));
if (r.ok) console.log(r.value);               // MenuItem[]
else console.log("Error:", r.error);
console.log(parseMenu(null));
```

| Approach | Safety | Effort |
|---|---|---|
| `as T` | none | zero |
| hand-written guard / parser | ✓ | medium |
| schema library (Zod, Valibot) | ✓ + derives the type | small, but a dependency |

> [!tip]
> In real projects, teams use **Zod**: `const Menu = z.array(z.object({ name: z.string(), price: z.number() }))` and `type Menu = z.infer<typeof Menu>`. It's the same idea as this lab, done by a library.

**→ Challenge: Parse the Menu Safely**

### Lab 9.5 — Errors Are unknown

```ts
async function load(): Promise<string> {
  throw new Error("Server is down");
}

async function main() {
  try {
    await load();
  } catch (e) {                                 // e: unknown (anything can be thrown)
    console.log(e.message);                      // ❌ 'e' is of type 'unknown'.
    const message = e instanceof Error ? e.message : String(e);
    console.log("Could not load:", message);
  }
}
main();
```

| Thrown | Safe way to read it |
|---|---|
| `new Error("x")` | `e instanceof Error ? e.message : …` |
| a string `throw "x"` | `String(e)` |
| anything | a helper `errorMessage(e: unknown): string` |

**→ Challenge: Read Any Error**

### Lab 9.6 — Loading States as a Discriminated Union

```ts
type MenuItem = { name: string; price: number };
type Load<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };

function render(state: Load<MenuItem[]>): string {
  switch (state.status) {
    case "idle": return "Press load";
    case "loading": return "Loading…";
    case "success": return state.data.map(i => i.name).join(", ");
    case "error": return "Oops: " + state.message;
  }
}

console.log(render({ status: "loading" }));
console.log(render({ status: "success", data: [{ name: "Tea", price: 12 }] }));
const impossible: Load<number> = { status: "loading", data: 5 };   // ❌ Object literal may only specify known properties
```

| Old way (booleans) | Problem | Union way |
|---|---|---|
| `loading`, `error`, `data` flags | `loading: true` **and** `error` set at once | only one status at a time |
| `data` may be undefined in "success" | extra null checks | `data` exists only in success |

**→ Challenge: Model the Loading State**

---

## Chapter 10 — Classes, Modules and Enums

> [!story]
> Kavi's app has grown into many files: `menu.ts`, `cart.ts`, `payments.ts`. The cart is a class with a total that must never be set from outside. Payment providers (cash, UPI, card) must all have the same methods. And a teammate keeps asking "should statuses be an enum?" This chapter answers all three.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Typed Classes: public, private, readonly | 10.1 |
| implements and abstract | 10.2 |
| Modules: export, import and import type | 10.3 |
| Enums vs Union Literals vs as const | 10.4 |
| Types for Libraries: .d.ts and @types | 10.5 |

### Lab 10.1 — Typed Classes: public, private, readonly

```ts
type Line = { item: string; price: number; qty: number };

class Cart {
  readonly createdAt = new Date();       // set once
  private lines: Line[] = [];            // only Cart's own methods can touch it
  #secret = "real JS private";           // # = private even at runtime

  constructor(public readonly table: string) {}   // shorthand: declares + assigns this.table

  add(item: string, price: number, qty = 1): this {
    this.lines.push({ item, price, qty });
    return this;                          // allows chaining
  }

  get total(): number {
    return this.lines.reduce((s, l) => s + l.price * l.qty, 0);
  }
}

const cart = new Cart("t1").add("Tea", 12, 2).add("Vada", 10);
console.log(cart.table, cart.total);
cart.lines = [];                          // ❌ Property 'lines' is private and only accessible within class 'Cart'.
const reset = () => { cart.total = 0; };  // ❌ Cannot assign to 'total' because it is a read-only property.
```

| Modifier | Who can use it | Note |
|---|---|---|
| `public` (default) | everyone | |
| `private` | this class only | TypeScript-only check |
| `protected` | this class and subclasses | |
| `#field` | this class only | enforced by JavaScript too |
| `readonly` | read by all, set once | |

**→ Challenge: A Cart With a Private List**

### Lab 10.2 — implements and abstract

An `interface` can describe what a class must provide. `implements` makes TypeScript check it.

```ts
interface PaymentMethod {
  readonly name: string;
  pay(amount: number): string;
}

class Cash implements PaymentMethod {
  readonly name = "Cash";
  pay(amount: number) { return `Collect ₹${amount}`; }
}

class Upi implements PaymentMethod {
  readonly name = "UPI";
  pay(amount: string) { return `Request ₹${amount}`; }   // ❌ Property 'pay' in type 'Upi' is not assignable to the same property in base type
}

abstract class Report {
  abstract rows(): string[];              // subclasses must write this
  print(): string { return this.rows().join("\n"); }   // shared code
}
class DailyReport extends Report {
  rows() { return ["Tea: 40", "Vada: 25"]; }
}
const methods: PaymentMethod[] = [new Cash()];
console.log(methods.map(m => m.pay(36)), new DailyReport().print());
```

| Tool | Gives | Use for |
|---|---|---|
| `implements I` | a check that the class has I's members | plugins, providers, adapters |
| `abstract class` | shared code + required methods | templates with common behaviour |
| `extends` | inherit code | keep shallow; prefer composition |

> [!tip]
> In frontend code you'll write few classes (React uses functions). Interfaces describing **objects** are far more common than class hierarchies.

**→ Challenge: Implement the Payment Interface**

### Lab 10.3 — Modules: export, import and import type

Each `.ts` file is a module. Types are exported and imported just like values.

```text
// menu.ts
export type MenuItem = { name: string; price: number };
export const MENU: MenuItem[] = [{ name: "Tea", price: 12 }];
export function priceOf(name: string): number | undefined {
  return MENU.find(m => m.name === name)?.price;
}

// cart.ts
import { priceOf } from "./menu";          // a value (exists at runtime)
import type { MenuItem } from "./menu";    // a type only (erased; no runtime import)

export default class Cart { /* … */ }

// main.ts
import Cart from "./cart";                 // default import
import * as menu from "./menu";            // namespace import: menu.MENU, menu.priceOf
```

| Syntax | Use |
|---|---|
| `export type X = …` | share a type |
| `import type { X }` | import only a type (clear, and removed from the JS) |
| `export default` | one main thing per file (components) |
| named exports | everything else; better for refactoring and auto-imports |

> [!mistake]
> **Circular imports** (`a.ts` imports `b.ts` which imports `a.ts`) cause `undefined` at runtime. `import type` doesn't count, so moving shared types into `types.ts` often fixes it.

**→ Challenge: Which Import Disappears?**

### Lab 10.4 — Enums vs Union Literals vs as const

```ts
// 1. enum: a TypeScript feature that creates a real object at runtime
enum StatusEnum { New = "new", Cooking = "cooking", Ready = "ready" }
const s1: StatusEnum = StatusEnum.Ready;

// 2. union of literals: types only, nothing at runtime (most common today)
type Status = "new" | "cooking" | "ready";
const s2: Status = "ready";

// 3. as const object: a runtime object AND a type, with plain JavaScript
const STATUS = { New: "new", Cooking: "cooking", Ready: "ready" } as const;
type StatusValue = (typeof STATUS)[keyof typeof STATUS];   // "new" | "cooking" | "ready"
const s3: StatusValue = STATUS.Ready;

const s4: StatusEnum = "ready";        // ❌ Type '"ready"' is not assignable to type 'StatusEnum'.
console.log(s1, s2, s3, Object.values(STATUS));
```

| | enum | union literal | `as const` object |
|---|---|---|---|
| runtime object | ✓ | ✗ | ✓ |
| plain JavaScript | ✗ (TS-only syntax) | ✓ | ✓ |
| accepts `"ready"` string | ✗ | ✓ | ✓ |
| works with "erasable syntax only" (Node type stripping) | ✗ | ✓ | ✓ |
| team default today | rarely | **yes** | when you need to loop over values |

> [!tip]
> Node.js can now run `.ts` files by just **stripping** types. Enums and `namespace` can't be stripped, which is another reason modern code prefers unions and `as const`.

**→ Challenge: Statuses as const**

**→ Challenge: enum or Union?**

### Lab 10.5 — Types for Libraries: .d.ts and @types

```text
// A library written in plain JS ships its types in a .d.ts file:
// node_modules/dayjs/index.d.ts
declare function dayjs(date?: string | Date): Dayjs;
interface Dayjs {
  format(template?: string): string;
  add(value: number, unit: "day" | "month"): Dayjs;
}
export default dayjs;

// Library without types? Install community types:
//   npm i -D @types/lodash
// Or declare the minimum yourself (types/legacy.d.ts):
declare module "legacy-printer" {
  export function printBill(text: string): void;
}

// Values the page provides (e.g. from a <script> tag):
declare const APP_VERSION: string;
```

| File / package | Contains |
|---|---|
| `.d.ts` | only types (declarations), no code |
| `@types/x` | community types for library `x` |
| `declare module "x"` | your own minimal types for an untyped library |
| `declare const X: T` | "this global exists at runtime, trust me" |

**→ Challenge: Types for the Old Printer**

---

## Chapter 11 — Advanced Types

> [!story]
> The app is stable, and now Arun wants the types to do more work: build a "getter" type from any object, unwrap whatever a promise holds, allow only event names like `"order:new"`, and make sure a `CustomerId` is never passed where an `OrderId` is expected. These are the tools library authors use. You don't need them every day, but you must be able to **read** them.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| keyof, typeof and Indexed Access | 11.1 |
| Mapped Types | 11.2 |
| Conditional Types and infer | 11.3 |
| Template Literal Types | 11.4 |
| Branded Types: Same Shape, Different Meaning | 11.5 |

### Lab 11.1 — keyof, typeof and Indexed Access

```ts
type Order = { id: number; item: string; qty: number; customer: { name: string; phone: string } };

type OrderKey = keyof Order;                  // "id" | "item" | "qty" | "customer"
type Qty = Order["qty"];                      // number
type Customer = Order["customer"];            // { name: string; phone: string }
type Phone = Order["customer"]["phone"];      // string
type IdOrQty = Order["id" | "qty"];           // number

const config = { taxRate: 0.05, currency: "INR", tables: 6 };
type Config = typeof config;                  // { taxRate: number; currency: string; tables: number }

function get<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const o: Order = { id: 1, item: "Tea", qty: 2, customer: { name: "Mani", phone: "98" } };
const name: string = get(o, "customer").name;
const qty: string = get(o, "qty");            // ❌ Type 'number' is not assignable to type 'string'.
console.log(name, get(config, "currency"));
```

| Write | Reads as |
|---|---|
| `keyof T` | "the keys of T" |
| `T[K]` | "the type of T's property K" |
| `T[number]` | "the item type of array T" |
| `typeof value` | "the type of this variable" |

**→ Challenge: A Typed get()**

### Lab 11.2 — Mapped Types

A mapped type loops over keys to build a new type. `Partial`, `Readonly` and `Record` are mapped types.

```ts
type MyPartial<T> = { [K in keyof T]?: T[K] };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
type Nullable<T> = { [K in keyof T]: T[K] | null };
type Flags<T> = { [K in keyof T]: boolean };

type Item = { name: string; price: number };
const draft: MyPartial<Item> = { price: 12 };
const touched: Flags<Item> = { name: true, price: false };    // which form fields were edited
const cleared: Nullable<Item> = { name: null, price: 0 };

// Renaming keys with `as` + template literals
type Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };
const getters: Getters<Item> = { getName: () => "Tea", getPrice: () => 12 };
const wrong: Getters<Item> = { getName: () => "Tea" };        // ❌ Property 'getPrice' is missing
console.log(draft, touched, cleared, getters.getPrice());
```

| Pattern | Builds |
|---|---|
| `{ [K in keyof T]: X }` | same keys, new value type |
| `{ [K in keyof T]?: … }` / `-?` | add / remove optional |
| `{ readonly [K …] }` / `-readonly` | add / remove readonly |
| `{ [K in keyof T as NewName]: … }` | renamed keys |

**→ Challenge: Make Every Field Nullable**

### Lab 11.3 — Conditional Types and infer

`A extends B ? X : Y` is an `if` for types. `infer` pulls a type out of another.

```ts
type IsString<T> = T extends string ? "yes" : "no";
type A = IsString<"Tea">;                    // "yes"
type B = IsString<42>;                       // "no"

type ItemOf<T> = T extends (infer U)[] ? U : T;
type C = ItemOf<string[]>;                   // string
type D = ItemOf<number>;                     // number

type Unwrap<T> = T extends Promise<infer V> ? V : T;
type E = Unwrap<Promise<{ name: string }>>;  // { name: string }

// Distributes over unions: removes null from each member
type NoNull<T> = T extends null | undefined ? never : T;
type F = NoNull<string | null | number>;     // string | number

const a: A = "yes";
const e: E = { name: "Tea" };
const f: F = null;                           // ❌ Type 'null' is not assignable to type 'F'.
console.log(a, e);
```

| Built-in | Is defined as (roughly) |
|---|---|
| `NonNullable<T>` | `T extends null \| undefined ? never : T` |
| `ReturnType<F>` | `F extends (...a: any) => infer R ? R : never` |
| `Awaited<P>` | unwraps promises (recursively) |
| `Exclude<T, U>` | `T extends U ? never : T` |
| `Extract<T, U>` | `T extends U ? T : never` |

**→ Challenge: Unwrap the Array**

**→ Challenge: Read the Conditional Type**

### Lab 11.4 — Template Literal Types

```ts
type Entity = "order" | "menu" | "payment";
type Action = "new" | "update" | "delete";
type EventName = `${Entity}:${Action}`;          // 9 combinations

function on(event: EventName, fn: () => void) { console.log("listening", event); fn(); }
on("order:new", () => {});
on("order:created", () => {});                   // ❌ Argument of type '"order:created"' is not assignable

type Px = `${number}px`;
const w: Px = "120px";
const h: Px = "120";                             // ❌ Type '"120"' is not assignable to type '`${number}px`'.

type Handler = `on${Capitalize<"click" | "submit">}`;   // "onClick" | "onSubmit"
const ok: Handler = "onSubmit";
console.log(w, ok);
```

| Pattern | Real use |
|---|---|
| `` `${A}:${B}` `` | event names, route keys, i18n keys |
| `` `${number}px` `` | CSS values |
| `Capitalize`, `Uppercase`, `Lowercase` | `onClick`-style handler names |

**→ Challenge: Only Valid Event Names**

### Lab 11.5 — Branded Types: Same Shape, Different Meaning

`CustomerId` and `OrderId` are both numbers, so structural typing mixes them up (Lab 3.5). A **brand** adds a fake property that only exists in the type.

```ts
type Brand<T, B extends string> = T & { readonly __brand: B };
type OrderId = Brand<number, "OrderId">;
type CustomerId = Brand<number, "CustomerId">;

const orderId = (n: number) => n as OrderId;       // the only place we "cast"
const customerId = (n: number) => n as CustomerId;

function cancelOrder(id: OrderId): string { return `Cancelled order ${id}`; }

const o = orderId(101);
const c = customerId(7);
console.log(cancelOrder(o));
cancelOrder(c);                                    // ❌ Argument of type 'CustomerId' is not assignable to parameter of type 'OrderId'.
cancelOrder(101);                                  // ❌ Argument of type 'number' is not assignable to parameter of type 'OrderId'.
```

| Brand | Stops |
|---|---|
| `OrderId` vs `CustomerId` | passing the wrong id |
| `Paise` vs `Rupees` | mixing units (₹12 vs 1200 paise) |
| `ValidatedEmail` | using an email before it's checked |

> [!mistake]
> **Advanced types everywhere** make code hard to read. Use them in shared helpers and library-like code; keep app code simple.

**→ Challenge: Don't Mix the Ids**

---

## Chapter 12 — Tooling, Config and Moving From JavaScript

> [!story]
> Kavi's app is 40 JavaScript files, and Arun can't stop the shop for a month to rewrite it. He sets up TypeScript so old `.js` files keep working, turns on checks one by one, and adds a type-check step to CI so nobody can merge red lines. This is how real teams adopt TypeScript.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| tsc and tsconfig.json | 12.1 |
| What strict Turns On | 12.2 |
| Moving a JavaScript Project, Step by Step | 12.3 |
| Type Checking in the Editor, Lint and CI | 12.4 |
| Reading Library Types | 12.5 |

### Lab 12.1 — tsc and tsconfig.json

```text
npm i -D typescript          # the compiler (TypeScript 7 is the fast native version)
npx tsc --init               # creates tsconfig.json
npx tsc --noEmit             # check types only (Vite/esbuild do the actual build)
npx tsc --noEmit --watch     # re-check on every save
```

```text
// tsconfig.json for a Vite frontend
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "skipLibCheck": true,
    "verbatimModuleSyntax": true
  },
  "include": ["src"]
}
```

| Option | Does |
|---|---|
| `target` | which JavaScript version to output |
| `lib` | which built-in APIs exist (DOM for browsers) |
| `moduleResolution: "bundler"` | resolve imports like Vite does |
| `strict` | turns on the important safety checks (always on for new code) |
| `noEmit` | only check; the bundler builds |
| `skipLibCheck` | don't re-check `node_modules` types (faster) |

> [!tip]
> Vite, esbuild and Node's type stripping **don't check types**; they only remove them. Something still has to run `tsc --noEmit` (your editor, a script, CI).

**→ Challenge: Which Tool Checks Types?**

### Lab 12.2 — What strict Turns On

```ts
// strictNullChecks: null is not a string
function shout(name: string | null) {
  return name.toUpperCase();                   // ❌ 'name' is possibly 'null'.
}

// noImplicitAny: parameters need types
function add(a, b) { return a + b; }           // ❌ Parameter 'a' implicitly has an 'any' type.

// strictFunctionTypes, strictBindCallApply, useUnknownInCatchVariables, ...
try { JSON.parse("{"); } catch (e) {
  const msg = e instanceof Error ? e.message : "unknown";
  console.log("caught:", msg);
}

// noUncheckedIndexedAccess (not in strict, but recommended):
// with it, list[0] is `T | undefined`, so you must handle "missing".
const menu = ["Tea", "Vada"];
const first = menu[5];                         // string here; string | undefined with the flag
console.log(first?.length ?? "nothing at index 5");
```

| Flag | Catches |
|---|---|
| `strictNullChecks` | using maybe-null values |
| `noImplicitAny` | untyped parameters |
| `strictPropertyInitialization` | class fields never set |
| `useUnknownInCatchVariables` | `catch (e)` is `unknown` |
| `noUncheckedIndexedAccess` | `arr[i]` / `record[k]` may be missing |
| `exactOptionalPropertyTypes` | `x?: T` can't be set to `undefined` explicitly |

**→ Challenge: Handle the Missing Index**

### Lab 12.3 — Moving a JavaScript Project, Step by Step

```text
Step 1  Add tsconfig with  "allowJs": true, "checkJs": false   → nothing breaks
Step 2  Rename leaf files (utils, no imports) from .js to .ts; fix their errors
Step 3  Add types at the edges: API responses, props, function parameters
Step 4  Turn on "strict": true; fix errors file by file (or use // @ts-expect-error with a TODO)
Step 5  Turn on noUncheckedIndexedAccess; add the type check to CI
```

Not ready to rename a file? JSDoc comments give `.js` files types:

```text
// cart.js  (with "checkJs": true, or // @ts-check at the top)
// @ts-check
/** @typedef {{ item: string, price: number, qty: number }} Line */

/**
 * @param {Line[]} lines
 * @returns {number}
 */
export function total(lines) {
  return lines.reduce((s, l) => s + l.price * l.qty, 0);
}
```

| Escape hatch | Use | Danger |
|---|---|---|
| `// @ts-expect-error` | known error, fix later | errors if the problem goes away (good!) |
| `// @ts-ignore` | hide an error | hides it forever, even new ones |
| `any` | unknown shape during migration | spreads silently |
| `unknown` + checks | outside data | none: the safe choice |

> [!mistake]
> **Big-bang rewrites** stall for weeks. Convert gradually, starting with files that have no imports, and keep the app shipping.

**→ Challenge: Type a JS Function With JSDoc**

**→ Challenge: expect-error or ignore?**

### Lab 12.4 — Type Checking in the Editor, Lint and CI

```text
// package.json scripts
"scripts": {
  "typecheck": "tsc --noEmit",
  "lint": "eslint .",
  "test": "vitest run",
  "check": "npm run typecheck && npm run lint && npm run test"
}

// .github/workflows/ci.yml (part)
- run: npm ci
- run: npm run typecheck      # red lines block the merge
- run: npm run lint
- run: npm test
```

| Tool | Finds |
|---|---|
| editor (VS Code) | errors as you type, hover types, rename safely |
| `tsc --noEmit` | every type error in the project |
| `typescript-eslint` | risky patterns: `no-explicit-any`, `no-floating-promises`, `no-unnecessary-type-assertion` |
| CI | stops broken code from being merged |

> [!tip]
> `no-floating-promises` catches the forgotten `await` (Lab 9.1) even when you don't use the result. It's one of the most valuable lint rules for async frontend code.

**→ Challenge: Which Tool Finds the Forgotten await?**

### Lab 12.5 — Reading Library Types

Hover a library function or Ctrl/Cmd+click it. Learn to read the signature:

```ts
// Array.prototype.reduce has several overloads. One of them:
// reduce<U>(fn: (acc: U, item: T, index: number, array: T[]) => U, initial: U): U
const counts = ["Tea", "Vada", "Tea"].reduce<Record<string, number>>((acc, item) => {
  acc[item] = (acc[item] ?? 0) + 1;
  return acc;
}, {});
console.log(counts);

// Promise.all keeps each type in its position:
async function main() {
  const [menu, open] = await Promise.all([Promise.resolve(["Tea"]), Promise.resolve(true)]);
  console.log(menu.length, open);              // string[] and boolean
}
main();

// Object.keys returns string[], not (keyof T)[]  (objects may have extra keys at runtime)
const prices = { tea: 12, vada: 10 };
for (const k of Object.keys(prices)) {
  console.log(prices[k]);                      // ❌ Element implicitly has an 'any' type because expression of type 'string' can't be used to index
}
for (const [k, v] of Object.entries(prices)) console.log(k, v);   // safer
```

| You see | It means |
|---|---|
| `<U>` before `(` | a generic; often inferred from your arguments |
| several signatures | overloads; the first matching one wins |
| `?:` on a parameter | optional |
| `readonly T[]` | it won't change your array |
| `T \| undefined` result | handle the missing case |

**→ Challenge: Loop Over Object Keys Safely**

---

## Chapter 13 — Judging and Debugging Types

> [!story]
> Arun asks an AI assistant to "add types" to the payment module. It answers in seconds, and the code compiles. A week later a refund goes to the wrong customer: the AI had used `as any` in three places and a `!` on a value that could be missing. Compiling is not the same as being correct. Your value as a developer is **judging** types: spotting the lies, the holes and the over-engineering, in your code, a teammate's or an AI's.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Reading Long Errors | 13.1 |
| Reviewing AI-Written TypeScript: the Five Lies | 13.2 |
| Too Loose, Too Tight, Just Right | 13.3 |
| Debugging With Hover, satisfies and Helper Types | 13.4 |
| Testing Your Types | 13.5 |

### Lab 13.1 — Reading Long Errors

Long errors are a chain: the first line is the summary, each indented line goes one level deeper. The **last** line is the real cause.

```ts
type Order = { id: number; lines: { item: string; qty: number }[] };

const orders: Order[] = [
  { id: 1, lines: [{ item: "Tea", qty: 2 }] },
  { id: 2, lines: [{ item: "Vada", qty: "1" }] },   // ❌ Type 'string' is not assignable to type 'number'.
];
console.log(orders.length);
```

| Step | Do |
|---|---|
| 1 | Look at the line and the underlined part |
| 2 | Read the **last** line of the message: the exact property |
| 3 | Ask "which side is wrong: the value or the type?" |
| 4 | Fix the source of the value, not the place it's used |

> [!tip]
> If an error mentions a huge type, hover the variable to see what TypeScript *thinks* it is. Usually it's wider than you expected (`string` instead of `"small"`).

**→ Challenge: Read the Long Error**

### Lab 13.2 — Reviewing AI-Written TypeScript: the Five Lies

```ts
type Payment = { customerId: number; amount: number };

// Lie 1: `any` switches off checking
function refund(p: any) { return p.custmerId; }          // typo, no error

// Lie 2: `as` claims without checking
const data = JSON.parse('{"amount":"50"}') as Payment;    // amount is a string at runtime

// Lie 3: `!` promises a value exists
const found = [1, 2].find(n => n > 5)!;                   // undefined at runtime

// Lie 4: a type guard that doesn't check
function isPayment(x: unknown): x is Payment { return true; }

// Lie 5: @ts-ignore hides a real error
// @ts-ignore
const total: number = "100";

console.log(refund({ customerId: 7 }), typeof data.amount, found, isPayment(5), typeof total);
```

| Red flag | Ask | Better |
|---|---|---|
| `any` | why don't we know the type? | the real type, or `unknown` + check |
| `as T` on outside data | what checks this? | a parser / guard (Lab 9.4) |
| `!` | can it really never be missing? | `if (!x) throw …` with a message |
| guard returning `true` | does it check every property? | check each field |
| `@ts-ignore` | what error is hidden? | fix it, or `@ts-expect-error` + TODO |

**→ Challenge: Fix the AI's Refund Code**

**→ Challenge: Replace the as With a Check**

**→ Challenge: Which Line Lies?**

### Lab 13.3 — Too Loose, Too Tight, Just Right

```ts
// Too loose: accepts nonsense
type LooseOrder = { status: string; qty: number };
const a: LooseOrder = { status: "redy", qty: -3 };        // typo and negative qty accepted

// Too tight: so clever nobody can change it
type Tight<T> = { [K in keyof T as K extends `_${string}` ? never : K]-?: T[K] extends Function ? never : T[K] };

// Just right: precise where bugs happen, simple elsewhere
type Status = "new" | "cooking" | "ready";
type Order = { status: Status; qty: number };
const b: Order = { status: "redy", qty: 2 };              // ❌ Type '"redy"' is not assignable to type 'Status'.
console.log(a.status);
```

| Signal | Probably |
|---|---|
| `string` where only 3 values are valid | too loose: use a union |
| `object`, `Function`, `{}` | too loose |
| a type nobody on the team can read | too tight: simplify |
| types repeated in 3 places | derive them (Chapter 7) |

> [!tip]
> Types can't express everything (like "qty must be positive"). That's what runtime validation and tests are for. Don't torture the type system.

**→ Challenge: Tighten the Order Type**

### Lab 13.4 — Debugging With Hover, satisfies and Helper Types

```ts
const menu = [{ name: "Tea", price: 12 }, { name: "Vada", price: 10, veg: true }];
// Hover `menu`: ({ name: string; price: number; veg?: undefined } | { name: string; price: number; veg: boolean })[]

type Item = { name: string; price: number; veg?: boolean };
const menu2 = [{ name: "Tea", price: 12 }, { name: "Vada", price: 10, veg: true }] satisfies Item[];

// "Print" a type: make a deliberate error and read the message
type Debug<T> = { [K in keyof T]: T[K] };            // flattens intersections when hovered
type Mixed = Debug<{ a: 1 } & { b: 2 }>;              // { a: 1; b: 2 }
const show: Mixed = { a: 1, b: 3 };                   // ❌ Type '3' is not assignable to type '2'.
console.log(menu.length, menu2[1].veg);
```

| Trick | Use |
|---|---|
| hover | see the inferred type |
| `satisfies` | check a value without widening it |
| assign to a wrong type on purpose | read the type in the error |
| `Debug<T>` / "Prettify" | read intersections as one object |

**→ Challenge: A Type You Can Read**

### Lab 13.5 — Testing Your Types

Types are code; test them like code. Two common tools:

```ts
// 1. @ts-expect-error: this line MUST be an error (fails if it compiles)
function bill(price: number, glasses: number): number { return price * glasses; }
// @ts-expect-error  strings are not allowed
bill("12", 3);

// 2. Type equality checks (Vitest has expectTypeOf; this is the idea)
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

type Result = ReturnType<typeof bill>;
type Test1 = Expect<Equal<Result, number>>;          // passes
type Test2 = Expect<Equal<Result, string>>;          // ❌ Type 'false' does not satisfy the constraint 'true'.
console.log("type tests are checked by the compiler, not run");
```

| Tool | Checks |
|---|---|
| `// @ts-expect-error` | bad usage is rejected |
| `expectTypeOf(x).toEqualTypeOf<T>()` (Vitest) | exact types in tests |
| `tsc --noEmit` in CI | all of the above, on every push |

> [!tip]
> The exercises in this track work exactly like this: hidden "must compile" and "must be an error" tests.

**→ Challenge: Write a Type Test**

---

## Chapter 14 — Projects, Capstone and Final Assessment

> [!story]
> Kavi's app is fully typed now. When Divya renames a field, the editor shows every place to update. When the server sends bad data, the app shows a clear message instead of ₹123. Arun's last job is to hand over: three small typed projects, the capstone (the order app's brain, fully typed), and a final check that you can do it **without hints**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| How Projects Are Graded | 14.1 |
| Capstone: Kavi's Typed Order App | 14.2 |
| Three Typed Projects | 14.3 |
| Final Assessment | 14.4 |
| What Comes Next | 14.5 |

### Lab 14.1 — How Projects Are Graded

Projects are graded like real code review:

| Check | What it means |
|---|---|
| **Strict compile** | zero type errors in your code |
| **Must-compile tests** | correct usage of your types works |
| **Must-fail tests** | wrong usage is rejected, so `any` and loose types fail |
| **Run tests** | the JavaScript behaves correctly |

```ts
// A must-fail test looks like this (it is hidden in the exercise):
type Action = { type: "add"; item: string } | { type: "clear" };
function dispatch(a: Action) { return a.type; }
dispatch({ type: "add", item: "Tea" });       // must compile
dispatch({ type: "add" });                    // ❌ Property 'item' is missing
console.log("graded by the compiler");
```

> [!tip]
> Before running tests, write two lines yourself: one correct use and one wrong use. If the wrong one compiles, your types are too loose.

**→ Challenge: Which Test Fails?**

### Lab 14.2 — Capstone: Kavi's Typed Order App

The brain of a cart is a **reducer**: `(state, action) => newState`. It's the exact pattern React's `useReducer` and Redux use, so this capstone carries straight into the React track.

```ts
type Line = { item: string; price: number; qty: number };
type State = { lines: Line[]; paid: boolean };
type Action =
  | { type: "add"; item: string; price: number }
  | { type: "remove"; item: string }
  | { type: "pay" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "add": {
      const found = state.lines.find(l => l.item === action.item);
      const lines = found
        ? state.lines.map(l => (l.item === action.item ? { ...l, qty: l.qty + 1 } : l))
        : [...state.lines, { item: action.item, price: action.price, qty: 1 }];
      return { ...state, lines };
    }
    case "remove": return { ...state, lines: state.lines.filter(l => l.item !== action.item) };
    case "pay": return { ...state, paid: true };
  }
}

let s: State = { lines: [], paid: false };
s = reducer(s, { type: "add", item: "Tea", price: 12 });
s = reducer(s, { type: "add", item: "Tea", price: 12 });
console.log(s.lines);
```

The capstone exercise asks for the full version: a `clear` action, a `total` selector and exhaustive checking.

**→ Challenge: Kavi's Typed Order App**

### Lab 14.3 — Three Typed Projects

| Project | You build | Skills |
|---|---|---|
| Typed API Client | `parseMenu(unknown)` returning a `Result`, and a generic `getJson` | unknown, guards, generics, Result |
| Typed Form Validator | `validate(form)` returning errors keyed by field name | `keyof`, `Partial`, `Record`, mapped types |
| Typed Event Bus | `on`/`emit` where each event has its own payload type | generics, `keyof`, indexed access |

```ts
// A taste of the event bus: the event name decides the payload type
type Events = { "order:new": { item: string }; "order:paid": { amount: number } };
function emit<K extends keyof Events>(name: K, payload: Events[K]) { console.log(name, payload); }
emit("order:paid", { amount: 36 });
emit("order:paid", { item: "Tea" });          // ❌ Object literal may only specify known properties
```

**→ Challenge: Project: Typed API Client**
**→ Challenge: Project: Typed Form Validator**
**→ Challenge: Project: Typed Event Bus**

### Lab 14.4 — Final Assessment

Six questions, **no hints and no solutions**. They cover narrowing, generics, utility types, unknown data, exhaustiveness and judging code. Pass all six, together with the projects and the capstone, to master the TypeScript track.

**→ Challenge: Final: What Type Is It?**
**→ Challenge: Final: Which Code Is Safe?**
**→ Challenge: Final: Exhaustive Labels**
**→ Challenge: Final: Generic pick()**
**→ Challenge: Final: Parse the Order**
**→ Challenge: Final: Rupees Are Not Paise**

### Lab 14.5 — What Comes Next

| You learned | You'll use it in |
|---|---|
| object types, unions | React props and state |
| discriminated unions + reducers | `useReducer`, Redux, Zustand |
| generics | `useState<T>`, data-fetching hooks, component libraries |
| unknown + parsing | API layers, forms (Zod) |
| DOM and event types | React events: `React.ChangeEvent<HTMLInputElement>` |

> [!ivlothaan]
> TypeScript is just JavaScript with labels, plus a checker that reads them. Ivlothaan. Everything else in this track is a smarter way to write the labels.

**→ Challenge: A Reducer, Ready for React**
