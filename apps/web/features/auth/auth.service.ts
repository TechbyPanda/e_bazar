import { cache } from "react";
import type { CurrentUser, SignInDetails, SignUpDetails } from "@/features/auth/auth.types";
import { postGraphql } from "@/lib/graphql";

const ME_QUERY = "query CurrentUser { me { name role } }";
const SIGN_IN_MUTATION =
  "mutation SignIn($input: SignInInput!) { signIn(input: $input) { token expiresAt } }";
const SIGN_UP_MUTATION =
  "mutation SignUp($input: SignUpInput!) { signUp(input: $input) { token expiresAt } }";
const SIGN_OUT_MUTATION = "mutation SignOut { signOut }";

type Session = { token: string; expiresAt: string };

// null for a guest. cache(): the navbar and the page share one API call per request.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const data = await postGraphql<{ me: CurrentUser | null }>("current user", ME_QUERY);
  return data.me;
});

export async function signIn(input: SignInDetails): Promise<Session> {
  const data = await postGraphql<{ signIn: Session }>("sign in", SIGN_IN_MUTATION, { input });
  return data.signIn;
}

export async function signUp(input: SignUpDetails): Promise<Session> {
  const data = await postGraphql<{ signUp: Session }>("sign up", SIGN_UP_MUTATION, { input });
  return data.signUp;
}

export async function signOut(): Promise<void> {
  await postGraphql("sign out", SIGN_OUT_MUTATION);
}
