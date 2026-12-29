# Cart and orders (GraphQL)

Cart, checkout and place order, on `POST /graphql` (no REST routes). Code: `apps/api/src/modules/users`,
`modules/cart`, `modules/orders` (each has `*.graphql.ts` with its types and resolvers).

**Auth:** every operation here needs a signed-in user (`Authorization: Bearer <token>`, see [auth.md](auth.md)) and
works only on that user's own cart and orders. A guest gets `UNAUTHENTICATED`. Store staff have no cart of their own: see
[Walk-ins](#walk-ins-store-staff).

## Schema

```graphql
type CartItem {
  product: Product!
  quantity: Int!
  "product.pricePaise × quantity, at today's price."
  lineTotalPaise: Int!
}

type Cart {
  items: [CartItem!]!
  "Sum of the quantities (the Navbar count)."
  itemCount: Int!
  "Before discounts."
  subtotalPaise: Int!
  "In the order they are taken off; one that stopped working comes last, with its reason."
  discounts: [CartDiscount!]!
  discountPaise: Int!
  "After discounts."
  totalPaise: Int!
  "In the order they were added."
  giftCards: [CartGiftCard!]!
  giftCardPaise: Int!
  "What is left to pay: totalPaise without giftCardPaise."
  payablePaise: Int!
}

type CartGiftCard {
  id: ID!
  last4: String!
  "What it pays of this order."
  amountPaise: Int!
  "Why it pays nothing right now; null when it works."
  problem: String
}

type CartDiscount {
  code: String!
  amountPaise: Int!
  "Why it takes nothing off right now; null when it works."
  problem: String
}

type OrderItem {
  productId: ID!
  name: String!
  "Price copied when the order was placed."
  pricePaise: Int!
  quantity: Int!
  lineTotalPaise: Int!
  imageUrl: String # the product's picture today; null when the product is gone
}

type Order {
  id: ID!
  items: [OrderItem!]!
  subtotalPaise: Int!
  discounts: [OrderDiscount!]! # code, amountPaise
  "After discounts. Sales reports count this."
  totalPaise: Int!
  giftCards: [OrderGiftCard!]! # id, last4, amountPaise
  "What was left to pay after the gift cards."
  payablePaise: Int!
  name: String!
  phone: String!
  "null for a store order: the customer took the goods with them."
  address: String
  "COD (cash on delivery), COUNTER (paid in the store) or a gateway: see payments.md."
  paymentMethod: PaymentMethod!
  paymentStatus: PaymentStatus! # unpaid, waiting, paid, expired
  payBy: String # only while waiting: after this it is cancelled
  status: OrderStatus! # placed, shipped, delivered
  channel: OrderChannel! # ONLINE, STORE
  store: Store # who sold it: id, name; null for an online order
  "ISO 8601, UTC."
  createdAt: String!
}

input PlaceOrderInput {
  name: String! # 1–80 characters
  phone: String! # 10 digits
  address: String! # 1–300 characters
}

extend type Query {
  cart: Cart!
  "null when it doesn't exist or isn't the signed-in user's."
  order(id: ID!): Order
  "Only the signed-in user's, newest first. page ≥ 1, limit 1–50 (default 20)."
  myOrders(page: Int = 1, limit: Int = 20): OrderPage! # items, page, limit, total, totalPages
}

type Mutation {
  "Adds to the quantity already in the cart. quantity: 1–10."
  addToCart(productId: ID!, quantity: Int = 1): Cart!
  "Sets the quantity, 1–10."
  updateCartItem(productId: ID!, quantity: Int!): Cart!
  "Removing a product that isn't in the cart leaves the cart as it is."
  removeFromCart(productId: ID!): Cart!
  "Orders everything in the cart: checks and reduces stock, saves the order, empties the cart."
  placeOrder(
    input: PlaceOrderInput!
    expectedPaise: Int
    paymentMethod: PaymentMethod = COD
  ): Order!
  "A second main coupon is refused unless replaceMain is true."
  applyCoupon(code: String!, replaceMain: Boolean = false): Cart!
  removeCoupon(code: String!): Cart!
  "Dashes, spaces and letter case don't matter."
  applyGiftCard(code: String!): Cart!
  removeGiftCard(id: ID!): Cart!
}
```

**All or nothing:** stock, order and cart change in one MongoDB transaction (`config/transaction.ts`). When something fails
halfway, everything is undone. Two buyers can't get the last unit, and pressing the button twice makes one order.

## Coupons

Code: `modules/coupons` (`calculateDiscounts.ts` has the sum).

- **How many:** one `MAIN` coupon and up to three `EXTRA` ones. Together they take at most 50% off.
- **Fixed order:** main coupon, then extra percentages, then extra rupee amounts, each on what is left. So the order of
  typing never changes the total. Amounts round down to whole paise.
- **Checked again when ordering.** Send `expectedPaise`, the `payablePaise` the buyer saw: if it is different now, nothing is ordered and
  the answer is `PRICE_CHANGED`. Without it, the order is placed at today's total.
- **Limited coupons:** a use is counted inside the order's transaction with one conditional update, so the last use goes to one
  buyer, and a failed order gives its use back.

## Gift cards

Code: `modules/giftCards`.

- **Money, not a discount:** taken off after the coupons, not limited to 50%, and still counted as sales.
- **Up to three per order,** used in the order they were added. A ₹100 card on a ₹60 order keeps ₹40.
- **When the money is taken:** only when ordering, in the order's transaction, with one conditional update. Two orders at once can't
  spend the same money, and a failed order takes nothing. Each payment is written down in `giftcardentries`.
- **For one customer:** works only in that customer's own account, so never in a store.
- **The code** is worth money, so only its hash is stored.

## Walk-ins (store staff)

A walk-in is a customer in a physical store. Code: `modules/walkIns`.

```graphql
type WalkIn {
  id: ID!
  name: String!
  phone: String!
  itemCount: Int!
  openedAt: String! # when they came in, ISO 8601, UTC
}

extend type Query {
  walkIns: [WalkIn!]! # the open ones of this store
}

extend type Mutation {
  openWalkIn(input: { name, phone }): WalkIn!
  closeWalkIn(id: ID!): Boolean! # left without buying
  placeStoreOrder(expectedPaise: Int, paymentMethod: PaymentMethod = COUNTER): Order! # already handed over; ends the walk-in
}
```

- **Whose cart:** staff send the walk-in's id as the `Walk-In-Id` header, and all cart operations then work on that customer's
  cart. The API checks on every request that the walk-in is open and belongs to that store. For anyone else the header
  does nothing.
- **States:** `open` → `ordered` (they bought something) or `closed` (they left). An ended one can't be used again.
- `myOrders` and `order` show store staff the orders of their store.

## Examples

```graphql
mutation {
  addToCart(productId: "6b1a68b015fd732fc1ee1754", quantity: 2) {
    itemCount
    totalPaise
  }
}
```

```json
{ "data": { "addToCart": { "itemCount": 2, "totalPaise": 129800 } } }
```

```graphql
mutation {
  placeOrder(input: { name: "Asha Verma", phone: "9876543210", address: "12 MG Road" }) {
    id
    totalPaise
    status
  }
}
```

```json
{
  "data": {
    "placeOrder": { "id": "6b1a68d962ce5e3a0a36879e", "totalPaise": 129800, "status": "placed" }
  }
}
```

## Errors

In `errors[0]`, with `data: null` and HTTP 200, like the [product queries](graphql.md#errors):

| `extensions.code`       | When                                                                           | Message (example)                                                     |
| ----------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `UNAUTHENTICATED`       | The demo user isn't in the database (seed not run)                             | `Sign in required`                                                    |
| `VALIDATION_ERROR`      | Bad product id, quantity not 1–10, a bad name / phone / address                | `input.phone must be a 10-digit mobile number`                        |
| `VALIDATION_ERROR`      | Adding would take one product past 10 in the cart                              | `You can have at most 10 of one product in your cart`                 |
| `NOT_FOUND`             | No product has this id (add, update, place order)                              | `Product not found`                                                   |
| `OUT_OF_STOCK`          | Cart or order quantity above the stock; nothing is changed                     | `Only 2 left of Tote` / `Tote is out of stock`                        |
| `WALK_IN_REQUIRED`      | Store staff: no `Walk-In-Id` header, or not an open walk-in of this store      | `Add or choose a walk-in customer first`                              |
| `FORBIDDEN`             | `placeOrder` as store staff; walk-in operations as anyone else                 | `Only store staff can do this`                                        |
| `COUPON_INVALID`        | The coupon is unknown, turned off, expired, used up, or the order is too small | `This coupon has expired`                                             |
| `COUPON_NOT_COMBINABLE` | A second main coupon without `replaceMain`                                     | `Only one main coupon fits on an order. Use B instead of A?`          |
| `GIFT_CARD_INVALID`     | The card is unknown, turned off, expired, empty or someone else's              | `This gift card has no money left`                                    |
| `PRICE_CHANGED`         | The amount to pay isn't `expectedPaise` any more; nothing is ordered           | `The amount to pay is now ₹1,000.00. Check your order and try again.` |
| `EMPTY_CART`            | `placeOrder` with nothing in the cart                                          | `Your cart is empty`                                                  |

[← API reference](README.md)

## GET /api/v1/orders/:id/invoice

The invoice as a PDF (`application/pdf`, saved as `invoice-<id>.pdf`). REST, because GraphQL can't send files.

- **Who:** the buyer, for their own order; an admin, for every order.
- **Errors:** 401 `UNAUTHENTICATED`; 404 `NOT_FOUND` for an unknown id and for someone else's order alike.

After `placeOrder`, the same PDF is emailed to the buyer's account ([how](../README.md#background-worker)). An order paid at a gateway gets it once it is paid; until then this answers 404.

```sh
curl -OJ -H "Authorization: Bearer <accessToken>" localhost:4000/api/v1/orders/<id>/invoice
```
