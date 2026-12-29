"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
import { Avatar } from "@/features/auth/components/Avatar/Avatar";
import { formatPrice } from "@/features/products/utils/formatPrice";
import { placeStoreOrderAction } from "@/features/walkIns/walkIns.actions";
import { WALK_IN_LABELS as LABELS } from "@/features/walkIns/walkIns.constants";
import type { WalkIn, WalkInActionState } from "@/features/walkIns/walkIns.types";
import styles from "./StoreCheckout.module.css";

const INITIAL_STATE: WalkInActionState = { error: null };

// No address: the customer takes the goods with them.
export function StoreCheckout({
  walkIn,
  expectedPaise,
}: {
  walkIn: WalkIn;
  expectedPaise: number;
}) {
  const [state, formAction, isPending] = useActionState(placeStoreOrderAction, INITIAL_STATE);

  return (
    <form action={formAction} className={styles.form}>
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
          <p className={styles.muted}>{LABELS.payment}</p>
        </>
      )}
      <FormError message={state.error} />
      <SubmitButton
        label={LABELS.complete}
        pendingLabel={LABELS.completing}
        isPending={isPending}
      />
    </form>
  );
}
