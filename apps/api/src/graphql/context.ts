import type { YogaInitialContext } from "graphql-yoga";
import * as authService from "../modules/auth/auth.service.ts";
import type { User } from "../modules/users/users.repository.ts";

// What every resolver receives as its third argument.
export type GraphqlContext = {
  // null for a guest. Resolvers that need someone signed in call requireUser or requireAdmin with it.
  user: User | null;
  // The session token the request was sent with, valid or not.
  token: string | null;
};

const BEARER_PATTERN = /^Bearer (\S+)$/;

function readToken(request: Request): string | null {
  return BEARER_PATTERN.exec(request.headers.get("authorization") ?? "")?.[1] ?? null;
}

export async function createContext({ request }: YogaInitialContext): Promise<GraphqlContext> {
  const token = readToken(request);
  return { user: token ? await authService.findUserByToken(token) : null, token };
}
