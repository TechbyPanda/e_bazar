import type { YogaInitialContext } from "graphql-yoga";
import * as authService from "#modules/auth/auth.service";
import type { User } from "#modules/users/users.repository";

// What every resolver receives as its third argument.
export type GraphqlContext = {
  // null for a guest. Resolvers that need someone signed in call requireUser or requireAdmin with it.
  user: User | null;
  // The customer that store staff are serving, as sent. findCartOwner and requireWalkIn check it.
  walkInId: string | null;
};

const BEARER_PATTERN = /^Bearer (\S+)$/;

function readAccessToken(request: Request): string | null {
  return BEARER_PATTERN.exec(request.headers.get("authorization") ?? "")?.[1] ?? null;
}

export async function createContext({ request }: YogaInitialContext): Promise<GraphqlContext> {
  const accessToken = readAccessToken(request);
  return {
    user: accessToken ? await authService.findUserByAccessToken(accessToken) : null,
    walkInId: request.headers.get("walk-in-id"),
  };
}
