"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
import { TextField } from "@/components/ui/TextField/TextField";
import { ROUTES } from "@/constants/routes";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { createCouponAction } from "@/features/discounts/discounts.actions";
import {
  COUPON_CODE_MAX_LENGTH,
  COUPON_LABELS as LABELS,
} from "@/features/discounts/discounts.constants";
import type { CouponFormState } from "@/features/discounts/discounts.types";
import styles from "./CouponForm.module.css";

const INITIAL_STATE: CouponFormState = {
  error: null,
  fieldErrors: {},
  values: {
    code: "",
    kind: "MAIN",
    type: "percent",
    value: "",
    maxDiscount: "",
    minOrder: "",
    startsOn: "",
    endsOn: "",
    maxUses: "",
  },
};

type ChoiceProps = {
  legend: string;
  name: string;
  choices: Record<string, string>;
  selected: string;
};

function Choice({ legend, name, choices, selected }: ChoiceProps) {
  return (
    <fieldset className={styles.choice}>
      <legend className={styles.legend}>{legend}</legend>
      {Object.entries(choices).map(([value, label]) => (
        <label key={value} className={styles.option}>
          <input type="radio" name={name} value={value} defaultChecked={value === selected} />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

// noValidate: our own message appears next to each field instead of the browser's, one at a time.
export function CouponForm() {
  const [state, formAction, isPending] = useActionState(createCouponAction, INITIAL_STATE);
  const { values, fieldErrors } = state;
  const formRef = useRef<HTMLFormElement>(null);

  // After a failed save, go to the first field that needs fixing.
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} noValidate className={styles.form}>
      <TextField
        label={LABELS.code}
        hint={LABELS.codeHint}
        name="code"
        defaultValue={values.code}
        error={fieldErrors.code}
        maxLength={COUPON_CODE_MAX_LENGTH}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
      />
      <Choice
        legend={LABELS.kind}
        name="kind"
        choices={LABELS.kindChoices}
        selected={values.kind}
      />
      <Choice legend={LABELS.type} name="type" choices={LABELS.types} selected={values.type} />
      <TextField
        label={LABELS.value}
        hint={LABELS.valueHint}
        name="value"
        inputMode="decimal"
        defaultValue={values.value}
        error={fieldErrors.value}
      />
      {/* Hidden by the CSS while "An amount in ₹" is chosen. */}
      <div className={styles.percentOnly}>
        <TextField
          label={LABELS.maxDiscount}
          hint={LABELS.maxDiscountHint}
          name="maxDiscount"
          inputMode="decimal"
          defaultValue={values.maxDiscount}
          error={fieldErrors.maxDiscount}
        />
      </div>
      <TextField
        label={LABELS.minOrder}
        name="minOrder"
        inputMode="decimal"
        defaultValue={values.minOrder}
        error={fieldErrors.minOrder}
      />
      <div className={styles.days}>
        <TextField
          label={LABELS.startsOn}
          name="startsOn"
          type="date"
          defaultValue={values.startsOn}
          error={fieldErrors.startsOn}
        />
        <TextField
          label={LABELS.endsOn}
          name="endsOn"
          type="date"
          defaultValue={values.endsOn}
          error={fieldErrors.endsOn}
        />
      </div>
      <TextField
        label={LABELS.maxUses}
        hint={LABELS.maxUsesHint}
        name="maxUses"
        inputMode="numeric"
        defaultValue={values.maxUses}
        error={fieldErrors.maxUses}
      />
      <FormError message={state.error} />
      <div className={adminStyles.actions}>
        <SubmitButton label={LABELS.save} pendingLabel={LABELS.saving} isPending={isPending} />
        <Link href={ROUTES.adminCoupons} className={adminStyles.secondary}>
          {LABELS.cancel}
        </Link>
      </div>
    </form>
  );
}
