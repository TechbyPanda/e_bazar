# e_bazar

A multi-vendor marketplace: sellers list products, buyers shop from many sellers in one cart.

It's also a learning project, built in small verified steps toward a production-quality full-stack app: a
typed API with one error shape, validated settings, readiness checks, graceful shutdown and tests, plus a
Next.js storefront. Progress is tracked in the [roadmap](docs/roadmap.md).

## Stack

- **Web:** Next.js 16 (App Router), React, CSS Modules with design tokens
- **API:** Node 24, Express 5, Zod, Mongoose (MongoDB 8, single-node replica set)
- **Tooling:** npm workspaces, Turborepo, TypeScript (strict), ESLint, Prettier, Vitest + Supertest

## Layout

| Path                         | What                                                                 |
| ---------------------------- | -------------------------------------------------------------------- |
| `apps/web`                   | Next.js storefront (App Router), [docs](docs/frontend/README.md)     |
| `apps/api`                   | Express 5 API, [docs](docs/backend/README.md)                        |
| `packages/shared`            | Zod schemas and types shared by API and web                          |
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
docker compose up -d --wait             # MongoDB 8 replica set on localhost:27017
npm run dev                             # web on http://localhost:3000, API on http://localhost:4000
```

Check the API: `curl localhost:4000/health` → `{"status":"ok"}`, and `curl localhost:4000/ready` →
`{"status":"ready"}` once MongoDB is connected.

## Settings

The API reads `NODE_ENV`, `PORT` and `MONGODB_URI` and refuses to start if one is invalid. Names, defaults
and safe local values are in [apps/api/.env.example](apps/api/.env.example).

## Scripts (run from the root)

| Script                | Does                                                                   |
| --------------------- | ---------------------------------------------------------------------- |
| `npm run dev`         | Start every app in watch mode                                          |
| `npm run build`       | Build every package and app                                            |
| `npm run lint`        | ESLint, zero warnings allowed                                          |
| `npm run check-types` | TypeScript type-check                                                  |
| `npm run test`        | Unit and integration tests (first run downloads MongoDB for the tests) |
| `npm run format`      | Prettier write (`format:check` to verify)                              |

One app only: add `-w api` or `-w web`, e.g. `npm run test -w api`.

## Docs

- [Roadmap](docs/roadmap.md): milestones and status
- [Feature specs](docs/features/): one per milestone, with decisions and tickets
- [Backend](docs/backend/README.md): API stack, folders, request flow, settings, database, tests
- [API reference](docs/backend/api/README.md): every endpoint, request, response and error code
- [Frontend](docs/frontend/README.md): web stack, folders, pages; [design](docs/frontend/design.md)
- [Journal](docs/journal/README.md): problems met while building, their causes and the lessons
