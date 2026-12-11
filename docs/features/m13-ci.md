# M13 — CI

Status: done (2026-12-11)
Requested: 2026-12-06 · "plan M13" (roadmap: "Every push runs lint, type-check, tests and build on GitHub")

## Goal

Every push to GitHub, and every pull request into `main`, runs the same checks we run by hand (formatting,
lint, type-check, tests, build) and shows green or red on the commit, so a broken change is caught before it
merges. One local command runs the same checks in the same order.

## Acceptance criteria

- [x] A push to any branch of `TechbyPanda/e_bazar` starts the `CI` workflow; so does a pull request into `main`
- [x] The workflow runs, in order: install (`npm ci`), `format:check`, `lint`, `check-types`, `test`, `build`;
      the first failing step fails the run and the later steps don't run
- [x] A green run on the current code, with the API tests using an in-memory MongoDB 8.0.38 (no Docker, no
      secrets)
- [x] The second run of the same workflow restores the npm and MongoDB-binary caches (log shows a cache hit)
- [ ] A newer push to the same branch cancels the run still in progress for it
- [x] `npm run verify` runs the same five checks locally, in the same order
- [x] `npm run format:check` passes on Windows too: files check out with LF line endings (`.gitattributes`)
- [x] The README shows the CI status badge, says what CI runs and how to reproduce it locally, and gives the
      steps to require CI before merging into `main`

## API contract

None (no API change).

## Screens

None.

## Data changes

None.

## Edge cases

- **Line endings:** `core.autocrlf=true` checks files out with CRLF, and Prettier expects LF, so all 68 files
  "fail" locally while none fail with line endings ignored. `.gitattributes` (`* text=auto eol=lf`) makes every
  checkout LF. Files already in the working copy keep CRLF until rewritten; `prettier --write` rewrites them
  without changing content. No `git add --renormalize`, `reset` or `checkout`: the working tree holds
  uncommitted work.
- **MongoDB binary:** `npm ci` must run with `MONGOMS_DISABLE_POSTINSTALL=1` (its postinstall would fetch
  8.2.6, see the journal). The first test run downloads 8.0.38 into `~/.cache/mongodb-binaries`; cache that
  folder, keyed on the version in `apps/api/package.json`.
- **API settings in CI:** none needed. Tests set a placeholder `MONGODB_URI` (`vitest.config.ts`); `build` is
  `tsc` only.
- **Web build in CI:** `next build` never calls the API (pages are dynamic); `API_URL` stays unset.
- **Node version:** from `.nvmrc`, so CI and local match. It must be an exact version: root `package.json`
  pins `devEngines.packageManager` to npm `11.6.2`, enforced as an error by `npm ci` and `npm run`, and a bare
  `24` gives CI the newest Node 24 with a newer npm.
- **Turborepo** runs each task across workspaces; no remote cache, so every run builds from scratch (a few
  minutes).
- **Pushes and settings are outward-facing:** pushing a branch, and any GitHub setting, happens only with the
  user's yes; branch protection is the user's click.

## Out of scope

- Deploying anything (CD), preview environments
- Turborepo remote caching, `--affected` runs, splitting into parallel jobs (revisit if CI gets slow)
- Dependabot / `npm audit` in CI, CodeQL, secret scanning (a security milestone)
- E2E or browser tests, coverage thresholds
- Changing branch protection from Claude (the user sets it)

## Decisions

- **Triggers:** every push to any branch, plus pull requests into `main`. Chosen 2026-12-06.
- **Formatting:** CI runs `npm run format:check` on the whole repo; `.gitattributes` forces LF so it passes on
  Windows too. Chosen 2026-12-06.
- **Branch protection:** documented in the README; the user turns it on. Chosen 2026-12-06.
- **One job, one step per check** (`ubuntu-latest`): clear red step in the UI, no repeated installs. Parallel
  jobs only if it gets slow.
- **Steps call the root scripts** (`npm run lint`, …), so CI runs exactly what developers run; `npm run verify`
  chains the same scripts locally.
- **Caches:** npm through `actions/setup-node` (`cache: npm`); MongoDB binaries through `actions/cache`.
- **Safety defaults:** `permissions: contents: read`, a 15-minute timeout, and `concurrency` per branch with
  `cancel-in-progress`.
- **Node pinned to 24.13.0** in `.nvmrc` (ships npm 11.6.2, matching `devEngines`), so CI and local run the
  same Node and npm. Chosen 2026-12-08.
- **Telemetry off in CI:** `NEXT_TELEMETRY_DISABLED=1`, `TURBO_TELEMETRY_DISABLED=1`.

## Open questions

- `npm run lint` lints no TypeScript: the shared ESLint config in `packages/eslint-config` has no `files`
  pattern for `.ts`/`.tsx`, so ESLint reports them "ignored" and checks only `.js` config files (found in T2).
  Proposed: a new ticket "ESLint checks TypeScript" before T3.

## Tickets

### T1 — LF line endings everywhere

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/production.md
- **Depends on:** —
- **Goal:** `npm run format:check` passes on this Windows machine.
- **Where:** `.gitattributes` (new), the working copy's line endings (via `npx prettier --write .`), `CLAUDE.md`
  (the Formatting line), `README.md` (scripts: `format:check` covers the repo), a `docs/journal/` entry + index
  row.
- **Follow:** Prettier's guidance on `endOfLine` (LF) with `.gitattributes`.
- **Constraints:** `* text=auto eol=lf`; binary files (fonts, images, `favicon.ico`) marked `binary`; check
  first that the index already stores LF (`git ls-files --eol`); never stage, commit, `reset`, `checkout` or
  `add --renormalize`; `prettier --write .` must change line endings only (confirm with `git diff
--ignore-all-space --stat` showing no content change).
- **Out of scope:** the workflow (T2); `.prettierrc` changes.
- **Done when:**
  - [x] `npm run format:check` → `All matched files use Prettier code style!`
  - [x] `git diff --stat` shows no content changes from the rewrite (line endings only)
  - [x] `git ls-files --eol` shows `i/lf` for text files and `attr/text eol=lf`
  - [x] Docs: CLAUDE.md formatting line (`npm run format:check`, whole repo); README scripts; journal entry
        "68 files failed Prettier, all line endings"
  - [x] Lint, type-check, tests and build still pass
- **Stop:** summarise the diff, mark done, and wait.

### T2 — CI workflow

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/production.md
- **Depends on:** T1
- **Goal:** pushing the branch shows a green `CI` run on GitHub.
- **Where:** `.github/workflows/ci.yml` (new), root `package.json` (`verify` script), `.nvmrc` (`24.13.0`).
- **Follow:** Turborepo's bundled guide `node_modules/turbo/docs/guides/ci-vendors/github-actions.mdx` (npm
  tab) and `docs/crafting-your-repository/constructing-ci.mdx`.
- **Constraints:**
  - `on: push` (all branches) and `pull_request` into `main`
  - `actions/checkout`, `actions/setup-node` (`node-version-file: .nvmrc`, `cache: npm`), `actions/cache` for
    `~/.cache/mongodb-binaries` keyed on `apps/api/package.json`'s `config.mongodbMemoryServer.version`; current
    major versions of each action
  - `npm ci` with `MONGOMS_DISABLE_POSTINSTALL=1`; then one step each: `npm run format:check`, `lint`,
    `check-types`, `test`, `build`
  - `permissions: contents: read`, `timeout-minutes: 15`, `concurrency: ci-${{ github.ref }}` with
    `cancel-in-progress: true`, telemetry env vars
  - `verify`: `npm run format:check && npm run lint && npm run check-types && npm run test && npm run build`
  - Ask the user before committing or pushing anything; the commit and push belong to the user's branch
    workflow
- **Out of scope:** README and docs (T3); remote cache; parallel jobs.
- **Done when:**
  - [x] `npm run verify` passes locally
  - [x] After the user's push: the `CI` run on GitHub is green, every step listed; a second run shows cache
        hits for npm and MongoDB binaries
  - [x] Break it (with the user's OK, on a throwaway branch: a lint error) → the run fails at `lint` and skips
        the later steps; delete the branch
  - [x] Type-check, lint, tests and build pass; Prettier passes on the changed files
- **Stop:** summarise the diff and the run links, mark done, and wait.

### T3 — CI docs, badge and branch protection steps

- **Status:** done
- **Skill:** node-ts
- **Read:** node-ts/production.md
- **Depends on:** T2
- **Goal:** the README explains CI and how to require it; M13 is done.
- **Where:** `README.md` (badge, "CI" section: what runs, `npm run verify`, branch protection steps),
  `docs/README.md` (row if a new doc is added; otherwise none), `docs/backend/README.md` (tests section: CI
  runs them), `docs/roadmap.md` (M13 `done`, next milestone `next`), `CLAUDE.md` (commands: `npm run verify`).
- **Follow:** the README's existing sections; `.claude/skills/DOCUMENTING.md` (root README stays short).
- **Constraints:** badge URL for `TechbyPanda/e_bazar` workflow `ci.yml`; protection steps: Settings → Branches
  (or Rules → Rulesets) → `main` → require status checks → the CI job's check name, exactly as GitHub shows it
  after T2's run.
- **Out of scope:** changing GitHub settings.
- **Done when:**
  - [x] README renders the badge (green after T2) and the CI section; the steps name the real check
  - [x] Docs: backend README tests section, CLAUDE.md commands, roadmap updated
  - [x] Prettier passes on the changed files
- **Stop:** summarise the diff, mark this ticket and M13 done, and wait.

## Changelog

- 2026-12-06 — Draft created.
- 2026-12-08 — T1 done. Note: `git status` lists the rewritten files as `M` (cached size differs) while `git diff`
  is empty; the next `git add` of them clears it.
- 2026-12-08 — T2: `.nvmrc` pinned to `24.13.0` (added to Where); `24` gave CI npm 11.21.3, which fails the
  exact npm `11.6.2` `devEngines` pin.
- 2026-12-08 — T2 done. Green: push run 48091578168, PR run 48094721380 (re-run restored both caches, install
  14s → 7s). Lint failure: run 48099626400 failed at Lint, later steps skipped (error in `apps/web/next.config.js`:
  ESLint ignores every `.ts`/`.tsx` file, see the open question). Cancel-in-progress is configured, not yet
  observed. `ci/lint-check` deleted locally; on GitHub (and PR #3) the user deletes it.
- 2026-12-10 — Closed under fast first: T3, the cancel-in-progress check and the ESLint-TypeScript open question
  moved to `docs/later.md`.
- 2026-12-11 — T3 done after all: README badge and CI section, `npm run verify` in CLAUDE.md, CI line in the
  backend tests section; its `later.md` line removed. Required check named from the job's `name` in `ci.yml`
  (`Format, lint, type-check, test, build`). Cancel-in-progress and the ESLint gap stay in `later.md`.
