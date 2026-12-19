# Python mastery enhancement — specification and TODO

## Scope and invariants
Python only. Preserve existing lesson content, challenge IDs, progress keys, track IDs, unlock conditions and licenses unless a documented migration is required. Do not modify unrelated tracks. No additional author-credit boilerplate. Use additive changes and small reviewable commits. Main is not modified by this branch.

## Baseline findings
- Foundations: chapters 1–4C; Core includes chapters 5–12; Web starts with a chapter 12 recap and chapter 13, although roadmap descriptions currently label Core 5–11 and Web 12–24.
- Data Science chapters 25–28 are intentionally an independent branch after Foundations; do not force backend completion or renumber IDs.
- The challenge health denylist includes Python exercises whose official solutions reportedly fail their own tests. Do not re-enable them without reproducing and correcting failures.
- Existing test coverage includes lesson challenge references for Foundations and Data Science; extend audit to Core, Web and other relevant Python lessons.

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
- [ ] Capture baseline test results and inventory every Python challenge and lesson link.
- [ ] Correct roadmap chapter descriptions and verified prerequisite defects without changing unlock behavior unnecessarily.
- [ ] Add link/ID/track regression checks; repair missing or ambiguous references.
- [ ] Repair disabled challenges in small batches with positive and negative grader tests.
- [ ] Add algorithmic problem-solving lessons and challenges.
- [ ] Add advanced core lessons and challenges after checking existing coverage.
- [ ] Add analytics lessons, projects and browser/local compatibility notes.
- [ ] Add mastery assessments and verify progress compatibility.
- [ ] Run full regression and browser smoke tests; document results and remaining limitations.
- [ ] Open review PR; merge only after maintainer approval.

## Next implementation slice
Start with the verified chapter 12 ownership mismatch and a Python challenge inventory. Preserve existing data-science unlock behavior. Do not remove the challenge denylist wholesale. Subsequent changes depend on the baseline and real grader results.
