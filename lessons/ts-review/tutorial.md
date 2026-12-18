# TypeScript Review: Framework-Ready Patterns

> **Prerequisite:** You have completed the TypeScript module and at least one frontend framework (React, Vue, or Angular). This review bridges the gap between "I know TS syntax" and "I can read and write framework-level TypeScript confidently."

---

## Chapter 1 — Generics in Practice

Frameworks use generics everywhere. `useState<T>`, `Observable<T>`, `ComponentProps<T>`.

### Generic Constraints

```ts
// Without constraint — too permissive
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

// With constraint — ensures the key exists
interface HasId { id: string }
function findById<T extends HasId>(items: T[], id: string): T | undefined {
  return items.find(item => item.id === id);
}
```

### Generic Components (React pattern)

```ts
interface ListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => JSX.Element;
}

// Usage: <List items={users} renderItem={(u) => <div>{u.name}</div>} />
```

---

## Chapter 2 — Type Narrowing & Discriminated Unions

React state often uses tagged unions:

```ts
type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };

function renderState<T>(state: AsyncState<T>) {
  switch (state.status) {
    case 'loading': return 'Loading...';
    case 'success': return state.data;  // TS knows data exists
    case 'error':   return state.error; // TS knows error exists
    case 'idle':    return null;
  }
}
```

### Custom Type Guards

```ts
interface ApiError { code: number; message: string; }
interface ApiSuccess<T> { data: T; }

function isSuccess<T>(r: ApiError | ApiSuccess<T>): r is ApiSuccess<T> {
  return 'data' in r;
}

function handle<T>(r: ApiError | ApiSuccess<T>) {
  if (isSuccess(r)) {
    console.log(r.data); // TS narrows to ApiSuccess<T>
  }
}
```

---

## Chapter 3 — Branded Types

Prevent mixing up primitive types at compile time:

```ts
type UserId = string & { readonly __brand: 'UserId' };
type OrderId = string & { readonly __brand: 'OrderId' };

function createUserId(id: string): UserId {
  return id as UserId;
}

function getUser(id: UserId): void { /* ... */ }
function getOrder(id: OrderId): void { /* ... */ }

const uid = createUserId('abc123');
getUser(uid);        // OK
getOrder(uid);       // ❌ Type error: OrderId expected
```

---

## Chapter 4 — The `satisfies` Operator (TS 4.9+)

Validates a type without widening:

```ts
type Color = string | { r: number; g: number; b: number };

const palette = {
  red: '#ff0000',
  blue: { r: 0, g: 0, b: 255 },
} satisfies Record<string, Color>;

palette.red.toUpperCase();        // OK — TS knows red is string
palette.blue.r;                   // OK — TS knows blue is object
// Without satisfies, palette.red would be `Color`, not `string`
```

---

## Chapter 5 — Template Literal Types

Model string patterns at the type level:

```ts
type EventName = `on${Capitalize<string>}`;
// 'onClick' | 'onChange' | 'onSubmit' | ...

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';
type ApiPath = `/api/${string}`;
type ApiRoute = `${HttpMethod} ${ApiPath}`;
// 'GET /api/users' | 'POST /api/users' | ...

function listen(event: EventName, handler: Function): void;
listen('onClick', () => {});  // OK
listen('click', () => {});    // ❌ Error
```

---

## Chapter 6 — Mapped Types & Key Remapping

Transform object types at the type level:

```ts
// Make all properties optional
type Partial<T> = { [K in keyof T]?: T[K] };

// Make all properties readonly
type Readonly<T> = { readonly [K in keyof T]: T[K] };

// Pick specific keys
type Pick<T, K extends keyof T> = { [P in K]: T[P] };

// Key remapping (TS 4.1+)
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K]
};

interface User { name: string; age: number; }
// type UserGetters = { getName: () => string; getAge: () => number }
```

---

## Chapter 7 — `type` vs `interface` Guidelines

| Use `interface` | Use `type` |
|----------------|------------|
| Public API shapes | Union types (`A \| B`) |
| Declaration merging | Intersection types (`A & B`) |
| Class implements | Mapped / conditional types |
| Object shapes that may extend | Tuple types |
| Library type definitions | Simple aliases (`type ID = string`) |

```ts
// Interface (extends, merges)
interface Request { body: string; }
interface Request { headers: Record<string, string>; } // merges

// Type (unions, computed properties)
type Status = 'idle' | 'loading' | 'success' | 'error';
type Config<T> = { [K in keyof T]: T[K] | null };
```

---

## Chapter 8 — Module Augmentation

Extend third-party types without modifying their source:

```ts
// express.d.ts
import 'express';

declare module 'express' {
  interface Request {
    user?: { id: string; role: 'admin' | 'user' };
  }
}

// Now req.user is available on all Express Request objects
app.get('/admin', (req, res) => {
  if (req.user?.role === 'admin') { /* ... */ }
});
```

---

**→ Challenge: TypeScript Review MCQ** (tests generics, narrowing, branded types, satisfies, template literals, mapped types, type vs interface, module augmentation)
