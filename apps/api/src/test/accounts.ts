import * as authService from "#modules/auth/auth.service";
import type { Role } from "#modules/users/users.constants";
import * as usersRepository from "#modules/users/users.repository";

// An account that is already signed in. No real password hash: making one is slow on purpose.
export async function createAccount(name: string, role: Role = "CUSTOMER", storeId?: string) {
  const user = await usersRepository.createUser({
    name,
    email: `${name.toLowerCase()}@example.com`,
    passwordHash: "unused",
    role,
    ...(storeId && { storeId }),
  });
  if (!user) throw new Error(`${name} already has an account`);
  const { accessToken } = await authService.startSession(user);
  return { id: user.id, token: accessToken };
}
