"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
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
      <h2 className={styles.title}>{LABELS.customer}</h2>
      <p className={styles.person}>
        {walkIn.name} · {walkIn.phone}
      </p>
      <p>{expectedPaise === 0 ? LABELS.paidWithGiftCard : LABELS.payment}</p>
      <FormError message={state.error} />
      <SubmitButton
        label={LABELS.complete}
        pendingLabel={LABELS.completing}
        isPending={isPending}
      />
    </form>
  );
}
