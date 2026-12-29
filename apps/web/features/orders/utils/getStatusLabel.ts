import { ORDER_LABELS } from "@/features/orders/orders.constants";
import type { Order } from "@/features/orders/orders.types";
import { PAYMENT_LABELS } from "@/features/payments/payments.constants";

/** For the badge of an order in a list. While it isn't paid, that matters more than where the goods are. */
export function getStatusLabel({ status, paymentStatus }: Pick<Order, "status" | "paymentStatus">) {
  if (paymentStatus === "waiting") return PAYMENT_LABELS.waitingBadge;
  if (paymentStatus === "expired") return PAYMENT_LABELS.expiredBadge;
  return ORDER_LABELS.status[status];
}
