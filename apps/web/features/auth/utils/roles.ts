import { ROUTES } from "@/constants/routes";
import type { CurrentUser } from "@/features/auth/auth.types";

type Role = CurrentUser["role"];

export function canSeeReports(role: Role): boolean {
  return role === "ADMIN" || role === "ANALYTICS";
}

/** Where people start after signing in, when they weren't on their way to a page: at their work, or at the shop. */
export function getStartPage(role: Role): string {
  if (role === "ANALYTICS") return ROUTES.analytics;
  if (role === "STORE_STAFF") return ROUTES.walkIns;
  return ROUTES.home;
}
