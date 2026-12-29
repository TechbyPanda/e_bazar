"use client";

import { useActionState, useState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
import { Avatar } from "@/features/auth/components/Avatar/Avatar";
import { PaymentPicker } from "@/features/payments/components/PaymentPicker/PaymentPicker";
import { PAYMENT_LABELS } from "@/features/payments/payments.constants";
import type { PaymentMethod } from "@/features/payments/payments.types";
import { isCash } from "@/features/payments/utils/isCash";
import { formatPrice } from "@/features/products/utils/formatPrice";
import { placeStoreOrderAction } from "@/features/walkIns/walkIns.actions";
import { WALK_IN_LABELS as LABELS } from "@/features/walkIns/walkIns.constants";
import type { WalkIn, WalkInActionState } from "@/features/walkIns/walkIns.types";
import { submitWithoutReset } from "@/lib/submitWithoutReset";
import styles from "./StoreCheckout.module.css";

const INITIAL_STATE: WalkInActionState = { error: null };

type StoreCheckoutProps = {
  walkIn: WalkIn;
  expectedPaise: number;
  /** The first one is chosen at the start. */
  paymentMethods: PaymentMethod[];
};

// No address: the customer takes the goods with them.
export function StoreCheckout({ walkIn, expectedPaise, paymentMethods }: StoreCheckoutProps) {
  const [state, formAction, isPending] = useActionState(placeStoreOrderAction, INITIAL_STATE);
  const [method, setMethod] = useState(paymentMethods[0]);
  const isPaidOnline = expectedPaise > 0 && method !== undefined && !isCash(method);

  return (
    <form
      action={formAction}
      onSubmit={(event) => submitWithoutReset(event, formAction)}
      className={styles.form}
    >
      {/* The total they see: if it changed in the meantime, the API asks them to look again. */}
      <input type="hidden" name="expectedPaise" value={expectedPaise} />
      <div className={styles.person}>
        <Avatar name={walkIn.name} />
        <div>
          <h2 className={styles.name}>{walkIn.name}</h2>
          <p className={styles.muted}>{walkIn.phone}</p>
        </div>
      </div>
      {expectedPaise === 0 ? (
        <p>{LABELS.paidWithGiftCard}</p>
      ) : (
        <>
          <p>
            {LABELS.toCollect}
            <br />
            <strong className={styles.amount}>{formatPrice(expectedPaise)}</strong>
          </p>
          <PaymentPicker methods={paymentMethods} value={method} onChange={setMethod} />
        </>
      )}
      <FormError message={state.error} />
      <SubmitButton
        label={isPaidOnline ? PAYMENT_LABELS.pay(formatPrice(expectedPaise)) : LABELS.complete}
        pendingLabel={isPaidOnline ? PAYMENT_LABELS.opening : LABELS.completing}
        isPending={isPending}
      />
    </form>
  );
}
