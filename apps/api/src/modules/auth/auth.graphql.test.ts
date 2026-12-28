import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { postGraphql } from "../../test/graphql.ts";
import {
  clearTestDb,
  connectTestDb,
  startTestDb,
  stopTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "../../test/testDb.ts";
import { UserModel } from "../users/users.model.ts";
import { SessionModel } from "./sessions.model.ts";

const SIGN_UP =
  "mutation ($input: SignUpInput!) { signUp(input: $input) { token expiresAt user { name email role } } }";
const SIGN_IN =
  "mutation ($input: SignInInput!) { signIn(input: $input) { token user { email } } }";
const ME = "{ me { email role } }";

const CREDENTIALS = { email: "asha@example.com", password: "a good password" };
const ASHA = { ...CREDENTIALS, name: "Asha" };

async function signUp() {
  const response = await postGraphql(SIGN_UP, { input: ASHA });
  return response.body.data.signUp.token as string;
}

beforeAll(async () => {
  await startTestDb();
  await connectTestDb();
  // The unique email index must exist before the duplicate tests.
  await UserModel.init();
}, TEST_DB_HOOK_TIMEOUT_MS);

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await stopTestDb();
});

describe("signUp", () => {
  it("creates a customer and signs them in", async () => {
    const response = await postGraphql(SIGN_UP, {
      input: { ...ASHA, email: " Asha@Example.com " },
    });

    const { token, user } = response.body.data.signUp;
    expect(user).toEqual({ name: "Asha", email: "asha@example.com", role: "CUSTOMER" });
    const me = await postGraphql(ME, undefined, token);
    expect(me.body.data.me).toEqual({ email: "asha@example.com", role: "CUSTOMER" });
  });

  it("stores neither the password nor the session token", async () => {
    const token = await signUp();

    const stored = JSON.stringify([
      await UserModel.find().select("+passwordHash").lean(),
      await SessionModel.find().lean(),
    ]);
    expect(stored).toContain("passwordHash");
    expect(stored).not.toContain(ASHA.password);
    expect(stored).not.toContain(token);
  });

  it("refuses an email that already has an account, whatever its letter case", async () => {
    await signUp();

    const response = await postGraphql(SIGN_UP, { input: { ...ASHA, email: "ASHA@example.com" } });

    expect(response.body.errors[0].extensions.code).toBe("EMAIL_TAKEN");
    expect(await UserModel.countDocuments()).toBe(1);
  });

  it("creates one account when the same email signs up twice at once", async () => {
    await Promise.all([1, 2].map(() => postGraphql(SIGN_UP, { input: ASHA })));

    expect(await UserModel.countDocuments()).toBe(1);
  });

  it("can't be used to become an admin", async () => {
    const response = await postGraphql(SIGN_UP, { input: { ...ASHA, role: "ADMIN" } });

    expect(response.body.errors).toHaveLength(1);
    expect(await UserModel.countDocuments()).toBe(0);
  });

  it.each([
    [{ password: "short" }, "password must be 8 to 128 characters"],
    [{ email: "asha" }, "email must be a valid email address"],
    [{ name: " " }, "name is required"],
  ])("refuses %j", async (overrides, message) => {
    const response = await postGraphql(SIGN_UP, { input: { ...ASHA, ...overrides } });

    expect(response.body.errors[0].message).toContain(message);
    expect(response.body.errors[0].extensions.code).toBe("VALIDATION_ERROR");
  });
});

describe("signIn", () => {
  it("signs in with the right password", async () => {
    await signUp();

    const response = await postGraphql(SIGN_IN, { input: CREDENTIALS });

    expect(response.body.data.signIn.user.email).toBe(ASHA.email);
  });

  it("answers the same for a wrong password and an unknown email", async () => {
    await signUp();

    const wrongPassword = await postGraphql(SIGN_IN, {
      input: { ...CREDENTIALS, password: "another password" },
    });
    const unknownEmail = await postGraphql(SIGN_IN, {
      input: { ...CREDENTIALS, email: "nobody@example.com" },
    });

    expect(wrongPassword.body.errors[0].extensions.code).toBe("INVALID_CREDENTIALS");
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });
});

describe("sessions", () => {
  it("end on sign-out, only for that device", async () => {
    const phone = await signUp();
    const signIn = await postGraphql(SIGN_IN, { input: CREDENTIALS });
    const laptop = signIn.body.data.signIn.token;

    await postGraphql("mutation { signOut }", undefined, phone);

    expect((await postGraphql(ME, undefined, phone)).body.data.me).toBeNull();
    expect((await postGraphql(ME, undefined, laptop)).body.data.me).not.toBeNull();
  });

  it("stop working once they expire", async () => {
    const token = await signUp();
    await SessionModel.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });

    expect((await postGraphql(ME, undefined, token)).body.data.me).toBeNull();
  });

  it("aren't needed to ask who is signed in: a guest gets null", async () => {
    expect((await postGraphql(ME)).body).toEqual({ data: { me: null } });
  });

  it("don't exist for a made-up token", async () => {
    await signUp();

    expect((await postGraphql(ME, undefined, "made-up")).body.data.me).toBeNull();
  });
});
