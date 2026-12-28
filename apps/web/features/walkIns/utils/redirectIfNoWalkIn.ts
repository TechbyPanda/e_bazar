import { redirect } from "next/navigation";
import { getWalkInsHref } from "@/features/walkIns/utils/getWalkInsHref";
import { GraphqlRequestError } from "@/lib/graphql";

/** For a Server Action's catch: when staff aren't serving anyone, let them choose, and return to `path` after. */
export function redirectIfNoWalkIn(error: unknown, path: string): void {
  if (error instanceof GraphqlRequestError && error.code === "WALK_IN_REQUIRED") {
    redirect(getWalkInsHref(path));
  }
}
