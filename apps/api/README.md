# api

The e_bazar API (Express 5, MongoDB). Stack, folders, settings and tests:
[docs/backend](../../docs/backend/README.md). Endpoints: [API reference](../../docs/backend/api/README.md).
Whole project: [root README](../../README.md).

## Run this app alone (from the repo root)

```sh
cp apps/api/.env.example apps/api/.env   # once; local settings
npm run db:up                           # MongoDB, needed for dev, not for tests
npm run seed -w api                     # 30 sample products + 2 demo accounts (replaces existing ones)
npm run dev -w api                      # http://localhost:4000
npm run test -w api                     # no Docker needed
npm run build -w api && npm run start -w api
```
