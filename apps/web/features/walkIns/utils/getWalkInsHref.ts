import { ROUTES } from "@/constants/routes";

/** The walk-ins page, which brings staff back to `next` once they have chosen a customer. */
export function getWalkInsHref(next: string): string {
  return `${ROUTES.walkIns}?${new URLSearchParams({ next })}`;
}
