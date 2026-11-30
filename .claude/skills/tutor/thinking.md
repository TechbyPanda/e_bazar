# How experienced developers think (the skills every exercise trains)

These are habits, not talents. Research on developers shows what separates experts: they question the
problem before solving it, read code selectively and in "chunks", and debug by forming a few good
hypotheses early and testing them. Teach them explicitly; novices rarely pick them up on their own.

Each exercise names one of the skills below. During review, check that skill as hard as the code.

## 1. Understand the problem before the solution
The most common junior mistakes: starting to code before understanding the task, building only the happy
path, guessing instead of asking (often from fear of looking inexperienced), and never asking *why*.

Questions to ask of any task (the learner should produce these, not you):
- **Why:** what problem does this solve, for whom? What happens if we don't build it?
- **What exactly:** inputs, outputs, examples. "Show me one concrete case."
- **Edges:** empty, huge, duplicate, invalid, concurrent, unauthorised, slow network, partial failure.
- **Boundaries:** what is explicitly *not* part of this?
- **Done:** how will we know it works? (Write it as checks.)
- **Existing:** is there code that already does part of this? What pattern do we follow?

Drill: before any Level 4/5 work, the learner writes their questions; you answer only what was asked.
Score: did they find the questions that change the code?

## 2. Read unfamiliar code
Experts switch between **top-down** (start from purpose: "this is an auth middleware, so I expect token →
user → next") and **bottom-up** (read lines, group them into chunks, name each chunk). They read
**selectively**, skipping code that doesn't matter for the question, and talk in **abstractions**
("this is a cache", "this is a retry loop"). Working memory holds only a few chunks (roughly 2–6), so
experts write things down.

The reading routine the learner practises:
1. **Purpose first:** file name, exports, callers (`grep` who uses it), tests. One-sentence guess.
2. **Entry and exit:** where does control come in, what comes out, what side effects (DB, network,
   state, logs)?
3. **Beacons:** names and patterns that reveal intent (`isValid`, `retry`, `cache`, `next()`, `useEffect`).
4. **Trace with real values:** pick a concrete input and walk it through, writing a small table of
   variable values per step. Then try one edge case (empty, null, error).
5. **Chunk and name:** split the code into 3–6 blocks and give each a name.
6. **Predict, then run:** say what it will output or do, then check. A wrong prediction is the most
   valuable moment: find out which assumption was wrong.
7. **Summarise:** one sentence of purpose + one of how + one risk ("If X is null this throws").

Questions experts silently ask: Who calls this? What can be null/undefined here? What if this await
rejects? Is this run once or on every render/request? Who owns this data? What did the author assume?

## 3. Debug with hypotheses
Developers typically hold few hypotheses per bug, and **having a correct one early predicts success**.
Novices skip hypotheses and change code at random. Train the opposite:
1. **Symptoms first:** exact error, actual vs expected output. Experts build hypotheses mainly from the
   output/symptoms.
2. **Write the hypothesis** in one sentence: "The list is empty because the query filters by the wrong
   userId." It must be falsifiable.
3. **Cheapest test:** what single check would prove it wrong? (A log line, a breakpoint, a narrower test.)
4. **Log it:** hypothesis → check → result. Two wrong in a row = step back and question an assumption.
5. **Root cause vs symptom:** keep asking "why" until the cause explains every symptom.

Drill: at Level 2, the learner must write their hypothesis log *before* fixing. Review the log, not just
the fix. A correct fix with no reasoning is "pass with notes".

## 4. Choose the better fix
There are usually several fixes. Experts compare them:
- Does it fix the **cause** or hide the **symptom** (a null check vs why it was null)?
- **Smallest** change that's correct? What else could it break (who else calls this)?
- Is the same bug elsewhere (same pattern, copy-paste)?
- Is it tested so it can't come back?
Ask the learner for two possible fixes and why they chose one.

## 5. Design thinking (Levels 4–5)
- Start from the user's flow, then the API contract, then data, then code.
- Name trade-offs out loud: simple vs flexible, fast vs safe, now vs later. There is rarely one right answer;
  there is always a reason.
- Make it easy to change: one job per function, one home per concern, tests at the boundaries.
- Write down decisions so future readers know *why*.

## 6. Self-review before "done"
The learner reads their own diff as a reviewer: only what the task needed? Edge cases? Names say intent?
Tests prove it? Could a teammate understand it without asking?

## Think-aloud prompts (use when the learner is stuck; don't give the answer)
- "What do you expect to happen here, and what actually happens?"
- "What's the smallest input that shows the problem?"
- "Which line is the first one where reality differs from your expectation?"
- "What did you assume that you haven't checked?"
- "If you had to bet, where is the bug? What would prove you wrong?"
- "Who else calls this function? What do they expect?"
- "How would you explain this code to someone new, in one sentence?"
