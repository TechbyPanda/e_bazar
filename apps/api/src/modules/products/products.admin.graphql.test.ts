import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createAccount } from "#test/accounts";
import { postGraphql } from "#test/graphql";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { CartModel } from "#modules/cart/cart.model";
import { ProductModel } from "./products.model.ts";

const LAMP_DETAILS = {
  name: "Brass lamp",
  description: "Polished.",
  pricePaise: 89_900,
  imageUrl: "https://images.example.com/lamp.jpg",
};
const LAMP = { ...LAMP_DETAILS, stock: 5 };

const UNKNOWN_ID = "665f1c2e8b3a4d0012345678";

const CREATE =
  "mutation ($input: ProductInput!) { createProduct(input: $input) { id name stock isHidden } }";
const UPDATE =
  "mutation ($id: ID!, $input: ProductDetailsInput!) { updateProduct(id: $id, input: $input) { name pricePaise stock } }";
const ADJUST =
  "mutation ($id: ID!, $change: Int!) { adjustStock(id: $id, change: $change) { stock } }";
const HIDE =
  "mutation ($id: ID!, $isHidden: Boolean!) { setProductHidden(id: $id, isHidden: $isHidden) { isHidden } }";
const ADMIN_LIST = "{ adminProducts { total items { name isHidden } } }";

let admin: { id: string; token: string };

async function createLamp(overrides: Partial<typeof LAMP> = {}) {
  return (await ProductModel.create({ ...LAMP, ...overrides }))._id.toString();
}

beforeAll(async () => {
  await connectTestDb();
}, TEST_DB_HOOK_TIMEOUT_MS);

beforeEach(async () => {
  admin = await createAccount("Boss", "ADMIN");
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

describe("access", () => {
  it.each([
    [ADMIN_LIST, undefined],
    ["query ($id: ID!) { adminProduct(id: $id) { id } }", { id: UNKNOWN_ID }],
    [CREATE, { input: LAMP }],
    [UPDATE, { id: UNKNOWN_ID, input: LAMP_DETAILS }],
    [ADJUST, { id: UNKNOWN_ID, change: 1 }],
    [HIDE, { id: UNKNOWN_ID, isHidden: true }],
  ])("refuses guests and customers: %s", async (query, variables) => {
    const customer = await createAccount("Asha");

    const asGuest = await postGraphql(query, variables);
    const asCustomer = await postGraphql(query, variables, customer.token);

    expect(asGuest.body.errors[0].extensions.code).toBe("UNAUTHENTICATED");
    expect(asCustomer.body.errors[0].extensions.code).toBe("FORBIDDEN");
    expect(await ProductModel.countDocuments()).toBe(0);
  });
});

describe("createProduct", () => {
  it("puts the product in the shop straight away", async () => {
    const response = await postGraphql(CREATE, { input: LAMP }, admin.token);

    expect(response.body.data.createProduct).toMatchObject({
      name: "Brass lamp",
      stock: 5,
      isHidden: false,
    });
    const shop = await postGraphql("{ productPage { items { name pricePaise } } }");
    expect(shop.body.data.productPage.items).toEqual([{ name: "Brass lamp", pricePaise: 89_900 }]);
  });

  it.each([
    [{ name: "  " }, "name is required"],
    [{ pricePaise: 0 }, "pricePaise must be"],
    [{ pricePaise: 1_00_000_01 }, "pricePaise must be"],
    [{ stock: -1 }, "stock must be"],
    [{ imageUrl: "http://images.example.com/lamp.jpg" }, "imageUrl must be"],
    [{ imageUrl: "javascript:alert(1)" }, "imageUrl must be"],
    [{ imageUrl: "//evil.example/images/products/lamp.jpg" }, "imageUrl must be"],
    [{ imageUrl: "/images/products/../../secret.jpg" }, "imageUrl must be"],
  ])("refuses %j", async (overrides, message) => {
    const response = await postGraphql(CREATE, { input: { ...LAMP, ...overrides } }, admin.token);

    expect(response.body.errors[0].message).toContain(message);
    expect(await ProductModel.countDocuments()).toBe(0);
  });
});

describe("updateProduct", () => {
  it("changes the details and leaves the stock alone", async () => {
    const id = await createLamp();

    const response = await postGraphql(
      UPDATE,
      { id, input: { ...LAMP_DETAILS, name: "Copper lamp", pricePaise: 99_900 } },
      admin.token,
    );

    expect(response.body.data.updateProduct).toEqual({
      name: "Copper lamp",
      pricePaise: 99_900,
      stock: 5,
    });
  });

  it("answers NOT_FOUND for an unknown product", async () => {
    const response = await postGraphql(
      UPDATE,
      { id: UNKNOWN_ID, input: LAMP_DETAILS },
      admin.token,
    );

    expect(response.body.errors[0].extensions.code).toBe("NOT_FOUND");
  });
});

describe("adjustStock", () => {
  it("adds and takes out units", async () => {
    const id = await createLamp();

    const added = await postGraphql(ADJUST, { id, change: 20 }, admin.token);
    const taken = await postGraphql(ADJUST, { id, change: -25 }, admin.token);

    expect(added.body.data.adjustStock.stock).toBe(25);
    expect(taken.body.data.adjustStock.stock).toBe(0);
  });

  it("refuses to go below 0", async () => {
    const id = await createLamp();

    const response = await postGraphql(ADJUST, { id, change: -6 }, admin.token);

    expect(response.body.errors[0]).toMatchObject({
      message: "There are only 5 in stock",
      extensions: { code: "VALIDATION_ERROR" },
    });
    expect((await ProductModel.findById(id).lean())?.stock).toBe(5);
  });

  it("loses no change when many happen at once", async () => {
    const id = await createLamp({ stock: 10 });
    const changes = [5, -3, 5, -3, 5, -3];

    await Promise.all(changes.map((change) => postGraphql(ADJUST, { id, change }, admin.token)));

    expect((await ProductModel.findById(id).lean())?.stock).toBe(16);
  });
});

describe("setProductHidden", () => {
  it("takes the product out of the shop and search, but not out of the admin's list", async () => {
    const id = await createLamp();

    await postGraphql(HIDE, { id, isHidden: true }, admin.token);

    const shop = await postGraphql(
      `{ list: productPage { total } search: productPage(search: "lamp") { total } product(id: "${id}") { id } }`,
    );
    expect(shop.body.data).toEqual({ list: { total: 0 }, search: { total: 0 }, product: null });
    const list = await postGraphql(ADMIN_LIST, undefined, admin.token);
    expect(list.body.data.adminProducts).toEqual({
      total: 1,
      items: [{ name: "Brass lamp", isHidden: true }],
    });

    await postGraphql(HIDE, { id, isHidden: false }, admin.token);
    const shownAgain = await postGraphql("{ productPage { total } }");
    expect(shownAgain.body.data.productPage.total).toBe(1);
  });

  it("takes it out of carts, so the rest can still be ordered", async () => {
    const lamp = await createLamp();
    const tote = await createLamp({ name: "Tote" });
    const asha = await createAccount("Asha");
    await CartModel.create({
      userId: asha.id,
      items: [lamp, tote].map((productId) => ({ productId, quantity: 1 })),
    });
    await postGraphql(HIDE, { id: lamp, isHidden: true }, admin.token);
    const order = () =>
      postGraphql(
        'mutation { placeOrder(input: { name: "Asha", phone: "9876543210", address: "MG Road" }) { items { name } } }',
        undefined,
        asha.token,
      );

    // Hidden while the shopper was on the checkout page: refused once, because the total has changed.
    const first = await order();
    const second = await order();

    expect(first.body.errors[0].message).toContain("no longer sold");
    expect(second.body.data.placeOrder.items).toEqual([{ name: "Tote" }]);
  });
});
