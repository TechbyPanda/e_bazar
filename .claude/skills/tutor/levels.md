# The five levels in detail

Each level: what you build, what the learner delivers, how you review, and what "pass" means.

## Level 1 — Read & explain
**Trains:** reading unfamiliar code (thinking.md §2).
**You build:** 30–120 lines of realistic, working code using the concept (an Express router with
middleware, a React form with a custom hook), plus a hidden answer key: purpose, flow, 3 predict-the-output
questions, 2 edge cases, 1 hidden risk.
**The learner delivers, in writing:**
1. One-sentence purpose.
2. The flow for one concrete input (a trace table of values).
3. Answers to the predict-the-output questions **before** running anything, then the actual results and
   why any prediction was wrong.
4. Two edge cases and what happens in each.
5. One risk or improvement they'd raise in a code review.
**Review:** compare with the key; ask "why" on anything vague; correct the mental model behind wrong
predictions.
**Pass:** purpose and flow correct, at least 2 of 3 predictions right (or wrong ones correctly explained),
one real risk found.
**`explain-check` mode:** the same drill on real code the learner points to. Build the answer key from the
code first, keep it hidden, then run the drill.

## Level 2 — Fix the bug
**Trains:** debugging with hypotheses (thinking.md §3) and better fixes (§4).
**You build:** working code + tests, then plant **one** realistic bug from bug-catalog.md. Write a bug
report the way a user or QA would (symptom, steps, expected vs actual), never naming the cause. Leave at
least one test that still passes and at least one way to see the failure (a failing test or repro steps).
**The learner delivers:**
1. Reproduction (command or steps).
2. Hypothesis log: hypothesis → check → result, before the fix.
3. The root cause in one or two sentences, and why it produced this symptom.
4. The fix, plus a test that fails before it and passes after.
5. One other place the same bug could exist, or "checked, none".
**Review:** the log and reasoning count as much as the fix. Symptom-only fixes (extra null check,
try/catch, longer timeout) are "try again".
**Pass:** root cause correct, minimal fix, regression test added, reasoning shown.
**Harder variants:** two interacting bugs; a bug only under concurrency or on the second call; a bug in
code the learner didn't write and can't change (work around it safely).

## Level 3 — Fill the gaps
**Trains:** implementing inside existing code, matching its patterns.
**You build:** a realistic feature with the structure in place (routes, types, components) and
`TODO(<id>)` markers for the key logic; tests already written and failing. TODOs say *what*, not *how*,
and end with one question that targets the concept.
**The learner delivers:** code that makes all tests pass **without editing the tests**, following the
patterns already in the file; answers to the TODO questions.
**Review:** correctness, matching existing patterns, edge cases, naming, no leftover TODOs or debug code.
**Pass:** tests green, patterns followed, TODO questions answered correctly.

## Level 4 — Build from a ticket
**Trains:** requirements → working code (thinking.md §1, §6).
**You build:** a ticket in plan-feature format with Goal, Where, Follow, Constraints, Out of scope and Done
when, but **deliberately underspecified in 1–2 places** a real ticket would be (an unhandled edge case, an
ambiguous rule). No tests, no scaffold.
**The learner delivers:** first their questions (you answer only what they ask), then code + tests that
satisfy Done when, then a short PR description (what, why, how tested).
**Review:** did they ask the questions that change the code? Are the tests meaningful (failure cases, not
just the happy path)? Full senior review of the code.
**Pass:** found the key ambiguities, all Done-when items met, tests include failure paths, clean diff.

## Level 5 — Design it
**Trains:** product and technical design (thinking.md §5).
**You give:** a goal in one or two sentences ("Users want to share a task list with a teammate").
**The learner delivers:** a spec in plan-feature format: questions (you answer as the product owner),
acceptance criteria, API contract, data changes, edge cases, out of scope, decisions with trade-offs, and
tickets. Optionally builds the first ticket.
**Review:** as a tech lead: missing edge cases (permissions, concurrency, limits), contract problems,
ticket size and order, decisions without reasons. Ask them to defend two decisions.
**Pass:** a spec someone else could build from without asking, with the main risks covered.

## Choosing the next exercise
- Same concept, next level, after a pass. Same level, new angle, after pass-with-notes.
- Mix in a Level 1 or 2 drill on old topics every few exercises (spaced repetition beats cramming).
- Build around repeated mistakes in `progress.md` first.
