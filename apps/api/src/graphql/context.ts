import type { YogaInitialContext } from "graphql-yoga";
import * as authService from "../modules/auth/auth.service.ts";
import { DEMO_USER_ID } from "../modules/users/users.constants.ts";

// What every resolver receives as its third argument.
export type GraphqlContext = {
  // The signed-in user's id. Resolvers that need a user check it exists (usersService.requireUser).
  userId: string;
  // The session token the request was sent with, valid or not.
  token: string | null;
};

const BEARER_PATTERN = /^Bearer (\S+)$/;

function readToken(request: Request): string | null {
  return BEARER_PATTERN.exec(request.headers.get("authorization") ?? "")?.[1] ?? null;
}

// Without a token the demo buyer still stands in, until the cart and orders ask for a signed-in user (M15 T3).
export async function createContext({ request }: YogaInitialContext): Promise<GraphqlContext> {
  const token = readToken(request);
  if (!token) return { userId: DEMO_USER_ID, token };
  const user = await authService.findUserByToken(token);
  return { userId: user?.id ?? "", token };
}
