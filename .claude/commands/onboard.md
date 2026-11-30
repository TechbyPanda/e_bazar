---
description: Map an unfamiliar codebase or area fast (for a new job or a new module)
argument-hint: [area, e.g. "payments" or "the whole repo"]
---
Help me understand this codebase. Area: $ARGUMENTS (if empty, the whole repo).

Explore efficiently (package files, entry points, routing, folder layout, a few representative files;
don't read everything), then give me a one-page map:
1. **What it is:** the product and the main user flows, in plain words.
2. **Stack and commands:** languages, frameworks, database, how to run, test, lint, build.
3. **Structure:** the top-level folders and what lives where (one line each).
4. **One request end to end:** follow a typical request from entry point to database and back, naming the
   files on the way.
5. **Conventions:** patterns I must follow (errors, validation, data fetching, naming, tests).
6. **Where to start:** the 5 files to read first, in order, and why.
7. **Watch out:** anything surprising, fragile or inconsistent.
8. **Questions to ask the team:** things the code can't answer.

Keep it skimmable. Don't change any files.
