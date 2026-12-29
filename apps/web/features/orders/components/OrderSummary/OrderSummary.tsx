import { TotalLines } from "@/features/discounts/components/TotalLines/TotalLines";
import type { Totals } from "@/features/discounts/discounts.types";
import { ORDER_LABELS } from "@/features/orders/orders.constants";
import type { SummaryLine } from "@/features/orders/orders.types";
import { formatPrice } from "@/features/products/utils/formatPrice";
import styles from "./OrderSummary.module.css";

type OrderSummaryProps = {
  lines: SummaryLine[];
  totals: Totals;
};

// Used by checkout (before ordering) and the order placed page (after).
export function OrderSummary({ lines, totals }: OrderSummaryProps) {
  return (
    <section className={styles.summary} aria-labelledby="order-summary-title">
      <h2 id="order-summary-title" className={styles.title}>
        {ORDER_LABELS.summary}
      </h2>
      <ul className={styles.lines}>
        {lines.map((line) => (
          <li key={line.key} className={styles.line}>
            <span>
              {line.name} × {line.quantity}
            </span>
            <span>{formatPrice(line.lineTotalPaise)}</span>
          </li>
        ))}
      </ul>
      <TotalLines totals={totals} />
    </section>
  );
}
