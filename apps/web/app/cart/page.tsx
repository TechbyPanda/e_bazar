import type { Metadata } from "next";
import { getCart } from "@/features/cart/cart.service";
import { CartView } from "@/features/cart/components/CartView/CartView";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const cart = await getCart();
  return (
    <main>
      <CartView cart={cart} />
    </main>
  );
}
