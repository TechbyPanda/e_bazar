# GraphQL in e_bazar: a beginner's guide

This guide grows with the code (milestones M11 and M12). Each part explains the ideas one ticket added, with a query
to try for each. Start the API first (see [Run locally](README.md#run-locally), and seed it so there are
products), then open **http://localhost:4000/graphql** in a browser.

- **Part 1: what GraphQL is, schema and types, a query, a resolver** (this part)
- [Part 2: arguments, variables, errors](#part-2-arguments-variables-and-errors)
- [Part 3: a client, the web app asking for its data](#part-3-a-client-the-web-app-asks-for-its-data)
- [Part 4: pages, single items and changing the schema](#part-4-pages-single-items-and-changing-the-schema)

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
{ "data": { "products": [{ "name": "Kamakshi brass lamp", "pricePaise": 119900 }] } }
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

A **resolver** is the function that supplies a field's value. Ours, in the same file (the part 1 version;
part 2 adds an argument):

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
- This version always returns the newest 20. Choosing how many (`products(limit: 5)`) is part 2.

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

## Part 2: arguments, variables and errors

### Arguments and defaults

A field can take **arguments**, like a function's parameters. The schema now says:

```graphql
type Query {
  products(limit: Int = 20): [Product!]!
}
```

- `limit: Int` declares an argument named `limit` of type `Int`. With no `!` it is optional.
- `= 20` is its **default value**, used when the query leaves it out. So `{ products { id } }` still means
  the newest 20.
- The query passes it in brackets: `{ products(limit: 2) { name } }` returns the two newest.
- GraphQL checks the **type** before any code runs: `products(limit: "two")` or `products(limit: 2.5)` is
  rejected because neither is an `Int`.

The resolver receives the arguments as its **second parameter** (the first, the "parent", is the object the
field belongs to; for `Query` fields there isn't one, so ours ignores it):

```ts
products: async (_parent: unknown, args: { limit?: number | null }) => {
  const result = listProductsQuerySchema.safeParse(args);
  if (!result.success) throw toValidationError(result.error);

  const products = await productsService.listProducts({ limit: result.data.limit });
  return products.map(toGraphqlProduct);
},
```

The **range** (1–50) is a business rule that the `Int` type can't express, so the resolver checks it with
`listProductsQuerySchema`, the same Zod schema `GET /api/v1/products` uses. One rule, two doors: REST and
GraphQL can't drift apart.

### Variables: keeping values out of the query text

Writing values into the query (`products(limit: 2)`) works, but real clients keep the query fixed and send
the values separately as **variables**:

```graphql
query Products($limit: Int) {
  products(limit: $limit) {
    name
  }
}
```

```json
{
  "query": "query Products($limit: Int) { products(limit: $limit) { name } }",
  "variables": { "limit": 2 }
}
```

- `query Products(...)` names the **operation** (`Products`) and declares its variables. A variable always
  starts with `$` and has a type.
- The query text never changes, so it can be stored as a constant, and the values never get pasted into it.
  It's the same idea as parameterised SQL.
- In GraphiQL, variables go in the **Variables** pane under the query, as JSON.

### Errors: the `errors` array, and why the answer is still 200

GraphQL reports problems **in the body**, in an `errors` array next to (or instead of) `data`:

```json
{
  "errors": [
    {
      "message": "limit must be a whole number between 1 and 50",
      "path": ["products"],
      "extensions": { "code": "VALIDATION_ERROR" }
    }
  ],
  "data": null
}
```

- `message` is for people. `path` says which field failed. `extensions` holds anything extra; we put the same
  `code` values REST uses (`errorCodes.ts`), so a client can switch on `VALIDATION_ERROR` either way.
- **Why `200`?** The request reached GraphQL and ran, and one query can ask for several fields, so some can
  succeed while others fail. The HTTP status describes the transport; the `errors` array describes the
  fields. (A query that can't run at all, such as an unknown field, is different: see the status codes in
  part 1.)
- **Why `data: null`?** `products` is declared `[Product!]!`, so it can't be `null`. When its resolver fails,
  GraphQL makes the nearest field that _can_ be `null` null instead. Here that's `data` itself.

A resolver reports an expected problem by throwing a `GraphQLError` with a code:

```ts
new GraphQLError(message, { extensions: { code: ERROR_CODES.VALIDATION_ERROR } });
```

### Error masking: never leak internals

What if something **unexpected** breaks, such as MongoDB going down? The real error message might name hosts,
queries or file paths, which an attacker would love. So the server **masks** it:

```json
{
  "errors": [
    {
      "message": "Something went wrong",
      "path": ["products"],
      "extensions": { "code": "INTERNAL_ERROR" }
    }
  ],
  "data": null
}
```

This happens in `graphql/schema.ts` (`maskedErrors`):

- A `GraphQLError` our resolvers threw on purpose (like the validation one) passes through unchanged.
- Anything else is logged on the server with the full details (`console.error`) and replaced by
  `Something went wrong`, the same message REST's error handler sends.
- Yoga's built-in masking would attach the original message and stack trace in development. Ours never
  does, so what you see locally is what production sends.

### Try it

```graphql
# 1. The two newest
{
  products(limit: 2) {
    name
    createdAt
  }
}

# 2. Out of range: a VALIDATION_ERROR, and data is null
{
  products(limit: 0) {
    name
  }
}

# 3. Wrong type: rejected before the resolver runs
{
  products(limit: "two") {
    name
  }
}

# 4. With a variable: put {"limit": 3} in the Variables pane
query Products($limit: Int) {
  products(limit: $limit) {
    name
  }
}
```

To see masking, stop MongoDB (`docker compose stop`) and run query 1: after a few seconds you get
`Something went wrong`, and the API's terminal shows the real error. `docker compose start` brings it back.

## Part 3: a client, the web app asks for its data

So far you sent queries by hand. Now the web app's home page loads its products through `/graphql` instead of
`GET /api/v1/products`. The code is `apps/web/features/products/products.service.ts`.

> **Since M12:** the home page pages through products, so the service now sends `PRODUCT_PAGE_QUERY`
> (`productPage(page: $page, limit: $limit)`, with the values in `variables`; see parts 2 and 4) and returns
> the page. Everything below still applies; only the query and the returned shape changed.

### A client sends a query

A GraphQL **client** is anything that sends a query over HTTP. It doesn't need a special library: a plain
`fetch` with a `POST` is enough.

```ts
export const PRODUCTS_QUERY =
  "query HomeProducts { products { id name pricePaise imageUrl stock } }";

const response = await fetch(`${env.API_URL}/graphql`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/graphql-response+json",
  },
  body: JSON.stringify({ query: PRODUCTS_QUERY }),
  cache: "no-store",
});
```

- The query is a **constant** with an operation name (`HomeProducts`), so it's easy to find in logs and never
  built by pasting strings together.
- `Accept: application/graphql-response+json` asks for the newer GraphQL-over-HTTP behaviour: a query the
  server can't run answers `400` (see part 1), so `response.ok` catches it.
- This runs on the Next.js server (in a Server Component), like the REST call did. The browser never calls
  the API.

### Picking fields: ask for what the screen shows

The product card shows the image, name, price and an out-of-stock badge. So the query asks for exactly those
fields, plus `id` for React's list key: no `description`, no `createdAt`. That's GraphQL's main promise in
practice. Each screen asks for its own shape, and the response carries nothing the screen won't use.

The TypeScript type says the same thing, so the compiler stops a component from using a field the query
didn't ask for:

```ts
export type ProductSummary = Pick<Product, "id" | "name" | "pricePaise" | "imageUrl" | "stock">;
```

### Reading the answer: check `errors`, not only the status

Part 2 explained that a failed resolver still answers `200`. So a client has two checks, not one:

```ts
if (!response.ok) throw new Error(`POST /graphql failed with status ${response.status}`);

const body = await response.json();
if (body.errors) throw new Error(`products query failed: ...`);
return body.data.products;
```

If the service only checked `response.ok`, a database failure would come back as `data: null` and the page
would crash on `null.products` (or worse, show nothing as if the shop were empty). By throwing, the home page's
existing error state (`We couldn't load products.` + `Try again`) shows, just as with REST.

### Why no client library (yet)

Libraries like **Apollo Client**, **urql** and **Relay** add a cache, loading states in hooks, generated
TypeScript types and more. They're worth it when an app has many queries, or data that changes in the browser
(a cart). Today the web has **one** query, run on the server, so a library would add a dependency and new
concepts for no gain. Revisit when the cart arrives.

### Try it

1. Start everything (`npm run dev` from the repo root, MongoDB up and seeded) and open http://localhost:3000.
   The products load. The API's terminal logs a `POST /graphql` request instead of `GET /api/v1/products`.
2. Paste `PRODUCT_PAGE_QUERY` into GraphiQL, with `{"page": 1, "limit": 12}` in the Variables pane, to see exactly
   what the home page receives.
3. Stop MongoDB (`docker compose stop`) and reload the home page. After a few seconds the products section shows
   `We couldn't load products.` while the banner stays. Start it again and press **Try again**.

## Part 4: pages, single items and changing the schema

M12 adds two queries next to `products`, and retires `products` the GraphQL way.

### An object type for a page

A pager needs more than the products: which page this is, and how many there are. So the answer is its own
**object type**, holding the list and the numbers:

```graphql
type ProductPage {
  items: [Product!]!
  page: Int!
  limit: Int!
  total: Int!
  totalPages: Int!
}

type Query {
  productPage(page: Int = 1, limit: Int = 20): ProductPage!
}
```

Types can contain other types: `items` is a list of `Product`. A query picks fields at every level:

```graphql
{
  productPage(page: 2, limit: 12) {
    totalPages
    items {
      name
    }
  }
}
```

The resolver returns the same page object REST sends (the service builds it once), with `createdAt` turned
into ISO text inside `items`. Bad `page` or `limit` gets the part 2 `VALIDATION_ERROR`, from the same Zod
schema as REST.

### A nullable field for "not found"

```graphql
type Query {
  product(id: ID!): Product
}
```

Two things to notice:

- `id: ID!`: the argument is **required** (`!` on an argument means you must pass it).
- `Product` has **no `!`**: the result can be `null`. That's how GraphQL says "there's no such product":
  `{ "data": { "product": null } }`, with no `errors`. REST uses a `404` status for this, but GraphQL keeps
  `errors` for things that went wrong, and asking about a product that doesn't exist isn't a failure.

The resolver calls the same service as `GET /api/v1/products/:id`. The service throws `NotFoundError` (which
REST turns into a `404`), so the resolver catches **only that** and returns `null`. Any other error, such as the
database being down, still goes to the `errors` array, masked as in part 2. Because `product` can be `null`,
that failure gives `"data": { "product": null }` plus an error, instead of `data: null` as with `products`.

`ID` is opaque in GraphQL, so an id that can't exist (`"abc"`) simply matches nothing: `null` again, not a
validation error.

### Changing a schema without breaking clients: `@deprecated`

REST APIs often add `/v2` for a breaking change. GraphQL avoids versions: clients pick their fields, so
**adding** a field never breaks anyone. To retire one, you **deprecate** it:

```graphql
products(limit: Int = 20): [Product!]! @deprecated(reason: "Use productPage.")
```

- `@deprecated` is a **directive**: an annotation on the schema.
- `products` still works, so the home page keeps loading while it moves to `productPage` (M12 T4).
- GraphiQL shows it struck through with the reason, and editors warn anyone who still uses it.
- Introspection (the schema describing itself) exposes it too:

  ```graphql
  {
    __type(name: "Query") {
      fields(includeDeprecated: true) {
        name
        isDeprecated
        deprecationReason
      }
    }
  }
  ```

- Once no client uses it, it can be removed. That step is a breaking change, made on purpose and announced.

### Try it

```graphql
# 1. Page 2 of 12, with the numbers a pager needs
{
  productPage(page: 2, limit: 12) {
    page
    totalPages
    total
    items {
      name
    }
  }
}

# 2. One product: copy an id from query 1 (ask for items { id name })
query Product($id: ID!) {
  product(id: $id) {
    name
    pricePaise
    stock
    description
  }
}

# 3. No such product: null, and no errors
{
  product(id: "000000000000000000000000") {
    name
  }
}

# 4. Page 0: the validation error from part 2
{
  productPage(page: 0) {
    total
  }
}
```

In GraphiQL's Docs panel, open `Query`: `products` is struck through, with "Use productPage." as the reason.
