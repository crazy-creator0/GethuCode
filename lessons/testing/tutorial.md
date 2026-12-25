# Software Testing: Ship With Confidence

> **Code that isn't tested is broken by design.** Testing is not a luxury; it is the only way to ensure that adding a new feature today doesn't break a feature you wrote three months ago.

---

## Chapter 1 — The Testing Pyramid

You don't test everything the same way. The industry standard is the **Testing Pyramid**.

### Try It — Run a Unit Test

```js
// A simple test runner — edit the test to experiment
var passed = 0;
var failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log("✅ PASS:", name);
  } catch (e) {
    failed++;
    console.log("❌ FAIL:", name, "-", e.message);
  }
}

function expect(actual) {
  return {
    toBe: function(expected) {
      if (actual !== expected) throw new Error("Expected " + expected + " but got " + actual);
    },
    toBeDefined: function() {
      if (actual === undefined) throw new Error("Expected value to be defined");
    }
  };
}

// === Edit these tests ===
function add(a, b) { return a + b; }

test("adds positive numbers", function() {
  expect(add(2, 3)).toBe(5);
});

test("adds negative numbers", function() {
  expect(add(-1, -1)).toBe(-2);
});

test("returns a number", function() {
  expect(typeof add(1, 2)).toBe("number");
});

console.log("\nResults: " + passed + " passed, " + failed + " failed");
```

### 1. Unit Tests (The Base)
- **What they are:** Testing a single function, class, or component in complete isolation.
- **Speed:** Lightning fast (milliseconds).
- **Volume:** You should have hundreds or thousands of these.
- **Example:** Testing a `calculateTotal(cart)` function to ensure it applies discounts correctly.

### 2. Integration Tests (The Middle)
- **What they are:** Testing how multiple units work together (e.g., a route handler writing to a real test database).
- **Speed:** Moderate (seconds).
- **Volume:** You should have dozens of these.
- **Example:** Testing if the `POST /users` endpoint actually saves the user to the DB and returns a 201 status.

### 3. End-to-End (E2E) Tests (The Peak)
- **What they are:** Testing the entire application from the user's perspective, usually by automating a real browser (Cypress, Playwright).
- **Speed:** Very slow (minutes).
- **Volume:** You should have a few of these (only for critical paths).
- **Example:** Opening the browser, clicking "Add to Cart", clicking "Checkout", filling in Stripe details, and verifying the success page loads.

**→ Challenge: Unit vs integration vs e2e boundaries**

---

## Chapter 2 — Writing Good Tests (and Bad Assertions)

A test is only as good as its assertion (the thing it checks). 

### Bad Assertions (The "Tautology" Trap)

```js local
// BAD TEST
test('calculates discount', () => {
  const result = calculateDiscount(100, 20);
  
  // ❌ This is a tautology! It proves nothing. 
  // If the function changes to return a string, this test still passes!
  expect(result).toBeDefined(); 
  
  // ❌ Also bad: Re-implementing the logic in the test
  expect(result).toBe(100 - (100 * (20/100)));
});
```

### Good Assertions

```js local
// GOOD TEST
test('calculates a 20% discount on $100 correctly', () => {
  const result = calculateDiscount(100, 20);
  
  // ✅ Hardcode the expected result. 
  // If the logic breaks, the test will fail because 80 never changes.
  expect(result).toBe(80);
});

test('throws an error for negative prices', () => {
  // ✅ Test edge cases and errors!
  expect(() => calculateDiscount(-50, 20)).toThrow("Price cannot be negative");
});
```

**→ Challenge: Bad assertion**

### Where Bugs Live

Most bugs sit at a **border**: exactly 500, one below 500, an empty list, the last day of the month. Write one test on each border and one directly next to it. Then do the honest check: **break the code on purpose**. If all tests stay green, a test is missing.

**→ Challenge: Build Your Own expect()**

**→ Challenge: Write the Tests, Catch Five Bugs**

---

## Chapter 3 — Mocking and Verification

In a unit test, you don't want to actually send an email or charge a credit card. You use **Mocks** (fake functions) to simulate those actions.

```js local
import { test, expect, vi } from 'vitest';
import { processOrder } from './orderService';
import { sendEmail } from './emailService';

// Tell Vitest (in Jest: jest.mock) to replace the real sendEmail function with a fake one
vi.mock('./emailService');

test('processOrder sends a confirmation email', () => {
  // 1. Arrange
  const user = { email: "test@example.com" };
  const cart = [{ item: "Shoes", price: 50 }];

  // 2. Act
  processOrder(user, cart);

  // 3. Assert (Verification)
  // We don't just check if the order succeeded, we check if the mock was CALLED.
  expect(sendEmail).toHaveBeenCalledTimes(1);
  expect(sendEmail).toHaveBeenCalledWith(
    "test@example.com", 
    "Your order for Shoes is confirmed!"
  );
});
```

A mock is a normal function that writes down how it was called. Build one yourself, then `vi.fn()` has no secrets any more.

**→ Challenge: Build a Mock**

**→ Challenge: Mock verification gap**

---

## Chapter 4 — The Silent Killer: Async False-Passes

### Try It — Async Test Demo

```js
// See the difference between a false-pass and a correct async test
function fetchUser(id) {
  return new Promise(function(resolve) {
    setTimeout(function() {
      resolve({ id: id, name: "Alice", email: "alice@dev.com" });
    }, 500);
  });
}

// This demonstrates a false-pass (no await)
function badTest() {
  fetchUser(1).then(function(data) {
    console.log("Bad test assertion runs 500ms LATER — test already finished!");
    if (data.name !== "Wrong") console.log("Bad test didn't catch the bug!");
  });
  console.log("Bad test finished — but assertion never ran!");
}

// This demonstrates correct async testing
async function goodTest() {
  var data = await fetchUser(1);
  console.log("Good test caught:", data.name, "-", data.email);
  if (data.name === "Alice") console.log("✅ Correct user!");
}

badTest();
// Uncomment to see the correct version:
// goodTest();
```

The most common mistake developers make with testing is testing asynchronous code incorrectly. If you don't `await` an async test, the testing framework reaches the end of the function, assumes it passed, and exits **before the assertion even runs**.

### The False-Pass (Danger!)

```js local
// ❌ DANGER: This test will ALWAYS PASS, even if the API is broken!
test('fetches user data (BAD)', () => {
  
  // fetchUser() returns a Promise.
  fetchUser(1).then(data => {
    // This runs 100ms later... but the test finished 99ms ago!
    expect(data.name).toBe("Wrong Name"); // Fails in the void, nobody cares.
  });
  
});
```

### The Fix

```js local
// ✅ FIX 1: Use async/await (The modern standard)
test('fetches user data (GOOD)', async () => {
  
  // The test WAITS for the promise to resolve before moving on
  const data = await fetchUser(1);
  
  expect(data.name).toBe("Alice");
});

// ✅ FIX 2: Return the promise (Older standard)
test('fetches user data (ALSO GOOD)', () => {
  // By returning the promise, the test framework knows to wait for it
  return fetchUser(1).then(data => {
    expect(data.name).toBe("Alice");
  });
});

### Tests That Are Red Only Sometimes

A **flaky** test is green today and red tomorrow, and nobody changed the code. There are four usual reasons: tests share data, they use the real clock, they use the real network, or something is random. Run the test alone, then together with the others, then in another order. The first difference shows you the reason.

**→ Challenge: Spot: Red on Mondays Only**

---

## Chapter 5 — Test-Driven Development (TDD)

TDD is a discipline where you write the test *before* the code. It sounds backwards, but it forces you to think about what "correct" means before you start typing.

### The Red-Green-Refactor Cycle

```
1. 🔴 RED    — Write a test that fails (no implementation yet)
2. 🟢 GREEN  — Write the minimum code to make it pass
3. 🔵 REFACTOR — Clean up the code while keeping tests green
```

### Try It — TDD Cycle Demo

```js
// Step 1: RED — Write the test first
function test(desc, fn) {
  try { fn(); console.log("✅", desc); }
  catch(e) { console.log("❌", desc, "-", e.message); }
}

function expect(actual) {
  return {
    toBe: function(expected) {
      if (actual !== expected) throw new Error("Expected " + expected + " but got " + actual);
    }
  };
}

// We want to build a "toUpperCase" function.
// STEP 1: Write the tests FIRST (RED — no function yet)
// Uncomment when ready:
// test("returns uppercase of 'hello'", function() {
//   expect(toUpperCase("hello")).toBe("HELLO");
// });
// test("returns empty string for ''", function() {
//   expect(toUpperCase("")).toBe("");
// });
// test("doesn't change already uppercase", function() {
//   expect(toUpperCase("ABC")).toBe("ABC");
// });

// STEP 2: Now implement (GREEN)
function toUpperCase(str) {
  // Your implementation here
  return str.toUpperCase();
}

console.log("\nTDD Cycle: Write failing test → Make it pass → Refactor");
```

### Why TDD Matters

- **Design forcing:** Writing the test first reveals bad API design before you commit to it. If a function is hard to test, it's probably hard to use.
- **Regression safety:** Every feature comes with its own safety net. You never get "I fixed one bug and created three more."
- **Documentation:** Tests are executable documentation. A new developer can read the tests to understand what the code is supposed to do.

---

## Chapter 6 — Test Coverage: What to Test and What to Skip

100% test coverage is a vanity metric. Not every line needs a test. What matters is testing *behaviors*, not lines.

### What to ALWAYS Test

```js local
// ✅ Test: Core business logic
function calculateTax(amount, rate) {
  if (amount < 0) throw new Error("Amount cannot be negative");
  if (rate < 0 || rate > 1) throw new Error("Invalid tax rate");
  return amount * rate;
}

// ✅ Test: Edge cases and error paths
test("throws on negative amount", function() {
  expect(function() { calculateTax(-100, 0.2); }).toThrow("Amount cannot be negative");
});
test("throws on invalid rate", function() {
  expect(function() { calculateTax(100, 1.5); }).toThrow("Invalid tax rate");
});
test("zero amount returns zero", function() {
  expect(calculateTax(0, 0.2)).toBe(0);
});
test("standard calculation", function() {
  expect(calculateTax(100, 0.2)).toBe(20);
});
```

### What to SKIP Testing

```js local
// ❌ Don't test: Framework internals (React renders, Vue reactivity)
// The framework authors already tested these.

// ❌ Don't test: Trivial getters/setters with no logic
function getName() { return this.name; }

// ❌ Don't test: Third-party library behavior
// npm package "validator" — don't test that isEmail() works,
// test that YOUR CODE calls it correctly.

// ❌ Don't test: Configuration values
// Testing that .env variables are loaded is testing Node's dotenv.
```

### The Coverage Sweet Spot

```text
Exploratory/Prototype:  0-20%   (moving fast, breaking things)
Growing Product:       40-60%   (critical paths covered)
Mature Product:        70-85%   (core logic + all error paths)
100% obsession:        Waste    (test that imports work = noise)
```

---

## Chapter 7 — Integration Testing

Unit tests verify one function. Integration tests verify that your code works with its dependencies — a real database, an HTTP API, a filesystem.

### The Key Difference

```js local
// UNIT TEST — isolates the function from its real dependencies
test("getUser sends query", function() {
  // Mock the database — never hit a real DB
  var mockDb = { query: function() { return [{ id: 1, name: "Alice" }]; } };
  var result = getUser(mockDb, 1);
  expect(result.name).toBe("Alice");
});

// INTEGRATION TEST — uses a real dependency (or a realistic equivalent)
test("getUser reads from database", async function() {
  // Uses a real test database (or Docker container)
  var db = await createTestDatabase();
  await db.query("INSERT INTO users (id, name) VALUES (1, 'Alice')");

  var result = await getUser(db, 1);
  expect(result.name).toBe("Alice");

  await db.close(); // Clean up!
});
```

### Structuring Integration Tests

```
test/
  ├── unit/          # Fast, no I/O, run on every save
  │   ├── auth.test.js
  │   └── tax.test.js
  ├── integration/   # Slower, use test DB or HTTP
  │   ├── api.test.js
  │   └── db.test.js
  └── e2e/           # Slowest, browser automation
      └── checkout.test.js
```

### The Testing Trophy (Better Than the Pyramid)

The classic Testing Pyramid (unit → integration → e2e) has a problem: it suggests you should have *mostly* unit tests. The modern view is:

```
         ┌──────────┐
         │   E2E    │ ← Few: critical user journeys
        ┌┴──────────┴┐
        │ Integration │ ← Most value here: test real behavior
       ┌┴─────────────┴┐
       │   Static      │ ← TypeScript, ESLint (catch before runtime)
      ┌┴────────────────┴┐
      │    Unit Tests     │ ← Core logic only, not wiring
```

> **Key insight:** Integration tests catch more real-world bugs than unit tests because they test the *connections* between components — which is where most bugs actually live. A unit test tells you the engine runs. An integration test tells you the car drives.

---

## Chapter 8 — Setting Up Vitest

Vitest is the modern test runner for Vite-based projects. It's Jest-compatible, fast (ESBuild for transforms), and shares your Vite config.

### Configuration

```js local
// vitest.config.js
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,        // describe, it, expect without imports
    environment: 'jsdom', // DOM APIs for component tests
    setupFiles: ['./tests/setup.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      include: ['src/**/*.{js,vue}'],
      thresholds: { lines: 80, functions: 80, branches: 70, statements: 80 },
    },
  },
});
```

### Writing Tests with Vitest

```js local
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Vitest uses the same API as Jest but with ES modules natively
describe('calculateTotal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('applies discount for premium members', () => {
    const cart = [{ price: 100, qty: 2 }];
    const result = calculateTotal(cart, { isPremium: true });
    expect(result).toBe(190); // 200 - 5% premium discount
  });

  it('rounds to two decimal places', () => {
    expect(calculateTotal([{ price: 10.005, qty: 1 }], {})).toBe(10.01);
  });
});
```

### Vitest vs Jest Key Differences

```js local
// ❌ Jest: auto-mocks with jest.mock()
jest.mock('./db');

// ✅ Vitest: vi.mock() — same API, different import
vi.mock('./db');

// ❌ Jest: jest.fn()
const mock = jest.fn();

// ✅ Vitest: vi.fn()
const mock = vi.fn();

// ❌ Jest: jest.spyOn()
jest.spyOn(console, 'log');

// ✅ Vitest: vi.spyOn()
vi.spyOn(console, 'log');
```

---

## Chapter 9 — Advanced Mocking Patterns

Real-world code has real dependencies: databases, HTTP APIs, filesystems, timers. Mocking isolates what you're testing.

### Mocking fetch/HTTP

```js local
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer(
  http.get('/api/users/1', () => {
    return HttpResponse.json({ id: 1, name: 'Alice' });
  }),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

it('fetches and displays user', async () => {
  const user = await fetchUser(1);
  expect(user.name).toBe('Alice');
});

it('handles network error', async () => {
  server.use(
    http.get('/api/users/1', () => HttpResponse.error()),
  );
  await expect(fetchUser(1)).rejects.toThrow('Failed to fetch');
});
```

### Mocking Timers

```js local
import { vi, describe, it, expect } from 'vitest';

describe('debounce', () => {
  it('only calls function after delay', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const debounced = debounce(fn, 300);

    debounced();
    debounced();
    debounced(); // Only the last call should trigger

    vi.advanceTimersByTime(299);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);

    vi.useRealTimers();
  });
});
```

**→ Challenge: A Clock That You Control**

### Partial Mocks

```js local
// Mock only one method of a module
vi.mock('./emailService', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    sendEmail: vi.fn().mockResolvedValue({ sent: true }),
  };
});

// Or mock by spy
import * as emailService from './emailService';
const sendSpy = vi.spyOn(emailService, 'sendEmail');
sendSpy.mockImplementation(() => ({ sent: true }));

it('sends email but uses real validation', async () => {
  await processOrder({ email: 'user@test.com' });
  expect(sendSpy).toHaveBeenCalledWith('user@test.com', expect.stringContaining('confirmed'));
});
```

---

## Chapter 10 — End-to-End Testing with Playwright

Playwright automates real browsers (Chromium, Firefox, WebKit) to test your app from the user's perspective.

### Installation & Setup

```bash
npm install --save-dev @playwright/test
npx playwright install chromium
```

```js local
// playwright.config.js
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  retries: 1,
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    viewport: { width: 1280, height: 720 },
    screenshot: 'only-on-failure',
  },
});
```

### Writing E2E Tests

```js local
import { test, expect } from '@playwright/test';

test.describe('Todo Application', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('adds a new todo', async ({ page }) => {
    await page.fill('[data-testid="new-todo"]', 'Buy milk');
    await page.press('[data-testid="new-todo"]', 'Enter');

    const items = page.locator('[data-testid="todo-item"]');
    await expect(items).toHaveCount(1);
    await expect(items.first()).toContainText('Buy milk');
  });

  test('completes a todo', async ({ page }) => {
    await page.fill('[data-testid="new-todo"]', 'Write tests');
    await page.press('[data-testid="new-todo"]', 'Enter');
    await page.click('[data-testid="todo-checkbox"]');

    await expect(page.locator('[data-testid="todo-item"].completed')).toHaveCount(1);
  });

  test('persists todos across page reload', async ({ page }) => {
    await page.fill('[data-testid="new-todo"]', 'Persistent task');
    await page.press('[data-testid="new-todo"]', 'Enter');
    await page.reload();

    await expect(page.locator('[data-testid="todo-item"]')).toHaveCount(1);
  });
});
```

### Component Testing in Playwright

Playwright can mount individual components for isolated testing:

```js local
import { test, expect } from '@playwright/experimental-ct-vue';

test('counter increments', async ({ mount }) => {
  const component = await mount(Counter, {
    props: { initial: 10 },
  });

  await component.locator('button').click();
  await expect(component).toContainText('11');
});
```

---

## Chapter 11 — Coverage: What Numbers Actually Mean

Code coverage measures which lines of your code execute during tests. It's a useful diagnostic, not a goal.

### Reading Coverage Reports

```text
File                  | % Stmts | % Branch | % Funcs | % Lines | Uncovered Lines
----------------------|---------|----------|---------|---------|----------------
src/services/        |   92.3  |   85.7   |  100.0  |   92.3  |
 src/orders.js       |   88.8  |   83.3   |  100.0  |   88.8  | 47-52, 103
 src/payments.js     |  100.0  |  100.0   |  100.0  |  100.0  |
src/components/      |   76.4  |   62.5   |   70.0  |   76.4  |
 src/CheckoutForm.vue|   70.0  |   50.0   |   66.6  |   70.0  | 23, 41-56
```

### What to Cover

```js local
// ✅ Essential: Every if/else branch
// ✅ Essential: Every error path (catch blocks, error states)
// ✅ Essential: Edge cases (empty arrays, null values, boundary conditions)
// ✅ Important: All public API functions
// ✅ Important: Data transformation logic

// ❌ Waste: Getters and simple properties
// ❌ Waste: Third-party library calls (test your usage, not their logic)
// ❌ Waste: Configuration loading (test that config is read, not every value)
// ❌ Waste: Boilerplate wiring (prop passing, event emission without logic)
```

### Coverage-Driven Development

```js local
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      // Fail CI if coverage drops below thresholds
      thresholds: {
        statements: 80,
        branches: 70,
        functions: 80,
        lines: 80,
      },
      // Exclude generated/config files
      exclude: ['**/*.config.*', '**/dist/**', '**/coverage/**'],
    },
  },
});
```

> **The real goal isn't 100% coverage — it's confidence.** A suite with 60% coverage of the right things (core logic, error paths, edge cases) is far more valuable than 100% coverage of trivial getters and setters. Measure confidence, not percentages.
```

**→ Challenge: 100 Percent and Still Wrong**

**→ Challenge: Async test that silently false-passes**
