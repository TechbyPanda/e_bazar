import { DEMO_USER_ID } from "../modules/users/users.constants.ts";

// What every resolver receives as its third argument.
export type GraphqlContext = {
  // The signed-in user's id. Resolvers that need a user check it exists (usersService.requireUser).
  userId: string;
};

// LATER: read the user id from the session once sign-in exists; until then everyone is the demo buyer.
export function createContext(): GraphqlContext {
  return { userId: DEMO_USER_ID };
}
