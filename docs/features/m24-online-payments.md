# M24 — Online payments

Status: approved
Requested: 2026-12-28 · "we have to add multiple payment gateways as well"

## Goal

Shoppers choose how to pay: cash on delivery or an online gateway. An order only counts as paid when the gateway confirms it.

## Outcomes (what the user checks)

- [x] Checkout offers cash on delivery and every gateway that has its keys set. Without keys, a gateway isn't shown.
- [x] The demo gateway lets anyone try a successful, a failed and an abandoned payment without an account.
- [ ] Paying with Razorpay's test UPI id `success@razorpay` ends on the order page with `Paid`.
- [x] After a failed payment the shopper can try again or pick another way, without filling the cart again.
- [x] An order not paid within 30 minutes is released: stock, coupon uses and gift card money come back.
- [x] A made-up "paid" message to the API is refused, and the same real message twice counts once.
- [x] A gift card that covers the whole order skips the payment step.

## API contract

- `paymentMethods`: what checkout can offer.
- `placeOrder(input)` gains `paymentMethod` and returns the order plus, for a gateway, what the page needs to start paying.
- `confirmPayment(orderId)`: the API asks the gateway itself, so it works on a laptop that gateways can't reach.
- `retryPayment(orderId, paymentMethod)`.
- `POST /api/v1/payments/:gateway/webhook`: REST, because the gateways decide the format; the signature is checked on the raw
  body.
- `Order` gains `paymentStatus` (`unpaid` | `paid` | `expired`); cash on delivery stays `unpaid` until delivered.

## Screens

- **Checkout:** a choice of payment methods; the button says what happens (`Place order` or `Pay ₹649.00`).
- **Order page:** `Paid`, `Pay on delivery`, or `Waiting for payment` with `Pay now` and the time left.
- **Store staff:** paid at the counter, or a gateway on the store's screen. **Admin:** payment method and status per order.
  **Analytics:** sales per payment method. **Guest:** signs in first.

## Data changes

- `payments`: one per attempt: `orderId`, `gateway`, `gatewayRef` (unique), `amountPaise`, `status`.
- `orders`: `paymentStatus`, `payBy`. Existing orders are cash on delivery.

## Out of scope (→ docs/later.md)

- Refunds from the admin page, saved cards, instalments, real (live) payments.

## Decisions

- **One small interface** (`start`, `check`, `readWebhook`) that every gateway follows. The order code never mentions Razorpay
  or Stripe, so another gateway is one new file.
- **The browser saying "paid" is never believed.** Only a signed message or the gateway's own answer counts, and the amount
  must match.
- **Stock is held while someone pays.** The worker from M21 releases it after 30 minutes. Money that still arrives later is
  sent back automatically.
- **Unpaid orders don't count as sales** and don't get an invoice email.
- **The demo gateway is refused in production.**
- **Stripe comes last:** it accepts new Indian accounts by invitation only (checked 2026-12-28). If there is no account by
  then, T3 uses another gateway with an open test mode, after asking the user.

## Tickets

### T1 — Pay online with the demo gateway

- **Status:** done (2026-12-29)
- **Skill:** node-ts + react-ts
- **Goal:** The whole payment flow works without any account.
- **Where:** `modules/payments/*`, `modules/orders/*`, `worker.ts`, web `app/checkout`, `app/orders/[id]`, `features/payments`
- **Follow:** `modules/orders/orders.service.ts`
- **Done when:** outcomes 1, 2 and 4–7; tests for a forged message, the same message twice, a wrong amount, and expiry

### T2 — Razorpay

- **Status:** waiting for the user's test keys
- **Skill:** node-ts + react-ts
- **Goal:** Pay with Razorpay in test mode.
- **Where:** `modules/payments/gateways/razorpay.ts`, `features/payments`
- **Follow:** the demo gateway
- **Needs from the user:** a free Razorpay account and its test keys in `apps/api/.env`
- **Done when:** outcome 3

### T3 — Stripe

- **Status:** waiting for an account
- **Skill:** node-ts + react-ts
- **Goal:** Pay with Stripe in test mode.
- **Where:** `modules/payments/gateways/stripe.ts`
- **Follow:** T2
- **Needs from the user:** an invitation from Stripe, then test keys in `apps/api/.env`
- **Done when:** a Stripe test card ends on the order page with `Paid`

## Changelog

- 2026-12-29 (T1): `Order.paymentStatus` also has `waiting`, so an order that can expire is never mixed up with cash on delivery.
- 2026-12-29 (T1): `placeOrder` returns only the order. `startPayment` gives what a payment needs, and also replaces `retryPayment`.
- 2026-12-29 (T1): added `payWithCash`: cash after all, without a new order.
- 2026-12-29 (T1): a gateway's message only says which payment to look at. The gateway itself is always asked, so even a stolen webhook
  secret can't make an order paid.
- 2026-12-29 (T1): no invoice and no next step for orders that wait or expired; the CSV has a `Payment status` column.

What the API and pages do now: [payments.md](../backend/api/payments.md).
