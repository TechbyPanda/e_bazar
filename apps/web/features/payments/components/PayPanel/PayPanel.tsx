import { FormError } from "@/components/ui/FormError/FormError";
import type { Order } from "@/features/orders/orders.types";
import { PAYMENT_LABELS as LABELS } from "@/features/payments/payments.constants";
import { getPaymentMethods } from "@/features/payments/payments.service";
import { isCash } from "@/features/payments/utils/isCash";
import { formatPrice } from "@/features/products/utils/formatPrice";
import { formatTime } from "@/lib/formatDate";
import { PayButton } from "./PayButton";
import styles from "./PayPanel.module.css";

type PayPanelProps = {
  order: Pick<Order, "id" | "payBy" | "payablePaise">;
  /** The buyer just came back from a payment that didn't work. */
  hasFailed: boolean;
};

/** On an order that waits for its payment: every way to pay it, one button each. */
export async function PayPanel({ order, hasFailed }: PayPanelProps) {
  const methods = await getPaymentMethods();
  // Gateways first: that is what the buyer chose for this order.
  const ordered = [...methods].sort((a, b) => Number(isCash(a)) - Number(isCash(b)));

  return (
    <section className={styles.panel}>
      <FormError message={hasFailed ? LABELS.failed : null} />
      <p className={styles.amount}>{formatPrice(order.payablePaise)}</p>
      {order.payBy && <p>{LABELS.payBy(formatTime(order.payBy))}</p>}
      <div className={styles.buttons}>
        {ordered.map((method, index) => (
          <PayButton
            key={method}
            orderId={order.id}
            method={method}
            amountPaise={order.payablePaise}
            isMain={index === 0}
          />
        ))}
      </div>
    </section>
  );
}
