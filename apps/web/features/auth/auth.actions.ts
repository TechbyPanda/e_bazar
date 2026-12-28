"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { signIn, signOut, signUp } from "@/features/auth/auth.service";
import type { AuthFormState } from "@/features/auth/auth.types";
import { getSafePath } from "@/features/auth/utils/getSafePath";
import { clearSession, saveSession } from "@/lib/session";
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
  try {
    const session = await signIn({ email, password: String(formData.get("password")) });
    await saveSession(session.token, session.expiresAt);
  } catch (error) {
    return { error: toErrorMessage(error), name: "", email };
  }
  leaveTo(getSafePath(formData.get("next")));
}

export async function signUpAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = String(formData.get("name"));
  const email = String(formData.get("email"));
  try {
    const session = await signUp({ name, email, password: String(formData.get("password")) });
    await saveSession(session.token, session.expiresAt);
  } catch (error) {
    return { error: toErrorMessage(error), name, email };
  }
  leaveTo(getSafePath(formData.get("next")));
}

export async function signOutAction(): Promise<void> {
  try {
    await signOut();
  } catch (error) {
    // The API is unreachable: still sign this browser out. The session itself ends when it expires.
    console.error(error);
  }
  await clearSession();
  leaveTo(ROUTES.home);
}
