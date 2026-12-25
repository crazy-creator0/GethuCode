# Vue.js: The Progressive Framework

> **Vue is the most approachable of the big three frontend frameworks.** It combines React's component model with Angular's template syntax, resulting in a framework that's easy to pick up but scales to enterprise applications. If you know HTML, CSS, and JavaScript, you already know 80% of Vue.

---

## Chapter 1 — The Reactive Mindset

Vue's superpower is **reactivity**: when your data changes, the DOM updates automatically. You never write direct DOM manipulation code.

### Creating an App

```js local
import { createApp, ref } from 'vue';

const app = createApp({
  setup() {
    const count = ref(0);

    function increment() {
      count.value++;
    }

    return { count, increment };
  }
});

app.mount('#app');
```

### `ref` vs `reactive`

Vue gives you two tools for reactive state:

```js local
import { ref, reactive } from 'vue';

// ref — wraps any value in a reactive container
const count = ref(0);           // { value: 0 }
count.value++;                  // ✅ triggers updates

// reactive — wraps an object with a Proxy
const state = reactive({ count: 0 });
state.count++;                  // ✅ triggers updates
```

> **Key Insight:** `reactive` only works with objects. `ref` works with anything. `ref` is the recommended default because it's simpler and handles all cases. Internally, `ref` uses `reactive` when its `.value` is an object.

### Try It — Reactivity in Action

```js
// Vue's reactivity concept — data changes update the UI automatically
var state = { count: 0 };
var box = document.getElementById("demo-box");
var btn = document.getElementById("demo-btn");

btn.textContent = "Increment";
btn.onclick = function() {
  state.count++;
  box.innerHTML = "Count: " + state.count +
    " <span style='font-size:11px;color:#888'>(reactive update)</span>";
};

box.innerHTML = "Count: 0 — Click the button";
document.getElementById("demo-title").textContent = "⚡ Reactivity Demo";
```

### The Reactivity Gotcha

```js local
const state = reactive({ count: 0 });

// ❌ BREAKS reactivity — 'count' is now a plain number, disconnected from the proxy
let { count } = state;

// ✅ WORKS — keeps the reactive link
import { toRefs } from 'vue';
let { count } = toRefs(state);  // count is now a Ref<number>
```

Destructuring a reactive object copies the **current value** as a plain variable. The Proxy interception only works when accessing properties on the proxy object itself. `toRefs()` converts each property into its own ref, preserving the reactive bridge.

How does Vue know what must change? When a function runs, Vue writes down which values it **reads**. When one of them is written, the function runs again. Build it yourself, and most of Vue's surprises become clear.

**→ Challenge: Build ref() and watchEffect()**

**→ Challenge: ref vs reactive**

**→ Challenge: Reactivity loss on destructure**

**→ Challenge: Vue reactivity proxy trap**

---

## Chapter 2 — Templates & Directives

Vue uses HTML-based templates with special attributes called **directives**.

### Interpolation

```html local
<p>{{ message }}</p>
<p v-text="message"></p>
<p v-html="rawHtml"></p>
```

### Conditional Rendering

```html local
<p v-if="score > 90">Excellent!</p>
<p v-else-if="score > 50">Good effort</p>
<p v-else>Keep trying</p>

<p v-show="isVisible">Always in DOM, just hidden</p>
```

`v-if` is real conditional rendering — elements are destroyed/recreated. `v-show` always renders but toggles `display: none`. Use `v-if` for rare toggles, `v-show` for frequent ones.

### List Rendering

```html local
<ul>
  <li v-for="(item, index) in items" :key="item.id">
    {{ index }}: {{ item.name }}
  </li>
</ul>
```

> **Crucial:** Always use `:key` with a stable, unique identifier (`item.id`). Never use `:key="index"` — if items are removed from the middle, index-based keys cause Vue to reuse DOM nodes incorrectly, and checkbox states will end up on the wrong rows.

**→ Challenge: v-for key issue**

### Try It — Template & Directives Demo

```html
<div style="font-family: system-ui; padding: 10px;">
  <h3 style="margin-top:0;">Vue-like Template Demo</h3>
  <p>Try editing the HTML below:</p>
  <ul>
    <li><strong>Conditional:</strong> <span style="color:green">Visible content</span></li>
    <li><strong>List:</strong> Item 1, Item 2, Item 3</li>
  </ul>
  <input type="text" placeholder="v-model demo" style="padding:6px;border:1px solid #ccc;border-radius:4px;">
  <p><em>This is static HTML — Vue would make these reactive.</em></p>
</div>
```

### Event Handling

```html local
<button @click="increment">+1</button>
<button @click="add(5, $event)">+5</button>
<input @keyup.enter="submit" />
```

`@click` is shorthand for `v-on:click`. The `$event` variable gives access to the native DOM event object.

### Two-Way Binding

```html local
<input v-model="username" />
<!-- equivalent to: -->
<input :value="username" @input="username = $event.target.value" />
```

`v-model` creates two-way binding: the input displays the current value, and user input updates the state automatically.

---

## Chapter 3 — Components & Props

Components are reusable pieces of UI. Every Vue app is a tree of components.

### Defining a Component

```js local
// ChildComponent.vue
export default {
  props: ['title', 'count'],
  emits: ['increment'],
  template: `
    <div class="child">
      <h3>{{ title }}</h3>
      <p>Count: {{ count }}</p>
      <button @click="$emit('increment')">+</button>
    </div>
  `
};
```

### Using a Component

```js local
// ParentComponent.vue
import ChildComponent from './ChildComponent.vue';

export default {
  components: { ChildComponent },
  data() {
    return { total: 0 };
  },
  template: `
    <ChildComponent
      title="My Counter"
      :count="total"
      @increment="total++"
    />
  `
};
```

### Props Flow One Way

Props travel **down** from parent to child. A child must **never** mutate a prop directly:

```js local
// ❌ BAD — Vue warns and behavior is undefined
props.count++;

// ✅ GOOD — emit an event, let the parent update
emit('update:count', props.count + 1);
```

The `v-model` directive on a parent component is syntactic sugar for passing a `modelValue` prop and listening for `update:modelValue`:

```html local
<ChildComponent v-model="total" />
<!-- equivalent to: -->
<ChildComponent :modelValue="total" @update:modelValue="total = $event" />
```

**→ Challenge: Prop mutation trap**

### Two Ways: v-model on Your Own Component

```html local
<!-- StarRating.vue -->
<script setup>
const stars = defineModel({ default: 0 });
</script>

<template>
  <button v-for="n in 5" :key="n" @click="stars = n">{{ n <= stars ? "★" : "☆" }}</button>
</template>
```

The parent writes `<StarRating v-model="rating" />`. The value still belongs to the parent. `defineModel()` only does the prop and the event for you.

**→ Challenge: Two Ways to One Value**

---

## Chapter 4 — Computed Properties & Watchers

Two tools handle derived state and side effects.

### Computed Properties

```js local
import { ref, computed } from 'vue';

const firstName = ref('Jane');
const lastName  = ref('Doe');

// ✅ computed — declarative, cached, auto-tracks dependencies
const fullName = computed(() => firstName.value + ' ' + lastName.value);

// Changing either source value automatically updates fullName
firstName.value = 'John';
console.log(fullName.value); // "John Doe"
```

Computed properties are **cached** — they only re-evaluate when their tracked dependencies change. Accessing them repeatedly is cheap.

**→ Challenge: Build computed()**

### Watchers

```js local
import { watch } from 'vue';

// ✅ watch — for side effects (API calls, logging, analytics)
watch(userId, async (newId, oldId) => {
  const data = await fetchUser(newId);
  userData.value = data;
});
```

> **Rule of Thumb:** Use `computed` for values derived from other state. Use `watch` for things that happen *in response* to state changes (network requests, localStorage writes, analytics). The most common Vue anti-pattern is using `watch` to manually set a value that could be a `computed` instead.

**→ Challenge: Spot: The Watcher That Sleeps**

**→ Challenge: Computed vs watch misuse**

### Lifecycle Hooks

```js local
import { onMounted, onUnmounted } from 'vue';

setup() {
  onMounted(() => {
    console.log('Component mounted!');
    // Perfect for starting timers, fetching initial data
  });

  onUnmounted(() => {
    console.log('Component unmounted!');
    // Clean up timers, unsubscribe, remove listeners
  });
}
```

---

## Chapter 5 — Composition API Deep Dive

Vue 3's Composition API lets you organize logic by feature (not by options block). This is the modern way to build Vue apps.

### Why Not Options API?

```js local
// Options API — logic scattered by type
export default {
  data() { return { users: [], search: '' }; },
  methods: { async fetchUsers() { /* ... */ } },
  computed: { filteredUsers() { /* ... */ } },
  watch: { search() { this.fetchUsers(); } }
};

// Composition API — logic grouped by concern
export default {
  setup() {
    // All user-related logic in one place
    const users = ref([]);
    const search = ref('');
    const filteredUsers = computed(() => /* ... */);
    watch(search, () => fetchUsers());
    async function fetchUsers() { /* ... */ }
    return { users, search, filteredUsers };
  }
};
```

### Building Custom Composables (The Superpower)

A composable is a function that uses Vue's reactivity system. It's how you share stateful logic between components.

```js local
// useMouse.js — a reusable composable
import { ref, onMounted, onUnmounted } from 'vue';

export function useMouse() {
  const x = ref(0);
  const y = ref(0);

  function update(event) {
    x.value = event.clientX;
    y.value = event.clientY;
  }

  onMounted(() => window.addEventListener('mousemove', update));
  onUnmounted(() => window.removeEventListener('mousemove', update));

  return { x, y };
}

// Any component can use it:
// const { x, y } = useMouse();
// Template: {{ x }}, {{ y }}
```

### Try It — Composable Demo

```js
// Simulate how a composable encapsulates reactive logic
function useCounter(initial) {
  var count = initial || 0;
  return {
    getCount: function() { return count; },
    increment: function() { count++; console.log("Count:", count); },
    reset: function() { count = 0; console.log("Count reset"); }
  };
}

var counter = useCounter(5);
counter.increment(); // Count: 6
counter.increment(); // Count: 7
counter.reset();     // Count reset
console.log("Composable pattern: logic encapsulated in a function");
```

---

## Chapter 6 — Vue Router

Almost every real Vue app needs multiple pages. Vue Router handles this.

### Setting Up Routes

```js local
import { createRouter, createWebHistory } from 'vue-router';
import Home from './views/Home.vue';
import About from './views/About.vue';
import User from './views/User.vue';

const routes = [
  { path: '/',           name: 'home',  component: Home },
  { path: '/about',      name: 'about', component: About },
  { path: '/user/:id',   name: 'user',  component: User },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFound }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
```

### Navigation Guards

```js local
router.beforeEach((to) => {
  const user = useUserStore();
  if (to.name !== 'login' && !user.isLoggedIn) {
    return { name: 'login', query: { next: to.fullPath } }; // go there first
  }
  // no return: the way is free
});
```

Older code calls `next()` here. If it is called twice or never, the page hangs, so return the target.

**→ Challenge: The Door of the Router**

### Dynamic Route Matching

Route params (`/user/:id`) are available in the component:

```js local
import { useRoute, useRouter } from 'vue-router';

setup() {
  const route = useRoute();   // Read current route info
  const router = useRouter(); // Programmatic navigation

  console.log('User ID:', route.params.id);

  function goHome() {
    router.push({ name: 'home' });
  }

  return { goHome };
}
```

---

## Chapter 7 — Pinia: State Management

When multiple components need to share state (user data, cart contents, notifications), prop-drilling becomes unmanageable. Pinia is Vue's official state management solution.

### Defining a Store

```js local
// stores/counter.js
import { defineStore } from 'pinia';

export const useCounterStore = defineStore('counter', {
  state: () => ({ count: 0, lastUpdated: null }),
  getters: {
    doubleCount: (state) => state.count * 2,
  },
  actions: {
    increment(amount = 1) {
      this.count += amount;
      this.lastUpdated = Date.now();
    },
    async fetchAndSet() {
      const data = await api.fetchCount();
      this.count = data.value;
    },
  },
});
```

### Using a Store in a Component

```js local
import { useCounterStore } from '@/stores/counter';

setup() {
  const counter = useCounterStore();

  // State — directly accessible (reactive)
  console.log(counter.count);

  // Getter — use as a computed property
  console.log(counter.doubleCount);

  // Action — call like a method
  counter.increment(5);

  // Store-to- template ref (keeps reactivity outside setup)
  return { counter };
}
```

### The Setup Store Syntax (Recommended)

```js local
// stores/user.js — Composition API style
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useUserStore = defineStore('user', () => {
  const user = ref(null);
  const isLoggedIn = computed(() => user.value !== null);

  async function login(email, password) {
    user.value = await api.login(email, password);
  }

  function logout() {
    user.value = null;
  }

  return { user, isLoggedIn, login, logout };
});
```

### Try It — Simple State Store

```js
// Simulate Pinia's reactive store pattern
function createStore(initial) {
  var state = { ...initial };
  var listeners = [];

  return {
    getState: function() { return state; },
    setState: function(partial) {
      Object.assign(state, partial);
      listeners.forEach(function(fn) { fn(state); });
    },
    subscribe: function(fn) { listeners.push(fn); },
    reset: function() { state = { ...initial }; }
  };
}

var cart = createStore({ items: [], total: 0 });
cart.subscribe(function(s) { console.log("Store updated:", s); });
cart.setState({ items: ["Widget"], total: 9.99 });
console.log("Current items:", cart.getState().items);
```

---

## Chapter 8 — Nuxt.js: SSR & File-Based Routing

Nuxt is the Vue meta-framework — it adds server-side rendering, file-based routing, auto-imports, and module ecosystem on top of Vue.

### File-Based Routing (No Router Config Needed)

```
pages/
  index.vue          → /
  about.vue          → /about
  blog/
    [id].vue         → /blog/:id
    index.vue        → /blog
  dashboard/
    settings.vue     → /dashboard/settings
```

```vue local
<!-- pages/blog/[id].vue — auto-gets route param as prop -->
<template>
  <article>
    <h1>{{ post.title }}</h1>
    <div v-html="post.content"></div>
  </article>
</template>

<script setup>
const route = useRoute();
const { data: post } = await useFetch(`/api/posts/${route.params.id}`);
</script>
```

### Data Fetching with useFetch

```vue local
<script setup>
// SSR-friendly fetch — runs on server AND client
const { data: users, pending, error, refresh } = await useFetch('/api/users', {
  method: 'GET',
  headers: { 'Content-Type': 'application/json' },
});

// Or use asyncData for custom fetching
const { data: page } = await useAsyncData('home', () => $fetch('/api/homepage'));
</script>

<template>
  <div v-if="pending">Loading...</div>
  <div v-else-if="error">Error: {{ error.message }}</div>
  <ul v-else>
    <li v-for="user in users" :key="user.id">{{ user.name }}</li>
  </ul>
</template>
```

### Middleware & Layouts

```js local
// middleware/auth.js — runs before page render
export default defineNuxtRouteMiddleware((to, from) => {
  const user = useUserStore();
  if (!user.isLoggedIn) {
    return navigateTo('/login');
  }
});
```

```vue local
<!-- layouts/dashboard.vue — wraps all pages in /dashboard -->
<template>
  <div class="dashboard-layout">
    <aside><Sidebar /></aside>
    <main><slot /></main>
  </div>
</template>
```

---

## Chapter 9 — Testing Vue Components

Testing Vue components ensures your UI behaves correctly as the app grows.

### Unit Testing with Vitest

```js local
// Counter.spec.js
import { mount } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import Counter from './Counter.vue';

describe('Counter', () => {
  it('renders initial count', () => {
    const wrapper = mount(Counter, { props: { initial: 5 } });
    expect(wrapper.text()).toContain('5');
  });

  it('increments on button click', async () => {
    const wrapper = mount(Counter);
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('increment')).toHaveLength(1);
  });
});
```

### Testing Composables

```js local
// useCounter.spec.js
import { renderComposable } from '@vue/test-utils';
import { useCounter } from './useCounter';

describe('useCounter', () => {
  it('increments value', () => {
    const { result } = renderComposable(() => useCounter(0));
    expect(result.count.value).toBe(0);
    result.increment();
    expect(result.count.value).toBe(1);
  });
});
```

### Component Test Patterns

```js local
// UserProfile.spec.js — testing with Pinia store
import { setActivePinia, createPinia } from 'pinia';
import { mount } from '@vue/test-utils';

beforeEach(() => {
  setActivePinia(createPinia());
});

it('displays user name from store', () => {
  const userStore = useUserStore();
  userStore.user = { name: 'Alice' };

  const wrapper = mount(UserProfile);
  expect(wrapper.find('.user-name').text()).toBe('Alice');
});

it('emits logout event', async () => {
  const wrapper = mount(UserProfile);
  await wrapper.find('#logout-btn').trigger('click');
  expect(wrapper.emitted('logout')).toBeTruthy();
});
```

### E2E Testing with Playwright

```js local
// tests/e2e/login.spec.js
import { test, expect } from '@playwright/test';

test('user can log in', async ({ page }) => {
  await page.goto('/login');
  await page.fill('[data-testid="email"]', 'alice@dev.com');
  await page.fill('[data-testid="password"]', 'secret123');
  await page.click('[data-testid="login-btn"]');
  await expect(page.locator('[data-testid="welcome"]')).toContainText('Welcome, Alice!');
});
```

---

## Chapter 10 — Auth Portal Project

Build a complete authentication portal with login, registration, protected dashboard, and token management using Vue + Pinia + Router.

### Project Structure

```
auth-portal/
  components/
    LoginForm.vue
    RegisterForm.vue
    ProfileCard.vue
  composables/
    useAuth.js
  stores/
    auth.js
  views/
    Login.vue
    Dashboard.vue
  router/
    index.js
  App.vue
```

### Auth Store

```js local
// stores/auth.js
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(null);
  const user = ref(null);
  const isAuthenticated = computed(() => !!token.value);

  async function login(email, password) {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error('Login failed');
    const data = await res.json();
    token.value = data.token;
    user.value = data.user;
  }

  function logout() {
    token.value = null;
    user.value = null;
  }

  return { token, user, isAuthenticated, login, logout };
});
```

### Router Guard

```js local
// router/index.js
import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const routes = [
  { path: '/login', component: () => import('@/views/Login.vue') },
  {
    path: '/dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { requiresAuth: true },
  },
];

const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return '/login';
  }
});
```

### Login Component

```vue local
<!-- components/LoginForm.vue -->
<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';

const email = ref('');
const password = ref('');
const error = ref(null);
const auth = useAuthStore();
const router = useRouter();

async function handleSubmit() {
  try {
    await auth.login(email.value, password.value);
    router.push('/dashboard');
  } catch (e) {
    error.value = e.message;
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <h2>Login</h2>
    <p v-if="error" class="error">{{ error }}</p>
    <input v-model="email" type="email" placeholder="Email" required />
    <input v-model="password" type="password" placeholder="Password" required />
    <button type="submit">Sign In</button>
  </form>
</template>
```

This pattern — store + router guard + composable — scales to any authentication system, from JWTs to OAuth providers like Google and GitHub.
