# M22 — Stores, walk-ins and the analytics role

Status: approved
Requested: 2026-12-28 · "analytics role where we can show sales … store staff role … they create a walk-in, then add to cart … segregate orders created by user and orders created by store staff"

## Goal

Staff in a physical store sell to walk-in customers through the same shop. Admin and analytics can see what was sold online
and what was sold in each store.

## Outcomes (what the user checks)

- [x] The admin creates a store (`Mumbai`) with its login email and password, and an analytics account.
- [x] Signed in as a store, `Add to cart` first asks for a walk-in: the customer's name and phone.
- [x] A store can have several walk-ins open and switch between them. Each has its own cart, and the button says whose:
      `Add to Ravi's cart`.
- [x] A walk-in ends when its order is placed, or when staff close it because the customer left. Its cart can't be used again.
- [x] A store can't open or change another store's walk-ins.
- [x] `/admin/orders` shows `Online` or the store's name on each order, and can filter by it.
- [x] `/analytics` shows sales, number of orders and average order for 7, 30 or 90 days, split into online and each store, with
      sales per day and the best-selling products.
- [x] Analytics can't open `/admin`, and store staff can open neither. The API refuses them too.

## API contract

- `Role` gains `STORE_STAFF` and `ANALYTICS`. Sign-up still only makes customers.
- Admin: `stores`, `createStore(input)`, `setStoreActive(id, isActive)`, `createAnalyticsUser(input)`.
- Store staff: `walkIns` (open ones), `openWalkIn(input: { name, phone })`, `closeWalkIn(id)`.
- Cart and `placeOrder` act on the walk-in named in the `Walk-In-Id` header when the user is store staff. Missing, closed or
  another store's → `WALK_IN_REQUIRED`.
- `Order` gains `channel` (`ONLINE` | `STORE`) and `store { id name }`. `adminOrders` gains `channel` and `storeId`.
- `salesReport(days: 7 | 30 | 90)`: analytics and admin.

## Screens

- **Guest, customer:** no change.
- **Store staff:** the normal shop. The header shows `Serving Ravi` with a menu: switch, new walk-in, close walk-in. With nobody
  being served it says `New walk-in`. It earns its place there because staff use it for every sale. Checkout has no address:
  the customer takes the goods. `/orders` lists this store's orders.
- **Admin:** `Stores` in the admin menu: list, add, turn off.
- **Analytics:** `/analytics`, opened from the profile page and right after signing in. Read only. Admin can open it too.
- **Empty and error states:** no walk-ins, no stores, no sales in this period.

## Data changes

- `stores`: `name`, `isActive`. `users.storeId` for store logins.
- `walkins`: `storeId`, `name`, `phone`, `status` (`open` | `ordered` | `closed`), `orderId`.
- `carts`: belong to a user **or** a walk-in, one cart each.
- `orders`: `channel`, `storeId`, `walkInId`. Orders from before count as online.

## Out of scope (→ docs/later.md)

- Stock per store: all stores and the website share one stock number.
- A login per staff member, shifts, returns in the store.
- Linking a walk-in to an online account with the same phone number: anyone could type any number.
- Closing forgotten walk-ins automatically.

## Decisions

- **The role decides, not the look of the email.** The admin links a login to a store. Guessing from the address would let
  anyone who picks a similar one act as a store.
- **One login per store,** as asked. So an order shows which store sold it, not which person.
- **The current walk-in is a cookie on that device,** and the API checks on every request that it's open and belongs to that
  store. So two tills can serve different people.
- **Store orders start as `delivered`** and are paid at the counter (cash, or the store's own card/UPI machine).
- **Turning a store off** signs it out and keeps its orders.
- **Analytics sees numbers only,** never customers' names, phones or addresses.

## Tickets

### T1 — The admin creates stores and logins

- **Status:** done
- **Skill:** node-ts + react-ts
- **Goal:** A store and an analytics account can sign in, and each sees only its own area.
- **Where:** `modules/stores/*`, `modules/users/*`, web `app/admin/stores`, `features/admin`
- **Follow:** `modules/products/products.admin.graphql.ts`, `app/admin/products`
- **Done when:** outcomes 1 and 8; every admin operation tested as each new role

### T2 — Walk-ins and selling in the store

- **Status:** done
- **Skill:** node-ts + react-ts
- **Goal:** Staff open a walk-in, fill its cart and place the order.
- **Where:** `modules/walkIns/*`, `modules/cart/*`, `modules/orders/*`, `graphql/context.ts`, web `features/walkIns`, `Navbar`,
  `AddToCartButton`, `app/checkout`
- **Follow:** `modules/cart/*`, `AccountMenu`
- **Done when:** outcomes 2–5; tests for another store's walk-in, a closed one, and no walk-in

### T3 — Online and store orders apart

- **Status:** done
- **Skill:** node-ts + react-ts
- **Goal:** The admin sees where each order came from and filters by it.
- **Where:** `modules/orders/*`, web `app/admin/orders`, `OrderTable`, `OrderFilter`
- **Follow:** the status filter
- **Done when:** outcome 6

### T4 — Analytics dashboard

- **Status:** done
- **Skill:** node-ts + react-ts (+ `dataviz`)
- **Goal:** Someone with the analytics role understands the sales at a glance.
- **Where:** `modules/analytics/*`, web `app/analytics`, `features/analytics`
- **Follow:** `modules/admin/*`, `Overview`
- **Done when:** outcomes 7–8; tests that the parts add up to the total and that days follow Indian time

### T5 — Demo data to show the shop with

- **Status:** done
- **Skill:** node-ts
- **Goal:** After `npm run seed`, the shop looks used: several customers and staff accounts, and three months of orders.
- **Where:** `apps/api/src/db/*`
- **Follow:** `db/seed.ts`
- **Done when:** the seed makes several customers, stores and staff, with online and store orders in every status spread over
  90 days; running it again gives the same data, not twice as much; orders of real accounts are never touched

## Changelog

- T2: "Who is being served" is a slim bar under the header instead of a menu inside it, so the header stays one row at 360px.
- T2: a walk-in's cart is kept on the walk-in, not in `carts`, so it ends with the walk-in. `placeStoreOrder` is separate from
  `placeOrder`, because it asks for no name, phone or address.
- T5 added on request (2026-12-28): seed data with orders, customers and staff.
