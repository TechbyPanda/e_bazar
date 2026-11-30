---
description: Explain unfamiliar code the way a senior developer reads it (purpose, flow, data, risks)
argument-hint: <file path, function name, or pasted code>
---
Explain this code: $ARGUMENTS

Read it like an experienced developer, then explain in this order:
1. **Purpose:** one sentence. Who calls it (search for callers) and why it exists.
2. **Entry and exit:** inputs, outputs, side effects (DB, network, state, logs).
3. **Chunks:** split it into 3–6 named blocks; one line on what each does.
4. **Trace:** walk one realistic input through it as a small table of values per step.
5. **Edge cases:** what happens with empty, null, error, concurrent or very large input.
6. **Patterns and concepts** used (name them: middleware, cache, debounce, optimistic update, …), with a
   one-line explanation of any I might not know.
7. **Risks:** bugs, hidden assumptions, or things you'd raise in a code review.

Use plain words. Quote only the lines you're talking about, with line numbers. Don't change any files.
