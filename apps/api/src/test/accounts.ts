import * as authService from "../modules/auth/auth.service.ts";
import type { Role } from "../modules/users/users.constants.ts";
import * as usersRepository from "../modules/users/users.repository.ts";

// An account that is already signed in. No real password hash: making one is slow on purpose.
export async function createAccount(name: string, role: Role = "CUSTOMER") {
  const user = await usersRepository.createUser({
    name,
    email: `${name.toLowerCase()}@example.com`,
    passwordHash: "unused",
    role,
  });
  if (!user) throw new Error(`${name} already has an account`);
  const { token } = await authService.startSession(user);
  return { id: user.id, token };
}
