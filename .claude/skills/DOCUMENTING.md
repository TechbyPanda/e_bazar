# Documenting as you build

Docs are updated once per feature, at its end, from the code (never left for "someday"). They live in `docs/`, one
folder per area, one file per topic, with a `README.md` index in each folder so a person can scan and
jump instead of scrolling. Copy this file along with the skill folders.

```
README.md                  what the project is, how to run it, links into docs/
docs/
  README.md                index of everything below
  roadmap.md               milestones (new-project)
  features/
    README.md              log of shipped features: outcomes, decisions (spec summarised here, then deleted)
    <milestone>.md         spec and tickets of the feature in progress (plan-feature)
  backend/
    README.md              stack, folders, request flow, settings, database, tests
    api/
      README.md            conventions, error codes, table of every endpoint
      <resource>.md        one file per resource: health.md, products.md, cart.md …
  frontend/
    README.md              stack, folders, pages, settings
    design.md              theme, tokens, component variants (react-ts themes.md)
  journal/
    README.md              index table: date · problem · milestone · area · tags
    YYYY-MM-DD-<slug>.md   one problem per file
```

| Change                                                         | Update                                                              |
| -------------------------------------------------------------- | ------------------------------------------------------------------- |
| Endpoint, request field, response shape or error code          | `docs/backend/api/<resource>.md` + the endpoint table in its README |
| New error code                                                 | The error-code table in `docs/backend/api/README.md`                |
| Backend stack, folder, settings, DB or test setup              | `docs/backend/README.md`                                            |
| Frontend stack, folder, page or settings                       | `docs/frontend/README.md`                                           |
| Design theme, token or component variant                       | `docs/frontend/design.md`                                           |
| How to run or set up the project                               | Root `README.md` (and `.env.example` for settings)                  |
| Something unexpected took real effort, **and the user asks**   | New `docs/journal/` entry + a row in its README                     |
| A shortcut taken in a first version (`// LATER:` in the code)  | A line in `docs/later.md`, under its feature                        |

Area docs grow by **splitting, not lengthening**: when a section of an area README gets long (say over a
screen), move it to its own file in that folder (e.g. `backend/database.md`) and link it from the README.

## Root README.md

Short; links out instead of repeating. What the project is and why (2–3 lines), stack (one line per
layer), layout table, requirements, run locally (every app and service), scripts, settings (names only,
point to `.env.example`), links to `docs/`. Each `apps/*/README.md`: how to run that app alone, then a link
to its area docs.

## docs/backend/api/

Written from the code, never from memory: if the code and the docs disagree, the code wins and the docs
are fixed. `README.md`: base URL, versioning (`/api/v1`), auth, the standard error shape, a table of every
error code, and a table of every endpoint (method, path, purpose, auth, link). `<resource>.md`: a short
intro naming the code file, then one block per endpoint:

````md
## GET /api/v1/products

Lists products, newest first.

**Auth:** public · **Query:** `page` (int ≥ 1, default 1), `limit` (int 1–50, default 20)

**200**

```json
{ "items": [{ "id": "…", "name": "…" }], "page": 1, "limit": 20, "total": 42 }
```

**Errors:** `400 VALIDATION_ERROR` (bad query; `details` lists fields)
````

Real example values (run the endpoint if you can) and every status the endpoint can return.

## docs/journal/

The developer's own record of problems and what they taught: learning, and stories for interviews. Add an
entry when a bug, a wrong assumption or a tool surprise took real effort to work out; not for typos.
File `docs/journal/YYYY-MM-DD-<short-slug>.md`, plus a row at the top of the table in `journal/README.md`:

```md
# Installing the test database downloaded the wrong MongoDB

**Date:** 2026-12-01 · **Milestone:** M7 · **Area:** Backend · **Tags:** dependencies, monorepo, mongodb

## What happened

Installing mongodb-memory-server started a 700 MB download of MongoDB 8.2.6, not the pinned 8.0.38.

## Root cause

Its postinstall reads the root `package.json`, not the workspace's, so the pin was ignored.

## Fix

Install with `MONGOMS_DISABLE_POSTINSTALL=1`; tests (run from `apps/api`) fetch 8.0.38.

## Lesson

Check what a package's install step does before installing it.

## Interview angle

A dependency's install hook ignored our workspace config; I traced where it resolved config from and moved
the download to test time, pinned to match production.

[← All entries](README.md)
```

Area: `Backend`, `Frontend`, `Tooling`, `Process` or `Infra`. Tags: 2–4 lowercase words (tools,
topics) so entries can be found with a search. Plain words, no blame, real file names and versions. A
journal entry is the developer's record; a skill rule (`GROWING.md`) is the same lesson turned into an
instruction. Often both.
