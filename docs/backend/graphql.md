# GraphQL in e_bazar: a beginner's guide

This guide grows with the code (milestone M11). Each part explains the ideas one ticket added, with a query
to try for each. Start the API first (see [Run locally](README.md#run-locally), and seed it so there are
products), then open **http://localhost:4000/graphql** in a browser.

- **Part 1: what GraphQL is, schema and types, a query, a resolver** (this part)
- Part 2: arguments, variables, errors (coming in T2)
- Part 3: a client, the web app asking for its data (coming in T3)

## Part 1: your first query

### What GraphQL is, compared with REST

With **REST** the server decides the shape. Each URL returns a fixed response: `GET /api/v1/products` always
sends every field of every product, whether the caller needs it or not.

With **GraphQL** there is **one URL** (`/graphql`). The caller sends a **query** that says exactly which
fields it wants, and the response has that shape and nothing more:

```graphql
{
  products {
    name
    pricePaise
  }
}
```

```json
{ "data": { "products": [{ "name": "Jute doormat", "pricePaise": 44900 }] } }
```

Both APIs read the same data through the same service; GraphQL is just another door into it. REST stays
in place, and you can compare them side by side.

|                      | REST                                  | GraphQL                                                            |
| -------------------- | ------------------------------------- | ------------------------------------------------------------------ |
| URLs                 | One per resource (`/api/v1/products`) | One for everything (`/graphql`)                                    |
| Who picks the fields | The server                            | The caller, in each query                                          |
| Describing the API   | Docs written by hand                  | A **schema** the server checks every query against                 |
| Usual method         | `GET`, `POST`, `PATCH`, `DELETE`      | `POST` with the query as JSON (`GET ?query=` also works for reads) |

### The schema: what can be asked

The **schema** is the API's contract, written in GraphQL's Schema Definition Language (**SDL**). Ours is in
`apps/api/src/modules/products/products.graphql.ts`:

```graphql
type Product {
  id: ID!
  name: String!
  description: String!
  pricePaise: Int!
  imageUrl: String!
  stock: Int!
  createdAt: String!
}

type Query {
  products: [Product!]!
}
```

How to read it:

- **`type Product`**: an **object type**, a thing with named fields. Each field has a type.
- **Scalar types** are the leaves, plain values: `String`, `Int` (whole number), `Float`, `Boolean`, and
  `ID` (a unique identifier, sent as a string; here the MongoDB `_id`).
- **`!`** means **non-null**: the field always has a value. `name: String!` never comes back as `null`.
- **`[ ]`** means a **list**. `[Product!]!` reads from the inside out: a list of products, no item in it is
  `null` (`Product!`), and the list itself is never `null` (the outer `!`). An empty list `[]` is still fine.
- **`type Query`** is special: its fields are the **entry points**, the things a query can start from. We
  have one, `products`.
- Text in `"quotes"` above a field is its **description**. GraphiQL shows it as documentation.

`createdAt` is a `String` holding ISO 8601 time (`"2026-12-06T04:01:07.601Z"`), the same as REST.

### A query: asking for data

A query mirrors the schema's shape. Start at a `Query` field, then pick fields inside it:

```graphql
{
  products {
    id
    name
  }
}
```

- You **must** pick fields of an object type. `{ products }` alone is an error, because GraphQL never
  guesses which fields you want.
- You **only** get what you ask for. Leave out `description` and it isn't sent at all.
- Asking for a field the schema doesn't have, such as `{ products { colour } }`, is rejected **before any
  code runs**: `Cannot query field "colour" on type "Product".` That is the schema check doing its job.

### A resolver: the code behind a field

A **resolver** is the function that supplies a field's value. Ours, in the same file:

```ts
export const resolvers = {
  Query: {
    products: async () => {
      const products = await productsService.listProducts({ limit: DEFAULT_LIMIT });
      return products.map(toGraphqlProduct);
    },
  },
};
```

- The resolver map mirrors the schema: `resolvers.Query.products` answers the `Query.products` field.
- It does what a REST controller does: call one service function and shape the result. Here, shaping means
  turning `createdAt` from a `Date` into ISO text.
- It returns **whole** products. GraphQL then keeps only the fields the query asked for. `Product`'s
  fields have no resolvers of their own, so GraphQL uses the default resolver for each, which reads the
  property with the same name (`product.name` for `name`).
- For now it always returns the newest 20. Choosing how many (`products(limit: 5)`) is part 2.

### How a request flows in this API

```
POST /graphql  { "query": "{ products { id name } }" }
  → express.json        parses the body (Yoga accepts the already-parsed body)
  → Yoga (app.ts mounts it at /graphql, before notFound)
      1. parse      the query text → a tree; bad syntax → error
      2. validate   the tree against the schema; unknown field → error, nothing runs
      3. execute    call resolvers: Query.products → productsService → productsRepository → MongoDB
      4. respond    { "data": { ... } } shaped like the query
```

**GraphQL Yoga** (`graphql-yoga`) is the server library. It handles HTTP, runs those four steps with the
`graphql` package, and serves GraphiQL. The files:

| File                                   | Job                                                                    |
| -------------------------------------- | ---------------------------------------------------------------------- |
| `modules/products/products.graphql.ts` | The products module's type definitions (`typeDefs`) and `resolvers`    |
| `graphql/schema.ts`                    | Joins every module's parts into one schema and creates the Yoga server |
| `app.ts`                               | `app.use("/graphql", yoga)`, next to the REST routers                  |

**Status codes.** A query that runs answers `200`. A query that can't run (bad syntax, unknown field) has
an `errors` array and no `data`. Its status depends on the `Accept` header the client sends:
`application/graphql-response+json` → `400`, while `application/json` (or no `Accept`) → `200`, so older
clients still read the errors. This is the GraphQL-over-HTTP rule, and the tests check both.

### Try it in GraphiQL

**GraphiQL** is a page for writing and running queries in the browser, served at
http://localhost:4000/graphql in development (production doesn't serve it).

1. Type a query in the left pane and press the ▶ button (or Ctrl+Enter). The result appears on the right.
2. Press **Ctrl+Space** inside the braces for autocomplete. It knows the schema.
3. Open the **Docs** panel (book icon) to browse `Query` → `products` → `Product` with the descriptions.

Queries to try:

```graphql
# 1. Just names: compare with GET /api/v1/products, which sends everything
{
  products {
    name
  }
}

# 2. What a product card needs
{
  products {
    id
    name
    pricePaise
    imageUrl
    stock
  }
}

# 3. A field that doesn't exist: an error, and the resolver never runs
{
  products {
    colour
  }
}

# 4. Forgetting to pick fields: an error too
{
  products
}
```

From a terminal:

```sh
curl -X POST localhost:4000/graphql -H "content-type: application/json" \
  -d '{"query":"{ products { name pricePaise } }"}'

curl "localhost:4000/graphql?query=%7Bproducts%7Bname%7D%7D"   # GET works for queries too
```
