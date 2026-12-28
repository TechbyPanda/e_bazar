import type { YogaInitialContext } from "graphql-yoga";
import * as authService from "../modules/auth/auth.service.ts";
import { DEMO_USER_ID } from "../modules/users/users.constants.ts";
import type { User } from "../modules/users/users.repository.ts";

// What every resolver receives as its third argument.
export type GraphqlContext = {
  // null for a guest.
  user: User | null;
  // Whose cart and orders to use: the signed-in user's, else the demo buyer's (until M15 T3).
  userId: string;
  // The session token the request was sent with, valid or not.
  token: string | null;
};

const BEARER_PATTERN = /^Bearer (\S+)$/;

function readToken(request: Request): string | null {
  return BEARER_PATTERN.exec(request.headers.get("authorization") ?? "")?.[1] ?? null;
}

export async function createContext({ request }: YogaInitialContext): Promise<GraphqlContext> {
  const token = readToken(request);
  const user = token ? await authService.findUserByToken(token) : null;
  return { user, userId: user?.id ?? DEMO_USER_ID, token };
}
