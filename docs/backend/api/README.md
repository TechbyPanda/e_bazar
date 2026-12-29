# API reference

The contract of `apps/api`, written from the code. One file per resource; this page has the
conventions every endpoint shares. If these docs and the code disagree, the code wins and
the docs get fixed in the same change.

- **Base URL (local):** `http://localhost:4000` (port from the `PORT` setting)
- **Format:** JSON in, JSON out. Request bodies need `Content-Type: application/json` and are limited
  to 100 KB.
- **Versioning:** feature endpoints live under `/api/v1`. Infrastructure endpoints (`/health`, `/ready`)
  are unversioned.
- **Auth:** `Authorization: Bearer <accessToken>`, from `signIn`, `signUp` or `refreshSession` ([auth.md](auth.md)). A missing,
  wrong or expired token means a guest.
- **GraphQL** (`/graphql`) answers errors in GraphQL's `errors` array instead of the shape below, with the
  same codes in `extensions.code`: see [graphql.md](graphql.md#errors).

## Errors

Every error, from any endpoint, has the same shape:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Route GET /nope not found",
    "details": []
  }
}
```

- `code`: stable, for code to switch on. Never changes meaning.
- `message`: for people; may change wording.
- `details`: per-field problems (`[{ "field": "...", "message": "..." }]`) for validation errors, else `[]`.

| Status | Code                    | When                                                                                         | Message                                                               |
| ------ | ----------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 400    | `VALIDATION_ERROR`      | Query or path has a bad value, or the query an unknown parameter; `details` lists each field | `Invalid query` / `Invalid path parameters`                           |
| 400    | `VALIDATION_ERROR`      | The address can't be read, e.g. `/products/%zz`                                              | `The address is not valid`                                            |
| 415    | `VALIDATION_ERROR`      | The body uses an unknown character set                                                       | `Request body must be UTF-8`                                          |
| 400    | `INVALID_JSON`          | Body is not valid JSON                                                                       | `Request body is not valid JSON`                                      |
| 401    | `UNAUTHENTICATED`       | (GraphQL) The operation needs a signed-in user                                               | `Sign in required`                                                    |
| 403    | `FORBIDDEN`             | (GraphQL) The operation is only for another role                                             | `Only an admin can do this`                                           |
| 401    | `INVALID_CREDENTIALS`   | (GraphQL) `signIn`: no account with this email, or a wrong password                          | `Wrong email or password`                                             |
| 403    | `ACCOUNT_DISABLED`      | (GraphQL) `signIn`: the right password, but the admin turned this account off                | `This account is turned off. Ask the shop's admin.`                   |
| 409    | `EMAIL_TAKEN`           | (GraphQL) `signUp`: the email has an account                                                 | `An account with this email already exists`                           |
| 404    | `NOT_FOUND`             | No route matches the method and path; or the resource doesn't exist                          | `Route <METHOD> <path> not found` / e.g. `Product not found`          |
| 413    | `PAYLOAD_TOO_LARGE`     | Body is over 100 KB                                                                          | `Request body is too large`                                           |
| 409    | `OUT_OF_STOCK`          | (GraphQL) Cart or order quantity above the stock                                             | e.g. `Only 2 left of Tote`                                            |
| 409    | `WALK_IN_REQUIRED`      | (GraphQL) Store staff use the cart without an open walk-in of their store                    | `Add or choose a walk-in customer first`                              |
| 409    | `COUPON_INVALID`        | (GraphQL) The coupon can't be used; the message says why                                     | `This coupon has expired`                                             |
| 409    | `COUPON_NOT_COMBINABLE` | (GraphQL) The cart already has a main coupon                                                 | `Only one main coupon fits on an order. Use B instead of A?`          |
| 409    | `GIFT_CARD_INVALID`     | (GraphQL) The gift card can't be used; the message says why                                  | `This gift card has no money left`                                    |
| 409    | `PRICE_CHANGED`         | (GraphQL) The amount to pay changed since the buyer saw it                                   | `The amount to pay is now ₹1,000.00. Check your order and try again.` |
| 502    | `PAYMENT_GATEWAY_ERROR` | (GraphQL) The payment gateway doesn't answer                                                 | `We couldn't reach …. Try again, or choose another way to pay.`       |
| 400    | `EMPTY_CART`            | (GraphQL) Place order with an empty cart                                                     | `Your cart is empty`                                                  |
| 500    | `INTERNAL_ERROR`        | Anything unexpected; the real error is only logged                                           | `Something went wrong`                                                |
| 503    | `NOT_READY`             | The database is not reachable (from `/ready`)                                                | `Database is not reachable`                                           |

The body is parsed before routing, so a broken or oversized body gets 400 / 413 on any path, even one that
doesn't exist.

## Endpoints

| Method | Path                                | Purpose                                                                                                                                                                                  | Auth        | Docs                                                        |
| ------ | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------- |
| GET    | `/health`                           | Liveness: the process is up                                                                                                                                                              | public      | [health.md](health.md#get-health)                           |
| GET    | `/ready`                            | Readiness: MongoDB is connected                                                                                                                                                          | public      | [health.md](health.md#get-ready)                            |
| GET    | `/api/v1/products`                  | Newest products, paged (`page`; `limit` default 20, max 50)                                                                                                                              | public      | [products.md](products.md#get-apiv1products)                |
| GET    | `/api/v1/products/:id`              | One product; 404 when unknown                                                                                                                                                            | public      | [products.md](products.md#get-apiv1productsid)              |
| GET    | `/api/v1/orders/:id/invoice`        | The invoice as a PDF                                                                                                                                                                     | signed in   | [cart-orders.md](cart-orders.md#get-apiv1ordersidinvoice)   |
| GET    | `/api/v1/admin/orders/export`       | Orders as a CSV file                                                                                                                                                                     | admin       | [admin.md](admin.md#get-apiv1adminordersexport)             |
| POST   | `/graphql`                          | GraphQL: `productPage` (with `search`), `product(id)`, `products` (deprecated); `GET ?query=` too                                                                                        | public      | [graphql.md](graphql.md#post-graphql)                       |
| POST   | `/graphql`                          | Accounts: `signUp`, `signIn`, `signOut`, `me`                                                                                                                                            | public      | [auth.md](auth.md)                                          |
| POST   | `/graphql`                          | Cart, checkout, orders: `cart`, `order(id)`, `myOrders`, `addToCart`, `updateCartItem`, `removeFromCart`, `applyCoupon`, `removeCoupon`, `applyGiftCard`, `removeGiftCard`, `placeOrder` | signed in   | [cart-orders.md](cart-orders.md)                            |
| POST   | `/graphql`                          | Payments: `paymentMethods`, `startedPayment`, `startPayment`, `confirmPayment`, `payWithCash`, `finishDemoPayment`                                                                       | signed in   | [payments.md](payments.md)                                  |
| POST   | `/api/v1/payments/:gateway/webhook` | Messages from a payment gateway                                                                                                                                                          | signature   | [payments.md](payments.md#post-apiv1paymentsgatewaywebhook) |
| POST   | `/graphql`                          | Walk-ins: `walkIns`, `openWalkIn`, `closeWalkIn`, `placeStoreOrder`                                                                                                                      | store staff | [cart-orders.md](cart-orders.md#walk-ins-store-staff)       |
| POST   | `/graphql`                          | Admin: products and stock, orders, coupons, gift cards, customers, stores, summary                                                                                                       | admin       | [admin.md](admin.md)                                        |

Adding a resource: create `<resource>.md` (format in
[`.claude/skills/DOCUMENTING.md`](../../../.claude/skills/DOCUMENTING.md)) and add its rows here.
