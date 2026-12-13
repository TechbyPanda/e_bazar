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
import { ProductModel } from "../products/products.model.ts";
import { DEMO_USER_ID } from "../users/users.constants.ts";
import { UserModel } from "../users/users.model.ts";

const ADD_TO_CART =
  "mutation ($productId: ID!, $quantity: Int) { addToCart(productId: $productId, quantity: $quantity) { itemCount totalPaise items { quantity lineTotalPaise product { name } } } }";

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

async function createDemoUser() {
  await UserModel.create({
    _id: DEMO_USER_ID,
    name: "Asha",
    email: "asha@example.com",
    phone: "9876543210",
    address: "12 MG Road",
  });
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

describe("addToCart", () => {
  it("adds up line totals and the cart total for two products", async () => {
    await createDemoUser();
    const tote = await createProduct("Tote", 49_900, 5);
    const diya = await createProduct("Diya", 89_900, 5);

    await postQuery(ADD_TO_CART, { productId: tote, quantity: 2 });
    await postQuery(ADD_TO_CART, { productId: diya });
    const response = await postQuery(ADD_TO_CART, { productId: tote });

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.addToCart).toEqual({
      itemCount: 4,
      totalPaise: 3 * 49_900 + 89_900,
      items: [
        { quantity: 1, lineTotalPaise: 89_900, product: { name: "Diya" } },
        { quantity: 3, lineTotalPaise: 3 * 49_900, product: { name: "Tote" } },
      ],
    });
  });

  it("refuses more than the stock and leaves the cart unchanged", async () => {
    await createDemoUser();
    const tote = await createProduct("Tote", 49_900, 2);
    await postQuery(ADD_TO_CART, { productId: tote, quantity: 2 });

    const response = await postQuery(ADD_TO_CART, { productId: tote });
    const cart = await postQuery("{ cart { itemCount } }");

    expect(response.body.errors[0]).toMatchObject({
      message: "Only 2 left of Tote",
      extensions: { code: "OUT_OF_STOCK" },
    });
    expect(cart.body.data.cart.itemCount).toBe(2);
  });

  it("answers UNAUTHENTICATED when the user doesn't exist", async () => {
    const tote = await createProduct("Tote", 49_900, 2);

    const response = await postQuery(ADD_TO_CART, { productId: tote });

    expect(response.body.errors[0]).toMatchObject({
      message: "Sign in required",
      extensions: { code: "UNAUTHENTICATED" },
    });
  });
});
