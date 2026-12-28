"use client";

import listStyles from "@/features/orders/components/OrderList/OrderList.module.css";
import { ORDER_LABELS } from "@/features/orders/orders.constants";
import styles from "./orders.module.css";

// For the list and for one order.
export default function OrdersError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main className={styles.page}>
      <div role="alert" className={listStyles.empty}>
        <p>{ORDER_LABELS.loadError}</p>
        <button type="button" className={listStyles.action} onClick={retry}>
          {ORDER_LABELS.retry}
        </button>
      </div>
    </main>
  );
}
