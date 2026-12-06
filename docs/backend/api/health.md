# Health and readiness

Infrastructure endpoints for orchestrators and load balancers. Unversioned (not under `/api/v1`). Code:
`apps/api/src/routes/health.ts`.

## GET /health

Liveness: the process is up. Never checks the database, so a database outage doesn't make an orchestrator
restart the API.

**Auth:** public · **Request:** none

**200**

```json
{ "status": "ok" }
```

**Errors:** none.

## GET /ready

Readiness: the API can serve real requests (MongoDB is connected). Use this one for load balancers and
deploy checks.

**Auth:** public · **Request:** none

**200** when MongoDB is connected

```json
{ "status": "ready" }
```

**503 `NOT_READY`** when MongoDB is not connected (still starting, down, or reconnecting)

```json
{
  "error": { "code": "NOT_READY", "message": "Database is not reachable", "details": [] }
}
```

[← API reference](README.md)
