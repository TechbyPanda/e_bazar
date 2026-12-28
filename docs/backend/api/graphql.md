# GraphQL

One endpoint for GraphQL queries, next to the REST endpoints, reading the same data through the same
services. Code: `apps/api/src/graphql/schema.ts` (schema, Yoga server, error masking) and
`apps/api/src/modules/products/products.graphql.ts` (types and resolvers). A beginner's walkthrough:
[GraphQL guide](../graphql.md).

## POST /graphql

Runs a GraphQL query. `GET /graphql?query=...` also works for queries. In development, opening the URL in a
browser serves GraphiQL (a page for writing and running queries); production doesn't serve it.

**Auth:** public · **Body:** `{ "query": "<GraphQL query>", "variables": { ... } }` (`variables` optional)

### Schema

```graphql
type Product {
  id: ID!
  name: String!
  description: String!
  "Price in paise, a whole number (44900 = ₹449.00)."
  pricePaise: Int!
  imageUrl: String!
  "Units available; 0 means out of stock."
  stock: Int!
  "ISO 8601, UTC."
  createdAt: String!
}

type ProductPage {
  items: [Product!]!
  page: Int!
  limit: Int!
  "Number of products in the whole list, or matching the search."
  total: Int!
  "ceil(total / limit); 0 when there are no products."
  totalPages: Int!
}

type Query {
  "Newest first. limit: 1–50, default 20 (same rules as GET /api/v1/products)."
  products(limit: Int = 20): [Product!]! @deprecated(reason: "Use productPage.")
  "Newest first. page ≥ 1 (default 1), limit 1–50 (default 20). search: only products whose name contains it (at most 100 characters)."
  productPage(page: Int = 1, limit: Int = 20, search: String): ProductPage!
  "null when no product has this id (including ids that can't exist)."
  product(id: ID!): Product
}
```

### productPage

One page of the newest-first list, with the totals for a pager. Same rules and results as
`GET /api/v1/products?page=&limit=`.

```json
{
  "query": "query Page($page: Int, $limit: Int) { productPage(page: $page, limit: $limit) { page limit total totalPages items { id name } } }",
  "variables": { "page": 3, "limit": 12 }
}
```

**200**

```json
{
  "data": {
    "productPage": {
      "page": 3,
      "limit": 12,
      "total": 30,
      "totalPages": 3,
      "items": [{ "id": "6b14f2fc1d089792e64bc87e", "name": "Kolhapuri leather sandals" }]
    }
  }
}
```

A page past the end → `items: []` with the real `total` and `totalPages`. No products → `total: 0`,
`totalPages: 0`.

`search` (optional, GraphQL only) keeps the products whose name contains it, ignoring letter case; `total` and
`totalPages` then count the matches. It is trimmed; missing, `null` and blank all mean no search. Characters
like `.` and `(` are matched as plain text.

```json
{
  "query": "query Search($search: String) { productPage(search: $search) { total items { name } } }",
  "variables": { "search": "wooden" }
}
```

`VALIDATION_ERROR`: more than 100 characters (`search must be text of at most 100 characters`) or a null
character (`search must not contain null characters`).

### product

One product by id.

```json
{
  "query": "query Product($id: ID!) { product(id: $id) { name pricePaise stock } }",
  "variables": { "id": "6b14f2fc1d089792e64bc894" }
}
```

**200**: `{ "data": { "product": { "name": "Steel masala dabba", "pricePaise": 99900, "stock": 20 } } }`

No product has the id, or the id can't exist (e.g. `"abc"`) → `{ "data": { "product": null } }` with no
`errors`. (REST answers `404` / `400` for the same cases.)

### products (deprecated)

Use `productPage`. Kept so existing queries keep working. Newest products first (products created at the same moment: highest `id` first). Only the fields asked for
are returned.

```json
{
  "query": "query Products($limit: Int) { products(limit: $limit) { id name pricePaise } }",
  "variables": { "limit": 2 }
}
```

**200**

```json
{
  "data": {
    "products": [
      { "id": "6b0ee4840b10baf6ce47b329", "name": "Kamakshi brass lamp", "pricePaise": 119900 },
      { "id": "6b0ee4840b10baf6ce47b32a", "name": "Steel masala dabba", "pricePaise": 99900 }
    ]
  }
}
```

No products → `{ "data": { "products": [] } }`.

### Errors

GraphQL errors use GraphQL's own shape: an `errors` array, not the REST `{ "error": { ... } }` shape. The
same codes from the [error table](README.md#errors) go in `extensions.code`.

**200, `VALIDATION_ERROR`:** `limit` outside 1–50 (e.g. `0`, `51`, or an explicit `null`), or `page` below 1
(`page must be a whole number of 1 or more`). Nothing is read.

```json
{
  "errors": [
    {
      "message": "limit must be a whole number between 1 and 50",
      "locations": [{ "line": 1, "column": 3 }],
      "path": ["products"],
      "extensions": { "code": "VALIDATION_ERROR" }
    }
  ],
  "data": null
}
```

**200, `INTERNAL_ERROR`:** anything unexpected (e.g. the database fails). The real error is only logged on the
server; the response never contains it, in development too. If MongoDB is down, the request waits up to
about 10 s before failing.

```json
{
  "errors": [
    {
      "message": "Something went wrong",
      "locations": [{ "line": 1, "column": 3 }],
      "path": ["products"],
      "extensions": { "code": "INTERNAL_ERROR" }
    }
  ],
  "data": null
}
```

**A query that can't run** (broken syntax, a field or argument that doesn't exist, a value of the wrong type
such as `limit: "two"`): `errors` and no `data`, with `extensions.code` `GRAPHQL_VALIDATION_FAILED` (or
`GRAPHQL_PARSE_FAILED` for syntax). The status follows GraphQL over HTTP: `400` when the request sends
`Accept: application/graphql-response+json`, `200` for `application/json` or no `Accept`.

```json
{
  "errors": [
    {
      "message": "Cannot query field \"colour\" on type \"Product\".",
      "locations": [{ "line": 1, "column": 14 }],
      "extensions": { "code": "GRAPHQL_VALIDATION_FAILED" }
    }
  ]
}
```

[← API reference](README.md)
