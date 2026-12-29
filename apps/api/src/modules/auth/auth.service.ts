import { createHash, randomBytes, randomUUID } from "node:crypto";
import { runInTransaction } from "#config/transaction";
import {
  AccountDisabledError,
  ForbiddenError,
  InvalidCredentialsError,
  UnauthenticatedError,
} from "#errors/AppError";
import { createCustomer } from "#modules/accounts/accounts.service";
import type { User } from "#modules/users/users.repository";
import * as usersRepository from "#modules/users/users.repository";
import { createAccessToken, verifyAccessToken } from "./accessToken.ts";
import {
  ACCOUNT_DISABLED_MESSAGE,
  INVALID_CREDENTIALS_MESSAGE,
  REFRESH_GRACE_MS,
  REFRESH_TOKEN_DURATION_MS,
  SHARED_LOGIN_MESSAGE,
  SIGNED_OUT_MESSAGE,
  WRONG_CURRENT_PASSWORD_MESSAGE,
} from "./auth.constants.ts";
import type { ChangePasswordInput, SignInInput, SignUpInput } from "./auth.validator.ts";
import { hashPassword, verifyPassword } from "./password.ts";
import { readBearerToken } from "./readBearerToken.ts";
import * as refreshTokensRepository from "./refreshTokens.repository.ts";

export type AuthResult = {
  user: User;
  accessToken: string;
  accessExpiresAt: Date;
  refreshToken: string;
  refreshExpiresAt: Date;
};

const TOKEN_BYTES = 32;

// A fast hash is enough here: the token is long and random, so it can't be guessed like a password.
function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// familyId ties together every refresh token that comes from one sign-in.
async function issueTokens(user: User, familyId: string): Promise<AuthResult> {
  const refreshToken = randomBytes(TOKEN_BYTES).toString("base64url");
  const refreshExpiresAt = new Date(Date.now() + REFRESH_TOKEN_DURATION_MS);
  await refreshTokensRepository.createRefreshToken({
    tokenHash: hashToken(refreshToken),
    familyId,
    userId: user.id,
    expiresAt: refreshExpiresAt,
  });
  const access = await createAccessToken(user.id);
  return {
    user,
    accessToken: access.token,
    accessExpiresAt: access.expiresAt,
    refreshToken,
    refreshExpiresAt,
  };
}

export function startSession(user: User): Promise<AuthResult> {
  return issueTokens(user, randomUUID());
}

// Every new account is a customer. The admin is made by db/createAdmin.ts, and makes the staff logins (stores module).
export async function signUp(input: SignUpInput): Promise<AuthResult> {
  return startSession(await createCustomer(input));
}

// Checked when no account has the email, so that case takes as long as a wrong password.
const unknownUserHash = hashPassword(randomBytes(TOKEN_BYTES).toString("hex"));

// LATER: limit repeated attempts, before the site goes public.
export async function signIn({ email, password }: SignInInput): Promise<AuthResult> {
  const account = await usersRepository.findUserWithPassword(email);
  const isRightPassword = await verifyPassword(
    password,
    account?.passwordHash ?? (await unknownUserHash),
  );
  if (!account || !isRightPassword) throw new InvalidCredentialsError(INVALID_CREDENTIALS_MESSAGE);
  // Said only after the right password, so it reveals nothing to someone guessing.
  if (account.isDisabled) throw new AccountDisabledError(ACCOUNT_DISABLED_MESSAGE);
  return startSession(account.user);
}

// Swaps a refresh token for a new pair. Each refresh token works once: seeing one again later means that two people
// have it, and we can't tell which one is the thief. So that whole sign-in ends.
export async function refreshSession(refreshToken: string): Promise<AuthResult> {
  const tokenHash = hashToken(refreshToken);
  const now = new Date();
  // The normal case: used for the first time.
  let token = await refreshTokensRepository.markReplaced(tokenHash, now);
  if (!token) {
    token = await refreshTokensRepository.findRefreshToken(tokenHash, now);
    if (!token) throw new UnauthenticatedError(SIGNED_OUT_MESSAGE);
    // Two tabs can send the same token at nearly the same moment. That is no theft.
    if (now.getTime() - token.replacedAt.getTime() > REFRESH_GRACE_MS) {
      await refreshTokensRepository.deleteFamily(token.familyId);
      throw new UnauthenticatedError(SIGNED_OUT_MESSAGE);
    }
  }

  const user = await usersRepository.findUserById(token.userId);
  if (!user) throw new UnauthenticatedError(SIGNED_OUT_MESSAGE);
  return issueTokens(user, token.familyId);
}

// Ends this sign-in, not the user's other devices. Its access token still works until it expires.
export async function signOut(refreshToken: string): Promise<void> {
  const token = await refreshTokensRepository.findRefreshToken(hashToken(refreshToken), new Date());
  if (token) await refreshTokensRepository.deleteFamily(token.familyId);
}

// Asks for the current password, so someone at an unlocked computer can't take the account over. Ends every sign-in,
// because the old password may be known to someone, and starts a new one for this device.
export async function changePassword(
  user: User,
  { currentPassword, newPassword }: ChangePasswordInput,
): Promise<AuthResult> {
  if (user.role === "STORE_STAFF") throw new ForbiddenError(SHARED_LOGIN_MESSAGE);
  const account = await usersRepository.findUserWithPassword(user.email);
  if (!account || !(await verifyPassword(currentPassword, account.passwordHash))) {
    throw new InvalidCredentialsError(WRONG_CURRENT_PASSWORD_MESSAGE);
  }
  const passwordHash = await hashPassword(newPassword);
  return runInTransaction(async () => {
    await usersRepository.setPassword(user.id, passwordHash);
    await refreshTokensRepository.deleteRefreshTokensOfUser(user.id);
    return startSession(user);
  });
}

// Who sent a request, from its Authorization header. null: no token, a forged or expired one, or the user is gone. The
// user is read again on every request, so a changed role counts at once.
export async function findUserByAuthorization(
  header: string | null | undefined,
): Promise<User | null> {
  const accessToken = readBearerToken(header);
  const userId = accessToken && (await verifyAccessToken(accessToken));
  return userId ? usersRepository.findUserById(userId) : null;
}
