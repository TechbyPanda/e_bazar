import type {
  PaymentMethod,
  PaymentStatus,
  StartedPayment,
} from "@/features/payments/payments.types";
import { postGraphql } from "@/lib/graphql";

const METHODS_QUERY = "query PaymentMethods { paymentMethods }";
const STARTED_QUERY =
  "query StartedPayment($orderId: ID!) { startedPayment(orderId: $orderId) { method gatewayRef amountPaise publicKey } }";
const START_MUTATION =
  "mutation StartPayment($orderId: ID!, $method: PaymentMethod!) { startPayment(orderId: $orderId, method: $method) { gatewayRef } }";
const CASH_MUTATION =
  "mutation PayWithCash($orderId: ID!) { payWithCash(orderId: $orderId) { id } }";
const FINISH_DEMO_MUTATION =
  "mutation FinishDemoPayment($orderId: ID!, $succeed: Boolean!) { finishDemoPayment(orderId: $orderId, succeed: $succeed) { paymentStatus } }";

/** Cash first, then every gateway that is set up. */
export async function getPaymentMethods(): Promise<PaymentMethod[]> {
  const data = await postGraphql<{ paymentMethods: PaymentMethod[] }>(
    "payment methods",
    METHODS_QUERY,
  );
  return data.paymentMethods;
}

/** null: there is nothing to pay any more, or no payment was started. */
export async function getStartedPayment(orderId: string): Promise<StartedPayment | null> {
  const data = await postGraphql<{ startedPayment: StartedPayment | null }>(
    "started payment",
    STARTED_QUERY,
    { orderId },
  );
  return data.startedPayment;
}

/** false: the order doesn't need a payment any more. */
export async function startPayment(orderId: string, method: string): Promise<boolean> {
  const data = await postGraphql<{ startPayment: { gatewayRef: string } | null }>(
    "start payment",
    START_MUTATION,
    { orderId, method },
  );
  return data.startPayment !== null;
}

export async function payWithCash(orderId: string): Promise<void> {
  await postGraphql("pay with cash", CASH_MUTATION, { orderId });
}

export async function finishDemoPayment(orderId: string, succeed: boolean): Promise<PaymentStatus> {
  const data = await postGraphql<{ finishDemoPayment: { paymentStatus: PaymentStatus } }>(
    "finish demo payment",
    FINISH_DEMO_MUTATION,
    { orderId, succeed },
  );
  return data.finishDemoPayment.paymentStatus;
}
