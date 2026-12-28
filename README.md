# e_bazar

[![CI](https://github.com/TechbyPanda/e_bazar/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/TechbyPanda/e_bazar/actions/workflows/ci.yml)

A multi-vendor marketplace: sellers list products, buyers shop from many sellers in one cart.

It's also a learning project, built in small verified steps toward a production-quality full-stack app: a
typed API with one error shape, validated settings, readiness checks, graceful shutdown and tests, plus a
Next.js storefront. Progress is tracked in the [roadmap](docs/roadmap.md).

## Stack

- **Web:** Next.js 16 (App Router), React, CSS Modules with design tokens
- **API:** Node 24, Express 5, Zod, Mongoose (MongoDB 8, single-node replica set)
- **Tooling:** npm workspaces, Turborepo, TypeScript (strict), ESLint, Prettier, Vitest + Supertest
  (API), Vitest + Testing Library (web)

## Layout

| Path                         | What                                                                 |
| ---------------------------- | -------------------------------------------------------------------- |
| `apps/web`                   | Next.js storefront (App Router), [docs](docs/frontend/README.md)     |
| `apps/api`                   | Express 5 API, [docs](docs/backend/README.md)                        |
| `packages/shared`            | Types shared by API and web (e.g. `Product`)                         |
| `packages/typescript-config` | Shared strict `tsconfig` bases (`base`, `node`, `library`, `nextjs`) |
| `packages/eslint-config`     | Shared ESLint configs                                                |
| `docs`                       | Roadmap, feature specs, API reference, journal                       |

## Requirements

- Node 24 (`nvm use`) and npm 11
- Docker (for local MongoDB; not needed for tests)

## Run locally

```sh
npm install
cp apps/api/.env.example apps/api/.env   # local settings for the API
npm run db:up                           # MongoDB 8 replica set on localhost:27017
npm run seed                            # demo shop: products, orders, customers, staff (replaces all products)
npm run dev                             # web on http://localhost:3000, API on http://localhost:4000
```

Check the API: `curl localhost:4000/health` → `{"status":"ok"}`, and `curl localhost:4000/ready` →
`{"status":"ready"}` once MongoDB is connected. After seeding, `curl "localhost:4000/api/v1/products?limit=2"`
returns the two newest products. http://localhost:4000/graphql in a browser opens GraphiQL, to run GraphQL
queries ([guide](docs/backend/graphql.md)).

Check the web: open http://localhost:3000; the home page lists the seeded products under the banner, 12 per
page with a pager below (`/?page=2`). Click a product to open its page (`/products/<id>`).

## Settings

The API reads `NODE_ENV`, `PORT`, `MONGODB_URI` and `JWT_SECRET` and refuses to start if one is invalid. Names, defaults
and safe local values are in [apps/api/.env.example](apps/api/.env.example).

The web reads `API_URL` (default `http://localhost:4000`, so no web settings file is needed locally); see
[apps/web/.env.example](apps/web/.env.example).

## Scripts (run from the root)

| Script                 | Does                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `npm run dev`          | Start every app in watch mode                                                              |
| `npm run build`        | Build every package and app                                                                |
| `npm run lint`         | ESLint, zero warnings allowed                                                              |
| `npm run check-types`  | TypeScript type-check                                                                      |
| `npm run test`         | API and web tests (first run downloads MongoDB for the API tests)                          |
| `npm run db:up`        | Start MongoDB in Docker and wait until it is ready                                         |
| `npm run db:down`      | Stop and remove the MongoDB container; the data stays                                      |
| `npm run db:logs`      | Follow MongoDB's log (Ctrl+C to leave)                                                     |
| `npm run seed`         | A demo shop: products, 3 months of orders, accounts for every role (replaces all products) |
| `npm run create-admin` | Make the account in your API settings file the admin                                       |
| `npm run format`       | Prettier write; `format:check` verifies the whole repo                                     |

One app only: add `-w api` or `-w web`, e.g. `npm run test -w api`. `npm run seed`
replaces all products with 30 samples (needs Docker MongoDB; refuses in production).

## CI

Every push to any branch, and every pull request into `main`, runs the
[`CI` workflow](.github/workflows/ci.yml) on GitHub: `npm ci`, then `format:check`, `lint`, `check-types`,
`test`, `build`, stopping at the first failure. The API tests use an in-memory MongoDB, so CI needs no Docker
and no secrets. A newer push to the same branch cancels the run still in progress.

Run the same checks locally, in the same order, before pushing:

```sh
npm run verify
```

**Require CI before merging into `main`** (a repo admin, once): on GitHub, open **Settings → Branches → Add
branch protection rule** (or **Settings → Rules → Rulesets → New branch ruleset**), target `main`, tick
**Require status checks to pass before merging**, search for and add the check
**`Format, lint, type-check, test, build`** (the CI job's name), and save. GitHub lists a check only after it
has run once on the repo.

## Docs

- [Roadmap](docs/roadmap.md): milestones and status
- [Features](docs/features/README.md): what's built, milestone by milestone, and the decisions behind it
- [Later](docs/later.md): shortcuts and deferred work
- [Backend](docs/backend/README.md): API stack, folders, request flow, settings, database, tests
- [API reference](docs/backend/api/README.md): every endpoint, request, response and error code
- [Frontend](docs/frontend/README.md): web stack, folders, pages; [design](docs/frontend/design.md)
- [Journal](docs/journal/README.md): problems met while building, their causes and the lessons
