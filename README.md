# e_bazar

A multi-vendor marketplace: sellers list products, buyers shop from many sellers in one cart.

## Layout

| Path                         | What                                                                 |
| ---------------------------- | -------------------------------------------------------------------- |
| `apps/web`                   | Next.js storefront (App Router)                                      |
| `apps/api`                   | Express 5 API (added in T2)                                          |
| `packages/shared`            | Zod schemas and types shared by API and web                          |
| `packages/typescript-config` | Shared strict `tsconfig` bases (`base`, `node`, `library`, `nextjs`) |
| `packages/eslint-config`     | Shared ESLint configs                                                |
| `docs/features`              | Feature specs and tickets                                            |

## Requirements

- Node 24 (`nvm use`) and npm 11
- Docker (for local MongoDB)

## Run locally

```sh
npm install
docker compose up -d --wait   # MongoDB 8 single-node replica set on localhost:27017
npm run dev                   # web on http://localhost:3000
```

## Scripts (run from the root)

| Script                | Does                                      |
| --------------------- | ----------------------------------------- |
| `npm run dev`         | Start every app in watch mode             |
| `npm run build`       | Build every package and app               |
| `npm run lint`        | ESLint, zero warnings allowed             |
| `npm run check-types` | TypeScript type-check                     |
| `npm run test`        | Unit and integration tests                |
| `npm run format`      | Prettier write (`format:check` to verify) |
