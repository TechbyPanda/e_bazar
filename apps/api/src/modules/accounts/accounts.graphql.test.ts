import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { UserModel } from "#modules/users/users.model";
import { createAccount } from "#test/accounts";
import { postGraphql } from "#test/graphql";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";

const LOGIN = { email: "meera@example.com", password: "a good password" };
const NEW_PASSWORD = "another good one";

const CREATE =
  "mutation ($input: SignUpInput!) { createCustomer(input: $input) { id name email role } }";
const SET_PASSWORD =
  "mutation ($id: ID!, $password: String!) { setUserPassword(id: $id, password: $password) { id } }";
const SIGN_IN = "mutation ($input: SignInInput!) { signIn(input: $input) { refreshToken } }";
const REFRESH =
  "mutation ($token: String!) { refreshSession(refreshToken: $token) { accessToken } }";

let admin: { id: string; token: string };

function createMeera() {
  return postGraphql(CREATE, { input: { ...LOGIN, name: "Meera" } }, admin.token);
}

function signIn(password: string) {
  return postGraphql(SIGN_IN, { input: { ...LOGIN, password } });
}

beforeAll(async () => {
  await connectTestDb();
  // The unique index must exist before the duplicate test.
  await UserModel.init();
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

describe("createCustomer", () => {
  it("makes a customer who can sign in", async () => {
    const response = await createMeera();

    expect(response.body.data.createCustomer).toMatchObject({
      name: "Meera",
      email: LOGIN.email,
      role: "CUSTOMER",
    });
    expect((await signIn(LOGIN.password)).body.errors).toBeUndefined();
  });

  it("refuses an email that is taken", async () => {
    await createMeera();

    expect((await createMeera()).body.errors[0].extensions.code).toBe("EMAIL_TAKEN");
  });
});

describe("setUserPassword", () => {
  it("replaces the password and signs the account out", async () => {
    const { id } = (await createMeera()).body.data.createCustomer;
    const { refreshToken } = (await signIn(LOGIN.password)).body.data.signIn;

    await postGraphql(SET_PASSWORD, { id, password: NEW_PASSWORD }, admin.token);

    const withOld = await signIn(LOGIN.password);
    const refreshed = await postGraphql(REFRESH, { token: refreshToken });
    expect(withOld.body.errors[0].extensions.code).toBe("INVALID_CREDENTIALS");
    expect(refreshed.body.errors[0].extensions.code).toBe("UNAUTHENTICATED");
    expect((await signIn(NEW_PASSWORD)).body.errors).toBeUndefined();
  });

  it("refuses a short password and keeps the old one", async () => {
    const { id } = (await createMeera()).body.data.createCustomer;

    const response = await postGraphql(SET_PASSWORD, { id, password: "short" }, admin.token);

    expect(response.body.errors[0].extensions.code).toBe("VALIDATION_ERROR");
    expect((await signIn(LOGIN.password)).body.errors).toBeUndefined();
  });

  it("never changes an admin's password", async () => {
    const other = await createAccount("Other", "ADMIN");

    for (const { id } of [admin, other]) {
      const response = await postGraphql(SET_PASSWORD, { id, password: NEW_PASSWORD }, admin.token);
      expect(response.body.errors[0].extensions.code).toBe("NOT_FOUND");
    }
    const hashes = await UserModel.find({ role: "ADMIN" }).select("+passwordHash").lean();
    expect(hashes.map(({ passwordHash }) => passwordHash)).toEqual(["unused", "unused"]);
  });
});
