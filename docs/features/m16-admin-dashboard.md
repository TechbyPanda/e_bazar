# M16 — Admin dashboard

Status: draft (after M15)
Requested: 2026-12-28 · "a user can add stock and new products … only one user, which has the admin role … create a proper dashboard"

Mode: careful for stock and access; fast for the rest.

## Goal

The admin runs the shop from `/admin`: adds products and stock, moves orders along, and sees how the shop is doing,
without touching the database.

## Outcomes (what the user checks)

- [ ] Guests are sent to sign in; customers get a "not found" page at every `/admin` address, and the API refuses them
- [ ] `/admin` shows orders, sales, products, customers, and which products are running low
- [ ] The admin adds a product and it appears in the shop straight away; bad input shows a message next to the field
- [ ] `Add stock` changes the number correctly even if someone buys at the same moment; stock never goes below 0
- [ ] A hidden product leaves the shop, search and carts, but old orders still show it
- [ ] An order moves placed → shipped → delivered, never backwards; the buyer sees the status on their order page
- [ ] Customers are listed with their number of orders; no password data ever leaves the API

## API contract

All need the admin role (`UNAUTHENTICATED`, `FORBIDDEN`). Lists are paged like `productPage`.

```graphql
type Query {
  adminSummary: AdminSummary! # orderCount, salesPaise, productCount, customerCount, lowStock: [Product!]!
  adminProducts(page: Int = 1, search: String): AdminProductPage! # includes hidden products
  adminOrders(page: Int = 1, status: OrderStatus): OrderPage!
  adminCustomers(page: Int = 1): CustomerPage!
}
type Mutation {
  createProduct(input: ProductInput!): Product! # name, description, pricePaise, imageUrl, stock
  updateProduct(id: ID!, input: ProductDetailsInput!): Product! # everything except stock
  adjustStock(id: ID!, change: Int!): Product! # +20 or -3
  setProductHidden(id: ID!, isHidden: Boolean!): Product!
  advanceOrder(id: ID!, to: OrderStatus!): Order!
}
```

## Screens

```
┌ Chowkly admin ─────────────────────────── Back to shop ┐
│ Overview  Products  Orders  Customers                  │
│ [Orders 42] [Sales ₹38,200] [Products 31] [Customers 9]│
│ Running low                                            │
│   Jute doormat            0 left        [Add stock]    │
└────────────────────────────────────────────────────────┘
```

- **Products:** search box, `Add product`, table: picture, name, price, stock, `Hidden` badge, `Edit` · `Add stock` · `Hide`.
- **Add / edit product:** name, description, price in ₹, image link with a preview, stock (new products only).
- **Orders:** filter by status; table: date, customer, items, total, status, and one button for the next step.
- **Customers:** name, email, joined, number of orders. Read-only.
- On a phone, tables become stacked cards. Every list has loading, empty and error states.

## Data changes

- `products`: `isHidden` (default false). `orders`: status also `shipped` and `delivered`.

## Out of scope (→ docs/later.md)

- Uploading pictures, deleting products, cancelling or refunding orders, charts, several admins, many sellers (M17)

## Decisions

- **Hide, don't delete:** past orders and carts point at products.
- **Stock is changed by an amount, not overwritten.** Typing a new total could wipe out a sale made a second earlier.
- **Low stock** means 5 or fewer.
- **Sales** adds up every order that was placed; nothing can be cancelled yet.
- **Picture links must start with `https://`.** Hosts we haven't approved are shown without Next.js image resizing, so our
  server never fetches unknown addresses.
- **Customers see "not found" at `/admin`,** so the page doesn't reveal itself.

## Open questions

- None

## Tickets

### T1 — Add and manage products and stock

- **Status:** todo · **Skill:** node-ts + react-ts
- **Goal:** the admin lists, adds, edits, restocks and hides products.
- **Where:** `modules/products/`, `app/admin/`, `features/admin/` (new)
- **Follow:** `decrementStock` (atomic update), `CheckoutForm`
- **Done when:** outcomes 1 and 3–5 work, with tests for access, stock and hidden products

### T2 — Manage orders

- **Status:** todo · **Skill:** node-ts + react-ts
- **Goal:** the admin moves orders along and the buyer sees the status.
- **Where:** `modules/orders/`, `features/admin/`, `features/orders/`
- **Follow:** `modules/orders/orders.repository.ts`
- **Done when:** outcome 6 works, with a test that an order can't go backwards

### T3 — Overview and customers

- **Status:** todo · **Skill:** node-ts + react-ts
- **Goal:** the first admin page shows the numbers, what is running low, and the customer list.
- **Where:** `modules/admin/` (new, read-only), `features/admin/`
- **Follow:** `modules/products/products.service.ts` (parallel reads)
- **Done when:** outcomes 2 and 7 work, with a test for the sales total

## Changelog
