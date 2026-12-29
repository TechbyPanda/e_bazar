import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { CartModel } from "#modules/cart/cart.model";
import { CouponModel } from "#modules/coupons/coupons.model";
import { OrderModel } from "#modules/orders/orders.model";
import { ProductModel } from "#modules/products/products.model";
import { StoreModel } from "#modules/stores/stores.model";
import { WalkInModel } from "#modules/walkIns/walkIns.model";
import { createAccount } from "#test/accounts";
import { postGraphql } from "#test/graphql";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { GiftCardEntryModel, GiftCardModel } from "./giftCards.model.ts";

const CREATE =
  "mutation ($input: GiftCardInput!) { createGiftCard(input: $input) { code giftCard { id last4 amountPaise balancePaise customerEmail isActive } } }";
const LIST = "{ giftCards { last4 balancePaise customerEmail } }";
const CART = "totalPaise giftCardPaise payablePaise giftCards { last4 amountPaise problem }";
const GET_CART = `{ cart { ${CART} giftCards { id } } }`;
const APPLY = `mutation ($code: String!) { applyGiftCard(code: $code) { ${CART} } }`;
const REMOVE = `mutation ($id: ID!) { removeGiftCard(id: $id) { ${CART} } }`;
const PLACE_ORDER =
  "mutation ($input: PlaceOrderInput!, $expectedPaise: Int) { placeOrder(input: $input, expectedPaise: $expectedPaise) { id totalPaise payablePaise giftCards { last4 amountPaise } } }";
const DETAILS = { name: "Asha", phone: "9876543210", address: "12 MG Road" };

type Buyer = { id: string; token: string };
let admin: Buyer;
let asha: Buyer;
let productId: string;

async function createCard(amountPaise: number, details: Record<string, unknown> = {}) {
  const { body } = await postGraphql(CREATE, { input: { amountPaise, ...details } }, admin.token);
  return body.data.createGiftCard as { code: string; giftCard: { id: string; last4: string } };
}

// One product costs ₹60.
async function fillCart(buyer: Buyer, quantity = 1) {
  await CartModel.updateOne(
    { userId: buyer.id },
    { items: [{ productId, quantity }] },
    { upsert: true },
  );
}

async function apply(code: string, buyer = asha, walkInId?: string) {
  const { body } = await postGraphql(APPLY, { code }, buyer.token, walkInId);
  return {
    cart: body.data?.applyGiftCard,
    code: body.errors?.[0].extensions.code as string | undefined,
    message: body.errors?.[0].message as string | undefined,
  };
}

async function placeOrder(buyer: Buyer, expectedPaise?: number) {
  const { body } = await postGraphql(PLACE_ORDER, { input: DETAILS, expectedPaise }, buyer.token);
  return {
    order: body.data?.placeOrder,
    code: body.errors?.[0].extensions.code as string | undefined,
  };
}

async function getBalance() {
  return (await GiftCardModel.findOne().lean())?.balancePaise;
}

beforeAll(async () => {
  await connectTestDb();
  await Promise.all([
    GiftCardModel.init(),
    GiftCardEntryModel.init(),
    OrderModel.init(),
    CartModel.init(),
    CouponModel.init(),
  ]);
}, TEST_DB_HOOK_TIMEOUT_MS);

beforeEach(async () => {
  admin = await createAccount("Boss", "ADMIN");
  asha = await createAccount("Asha");
  const product = await ProductModel.create({
    name: "Soap",
    pricePaise: 60_00,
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

describe("createGiftCard", () => {
  it("gives the code once and stores only its hash", async () => {
    const { code, giftCard } = await createCard(100_00, { customerEmail: " Asha@example.com " });
    const list = await postGraphql(LIST, undefined, admin.token);

    expect(code).toMatch(/^(\w{4}-){3}\w{4}$/);
    expect(giftCard).toMatchObject({
      last4: code.slice(-4),
      amountPaise: 100_00,
      balancePaise: 100_00,
      customerEmail: "asha@example.com",
      isActive: true,
    });
    expect(list.body.data.giftCards).toEqual([
      { last4: code.slice(-4), balancePaise: 100_00, customerEmail: "asha@example.com" },
    ]);
    const stored = JSON.stringify(await GiftCardModel.findOne().lean());
    expect(stored).not.toContain(code);
    expect(stored).not.toContain(code.replaceAll("-", ""));
  });

  it.each([
    ["an unknown customer", { amountPaise: 100_00, customerEmail: "nobody@example.com" }],
    ["an admin's email", { amountPaise: 100_00, customerEmail: "boss@example.com" }],
    ["less than ₹1", { amountPaise: 99 }],
    ["more than ₹10,000", { amountPaise: 10_000_01 }],
    ["an end in the past", { amountPaise: 100_00, expiresAt: "2020-01-01T00:00:00Z" }],
  ])("refuses %s", async (_name, input) => {
    const { body } = await postGraphql(CREATE, { input }, admin.token);

    expect(body.errors[0].extensions.code).toBe("VALIDATION_ERROR");
    expect(await GiftCardModel.countDocuments()).toBe(0);
  });
});

describe("applyGiftCard", () => {
  it("pays what is left after the coupons, however the code is typed", async () => {
    await fillCart(asha, 2);
    await CouponModel.create({ code: "HALF", kind: "MAIN", percent: 50 });
    await CartModel.updateOne({ userId: asha.id }, { couponCodes: ["HALF"] });
    const { code } = await createCard(40_00);

    const { cart } = await apply(` ${code.toLowerCase().replaceAll("-", " ")} `);

    expect(cart).toEqual({
      totalPaise: 60_00,
      giftCardPaise: 40_00,
      payablePaise: 20_00,
      giftCards: [{ last4: code.slice(-4), amountPaise: 40_00, problem: null }],
    });
  });

  it("uses a second card only for what the first one leaves", async () => {
    await fillCart(asha);
    const cards = [await createCard(50_00), await createCard(50_00), await createCard(50_00)];
    let cart;
    for (const { code } of cards) cart = (await apply(code)).cart;

    expect(cart.payablePaise).toBe(0);
    expect(cart.giftCards.map(({ amountPaise }: { amountPaise: number }) => amountPaise)).toEqual([
      50_00, 10_00, 0,
    ]);
    expect(cart.giftCards[2].problem).toMatch("already paid");
    expect((await apply((await createCard(1_00)).code)).message).toBe(
      "You can use at most 3 gift cards on one order",
    );
  });

  it("works only for the customer it was made for, and never in a store", async () => {
    const ravi = await createAccount("Ravi");
    const store = await StoreModel.create({ name: "Mumbai" });
    const staff = await createAccount("Mumbai", "STORE_STAFF", store._id.toString());
    const walkIn = await WalkInModel.create({
      storeId: store._id,
      name: "Asha",
      phone: "9876543210",
      items: [{ productId, quantity: 1 }],
    });
    await fillCart(asha);
    await fillCart(ravi);
    const { code } = await createCard(50_00, { customerEmail: "asha@example.com" });

    expect((await apply(code, ravi)).code).toBe("GIFT_CARD_INVALID");
    expect((await apply(code, staff, walkIn._id.toString())).message).toMatch("only works in the");
    expect((await apply(code, asha)).cart.giftCardPaise).toBe(50_00);
  });

  it("says why a card doesn't work", async () => {
    await fillCart(asha);
    const messages = [(await apply("ABCD-EFGH-2345-6789")).message];
    for (const change of [
      { isActive: false },
      { expiresAt: new Date(Date.now() - 1000) },
      { balancePaise: 0 },
    ]) {
      const { code, giftCard } = await createCard(50_00);
      await GiftCardModel.updateOne({ _id: giftCard.id }, change);
      messages.push((await apply(code)).message);
    }

    expect(messages).toEqual([
      "This gift card code doesn't work",
      "This gift card code doesn't work",
      "This gift card has expired",
      "This gift card has no money left",
    ]);
  });

  it("can be taken off again", async () => {
    await fillCart(asha);
    const { code, giftCard } = await createCard(50_00);
    await apply(code);

    const { body } = await postGraphql(REMOVE, { id: giftCard.id }, asha.token);

    expect(body.data.removeGiftCard).toMatchObject({ payablePaise: 60_00, giftCards: [] });
    expect(await getBalance()).toBe(50_00);
  });
});

describe("placeOrder with a gift card", () => {
  it("spends a ₹100 card in parts and writes down each part", async () => {
    const { code } = await createCard(100_00);
    await fillCart(asha);
    await apply(code);
    const first = await placeOrder(asha, 0);
    expect(await getBalance()).toBe(40_00);
    await fillCart(asha);
    await apply(code);
    const second = await placeOrder(asha, 20_00);

    const last4 = code.slice(-4);
    expect(first.order).toMatchObject({
      totalPaise: 60_00,
      payablePaise: 0,
      giftCards: [{ last4, amountPaise: 60_00 }],
    });
    expect(second.order).toMatchObject({
      totalPaise: 60_00,
      payablePaise: 20_00,
      giftCards: [{ last4, amountPaise: 40_00 }],
    });
    expect(await getBalance()).toBe(0);
    const entries = await GiftCardEntryModel.find().sort({ _id: 1 }).lean();
    expect(
      entries.map((entry) => [
        entry.orderId.toString(),
        entry.changePaise,
        entry.balanceAfterPaise,
      ]),
    ).toEqual([
      [first.order.id, -60_00, 40_00],
      [second.order.id, -40_00, 0],
    ]);
    const { cart } = (await postGraphql(GET_CART, undefined, asha.token)).body.data;
    expect(cart.giftCards).toEqual([]);
  });

  it("never spends the same money twice when several people order at once", async () => {
    const { code } = await createCard(60_00);
    const buyers = [asha];
    for (const name of ["Ravi", "Meera", "Arjun"]) buyers.push(await createAccount(name));
    for (const buyer of buyers) {
      await fillCart(buyer);
      await apply(code, buyer);
    }

    const results = await Promise.all(buyers.map((buyer) => placeOrder(buyer, 0)));

    expect(results.filter(({ order }) => order)).toHaveLength(1);
    expect(results.filter((result) => result.code === "PRICE_CHANGED")).toHaveLength(3);
    expect(await getBalance()).toBe(0);
    expect(await OrderModel.countDocuments()).toBe(1);
    expect(await GiftCardEntryModel.countDocuments()).toBe(1);
  });

  it("keeps the money when the order fails", async () => {
    const { code } = await createCard(100_00);
    await fillCart(asha, 2);
    await apply(code);
    await ProductModel.updateOne({}, { stock: 1 });

    const { code: errorCode } = await placeOrder(asha, 20_00);

    expect(errorCode).toBe("OUT_OF_STOCK");
    expect(await getBalance()).toBe(100_00);
    expect(await GiftCardEntryModel.countDocuments()).toBe(0);
  });
});
