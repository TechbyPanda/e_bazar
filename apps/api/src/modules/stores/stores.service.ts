import { runInTransaction } from "#config/transaction";
import { EmailTakenError, NotFoundError, ValidationError } from "#errors/AppError";
import { EMAIL_TAKEN_MESSAGE } from "#modules/auth/auth.constants";
import { hashPassword } from "#modules/auth/password";
import type { StaffAccount } from "#modules/users/users.repository";
import * as usersRepository from "#modules/users/users.repository";
import { STORE_NAME_TAKEN_MESSAGE, STORE_NOT_FOUND_MESSAGE } from "./stores.constants.ts";
import type { Store } from "./stores.repository.ts";
import * as storesRepository from "./stores.repository.ts";
import type { AccountInput } from "./stores.validator.ts";

// Stores and the logins of the people who work here, for the admin only; the resolvers check that.

export type StoreWithLogin = Store & { email: string; loginId: string | null };

export async function listStores(): Promise<StoreWithLogin[]> {
  const [stores, logins] = await Promise.all([
    storesRepository.listStores(),
    usersRepository.listStaff("STORE_STAFF"),
  ]);
  const loginsByStore = new Map(logins.map((login) => [login.storeId, login]));
  // No login: db/createAdmin.ts made it an admin's account.
  return stores.map((store) => {
    const login = loginsByStore.get(store.id);
    return { ...store, email: login?.email ?? "", loginId: login?.id ?? null };
  });
}

// The store and its login are made together, so there is never one without the other.
export async function createStore({
  name,
  email,
  password,
}: AccountInput): Promise<StoreWithLogin> {
  // Outside the transaction: hashing is slow on purpose.
  const passwordHash = await hashPassword(password);
  return runInTransaction(async () => {
    const store = await storesRepository.createStore(name);
    if (!store) throw new ValidationError(STORE_NAME_TAKEN_MESSAGE);
    const user = await usersRepository.createUser({
      name,
      email,
      passwordHash,
      role: "STORE_STAFF",
      storeId: store.id,
    });
    if (!user) throw new EmailTakenError(EMAIL_TAKEN_MESSAGE);
    return { ...store, email, loginId: user.id };
  });
}

// Turning a store off also turns off its login, from its next request on. Its orders stay.
export async function setStoreActive(id: string, isActive: boolean): Promise<Store> {
  return runInTransaction(async () => {
    const store = await storesRepository.setStoreActive(id, isActive);
    if (!store) throw new NotFoundError(STORE_NOT_FOUND_MESSAGE);
    await usersRepository.setStoreLoginActive(id, isActive);
    return store;
  });
}

export function listAnalyticsUsers(): Promise<StaffAccount[]> {
  return usersRepository.listStaff("ANALYTICS");
}

export async function createAnalyticsUser(input: AccountInput): Promise<StaffAccount> {
  const user = await usersRepository.createUser({
    name: input.name,
    email: input.email,
    passwordHash: await hashPassword(input.password),
    role: "ANALYTICS",
  });
  if (!user) throw new EmailTakenError(EMAIL_TAKEN_MESSAGE);
  return user;
}
