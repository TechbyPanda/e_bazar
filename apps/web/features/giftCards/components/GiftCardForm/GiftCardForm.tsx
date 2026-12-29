"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CopyButton } from "@/components/ui/CopyButton/CopyButton";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
import { TextField } from "@/components/ui/TextField/TextField";
import { ROUTES } from "@/constants/routes";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { createGiftCardAction } from "@/features/giftCards/giftCards.actions";
import { GIFT_CARD_LABELS as LABELS } from "@/features/giftCards/giftCards.constants";
import type { CreatedGiftCard, GiftCardFormState } from "@/features/giftCards/giftCards.types";
import { formatPrice } from "@/features/products/utils/formatPrice";
import styles from "./GiftCardForm.module.css";

const INITIAL_STATE: GiftCardFormState = {
  error: null,
  amountError: null,
  values: { amount: "", customerEmail: "", endsOn: "" },
  created: null,
};

// The only time the code is shown: the API keeps just a hash of it.
function NewCode({ code, amountPaise, customerEmail }: CreatedGiftCard) {
  return (
    <div className={styles.form}>
      <p role="status" className={adminStyles.done}>
        {LABELS.created(formatPrice(amountPaise))}
      </p>
      <p className={styles.code}>{code}</p>
      <p>
        {LABELS.worksFor}: {customerEmail ?? LABELS.anyone}
      </p>
      <p className={adminStyles.muted}>{LABELS.showOnce}</p>
      <CopyButton label={LABELS.copyCode} text={code} />
      <div className={adminStyles.actions}>
        <Link href={ROUTES.adminGiftCards} className={adminStyles.secondary}>
          {LABELS.done}
        </Link>
      </div>
    </div>
  );
}

export function GiftCardForm() {
  const [state, formAction, isPending] = useActionState(createGiftCardAction, INITIAL_STATE);
  const { values, created } = state;
  if (created) return <NewCode {...created} />;

  return (
    <form action={formAction} className={styles.form}>
      <TextField
        label={LABELS.amountInput}
        hint={LABELS.amountHint}
        name="amount"
        inputMode="decimal"
        defaultValue={values.amount}
        error={state.amountError ?? undefined}
        required
        autoComplete="off"
      />
      <TextField
        label={LABELS.customerEmail}
        hint={LABELS.customerEmailHint}
        name="customerEmail"
        type="email"
        defaultValue={values.customerEmail}
        autoComplete="off"
      />
      <TextField label={LABELS.endsOn} name="endsOn" type="date" defaultValue={values.endsOn} />
      <FormError message={state.error} />
      <div className={adminStyles.actions}>
        <SubmitButton label={LABELS.save} pendingLabel={LABELS.saving} isPending={isPending} />
        <Link href={ROUTES.adminGiftCards} className={adminStyles.secondary}>
          {LABELS.cancel}
        </Link>
      </div>
    </form>
  );
}
