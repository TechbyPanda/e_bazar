import { removeCouponAction } from "@/features/discounts/discounts.actions";
import { DISCOUNT_LABELS as LABELS } from "@/features/discounts/discounts.constants";
import type { Totals } from "@/features/discounts/discounts.types";
import { RemoveDiscountButton } from "@/features/discounts/components/RemoveDiscountButton/RemoveDiscountButton";
import { formatPrice } from "@/features/products/utils/formatPrice";
import styles from "./TotalLines.module.css";

type TotalLinesProps = {
  totals: Totals;
  /** In the cart: every discount gets a Remove button. */
  canRemove?: boolean;
};

// The sum under a cart, a checkout and an order. Without discounts it is just the total.
export function TotalLines({ totals, canRemove = false }: TotalLinesProps) {
  const { subtotalPaise, discounts, totalPaise } = totals;

  return (
    <dl className={styles.lines}>
      {discounts.length > 0 && (
        <div className={styles.line}>
          <dt>{LABELS.subtotal}</dt>
          <dd>{formatPrice(subtotalPaise)}</dd>
        </div>
      )}
      {discounts.map(({ code, amountPaise, problem }) => (
        <div key={code} className={styles.line}>
          <dt>
            {LABELS.coupon(code)}
            {problem && <p className={styles.problem}>{problem}</p>}
          </dt>
          <dd className={styles.amount}>
            {problem ? LABELS.notApplied : `−${formatPrice(amountPaise)}`}
            {canRemove && (
              <RemoveDiscountButton
                label={LABELS.removeNamed(code)}
                action={removeCouponAction.bind(null, code)}
              />
            )}
          </dd>
        </div>
      ))}
      <div className={styles.total}>
        <dt>{LABELS.total}</dt>
        <dd>{formatPrice(totalPaise)}</dd>
      </div>
    </dl>
  );
}
