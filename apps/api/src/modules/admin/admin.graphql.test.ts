import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { createAccount } from "../../test/accounts.ts";
import { postGraphql } from "../../test/graphql.ts";
import {
  clearTestDb,
  connectTestDb,
  startTestDb,
  stopTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "../../test/testDb.ts";
import { OrderModel } from "../orders/orders.model.ts";
import { ProductModel } from "../products/products.model.ts";

const SUMMARY =
  "{ adminSummary { orderCount salesPaise productCount customerCount lowStock { name stock } } }";
const CUSTOMERS = "{ adminCustomers { total items { name email orderCount } } }";

let admin: { id: string; token: string };

async function createOrder(userId: string, totalPaise: number) {
  await OrderModel.create({
    userId,
    items: [],
    totalPaise,
    name: "Asha",
    phone: "9876543210",
    address: "MG Road",
    paymentMethod: "COD",
    status: "placed",
  });
}

async function createProduct(name: string, stock: number, isHidden = false) {
  await ProductModel.create({
    name,
    stock,
    isHidden,
    pricePaise: 100,
    imageUrl: "https://x.test/a.jpg",
  });
}

beforeAll(async () => {
  await startTestDb();
  await connectTestDb();
}, TEST_DB_HOOK_TIMEOUT_MS);

beforeEach(async () => {
  admin = await createAccount("Boss", "ADMIN");
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await stopTestDb();
});

it.each([SUMMARY, CUSTOMERS])("refuses customers and guests: %s", async (query) => {
  const customer = await createAccount("Asha");

  const asCustomer = await postGraphql(query, undefined, customer.token);
  const asGuest = await postGraphql(query);

  expect(asCustomer.body.errors[0].extensions.code).toBe("FORBIDDEN");
  expect(asGuest.body.errors[0].extensions.code).toBe("UNAUTHENTICATED");
});

it("adds up orders and sales, and lists what is running low", async () => {
  const asha = await createAccount("Asha");
  // Two orders whose sum no longer fits a 32-bit Int.
  await createOrder(asha.id, 2_000_000_000);
  await createOrder(asha.id, 1_000_000_050);
  await createProduct("Plenty", 6);
  await createProduct("Few", 5);
  await createProduct("None", 0);
  await createProduct("Hidden", 0, true);

  const response = await postGraphql(SUMMARY, undefined, admin.token);

  expect(response.body.data.adminSummary).toEqual({
    orderCount: 2,
    salesPaise: 3_000_000_050,
    productCount: 3,
    customerCount: 1,
    lowStock: [
      { name: "None", stock: 0 },
      { name: "Few", stock: 5 },
    ],
  });
});

it("shows zeros for a new shop", async () => {
  const response = await postGraphql(SUMMARY, undefined, admin.token);

  expect(response.body.data.adminSummary).toEqual({
    orderCount: 0,
    salesPaise: 0,
    productCount: 0,
    customerCount: 0,
    lowStock: [],
  });
});

it("lists customers with their own number of orders, and no admin", async () => {
  const asha = await createAccount("Asha");
  await createAccount("Ravi");
  await createOrder(asha.id, 100);
  await createOrder(asha.id, 100);

  const response = await postGraphql(CUSTOMERS, undefined, admin.token);

  expect(response.body.data.adminCustomers).toEqual({
    total: 2,
    items: [
      { name: "Ravi", email: "ravi@example.com", orderCount: 0 },
      { name: "Asha", email: "asha@example.com", orderCount: 2 },
    ],
  });
});

it("can't be asked for a password hash", async () => {
  const response = await postGraphql(
    "{ adminCustomers { items { passwordHash } } }",
    undefined,
    admin.token,
  );

  expect(response.body.errors[0].message).toContain("Cannot query field");
});
