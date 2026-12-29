"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import type { RowActionState } from "@/features/admin/admin.types";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { COUPON_LABELS as LABELS } from "@/features/discounts/discounts.constants";

const INITIAL_STATE: RowActionState = { error: null, done: null };

type ActiveButtonProps = {
  id: string;
  /** For screen readers: which coupon. */
  name: string;
  isActive: boolean;
  action: (previous: RowActionState, formData: FormData) => Promise<RowActionState>;
};

// No "are you sure?": the same button turns it on again.
export function ActiveButton({ id, name, isActive, action }: ActiveButtonProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_STATE);

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="isActive" value={String(!isActive)} />
      <button
        type="submit"
        disabled={isPending}
        aria-label={isActive ? LABELS.turnOffNamed(name) : LABELS.turnOnNamed(name)}
        className={adminStyles.secondary}
      >
        {isActive ? LABELS.turnOff : LABELS.turnOn}
      </button>
      <FormError message={state.error} />
    </form>
  );
}
