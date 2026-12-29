"use client";

import { useActionState } from "react";
import { placeOrderAction } from "@/features/checkout/checkout.actions";
import {
  ADDRESS_MAX_LENGTH,
  CHECKOUT_LABELS,
  NAME_MAX_LENGTH,
  PHONE_PATTERN,
} from "@/features/checkout/checkout.constants";
import type { PlaceOrderState, SavedCustomer } from "@/features/checkout/checkout.types";
import styles from "./CheckoutForm.module.css";

const INITIAL_STATE: PlaceOrderState = { error: null, details: null };

type CheckoutFormProps = {
  customer: SavedCustomer;
  /** What is left to pay, after coupons and gift cards. */
  expectedPaise: number;
};

// LATER: field-by-field error messages; today the browser's required/pattern checks and one API message.
export function CheckoutForm({ customer, expectedPaise }: CheckoutFormProps) {
  const [state, formAction, isPending] = useActionState(placeOrderAction, INITIAL_STATE);
  const details = state.details ?? customer;

  return (
    <form action={formAction} className={styles.form}>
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
      <p className={styles.payment}>
        {CHECKOUT_LABELS.payment}:{" "}
        <strong>
          {expectedPaise === 0 ? CHECKOUT_LABELS.giftCard : CHECKOUT_LABELS.cashOnDelivery}
        </strong>
      </p>
      {state.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
      <button type="submit" className={styles.submit} disabled={isPending}>
        {isPending ? CHECKOUT_LABELS.placing : CHECKOUT_LABELS.placeOrder}
      </button>
    </form>
  );
}
