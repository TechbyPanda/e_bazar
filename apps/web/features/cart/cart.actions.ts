"use server";

import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import { redirectIfSignedOut } from "@/features/auth/utils/redirectIfSignedOut";
import { addToCart, removeFromCart, updateCartItem } from "@/features/cart/cart.service";
import type { CartActionState } from "@/features/cart/cart.types";
import { redirectIfNoWalkIn } from "@/features/walkIns/utils/redirectIfNoWalkIn";
import { toErrorMessage } from "@/lib/toErrorMessage";

// Every page shows the Navbar's cart count, so the whole layout re-renders after a change.
function refreshPages() {
  revalidatePath("/", "layout");
}

// The form sends the product id as a hidden field; the API validates it.
export async function addToCartAction(
  _previous: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const productId = String(formData.get("productId"));
  try {
    await addToCart(productId);
  } catch (error) {
    redirectIfSignedOut(error, ROUTES.productDetail(productId));
    redirectIfNoWalkIn(error, ROUTES.productDetail(productId));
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
    redirectIfSignedOut(error, ROUTES.cart);
    redirectIfNoWalkIn(error, ROUTES.cart);
    return { error: toErrorMessage(error), added: false };
  }
  refreshPages();
  return { error: null, added: false };
}
