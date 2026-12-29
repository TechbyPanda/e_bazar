import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createAccount } from "#test/accounts";
import { postGraphql } from "#test/graphql";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { ProductModel } from "#modules/products/products.model";

const ADD_TO_CART =
  "mutation ($productId: ID!, $quantity: Int) { addToCart(productId: $productId, quantity: $quantity) { itemCount totalPaise items { quantity lineTotalPaise product { name } } } }";

async function createProduct(name: string, pricePaise: number, stock: number) {
  const product = await ProductModel.create({
    name,
    pricePaise,
    stock,
    imageUrl: "https://x.test/a.jpg",
  });
  return product._id.toString();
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

describe("addToCart", () => {
  it("adds up line totals and the cart total for two products", async () => {
    const { token } = await createAccount("Asha");
    const tote = await createProduct("Tote", 49_900, 5);
    const diya = await createProduct("Diya", 89_900, 5);

    await postGraphql(ADD_TO_CART, { productId: tote, quantity: 2 }, token);
    await postGraphql(ADD_TO_CART, { productId: diya }, token);
    const response = await postGraphql(ADD_TO_CART, { productId: tote }, token);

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
    const { token } = await createAccount("Asha");
    const tote = await createProduct("Tote", 49_900, 2);
    await postGraphql(ADD_TO_CART, { productId: tote, quantity: 2 }, token);

    const response = await postGraphql(ADD_TO_CART, { productId: tote }, token);
    const cart = await postGraphql("{ cart { itemCount } }", undefined, token);

    expect(response.body.errors[0]).toMatchObject({
      message: "Only 2 left of Tote",
      extensions: { code: "OUT_OF_STOCK" },
    });
    expect(cart.body.data.cart.itemCount).toBe(2);
  });

  it("keeps both products when they are added at the same moment", async () => {
    const { token } = await createAccount("Asha");
    const ids = await Promise.all(
      ["Tote", "Diya", "Lamp", "Shawl"].map((name) => createProduct(name, 100, 5)),
    );

    await Promise.all(ids.map((productId) => postGraphql(ADD_TO_CART, { productId }, token)));

    const cart = await postGraphql("{ cart { itemCount } }", undefined, token);
    expect(cart.body.data.cart.itemCount).toBe(4);
  });

  it("knows a product by its id in capital letters too", async () => {
    const { token } = await createAccount("Asha");
    const tote = await createProduct("Tote", 100, 5);

    await postGraphql(ADD_TO_CART, { productId: tote }, token);
    const response = await postGraphql(ADD_TO_CART, { productId: tote.toUpperCase() }, token);

    expect(response.body.data.addToCart.items).toMatchObject([{ quantity: 2 }]);
  });

  it("asks a guest to sign in", async () => {
    const tote = await createProduct("Tote", 49_900, 2);

    const response = await postGraphql(ADD_TO_CART, { productId: tote });

    expect(response.body.errors[0]).toMatchObject({
      message: "Sign in required",
      extensions: { code: "UNAUTHENTICATED" },
    });
  });
});

describe("cart", () => {
  it("belongs to one person: nobody sees or changes another's", async () => {
    const asha = await createAccount("Asha");
    const ravi = await createAccount("Ravi");
    const tote = await createProduct("Tote", 49_900, 5);
    await postGraphql(ADD_TO_CART, { productId: tote, quantity: 2 }, asha.token);

    await postGraphql(ADD_TO_CART, { productId: tote, quantity: 1 }, ravi.token);

    const cartOf = async (token: string) =>
      (await postGraphql("{ cart { itemCount } }", undefined, token)).body.data.cart.itemCount;
    expect(await cartOf(asha.token)).toBe(2);
    expect(await cartOf(ravi.token)).toBe(1);
  });
});
