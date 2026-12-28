import type { OrderStatus } from "@/features/orders/orders.types";

export const ORDER_STATUSES: OrderStatus[] = ["placed", "shipped", "delivered"];

/** The `?status` value from the URL. undefined, for anything unknown too, means every order. */
export function parseStatusParam(value: string | string[] | undefined): OrderStatus | undefined {
  return ORDER_STATUSES.find((status) => status === value);
}
