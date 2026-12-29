# e_bazar

@AGENTS.md

Skills grow from real work: follow `.claude/skills/GROWING.md`.
Docs change with the code: follow `.claude/skills/DOCUMENTING.md` (`README.md` and `docs/`: index
in `docs/README.md`).

## Layout

- npm workspaces + Turborepo, Node >= 24: `apps/api` (Express + Mongoose), `apps/web` (Next.js),
  `packages/*` (shared code and configs).
- Plan: `docs/roadmap.md` (milestones), `docs/features/<milestone>.md` (spec + tickets, via `plan-feature`).
- What's built and why: `docs/features/README.md` (one log of shipped milestones; read it first in a new
  session). A shipped spec is summarised there, then deleted.
- Speed: fast first. Launch features (list, detail, cart, checkout) before infrastructure; simplest working
  version, shortcuts marked `// LATER:` and listed in `docs/later.md`. New API work is GraphQL only.

## Commands (from the repo root)

- `npm run dev` · `build` · `lint` · `check-types` · `test` (all through Turborepo)
- `npm run verify`: format, lint, type-check, test, build in order, exactly what CI runs (`.github/workflows/ci.yml`)
- One workspace: `npm run <script> -w api` (or `-w web`)
- Also from the root: `npm run seed`, `npm run create-admin`
- API imports: `#modules/...` = `apps/api/src/modules/...` (no extension); same folder: `./name.ts`
- Formatting: `npm run format:check` (whole repo; passes on Windows because `.gitattributes` forces LF)
- Local MongoDB (replica set `rs0`, 8.0), Redis and the test inbox (http://localhost:8025): `npm run db:up` / `db:down`.
  Only `npm run dev` needs them. It starts the background worker too (`apps/api/src/worker.ts`).

## API tests

- Vitest + Supertest, test files next to the code (`src/**/*.test.ts`); the build excludes them via
  `apps/api/tsconfig.build.json`.
- DB tests use mongodb-memory-server with MongoDB pinned to 8.0.38 in `apps/api/package.json`
  (`config.mongodbMemoryServer`). Install it with `MONGOMS_DISABLE_POSTINSTALL=1`: its postinstall reads
  the root `package.json` and would download the default 8.2.6 instead. The first test run downloads
  8.0.38 (~770 MB) into `~/.cache/mongodb-binaries`.
