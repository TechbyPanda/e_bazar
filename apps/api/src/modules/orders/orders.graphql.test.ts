import request from "supertest";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { app } from "../../app.ts";
import {
  clearTestDb,
  connectTestDb,
  startTestDb,
  stopTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "../../test/testDb.ts";
import { CartModel } from "../cart/cart.model.ts";
import { ProductModel } from "../products/products.model.ts";
import { DEMO_USER_ID } from "../users/users.constants.ts";
import { UserModel } from "../users/users.model.ts";
import { OrderModel } from "./orders.model.ts";

const PLACE_ORDER =
  "mutation ($input: PlaceOrderInput!) { placeOrder(input: $input) { id totalPaise paymentMethod status name items { name pricePaise quantity lineTotalPaise } } }";

const DETAILS = { name: "Asha Verma", phone: "9876543210", address: "12 MG Road, Bengaluru" };

function postQuery(query: string, variables?: Record<string, unknown>) {
  return request(app).post("/graphql").send({ query, variables });
}

async function createProduct(name: string, pricePaise: number, stock: number) {
  const product = await ProductModel.create({
    name,
    pricePaise,
    stock,
    imageUrl: "https://x.test/a.jpg",
  });
  return product._id.toString();
}

async function fillCart(items: { productId: string; quantity: number }[]) {
  await CartModel.create({ userId: DEMO_USER_ID, items });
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
    await UserModel.create({ _id: DEMO_USER_ID, email: "asha@example.com", ...DETAILS });
    const tote = await createProduct("Tote", 49_900, 5);
    const diya = await createProduct("Diya", 89_900, 3);
    await fillCart([
      { productId: tote, quantity: 2 },
      { productId: diya, quantity: 1 },
    ]);

    const response = await postQuery(PLACE_ORDER, { input: DETAILS });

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
    const cart = await postQuery("{ cart { itemCount } }");
    expect(cart.body.data.cart.itemCount).toBe(0);
  });

  it("saves nothing and reduces no stock when an item has too little stock", async () => {
    await UserModel.create({ _id: DEMO_USER_ID, email: "asha@example.com", ...DETAILS });
    const tote = await createProduct("Tote", 49_900, 5);
    const diya = await createProduct("Diya", 89_900, 1);
    await fillCart([
      { productId: tote, quantity: 2 },
      { productId: diya, quantity: 2 },
    ]);

    const response = await postQuery(PLACE_ORDER, { input: DETAILS });

    expect(response.body.errors[0]).toMatchObject({
      message: "Only 1 left of Diya",
      extensions: { code: "OUT_OF_STOCK" },
    });
    expect(await OrderModel.countDocuments()).toBe(0);
    expect(await stockOf(tote)).toBe(5);
    expect(await stockOf(diya)).toBe(1);
  });
});
