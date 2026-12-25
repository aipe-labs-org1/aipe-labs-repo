# Scaling your App · review of Days 1–14 (issue #92)

Reviewed revision: `0e6e7fd` (merge of PR #91; `curriculum/cohort-1` is byte-identical to PR head `340d7fa`). Corrections are in this PR. Status stays `draft` for every lesson: human approval precedes `ready`.

## Reproduce

```
node curriculum/cohort-1/check.mjs                                       # supplied structural check
node curriculum/cohort-1/review/scaling-your-app/deep-check.mjs          # added: consistency, dependencies, alternatives, calculator
node curriculum/cohort-1/review/scaling-your-app/pilot-run.mjs           # added: Day 1/4/7/8/11 procedures on a disposable pilot
```

Also run against the LMS (not committed): copy `content/scaling-your-app` into `aipe-landing-lms/content/`, then `npm run content:check` and `npm test`. Result: 81 lessons checked, all good (67 existing + 14); 100 tests pass; course `order: 6` does not collide.

## What the evidence is and is not

`pilot-run.mjs` drives a throwaway "save a reminder" app (`pilot/app.mjs`, synthetic data, local only). It shows each procedure can be followed as written and the worksheet can hold the result. It does **not** time a learner, reach a real alert provider, deploy anything or review a student's app. Anything that needs those is marked **blocked** below, never passed. No production writes, no live user data, no recorded media.

## Issue #92 acceptance

| Criterion | Result | Evidence |
|---|---|---|
| Review `content/scaling-your-app` and scripts against Full Stack Days 15–42 | **Done.** All 14 `sourceDays` land on a topically matching lesson (table below). Narration script copies each step verbatim; now enforced. | `deep-check.mjs` (step text identical in checklist, numbered step, prompt and `scripts/scaling-your-app.md`) |
| Generic alternatives for static, authenticated and AI apps | **Gap found, fixed.** Static and signed-in were covered; AI-feature apps (the README's "AI tool" transfer test) had no lesson-level alternative. Added one sentence on Days 1, 2, 4, 5, 7, 10, 12, 13 and a signed-in note on Day 4 and a static note on Day 10. | `deep-check.mjs` "alternative" checks |
| Day 4 negative control | **Verified on the pilot.** Test passes; changing only the expected value makes it fail; restoring passes. | `evidence/pilot-run.json` → `day04_negative_control` |
| Day 7 clinic | **Partly verified.** Slowest step found from `Server-Timing` (`confirm`, 62 ms of a 76 ms journey, as designed). Peer clinic and a real browser waterfall are **blocked** (need people). | `day07_clinic` |
| Day 8 recovery | **Verified on the pilot**, and it demonstrates the lesson's claim: after a bad data change, rolling back code leaves the data wrong; restoring the backup fixes it, sample record checked. | `day08_recovery` |
| Day 11 alert | **Partly verified.** A test event reached a local sink in 4 ms; pilot median 66.9 ms vs a 500 ms example target. Delivery through a real uptime or error provider to a person is **blocked** (needs a provider account and a recipient). | `day11_alert` (carries its own limit note) |
| Calculator example produces 7 and 19 | **Verified.** `5 + max(0,120−100)×0.1 = 7`; double usage `5 + max(0,240−100)×0.1 = 19`. Formulas now wrapped in `ROUND(…,2)` so floating point cannot show 19.000000000000004; usage under the allowance costs only the fixed fee. | `deep-check.mjs` calculator check |
| Each day fits 20 minutes | **Not verified.** Only an estimate is possible without a timed learner run (grid, "Est."). Days 2, 5 and 6 are estimated at 21 and Days 4, 8, 11, 12 and 14 at 22–25. No content was cut on an estimate. **Needs a timed run by two reviewers before LMS #16.** | grid below |
| 14-row grid with pass / revise / blocked | Below. | |

The supplied `check.mjs` passed before and after. It could not have caught the defects below: the same `deep-check.mjs` run on the original pack fails 19 checks (`evidence/deep-check-before.txt`) and passes after.

## Per-day grid

Status: **pass** = verified, only wording or answer order touched · **revise** = defect found and corrected here, reviewer to confirm · **blocked** = a required manual check cannot be completed without people or accounts (automated part passes). "Est." is a reviewer estimate in minutes (reading ≈ 2, plus per-step allowance), not a measurement.

| Day | Lesson | Source (Notion day → LMS lesson) | Status | Defects corrected | Open / blocked | Est. |
|---|---|---|---|---|---|---|
| 1 | Measure one journey | 15 → Measure Before Optimising | revise | Median was a hand-typed cell, README says "preserve formulas": added `MEDIAN` formula (blank until 3 runs). AI-feature alternative. | — | 14 |
| 2 | Follow the data | 40 → Privacy Compliance and Data Lifecycle | revise | AI-feature alternative: the model provider is a data destination. | Over by a minute once the AI sentence is added | 21 |
| 3 | Set agent boundaries | 26 → AI Coding Agent Safety | pass | "a agent review card" → "an agent …"; quiz answer order. | — | 19 |
| 4 | Prove the core behaviour | 22 → Testing Strategy and Test Pyramid | revise | Alternatives for a model-backed step (stub, assert structure) and a signed-in app (seeded test user). Negative control run. | Estimated over: writing the first test is the long step | 22 |
| 5 | Check access and secrets | 24, 25 → Secrets Configuration and Least Privilege; OWASP Web Security | revise | "a access checklist" → "an access …". AI alternative: anonymous request cannot spend the provider key. | — | 21 |
| 6 | Make quality checks repeatable | 23 → CI CD and Software Supply Chain | pass | "ci review sheet" → "CI review sheet" (lesson, prompt, script). | — | 21 |
| 7 | Find the slowest step | 15, 30 → Measure Before Optimising; Database Indexes Pooling and Query Plans | blocked | AI alternative: time the model call on its own. Quiz answer order. | Peer clinic and a real browser waterfall | 20 |
| 8 | Plan recovery before release | 37, 38, 39 → Safe Deployments and Rollbacks; Zero-Downtime Data Migrations; Resilience Backup and DR | revise | Day 9 depends on a "Day 8 release decision" that Day 8 never recorded: added the step and a `Release decision` worksheet column. Recovery run on the pilot. | Estimated over: a real database restore rehearsal | 23 |
| 9 | Verify the live pilot | 37 → Safe Deployments and Rollbacks | revise | Now reads "Day 8 release decision is go" and asks for the pilot URL to be named. | Live deployment check not run (no live deployment in scope) | 15 |
| 10 | Recover from a failed action | 18, 28 → Idempotency Retries and Delivery Semantics; Incident Debugging and Game Day | revise | Static (form submission) and AI (model timeout) alternatives. Quiz answer order. | — | 19 |
| 11 | Receive an alert and measure speed | 21, 27 → Load Testing and Performance Budget; Logs Metrics Traces and SLOs | blocked | Quiz answer order. Local alert test run. | Real alert delivered to a person by a provider | 25 |
| 12 | Estimate pilot costs | 35 → Capacity Cost and Reliability Planning | revise | The lesson says to record the first limiting quota and a spend threshold, but the worksheet had no field for either (and Day 13 builds on it): added `Limiting quota`, `Spend threshold`. `ROUND` in both formulas. AI alternative: tokens or requests as units. Calculator verified (7 and 19). | Estimated over | 23 |
| 13 | Bound usage before outreach | 33, 35 → Rate Limiting Quotas and Abuse Prevention; Capacity Cost and Reliability Planning | revise | Now starts from "the Day 12 limiting quota". AI alternative: cap requests per user and per day in your own code, since a provider email does not stop spend. | — | 20 |
| 14 | Make the release decision | 42 → Capstone Launch and Engineering Retrospective | blocked | `assessment.md` Delivery needs "reviewed PR" and an independent tester; the worksheet had neither: added `Reviewed PR`, `Independent check`. Quiz answer order. | A second person completing the journey on a live pilot | 25 |

Source rule: Notion day *n* (15–42) → course day ⌈(n−14)/2⌉, `order` 1 if (n−14) is odd else 2.

## Defects found, by kind

- **Broken hand-offs between days** (Days 8→9, 12→13, 14↔`assessment.md`): worksheets lacked the field the next day or the rubric relies on.
- **Missing alternative** for AI-feature apps (all 14 lessons were silent).
- **Worksheet**: median not a formula; calculator floating point.
- **Quiz**: one question per day at `passScore: 1`, with the correct option alternating 1,0,1,0 on all 14 days (guessable). Now five questions per day (the original plus four written from the lesson text) at the LMS default `passScore: 0.8`, answers spread across positions. The original 14 answers were re-checked and were right.
- **Wording**: "a agent", "a access", "ci".

## Decisions

- **File naming: keep `day-NN.mdx`.** Member progress (`step_progress.lesson_slug`) and `cohort-1-path.json` key on `course/slug`, and the slug is the filename. Existing courses use long title-derived slugs, so retitling a lesson changes its id and orphans progress. `day-NN` ids stay stable, the LMS reads the day from front matter, and `check.mjs` and `mapping.json` already rely on them. The path should reference `scaling-your-app/day-NN`.

## Left for reviewers (not changed)

1. **Timing.** Run Days 2, 4, 5, 6, 8, 11, 12 and 14 with a real learner (the 22–25 minute ones first) and cut or split what overruns. Record minutes in the Reviewer record.
2. **Real alert and second-person checks** (Days 7, 11, 14), and the live-pilot checks on Day 9.
3. **Marketing your App** was out of scope for #92 and is untouched. If it has the same one-question quizzes, give it the same five-question treatment.
4. **Review the new quiz questions.** The 56 added questions were written from each lesson's text (the original 14 are unchanged) and need a human read before `ready`, like every other Claude-written quiz.
5. **Currency in the calculator example** is GBP ("Illustrative only"); the cohort is India-only. Harmless, but a reviewer may prefer INR.
