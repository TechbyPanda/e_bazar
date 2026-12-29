import { ForbiddenError, UnauthenticatedError } from "#errors/AppError";
import { ADMIN_REQUIRED_MESSAGE, SIGN_IN_REQUIRED_MESSAGE } from "./users.constants.ts";
import type { User } from "./users.repository.ts";

// Every resolver that isn't public starts with a check like these, with the user from the request's context. The others:
// requireStoreStaff and findCartOwner (walkIns module), requireReportAccess (analytics module).

export function requireUser(user: User | null): User {
  if (!user) throw new UnauthenticatedError(SIGN_IN_REQUIRED_MESSAGE);
  return user;
}

export function requireAdmin(user: User | null): User {
  const signedIn = requireUser(user);
  if (signedIn.role !== "ADMIN") throw new ForbiddenError(ADMIN_REQUIRED_MESSAGE);
  return signedIn;
}
