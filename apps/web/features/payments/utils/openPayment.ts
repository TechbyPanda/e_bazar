import { ROUTES } from "@/constants/routes";
import { startPayment } from "@/features/payments/payments.service";
import { isCash } from "@/features/payments/utils/isCash";

/**
 * Where a new order goes on: to the payment page, or to the order itself. The order already exists, so a gateway that
 * doesn't answer must not look like a failed order: its page offers to pay again.
 */
export async function openPayment(orderId: string, method: string): Promise<string> {
  if (isCash(method)) return ROUTES.order(orderId);
  try {
    // false: a gift card already paid for everything.
    return (await startPayment(orderId, method)) ? ROUTES.pay(orderId) : ROUTES.order(orderId);
  } catch (error) {
    console.error(error);
    return `${ROUTES.order(orderId)}?payment=failed`;
  }
}
