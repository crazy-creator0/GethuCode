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

```ts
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

```html
<!-- Interpolation — renders the value as text -->
<p>{{ title }}</p>

<!-- Property binding — binds to an element property -->
<img [src]="imageUrl" [alt]="altText">

<!-- Attribute binding — binds to an HTML attribute -->
<button [attr.aria-label]="label">Save</button>
```

### Event Binding

```html
<button (click)="handleClick($event)">Click me</button>
<input (keyup.enter)="search()" />
<div (mouseenter)="onHover()">Hover me</div>
```

### Two-Way Binding

```html
<input [(ngModel)]="username" />
<!-- Equivalent to: [value]="username" + (input)="username = $event.target.value" -->
```

The `[()]` syntax — known as "banana in a box" — is Angular's two-way binding. It combines property binding `[]` and event binding `()`.

### Structural Directives

```html
<!-- *ngIf — conditional rendering -->
<p *ngIf="isLoggedIn; else loginBtn">Welcome back, {{ user.name }}!</p>
<ng-template #loginBtn>
  <button>Log In</button>
</ng-template>

<!-- *ngFor — list rendering -->
<ul>
  <li *ngFor="let item of items; trackBy: trackById">
    {{ item.name }}
  </li>
</ul>

<!-- *ngSwitch — multi-condition -->
<div [ngSwitch]="role">
  <p *ngSwitchCase="'admin'">Full access</p>
  <p *ngSwitchCase="'editor'">Can edit content</p>
  <p *ngSwitchDefault>Read only</p>
</div>
```

> **Key Insight:** The asterisk `*` is syntactic sugar for `<ng-template>` wrappers. Angular desugars `*ngIf="condition"` into `<ng-template [ngIf]="condition">...</ng-template>`.

---

## Chapter 3 — Dependency Injection & Services

Angular's DI system is one of its most powerful features. You declare what a component needs, and Angular provides it.

### Creating a Service

```ts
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

```ts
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

```ts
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

---

## Chapter 4 — RxJS & Change Detection

Angular uses RxJS (Reactive Extensions for JavaScript) for handling async operations and events.

### Observables

```ts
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

```ts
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

### Change Detection Strategies

Angular has two change detection strategies:

```ts
@Component({
  // Default — checks EVERY component in the tree on any async event
  changeDetection: ChangeDetectionStrategy.Default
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

```ts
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

---

## Chapter 5 — Standalone Components (Modern Angular)

Since Angular 14+, you no longer need `NgModule`. Standalone components are the recommended way to build new Angular apps.

### Before (NgModule-based)

```ts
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

```ts
// counter.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-counter',
  standalone: true,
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

```ts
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

```html
<form #form="ngForm" (ngSubmit)="onSubmit(form)">
  <input name="email" ngModel required email>
  <input name="password" ngModel required minlength="6">
  <button type="submit" [disabled]="form.invalid">Login</button>
</form>
```

Template-driven forms are great for simple forms with basic validation. The logic stays in the template.

### Reactive Forms (Powerful)

```ts
import { FormBuilder, Validators } from '@angular/forms';

@Component({...})
export class LoginComponent {
  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  constructor(private fb: FormBuilder) {}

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

```html
<form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
  <input formControlName="email">
  <div *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched">
    Valid email is required
  </div>
  <input formControlName="password" type="password">
  <button type="submit" [disabled]="loginForm.invalid">Login</button>
</form>
```

| Approach | Best For |
|----------|----------|
| Template-Driven | Simple forms, quick prototypes |
| Reactive | Complex forms, dynamic validation, unit testing |

> **Rule of thumb:** Start with Reactive Forms for any form with 3+ fields. They're more testable, the validation logic lives in the class (not the template), and they handle dynamic form structures (adding/removing fields) naturally.
```
