# Backend

`apps/api`: the e_bazar API. Endpoint contracts are in the [API reference](api/README.md).

## Stack

| What                  | Version | Why                                                           |
| --------------------- | ------- | ------------------------------------------------------------- |
| Node.js               | 24      | Runs TypeScript directly in dev (`node --watch src/index.ts`) |
| TypeScript            | 7.0.2   | Strict; only erasable syntax (no `enum`, `namespace`)         |
| Express               | 5.3.0   | Forwards async errors to the error handler without wrappers   |
| Zod                   | 4.6.7   | Validates settings now, request input from M8                 |
| Mongoose              | 9.12.1  | MongoDB access; MongoDB 8.0 runs as a single-node replica set |
| Vitest                | 5.1.0   | Test runner (same one the web app will use)                   |
| Supertest             | 7.3.2   | Calls the app over HTTP in tests without opening a port       |
| mongodb-memory-server | 11.3.0  | Throwaway MongoDB 8.0.38 for tests; no Docker needed          |

The replica set (not a plain server) is because orders and stock will need multi-document transactions.

## Folders (`apps/api/src`)

| Path          | What                                                                     |
| ------------- | ------------------------------------------------------------------------ |
| `index.ts`    | Starts the server, connects MongoDB, handles graceful shutdown           |
| `app.ts`      | Builds the Express app (middleware, routes); tests import this           |
| `config/`     | `env.ts` (validated settings, the only reader of `process.env`), `db.ts` |
| `constants/`  | Fixed values: body limit, DB retry and shutdown timeouts                 |
| `errors/`     | `AppError` and subclasses; `errorCodes.ts` holds every error code        |
| `middleware/` | `notFound` (404) and `errorHandler` (the only writer of error responses) |
| `routes/`     | Routers and their tests (`*.test.ts` next to the code)                   |

## How a request flows

```
request → express.json (100 KB limit; bad JSON → 400, too big → 413)
        → routers (/health, /ready; /api/v1/... from M8)
        → notFound (no route matched → 404)
        → errorHandler (any thrown error → standard error shape; unknown → generic 500)
```

Routes throw `AppError`s; they never write error responses themselves.

## Settings

Validated with Zod at startup. Any problem → the API lists every invalid name (never the values) and exits.

| Name          | Required | Default       | Rule                                         |
| ------------- | -------- | ------------- | -------------------------------------------- |
| `NODE_ENV`    | no       | `development` | `development` \| `test` \| `production`      |
| `PORT`        | no       | `4000`        | whole number 1–65535                         |
| `MONGODB_URI` | yes      | —             | starts with `mongodb://` or `mongodb+srv://` |

Local values: copy `apps/api/.env.example` to `apps/api/.env`. Real environment variables win over the file.

## Database

- The API **starts even if MongoDB is down**; `/ready` answers 503 until it connects.
- A failed first connection is retried every 5 s (Mongoose doesn't retry it itself); after that, Mongoose
  reconnects on its own when a live connection drops.
- On `SIGINT` / `SIGTERM`: stop taking requests, finish in-flight ones, close MongoDB, exit; forced exit
  after 10 s.

## Tests

- `npm run test -w api` (or `npm run test` from the root). No Docker needed.
- Supertest calls `app` directly; DB tests start an in-memory MongoDB replica set and stop it afterwards.
- Install note: install `mongodb-memory-server` with `MONGOMS_DISABLE_POSTINSTALL=1` (see the
  [journal entry](../journal/2026-12-01-wrong-mongodb-download.md)). The first run downloads ~770 MB.
- The build (`tsconfig.build.json`) leaves test files out of `dist/`; type-check still covers them.
