import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createAccount } from "#test/accounts";
import { postGraphql } from "#test/graphql";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { CartModel } from "#modules/cart/cart.model";
import { ProductModel } from "#modules/products/products.model";
import { OrderModel } from "./orders.model.ts";

const PLACE_ORDER =
  "mutation ($input: PlaceOrderInput!) { placeOrder(input: $input) { id totalPaise paymentMethod status name items { name pricePaise quantity lineTotalPaise } } }";

const DETAILS = { name: "Asha Verma", phone: "9876543210", address: "12 MG Road, Bengaluru" };

async function createProduct(name: string, pricePaise: number, stock: number) {
  const product = await ProductModel.create({
    name,
    pricePaise,
    stock,
    imageUrl: "https://x.test/a.jpg",
  });
  return product._id.toString();
}

async function fillCart(userId: string, items: { productId: string; quantity: number }[]) {
  await CartModel.create({ userId, items });
}

async function stockOf(productId: string) {
  const product = await ProductModel.findById(productId).lean();
  return product?.stock;
}

beforeAll(async () => {
  await connectTestDb();
}, TEST_DB_HOOK_TIMEOUT_MS);

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

describe("placeOrder", () => {
  it("saves the order with copied prices, reduces stock and empties the cart", async () => {
    const { id, token } = await createAccount("Asha");
    const tote = await createProduct("Tote", 49_900, 5);
    const diya = await createProduct("Diya", 89_900, 3);
    await fillCart(id, [
      { productId: tote, quantity: 2 },
      { productId: diya, quantity: 1 },
    ]);

    const response = await postGraphql(PLACE_ORDER, { input: DETAILS }, token);

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.placeOrder).toMatchObject({
      totalPaise: 2 * 49_900 + 89_900,
      paymentMethod: "COD",
      status: "placed",
      name: "Asha Verma",
      items: [
        { name: "Tote", pricePaise: 49_900, quantity: 2, lineTotalPaise: 99_800 },
        { name: "Diya", pricePaise: 89_900, quantity: 1, lineTotalPaise: 89_900 },
      ],
    });
    expect(await OrderModel.countDocuments()).toBe(1);
    expect(await stockOf(tote)).toBe(3);
    expect(await stockOf(diya)).toBe(2);
    const cart = await postGraphql("{ cart { itemCount } }", undefined, token);
    expect(cart.body.data.cart.itemCount).toBe(0);
  });

  it("saves nothing and reduces no stock when an item has too little stock", async () => {
    const { id, token } = await createAccount("Asha");
    const tote = await createProduct("Tote", 49_900, 5);
    const diya = await createProduct("Diya", 89_900, 1);
    await fillCart(id, [
      { productId: tote, quantity: 2 },
      { productId: diya, quantity: 2 },
    ]);

    const response = await postGraphql(PLACE_ORDER, { input: DETAILS }, token);

    expect(response.body.errors[0]).toMatchObject({
      message: "Only 1 left of Diya",
      extensions: { code: "OUT_OF_STOCK" },
    });
    expect(await OrderModel.countDocuments()).toBe(0);
    expect(await stockOf(tote)).toBe(5);
    expect(await stockOf(diya)).toBe(1);
  });
});

describe("placeOrder, all or nothing", () => {
  it("puts the stock back when saving the order fails", async () => {
    const { id, token } = await createAccount("Asha");
    const tote = await createProduct("Tote", 49_900, 5);
    await fillCart(id, [{ productId: tote, quantity: 2 }]);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(OrderModel, "create").mockRejectedValue(new Error("disk full"));

    const response = await postGraphql(PLACE_ORDER, { input: DETAILS }, token);
    vi.restoreAllMocks();

    expect(response.body.errors).toHaveLength(1);
    expect(await stockOf(tote)).toBe(5);
    const cart = await postGraphql("{ cart { itemCount } }", undefined, token);
    expect(cart.body.data.cart.itemCount).toBe(2);
  });

  it("sells the last unit to only one of two buyers, and undoes the other's order", async () => {
    const buyers = [await createAccount("Asha"), await createAccount("Ravi")];
    const tote = await createProduct("Tote", 49_900, 5);
    const diya = await createProduct("Diya", 89_900, 1);
    for (const buyer of buyers) {
      await fillCart(buyer.id, [
        { productId: tote, quantity: 1 },
        { productId: diya, quantity: 1 },
      ]);
    }

    const responses = await Promise.all(
      buyers.map((buyer) => postGraphql(PLACE_ORDER, { input: DETAILS }, buyer.token)),
    );

    const errors = responses.flatMap((response) => response.body.errors ?? []);
    expect(errors.map((error) => error.extensions.code)).toEqual(["OUT_OF_STOCK"]);
    expect(await OrderModel.countDocuments()).toBe(1);
    expect(await stockOf(tote)).toBe(4);
    expect(await stockOf(diya)).toBe(0);
  });

  it("orders a cart once when the button is pressed twice", async () => {
    const { id, token } = await createAccount("Asha");
    const tote = await createProduct("Tote", 49_900, 5);
    await fillCart(id, [{ productId: tote, quantity: 2 }]);

    const responses = await Promise.all(
      [1, 2].map(() => postGraphql(PLACE_ORDER, { input: DETAILS }, token)),
    );

    const errors = responses.flatMap((response) => response.body.errors ?? []);
    expect(errors.map((error) => error.extensions.code)).toEqual(["EMPTY_CART"]);
    expect(await OrderModel.countDocuments()).toBe(1);
    expect(await stockOf(tote)).toBe(3);
  });
});

describe("order", () => {
  it("opens for its buyer and nobody else", async () => {
    const asha = await createAccount("Asha");
    const ravi = await createAccount("Ravi");
    const tote = await createProduct("Tote", 49_900, 5);
    await fillCart(asha.id, [{ productId: tote, quantity: 1 }]);
    const placed = await postGraphql(PLACE_ORDER, { input: DETAILS }, asha.token);
    const { id } = placed.body.data.placeOrder;

    const open = (token?: string) =>
      postGraphql("query ($id: ID!) { order(id: $id) { id } }", { id }, token);

    expect((await open(asha.token)).body.data.order).toEqual({ id });
    expect((await open(ravi.token)).body.data.order).toBeNull();
    expect((await open()).body.errors[0].extensions.code).toBe("UNAUTHENTICATED");
  });
});

describe("order items", () => {
  it("show the product's picture, also after it left the shop, and none when it is gone", async () => {
    const { id: userId, token } = await createAccount("Asha");
    const tote = await createProduct("Tote", 49_900, 5);
    const diya = await createProduct("Diya", 89_900, 5);
    await fillCart(userId, [
      { productId: tote, quantity: 1 },
      { productId: diya, quantity: 1 },
    ]);
    const { id } = (await postGraphql(PLACE_ORDER, { input: DETAILS }, token)).body.data.placeOrder;
    await ProductModel.updateOne({ _id: tote }, { isHidden: true });
    await ProductModel.deleteOne({ _id: diya });

    const { body } = await postGraphql(
      "query ($id: ID!) { order(id: $id) { items { name imageUrl } } }",
      { id },
      token,
    );

    expect(body.data.order.items).toEqual([
      { name: "Tote", imageUrl: "https://x.test/a.jpg" },
      { name: "Diya", imageUrl: null },
    ]);
  });
});

describe("myOrders", () => {
  const MY_ORDERS =
    "query ($page: Int, $limit: Int) { myOrders(page: $page, limit: $limit) { total totalPages items { id } } }";

  async function placeOrder(buyer: { id: string; token: string }, productId: string) {
    await CartModel.updateOne(
      { userId: buyer.id },
      { $set: { items: [{ productId, quantity: 1 }] } },
      { upsert: true },
    );
    const response = await postGraphql(PLACE_ORDER, { input: DETAILS }, buyer.token);
    return response.body.data.placeOrder.id as string;
  }

  it("lists only the signed-in person's orders, newest first, in pages", async () => {
    const asha = await createAccount("Asha");
    const ravi = await createAccount("Ravi");
    const tote = await createProduct("Tote", 49_900, 5);
    const first = await placeOrder(asha, tote);
    await placeOrder(ravi, tote);
    const second = await placeOrder(asha, tote);

    const all = await postGraphql(MY_ORDERS, {}, asha.token);
    const lastPage = await postGraphql(MY_ORDERS, { page: 2, limit: 1 }, asha.token);

    expect(all.body.data.myOrders).toEqual({
      total: 2,
      totalPages: 1,
      items: [{ id: second }, { id: first }],
    });
    expect(lastPage.body.data.myOrders).toEqual({
      total: 2,
      totalPages: 2,
      items: [{ id: first }],
    });
  });

  it("asks a guest to sign in", async () => {
    const response = await postGraphql(MY_ORDERS);

    expect(response.body.errors[0].extensions.code).toBe("UNAUTHENTICATED");
  });
});
