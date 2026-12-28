"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
import { TextField } from "@/components/ui/TextField/TextField";
import { NAME_MAX_LENGTH, PHONE_PATTERN } from "@/features/checkout/checkout.constants";
import { openWalkInAction } from "@/features/walkIns/walkIns.actions";
import { WALK_IN_LABELS as LABELS } from "@/features/walkIns/walkIns.constants";
import type { WalkInFormState } from "@/features/walkIns/walkIns.types";
import styles from "./WalkInForm.module.css";

const INITIAL_STATE: WalkInFormState = { error: null, name: "", phone: "" };

// next: where to go once the customer is added.
export function WalkInForm({ next }: { next: string }) {
  const [state, formAction, isPending] = useActionState(openWalkInAction, INITIAL_STATE);

  // autoComplete off: the browser would suggest the previous customer's details.
  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="next" value={next} />
      <TextField
        label={LABELS.name}
        name="name"
        defaultValue={state.name}
        required
        maxLength={NAME_MAX_LENGTH}
        autoComplete="off"
      />
      <TextField
        label={LABELS.phone}
        name="phone"
        type="tel"
        defaultValue={state.phone}
        required
        pattern={PHONE_PATTERN}
        inputMode="numeric"
        autoComplete="off"
      />
      <FormError message={state.error} />
      <SubmitButton label={LABELS.start} pendingLabel={LABELS.starting} isPending={isPending} />
    </form>
  );
}
