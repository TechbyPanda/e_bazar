import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { requireSignIn } from "@/features/auth/auth.service";
import { getOrder } from "@/features/orders/orders.service";
import { DemoGateway } from "@/features/payments/components/DemoGateway/DemoGateway";
import { PAYMENT_LABELS } from "@/features/payments/payments.constants";
import { getStartedPayment } from "@/features/payments/payments.service";
import styles from "./pay.module.css";

export const metadata: Metadata = { title: PAYMENT_LABELS.demoTitle };

// Where a started payment is finished. Without one, the order's own page knows what to do.
export default async function PayPage({ params }: PageProps<"/orders/[id]/pay">) {
  const { id } = await params;
  await requireSignIn(ROUTES.pay(id));
  // Also for someone else's order.
  if (!(await getOrder(id))) notFound();

  const payment = await getStartedPayment(id);
  if (!payment) redirect(ROUTES.order(id));

  return (
    <main className={styles.page}>
      <DemoGateway orderId={id} amountPaise={payment.amountPaise} />
    </main>
  );
}
