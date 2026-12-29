import { Types } from "mongoose";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createAccount } from "#test/accounts";
import { postGraphql } from "#test/graphql";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { OrderModel } from "#modules/orders/orders.model";
import { ProductModel } from "#modules/products/products.model";
import { WalkInModel } from "./walkIns.model.ts";

const ISO_DATE = /^\d{4}-\d\d-\d\dT.*Z$/;
const WALK_INS = "{ walkIns { id name phone itemCount openedAt } }";
const OPEN = "mutation ($input: WalkInInput!) { openWalkIn(input: $input) { id } }";
const CLOSE = "mutation ($id: ID!) { closeWalkIn(id: $id) }";
const ADD = "mutation ($productId: ID!) { addToCart(productId: $productId) { itemCount } }";
const CART = "{ cart { itemCount } }";
const PLACE =
  "mutation { placeStoreOrder { id totalPaise name phone address paymentMethod status } }";
const RAVI = { name: "Ravi", phone: "9876543210" };

type Staff = { id: string; token: string };
const MUMBAI_ID = new Types.ObjectId().toString();
let mumbai: Staff;
let delhi: Staff;
let productId: string;

async function openWalkIn(staff: Staff, input = RAVI) {
  const response = await postGraphql(OPEN, { input }, staff.token);
  return response.body.data.openWalkIn.id as string;
}

const add = (staff: Staff, walkInId?: string) =>
  postGraphql(ADD, { productId }, staff.token, walkInId);

const cartCount = async (staff: Staff, walkInId?: string) =>
  (await postGraphql(CART, undefined, staff.token, walkInId)).body.data.cart.itemCount;

const codeOf = (response: Awaited<ReturnType<typeof add>>) =>
  response.body.errors?.[0].extensions.code;

beforeAll(async () => {
  await connectTestDb();
}, TEST_DB_HOOK_TIMEOUT_MS);

beforeEach(async () => {
  mumbai = await createAccount("Mumbai", "STORE_STAFF", MUMBAI_ID);
  delhi = await createAccount("Delhi", "STORE_STAFF", new Types.ObjectId().toString());
  const product = await ProductModel.create({
    name: "Tote",
    pricePaise: 49_900,
    stock: 5,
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

describe("a walk-in's cart", () => {
  it("is separate for each customer the store is serving", async () => {
    const ravi = await openWalkIn(mumbai);
    const meera = await openWalkIn(mumbai, { name: "Meera", phone: "9123456780" });

    await add(mumbai, ravi);
    await add(mumbai, ravi);
    await add(mumbai, meera);

    const response = await postGraphql(WALK_INS, undefined, mumbai.token);
    expect(response.body.data.walkIns).toEqual([
      { id: ravi, ...RAVI, itemCount: 2, openedAt: expect.stringMatching(ISO_DATE) },
      {
        id: meera,
        name: "Meera",
        phone: "9123456780",
        itemCount: 1,
        openedAt: expect.stringMatching(ISO_DATE),
      },
    ]);
  });

  it("needs a walk-in first", async () => {
    expect(codeOf(await add(mumbai))).toBe("WALK_IN_REQUIRED");
    expect(codeOf(await add(mumbai, "not-an-id"))).toBe("WALK_IN_REQUIRED");
  });

  it("can't be used once the walk-in is closed", async () => {
    const ravi = await openWalkIn(mumbai);
    await postGraphql(CLOSE, { id: ravi }, mumbai.token);

    expect(codeOf(await add(mumbai, ravi))).toBe("WALK_IN_REQUIRED");
    expect(codeOf(await postGraphql(CLOSE, { id: ravi }, mumbai.token))).toBe("NOT_FOUND");
  });

  it("is out of reach for another store", async () => {
    const ravi = await openWalkIn(mumbai);

    expect(codeOf(await add(delhi, ravi))).toBe("WALK_IN_REQUIRED");
    expect(codeOf(await postGraphql(PLACE, undefined, delhi.token, ravi))).toBe("WALK_IN_REQUIRED");
    expect(codeOf(await postGraphql(CLOSE, { id: ravi }, delhi.token))).toBe("NOT_FOUND");
    expect((await postGraphql(WALK_INS, undefined, delhi.token)).body.data.walkIns).toEqual([]);
  });

  it("is never used for a customer who sends the header", async () => {
    const ravi = await openWalkIn(mumbai);
    const asha = await createAccount("Asha");

    await add(asha, ravi);

    expect(await cartCount(asha)).toBe(1);
    expect(await cartCount(mumbai, ravi)).toBe(0);
  });
});

describe("placeStoreOrder", () => {
  it("orders the cart for the walk-in, paid at the counter, and ends the walk-in", async () => {
    const ravi = await openWalkIn(mumbai);
    await add(mumbai, ravi);

    const response = await postGraphql(PLACE, undefined, mumbai.token, ravi);

    expect(response.body.data.placeStoreOrder).toMatchObject({
      totalPaise: 49_900,
      ...RAVI,
      address: null,
      paymentMethod: "COUNTER",
      status: "delivered",
    });
    const order = await OrderModel.findOne().lean();
    expect(order).toMatchObject({ channel: "STORE", walkInId: new Types.ObjectId(ravi) });
    expect(order?.storeId?.toString()).toBe(MUMBAI_ID);
    expect(await WalkInModel.findById(ravi).lean()).toMatchObject({
      status: "ordered",
      orderId: order?._id,
    });
    expect((await ProductModel.findById(productId).lean())?.stock).toBe(4);
    expect(codeOf(await add(mumbai, ravi))).toBe("WALK_IN_REQUIRED");
  });

  it("refuses an empty cart and keeps the walk-in open", async () => {
    const ravi = await openWalkIn(mumbai);

    expect(codeOf(await postGraphql(PLACE, undefined, mumbai.token, ravi))).toBe("EMPTY_CART");
    expect((await WalkInModel.findById(ravi).lean())?.status).toBe("open");
  });

  it("orders once when the button is pressed twice", async () => {
    const ravi = await openWalkIn(mumbai);
    await add(mumbai, ravi);

    const responses = await Promise.all(
      [1, 2].map(() => postGraphql(PLACE, undefined, mumbai.token, ravi)),
    );

    expect(responses.filter((response) => response.body.data?.placeStoreOrder)).toHaveLength(1);
    expect(await OrderModel.countDocuments()).toBe(1);
  });
});

it("refuses walk-ins to everyone who isn't store staff, and placeOrder to store staff", async () => {
  for (const role of ["CUSTOMER", "ANALYTICS", "ADMIN"] as const) {
    const { token } = await createAccount(role, role);
    for (const response of [
      await postGraphql(WALK_INS, undefined, token),
      await postGraphql(OPEN, { input: RAVI }, token),
      await postGraphql(CLOSE, { id: productId }, token),
      await postGraphql(PLACE, undefined, token),
    ]) {
      expect(codeOf(response), role).toBe("FORBIDDEN");
    }
  }
  const placeOrder =
    'mutation { placeOrder(input: { name: "A", phone: "9876543210", address: "B" }) { id } }';
  expect(codeOf(await postGraphql(placeOrder, undefined, mumbai.token))).toBe("FORBIDDEN");
});

it("explains a wrong phone number", async () => {
  const input = { name: "Ravi", phone: "123" };
  const response = await postGraphql(OPEN, { input }, mumbai.token);

  expect(response.body.errors[0].message).toBe("input.phone must be a 10-digit mobile number");
});
