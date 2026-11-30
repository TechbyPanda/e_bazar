# Production topics (read when the task touches one of them)

Same principles as SKILL.md: add these when a task needs them, not speculatively in a feature PR.

## Caching (Redis)
- Cache-aside: read cache → miss → read DB → write cache with a TTL.
- Every key has a TTL and a namespaced, versioned name: `product:v1:{id}`.
- On write, delete the key; don't update it in place.
- Protect hot keys from stampedes (a lock or request coalescing).
- Per-user data is cached only with the user ID in the key.
- The app must still work (slower) when Redis is down.

## Queues and background work
- Queue anything slow, unreliable or not needed for the response: email, SMS/WhatsApp, PDFs, image
  processing, imports, third-party webhooks. Use SQS or BullMQ (Redis).
- Publish a small message (`{ type, id }`) **after** the DB commit; use the outbox pattern when delivery
  must be guaranteed.
- Workers run as their own process/container, delete a message only on success, and have a dead-letter
  queue. Job timeout / visibility timeout is longer than the slowest job.
- Every handler is idempotent (at-least-once delivery): provider idempotency keys or a unique
  "already processed" record.
- CPU-heavy work that must return in the response → a worker-threads pool, not the main thread.
- Scheduled jobs never run inside API instances: EventBridge Scheduler → Lambda/SQS, or one scheduler
  process holding a Redis lock.

## Large data
- Stream files and exports (`pipeline(readStream, transform, res)`); never `readFile` unbounded data.
- Long operations return `202 Accepted` + a job ID; clients poll `GET /jobs/:id` or get a webhook/socket.
- Uploads go straight to S3 (or equivalent) via presigned URLs; never to the app server's disk.

## Observability
- Structured JSON logs (pino) with `requestId`, `userId`, route, status and duration.
- Accept or create `X-Request-Id`, and pass it to logs, queue messages and downstream calls.
- Never log secrets, tokens, passwords, full card/ID numbers, or request bodies with personal data.
- `GET /health` (process alive) and `GET /ready` (DB/Redis reachable).
- Metrics and alerts on error rate, p95 latency, queue depth and DLQ size.

## Runtime and scaling
- Stateless app: no sessions, caches, uploads or cron in process memory or on local disk.
- One process per container; scale by adding containers behind a load balancer (PM2 cluster on one VM).
- Graceful shutdown on `SIGTERM`: stop accepting, finish in-flight requests, close DB/Redis/queue
  connections, exit.
- `process.on('unhandledRejection' | 'uncaughtException')`: log, then exit so the process manager
  restarts a clean process.
- Every outbound HTTP call has a timeout; retry only idempotent calls, with backoff.

## Supply chain and CI
- Pin versions with a committed lockfile; run `npm audit` / Dependabot.
- CI runs lint, type-check, tests and migrations on every PR.
