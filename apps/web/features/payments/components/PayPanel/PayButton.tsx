"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { payOrderAction } from "@/features/payments/payments.actions";
import {
  PAYMENT_LABELS as LABELS,
  PAYMENT_METHOD_TEXTS,
} from "@/features/payments/payments.constants";
import type { PaymentMethod, PayState } from "@/features/payments/payments.types";
import { isCash } from "@/features/payments/utils/isCash";
import { formatPrice } from "@/features/products/utils/formatPrice";

const INITIAL_STATE: PayState = { error: null };

type PayButtonProps = {
  orderId: string;
  method: PaymentMethod;
  amountPaise: number;
  isMain: boolean;
};

export function PayButton({ orderId, method, amountPaise, isMain }: PayButtonProps) {
  const [state, formAction, isPending] = useActionState(payOrderAction, INITIAL_STATE);
  const label = isCash(method)
    ? LABELS.switchToCash[method]
    : `${LABELS.pay(formatPrice(amountPaise))} · ${PAYMENT_METHOD_TEXTS[method].name}`;

  return (
    <form action={formAction}>
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="paymentMethod" value={method} />
      <button
        type="submit"
        disabled={isPending}
        className={isMain ? adminStyles.primary : adminStyles.secondary}
      >
        {isPending ? LABELS.finishing : label}
      </button>
      <FormError message={state.error} />
    </form>
  );
}
