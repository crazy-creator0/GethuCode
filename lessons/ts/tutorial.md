# TypeScript: JavaScript with Superpowers

> **Before you start:** This tutorial assumes you've completed the JavaScript module. You should be comfortable with `const`/`let`, functions, objects, arrays, and basic async/await.

> **TypeScript is JavaScript that scales.** It adds static typing to JavaScript, catching errors at compile-time instead of runtime. It has become the industry standard for writing robust web applications.

---

## Chapter 1 — Why TypeScript? (Catching Real Bugs)

Before we look at the syntax, let's see *why* TypeScript exists.

### JavaScript (The Problem)

```js
// vanilla.js
function calculateTotal(price, taxRate) {
  // Wait, did I pass the rate as 0.20 or 20? 
  // Is price a string or number?
  return price + (price * taxRate);
}

// Looks fine, but this returns "100NaN" at runtime!
const total = calculateTotal("100"); 
```

### TypeScript (The Solution)

```ts
// typed.ts
function calculateTotal(price: number, taxRate: number): number {
  return price + (price * taxRate);
}

// ❌ TypeScript Compiler Error BEFORE you even run the code:
// "Expected 2 arguments, but got 1."
// "Argument of type 'string' is not assignable to parameter of type 'number'."
const total = calculateTotal("100"); 
```

### Try It Yourself — See the Bug in Action

Edit the JS below to see what happens when types are missing (this runs as JavaScript, so the error surfaces at runtime — TypeScript catches it before you even run the code):

```js
// Edit this code to see the bug in action
// Try: calculateTotal("100") — what happens?
function calculateTotal(price, taxRate) {
  return "Result: $" + (price * (taxRate || 0));
}

console.log("With valid input:", calculateTotal(100, 0.2));
console.log("With missing arg:", calculateTotal("100"));
```

---

## Chapter 2 — Setup and Configuration

TypeScript isn't run by the browser directly. It must be **compiled** (or transpiled) into normal JavaScript.

### Initializing a Project

```bash
# 1. Initialize a new Node.js project
npm init -y

# 2. Install TypeScript as a development dependency
npm install -D typescript

# 3. Initialize a tsconfig.json file
npx tsc --init
```

### The `tsconfig.json`

This file tells the TypeScript compiler (`tsc`) how strictly to check your code and what kind of JS to output.

```json
{
  "compilerOptions": {
    "target": "ES2022",         // What version of JS to output
    "module": "CommonJS",       // Module system
    "outDir": "./dist",         // Where to put the compiled JS files
    "rootDir": "./src",         // Where your TS files live
    "strict": true,             // Enable ALL strict type checking (crucial!)
    "noImplicitAny": true,      // Forbid variables that default to 'any'
    "skipLibCheck": true        // Speeds up compilation
  },
  "include": ["src/**/*"]       // Only compile files in src
}
```

---

## Chapter 3 — Types & Interfaces

TypeScript's core feature is defining the "shape" of your data.

### Basic Types

```ts
// TypeScript infers types automatically most of the time
let message = "Hello World";
// message = 42; // ❌ Error: Type 'number' is not assignable to type 'string'

// Explicit typing
const count: number = 10;
const isActive: boolean = true;
const tags: string[] = ["react", "typescript"];

// The 'any' type (avoid using this — it disables type checking!)
let anything: any = "hello";
anything = 42; // ✅ Allowed, but dangerous
```

### Try It — Edit and Run

```js
// TypeScript concepts in action — edit freely
let userName = "Alice";
let age = 25;
let hobbies = ["coding", "hiking"];

console.log("Name:", userName, "Age:", age);
console.log("Hobbies:", hobbies.join(", "));

// Try uncommenting this — JavaScript allows it, TS wouldn't:
// userName = 42;
// console.log("Name changed to number:", userName);
```

### Type Aliases & Interfaces

```ts
// Type Alias — great for primitives, unions, and simple objects
type ID = string | number;

type User = {
  id: ID;
  name: string;
  role?: string; // Optional property (?)
};

// Interface — best for defining object shapes (especially in object-oriented code)
interface Product {
  id: number;
  name: string;
  price: number;
  readonly createdAt: Date; // Cannot be modified after creation
}

const laptop: Product = {
  id: 1,
  name: "MacBook",
  price: 1299,
  createdAt: new Date()
};

// laptop.createdAt = new Date(); // ❌ Error: Cannot assign to 'createdAt'
```

---

## Chapter 4 — Type Narrowing & Discriminated Unions

In JavaScript, variables can often be multiple types (e.g., a string OR a number). TypeScript forces you to **narrow** down the type before using methods specific to one type.

### Type Narrowing (`typeof`)

```ts
function printId(id: string | number) {
  // id.toUpperCase(); // ❌ Error: 'number' doesn't have toUpperCase()

  if (typeof id === "string") {
    // In this block, TS knows `id` is a string
    console.log(id.toUpperCase());
  } else {
    // In this block, TS knows `id` is a number
    console.log(id.toFixed(2));
  }
}
```

### Discriminated Unions (Advanced but Essential)

When working with complex state (like API responses or UI actions), discriminated unions are the safest pattern.

```ts
// 1. Define the possible states
interface LoadingState {
  status: "loading"; // This literal string is the "discriminator"
}

interface SuccessState {
  status: "success";
  data: string[];
}

interface ErrorState {
  status: "error";
  error: Error;
}

// 2. Create a Union Type
type ApiState = LoadingState | SuccessState | ErrorState;

// 3. Narrow based on the 'status' property
function renderUI(state: ApiState) {
  switch (state.status) {
    case "loading":
      return "Loading spinner...";
      // TS knows state.data doesn't exist here
    case "success":
      return `Loaded ${state.data.length} items!`;
      // TS knows state.data exists here!
    case "error":
      return `Failed: ${state.error.message}`;
  }
}
```

---

## Chapter 5 — Functions & Generics

### Typing Functions

```ts
// Parameters and return type
function add(a: number, b: number): number {
  return a + b;
}

// Arrow function with types
const multiply = (x: number, y: number): number => x * y;

// Void return type (function doesn't return anything)
function logError(msg: string): void {
  console.error("Error:", msg);
}
```

### Generics — Reusable Type Logic

Generics let you write flexible, reusable code while keeping strict types. Think of `<T>` as a "type variable".

```ts
function getFirstElement<T>(arr: T[]): T | undefined {
  return arr[0];
}

const numbers = [1, 2, 3];
const strings = ["a", "b", "c"];

// TypeScript infers T automatically based on the argument
const firstNum = getFirstElement(numbers); // type is 'number'
const firstStr = getFirstElement(strings); // type is 'string'
```

### Try It — Generics in Practice

```js
// Generic-like functions in JavaScript
function getFirstElement(arr) {
  return arr[0];
}

function logLength(item) {
  console.log("Length:", item.length);
}

// Works with strings, arrays — anything that has .length
logLength("hello");
logLength([1, 2, 3]);
logLength(["a", "b", "c", "d"]);

const first = getFirstElement([10, 20, 30]);
console.log("First element:", first);
```

### Generics with Constraints

Sometimes you want a generic, but you want to enforce that it has certain properties.

```ts
interface HasLength {
  length: number;
}

// T must be something that has a 'length' property
function logLength<T extends HasLength>(item: T): void {
  console.log(item.length);
}

logLength("hello"); // ✅ string has length
logLength([1, 2, 3]); // ✅ array has length
// logLength(42); // ❌ Error: number doesn't have length
```

---

## Chapter 6 — Utility Types

TypeScript provides built-in utilities to transform types.

```ts
interface Todo {
  title: string;
  description: string;
  completed: boolean;
}

// Partial — makes all properties optional (great for updates/PATCH requests)
type PartialTodo = Partial<Todo>;
const update: PartialTodo = { completed: true };

// Pick — extracts specific properties
type TodoPreview = Pick<Todo, "title" | "completed">;
const preview: TodoPreview = { title: "Learn TS", completed: false };

// Omit — removes specific properties
type TodoWithoutDesc = Omit<Todo, "description">;

// Record — defines an object with specific key and value types
const translations: Record<string, string> = {
  en: "Hello",
  fr: "Bonjour"
};
```

---

## Chapter 7 — Mini-Project: Type-Safe API Client

Let's build a real-world, type-safe wrapper around `fetch`. This is a pattern used in production codebases every day.

```ts
// 1. Define our data shapes
interface User {
  id: number;
  name: string;
  email: string;
}

interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

// 2. Create a generic fetching function
// It takes the expected return type <T> as a generic
async function apiFetch<T>(url: string): Promise<T> {
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }
  
  // We assert that the JSON matches our generic type T
  const data = await response.json();
  return data as T; 
}

// 3. Create specific service functions
class ApiService {
  private static BASE_URL = "https://jsonplaceholder.typicode.com";

  static async getUser(id: number): Promise<User> {
    return apiFetch<User>(`${this.BASE_URL}/users/${id}`);
  }

  static async getPostsForUser(userId: number): Promise<Post[]> {
    return apiFetch<Post[]>(`${this.BASE_URL}/posts?userId=${userId}`);
  }
}

// 4. Use the client with full autocomplete!
async function loadDashboard() {
  try {
    const user = await ApiService.getUser(1);
    // ✅ Editor will autocomplete user.name and user.email
    console.log(`Loaded user: ${user.name}`);
    
    const posts = await ApiService.getPostsForUser(user.id);
    // ✅ Editor knows posts is an array of Post objects
    console.log(`User has ${posts.length} posts.`);
    posts.forEach(post => console.log(post.title));
    
  } catch (err) {
    console.error("Dashboard failed to load", err);
  }
}
```

### Try It — Mock API Client

```js
// A simplified version you can edit and run
async function mockFetch(url) {
  // Simulates an API response
  const fakeData = {
    "/users/1": { id: 1, name: "Alice", email: "alice@dev.com" },
    "/users/2": { id: 2, name: "Bob", email: "bob@dev.com" }
  };
  return fakeData[url] || null;
}

async function getUser(id) {
  const user = await mockFetch("/users/" + id);
  if (!user) {
    console.log("User not found");
    return;
  }
  console.log("User:", user.name, "-", user.email);
  console.log("Email domain:", user.email.split("@")[1]);
}

getUser(1);
getUser(3);
```

---

## Chapter 7B — `let` vs `const` — Type Widening (Critical Gotcha)

This is one of the most common beginner mistakes in TypeScript. The rule is surprising but logical once you understand it.

### The Rule

```ts
// const → TypeScript infers a LITERAL type (the exact value)
const status = "active";   // type: "active" (not just string)
const count  = 5;           // type: 5 (not just number)
const flag   = true;        // type: true (not just boolean)

// let → TypeScript infers a WIDENED type (the general category)
let status2 = "active";    // type: string (could be reassigned to anything)
let count2  = 5;            // type: number
let flag2   = true;         // type: boolean
```

**Why?** A `const` can never be reassigned, so its value is forever the literal. TypeScript knows this and narrows the type to the exact value. A `let` can be reassigned, so TypeScript must use the general type.

### Why This Bites You

```ts
// You write a function that accepts only specific strings:
function setStatus(s: "active" | "inactive" | "pending") {
  console.log("Status:", s);
}

const good = "active";   // type: "active" ✅
setStatus(good);           // Works! "active" satisfies the union

let bad = "active";      // type: string ❌
setStatus(bad);            // Error! string is not assignable to "active" | "inactive" | "pending"
// TypeScript doesn't know that `bad` is still "active" — it could be changed
```

### The Fix

```ts
// Option 1: Use const (preferred when value won't change)
const status = "active";

// Option 2: Explicit literal type annotation on let
let status2: "active" | "inactive" = "active";

// Option 3: const assertion (freezes the type at the literal value)
let status3 = "active" as const;   // type: "active"

// Option 4: const assertion on entire object
const config = {
  direction: "left",   // type: string without assertion
  speed: 3             // type: number
} as const;
// Now config.direction has type "left" and config.speed has type 3
```

### Try It — Widening Demo

```js
// Simulating what TypeScript catches at compile time
// In plain JS, these bugs only surface at runtime

const VALID_STATUSES = ["active", "inactive", "pending"];

function setStatus(s) {
  if (!VALID_STATUSES.includes(s)) {
    console.log("❌ Invalid status:", s, "— TypeScript would catch this compile-time");
    return;
  }
  console.log("✅ Status set to:", s);
}

// These would be caught by TypeScript immediately:
setStatus("active");   // ✅
setStatus("typo");     // ❌ — caught at runtime here, compile-time in TypeScript

// The widening issue in action:
let status = "active";
console.log("Literal inference: TypeScript would type this as:", typeof status, "(widened to string)");
const constStatus = "active";
console.log("Const inference: TypeScript would type this as the literal: \"active\"");
```

---

## Chapter 7C — `any` vs `unknown` (The Safety Difference)

Both `any` and `unknown` represent "I don't know what type this is yet." But they behave very differently.

### `any` — Opts OUT of Type Checking

```ts
let value: any = "hello";

// TypeScript allows ALL of these with any — no errors:
value.toUpperCase();     // ✅ (fine — it's a string)
value.toFixed(2);        // ✅ (wrong at runtime! strings don't have .toFixed)
value.nonExistent();     // ✅ (will crash at runtime)
value[0][1][2];          // ✅ (could be undefined at runtime)

// 'any' completely disables type safety. It's contagious:
const result: number = value; // ✅ no error — even though value might not be a number
```

`any` is useful when migrating JavaScript to TypeScript, but using it in new code defeats the purpose of TypeScript entirely.

### `unknown` — The Type-Safe Alternative

```ts
let value: unknown = "hello";

// TypeScript BLOCKS all of these until you narrow the type:
value.toUpperCase();     // ❌ Error: Object is of type 'unknown'
value.toFixed(2);        // ❌ Error
const result: number = value; // ❌ Error: unknown not assignable to number

// But you CAN narrow it first:
if (typeof value === "string") {
  value.toUpperCase();   // ✅ TypeScript now knows it's a string
}

if (typeof value === "number") {
  value.toFixed(2);      // ✅ TypeScript now knows it's a number
}
```

### When to Use Each

| Use `any` when... | Use `unknown` when... |
|---|---|
| Migrating old JS code (temporary) | Parsing JSON from an API |
| Calling third-party libs with no types | Receiving data from `localStorage` |
| Stubbing out types quickly (then fix later) | Writing generic error handlers |
| (Basically: only as a last resort) | (This is the "right" way to say "I don't know the type") |

### Real-World Pattern: Parsing JSON Safely

```ts
// ❌ WRONG: any gives false confidence
function parseConfig(json: string): any {
  return JSON.parse(json);  // Returns any — TypeScript trusts you blindly
}

const config = parseConfig('{"port": "8080"}');  // port is a string, not number
console.log(config.port + 1);  // "80801" — string concat, not addition! No error.

// ✅ CORRECT: unknown forces you to validate before using
function parseConfigSafe(json: string): unknown {
  return JSON.parse(json);
}

const rawConfig = parseConfigSafe('{"port": "8080"}');

// Must narrow before use:
if (
  typeof rawConfig === "object" &&
  rawConfig !== null &&
  "port" in rawConfig &&
  typeof (rawConfig as Record<string, unknown>).port === "number"
) {
  const port = (rawConfig as { port: number }).port;
  console.log(port + 1); // ✅ Safe: 8081
}
```

### Try It — any vs unknown

```js
// Demonstrating the runtime behavior that TypeScript catches at compile time

// With 'any': no safety, bugs hide until runtime
function withAny(value) {
  try {
    return value.toUpperCase(); // might crash
  } catch(e) {
    return "❌ Runtime crash: " + e.message;
  }
}

// With 'unknown': forced validation before use
function withUnknown(value) {
  if (typeof value === "string") {
    return "✅ Safe: " + value.toUpperCase();
  }
  return "⚠️ Not a string — TypeScript would require this check";
}

console.log("--- any approach ---");
console.log(withAny("hello"));    // works
console.log(withAny(42));          // crashes at runtime!

console.log("--- unknown approach ---");
console.log(withUnknown("hello")); // works
console.log(withUnknown(42));      // safe error message
```

---

## Chapter 7D — Structural Typing (TypeScript's Unique Approach)

Most typed languages (Java, C#) use **nominal typing**: a type is only compatible if it has the same name. TypeScript uses **structural typing**: a type is compatible if it has the right *shape* (the right properties).

```ts
interface Point { x: number; y: number; }

function logPoint(p: Point) {
  console.log(`(${p.x}, ${p.y})`);
}

// Structural compatibility: if it has x and y, it IS a Point
const point3D = { x: 1, y: 2, z: 3 }; // has extra property z
logPoint(point3D);  // ✅ WORKS — has all required properties

// BUT: object literals get extra property checking (intentional restriction)
logPoint({ x: 1, y: 2, z: 3 });  // ❌ Error: excess property 'z' in object literal
```

### Why the Asymmetry?

- **Variable pass-through:** When you pass a variable, TypeScript assumes some other part of your code might have legitimately added extra properties to it. Structural compatibility handles this correctly.
- **Inline object literals:** These are written specifically for this call. An unexpected `z` is much more likely to be a typo (e.g., you mistyped `y` as `z`) than a legitimate extra property.

```ts
// This asymmetry catches real bugs:
interface UserForm {
  name: string;
  email: string;
}

function submitForm(form: UserForm) { /* ... */ }

// Inline literal → excess property check → catches typos:
submitForm({ name: "Alice", email: "a@b.com", emial: "typo" }); 
// ❌ Error: 'emial' doesn't exist in UserForm — caught!

const form = { name: "Alice", email: "a@b.com", source: "homepage" };
submitForm(form);  
// ✅ OK — source is a legitimate extra property from elsewhere in code
```

---

## Chapter 8 — Conditional Types (Type Logic)

TypeScript's type system is basically a programming language of its own. Conditional types let you write `if/else` logic entirely at the type level.

```ts
// Syntax: SomeType extends OtherType ? TrueType : FalseType

// Example 1: Basic conditional
type IsString<T> = T extends string ? "yes" : "no";
type A = IsString<"hello">; // "yes"
type B = IsString<42>;      // "no"

// Example 2: Filtering a union type (How `Exclude` works under the hood)
type NonNull<T> = T extends null | undefined ? never : T;

type Email = string | null | undefined;
type ValidEmail = NonNull<Email>; // string (null and undefined are filtered out)
```

---

## Chapter 9 — Mapped Types (Transforming Types)

Mapped types allow you to take an existing type and transform every property in it. This is how utility types like `Partial` and `Readonly` work.

```ts
interface User {
  id: number;
  name: string;
  age: number;
}

// Transform 1: Make everything a boolean
type BooleanUser = {
  [K in keyof User]: boolean;
};
// Result: { id: boolean; name: boolean; age: boolean }

// Transform 2: Make all properties optional AND readonly
type SecureConfig<T> = {
  readonly [K in keyof T]?: T[K];
};

type AppConfig = SecureConfig<User>;
// Result: { readonly id?: number; readonly name?: string; readonly age?: number }

// Transform 3: Remap keys using `as` (Template Literals)
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K]
};
type UserGetters = Getters<User>;
// Result: { getId: () => number; getName: () => string; getAge: () => number }
```

---

## Chapter 10 — Template Literal Types

You can use string templates inside types to create massive unions of strings without typing them all out.

```ts
type Color = "red" | "blue" | "green";
type Size = "small" | "large";

// Combines every combination automatically!
type CSSClass = `${Color}-${Size}`;
// Result: "red-small" | "red-large" | "blue-small" | "blue-large" | "green-small" | "green-large"

// String manipulation utilities are built-in:
type Action = "create" | "update" | "delete";
type Resource = "user" | "post";

type APIEndpoint = `/api/${Resource}s/${Action}`;
// Result: "/api/users/create" | "/api/users/update" | ... etc.
```

---

## Chapter 11 — User-defined Type Guards (`is` Keyword)

Sometimes TypeScript isn't smart enough to know what a variable is, even if you check it. A type guard tells the compiler: "If this function returns true, the variable IS this specific type."

```ts
interface Fish { swim: () => void }
interface Bird { fly: () => void }

// ❌ The naive way: TypeScript doesn't understand what this function proves
function isFishBad(pet: Fish | Bird): boolean {
  return (pet as Fish).swim !== undefined;
}

// ✅ The Type Guard way: Notice the return type `pet is Fish`
function isFish(pet: Fish | Bird): pet is Fish {
  return (pet as Fish).swim !== undefined;
}

function feedAnimal(pet: Fish | Bird) {
  if (isFish(pet)) {
    // Because of `pet is Fish`, TypeScript KNOWS pet is a Fish here
    pet.swim(); 
  } else {
    // And it KNOWS pet must be a Bird here
    pet.fly();
  }
}
```

---

## Chapter 12 — The `infer` Keyword (Extracting Types)

The `infer` keyword allows you to extract a specific type from within another type. It can ONLY be used inside a conditional type.

```ts
// Example 1: Extracting the return type of a function
// "If T is a function, infer its return type as R and return R. Otherwise, return T."
type MyReturnType<T> = T extends (...args: any[]) => infer R ? R : T;

function getUser() {
  return { name: "Alice", age: 30 };
}

type UserType = MyReturnType<typeof getUser>; 
// Result: { name: string, age: number }

// Example 2: Extracting the array element type
type ElementType<T> = T extends (infer U)[] ? U : T;

type Names = string[];
type SingleName = ElementType<Names>; // string
```

---

## Appendix — Enums (Optional Reading)

Enums allow you to define a set of named constants. While popular in languages like C# or Java, many TypeScript developers prefer Union Types (`"UP" | "DOWN"`) over Enums due to edge cases in how they compile to JavaScript.

```ts
enum Direction {
  Up = "UP",
  Down = "DOWN",
  Left = "LEFT",
  Right = "RIGHT"
}

function move(dir: Direction) {
  console.log(`Moving ${dir}`);
}

move(Direction.Left); // "Moving LEFT"
```
