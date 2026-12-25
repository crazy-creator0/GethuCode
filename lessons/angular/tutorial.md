# Angular: Enterprise-Grade Framework

> **Angular is a full-featured platform, not just a library.** It includes routing, HTTP client, forms, dependency injection, and change detection out of the box. The initial learning curve is steeper, but you get everything you need to build large-scale applications without reaching for third-party tools.

---

## Chapter 1 — Architecture & CLI

Angular is opinionated. Every project follows the same structure.

### Creating a Project

```bash
# Install the CLI globally
npm install -g @angular/cli

# Create a new project
ng new my-app --routing --style=css

# Serve locally
ng serve
```

### The Building Blocks

Angular applications are composed of **modules** (or standalone components in newer versions) that declare **components**, **directives**, **pipes**, and **services**.

```text
src/
 ├── app/
 │    ├── app.component.ts       # Root component
 │    ├── app.module.ts          # Root module
 │    ├── app-routing.module.ts  # Routes
 │    ├── components/            # Reusable components
 │    ├── services/              # Injectable services
 │    └── models/                # TypeScript interfaces
 ├── assets/                     # Static assets
 └── environments/               # Environment configs
```

### Try It — Interactive Component Demo

```js
// Angular component concepts in plain JS
var title = document.getElementById("demo-title");
var btn = document.getElementById("demo-btn");
var text = document.getElementById("demo-text");

title.textContent = "🏗️ Angular Component Pattern";
text.textContent = "Click the button to interact";

btn.textContent = "Greet";
btn.onclick = function() {
  var name = document.getElementById("demo-input").value || "Developer";
  text.innerHTML = "Hello, <strong>" + name + "</strong>! Component says: Welcome!";
};
document.getElementById("demo-input").placeholder = "Enter your name";
```

### A Basic Component

```ts local
import { Component } from '@angular/core';

@Component({
  selector: 'app-welcome',
  template: `
    <h2>Welcome, {{ name }}!</h2>
    <button (click)="greet()">Say Hi</button>
  `,
  styles: [`
    h2 { color: var(--accent); }
  `]
})
export class WelcomeComponent {
  name = 'Angular Developer';

  greet() {
    alert(`Hello, ${this.name}!`);
  }
}
```

Every component needs:
- A **selector** (HTML tag name to use in templates)
- A **template** (HTML + Angular template syntax)
- A **class** (TypeScript with properties and methods)

---

## Chapter 2 — Templates & Data Binding

Angular's template syntax is HTML extended with binding directives.

### Interpolation & Property Binding

```html local
<!-- Interpolation — renders the value as text -->
<p>{{ title }}</p>

<!-- Property binding — binds to an element property -->
<img [src]="imageUrl" [alt]="altText">

<!-- Attribute binding — binds to an HTML attribute -->
<button [attr.aria-label]="label">Save</button>
```

### Event Binding

```html local
<button (click)="handleClick($event)">Click me</button>
<input (keyup.enter)="search()" />
<div (mouseenter)="onHover()">Hover me</div>
```

### Two-Way Binding

```html local
<input [(ngModel)]="username" />
<!-- Equivalent to: [value]="username" + (input)="username = $event.target.value" -->
```

The `[()]` syntax — known as "banana in a box" — is Angular's two-way binding. It combines property binding `[]` and event binding `()`.

### @if, @for and @switch

```html local
@if (user(); as person) {
  <p>Welcome back, {{ person.name }}!</p>
} @else {
  <button>Log in</button>
}

<ul>
  @for (item of items(); track item.id) {
    <li>{{ item.name }}</li>
  } @empty {
    <li>Nothing here yet</li>
  }
</ul>

@switch (role()) {
  @case ("admin") { <p>Full access</p> }
  @case ("editor") { <p>Can edit</p> }
  @default { <p>Read only</p> }
}
```

`track` is required. It tells Angular which row is which when the list changes. Take an id from your data and not `$index`.

Older projects write `*ngIf`, `*ngFor` and `[ngSwitch]`. You should be able to read them, but don't write new ones. This command rewrites a project: `ng generate @angular/core:control-flow`.

**→ Challenge: What Does track Do?**

---

## Chapter 3 — Dependency Injection & Services

Angular's DI system is one of its most powerful features. You declare what a component needs, and Angular provides it.

### Creating a Service

```ts local
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'  // Singleton — one instance for the whole app
})
export class UserService {
  private apiUrl = '/api/users';

  constructor(private http: HttpClient) {}

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }
}
```

### Using a Service in a Component

```ts local
@Component({...})
export class UserListComponent implements OnInit {
  users: User[] = [];

  // Angular injects the service automatically
  constructor(private userService: UserService) {}

  ngOnInit() {
    this.userService.getUsers().subscribe(users => {
      this.users = users;
    });
  }
}
```

### Try It — Dependency Injection Analogy

```js
// Simple DI container — Angular's injector in 30 lines
var container = {
  services: {},
  register: function(name, factory) {
    this.services[name] = factory();
  },
  get: function(name) {
    return this.services[name];
  }
};

// Register services
container.register("logger", function() {
  return { log: function(msg) { console.log("[LOG]", msg); } };
});
container.register("userService", function() {
  return { getUsers: function() { return ["Alice", "Bob"]; } };
});

// Use services (Angular injects these automatically)
var logger = container.get("logger");
var userService = container.get("userService");

logger.log("App started");
var users = userService.getUsers();
console.log("Users:", users.join(", "));
document.getElementById("demo-text").textContent = "Users: " + users.join(", ");
```

### The Injector Hierarchy

Angular doesn't have one injector — it has a **tree of injectors**:

1. **Root injector** (`providedIn: 'root'`) — one instance shared app-wide
2. **Module injector** — scoped to a specific (especially lazy-loaded) module
3. **Component injector** — scoped to a component and its children

> **Pitfall:** If a lazy-loaded module also lists a `providedIn: 'root'` service in its own `providers` array, that module gets a **separate instance** of the service, silently breaking shared state across the app.

### Providing at Different Levels

```ts local
// Root level (singleton)
@Injectable({ providedIn: 'root' })

// Module level
@NgModule({
  providers: [AuthService]
})

// Component level (new instance per component)
@Component({
  providers: [LoggerService]
})
```

**→ Challenge: DI pitfall — wrong provider scope**

### inject()

Today most code asks with a function and not in the constructor:

```ts local
export class UserListComponent {
  private users = inject(UserService);
}
```

`inject()` works only while the object is being built: in a field or in the constructor, not in a click handler. "NG0203" is this mistake, and "NG0201" or "No provider for …" means that nobody provides the token.

**→ Challenge: Build the Injector**

---

## Chapter 4 — RxJS & Change Detection

Angular uses RxJS (Reactive Extensions for JavaScript) for handling async operations and events.

### Observables

```ts local
import { Observable } from 'rxjs';

// Creating an observable
const timer$ = new Observable<number>(observer => {
  let count = 0;
  const interval = setInterval(() => {
    observer.next(count++);
  }, 1000);

  // Cleanup function called on unsubscribe
  return () => clearInterval(interval);
});

// Subscribing
const subscription = timer$.subscribe(value => {
  console.log('Tick:', value);
});

// Unsubscribing (CRITICAL — prevents memory leaks!)
subscription.unsubscribe();
```

### Common RxJS Operators

```ts local
import { map, filter, debounceTime, takeUntil } from 'rxjs/operators';
import { Subject, fromEvent } from 'rxjs';

// debounceTime — wait for user to stop typing
const searchInput = document.getElementById('search')!;
fromEvent(searchInput, 'input').pipe(
  debounceTime(300),
  map((event: any) => event.target.value),
  filter(text => text.length >= 2)
).subscribe(searchTerm => {
  // API call
});

// takeUntil — auto-unsubscribe pattern (best practice for components)
private destroy$ = new Subject<void>();

ngOnInit() {
  interval(1000).pipe(
    takeUntil(this.destroy$)
  ).subscribe(n => this.tick = n);
}

ngOnDestroy() {
  this.destroy$.next();
  this.destroy$.complete();
}
```

| Operator | A new value comes while the old work still runs |
|---|---|
| `switchMap` | drops the old one: search |
| `exhaustMap` | ignores the new one: pay, save |
| `concatMap` | waits in a queue: steps in order |
| `mergeMap` | runs both: independent work |

**→ Challenge: Which Map for the Pay Button?**

**→ Challenge: RxJS unsubscribe leak**

### Change Detection Strategies

Angular has two change detection strategies. Since version 22, `OnPush` is the normal one, and the old way is called `Eager`:

```ts local
@Component({
  // Eager (called Default before Angular 22): checks this component on every round
  changeDetection: ChangeDetectionStrategy.Eager
})

@Component({
  // OnPush — only checks when @Input references change or component events fire
  changeDetection: ChangeDetectionStrategy.OnPush
})
```

**OnPush** is an optimization: Angular skips the component's subtree unless:
- An `@Input()` property reference changes (immutable update)
- An event originates from within the component
- An observable bound with the `async` pipe emits
- A signal changes that the template has read

```ts local
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p>{{ user.name }}</p>`
})
export class ProfileComponent {
  @Input() user!: User;

  // ❌ Mutating user.name in place won't trigger re-render
  // ✅ Creating a new object: this.user = { ...this.user, name: 'New' }
}
```

**→ Challenge: OnPush change detection**

**→ Challenge: Angular OnPush change detection gotcha**

**→ Challenge: Zone.js gotcha**

---

## Chapter 5 — Standalone Components (Modern Angular)

Since Angular 14+, you no longer need `NgModule`. Standalone components are the recommended way to build new Angular apps. Since version 19 every component is standalone, unless you say `standalone: false`.

### Before (NgModule-based)

```ts local
// counter.component.ts
@Component({
  selector: 'app-counter',
  template: `<button (click)="increment()">Count: {{ count }}</button>`
})
export class CounterComponent {
  count = 0;
  increment() { this.count++; }
}

// app.module.ts
@NgModule({
  declarations: [CounterComponent],
  imports: [BrowserModule],
  bootstrap: [AppComponent]
})
export class AppModule {}
```

### After (Standalone)

```ts local
// counter.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-counter',
  template: `<button (click)="increment()">Count: {{ count }}</button>`
})
export class CounterComponent {
  count = 0;
  increment() { this.count++; }
}

// main.ts — no NgModule needed
import { bootstrapApplication } from '@angular/platform-browser';
bootstrapApplication(AppComponent);
```

### Lazy-Loading Standalone Components

```ts local
// app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: 'dashboard', loadComponent: () =>
    import('./dashboard.component').then(m => m.DashboardComponent)
  }
];

// main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes)]
});
```

> **Key insight:** Standalone components reduce boilerplate significantly. They also make lazy-loading trivial — the component is loaded only when the user visits that route. This is the standard pattern for Angular 17+.

---

## Chapter 6 — Angular Forms (Template vs Reactive)

Angular provides two approaches to forms. Understanding both is essential for any real project.

### Template-Driven Forms (Simple)

```html local
<form #form="ngForm" (ngSubmit)="onSubmit(form)">
  <input name="email" ngModel required email>
  <input name="password" ngModel required minlength="6">
  <button type="submit" [disabled]="form.invalid">Login</button>
</form>
```

Template-driven forms are great for simple forms with basic validation. The logic stays in the template.

### Reactive Forms (Powerful)

```ts local
import { Component, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';

@Component({...})
export class LoginComponent {
  private fb = inject(FormBuilder);
  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit() {
    if (this.loginForm.valid) {
      console.log('Login data:', this.loginForm.value);
    } else {
      Object.keys(this.loginForm.controls).forEach(field => {
        const control = this.loginForm.get(field);
        control?.markAsTouched();
      });
    }
  }
}
```

```html local
<form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
  <input formControlName="email">
  @if (loginForm.get('email')?.invalid && loginForm.get('email')?.touched) {
    <p role="alert">Please type a full email address</p>
  }
  <input formControlName="password" type="password">
  <button type="submit" [disabled]="loginForm.invalid">Login</button>
</form>
```

| Approach | Best For |
|----------|----------|
| Template-Driven | Simple forms, quick prototypes |
| Reactive | Complex forms, dynamic validation, unit testing |

> **Rule of thumb:** Start with Reactive Forms for any form with 3+ fields. They're more testable, the validation logic lives in the class (not the template), and they handle dynamic form structures (adding/removing fields) naturally.

A validator is a function: a value goes in, `null` or an object with the mistakes comes out. That is why you can put them together like building blocks. Newer projects can use **Signal Forms** (stable since version 22), and the idea of the validators stays the same.

**→ Challenge: Validators Like Lego**

---

## Chapter 7 — Signals: Angular Today

A **signal** is a box with a value that knows who has read it. When the value changes, only those are updated. Today signals are the heart of Angular.

### Three Kinds

```ts local
export class CartComponent {
  items = signal<Item[]>([]);                                          // you write it
  total = computed(() => this.items().reduce((sum, i) => sum + i.price, 0)); // it calculates itself

  constructor() {
    effect(() => localStorage.setItem("cart", JSON.stringify(this.items()))); // it does something outside
  }

  add(item: Item) {
    this.items.update(list => [...list, item]);
  }
}
```

You read a signal by calling it: `items()`. In the template too: `{{ total() }}`.

| You want | Take |
|---|---|
| A value that changes | `signal()` |
| A value that follows from others | `computed()` |
| To save, draw or log something | `effect()`, and only then |
| Data from the server | `httpResource()` or `resource()` |

> **The usual mistake:** an `effect` that sets another signal. Nearly always it should be a `computed`.

### Inputs and Outputs

```ts local
export class StarRating {
  stars = input.required<number>();   // from the parent, read-only
  picked = output<number>();          // to the parent
}
```

The parent writes `<star-rating [stars]="4" (picked)="save($event)" />`. Older code has `@Input()` and `@Output()` with the same job.

### If the Page Doesn't Change

1. Did you change the list **inside** (`push`, `sort`) and not the signal? Make a new list.
2. Did you forget the brackets? `{{ total }}` shows a function and not a number.
3. Do you use a normal field that is changed after a `setTimeout` or a request? Make it a signal.

**→ Challenge: Spot: The Signal That Says Nothing**

**→ Challenge: Signals vs OnPush interaction**
