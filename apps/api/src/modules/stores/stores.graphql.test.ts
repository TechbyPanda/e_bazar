import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createAccount } from "#test/accounts";
import { postGraphql } from "#test/graphql";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import type { Role } from "#modules/users/users.constants";
import { UserModel } from "#modules/users/users.model";
import { StoreModel } from "./stores.model.ts";

const ID = "665f1c2e8b3a4d0012345678";
const LOGIN = { email: "mumbai@example.com", password: "a good password" };
const MUMBAI = { ...LOGIN, name: "Mumbai" };

const STORES = "{ stores { id name isActive email } }";
const CREATE =
  "mutation ($input: AccountInput!) { createStore(input: $input) { id name isActive email } }";
const SET_ACTIVE =
  "mutation ($id: ID!, $isActive: Boolean!) { setStoreActive(id: $id, isActive: $isActive) { id } }";
const CREATE_ANALYST =
  "mutation ($input: AccountInput!) { createAnalyticsUser(input: $input) { name email } }";
const SIGN_IN = "mutation ($input: SignInInput!) { signIn(input: $input) { accessToken } }";
const ME = "{ me { role store { name } } }";

let admin: { token: string };

async function createMumbai() {
  const response = await postGraphql(CREATE, { input: MUMBAI }, admin.token);
  return response.body.data.createStore.id as string;
}

beforeAll(async () => {
  await connectTestDb();
  // The unique indexes must exist before the duplicate tests.
  await Promise.all([UserModel.init(), StoreModel.init()]);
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

// Every admin operation of the whole API, so a new role can't slip into one of them.
const PRODUCT = '{ name: "A", description: "", pricePaise: 1, imageUrl: "https://x.test/a.jpg"';
const ADMIN_OPERATIONS = [
  "{ stores { id } }",
  "{ analyticsUsers { id } }",
  "{ adminSummary { orderCount } }",
  "{ adminCustomers { total } }",
  "{ adminOrders { total } }",
  "{ adminProducts { total } }",
  `{ adminProduct(id: "${ID}") { id } }`,
  'mutation { createStore(input: { name: "A", email: "a@x.test", password: "12345678" }) { id } }',
  'mutation { createAnalyticsUser(input: { name: "A", email: "a@x.test", password: "12345678" }) { id } }',
  'mutation { createCustomer(input: { name: "A", email: "a@x.test", password: "12345678" }) { id } }',
  "{ coupons { id } }",
  'mutation { createCoupon(input: { code: "ABC", kind: MAIN, percent: 10 }) { id } }',
  `mutation { setCouponActive(id: "${ID}", isActive: true) { id } }`,
  "{ giftCards { id } }",
  "mutation { createGiftCard(input: { amountPaise: 10000 }) { code } }",
  `mutation { setGiftCardActive(id: "${ID}", isActive: true) { id } }`,
  `mutation { setUserPassword(id: "${ID}", password: "12345678") { id } }`,
  `mutation { setStoreActive(id: "${ID}", isActive: true) { id } }`,
  `mutation { advanceOrder(id: "${ID}", to: shipped) { id } }`,
  `mutation { createProduct(input: ${PRODUCT}, stock: 1 }) { id } }`,
  `mutation { updateProduct(id: "${ID}", input: ${PRODUCT} }) { id } }`,
  `mutation { adjustStock(id: "${ID}", change: 1) { id } }`,
  `mutation { setProductHidden(id: "${ID}", isHidden: true) { id } }`,
];

describe.each<Role>(["CUSTOMER", "STORE_STAFF", "ANALYTICS"])("%s", (role) => {
  it("is refused every admin operation", async () => {
    const { token } = await createAccount("Someone", role);

    for (const operation of ADMIN_OPERATIONS) {
      const response = await postGraphql(operation, undefined, token);
      expect(response.body.errors?.[0].extensions.code, operation).toBe("FORBIDDEN");
    }
  });
});

describe("createStore", () => {
  it("makes a store whose staff can sign in", async () => {
    const id = await createMumbai();

    const signIn = await postGraphql(SIGN_IN, { input: LOGIN });
    const me = await postGraphql(ME, undefined, signIn.body.data.signIn.accessToken);
    const stores = await postGraphql(STORES, undefined, admin.token);

    expect(me.body.data.me).toEqual({ role: "STORE_STAFF", store: { name: "Mumbai" } });
    expect(stores.body.data.stores).toEqual([
      { id, name: "Mumbai", isActive: true, email: LOGIN.email },
    ]);
  });

  it("makes nothing when the email is taken", async () => {
    await createAccount("Mumbai");

    const response = await postGraphql(CREATE, { input: MUMBAI }, admin.token);

    expect(response.body.errors[0].extensions.code).toBe("EMAIL_TAKEN");
    expect(await StoreModel.countDocuments()).toBe(0);
  });

  it("refuses a name that is taken, whatever its letter case", async () => {
    await createMumbai();

    const response = await postGraphql(
      CREATE,
      { input: { ...MUMBAI, name: "MUMBAI", email: "other@example.com" } },
      admin.token,
    );

    expect(response.body.errors[0].message).toBe("A store with this name already exists");
    expect(await UserModel.countDocuments({ role: "STORE_STAFF" })).toBe(1);
  });
});

describe("setStoreActive", () => {
  it("turns a store off at once, and on again", async () => {
    const id = await createMumbai();
    const { accessToken } = (await postGraphql(SIGN_IN, { input: LOGIN })).body.data.signIn;

    await postGraphql(SET_ACTIVE, { id, isActive: false }, admin.token);
    const whileOff = await postGraphql(ME, undefined, accessToken);
    const signInWhileOff = await postGraphql(SIGN_IN, { input: LOGIN });
    await postGraphql(SET_ACTIVE, { id, isActive: true }, admin.token);

    expect(whileOff.body.data.me).toBeNull();
    expect(signInWhileOff.body.errors[0].extensions.code).toBe("ACCOUNT_DISABLED");
    expect((await postGraphql(SIGN_IN, { input: LOGIN })).body.errors).toBeUndefined();
  });

  it("answers NOT_FOUND for an unknown store", async () => {
    const response = await postGraphql(SET_ACTIVE, { id: ID, isActive: false }, admin.token);

    expect(response.body.errors[0].extensions.code).toBe("NOT_FOUND");
  });
});

describe("createAnalyticsUser", () => {
  it("makes an account with the analytics role", async () => {
    const input = { ...LOGIN, name: "Meera", email: "meera@example.com" };

    await postGraphql(CREATE_ANALYST, { input }, admin.token);

    const list = await postGraphql("{ analyticsUsers { name email } }", undefined, admin.token);
    expect(list.body.data.analyticsUsers).toEqual([{ name: "Meera", email: "meera@example.com" }]);
    const signIn = await postGraphql(SIGN_IN, {
      input: { email: input.email, password: input.password },
    });
    const me = await postGraphql(ME, undefined, signIn.body.data.signIn.accessToken);
    expect(me.body.data.me).toEqual({ role: "ANALYTICS", store: null });
  });
});
