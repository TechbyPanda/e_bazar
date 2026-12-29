import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { CartModel } from "#modules/cart/cart.model";
import { OrderModel } from "#modules/orders/orders.model";
import { ProductModel } from "#modules/products/products.model";
import { createAccount } from "#test/accounts";
import { postGraphql } from "#test/graphql";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { CouponModel } from "./coupons.model.ts";

const CREATE =
  "mutation ($input: CouponInput!) { createCoupon(input: $input) { id code usedCount isActive endsAt } }";
const CART = "subtotalPaise discountPaise totalPaise discounts { code amountPaise problem }";
const GET_CART = `{ cart { ${CART} } }`;
const APPLY = `mutation ($code: String!, $replaceMain: Boolean) { applyCoupon(code: $code, replaceMain: $replaceMain) { ${CART} } }`;
const REMOVE = `mutation ($code: String!) { removeCoupon(code: $code) { ${CART} } }`;
const PLACE_ORDER =
  "mutation ($input: PlaceOrderInput!, $expectedPaise: Int) { placeOrder(input: $input, expectedPaise: $expectedPaise) { subtotalPaise totalPaise discounts { code amountPaise } } }";
const DETAILS = { name: "Asha", phone: "9876543210", address: "12 MG Road" };

type Buyer = { id: string; token: string };
let admin: Buyer;
let asha: Buyer;
let productId: string;

async function createCoupon(code: string, details: Record<string, unknown>) {
  await CouponModel.create({ code, kind: "EXTRA", ...details });
}

async function fillCart(buyer: Buyer, quantity = 1) {
  await CartModel.create({ userId: buyer.id, items: [{ productId, quantity }] });
}

async function apply(code: string, { buyer = asha, replaceMain = false } = {}) {
  const { body } = await postGraphql(APPLY, { code, replaceMain }, buyer.token);
  return {
    cart: body.data?.applyCoupon,
    code: body.errors?.[0].extensions.code as string | undefined,
    message: body.errors?.[0].message as string | undefined,
  };
}

async function placeOrder(buyer: Buyer, expectedPaise: number) {
  const { body } = await postGraphql(PLACE_ORDER, { input: DETAILS, expectedPaise }, buyer.token);
  return {
    order: body.data?.placeOrder,
    code: body.errors?.[0].extensions.code as string | undefined,
    message: body.errors?.[0].message as string | undefined,
  };
}

beforeAll(async () => {
  await connectTestDb();
  await Promise.all([CouponModel.init(), OrderModel.init(), CartModel.init()]);
}, TEST_DB_HOOK_TIMEOUT_MS);

beforeEach(async () => {
  admin = await createAccount("Boss", "ADMIN");
  asha = await createAccount("Asha");
  const product = await ProductModel.create({
    name: "Shawl",
    pricePaise: 1_000_00,
    stock: 10,
    imageUrl: "https://x.test/a.jpg",
  });
  productId = product._id.toString();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

describe("createCoupon", () => {
  it("saves the code in capitals, once", async () => {
    const input = {
      code: "diwali20",
      kind: "MAIN",
      percent: 20,
      endsAt: "2026-12-31T00:00:00+05:30",
    };

    const first = await postGraphql(CREATE, { input }, admin.token);
    const second = await postGraphql(CREATE, { input }, admin.token);

    expect(first.body.data.createCoupon).toMatchObject({
      code: "DIWALI20",
      usedCount: 0,
      isActive: true,
      endsAt: "2026-12-30T18:30:00.000Z",
    });
    expect(second.body.errors[0].message).toBe("A coupon with this code already exists");
  });

  it.each([
    ["both percent and rupees", { percent: 10, amountPaise: 100 }],
    ["neither", {}],
    ["more than half", { percent: 51 }],
    ["a maximum for rupees", { amountPaise: 100, maxDiscountPaise: 50 }],
    [
      "an end before the start",
      { percent: 5, startsAt: "2026-12-31T00:00:00Z", endsAt: "2026-12-30T00:00:00Z" },
    ],
    ["a code as long as a gift card's", { code: "ABCDEFGHJKMNPQRS", percent: 5 }],
  ])("refuses %s", async (_name, details) => {
    const input = { code: "TEST", kind: "MAIN", ...details };

    const { body } = await postGraphql(CREATE, { input }, admin.token);

    expect(body.errors[0].extensions.code).toBe("VALIDATION_ERROR");
  });
});

describe("applyCoupon", () => {
  beforeEach(async () => {
    await fillCart(asha);
    await createCoupon("MAIN20", { kind: "MAIN", percent: 20 });
    await createCoupon("EXTRA10", { percent: 10 });
  });

  it("combines a main and an extra coupon, whatever the letter case", async () => {
    await apply("extra10");
    const { cart } = await apply(" main20 ");

    expect(cart).toEqual({
      subtotalPaise: 1_000_00,
      discountPaise: 280_00,
      totalPaise: 720_00,
      discounts: [
        { code: "MAIN20", amountPaise: 200_00, problem: null },
        { code: "EXTRA10", amountPaise: 80_00, problem: null },
      ],
    });
  });

  it("asks before replacing the main coupon", async () => {
    await createCoupon("LESS300", { kind: "MAIN", amountPaise: 300_00 });
    await apply("MAIN20");

    const refused = await apply("LESS300");
    const replaced = await apply("LESS300", { replaceMain: true });

    expect(refused.code).toBe("COUPON_NOT_COMBINABLE");
    expect(refused.message).toBe(
      "Only one main coupon fits on an order. Use LESS300 instead of MAIN20?",
    );
    expect(replaced.cart.discounts).toEqual([
      { code: "LESS300", amountPaise: 300_00, problem: null },
    ]);
  });

  it("takes three extra coupons, not four", async () => {
    for (const code of ["ONE", "TWO", "THREE"]) {
      await createCoupon(code, { amountPaise: 10_00 });
      expect((await apply(code)).code).toBeUndefined();
    }

    expect(await apply("EXTRA10")).toMatchObject({
      code: "COUPON_INVALID",
      message: "You can use at most 3 extra coupons on one order",
    });
  });

  it("says why a coupon doesn't work", async () => {
    const yesterday = new Date(Date.now() - 86_400_000);
    const tomorrow = new Date(Date.now() + 86_400_000);
    await createCoupon("OLD", { percent: 5, endsAt: yesterday });
    await createCoupon("SOON", { percent: 5, startsAt: tomorrow });
    await createCoupon("GONE", { percent: 5, maxUses: 2, usedCount: 2 });
    await createCoupon("BIG", { percent: 5, minOrderPaise: 1_250_00 });
    await createCoupon("OFF", { percent: 5, isActive: false });

    const messages = [];
    for (const code of ["OLD", "SOON", "GONE", "BIG", "OFF", "NOSUCH"]) {
      messages.push((await apply(code)).message);
    }

    expect(messages).toEqual([
      "This coupon has expired",
      "This coupon can't be used yet",
      "This coupon has been used up",
      "Add ₹250.00 more to your cart to use this coupon",
      "This coupon code doesn't work",
      "This coupon code doesn't work",
    ]);
  });

  it("keeps a coupon that stopped working, with its reason, until it is removed", async () => {
    await apply("MAIN20");
    await CouponModel.updateOne({ code: "MAIN20" }, { isActive: false });

    const { cart } = (await postGraphql(GET_CART, undefined, asha.token)).body.data;
    const removed = await postGraphql(REMOVE, { code: "main20" }, asha.token);

    expect(cart).toMatchObject({
      totalPaise: 1_000_00,
      discounts: [{ code: "MAIN20", amountPaise: 0, problem: "This coupon code doesn't work" }],
    });
    expect(removed.body.data.removeCoupon.discounts).toEqual([]);
  });
});

describe("placeOrder with coupons", () => {
  it("saves the discounts, counts the use and empties the cart", async () => {
    await createCoupon("MAIN20", { kind: "MAIN", percent: 20 });
    await fillCart(asha);
    await apply("MAIN20");

    const { order } = await placeOrder(asha, 800_00);

    expect(order).toEqual({
      subtotalPaise: 1_000_00,
      totalPaise: 800_00,
      discounts: [{ code: "MAIN20", amountPaise: 200_00 }],
    });
    expect(await CouponModel.findOne().lean()).toMatchObject({ usedCount: 1 });
    const { cart } = (await postGraphql(GET_CART, undefined, asha.token)).body.data;
    expect(cart.discounts).toEqual([]);
  });

  it("orders nothing when the total changed since the shopper saw it", async () => {
    await createCoupon("MAIN20", { kind: "MAIN", percent: 20 });
    await fillCart(asha);
    await apply("MAIN20");
    await CouponModel.updateOne({}, { endsAt: new Date(Date.now() - 1000) });

    const refused = await placeOrder(asha, 800_00);

    expect(refused).toMatchObject({
      code: "PRICE_CHANGED",
      message: "The amount to pay is now ₹1,000.00. Check your order and try again.",
    });
    expect(await OrderModel.countDocuments()).toBe(0);
    expect((await ProductModel.findById(productId).lean())?.stock).toBe(10);
  });

  it("gives the last use to only one of several people who order at once", async () => {
    await createCoupon("LAST", { kind: "MAIN", amountPaise: 100_00, maxUses: 1 });
    const buyers = [asha];
    for (const name of ["Ravi", "Meera", "Arjun"]) buyers.push(await createAccount(name));
    for (const buyer of buyers) {
      await fillCart(buyer);
      await apply("LAST", { buyer });
    }

    const results = await Promise.all(buyers.map((buyer) => placeOrder(buyer, 900_00)));

    expect(results.filter(({ order }) => order)).toHaveLength(1);
    expect(await CouponModel.findOne().lean()).toMatchObject({ usedCount: 1 });
    expect(await OrderModel.countDocuments()).toBe(1);
    expect((await ProductModel.findById(productId).lean())?.stock).toBe(9);
  });
});
