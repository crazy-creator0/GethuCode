# State Management Ecosystem

> **Managing state is the hardest problem in UI development.** When an application grows, passing props down 10 levels (prop-drilling) becomes unmaintainable.

Think of "state" as **anything your app needs to remember**. A text you typed, whether a menu is open, or data you fetched from a server — all of it is state. The hard part isn't storing it. It's deciding *where* it should live so the right components can see it without a mess.

> [!tip]
> This is the short overview of all tools. In **Frontend at Work**, Chapters 1–4, you build a store and a cache yourself and use them in a project.

---

## Chapter 1 — The Spectrum of State

Not all state is the same. It helps to sort it into three buckets:

### 1. Local State — "sticky notes on your desk"
Only *you* (one component) need this note. Nobody else cares about it.
Example: is this dropdown open? What did I just type in this box?
*Tools:* React `useState`, Vue `ref()`.

### 2. Global Client State — "the office whiteboard"
Everyone in the office (many components, many pages) needs to see and sometimes update this.
Example: is the app in dark mode? Is the user logged in?
*Tools:* Redux, Zustand, Vuex, Pinia, React Context.

### 3. Server State — "a photo of what's in the warehouse"
This data doesn't actually belong to your app — it lives in a database somewhere else. Your app just keeps a *snapshot* of it, and that snapshot can go stale.
Example: the list of orders from your API.
*Tools:* React Query (TanStack Query), Apollo GraphQL, SWR.

**Simple rule of thumb:** if you didn't fetch it from a server, it's client state. If a server gave it to you, treat it as server state — they need very different tools.

**→ Challenge: Which Drawer for This Data?**

### Local State in Practice

Local state is the easiest one: it's born when the component appears, and it dies when the component disappears. Use it by default until sharing it becomes a real problem.

```js local
// React useState Example
import { useState } from 'react'

function SearchBox() {
  const [query, setQuery] = useState('') // "remember what I typed"

  return (
    <input
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search..."
    />
  )
}
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `query` | The current text stored in state | Holds the value React re-renders the input with, so the box always shows what's actually stored, not just what's typed |
| `setQuery` | The function that updates `query` | `useState` always returns a pair — the value and its own setter — because you're never allowed to change `query` directly; React needs to know a change happened so it can re-render |
| `useState('')` | The hook call itself, started with `''` | The empty string is the *initial* value, shown before the user types anything |

```js local
// Vue ref() Example
import { ref } from 'vue'

export default {
  setup() {
    const query = ref('') // same idea, Vue's way of saying "remember this"
    return { query }
  }
}
```

```html
<!-- Vue Template -->
<input v-model="query" placeholder="Search..." />
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `query` | A reactive reference wrapping the string `''` | `ref()` wraps a plain value so Vue can detect when it changes — a plain `let query = ''` wouldn't trigger any UI update |
| `return { query }` | Exposes `query` to the template | Vue's `setup()` only shares with the template what you explicitly return |
| `v-model="query"` | Two-way binds the input to `query` | Lets typing update `query` *and* lets `query` update the input, without writing a manual `onChange` handler |

---

## Chapter 2 — Global Client State

Sometimes one sticky note isn't enough — many components across the app need to read (and change) the same value. That's when people reach for a shared "whiteboard" everyone can see.

### React Context — "the built-in whiteboard"
Context comes free with React. It's great for things that rarely change, like a theme or the logged-in user. The catch: **every** component watching the whiteboard re-checks it whenever *anything* on it changes, even a tiny unrelated bit. That gets slow if the whiteboard is updated often.

```js local
// React Context Example
import { createContext, useContext, useState } from 'react'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light')
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `ThemeContext` | The "channel" components tune into | `createContext(null)` sets `null` as a safe default for when there's no Provider above a component |
| `theme` / `setTheme` | Local state that actually owns the value | Context itself doesn't store data — it just broadcasts whatever local state you give it |
| `ThemeProvider` | A wrapper component that broadcasts `theme` down the tree | Anything placed inside `<ThemeProvider>` can now read the theme, no matter how deeply nested |
| `value={{ theme, setTheme }}` | The object being broadcast | Bundling both the value and its setter lets children read *and* change the theme, not just read it |
| `useTheme()` | A shortcut hook | Saves every component from writing `useContext(ThemeContext)` themselves — one clean import instead |

### Redux Toolkit — "the strict office rulebook"
Redux says: nobody edits the whiteboard directly. You have to fill out a form (an "Action") and hand it to one designated person (the "Reducer") who makes the change for you. It's slower to set up, but every change is logged and traceable — great for big teams where you need to know exactly who changed what, and when.

```js local
// Redux Toolkit Example
import { createSlice, configureStore } from '@reduxjs/toolkit'

const bearsSlice = createSlice({
  name: 'bears',
  initialState: { count: 0 },
  reducers: {
    increasePopulation: (state) => {
      state.count += 1
    },
    removeAllBears: (state) => {
      state.count = 0
    },
  },
})

export const { increasePopulation, removeAllBears } = bearsSlice.actions

export const store = configureStore({
  reducer: { bears: bearsSlice.reducer },
})
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `bearsSlice` | A bundle of one topic's state + the rules to change it | Slices keep everything about "bears" (data, and how it can change) in one file instead of scattered around |
| `initialState` | `{ count: 0 }`, the starting value | Redux needs a defined starting point before any action ever fires |
| `reducers` | Functions describing *allowed* changes | Naming exact functions (`increasePopulation`, `removeAllBears`) stops random, untracked edits — every change has a name and is logged |
| `bearsSlice.actions` | Auto-generated "action creators" | Redux Toolkit writes these for you so you don't manually build action objects like `{ type: 'bears/increasePopulation' }` |
| `store` | The single whiteboard for the whole app | `configureStore` wires all slices together into one object so any component can subscribe to it |

```js local
// Using the Redux store in a component
import { useDispatch, useSelector } from 'react-redux'
import { increasePopulation } from './bearsSlice'

function BearCounter() {
  const bears = useSelector((state) => state.bears.count)
  const dispatch = useDispatch()

  return (
    <button onClick={() => dispatch(increasePopulation())}>
      {bears} bears around here
    </button>
  )
}
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `bears` | The current count, read from the store | `useSelector` lets a component pick out *just* the slice of data it needs, so it doesn't re-render for unrelated changes |
| `dispatch` | The function that sends actions to the store | Components never edit state directly — they `dispatch` an action and let the reducer handle it, keeping changes traceable |

`state.count += 1` is allowed only here: Redux Toolkit works on a draft and makes a new object for you. In a reducer without it, changing the old object is the most common bug.

**→ Challenge: Spot: The List That Doesn't Update**

### Zustand — "a whiteboard anyone can edit directly"
Zustand skips the paperwork. You just call a function and the value updates — no wrapping your whole app in a special "Provider" box like Redux and Context need. This simplicity is why so many developers are switching to it.

```js local
// Zustand Example
import { create } from 'zustand'

const useStore = create((set) => ({
  bears: 0,
  increasePopulation: () => set((state) => ({ bears: state.bears + 1 })),
  removeAllBears: () => set({ bears: 0 }),
}))
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `useStore` | A custom hook that *is* the store | Zustand turns the whole store into a hook, so any component can just call it — no Provider wrapper needed |
| `set` | A function Zustand hands you to update state | Given as a parameter instead of imported, so Zustand can track exactly when and how state changes internally |
| `bears` | The count, stored right on the object | Zustand keeps data flat and simple — no separate "reducer" layer required |
| `increasePopulation` / `removeAllBears` | Functions living next to the data they change | Keeping actions and state in the same object means you don't need a separate dispatch step to call them |

```js local
// Using the Zustand store in a component
function BearCounter() {
  const bears = useStore((state) => state.bears)
  const increasePopulation = useStore((state) => state.increasePopulation)

  return <button onClick={increasePopulation}>{bears} bears around here</button>
}
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `bears` | Just the `bears` field pulled from the store | Selecting only `state.bears` (instead of the whole store) means this component only re-renders when `bears` itself changes |
| `increasePopulation` | The action function, pulled the same way | Pulling functions out of the store the same way as data keeps the API consistent — everything comes from `useStore` |

### Pinia — "Zustand's cousin, but for Vue"
Pinia is Vue's official whiteboard tool today. It works a lot like Zustand: simple to set up, and it understands TypeScript automatically so you get autocomplete and fewer bugs.

```js local
// Pinia Example
import { defineStore } from 'pinia'

export const useBearStore = defineStore('bears', {
  state: () => ({ count: 0 }),
  actions: {
    increasePopulation() {
      this.count++
    },
    removeAllBears() {
      this.count = 0
    },
  },
})
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `'bears'` | The store's unique ID (first argument) | Pinia uses this string internally to track the store in dev tools and avoid clashes with other stores |
| `state: () => ({ count: 0 })` | A function returning the initial state | It's wrapped in a function (not a plain object) so every component instance gets its own fresh copy, avoiding shared-state bugs |
| `actions` | Methods that can change `state` | Grouped separately from `state`, similar to Redux's reducers, but here you just write normal `this.count++` instead of returning a new object |
| `useBearStore` | The exported hook components will call | Naming convention `use___Store` makes it instantly recognizable as a Pinia store, mirroring Zustand's `useStore` pattern |

```js local
<!-- Using the Pinia store in a component -->
<script setup>
import { useBearStore } from './stores/bears'
const bearStore = useBearStore()
</script>

<template>
  <button @click="bearStore.increasePopulation()">
    {{ bearStore.count }} bears around here
  </button>
</template>
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `bearStore` | The store instance for this component | Calling `useBearStore()` gives you the live, reactive store object — Vue automatically re-renders when `bearStore.count` changes |
| `bearStore.increasePopulation()` | Calling the action directly | No separate dispatch step needed — Pinia actions are just regular functions you call |

### Vuex — "Vue's old rulebook, before Pinia"
Vuex is the older Vue tool, and it works a lot like Redux — actions and mutations instead of just editing state directly. You'll still see it in older projects, but new projects use Pinia instead.

```js local
// Vuex Example
import { createStore } from 'vuex'

export const store = createStore({
  state: { bears: 0 },
  mutations: {
    INCREASE(state) {
      state.bears++
    },
  },
  actions: {
    increasePopulation({ commit }) {
      commit('INCREASE')
    },
  },
})
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `state` | The single source of truth for this store | Plain object here (unlike Pinia) — Vuex has just one global store, not many small ones |
| `mutations.INCREASE` | The *only* place allowed to directly change `state` | Vuex requires all direct edits to happen inside a mutation, so changes are trackable in dev tools (this is why it's written in ALL CAPS by convention) |
| `actions.increasePopulation` | A wrapper that calls a mutation | Actions exist separately from mutations so they can contain async logic (like API calls) — mutations must stay synchronous |
| `commit` | The function used to trigger a mutation | Passed into the action automatically; it's how the action "asks permission" to change state |

---

## Chapter 3 — Server State (The Game Changer)

Here's the mistake many teams used to make: they'd fetch data from an API and dump it into Redux, treating it like any other piece of client state. But server data is different — it's not really "yours." It's a **borrowed copy** of something that lives in a database, and that copy can go stale the moment someone else changes the real data.

Server-state libraries like **React Query** were built specifically to manage "borrowed" data.

### Why bother with a special library for this?

Imagine you're checking a live scoreboard instead of a whiteboard you own:

1. **Caching** — show yesterday's score instantly while you check for the latest one, so the screen never feels empty.
2. **Deduplication** — if 5 people ask for the score at the same time, only make 1 phone call, not 5.
3. **Retries** — if the phone call fails, automatically try again instead of giving up.
4. **Mutations** — when you *submit* something (like a new score), it tracks "sending... done... failed" for you automatically.

### React Query (TanStack Query)

```js local
// React Query Example
import { useQuery } from '@tanstack/react-query'

function AnalyticsPanel() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => fetch('/api/analytics').then((res) => res.json()),
  })

  if (isLoading) return <p>Loading...</p>
  if (error) return <p>Something went wrong.</p>

  return <pre>{JSON.stringify(data, null, 2)}</pre>
}
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `queryKey: ['analytics']` | A unique label for this piece of cached data | React Query uses this key to know *which* cached result to serve, refresh, or share between components — any component using the same key gets the same cached data |
| `queryFn` | The actual function that fetches the data | Kept separate from the key so React Query can call it automatically on mount, on refetch, and on retry, without you writing that logic yourself |
| `data` | The fetched result, once available | Starts as `undefined` and fills in once the fetch succeeds — React re-renders automatically when it arrives |
| `isLoading` | Whether the *first* fetch is still in progress | Lets you show a spinner only before any data has ever loaded |
| `error` | Whatever error the fetch threw, if any | Automatically populated after failed retries, so you don't need your own try/catch |

```js local
// React Query Mutation Example — sending new data to the server
import { useMutation, useQueryClient } from '@tanstack/react-query'

function AddWidgetButton() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (newWidget) =>
      fetch('/api/widgets', {
        method: 'POST',
        body: JSON.stringify(newWidget),
      }),
    onSuccess: () => {
      // tell React Query "go re-check the widgets list, it's outdated now"
      queryClient.invalidateQueries({ queryKey: ['widgets'] })
    },
  })

  return (
    <button onClick={() => mutation.mutate({ name: 'New Widget' })}>
      Add Widget
    </button>
  )
}
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `queryClient` | The central cache manager for the whole app | Grabbed via `useQueryClient()` so this component can reach into the shared cache and tell it something changed |
| `mutationFn` | The function that actually sends the POST request | Separated from the trigger (`mutate`) so React Query can wrap it with loading/error tracking automatically |
| `onSuccess` | Runs after the request succeeds | Used here to call `invalidateQueries`, which marks the old widgets list as stale so it's automatically re-fetched — keeping the UI in sync after a change |
| `mutation.mutate(...)` | The function that actually fires the request | Calling `.mutate()` (instead of calling `mutationFn` directly) lets React Query track its loading/success/error state for you |

### SWR — "show the old photo first, then update it"
Made by Vercel, SWR's name literally explains the idea: **s**tale-**w**hile-**r**evalidate. Show the last known data immediately (even if it's a bit old), then quietly fetch the fresh version in the background and swap it in.

```js local
// SWR Example
import useSWR from 'swr'

const fetcher = (url) => fetch(url).then((res) => res.json())

function AnalyticsPanel() {
  const { data, error, isLoading } = useSWR('/api/analytics', fetcher)

  if (isLoading) return <p>Loading...</p>
  if (error) return <p>Something went wrong.</p>

  return <pre>{JSON.stringify(data, null, 2)}</pre>
}
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `fetcher` | A small reusable function that knows how to fetch + parse JSON | SWR doesn't assume how you fetch data (REST, GraphQL, etc.), so you supply your own fetcher once and reuse it everywhere |
| `'/api/analytics'` | The cache key (here, just the URL) | SWR uses this string the same way React Query uses `queryKey` — it identifies which cached result to show and refresh |
| `data` / `error` / `isLoading` | Same roles as in React Query | SWR intentionally mirrors this simple `{ data, error, isLoading }` shape to keep the mental model consistent across libraries |

### Apollo Client — "server state, but you order exactly what you want"
Apollo pairs the same caching ideas with GraphQL, a query language where you ask for exactly the fields you need — nothing more, nothing less — instead of getting a big fixed response from a normal REST API.

```js local
// Apollo Client Example
import { gql, useQuery } from '@apollo/client'

const GET_ANALYTICS = gql`
  query GetAnalytics {
    analytics {
      id
      visits
      conversions
    }
  }
`

function AnalyticsPanel() {
  const { loading, error, data } = useQuery(GET_ANALYTICS)

  if (loading) return <p>Loading...</p>
  if (error) return <p>Something went wrong.</p>

  return <pre>{JSON.stringify(data.analytics, null, 2)}</pre>
}
```

| Variable | What it is | Why it's built this way |
|---|---|---|
| `GET_ANALYTICS` | A GraphQL query written with the `gql` template tag | `gql` parses the query string into a format Apollo can send and cache — it also lets Apollo see exactly which fields (`id`, `visits`, `conversions`) you asked for |
| `loading` / `error` / `data` | Same idea as React Query's trio, Apollo's naming | Apollo predates React Query but solves the same problem, so the returned shape will feel familiar |
| `data.analytics` | The nested result matching the query's shape | Apollo returns data shaped exactly like the query you wrote, so `analytics` appears as a key because that's what was requested in `GET_ANALYTICS` |

---

## Chapter 4 — Choosing the Right Tool (Quick Cheat Sheet)

Ask these questions in order and stop at the first "yes":

| Ask yourself... | If yes, use... |
|---|---|
| Does only *this one* component care about it? | Local State (`useState` / `ref()`) |
| Do several components need it, but it barely ever changes? | React Context / provide-inject |
| Do several components need it, and it changes a lot? | Zustand, Redux Toolkit, or Pinia |
| Did this data come from a server/database? | React Query, SWR, or Apollo |

## Summary

Start simple: **use local state until it actually hurts.** When it hurts, ask *why*:
- If it's UI-only data you made up (theme, filters, modal open/closed) → reach for **Zustand** or **Pinia**.
- If it's data that really lives on a server → reach for **React Query**, not Redux. Redux and Server State libraries solve different problems, so don't force one to do the other's job.

---

## Chapter 5 — Senior-Level State Mastery

The three-bucket model (Local, Global, Server) covers the majority of everyday work. But senior developers must master four additional paradigms that solve problems the standard tools don't address.

---

### URL State — The Missing 4th State

State that lives in the URL's search parameters (e.g., `?query=foo&page=2`) is **shareable by design** — copy the URL and you copy the state. It also gives you back-button behavior for free. Forgetting URL state is one of the most common architecture mistakes in SPAs.

```js
// React — reading and writing URL state with the built-in URLSearchParams
// Works with any router; Next.js / React Router both expose a hook variant.

// Reading URL state
const params = new URLSearchParams(window.location.search)
const page = Number(params.get('page') ?? 1)
const query = params.get('query') ?? ''

// Writing URL state (without a full page reload)
function updateSearch(newQuery, newPage) {
  const params = new URLSearchParams(window.location.search)
  params.set('query', newQuery)
  params.set('page', String(newPage))
  // pushState keeps the change in browser history so back-button works
  window.history.pushState({}, '', `?${params.toString()}`)
}
```

| Variable / Keyword | Why it's used |
|---|---|
| `URLSearchParams` | Browser-native API for parsing and building `?key=value` query strings without a library. |
| `params.get('page')` | Reads the current value of a specific parameter; returns `null` if absent — hence the `?? 1` default. |
| `params.set(...)` | Mutates the params object in memory before converting back to a string. |
| `window.history.pushState(...)` | Updates the URL **without** triggering a full page reload, adding the new state to the browser history stack so the back button works. |
| `params.toString()` | Serialises the params object back to a valid query string (`query=foo&page=2`). |

```js local
// Next.js App Router — the idiomatic version using useSearchParams
'use client'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'

function SearchControls() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  function setPage(newPage) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(newPage))
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div>
      <p>Current page: {searchParams.get('page') ?? 1}</p>
      <button onClick={() => setPage(2)}>Go to Page 2</button>
    </div>
  )
}
```

| Variable / Keyword | Why it's used |
|---|---|
| `useSearchParams()` | Next.js hook that gives reactive access to the current URL search params — re-renders the component when they change. |
| `usePathname()` | Gives the current path without the query string, so you can rebuild the full URL correctly. |
| `router.push(...)` | Navigates to the new URL (with updated params), adding it to the history stack. |
| `searchParams.toString()` | Copies all existing params so you only change the one you care about, not accidentally wiping others. |

---

### Atomic State Management — Jotai

Redux and Zustand are **top-down**: one big store, components subscribe to slices. **Atoms** flip this: you define tiny, independent pieces of state and compose them bottom-up. Components subscribe to only the exact atoms they need — zero unnecessary re-renders.

```js local
// Jotai Example
import { atom, useAtom } from 'jotai'

// Define atoms (the smallest units of state)
const searchQueryAtom = atom('')          // a simple string atom
const currentPageAtom = atom(1)           // a simple number atom

// A derived atom — computed from other atoms, like a memoized selector
const searchParamsAtom = atom((get) => ({
  query: get(searchQueryAtom),
  page:  get(currentPageAtom),
}))

// Using atoms in a component
function SearchBox() {
  const [query, setQuery] = useAtom(searchQueryAtom)
  return (
    <input
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search..."
    />
  )
}

function PageIndicator() {
  // This component ONLY re-renders when currentPageAtom changes,
  // never when searchQueryAtom changes.
  const [page] = useAtom(currentPageAtom)
  return <span>Page {page}</span>
}
```

| Variable / Keyword | Why it's used |
|---|---|
| `atom('')` | Creates a primitive atom with an initial value — the smallest independent unit of state in Jotai. |
| `atom((get) => ...)` | Creates a **derived / read-only atom** that recalculates whenever its dependencies (`get(...)` calls) change — replaces Redux selectors. |
| `useAtom(searchQueryAtom)` | Returns `[value, setter]` exactly like `useState`, but the value is shared globally with any other component using the same atom. |
| `get(searchQueryAtom)` | Inside a derived atom, `get` reads another atom's current value and registers it as a dependency. |

**→ Challenge: Build Jotai in 30 Lines**

---

### State Machines & Statecharts — XState

As UIs grow complex (modals, multi-step forms, fetch states), boolean flags multiply: `isLoading`, `isError`, `isSuccess`, `isRetrying`. The problem is that combinations of these flags can represent **impossible states** — e.g., `isLoading: true` AND `isError: true` simultaneously. State machines eliminate this by making only legal states expressible.

```js local
// XState v5 Example
import { createMachine, assign } from 'xstate'
import { useMachine } from '@xstate/react'

const fetchMachine = createMachine({
  // The machine can ONLY ever be in one of these states at a time
  initial: 'idle',
  context: { data: null, error: null },

  states: {
    idle: {
      on: { FETCH: 'loading' }          // only transition allowed from idle
    },
    loading: {
      invoke: {
        src: 'fetchData',               // calls the service defined below
        onDone: {
          target: 'success',
          actions: assign({ data: ({ event }) => event.output })
        },
        onError: {
          target: 'failure',
          actions: assign({ error: ({ event }) => event.error.message })
        },
      }
    },
    success: {
      on: { RETRY: 'loading' }
    },
    failure: {
      on: { RETRY: 'loading' }
    },
  }
})

function DataLoader() {
  const [state, send] = useMachine(fetchMachine, {
    actors: {
      fetchData: () => fetch('/api/data').then(r => r.json())
    }
  })

  if (state.matches('idle'))    return <button onClick={() => send({ type: 'FETCH' })}>Load</button>
  if (state.matches('loading')) return <p>Loading...</p>
  if (state.matches('failure')) return <p>Error: {state.context.error}</p>
  if (state.matches('success')) return <pre>{JSON.stringify(state.context.data)}</pre>
}
```

| Variable / Keyword | Why it's used |
|---|---|
| `initial: 'idle'` | Declares where the machine starts — it cannot be in multiple states at once. |
| `states: { idle, loading, success, failure }` | Enumerates every legal state explicitly — any combination not listed is impossible by definition. |
| `on: { FETCH: 'loading' }` | Defines the only transition allowed from `idle` — you cannot accidentally jump to `success` from `idle`. |
| `invoke.src: 'fetchData'` | Declares a side-effect (an async service) to run while in the `loading` state; XState handles calling it. |
| `assign(...)` | The XState way to update `context` (extended state like `data` or `error`) — always returns a new context value. |
| `state.matches('loading')` | Checks the current state by name — far safer than checking boolean flags that can contradict each other. |

**→ Challenge: How Many Worlds?**

---

### Complex Form State — React Hook Form

Standard controlled forms (`useState` per field) cause the entire form to re-render on every keystroke. React Hook Form uses **uncontrolled components** — inputs are not controlled by React state at all; their values live in the DOM. The library reads them only when needed (on submit or on explicit validation), keeping renders near zero.

```js local
// React Hook Form Example
import { useForm } from 'react-hook-form'

function RegistrationForm() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: { email: '', password: '', age: '' }
  })

  const onSubmit = async (data) => {
    await fetch('/api/register', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input
        {...register('email', {
          required: 'Email is required',
          pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' }
        })}
        placeholder="Email"
      />
      {errors.email && <p>{errors.email.message}</p>}

      <input
        type="password"
        {...register('password', {
          required: 'Password is required',
          minLength: { value: 8, message: 'Min 8 characters' }
        })}
        placeholder="Password"
      />
      {errors.password && <p>{errors.password.message}</p>}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Register'}
      </button>
    </form>
  )
}
```

| Variable / Keyword | Why it's used |
|---|---|
| `register('email', { ... })` | Connects an input to React Hook Form without making it a controlled component — spreads `ref`, `name`, `onChange`, `onBlur` onto the input element. |
| `handleSubmit(onSubmit)` | Wraps your submit handler — it validates all fields first, and only calls `onSubmit` if everything passes. |
| `formState: { errors, isSubmitting }` | Reactive object exposing validation errors and submission status without triggering global re-renders. |
| `required` / `pattern` / `minLength` | Built-in validation rules — React Hook Form checks these without needing a separate schema library. |
| `errors.email.message` | The human-readable error string defined in the validation rule — displayed only when that field fails. |
| `defaultValues` | Seeds the form's initial values — also used for `reset()` to return the form to its original state. |

---

### Reactive Programming — RxJS Observables

RxJS models state as a **stream of values over time** (an Observable). Instead of "give me the current value," you subscribe to "all future values as they arrive." This model is native to Angular and powerful wherever you have complex async sequences — typeahead search, polling, WebSocket streams.

```js local
// RxJS Example — typeahead search with debounce
import { BehaviorSubject, fromEvent } from 'rxjs'
import { debounceTime, distinctUntilChanged, switchMap, map } from 'rxjs/operators'
import { fromFetch } from 'rxjs/fetch'

// A BehaviorSubject is an Observable that always holds the latest value
const searchTerm$ = new BehaviorSubject('')

const results$ = searchTerm$.pipe(
  debounceTime(300),           // wait 300ms after the user stops typing
  distinctUntilChanged(),      // skip if the value didn't actually change
  switchMap((term) =>          // cancel the previous request if a new one arrives
    fromFetch(`/api/search?q=${term}`).pipe(
      switchMap((res) => res.json())
    )
  )
)

// Subscribing to the stream
const subscription = results$.subscribe({
  next: (data) => console.log('Results:', data),
  error: (err) => console.error('Error:', err),
})

// Emitting new values
searchTerm$.next('react')     // triggers the pipeline
searchTerm$.next('reactiv')   // previous request cancelled by switchMap

// Always clean up to avoid memory leaks
subscription.unsubscribe()
```

| Variable / Keyword | Why it's used |
|---|---|
| `BehaviorSubject('')` | An Observable that immediately emits its last value to any new subscriber — unlike a plain Subject, new subscribers aren't left waiting. |
| `pipe(...)` | Chains operators together to transform the stream — each operator returns a new Observable. |
| `debounceTime(300)` | Waits 300ms of silence before emitting — prevents sending a request for every single keystroke. |
| `distinctUntilChanged()` | Drops emissions where the value is identical to the last — no wasted requests for the same term. |
| `switchMap(...)` | On each new emission, **cancels** the in-flight inner Observable and starts a new one — prevents stale responses from overwriting newer ones. |
| `fromFetch(...)` | Creates an Observable from the Fetch API — automatically cancels the underlying HTTP request when `switchMap` replaces it. |
| `subscription.unsubscribe()` | Stops listening and tears down the stream — critical to call in cleanup (`useEffect` return / `ngOnDestroy`) to prevent memory leaks. |

**→ Challenge: Build a Little RxJS**

---

## Knowledge Check

1. What is the primary difference between Client State and Server State?
2. Why is "prop-drilling" considered an anti-pattern as applications scale?
3. How does React Query improve network performance compared to traditional fetching inside `useEffect`?
4. Why does React Context struggle at scale even though it's built into React?
5. What problem does Pinia solve that Vuex made harder?

### Think About It

Imagine you are building a complex Dashboard application.
For each item below, decide: Local State, Zustand/Redux (or Pinia), or React Query?

1. The currently typed text in a search input.
2. The user's authentication token and UI theme preference (Light/Dark mode).
3. The list of analytical data fetched from the `/api/analytics` endpoint.
4. Whether a settings modal is currently open.
5. The shopping cart contents in an e-commerce dashboard, shared between the header icon and the checkout page.
6. The paginated list of orders fetched from `/api/orders`, which needs to refresh every 30 seconds.