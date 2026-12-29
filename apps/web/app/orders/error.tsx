"use client";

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
      <div role="alert" className={styles.empty}>
        <p>{ORDER_LABELS.loadError}</p>
        <button type="button" className={styles.action} onClick={retry}>
          {ORDER_LABELS.retry}
        </button>
      </div>
    </main>
  );
}
