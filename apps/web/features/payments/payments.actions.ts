"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { redirectIfSignedOut } from "@/features/auth/utils/redirectIfSignedOut";
import { finishDemoPayment, payWithCash, startPayment } from "@/features/payments/payments.service";
import type { PayState } from "@/features/payments/payments.types";
import { isCash } from "@/features/payments/utils/isCash";
import { toErrorMessage } from "@/lib/toErrorMessage";

/** From an order that waits for its payment: on to the gateway, or cash after all. */
export async function payOrderAction(_previous: PayState, formData: FormData): Promise<PayState> {
  const orderId = String(formData.get("orderId"));
  const method = String(formData.get("paymentMethod"));
  let hasPayment = false;
  try {
    if (isCash(method)) await payWithCash(orderId);
    else hasPayment = await startPayment(orderId, method);
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.order(orderId));
    // The order may have expired meanwhile: show it as it is now.
    revalidatePath("/orders", "layout");
    return { error: toErrorMessage(error) };
  }
  revalidatePath("/orders", "layout");
  redirect(hasPayment ? ROUTES.pay(orderId) : ROUTES.order(orderId));
}

export async function finishDemoPaymentAction(formData: FormData): Promise<void> {
  const orderId = String(formData.get("orderId"));
  let isPaid = false;
  try {
    const status = await finishDemoPayment(orderId, formData.get("result") === "paid");
    isPaid = status === "paid";
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.order(orderId));
    // Finished in another tab, or expired. The order's page shows how it is now.
    console.error(error);
    redirect(ROUTES.order(orderId));
  }
  revalidatePath("/orders", "layout");
  redirect(isPaid ? ROUTES.order(orderId) : `${ROUTES.order(orderId)}?payment=failed`);
}
