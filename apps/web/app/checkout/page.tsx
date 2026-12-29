import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { requireSignIn } from "@/features/auth/auth.service";
import { getCart } from "@/features/cart/cart.service";
import { CHECKOUT_LABELS } from "@/features/checkout/checkout.constants";
import { getSavedDeliveryDetails } from "@/features/checkout/checkout.service";
import { CheckoutForm } from "@/features/checkout/components/CheckoutForm/CheckoutForm";
import { OrderSummary } from "@/features/orders/components/OrderSummary/OrderSummary";
import { getPaymentMethods } from "@/features/payments/payments.service";
import { StoreCheckout } from "@/features/walkIns/components/StoreCheckout/StoreCheckout";
import { requireWalkInIfStaff } from "@/features/walkIns/walkIns.service";
import styles from "./checkout.module.css";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireSignIn(ROUTES.checkout);
  const walkIn = await requireWalkInIfStaff(user, ROUTES.checkout);
  const [cart, customer, paymentMethods] = await Promise.all([
    getCart(),
    getSavedDeliveryDetails(),
    getPaymentMethods(),
  ]);
  if (cart.items.length === 0) redirect(ROUTES.cart);

  const lines = cart.items.map((item) => ({
    key: item.product.id,
    name: item.product.name,
    quantity: item.quantity,
    lineTotalPaise: item.lineTotalPaise,
  }));

  return (
    <main className={styles.checkout}>
      <h1 className={styles.title}>{CHECKOUT_LABELS.title}</h1>
      <div className={styles.layout}>
        {walkIn ? (
          <StoreCheckout
            walkIn={walkIn}
            expectedPaise={cart.payablePaise}
            paymentMethods={paymentMethods}
          />
        ) : (
          <CheckoutForm
            customer={customer}
            expectedPaise={cart.payablePaise}
            paymentMethods={paymentMethods}
          />
        )}
        <OrderSummary lines={lines} totals={cart} />
      </div>
    </main>
  );
}
