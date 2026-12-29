"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { getSafePath } from "@/features/auth/utils/getSafePath";
import { redirectIfSignedOut } from "@/features/auth/utils/redirectIfSignedOut";
import { openPayment } from "@/features/payments/utils/openPayment";
import { redirectIfNoWalkIn } from "@/features/walkIns/utils/redirectIfNoWalkIn";
import { closeWalkIn, openWalkIn, placeStoreOrder } from "@/features/walkIns/walkIns.service";
import type { WalkInActionState, WalkInFormState } from "@/features/walkIns/walkIns.types";
import { clearWalkInId, getWalkInId, saveWalkInId } from "@/lib/session";
import { toErrorMessage } from "@/lib/toErrorMessage";

// Every page shows who is being served and the cart count, so the whole layout re-renders. redirect() throws, so
// callers keep this outside their try.
function leaveTo(path: string): never {
  revalidatePath("/", "layout");
  redirect(path);
}

export async function openWalkInAction(
  _previous: WalkInFormState,
  formData: FormData,
): Promise<WalkInFormState> {
  const input = { name: String(formData.get("name")), phone: String(formData.get("phone")) };
  try {
    await saveWalkInId(await openWalkIn(input));
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.walkIns);
    return { error: toErrorMessage(error), ...input };
  }
  leaveTo(getSafePath(formData.get("next")));
}

// The API checks the id on every request, so a wrong one only means nobody is being served.
export async function serveWalkInAction(formData: FormData): Promise<void> {
  await saveWalkInId(String(formData.get("id")));
  leaveTo(getSafePath(formData.get("next")));
}

export async function closeWalkInAction(
  _previous: WalkInActionState,
  formData: FormData,
): Promise<WalkInActionState> {
  const id = String(formData.get("id"));
  try {
    await closeWalkIn(id);
    if ((await getWalkInId()) === id) await clearWalkInId();
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.walkIns);
    return { error: toErrorMessage(error) };
  }
  revalidatePath("/", "layout");
  return { error: null };
}

export async function placeStoreOrderAction(
  _previous: WalkInActionState,
  formData: FormData,
): Promise<WalkInActionState> {
  // Not there when a gift card pays for everything.
  const paymentMethod = String(formData.get("paymentMethod") ?? "COUNTER");
  let orderId: string;
  try {
    orderId = await placeStoreOrder({
      expectedPaise: Number(formData.get("expectedPaise")),
      paymentMethod,
    });
    await clearWalkInId();
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.checkout);
    redirectIfNoWalkIn(error, ROUTES.checkout);
    // The API may have taken a product that is no longer sold out of the cart: show the new summary.
    revalidatePath("/", "layout");
    return { error: toErrorMessage(error) };
  }
  leaveTo(await openPayment(orderId, paymentMethod));
}
