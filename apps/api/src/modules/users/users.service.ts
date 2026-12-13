import { UnauthenticatedError } from "../../errors/AppError.ts";
import { SIGN_IN_REQUIRED_MESSAGE } from "./users.constants.ts";
import type { User } from "./users.repository.ts";
import * as usersRepository from "./users.repository.ts";

// Every cart and order call starts here: no user in the database, no cart.
export async function requireUser(userId: string): Promise<User> {
  const user = await usersRepository.findUserById(userId);
  if (!user) throw new UnauthenticatedError(SIGN_IN_REQUIRED_MESSAGE);
  return user;
}
