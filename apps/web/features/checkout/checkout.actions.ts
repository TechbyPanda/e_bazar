"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { toErrorMessage } from "@/features/cart/utils/toErrorMessage";
import { placeOrder } from "@/features/checkout/checkout.service";
import type { PlaceOrderState } from "@/features/checkout/checkout.types";

export async function placeOrderAction(
  _previous: PlaceOrderState,
  formData: FormData,
): Promise<PlaceOrderState> {
  let orderId: string;
  try {
    // The API validates and trims; the form's required/pattern attributes catch most mistakes first.
    orderId = await placeOrder({
      name: String(formData.get("name")),
      phone: String(formData.get("phone")),
      address: String(formData.get("address")),
    });
  } catch (error) {
    return { error: toErrorMessage(error) };
  }
  // The cart is now empty: refresh the Navbar count. redirect() throws, so it stays outside the try.
  revalidatePath("/", "layout");
  redirect(ROUTES.order(orderId));
}
