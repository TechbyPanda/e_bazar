# M23 — Coupons and gift cards

Status: approved
Requested: 2026-12-28 · "two types of discount: one can be applied once at a time, and multiple coupons … admin creates a gift card of like 100 rupees, user specific or general purpose"

## Goal

The admin creates coupons and gift cards. Shoppers and store staff use them in the cart and see exactly what they save.

## Outcomes (what the user checks)

- [x] The admin creates a coupon: code, `Main` or `Extra`, percent or rupees off, smallest order, dates, how many times it
      can be used. It can be turned off.
- [x] A cart takes one main coupon and up to three extra ones. A second main coupon offers to replace the first.
- [x] The cart lists each discount with its amount. Discounts never add up to more than 50% of the order.
- [x] A coupon that expired, ran out or doesn't fit the order says why, in plain words.
- [x] A coupon limited to 100 uses is never used 101 times, even when many people order at once.
- [ ] The admin creates a ₹100 gift card, for one customer or for anyone who has the code.
- [ ] A ₹100 card on a ₹60 order leaves ₹40 on the card. Two orders at once can't spend the same money.
- [ ] A card made for one customer doesn't work for anyone else.

## API contract

- Admin: `coupons`, `createCoupon(input)`, `setCouponActive(id, isActive)`, `giftCards`, `createGiftCard(input)`,
  `setGiftCardActive(id, isActive)`.
- Shopper and staff: `applyCoupon(code, replaceMain)`, `removeCoupon(code)`, `applyGiftCard(code)`, `removeGiftCard(id)`.
- `Cart` and `Order` gain `subtotalPaise`, `discounts { code amountPaise }`, `discountPaise`, `totalPaise` (after discounts),
  `giftCardPaise`, `payablePaise`.
- New codes: `COUPON_INVALID`, `COUPON_NOT_COMBINABLE`, `GIFT_CARD_INVALID`, each with a message to show.

## Screens

- **Cart:** one box, `Coupon or gift card`, with what is applied below it, and the sum: subtotal, discounts, gift card, to pay.
  Guest: signs in first, as today. Store staff: the same, for the walk-in being served.
- **Checkout and order page:** the same sum, without the box.
- **Admin:** `Coupons` and `Gift cards` in the admin menu: list, create, turn off. A new gift card's code is shown once, with
  `Copy`.

## Data changes

- `coupons`: `code` (unique), `kind`, `percent` or `amountPaise`, `maxDiscountPaise`, `minOrderPaise`, `startsAt`, `endsAt`,
  `maxUses`, `usedCount`, `isActive`.
- `giftcards`: `codeHash` (unique), `last4`, `amountPaise`, `balancePaise`, `userId` (null: anyone), `expiresAt`, `isActive`.
- `giftcardentries`: every change of a balance, with its order.
- `carts`: `couponCodes`, `giftCardIds`. `orders`: the amounts above. Older orders count as having no discount.

## Out of scope (→ docs/later.md)

- Discounts for one product or category, automatic discounts, once per customer.
- Selling gift cards, sending them by email, topping them up.
- Giving a coupon or gift card back when an order is cancelled (orders can't be cancelled yet).

## Decisions

- **One main plus several extra** (chosen by the user), with a fixed order so the result never depends on what was typed first:
  main coupon on the subtotal, then extra percentages, then extra rupee amounts, each on what is left.
- **Limits:** three extra coupons and 50% in total, both in one constants file. Amounts round down to whole paise.
- **A gift card is money, not a discount:** it is taken off last, the 50% limit doesn't touch it, and sales still count it.
- **Everything is checked again when ordering.** If a coupon stopped working since the cart was opened, the order stops and
  says so, instead of quietly charging more.
- **One MongoDB transaction** for stock, coupon uses, gift card balance, order and cart. This also closes the old gap where a
  failed order could leave stock reduced (`docs/later.md`).
- **Gift card codes:** 16 random characters, stored as a hash, because a code is worth money. So a lost code can't be looked up:
  the admin turns the card off and makes a new one.
- **A card for one customer works only in that customer's own account,** so not in a store.

## Tickets

### T1 — Place the order in one transaction

- **Status:** done (built with M22, whose store orders need it)
- **Skill:** node-ts
- **Goal:** An order either happens completely or not at all.
- **Where:** `modules/orders/orders.service.ts`, the repositories it calls
- **Follow:** `modules/products/products.repository.ts` (`decrementStock`)
- **Done when:** tests show a failure halfway changes nothing, and two buyers can't both get the last unit

### T2 — Coupons

- **Status:** done
- **Skill:** node-ts + react-ts
- **Goal:** The admin makes coupons, and shoppers combine them in the cart.
- **Where:** `modules/coupons/*`, `modules/cart/*`, `modules/orders/*`, web `app/admin/coupons`, `CartView`, `OrderSummary`
- **Follow:** `modules/products/*`
- **Done when:** outcomes 1–5; tests for every rule of the calculation and for the last use taken by two people at once

### T3 — Gift cards

- **Status:** todo
- **Skill:** node-ts + react-ts
- **Goal:** The admin makes a gift card, and its owner spends it, in parts if needed.
- **Where:** `modules/giftCards/*`, `modules/cart/*`, `modules/orders/*`, web `app/admin/gift-cards`, `CartView`
- **Follow:** T2, `modules/auth/auth.service.ts` (hashing a random code)
- **Done when:** outcomes 6–8; tests for spending in parts, two orders at once, and someone else's card

## Changelog

- 2026-12-29: `placeOrder` and `placeStoreOrder` take `expectedPaise`, the total the buyer saw. If it changed, nothing is ordered
  (`PRICE_CHANGED`). This covers a changed product price as well as a coupon that stopped working.
- 2026-12-29: coupon codes have 3–12 characters, so the cart's single box can tell them from a gift card's 16.
