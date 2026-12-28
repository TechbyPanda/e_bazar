# Products

The marketplace catalog. Code: `apps/api/src/modules/products/` (routes → controller → service →
repository → model). Local sample data: `npm run seed -w api`.

## GET /api/v1/products

Lists products a page at a time, newest first (products created at the same moment: highest `id` first).

**Auth:** public · **Query:** `page` (whole number ≥ 1, default 1), `limit` (whole number 1–50, default 20).
Any other query parameter is rejected.

`GET /api/v1/products?page=3&limit=12`

**200**

```json
{
  "items": [
    {
      "id": "6b0ee4840b10baf6ce47b329",
      "name": "Kamakshi brass lamp",
      "description": "The Kamakshi vilakku of Tamil Nadu: one flame in front of the goddess.",
      "pricePaise": 119900,
      "imageUrl": "/images/products/brass-lamp.jpg",
      "stock": 0,
      "createdAt": "2026-12-01T15:15:16.153Z"
    }
  ],
  "page": 3,
  "limit": 12,
  "total": 30,
  "totalPages": 3
}
```

- `pricePaise`: price in paise, a whole number (`119900` = ₹1,199.00).
- `imageUrl`: an `https://` link, or a path on the website such as `/images/products/brass-lamp.jpg`.
- `stock`: units available; `0` means out of stock.
- `createdAt`: ISO 8601, UTC.
- `total`: products in the whole list. `totalPages`: `ceil(total / limit)`.
- A page past the end → `items: []` with the real `total` and `totalPages` (not an error).
- No products → `{ "items": [], "page": 1, "limit": 20, "total": 0, "totalPages": 0 }`.
- Offset paging: a product added while someone pages can make an item repeat or be skipped between pages.

**400 `VALIDATION_ERROR`** when `page` is not a whole number ≥ 1 (`must be a whole number of 1 or more`),
`limit` is not a whole number 1–50 (including `?limit=` and a repeated `limit`), or the query has an unknown
parameter. One `details` entry per problem:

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

## GET /api/v1/products/:id

One product by its `id` (the `id` from the list).

**Auth:** public · **Path:** `id` (24 hex characters, a MongoDB ObjectId)

`GET /api/v1/products/6b14f2fc1d089792e64bc894`

**200**: the product, with the same fields as a list item

```json
{
  "id": "6b14f2fc1d089792e64bc894",
  "name": "Steel masala dabba",
  "description": "One steel box for the seven spices you use every day.",
  "pricePaise": 99900,
  "imageUrl": "/images/products/spice-box.jpg",
  "stock": 20,
  "createdAt": "2026-12-06T05:30:36.405Z"
}
```

**404 `NOT_FOUND`** when no product has the id:

```json
{ "error": { "code": "NOT_FOUND", "message": "Product not found", "details": [] } }
```

**400 `VALIDATION_ERROR`** when the id isn't 24 hex characters (e.g. `abc`):

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid path parameters",
    "details": [{ "field": "id", "message": "must be a valid product id" }]
  }
}
```

**Other errors:** `500 INTERNAL_ERROR`, as for the list.

[← API reference](README.md)
