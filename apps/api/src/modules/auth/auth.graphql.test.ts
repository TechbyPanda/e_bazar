import { SignJWT } from "jose";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createAccount } from "#test/accounts";
import { postGraphql } from "#test/graphql";
import {
  clearTestDb,
  connectTestDb,
  disconnectTestDb,
  TEST_DB_HOOK_TIMEOUT_MS,
} from "#test/testDb";
import { UserModel } from "#modules/users/users.model";
import { REFRESH_GRACE_MS } from "./auth.constants.ts";
import { RefreshTokenModel } from "./refreshTokens.model.ts";

const SIGN_UP =
  "mutation ($input: SignUpInput!) { signUp(input: $input) { accessToken refreshToken user { name email role } } }";
const SIGN_IN =
  "mutation ($input: SignInInput!) { signIn(input: $input) { accessToken refreshToken user { email } } }";
const REFRESH =
  "mutation ($refreshToken: String!) { refreshSession(refreshToken: $refreshToken) { accessToken refreshToken } }";
const SIGN_OUT = "mutation ($refreshToken: String!) { signOut(refreshToken: $refreshToken) }";
const CHANGE_PASSWORD =
  "mutation ($input: ChangePasswordInput!) { changePassword(input: $input) { accessToken refreshToken } }";
const ME = "{ me { email role } }";

const CREDENTIALS = { email: "asha@example.com", password: "a good password" };
const ASHA = { ...CREDENTIALS, name: "Asha" };

async function signUp() {
  const response = await postGraphql(SIGN_UP, { input: ASHA });
  return response.body.data.signUp as { accessToken: string; refreshToken: string };
}

async function refresh(refreshToken: string) {
  const { body } = await postGraphql(REFRESH, { refreshToken });
  return {
    tokens: body.data?.refreshSession as { accessToken: string; refreshToken: string } | undefined,
    code: body.errors?.[0].extensions.code as string | undefined,
  };
}

async function isSignedIn(accessToken: string) {
  return (await postGraphql(ME, undefined, accessToken)).body.data.me !== null;
}

// Only the clock of Date: real timers keep MongoDB and the requests running.
function moveTime(ms: number) {
  vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + ms });
}

beforeAll(async () => {
  await connectTestDb();
  // The unique email index must exist before the duplicate tests.
  await UserModel.init();
}, TEST_DB_HOOK_TIMEOUT_MS);

afterEach(async () => {
  vi.useRealTimers();
  await clearTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

describe("signUp", () => {
  it("creates a customer and signs them in", async () => {
    const response = await postGraphql(SIGN_UP, {
      input: { ...ASHA, email: " Asha@Example.com " },
    });

    const { accessToken, user } = response.body.data.signUp;
    expect(user).toEqual({ name: "Asha", email: "asha@example.com", role: "CUSTOMER" });
    const me = await postGraphql(ME, undefined, accessToken);
    expect(me.body.data.me).toEqual({ email: "asha@example.com", role: "CUSTOMER" });
  });

  it("stores neither the password nor the refresh token", async () => {
    const { refreshToken } = await signUp();

    const stored = JSON.stringify([
      await UserModel.find().select("+passwordHash").lean(),
      await RefreshTokenModel.find().lean(),
    ]);
    expect(stored).toContain("passwordHash");
    expect(stored).not.toContain(ASHA.password);
    expect(stored).not.toContain(refreshToken);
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

describe("access token", () => {
  it("stops working after 15 minutes", async () => {
    const { accessToken } = await signUp();
    expect(await isSignedIn(accessToken)).toBe(true);

    moveTime(15 * 60 * 1000 + 1000);

    expect(await isSignedIn(accessToken)).toBe(false);
  });

  it("is refused when it was signed with another key", async () => {
    await signUp();
    const user = await UserModel.findOne().lean();
    const forged = await new SignJWT()
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(String(user?._id))
      .setExpirationTime("15m")
      .sign(new TextEncoder().encode("a-secret-that-an-attacker-made-up-123"));

    expect(await isSignedIn(forged)).toBe(false);
  });

  it("is refused when it isn't signed at all", async () => {
    await signUp();
    const user = await UserModel.findOne().lean();
    const encode = (part: object) => Buffer.from(JSON.stringify(part)).toString("base64url");
    const exp = Math.floor(Date.now() / 1000) + 900;
    const unsigned = `${encode({ alg: "none" })}.${encode({ sub: String(user?._id), exp })}.`;

    expect(await isSignedIn(unsigned)).toBe(false);
  });

  it("isn't needed to ask who is signed in: a guest gets null", async () => {
    expect((await postGraphql(ME)).body).toEqual({ data: { me: null } });
  });
});

describe("refreshSession", () => {
  it("gives a new pair that works", async () => {
    const first = await signUp();

    const { tokens } = await refresh(first.refreshToken);

    expect(tokens?.refreshToken).not.toBe(first.refreshToken);
    expect(await isSignedIn(tokens?.accessToken ?? "")).toBe(true);
  });

  it("lets two requests refresh at the same moment", async () => {
    const { refreshToken } = await signUp();

    const results = await Promise.all([refresh(refreshToken), refresh(refreshToken)]);

    expect(results.map(({ code }) => code)).toEqual([undefined, undefined]);
  });

  it("ends the whole sign-in when an old token comes back later", async () => {
    const stolen = (await signUp()).refreshToken;
    const { tokens } = await refresh(stolen);

    moveTime(REFRESH_GRACE_MS + 1000);

    expect((await refresh(stolen)).code).toBe("UNAUTHENTICATED");
    expect((await refresh(tokens?.refreshToken ?? "")).code).toBe("UNAUTHENTICATED");
  });

  it("refuses an expired or made-up token", async () => {
    const { refreshToken } = await signUp();
    moveTime(7 * 24 * 60 * 60 * 1000 + 1000);

    expect((await refresh(refreshToken)).code).toBe("UNAUTHENTICATED");
    expect((await refresh("made-up")).code).toBe("UNAUTHENTICATED");
  });
});

describe("signOut", () => {
  it("ends the sign-in on this device only", async () => {
    const phone = await signUp();
    const laptop = (await postGraphql(SIGN_IN, { input: CREDENTIALS })).body.data.signIn;

    await postGraphql(SIGN_OUT, { refreshToken: phone.refreshToken });

    expect((await refresh(phone.refreshToken)).code).toBe("UNAUTHENTICATED");
    expect((await refresh(laptop.refreshToken)).code).toBeUndefined();
  });
});

describe("changePassword", () => {
  const input = { currentPassword: CREDENTIALS.password, newPassword: "a better password" };

  it("keeps this device signed in and ends the other sign-ins", async () => {
    const phone = await signUp();
    const laptop = (await postGraphql(SIGN_IN, { input: CREDENTIALS })).body.data.signIn;

    const { body } = await postGraphql(CHANGE_PASSWORD, { input }, laptop.accessToken);

    expect((await refresh(phone.refreshToken)).code).toBe("UNAUTHENTICATED");
    expect((await refresh(laptop.refreshToken)).code).toBe("UNAUTHENTICATED");
    expect((await refresh(body.data.changePassword.refreshToken)).tokens).toBeDefined();
    const withNew = { ...CREDENTIALS, password: input.newPassword };
    expect((await postGraphql(SIGN_IN, { input: withNew })).body.errors).toBeUndefined();
    const withOld = await postGraphql(SIGN_IN, { input: CREDENTIALS });
    expect(withOld.body.errors[0].extensions.code).toBe("INVALID_CREDENTIALS");
  });

  it("changes nothing when the current password is wrong", async () => {
    const { accessToken, refreshToken } = await signUp();

    const { body } = await postGraphql(
      CHANGE_PASSWORD,
      { input: { ...input, currentPassword: "not my password" } },
      accessToken,
    );

    expect(body.errors[0]).toMatchObject({
      message: "Your current password is wrong",
      extensions: { code: "INVALID_CREDENTIALS" },
    });
    expect((await refresh(refreshToken)).tokens).toBeDefined();
  });

  it("refuses a guest, and a store's shared login", async () => {
    const store = await createAccount("Mumbai", "STORE_STAFF");

    const asGuest = await postGraphql(CHANGE_PASSWORD, { input });
    const asStore = await postGraphql(CHANGE_PASSWORD, { input }, store.token);

    expect(asGuest.body.errors[0].extensions.code).toBe("UNAUTHENTICATED");
    expect(asStore.body.errors[0].extensions.code).toBe("FORBIDDEN");
  });
});
