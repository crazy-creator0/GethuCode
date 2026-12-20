# Python mastery enhancement — specification and TODO

## Baseline findings
- Foundations covers 1–4C. Core covers 5–12. Web starts with a Chapter 12 recap and covers 13–24.
- Data Science chapters 25–28 are intentionally an independent branch after Foundations; do not force backend completion or renumber IDs.
- The reference inventory at the start of Phase 2 contained 116 IDs, including 100 coding tasks and 16 knowledge checks. All 29 formerly disabled challenges have browser regression coverage.
- Phase 4 adds five assessment IDs for 121 total exercises (105 coding tasks and 16 knowledge checks). The reader links 50 Foundations, 28 Core, 17 Data Science, 10 Web and 4 Polyglot exercises. The visual summary is a reference. The remaining 12 are shared Python exercises in SQL, Testing, DevOps and Security. Polyglot shares four IDs with the survey.
- Core and Web had 53 references without a corresponding exercise file. Those tasks now have local practice instructions and expected outcomes. They award no progress. Fullstack Bridge is a separate graded JavaScript exercise in Web.

## Requirements and acceptance criteria
| ID | Requirement | Acceptance |
|---|---|---|
| PY-01 | Correct learning sequence | Roadmap descriptions match actual content; prerequisites precede dependent lessons; independent data branch retained. |
| PY-02 | Challenge wiring | Inventory all Python JSON IDs, titles, track mappings and lesson references; every actionable reference resolves to exactly one playable challenge or documented local-only activity. |
| PY-03 | Preserve progress | Existing IDs and stored progress remain valid; no unrelated track changes. |
| PY-04 | Repair disabled exercises | Official solution passes real grader, starter or incorrect solution fails appropriate tests, dependencies supported or explicit local-only instructions. |
| PY-05 | Strengthen algorithms | Complexity, hash maps, two pointers, sliding window, prefix sums, heaps, trees and graphs; runnable examples and independent exercises. |
| PY-06 | Strengthen core | References, copy semantics, iterators, design, profiling, concurrency and packaging; avoid duplication of existing web/tooling material. |
| PY-07 | Strengthen analytics | Cleaning, joins, window operations, visualization, Excel, ETL, realistic datasets and reproducible reports; distinguish browser-supported and local tools. |
| PY-08 | Mastery | Independent projects, debugging, edge cases, transparent rubric and no mandatory exact implementation unless the concept requires it. |
| PY-09 | Regression gates | Run npm ci, npm run lint, npm test, npm run build; real browser/Pyodide smoke tests; compare old/new challenge inventories and inspect diff for unrelated changes. No claims of passing unexecuted tests. |

## TODO and implementation sequence
- [x] Define scope and acceptance criteria.
- [x] Inspect roadmap, lesson headings and challenge health list.
- [x] Capture baseline test results and inventory every Python challenge and lesson link. The baseline at 62f7275 passed 172 tests.
- [x] Correct roadmap chapter descriptions.
- [x] Audit Python track prerequisites and lesson order. Foundations opens Core and Data Science independently. Core opens Web, SQL and Testing. Web opens Polyglot, Testing opens DevOps, and the shared Security labs require the survey, SQL and DevOps on the Python route. Existing frontend routes remain available. The original 104 linked exercises follow the Markdown sequence. The visual summary is a standalone reference.
- [x] Add link/ID/track regression checks and repair missing or ambiguous references.
- [x] Repair the 29 disabled Python challenges with positive and negative grader tests.
- [x] Add ten algorithmic problem-solving lessons and challenges.
- [x] Verify all ten new Chapter 4C algorithm exercises in Chrome with Pyodide. The 58 cases cover the official answers, with separate checks for ten starters and 22 incorrect submissions. Duplicate Order Detector also accepts a sorting solution that leaves the input unchanged. These functional tests do not measure asymptotic complexity.
- [x] Add reference semantics and profiling lessons.
- [x] Complete advanced core practice audit. Browser CI checks every active Core coding exercise for an accepted solution, rejected starter and rejected incorrect submission (19 exercises at this audit). Labs 5.2 and 6.1B–6.5 cover iteration, composition, copies and measurement. The browser executes examples from these lessons and verifies the 1,000 calls in Lab 15.4. Concurrency stays in Chapter 13, packaging in 15.3 and environment tooling in Chapter 20. The copy exercise is self-checked and awards no credit.
- [x] Add rolling calculations, local Excel reporting and analytics capstone.
- [x] Add mastery assessments and verify progress compatibility.
- [x] Run regression and browser smoke tests and document beta limitations.
- [x] Open draft PR #1. Merge remains a maintainer decision.

## Python mastery rubric

Each of the five Python tracks has a separate score. The visual summary has no score. Shared SQL, Testing, DevOps and Security labs remain separate practice. Polyglot uses the same IDs in its reader and the survey.

| Track | Practice weights (85 points) | Independent assessment (15 points) |
| --- | --- | --- |
| Foundations | Basics 15, collections 15, algorithms 20, debugging 10, projects 15, knowledge 10 | Restock Planner |
| Core | Design 20, errors and files 20, databases 15, testing and APIs 20, knowledge 10 | Repair the Ticket Ledger |
| Data Science | Arrays 20, shapes 20, cleaning 20, grouping and joins 25 | Delivery Quality Report |
| Web & APIs | Async 25, security 15, deployment 15, integration 15, knowledge 15 | Gallery Page API |
| Polyglot | Control flow 25, transformations 30, concurrency 30 | Service Response Adapter |

Each skill earns its weight times its fraction of passed exercises. Sum before rounding down. A badge requires 85 points overall, at least half of each practice skill, and every test in the independent assessment. A missing assessment blocks the badge even at 85 points. Skips, lesson views and failed attempts earn no credit. Passing again cannot add extra points.

Assessment projects are optional for unlocking later lessons. Existing passes, notes and attempt histories stay in the version 4 save. The original exercise IDs are unchanged. Scores are computed from saved passes on demand. Learners who completed the earlier course can open their track's Challenges page to take the new assessment directly.

The assessment UI omits hints and reference solutions. The browser receives the exercises and stores progress locally, so these badges are for self-study and do not certify identity or independent authorship.

## Verification status
The beta inventory contains 105 coding exercises and 16 knowledge checks. Browser CI checks every official solution and starter. Selected exercises also have incorrect submissions. Regression tests check that each quiz has one passing choice. The first full audit exposed a starter that earned credit on Token Validator. The updated fixtures include both accepted and rejected tokens.

Production smoke tests mount the build at /GethuCode/ in Chromium at 1366, 390 and 320 CSS pixels. They cover language selection, backup restoration, practice history, revision links, the scorecard and the lesson reader. The 390-pixel test also grades a Python submission and reloads saved progress. These checks do not cover native mobile browsers, Docker deployment or a live Pages deployment.

Practice history uses two rolling seven-day windows. Repeated submissions count individually. Only retained, timestamped attempts contribute. Importing a validated backup replaces local progress after confirmation. Export a copy before changing browsers or clearing site data.

Only dist is published by Pages. Source maps and test files are excluded from the build. Exercise inputs, expected values and reference code are client-side data and can be inspected.

The restoration set contains 29 Python exercises. The Python browser grading workflow runs the official solutions, starter code and incorrect submissions in Chromium with Pyodide. The track tests check that all 29 IDs load through registered tracks. Check both workflows on the current PR commit before merging.

The browser needs network access for Pyodide and additional packages. The deployment project inspects Dockerfile and workflow text without running a deployment. The browser workflow also compares the links rendered by the lesson parser with the active track exercises. The inventory tests compare every Python JSON ID with the lesson tracks and shared practice tracks.
