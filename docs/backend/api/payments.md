# Payments

Paying an order at a gateway. For the buyer's own orders only; someone else's is `NOT_FOUND`. Code: `modules/payments`.

```graphql
enum PaymentMethod {
  COD
  COUNTER
  DEMO
}
enum PaymentStatus {
  unpaid
  waiting
  paid
  expired
}

type Payment {
  method: PaymentMethod!
  gatewayRef: String!
  amountPaise: Int!
  publicKey: String # for a gateway's own window in the browser
}

extend type Query {
  "What this user can choose. Cash first (COD, or COUNTER for store staff), then the gateways that are set up."
  paymentMethods: [PaymentMethod!]!
  "The payment the buyer can finish now, or null."
  startedPayment(orderId: ID!): Payment
}

extend type Mutation {
  "null: the order needs no payment any more. Asking twice returns the same payment."
  startPayment(orderId: ID!, method: PaymentMethod!): Payment
  "Asks the gateway how it went, and returns the order as it is then."
  confirmPayment(orderId: ID!): Order!
  "Cash after all, for an order that waits for a payment."
  payWithCash(orderId: ID!): Order!
  "The buttons on the demo gateway's page."
  finishDemoPayment(orderId: ID!, succeed: Boolean!): Order!
}
```

## The way of an online payment

1. `placeOrder(…, paymentMethod: DEMO)` saves the order as `waiting`. Stock, coupon uses and gift card money are taken now, so nobody
   else gets the last item while the buyer pays. `payBy` is 30 minutes later.
2. `startPayment` announces the amount to the gateway.
3. The buyer pays there. The API then **asks the gateway** and compares the amount. Three things make it ask: `confirmPayment`, the
   gateway's own message, and the worker.
4. Paid: the order becomes `paid`, and the invoice is emailed. Failed: it stays `waiting`, and the buyer tries again.
5. Not paid by `payBy`: the worker asks one last time, then makes it `expired` and gives everything back. Money that arrives even later
   is refunded, and so is a payment of the wrong amount.

| Status    | Means                                                             | Counts as a sale |
| --------- | ----------------------------------------------------------------- | ---------------- |
| `unpaid`  | Cash on delivery, not delivered yet                               | yes              |
| `waiting` | For a payment at a gateway                                        | no               |
| `paid`    | By a gateway, at the counter, in cash on delivery or by gift card | yes              |
| `expired` | Never paid in time                                                | no               |

`waiting` and `expired` orders have no invoice (404) and can't be shipped.

| Code                    | When                                                                    |
| ----------------------- | ----------------------------------------------------------------------- |
| `VALIDATION_ERROR`      | The method isn't available, or the order expired                        |
| `PAYMENT_GATEWAY_ERROR` | The gateway doesn't answer. The order stays; try again or pay with cash |
| `NOT_FOUND`             | Not the buyer's order; no demo payment to finish                        |

## POST /api/v1/payments/:gateway/webhook

Messages from a gateway (`demo`). REST, because the gateways decide the format.

- The signature is checked on the raw body. A genuine message still only says **which** payment to look at: the API asks the gateway how
  it went. The same message twice changes nothing.
- **204** done, or about a payment we don't know; **400** wrong signature; **404** unknown gateway.

## Adding a gateway

One file in `modules/payments/gateways` that follows `gateway.ts`, its name in `GATEWAY_METHODS`, and a line in `gateways/index.ts`. The web needs
its texts in `features/payments/payments.constants.ts` and its page in `app/orders/[id]/pay`.
