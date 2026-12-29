"use client";

import { useActionState, useState } from "react";
import { placeOrderAction } from "@/features/checkout/checkout.actions";
import {
  ADDRESS_MAX_LENGTH,
  CHECKOUT_LABELS,
  NAME_MAX_LENGTH,
  PHONE_PATTERN,
} from "@/features/checkout/checkout.constants";
import type { PlaceOrderState, SavedCustomer } from "@/features/checkout/checkout.types";
import { PaymentPicker } from "@/features/payments/components/PaymentPicker/PaymentPicker";
import { PAYMENT_LABELS } from "@/features/payments/payments.constants";
import type { PaymentMethod } from "@/features/payments/payments.types";
import { isCash } from "@/features/payments/utils/isCash";
import { formatPrice } from "@/features/products/utils/formatPrice";
import { submitWithoutReset } from "@/lib/submitWithoutReset";
import styles from "./CheckoutForm.module.css";

const INITIAL_STATE: PlaceOrderState = { error: null, details: null };

type CheckoutFormProps = {
  customer: SavedCustomer;
  /** What is left to pay, after coupons and gift cards. */
  expectedPaise: number;
  /** The first one is chosen at the start. */
  paymentMethods: PaymentMethod[];
};

// LATER: field-by-field error messages; today the browser's required/pattern checks and one API message.
export function CheckoutForm({ customer, expectedPaise, paymentMethods }: CheckoutFormProps) {
  const [state, formAction, isPending] = useActionState(placeOrderAction, INITIAL_STATE);
  const [method, setMethod] = useState(paymentMethods[0]);
  const details = state.details ?? customer;
  const isPaidOnline = expectedPaise > 0 && method !== undefined && !isCash(method);

  return (
    <form
      action={formAction}
      onSubmit={(event) => submitWithoutReset(event, formAction)}
      className={styles.form}
    >
      {/* The total they see: if it changed in the meantime, the API asks them to look again. */}
      <input type="hidden" name="expectedPaise" value={expectedPaise} />
      <h2 className={styles.title}>{CHECKOUT_LABELS.delivery}</h2>
      <label className={styles.field}>
        {CHECKOUT_LABELS.name}
        <input
          name="name"
          defaultValue={details.name}
          required
          maxLength={NAME_MAX_LENGTH}
          autoComplete="name"
          className={styles.input}
        />
      </label>
      <label className={styles.field}>
        {CHECKOUT_LABELS.phone}
        <input
          name="phone"
          type="tel"
          defaultValue={details.phone ?? ""}
          required
          pattern={PHONE_PATTERN}
          inputMode="numeric"
          autoComplete="tel-national"
          className={styles.input}
        />
      </label>
      <label className={styles.field}>
        {CHECKOUT_LABELS.address}
        <textarea
          name="address"
          defaultValue={details.address ?? ""}
          required
          maxLength={ADDRESS_MAX_LENGTH}
          rows={3}
          autoComplete="street-address"
          className={styles.input}
        />
      </label>
      {expectedPaise === 0 ? (
        <p className={styles.payment}>{CHECKOUT_LABELS.giftCard}</p>
      ) : (
        <PaymentPicker methods={paymentMethods} value={method} onChange={setMethod} />
      )}
      {state.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
      <button type="submit" className={styles.submit} disabled={isPending}>
        {getSubmitText({ isPending, isPaidOnline, expectedPaise })}
      </button>
    </form>
  );
}

// Says what the click does: it orders, or it goes on to a payment.
function getSubmitText({
  isPending,
  isPaidOnline,
  expectedPaise,
}: {
  isPending: boolean;
  isPaidOnline: boolean;
  expectedPaise: number;
}): string {
  if (isPending) return isPaidOnline ? PAYMENT_LABELS.opening : CHECKOUT_LABELS.placing;
  return isPaidOnline ? PAYMENT_LABELS.pay(formatPrice(expectedPaise)) : CHECKOUT_LABELS.placeOrder;
}
