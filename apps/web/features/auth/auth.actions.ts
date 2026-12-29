"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { changePassword, signIn, signOut, signUp } from "@/features/auth/auth.service";
import type { AuthFormState } from "@/features/auth/auth.types";
import { getSafePath } from "@/features/auth/utils/getSafePath";
import { redirectIfSignedOut } from "@/features/auth/utils/redirectIfSignedOut";
import { getStartPage } from "@/features/auth/utils/roles";
import { clearSession, getRefreshToken, saveSession } from "@/lib/session";
import { toErrorMessage } from "@/lib/toErrorMessage";

// Every page's navbar shows who is signed in. redirect() throws, so callers keep this outside their try.
function leaveTo(path: string): never {
  revalidatePath("/", "layout");
  redirect(path);
}

export async function signInAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email"));
  let startPage: string;
  try {
    const { user, ...tokens } = await signIn({ email, password: String(formData.get("password")) });
    await saveSession(tokens);
    startPage = getStartPage(user.role);
  } catch (error) {
    return { error: toErrorMessage(error), name: "", email };
  }
  const next = getSafePath(formData.get("next"));
  leaveTo(next === ROUTES.home ? startPage : next);
}

export async function signUpAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = String(formData.get("name"));
  const email = String(formData.get("email"));
  try {
    const tokens = await signUp({ name, email, password: String(formData.get("password")) });
    await saveSession(tokens);
  } catch (error) {
    return { error: toErrorMessage(error), name, email };
  }
  leaveTo(getSafePath(formData.get("next")));
}

export async function changePasswordAction(
  _previous: string | null,
  formData: FormData,
): Promise<string | null> {
  try {
    const tokens = await changePassword({
      currentPassword: String(formData.get("currentPassword")),
      newPassword: String(formData.get("newPassword")),
    });
    // The old sign-in has ended, on this device too: these tokens keep it signed in.
    await saveSession(tokens);
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.changePassword);
    return toErrorMessage(error);
  }
  leaveTo(`${ROUTES.profile}?changed=password`);
}

export async function signOutAction(): Promise<void> {
  try {
    const refreshToken = await getRefreshToken();
    if (refreshToken) await signOut(refreshToken);
  } catch (error) {
    // The API is unreachable: still sign this browser out. The refresh token itself ends when it expires.
    console.error(error);
  }
  await clearSession();
  leaveTo(ROUTES.home);
}
