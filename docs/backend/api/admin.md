# Admin

GraphQL only (`POST /graphql`). Every operation here needs an admin (`Authorization: Bearer <token>`, see
[auth.md](auth.md)): a guest gets `UNAUTHENTICATED`, every other role `FORBIDDEN` (except `salesReport`). Code: `modules/products/products.admin.graphql.ts`,
`modules/orders/orders.admin.graphql.ts`, `modules/coupons/`, `modules/giftCards/`, `modules/stores/`, `modules/accounts/`, `modules/admin/`.

## Queries

| Query            | Arguments                                       | Answers                                                                                                                                                        |
| ---------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `adminSummary`   | none                                            | `orderCount`, `salesPaise` (a `Float`: it can outgrow `Int`), `productCount` (without hidden ones), `customerCount`, `lowStock` (5 units or fewer, at most 10) |
| `adminProducts`  | `page`, `limit`, `search`                       | A page of `AdminProduct`, hidden ones included                                                                                                                 |
| `adminProduct`   | `id`                                            | `AdminProduct`, or null                                                                                                                                        |
| `adminOrders`    | `page`, `limit`, `status`, `channel`, `storeId` | A page of everyone's `Order`s, newest first. `channel`: `ONLINE` or `STORE`; `storeId`: one store's                                                            |
| `adminCustomers` | `page`, `limit`                                 | A page of customers with `orderCount`; never a password hash                                                                                                   |
| `stores`         | none                                            | Every store by name: `isActive`, the `email` its staff sign in with and that account's `loginId`                                                               |
| `coupons`        | none                                            | Every coupon, newest first, with `usedCount`                                                                                                                   |
| `giftCards`      | none                                            | Every gift card, newest first: `last4`, what is left, whose it is. Never the code                                                                              |
| `analyticsUsers` | none                                            | The accounts with the analytics role                                                                                                                           |
| `salesReport`    | `days`: 7, 30 (default) or 90                   | Also for the `ANALYTICS` role. Total, orders, average; sales per day, per place (online and each store) and the 5 products with the most units sold            |

Paging is the same as `productPage`: `page` from 1, `limit` 1–50 (default 20).

## Mutations

| Mutation              | Arguments                                                   | Rules                                                                                                                                                                                                  |
| --------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `createProduct`       | `input: { name, description, pricePaise, imageUrl, stock }` | name 1–120 characters; description up to 2000; price 1–10000000 paise (₹1,00,000); `imageUrl` starts with `https://` or is one of the shop's own photos (`/images/products/<name>.jpg`); stock 0–10000 |
| `updateProduct`       | `id`, the same `input` without `stock`                      | `NOT_FOUND` for an unknown id                                                                                                                                                                          |
| `adjustStock`         | `id`, `change`                                              | Adds to the current stock (`20`, `-3`); `VALIDATION_ERROR` when it would go below 0                                                                                                                    |
| `setProductHidden`    | `id`, `isHidden`                                            | A hidden product leaves the shop, search and carts; past orders keep it                                                                                                                                |
| `advanceOrder`        | `id`, `to`                                                  | `placed` → `shipped` → `delivered`, one step; anything else is a `VALIDATION_ERROR`                                                                                                                    |
| `createStore`         | `input: { name, email, password }`                          | Makes the store and its login together; the name must be new (`VALIDATION_ERROR`), the email too (`EMAIL_TAKEN`)                                                                                       |
| `setStoreActive`      | `id`, `isActive`                                            | `false` signs the store out at once and refuses its login (`ACCOUNT_DISABLED`); its orders stay                                                                                                        |
| `createCoupon`        | `input: { code, kind, percent or amountPaise, … }`          | code 3–12 letters or digits, saved in capitals, new; `kind`: `MAIN` or `EXTRA`; percent 1–50; optional `maxDiscountPaise` (only with percent), `minOrderPaise`, `startsAt`, `endsAt`, `maxUses`        |
| `setCouponActive`     | `id`, `isActive`                                            | A coupon that is off stops working in open carts too; past orders keep their discount                                                                                                                  |
| `createGiftCard`      | `input: { amountPaise, customerEmail, expiresAt }`          | ₹1 to ₹10,000; the email must be a customer's. Answers the `code` this once                                                                                                                            |
| `setGiftCardActive`   | `id`, `isActive`                                            | A card that is off can't pay; its money stays on it                                                                                                                                                    |
| `createAnalyticsUser` | the same `input`                                            | An account with the role `ANALYTICS`                                                                                                                                                                   |
| `createCustomer`      | `input: { name, email, password }`                          | A customer account, with the same rules as `signUp`; signs nobody in. `EMAIL_TAKEN`                                                                                                                    |
| `setUserPassword`     | `id`, `password`                                            | A new password (8–128 characters) for a customer, store login or analytics account. Ends its sign-ins: a page that is open works for up to 15 minutes more. `NOT_FOUND` for an unknown id or an admin  |

## Try it

After the seed, sign in as `admin@example.com` (password `chowkly-demo`) and use the token:

```bash
curl localhost:4000/graphql -H "Content-Type: application/json" -H "Authorization: Bearer <token>" -d '{"query":"{ adminSummary { orderCount salesPaise lowStock { name stock } } }"}'
```

## How it works

- **Sales report** (`modules/analytics`): the totals, days and places are added up from the same rows, so they always agree. A
  day is an Indian day (it starts at 18:30 UTC), whatever the server's time zone. It never names a customer.
  Sales are after discounts; the sales of a single product are before them, because a coupon belongs to the whole order.
- **Passwords** can be replaced, never read: only a one-way hash is stored.
- **Stock** changes with one conditional `$inc`, so a sale at the same moment is never overwritten.
- **Order status** changes only if the order still has the previous status, so two open tabs can't both move it.
- **Carts:** reading a cart takes out products that are no longer in the shop. If one is hidden while the shopper is at
  checkout, `placeOrder` refuses once with a message, and the next try orders the rest.

## GET /api/v1/admin/orders/export

Orders as a CSV file (`text/csv`, UTF-8 with a mark so Excel shows ₹ and Hindi), newest first. Sent while the orders are being read,
so a large export doesn't fill the memory.

- **Query:** `status`, `channel` and `storeId`, as in `adminOrders`. No paging: it is every matching order.
- **Lines:** the column names, then exactly one line per order. Line breaks inside an address become spaces.
- **Amounts** are plain rupees (`1499.00`), dates are Indian time (`2026-12-29 01:30`).
- **Formulas:** a cell that starts with `=`, `+`, `-` or `@` gets a `'` in front, so Excel shows it instead of running it.
- **Errors:** 401 `UNAUTHENTICATED`, 403 `FORBIDDEN`, 400 `VALIDATION_ERROR` for an unknown filter. If reading fails half-way, the
  connection breaks: don't keep that file.
