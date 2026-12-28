"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import type { RowActionState } from "@/features/admin/admin.types";
import { redirectIfSignedOut } from "@/features/auth/utils/redirectIfSignedOut";
import { createAnalyst, createStore, setStoreActive } from "@/features/staff/staff.service";
import type { StaffFormState } from "@/features/staff/staff.types";
import { toErrorMessage } from "@/lib/toErrorMessage";

// The API checks the admin role on each of these; an action can be called without opening the page.

// The hidden `kind` field says which account to make.
export async function createStaffAction(
  _previous: StaffFormState,
  formData: FormData,
): Promise<StaffFormState> {
  const name = String(formData.get("name"));
  const email = String(formData.get("email"));
  const input = { name, email, password: String(formData.get("password")) };
  try {
    if (formData.get("kind") === "analyst") await createAnalyst(input);
    else await createStore(input);
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.adminStores);
    return { error: toErrorMessage(error), name, email };
  }
  revalidatePath(ROUTES.adminStores);
  redirect(`${ROUTES.adminStores}?created=1`);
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
