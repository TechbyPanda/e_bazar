import { runInTransaction } from "#config/transaction";
import { EmailTakenError, NotFoundError } from "#errors/AppError";
import { EMAIL_TAKEN_MESSAGE } from "#modules/auth/auth.constants";
import type { SignUpInput } from "#modules/auth/auth.validator";
import { hashPassword } from "#modules/auth/password";
import * as refreshTokensRepository from "#modules/auth/refreshTokens.repository";
import type { User } from "#modules/users/users.repository";
import * as usersRepository from "#modules/users/users.repository";

// The admin's help for people who can't get in by themselves; the resolvers check the role.

const ACCOUNT_NOT_FOUND_MESSAGE = "Account not found";

// Like signing up, but nobody is signed in: the admin made it for someone else.
export async function createCustomer({ name, email, password }: SignUpInput): Promise<User> {
  const user = await usersRepository.createUser({
    name,
    email,
    passwordHash: await hashPassword(password),
    role: "CUSTOMER",
  });
  if (!user) throw new EmailTakenError(EMAIL_TAKEN_MESSAGE);
  return user;
}

// Also ends every sign-in of the account: whoever knew the old password must not stay in.
export async function setUserPassword(id: string, password: string): Promise<User> {
  // Outside the transaction: hashing is slow on purpose.
  const passwordHash = await hashPassword(password);
  return runInTransaction(async () => {
    const user = await usersRepository.setPassword(id, passwordHash, { exceptAdmins: true });
    if (!user) throw new NotFoundError(ACCOUNT_NOT_FOUND_MESSAGE);
    await refreshTokensRepository.deleteRefreshTokensOfUser(id);
    return user;
  });
}
