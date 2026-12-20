# Python mastery enhancement — specification and TODO

## Baseline findings
- Foundations covers 1–4C. Core covers 5–12. Web starts with a Chapter 12 recap and covers 13–24.
- Data Science chapters 25–28 are intentionally an independent branch after Foundations; do not force backend completion or renumber IDs.
- The reference inventory at the start of Phase 2 contained 116 IDs, including 100 coding tasks and 16 knowledge checks. All 29 formerly disabled challenges have browser regression coverage.
- The reader now links 49 Foundations, 27 Core, 16 Data Science, 9 Web and 3 Polyglot exercises. The visual summary is a reference. The remaining 12 are shared Python exercises in SQL, Testing, DevOps and Security. Polyglot shares three IDs with the survey.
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
- [x] Audit Python track prerequisites and lesson order. Foundations opens Core and Data Science independently. Core opens Web, SQL and Testing. Web opens Polyglot, Testing opens DevOps, and the shared Security labs require the survey, SQL and DevOps on the Python route. Existing frontend routes remain available. The 104 linked exercises follow the Markdown sequence. The visual summary is a standalone reference.
- [x] Add link/ID/track regression checks and repair missing or ambiguous references.
- [x] Repair the 29 disabled Python challenges with positive and negative grader tests.
- [x] Add ten algorithmic problem-solving lessons and challenges.
- [x] Verify all ten new Chapter 4C algorithm exercises in Chrome with Pyodide. The 58 cases cover the official answers, with separate checks for ten starters and 22 incorrect submissions. Duplicate Order Detector also accepts a sorting solution that leaves the input unchanged. These functional tests do not measure asymptotic complexity.
- [x] Add reference semantics and profiling lessons.
- [x] Complete advanced core practice audit. Browser CI checks every active Core coding exercise for an accepted solution, rejected starter and rejected incorrect submission (19 exercises at this audit). Labs 5.2 and 6.1B–6.5 cover iteration, composition, copies and measurement. The browser executes examples from these lessons and verifies the 1,000 calls in Lab 15.4. Concurrency stays in Chapter 13, packaging in 15.3 and environment tooling in Chapter 20. The copy exercise is self-checked and awards no credit.
- [x] Add rolling calculations, local Excel reporting and analytics capstone.
- [ ] Add mastery assessments and verify progress compatibility.
- [ ] Run full regression and browser smoke tests; document results and remaining limitations.
- [ ] Open review PR; merge only after maintainer approval.

## Verification status
The restoration set contains 29 Python exercises. The Python browser grading workflow runs the official solutions, starter code and incorrect submissions in Chromium with Pyodide. The track tests check that all 29 IDs load through registered tracks. Check both workflows on the current PR commit before merging.

The browser needs network access for Pyodide and additional packages. The deployment project inspects Dockerfile and workflow text without running a deployment. The browser workflow also compares the links rendered by the lesson parser with the active track exercises. The inventory tests compare every Python JSON ID with the lesson tracks and shared practice tracks.
