"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { DISCOUNT_LABELS as LABELS } from "@/features/discounts/discounts.constants";
import type { RemoveDiscountState } from "@/features/discounts/discounts.types";
import styles from "./RemoveDiscountButton.module.css";

type RemoveDiscountButtonProps = {
  /** Says what is removed, for screen readers. */
  label: string;
  action: (previous: RemoveDiscountState) => Promise<RemoveDiscountState>;
};

export function RemoveDiscountButton({ label, action }: RemoveDiscountButtonProps) {
  const [state, formAction, isPending] = useActionState(action, { error: null });

  return (
    <form action={formAction}>
      <button type="submit" disabled={isPending} aria-label={label} className={styles.remove}>
        {LABELS.remove}
      </button>
      <FormError message={state.error} />
    </form>
  );
}
