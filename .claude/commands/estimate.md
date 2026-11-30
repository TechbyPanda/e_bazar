---
description: Break a task into steps with risks and a realistic time range
argument-hint: <task>
---
Estimate this task: $ARGUMENTS

Look at the code it touches first, then give:
1. **Steps:** the concrete pieces of work (backend, frontend, tests, migration, review), each with a
   range (best / likely / worst) in hours.
2. **Unknowns:** what could blow up the estimate, and how to find out early (a 30-minute spike?).
3. **Total:** likely range, and the confidence level (low / medium / high) with the reason.
4. **Cheaper alternative:** a smaller version that delivers most of the value, if there is one.
5. **Questions** that would most reduce the uncertainty.

Be honest rather than optimistic: include testing, review and fixing time.
