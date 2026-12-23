# Learning Python across different situations

A learner should be able to explain a rule, pick a suitable approach and adapt it a month later without the original story. A familiar example helps introduce a rule. A new setting tests whether the learner can use it independently.

## What this branch offers

- All 64 numbered Foundations labs have a second-context question with a private scratch area and a reasoned answer. Chapter 10 includes two SQL checks. These are self-checks and give no XP or pass credit.
- Lab 1.4C compares number updates, syntax mistakes and shared lists. Lab 10.1 walks through five runnable SQLite queries, a new reporting question, two query forms and a second database.
- After a learner rates an answer, the browser stores only the lab ID, level and due time. A due queue appears in Python lessons. Successful reviews wait 1, 3, 7, 14, 30 and then 60 days between attempts. A miss restarts with a one-day wait. Early repeats cannot advance the level. Clearing site data removes the schedule.

## Lesson design for the next passes

1. Start with a concrete decision. Show the input and the desired outcome. Let the learner try with pencil and paper first.
2. Strip away names and tell the rule in one sentence. Trace the state before and after each line. Explain what each new token changes.
3. Compare two useful solutions. Give the conditions under which they agree, then break one assumption. Include one tempting wrong answer.
4. Ask for a prediction before running. Change one input. Debug a plausible mistake, then write a solution from a blank editor.
5. Change the context and remove the keyword cue. Ask what evidence would disprove the answer. Accept any implementation that meets the contract.
6. Revisit from a mixed queue. On the longer reviews, require a fresh task and a short explanation. Track independent test passes separately from self-assessed recall.

## Example progression

| Rule | First task | Change of context | Test that distinguishes approaches |
|---|---|---|---|
| Update an integer | Count steps | Double a score, then add a fixed bonus | Start at 0 and 4. Starting at 1 hides the difference. |
| Update a list | Edit a shared playlist | Preserve an earlier version of a document | Check the old reference as well as the new one. |
| Filter groups | Revenue per city | Find library branches with repeated loans | Two small transactions can together reach the threshold. |
| Match rows | Customers with orders | Machines with no maintenance record | Include an unmatched machine and a machine with two visits. |
| Count observations | Count survey replies | Measure missing sensor readings | Keep zero, a missing value and a repeated reading. |

## Planned delivery order

| Pass | Scope | Ready when |
|---|---|---|
| 1 | Extend the detailed operator treatment to branching, iteration, function calls and collections | Each topic includes a runnable comparison, a counterexample and an uncued task in another domain. |
| 2 | Give analysts an early SQL route after Python and CSV basics | Learners can inspect tables, project, filter, handle NULL, aggregate, join and debug duplicate totals before encountering ORM or ML topics. |
| 3 | Add query practice for CASE, dates, subqueries, CTEs, windows and ranking | Each task accepts equivalent queries on fresh datasets, including ties, empty inputs, missing matches and duplicates. Only require order when specified. |
| 4 | Carry the same questions into Pandas, spreadsheets, statistics and charts | Learners reconcile results across two tools and identify one misleading chart or metric. |
| 5 | Build a mixed review bank and independent analysis projects | After a month a learner can clean a new dataset, verify a query, make a chart and defend a recommendation without a template. |

## How to evaluate the change

Pick three unseen tasks from different domains. Attempt them without labels or hints after one week and again after a month. Record whether the learner chose the right operation, handled an edge case and explained the result. If a prompt succeeds only with familiar names, rewrite the lesson around the missing rule. A streak or a clicked reveal alone is insufficient evidence.

## Official documentation review and companion book

The runnable environment reports Python 3.12.1. Use the [3.12 tutorial](https://docs.python.org/3.12/tutorial/), [language reference](https://docs.python.org/3.12/reference/), [library](https://docs.python.org/3.12/library/) and [programming FAQ](https://docs.python.org/3.12/faq/programming.html) as separate checklists. The tutorial gives a sequence, the reference settles language semantics, the library gives API contracts and the FAQ supplies misconceptions to test.

This pass reviewed selected sections against the existing course. It does not certify coverage of every API or compare competitors. A missing search term is a reason to inspect a lesson, not proof that no explanation exists.

| Earlier coverage | Diagnostic question | Companion chapters |
|---|---|---|
| Foundations covers variables and assignment. Core covers shallow copies, functions and scope. | Can you predict a shared nested edit, a conditional local assignment and a callback called after the loop? | 1–3 |
| Collections and text include counting and case folding. | Can distinct input types collapse into one key? Can two visually identical labels fail to match? | 4–5 |
| Numbers, iterators and file handling appear in separate labs. | Where is accuracy lost? When does a preview consume a record? Does a view own its bytes? | 6–8 |
| Core introduces classes, properties, annotations and testing. | Who handles an operator? Which object stores descriptor values? What does a type hint enforce? Which name is patched? | 9–12 |
| Error handling and async tasks are covered separately. | Who cleans up a partial acquisition? Can one task wait for another without serializing them? | 13–14 |
| CSV, SQLite and Pandas include grouping and joins. | What is the denominator? Does the join preserve the unit being counted? | 15–16 |
| Core discusses optimization and tests. | Does a warm cache return stale data? Which incorrect solution passes a plausible test? | 17–18 |

Use [Explain the Result](languages/python/lesson/lessons/reasoning.md) alongside the main track. There are 18 experiments, 18 checked exercises and 18 additional spaced review questions. In the browser, first run the experiment. Then edit only the unfinished function, run the checks and explain the counterexample. The folded solution runs independently with the same cases. Review ratings and lab completion remain self-reported.

### Next review

Give learners a delayed, unseen case combining at least two ideas. For example, import a CSV with Unicode variants and blank counts, keep the original labels and reconcile totals before and after a many-to-one join. Require a written explanation of any discarded records. Further audits should cover date and time zones, packaging and dependency isolation, profiling on CPython, concurrency across threads and processes, and migration notes for later Python versions.
