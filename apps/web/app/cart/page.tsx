import type { Metadata } from "next";
import { ROUTES } from "@/constants/routes";
import { requireSignIn } from "@/features/auth/auth.service";
import { CART_LABELS } from "@/features/cart/cart.constants";
import { WALK_IN_LABELS } from "@/features/walkIns/walkIns.constants";
import { requireWalkInIfStaff } from "@/features/walkIns/walkIns.service";
import { getCart } from "@/features/cart/cart.service";
import { CartView } from "@/features/cart/components/CartView/CartView";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const user = await requireSignIn(ROUTES.cart);
  const walkIn = await requireWalkInIfStaff(user, ROUTES.cart);
  const cart = await getCart();
  return (
    <main>
      <CartView
        cart={cart}
        title={walkIn ? WALK_IN_LABELS.cartTitle(walkIn.name) : CART_LABELS.title}
      />
    </main>
  );
}
