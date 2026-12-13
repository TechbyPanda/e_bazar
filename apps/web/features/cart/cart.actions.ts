"use server";

import { revalidatePath } from "next/cache";
import { addToCart, removeFromCart, updateCartItem } from "@/features/cart/cart.service";
import type { CartActionState } from "@/features/cart/cart.types";
import { toErrorMessage } from "@/features/cart/utils/toErrorMessage";

// Every page shows the Navbar's cart count, so the whole layout re-renders after a change.
function refreshPages() {
  revalidatePath("/", "layout");
}

// The form sends the product id as a hidden field; the API validates it.
export async function addToCartAction(
  _previous: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  try {
    await addToCart(String(formData.get("productId")));
  } catch (error) {
    return { error: toErrorMessage(error), added: false };
  }
  refreshPages();
  return { error: null, added: true };
}

// One action for a cart row's buttons: the clicked button sends either quantity=<n> or intent=remove.
export async function changeCartItemAction(
  _previous: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const productId = String(formData.get("productId"));
  try {
    if (formData.get("intent") === "remove") await removeFromCart(productId);
    else await updateCartItem(productId, Number(formData.get("quantity")));
  } catch (error) {
    return { error: toErrorMessage(error), added: false };
  }
  refreshPages();
  return { error: null, added: false };
}
