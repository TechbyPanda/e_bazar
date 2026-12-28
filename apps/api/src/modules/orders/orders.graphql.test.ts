import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createAccount } from "../../test/accounts.ts";
import { postGraphql } from "../../test/graphql.ts";
import {
  clearTestDb,
  connectTestDb,
  startTestDb,
  stopTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "../../test/testDb.ts";
import { CartModel } from "../cart/cart.model.ts";
import { ProductModel } from "../products/products.model.ts";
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
  await startTestDb();
  await connectTestDb();
}, TEST_DB_HOOK_TIMEOUT_MS);

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await stopTestDb();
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
