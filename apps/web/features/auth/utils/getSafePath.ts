import { ROUTES } from "@/constants/routes";

// Never requested: only gives relative paths something to resolve against.
const BASE_URL = "http://internal.invalid";

/**
 * Where to go after signing in: the path in `?next=`, or the home page when it isn't a path on this site.
 * Without this check, a link like /sign-in?next=https://evil.example would send people to someone else's page.
 */
export function getSafePath(next: unknown): string {
  if (typeof next !== "string" || !next.startsWith("/")) return ROUTES.home;
  if (!URL.canParse(next, BASE_URL)) return ROUTES.home;

  const url = new URL(next, BASE_URL);
  // A browser reads "//evil.example" as another site, also when it only appears after "/./" is resolved.
  if (url.origin !== BASE_URL || url.pathname.startsWith("//")) return ROUTES.home;
  return url.pathname + url.search;
}
