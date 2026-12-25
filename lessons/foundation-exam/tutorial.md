# Senior-Level Capstone & Exam

> **The ultimate test of your frontend mastery.** Reading tutorials is one thing; building production-grade software under pressure is another. To claim the title of a **Senior Frontend Developer**, you must pass two distinct phases: The Practical Capstone and The Foundation Coding Exam.

---

## Phase 1: The Practical Capstone Project

To prove you are senior-level, you must build a complete application from scratch without step-by-step hand-holding. You can build an e-commerce storefront, a SaaS dashboard, or a complex CMS-driven blog.

Your project **MUST** meet the following 6 requirements:

1. **Meta-Framework Architecture:** Build the app using a Meta-Framework (like Next.js or Nuxt). Demonstrate an understanding of Server-Side Rendering (SSR) and Static Site Generation (SSG).
2. **Complex State & Data Fetching:** Implement a global state manager (Zustand, Redux, or Pinia) for client-side state, and handle asynchronous server state (caching, loading states, error handling) gracefully.
3. **Prove Code Reliability (Testing):** Include a solid test suite. Write unit tests for utility functions and integration tests (using React Testing Library or Vitest) for critical UI flows.
4. **Optimize for Performance:** Your application must score **90+ on Google Lighthouse** for Performance and Accessibility. Demonstrate lazy-loading, image optimization, and bundle minimization.
5. **Implement Automated CI/CD:** Set up a GitHub Action (or similar CI/CD pipeline) that automatically runs your tests, builds the project, and deploys it to a platform like Vercel, Netlify, or AWS on every push to `main`.
6. **Independence & Problem Solving:** You must architect the component hierarchy, figure out edge cases, and build the feature entirely on your own from a design file or feature spec.

*Do not proceed to Phase 2 until your Capstone Project is live in production.*

---

## Phase 2: The Foundation Coding Exam

This exam consists of **5 rigorous coding challenges** designed to test your actual implementation skills across the core aspects of frontend engineering. You must write clean, defensive, and correct code that passes all test cases.

### Exam Rules

| Rule | Detail |
|------|--------|
| Challenges | 5 comprehensive coding challenges |
| Difficulty | Hard / Gotcha level |
| Hints | There are hints, but solve each task without them first |
| Pass threshold | **60% (at least 3/5 challenges fully passed)** |
| Retry | Any time. After a failed exam, practise for a few days first |

---

### What It Tests

1. **HTML, CSS & Security (User Profile Card Builder)**
   - Semantic HTML layout, CSS structures, defensive code, and XSS sanitization.
2. **Advanced JS/Arrays/Logic (Task Manager Core Logic)**
   - Sorting, multi-criteria filtering, search, pagination, and data transformation.
3. **TypeScript Generics & Safety (Type-safe Generic Function)**
   - Reusable utilities, unknown type narrowing, type constraints, and strict type safety.
4. **Asynchronous JS & Event Loop (Concurrent Task Runner)**
   - Promise orchestration, parallel task execution with concurrency limit, queue processing, and error propagation.
5. **State Management & Patterns (Reactive State Store)**
   - Publish-Subscribe pattern, shallow object merges, subscription handling, and listener cleanup.

**→ Challenge: User Profile Card Builder**

**→ Challenge: Task Manager Core Logic**

**→ Challenge: Type-safe generic function**

**→ Challenge: Concurrent Task Runner**

**→ Challenge: Reactive State Store**

---

## How to Prepare

1. **Review every lesson** — each chapter contains the exact gotchas and design patterns that appear in the coding challenges.
2. **Complete the Capstone first** — building the capstone will naturally expose you to the logic and async edge cases tested in the exam.

### If You Pass Both Phases

🎉 Congratulations. You have proven mastery of frontend development and can confidently claim to be a **Senior Frontend Developer**. The backend world now opens to you — Node.js, SQL, DevOps, and Security.

### If You Fail (Score < 60%)

- Nothing is locked, but do not try again on the same day. First:
  - Re-read lessons for tracks you struggled with.
  - Practice coding exercises and async queues from the curriculum.
- Then solve the exam again, from an empty editor.

> **Remember:** This exam exists because the goal is not "finish the course" — it's "become a frontend developer who can replace a senior." That standard requires proving you understand, not just completing.
