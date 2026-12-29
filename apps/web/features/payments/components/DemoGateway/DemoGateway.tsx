"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";
import { ROUTES } from "@/constants/routes";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { finishDemoPaymentAction } from "@/features/payments/payments.actions";
import { PAYMENT_LABELS as LABELS } from "@/features/payments/payments.constants";
import { formatPrice } from "@/features/products/utils/formatPrice";
import styles from "./DemoGateway.module.css";

type DemoGatewayProps = { orderId: string; amountPaise: number };

/** Stands in for the page of a real gateway: the buyer pays, fails, or walks away. */
export function DemoGateway({ orderId, amountPaise }: DemoGatewayProps) {
  return (
    <section className={styles.gateway}>
      <h1 className={styles.title}>{LABELS.demoTitle}</h1>
      <p className={adminStyles.muted}>{LABELS.demoHint}</p>
      <p className={styles.amount}>{formatPrice(amountPaise)}</p>
      <form action={finishDemoPaymentAction} className={styles.buttons}>
        <input type="hidden" name="orderId" value={orderId} />
        <Buttons amountPaise={amountPaise} />
      </form>
      <Link href={ROUTES.order(orderId)} className={adminStyles.link}>
        {LABELS.demoLeave}
      </Link>
    </section>
  );
}

// Its own component, because useFormStatus only sees the form around it.
function Buttons({ amountPaise }: { amountPaise: number }) {
  const { pending } = useFormStatus();
  return (
    <>
      <button
        type="submit"
        name="result"
        value="paid"
        disabled={pending}
        className={adminStyles.primary}
      >
        {pending ? LABELS.finishing : LABELS.pay(formatPrice(amountPaise))}
      </button>
      <button
        type="submit"
        name="result"
        value="failed"
        disabled={pending}
        className={adminStyles.secondary}
      >
        {LABELS.demoFail}
      </button>
    </>
  );
}
