# Backend

`apps/api`: the e_bazar API. Endpoint contracts are in the [API reference](api/README.md). GraphQL, and
how it works here for a beginner: [graphql.md](graphql.md).

## Run locally

From the repo root:

```sh
npm install                              # first time only
cp apps/api/.env.example apps/api/.env   # first time only: the API's local settings
npm run db:up                            # start MongoDB, Redis and the test inbox (Docker must be running)
npm run seed                             # optional: a demo shop
npm run dev -w api                       # API only, on http://localhost:4000 (restarts on change)
```

`npm run dev` (without `-w api`) starts the web app on port 3000 and the [background worker](#background-worker) as well. Only
the worker: `npm run dev:worker -w api`. Stop MongoDB, Redis and the inbox with `npm run db:down` (the data stays).

Check it's up:

- `curl localhost:4000/health` → `{"status":"ok"}`
- `curl localhost:4000/ready` → `{"status":"ready"}` once MongoDB is connected
- `curl "localhost:4000/api/v1/products?limit=2"` → the two newest products (after seeding)
- http://localhost:4000/graphql in a browser → GraphiQL, to run GraphQL queries ([guide](graphql.md))

If it doesn't start:

| You see                                                      | Cause and fix                                                               |
| ------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `Invalid API settings: …`                                    | `apps/api/.env` missing or a value wrong; copy it again from `.env.example` |
| `/ready` answers 503, or the seed says `Is MongoDB running?` | MongoDB isn't up: start Docker, then `npm run db:up`                        |

Tests don't need any of this: `npm run test -w api` uses an in-memory MongoDB (see [Tests](#tests)).

## Stack

| What                  | Version      | Why                                                           |
| --------------------- | ------------ | ------------------------------------------------------------- |
| Node.js               | 24           | Runs TypeScript directly in dev (`node --watch src/index.ts`) |
| TypeScript            | 7.0.2        | Strict; only erasable syntax (no `enum`, `namespace`)         |
| Express               | 5.3.0        | Forwards async errors to the error handler without wrappers   |
| Zod                   | 4.6.7        | Validates settings and request input                          |
| GraphQL Yoga          | 6.1.1        | GraphQL server at `/graphql`, mounted in Express; GraphiQL    |
| graphql               | 17.1.0       | The reference GraphQL engine Yoga runs queries with           |
| BullMQ, ioredis       | 6.9.3, 6.2.0 | Background jobs on Redis 7, with retries                      |
| Nodemailer            | 11.4.1       | Sends emails over SMTP; locally into Mailpit, a test inbox    |
| PDFKit                | 0.21.0       | Draws the invoice; Roboto (`assets/fonts`) has the ₹ sign     |
| Mongoose              | 9.12.1       | MongoDB access; MongoDB 8.0 runs as a single-node replica set |
| Vitest                | 5.1.0        | Test runner (same one the web app will use)                   |
| Supertest             | 7.3.2        | Calls the app over HTTP in tests without opening a port       |
| mongodb-memory-server | 11.3.0       | Throwaway MongoDB 8.0.38 for tests; no Docker needed          |

The replica set (not a plain server) is because orders and stock will need multi-document transactions.

## Folders (`apps/api/src`)

| Path          | What                                                                                                                                                                          |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`    | Starts the server, connects MongoDB, handles graceful shutdown                                                                                                                |
| `worker.ts`   | The background worker, its own process                                                                                                                                        |
| `queue/`      | `redis.ts` (the connection), `invoiceQueue.ts` (adding a job)                                                                                                                 |
| `app.ts`      | Builds the Express app (middleware, routes); tests import this                                                                                                                |
| `config/`     | `env.ts` (validated settings, the only reader of `process.env`), `db.ts`, `mailer.ts`, `shutdown.ts`                                                                          |
| `db/`         | `seed.ts`: a demo shop for local development (`sampleProducts`, `demoAccounts`, `demoOrders`); `createAdmin.ts`: makes the admin account                                      |
| `constants/`  | Fixed values: body limit, DB retry and shutdown timeouts, list limit                                                                                                          |
| `errors/`     | `AppError` and subclasses; `errorCodes.ts` holds every error code                                                                                                             |
| `middleware/` | `validateQuery` / `validateParams` (Zod, 400), `auth.ts` (`onlySignedIn`, `onlyAdmin` for REST routes), `notFound` (404), `errorHandler` (the only writer of error responses) |
| `validation/` | `rules.ts`: Zod rules that several modules use (ids, pages, texts, dates)                                                                                                     |
| `routes/`     | Infrastructure routers (`/health`, `/ready`) and their tests                                                                                                                  |
| `graphql/`    | `schema.ts`: joins each module's GraphQL parts into one schema, creates the Yoga server                                                                                       |
| `modules/`    | One folder per feature (`products/`, `cart/`, `orders/`, …) with `<name>.<layer>.ts` files                                                                                    |

**Imports:** `#` means the source folder, so `#modules/cart/cart.service` is `src/modules/cart/cart.service.ts` from any file.
A neighbour in the same folder keeps `./name.ts`. The alias is `imports` in `apps/api/package.json`, a Node feature that
TypeScript and Vitest read too. `npm run start` adds `--conditions=dist`, which points it at the compiled files.

## How a request flows

```
request → /api/v1/payments (needs the untouched body to check a gateway's signature)
        → express.json (100 KB limit; bad JSON → 400, unknown character set → 415, too big → 413)
        → routers (/health, /ready, /api/v1/products, /api/v1/orders, /api/v1/admin/orders)
          · onlySignedIn / onlyAdmin (orders; no or wrong access token → 401 / 403)
          · validateQuery (Zod; bad or unknown query key → 400 VALIDATION_ERROR; parsed values on res.locals.query)
          · validateParams (Zod; bad path value, e.g. a malformed id → 400 VALIDATION_ERROR; res.locals.params)
        → /graphql (Yoga: parse → validate against the schema → resolvers → same services as REST)
        → notFound (no route matched → 404)
        → errorHandler (any thrown error → standard error shape; unknown → generic 500)
```

Routes throw `AppError`s; they never write error responses themselves.

## Settings

Validated with Zod at startup. Any problem → the API lists every invalid name (never the values) and exits.

| Name            | Required                           | Default                                      | Rule                                                                                                           |
| --------------- | ---------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`      | no                                 | `production`                                 | `development` \| `test` \| `production`. `.env.example` sets `development`; left out, the strictest one counts |
| `PORT`          | no                                 | `4000`                                       | whole number 1–65535                                                                                           |
| `MONGODB_URI`   | yes                                | —                                            | starts with `mongodb://` or `mongodb+srv://`                                                                   |
| `JWT_SECRET`    | yes, unless `NODE_ENV=development` | —                                            | at least 32 characters; signs access tokens                                                                    |
| `REDIS_URL`     | yes, unless `NODE_ENV=development` | `redis://localhost:6379`                     | starts with `redis://` or `rediss://`                                                                          |
| `SMTP_URL`      | yes, unless `NODE_ENV=development` | `smtp://localhost:1025`                      | starts with `smtp://` or `smtps://`; the mail server                                                           |
| `MAIL_FROM`     | yes, unless `NODE_ENV=development` | `Chowkly <orders@chowkly.example>`           | the sender of the shop's emails                                                                                |
| `DEMO_PAYMENTS` | no                                 | `on` when `NODE_ENV=development`, else `off` | `on` \| `off`; the pretend gateway. `on` is refused in production                                              |

Local values: copy `apps/api/.env.example` to `apps/api/.env`. Real environment variables win over the file.

## Database

- The API **starts even if MongoDB is down**; `/ready` answers 503 until it connects.
- A failed first connection is retried every 5 s (Mongoose doesn't retry it itself); after that, Mongoose
  reconnects on its own when a live connection drops.
- Collections: one per `*.model.ts` in `modules/`, e.g. `carts`, `orders`, `payments`. `products` (name, description, `pricePaise` as a whole number, `imageUrl`, `stock`,
  timestamps; index `{ createdAt: -1, _id: -1 }` for newest first). Schema in
  `modules/products/products.model.ts`.
- `npm run create-admin -w api` makes the account in `ADMIN_EMAIL` / `ADMIN_PASSWORD` an admin (creating it if needed).
  Run it again to change the password; that also signs the account out everywhere. Works in production.
- The seed's accounts all have the password `chowkly-demo`. Main ones: `admin@example.com`, `analytics@example.com`,
  `mumbai@example.com` (store staff) and `asha@example.com` (customer). It prints the rest; they are in `db/demoAccounts.ts`.
- It also makes about 240 orders over the last 90 days (`db/demoOrders.ts`), the same ones each time. Running it again replaces only
  the demo orders: other accounts, and orders that were really placed, stay. The demo coupons and gift cards (`db/demoDiscounts.ts`) are reset too;
  ones you made yourself stay.
- `npm run seed -w api` creates the 30 sample products (`db/sampleProducts.ts`) or resets them, matching by name, so they keep
  their ids and carts still work. Products you added stay. After renaming a sample, the old one stays too: hide it in the
  admin. The photos are in `apps/web/public/images/products`, with their licences in `CREDITS.md`. The script connects once and fails fast if MongoDB is down; it refuses when `NODE_ENV` is
  `production`.
- On `SIGINT` / `SIGTERM`: stop taking requests, finish in-flight ones, close MongoDB, exit; forced exit
  after 10 s.

## Background worker

Placing an online order sends the invoice by email. The shopper doesn't wait for it:

```
placeOrder → order saved with invoiceEmail: "pending" → job { orderId } on Redis → answer to the shopper
worker     → takes the job → reads the order → makes the PDF → sends the email → invoiceEmail: "sent"
```

- **An email fails:** five tries, 10 to 80 seconds apart. The order stays `pending`.
- **Redis is down:** the order still works, without a job. Every minute, and whenever Redis comes back, the worker queues all orders that
  are still `pending`, up to two days old.
- **Not twice:** there is one job per order, and an order that is `sent` is skipped. Only a crash between sending and saving `sent` can
  repeat an email.
- **See the emails:** http://localhost:8025. They never leave your computer. A real provider needs only `SMTP_URL` and `MAIL_FROM`.
- **Store orders** get no email: a walk-in customer gives only a name and phone number.

Every minute it also looks after [payments](api/payments.md): it asks about payments whose buyer closed the page, cancels orders that
weren't paid in 30 minutes, and sends refunds. This part doesn't need Redis.

- **In production** it runs beside the API: `npm run start:worker -w api`.

## Tests

- `npm run test -w api` (or `npm run test` from the root). No Docker needed.
- CI runs them on every push ([README](../../README.md#ci)), caching the MongoDB binary between runs.
- Supertest calls `app` directly; DB tests use an in-memory MongoDB replica set that stops afterwards.
- `vitest.config.ts` sets a placeholder `MONGODB_URI` so importing `config/env.ts` doesn't exit; tests
  never connect to it. It also resolves packages without the `development` condition, as Node does;
  otherwise source files would get `graphql`'s dev build and Yoga the normal one ([journal](../journal/2026-12-06-two-graphql-instances-in-tests.md)).
- One MongoDB serves the whole run (`src/test/globalSetup.ts`); each test file gets its own database in it, so files can run
  side by side ([why](../journal/2026-12-28-test-databases-time-out.md)). Helpers in `src/test/testDb.ts`: `connectTestDb()` in
  `beforeAll` (with `TEST_DB_HOOK_TIMEOUT_MS`), `clearTestDb()` in `afterEach`, `disconnectTestDb()` in `afterAll`.
- `src/test/graphql.ts` sends a GraphQL request, `src/test/accounts.ts` makes a signed-in customer or admin.
- No test connects to Redis or a mail server: the queue is only connected in `index.ts`, and `sendInvoiceEmail` gets its sender as
  an argument.
- Repositories are tested against that database, never a mocked Mongoose.
- Install note: install `mongodb-memory-server` with `MONGOMS_DISABLE_POSTINSTALL=1` (see the
  [journal entry](../journal/2026-12-01-wrong-mongodb-download.md)). The first run downloads ~770 MB.
- The build (`tsconfig.build.json`) leaves test files and `src/test/` helpers out of `dist/`; type-check still
  covers them.
