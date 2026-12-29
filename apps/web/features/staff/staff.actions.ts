"use server";

import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import type { RowActionState } from "@/features/admin/admin.types";
import { redirectIfSignedOut } from "@/features/auth/utils/redirectIfSignedOut";
import {
  createAnalyst,
  createCustomer,
  createStore,
  setStoreActive,
  setUserPassword,
} from "@/features/staff/staff.service";
import { ACCOUNT_FORMS, type AccountKind } from "@/features/staff/staff.constants";
import type { AccountFormState, PasswordFormState } from "@/features/staff/staff.types";
import { toErrorMessage } from "@/lib/toErrorMessage";

// The API checks the admin role on each of these; an action can be called without opening the page.

const CREATE = { store: createStore, analyst: createAnalyst, customer: createCustomer };

export async function createAccountAction(
  kind: AccountKind,
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const { listHref } = ACCOUNT_FORMS[kind];
  const name = String(formData.get("name"));
  const email = String(formData.get("email"));
  const input = { name, email, password: String(formData.get("password")) };
  try {
    await CREATE[kind](input);
  } catch (error) {
    redirectIfSignedOut(error, listHref);
    return { error: toErrorMessage(error), isDone: false, name, email };
  }
  revalidatePath(listHref);
  return { error: null, isDone: true, name, email };
}

export async function setPasswordAction(
  id: string,
  _previous: PasswordFormState,
  formData: FormData,
): Promise<PasswordFormState> {
  try {
    await setUserPassword(id, String(formData.get("password")));
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.admin);
    return { error: toErrorMessage(error), isDone: false };
  }
  return { error: null, isDone: true };
}

export async function setStoreActiveAction(
  _previous: RowActionState,
  formData: FormData,
): Promise<RowActionState> {
  try {
    await setStoreActive(String(formData.get("id")), formData.get("isActive") === "true");
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.adminStores);
    return { error: toErrorMessage(error), done: null };
  }
  revalidatePath(ROUTES.adminStores);
  return { error: null, done: null };
}
