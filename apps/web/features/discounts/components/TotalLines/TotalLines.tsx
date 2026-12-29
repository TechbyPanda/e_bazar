import { removeDiscountAction } from "@/features/discounts/discounts.actions";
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

// The sum under a cart, a checkout and an order. Without discounts and gift cards it is just the total.
export function TotalLines({ totals, canRemove = false }: TotalLinesProps) {
  const { subtotalPaise, discounts, totalPaise, giftCards, payablePaise } = totals;
  const hasGiftCards = giftCards.length > 0;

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
                action={removeDiscountAction.bind(null, { couponCode: code })}
              />
            )}
          </dd>
        </div>
      ))}
      <div className={hasGiftCards ? styles.line : styles.total}>
        <dt>{LABELS.total}</dt>
        <dd>{formatPrice(totalPaise)}</dd>
      </div>
      {giftCards.map(({ id, last4, amountPaise, problem }) => (
        <div key={id} className={styles.line}>
          <dt>
            {LABELS.giftCard(last4)}
            {problem && <p className={styles.problem}>{problem}</p>}
          </dt>
          <dd className={styles.amount}>
            {problem ? LABELS.notApplied : `−${formatPrice(amountPaise)}`}
            {canRemove && (
              <RemoveDiscountButton
                label={LABELS.removeGiftCard(last4)}
                action={removeDiscountAction.bind(null, { giftCardId: id })}
              />
            )}
          </dd>
        </div>
      ))}
      {hasGiftCards && (
        <div className={styles.total}>
          <dt>{LABELS.toPay}</dt>
          <dd>{formatPrice(payablePaise)}</dd>
        </div>
      )}
    </dl>
  );
}
