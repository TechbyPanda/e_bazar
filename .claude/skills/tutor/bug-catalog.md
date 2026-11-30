# Realistic bug catalogue (for Level 2 and code-reading drills)

Plant bugs a real teammate would write: plausible code, passes a quick glance, wrong in a way that matters.
Pick one that matches the exercise's concept. Each entry: the bug → the symptom the learner sees.

## Async and errors (Node / JS)
- Missing `await` on a DB call → returns `{}` or a Promise; "sometimes" stale data.
- `forEach(async …)` → the function returns before the work finishes; partial writes.
- `try/catch` around a promise that isn't awaited → error escapes as an unhandled rejection.
- Swallowed error (`catch {}` or `catch (e) { console.log(e) }`) → request hangs or returns 200 with no data.
- Sequential awaits that could be parallel → slow endpoint (performance bug, no wrong output).
- `Promise.all` where one failure should not cancel the rest → one bad item fails the whole batch.

## Express
- Middleware calls `next()` after already sending a response → "Cannot set headers after they are sent".
- `next(err)` missing, plain `throw` in an Express 4 async route → request hangs.
- Error handler registered before the routes → errors never reach it.
- Route order: `/:id` declared before `/stats` → `/stats` is treated as an id.
- Validation reads `req.query.limit` as a number (it's a string) → `"10" + 1 === "101"`.
- Wrong status code: 200 for a created resource, 404 vs 403 mixed up, 500 for invalid input.

## Data and security
- Missing ownership filter (`findById(id)` instead of `{ _id: id, userId }`) → users can read others' data.
- Find-then-insert without a unique index → duplicates under concurrent requests.
- Read-modify-write counter (`stock = stock - 1` in JS) → oversell under concurrency.
- Pagination: `skip = page * limit` with 1-based pages → first page skipped; no max `limit` → huge responses.
- N+1 queries in a loop → slow list as data grows.
- Mass assignment: `Model.create(req.body)` → user can set `isAdmin`.
- Password hash returned in the response.
- String-built query from user input → injection.

## TypeScript
- `as` cast hiding a wrong shape → runtime `undefined` far from the cause.
- Optional field treated as present (`user.address.city`) → crash for some users only.
- `==` vs `===`, or truthiness check on `0` / `""` → valid value treated as missing.
- Union not narrowed; a new enum value with no `Record` entry → missing label at runtime.

## React
- Stale closure: `useEffect`/`setInterval` reads old state because of a missing dependency.
- `useEffect` copying props/server data into state → UI doesn't update when data changes.
- Missing or index `key` in a list → wrong row keeps its input/checkbox after delete/reorder.
- Mutating state (`items.push(x); setItems(items)`) → UI doesn't re-render.
- Effect without cleanup → duplicate subscriptions/intervals, memory leak, double requests.
- Object/function created every render in a dependency array → infinite effect loop.
- Form submit without `preventDefault` → page reloads, state lost.
- Query key missing a parameter → shows the previous item's data.
- Loading/error state not handled → blank screen or crash on slow/failed requests.

## Logic and data handling
- Off-by-one in a loop or slice → last (or first) item missing.
- Date/time zone: comparing local and UTC, `new Date("2026-01-02")` parsed as UTC → wrong day.
- Floating-point money (`0.1 + 0.2`) → totals off by a cent.
- Sorting numbers with default `.sort()` → `[1, 10, 2]`.
- Shared mutable default (module-level object reused across requests) → data leaks between users.
- Trimming or lowercasing applied in one place but not another → "user not found" for valid users.

## Writing a good planted bug
- One bug per exercise (except "harder variant" exercises).
- The bug report describes the symptom from the user's point of view, never the cause.
- The code around it is correct and idiomatic, so the bug is the only thing wrong.
- There's a test or repro that shows the failure; the fix is small once the cause is found.
