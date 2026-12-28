import { createHash, randomBytes } from "node:crypto";
import { EmailTakenError, InvalidCredentialsError } from "../../errors/AppError.ts";
import type { User } from "../users/users.repository.ts";
import * as usersRepository from "../users/users.repository.ts";
import {
  EMAIL_TAKEN_MESSAGE,
  INVALID_CREDENTIALS_MESSAGE,
  SESSION_DURATION_MS,
} from "./auth.constants.ts";
import type { SignInInput, SignUpInput } from "./auth.validator.ts";
import { hashPassword, verifyPassword } from "./password.ts";
import * as sessionsRepository from "./sessions.repository.ts";

export type AuthResult = {
  user: User;
  token: string;
  expiresAt: Date;
};

const TOKEN_BYTES = 32;

// A fast hash is enough here: the token is long and random, so it can't be guessed like a password.
function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function startSession(user: User): Promise<AuthResult> {
  const token = randomBytes(TOKEN_BYTES).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  await sessionsRepository.createSession({
    tokenHash: hashToken(token),
    userId: user.id,
    expiresAt,
  });
  return { user, token, expiresAt };
}

// Every new account is a customer; the admin is made by db/createAdmin.ts.
export async function signUp({ name, email, password }: SignUpInput): Promise<AuthResult> {
  const user = await usersRepository.createUser({
    name,
    email,
    passwordHash: await hashPassword(password),
    role: "CUSTOMER",
  });
  if (!user) throw new EmailTakenError(EMAIL_TAKEN_MESSAGE);
  return startSession(user);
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
  return startSession(account.user);
}

export async function signOut(token: string): Promise<void> {
  await sessionsRepository.deleteSession(hashToken(token));
}

// null: no such session, or it has expired.
export async function findUserByToken(token: string): Promise<User | null> {
  const userId = await sessionsRepository.findSessionUserId(hashToken(token));
  return userId ? usersRepository.findUserById(userId) : null;
}
