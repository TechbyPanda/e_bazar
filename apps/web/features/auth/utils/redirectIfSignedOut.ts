import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { getAuthHref } from "@/features/auth/utils/getAuthHref";
import { GraphqlRequestError } from "@/lib/graphql";

/** For a Server Action's catch: when the API asked for a signed-in user, go to sign-in and return to `path` after. */
export function redirectIfSignedOut(error: unknown, path: string): void {
  if (error instanceof GraphqlRequestError && error.code === "UNAUTHENTICATED") {
    redirect(getAuthHref(ROUTES.signIn, path));
  }
}
