import { ROUTES } from "@/constants/routes";

/** A sign-in or sign-up link that brings the person back to `next` afterwards. */
export function getAuthHref(
  route: typeof ROUTES.signIn | typeof ROUTES.signUp,
  next: string,
): string {
  if (next === ROUTES.home) return route;
  return `${route}?${new URLSearchParams({ next })}`;
}
