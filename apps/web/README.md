# web

The e_bazar storefront (Next.js 16, App Router). Stack, folders, pages and design:
[docs/frontend](../../docs/frontend/README.md). Whole project: [root README](../../README.md).

## Run this app alone (from the repo root)

```sh
npm run dev -w web     # http://localhost:3000
npm run build -w web
npm run lint -w web
```

The pages read from the API (`API_URL`, default `http://localhost:4000`; see [.env.example](.env.example)),
so start it too: `npm run dev` from the root runs both.
