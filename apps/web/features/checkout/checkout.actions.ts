"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { toErrorMessage } from "@/lib/toErrorMessage";
import { redirectIfSignedOut } from "@/features/auth/utils/redirectIfSignedOut";
import { placeOrder } from "@/features/checkout/checkout.service";
import type { PlaceOrderState } from "@/features/checkout/checkout.types";
import { openPayment } from "@/features/payments/utils/openPayment";

export async function placeOrderAction(
  _previous: PlaceOrderState,
  formData: FormData,
): Promise<PlaceOrderState> {
  const details = {
    name: String(formData.get("name")),
    phone: String(formData.get("phone")),
    address: String(formData.get("address")),
  };
  // Not there when a gift card pays for everything.
  const paymentMethod = String(formData.get("paymentMethod") ?? "COD");
  let orderId: string;
  try {
    // The API validates and trims; the form's required/pattern attributes catch most mistakes first.
    orderId = await placeOrder(details, {
      expectedPaise: Number(formData.get("expectedPaise")),
      paymentMethod,
    });
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.checkout);
    // The API may have taken a product that is no longer sold out of the cart: show the new summary.
    revalidatePath("/", "layout");
    return { error: toErrorMessage(error), details };
  }
  // The cart is now empty: refresh the Navbar count. redirect() throws, so it stays outside the try.
  revalidatePath("/", "layout");
  redirect(await openPayment(orderId, paymentMethod));
}
