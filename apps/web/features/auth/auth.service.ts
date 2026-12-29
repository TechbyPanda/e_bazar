import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { ROUTES } from "@/constants/routes";
import type {
  CurrentUser,
  PasswordChange,
  SignInDetails,
  SignUpDetails,
} from "@/features/auth/auth.types";
import { getAuthHref } from "@/features/auth/utils/getAuthHref";
import { postGraphql } from "@/lib/graphql";
import { getAccessToken, SESSION_TOKEN_FIELDS, type SessionTokens } from "@/lib/session";

const ME_QUERY = "query CurrentUser { me { name email role store { id name } } }";
const SIGN_IN_MUTATION = `mutation SignIn($input: SignInInput!) { signIn(input: $input) { ${SESSION_TOKEN_FIELDS} user { role } } }`;
const SIGN_UP_MUTATION = `mutation SignUp($input: SignUpInput!) { signUp(input: $input) { ${SESSION_TOKEN_FIELDS} } }`;
const CHANGE_PASSWORD_MUTATION = `mutation ChangePassword($input: ChangePasswordInput!) { changePassword(input: $input) { ${SESSION_TOKEN_FIELDS} } }`;
const SIGN_OUT_MUTATION =
  "mutation SignOut($refreshToken: String!) { signOut(refreshToken: $refreshToken) }";

// null for a guest. cache(): the navbar and the page share one API call per request.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (!(await getAccessToken())) return null;
  const data = await postGraphql<{ me: CurrentUser | null }>("current user", ME_QUERY);
  return data.me;
});

// For the menus around a page: when the API is down they show a guest's version, and the page itself reports it.
export async function findCurrentUser(): Promise<CurrentUser | null> {
  try {
    return await getCurrentUser();
  } catch (error) {
    console.error(error);
    return null;
  }
}

// For pages that need an account. `path` is the page itself: a guest comes back to it after signing in.
export async function requireSignIn(path: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(getAuthHref(ROUTES.signIn, path));
  return user;
}

// For admin pages. A customer gets "not found", so the page doesn't reveal that it exists. The API checks the
// role again on every operation: this only decides what to show.
export async function requireAdminPage(path: string): Promise<CurrentUser> {
  const user = await requireSignIn(path);
  if (user.role !== "ADMIN") notFound();
  return user;
}

type SignInResult = SessionTokens & { user: Pick<CurrentUser, "role"> };

export async function signIn(input: SignInDetails): Promise<SignInResult> {
  const data = await postGraphql<{ signIn: SignInResult }>("sign in", SIGN_IN_MUTATION, { input });
  return data.signIn;
}

export async function signUp(input: SignUpDetails): Promise<SessionTokens> {
  const data = await postGraphql<{ signUp: SessionTokens }>("sign up", SIGN_UP_MUTATION, { input });
  return data.signUp;
}

export async function changePassword(input: PasswordChange): Promise<SessionTokens> {
  const data = await postGraphql<{ changePassword: SessionTokens }>(
    "change password",
    CHANGE_PASSWORD_MUTATION,
    { input },
  );
  return data.changePassword;
}

export async function signOut(refreshToken: string): Promise<void> {
  await postGraphql("sign out", SIGN_OUT_MUTATION, { refreshToken });
}
