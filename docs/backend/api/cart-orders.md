# Cart and orders (GraphQL)

Cart, checkout and place order, on `POST /graphql` (no REST routes). Code: `apps/api/src/modules/users`,
`modules/cart`, `modules/orders` (each has `*.graphql.ts` with its types and resolvers).

**Auth:** every operation here needs a signed-in user (`Authorization: Bearer <token>`, see [auth.md](auth.md)) and
works only on that user's own cart and orders. A guest gets `UNAUTHENTICATED`.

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
  totalPaise: Int!
}

type OrderItem {
  productId: ID!
  name: String!
  "Price copied when the order was placed."
  pricePaise: Int!
  quantity: Int!
  lineTotalPaise: Int!
}

type Order {
  id: ID!
  items: [OrderItem!]!
  totalPaise: Int!
  name: String!
  phone: String!
  address: String!
  "COD (cash on delivery) for now."
  paymentMethod: String!
  status: OrderStatus! # placed, shipped, delivered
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
  placeOrder(input: PlaceOrderInput!): Order!
}
```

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

| `extensions.code`  | When                                                            | Message (example)                                     |
| ------------------ | --------------------------------------------------------------- | ----------------------------------------------------- |
| `UNAUTHENTICATED`  | The demo user isn't in the database (seed not run)              | `Sign in required`                                    |
| `VALIDATION_ERROR` | Bad product id, quantity not 1–10, a bad name / phone / address | `input.phone must be a 10-digit mobile number`        |
| `VALIDATION_ERROR` | Adding would take one product past 10 in the cart               | `You can have at most 10 of one product in your cart` |
| `NOT_FOUND`        | No product has this id (add, update, place order)               | `Product not found`                                   |
| `OUT_OF_STOCK`     | Cart or order quantity above the stock; nothing is changed      | `Only 2 left of Tote` / `Tote is out of stock`        |
| `EMPTY_CART`       | `placeOrder` with nothing in the cart                           | `Your cart is empty`                                  |

[← API reference](README.md)
