# Products

The marketplace catalog. Code: `apps/api/src/modules/products/` (routes → controller → service →
repository → model). Local sample data: `npm run seed -w api`.

## GET /api/v1/products

Lists products, newest first (products created at the same moment: highest `id` first).

**Auth:** public · **Query:** `limit` (whole number 1–50, default 20). Any other query parameter is
rejected.

`GET /api/v1/products?limit=5`

**200**

```json
{
  "items": [
    {
      "id": "6b0ee4840b10baf6ce47b329",
      "name": "Jute doormat",
      "description": "Natural jute mat, 40 × 60 cm, anti-slip backing.",
      "pricePaise": 44900,
      "imageUrl": "https://picsum.photos/seed/jute-doormat/600/600",
      "stock": 0,
      "createdAt": "2026-12-01T15:15:16.153Z"
    }
  ]
}
```

- `pricePaise`: price in paise, a whole number (`44900` = ₹449.00).
- `stock`: units available; `0` means out of stock.
- `createdAt`: ISO 8601, UTC.
- No products → `{ "items": [] }`.

**400 `VALIDATION_ERROR`** when `limit` is not a whole number 1–50 (including `?limit=` and a repeated
`limit`), or the query has an unknown parameter. One `details` entry per problem:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid query",
    "details": [
      { "field": "limit", "message": "must be a whole number between 1 and 50" },
      { "field": "foo", "message": "Unknown query parameter" }
    ]
  }
}
```

**Other errors:** `500 INTERNAL_ERROR` (unexpected failure, e.g. the database errors; details are only logged).
If MongoDB is down, the request waits up to about 10 s before failing.

[← API reference](README.md)
