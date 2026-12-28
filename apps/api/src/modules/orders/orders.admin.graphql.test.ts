import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createAccount } from "#test/accounts";
import { postGraphql } from "#test/graphql";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { StoreModel } from "#modules/stores/stores.model";
import type { OrderStatus } from "./orders.constants.ts";
import { OrderModel } from "./orders.model.ts";

const LIST =
  "query ($status: OrderStatus) { adminOrders(status: $status) { total items { name status } } }";
const ADVANCE =
  "mutation ($id: ID!, $to: OrderStatus!) { advanceOrder(id: $id, to: $to) { status } }";
const UNKNOWN_ID = "665f1c2e8b3a4d0012345678";

let admin: { id: string; token: string };
let buyer: { id: string; token: string };

async function createOrder(name: string, status: OrderStatus = "placed") {
  const order = await OrderModel.create({
    userId: buyer.id,
    items: [
      { productId: UNKNOWN_ID, name: "Tote", pricePaise: 100, quantity: 1, lineTotalPaise: 100 },
    ],
    totalPaise: 100,
    name,
    phone: "9876543210",
    address: "MG Road",
    paymentMethod: "COD",
    status,
  });
  return order._id.toString();
}

beforeAll(async () => {
  await connectTestDb();
}, TEST_DB_HOOK_TIMEOUT_MS);

beforeEach(async () => {
  admin = await createAccount("Boss", "ADMIN");
  buyer = await createAccount("Asha");
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

it("refuses customers and guests", async () => {
  const id = await createOrder("Asha");

  for (const [query, variables] of [
    [LIST, {}],
    [ADVANCE, { id, to: "shipped" }],
  ] as const) {
    const asCustomer = await postGraphql(query, variables, buyer.token);
    const asGuest = await postGraphql(query, variables);
    expect(asCustomer.body.errors[0].extensions.code).toBe("FORBIDDEN");
    expect(asGuest.body.errors[0].extensions.code).toBe("UNAUTHENTICATED");
  }
  expect((await OrderModel.findById(id).lean())?.status).toBe("placed");
});

describe("adminOrders", () => {
  it("lists every order newest first, or only one status", async () => {
    await createOrder("First");
    await createOrder("Second", "shipped");

    const all = await postGraphql(LIST, {}, admin.token);
    const shipped = await postGraphql(LIST, { status: "shipped" }, admin.token);

    expect(all.body.data.adminOrders).toEqual({
      total: 2,
      items: [
        { name: "Second", status: "shipped" },
        { name: "First", status: "placed" },
      ],
    });
    expect(shipped.body.data.adminOrders).toMatchObject({ total: 1, items: [{ name: "Second" }] });
  });
});

describe("adminOrders, by where the order was placed", () => {
  const BY_SOURCE =
    "query ($channel: OrderChannel, $storeId: ID, $status: OrderStatus) { adminOrders(channel: $channel, storeId: $storeId, status: $status) { total items { name channel store { name } } } }";

  async function createStoreOrder(name: string, store: string) {
    const { _id } = await StoreModel.create({ name: store });
    await OrderModel.updateOne(
      { _id: await createOrder(name, "delivered") },
      { $set: { channel: "STORE", storeId: _id } },
    );
    return _id.toString();
  }

  it("tells online orders and each store's apart", async () => {
    await createOrder("Asha");
    // As saved before stores existed.
    await OrderModel.collection.updateOne({ name: "Asha" }, { $unset: { channel: "" } });
    const mumbaiId = await createStoreOrder("Ravi", "Mumbai");
    await createStoreOrder("Meera", "Delhi");
    const list = async (variables: Record<string, unknown>) =>
      (await postGraphql(BY_SOURCE, variables, admin.token)).body.data.adminOrders;

    const asha = { name: "Asha", channel: "ONLINE", store: null };
    const ravi = { name: "Ravi", channel: "STORE", store: { name: "Mumbai" } };
    const meera = { name: "Meera", channel: "STORE", store: { name: "Delhi" } };
    expect(await list({})).toEqual({ total: 3, items: [meera, ravi, asha] });
    expect(await list({ channel: "ONLINE" })).toEqual({ total: 1, items: [asha] });
    expect(await list({ channel: "STORE" })).toEqual({ total: 2, items: [meera, ravi] });
    expect(await list({ storeId: mumbaiId })).toEqual({ total: 1, items: [ravi] });
    expect(await list({ storeId: mumbaiId, status: "placed" })).toEqual({ total: 0, items: [] });
  });
});

describe("advanceOrder", () => {
  it("moves placed → shipped → delivered, and the buyer sees it", async () => {
    const id = await createOrder("Asha");

    const shipped = await postGraphql(ADVANCE, { id, to: "shipped" }, admin.token);
    const delivered = await postGraphql(ADVANCE, { id, to: "delivered" }, admin.token);

    expect(shipped.body.data.advanceOrder.status).toBe("shipped");
    expect(delivered.body.data.advanceOrder.status).toBe("delivered");
    const seen = await postGraphql(`{ order(id: "${id}") { status } }`, undefined, buyer.token);
    expect(seen.body.data.order.status).toBe("delivered");
  });

  it.each<[OrderStatus, OrderStatus]>([
    ["delivered", "shipped"],
    ["shipped", "placed"],
    ["placed", "delivered"],
    ["shipped", "shipped"],
  ])("refuses %s → %s", async (from, to) => {
    const id = await createOrder("Asha", from);

    const response = await postGraphql(ADVANCE, { id, to }, admin.token);

    expect(response.body.errors[0].extensions.code).toBe("VALIDATION_ERROR");
    expect((await OrderModel.findById(id).lean())?.status).toBe(from);
  });

  it("answers NOT_FOUND for an unknown order", async () => {
    const response = await postGraphql(ADVANCE, { id: UNKNOWN_ID, to: "shipped" }, admin.token);

    expect(response.body.errors[0].extensions.code).toBe("NOT_FOUND");
  });
});
