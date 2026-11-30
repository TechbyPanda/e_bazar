---
description: Find untested behaviour in a file or module and propose the missing tests
argument-hint: <file or module>
---
Target: $ARGUMENTS

1. List every behaviour the code has: happy paths, validation failures, error paths, edge cases
   (empty, null, limits, duplicates, permissions, concurrency).
2. Read the existing tests and mark each behaviour **tested**, **partly tested** or **untested**.
3. For the untested ones, ranked by risk: the test name (as a sentence), the layer (unit / integration /
   component), and what it asserts.

Follow the project skill's testing guide. Don't write the tests until I pick which ones.
