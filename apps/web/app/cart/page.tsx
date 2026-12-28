import type { Metadata } from "next";
import { ROUTES } from "@/constants/routes";
import { requireSignIn } from "@/features/auth/auth.service";
import { getCart } from "@/features/cart/cart.service";
import { CartView } from "@/features/cart/components/CartView/CartView";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  await requireSignIn(ROUTES.cart);
  const cart = await getCart();
  return (
    <main>
      <CartView cart={cart} />
    </main>
  );
}
