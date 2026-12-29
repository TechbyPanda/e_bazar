import type { PaymentMethod, PaymentStatus } from "@/features/payments/payments.types";
import type { Totals } from "@/features/discounts/discounts.types";

export type OrderItem = {
  productId: string;
  name: string;
  pricePaise: number;
  quantity: number;
  lineTotalPaise: number;
  /** null when the product is gone. */
  imageUrl: string | null;
};

export type OrderStatus = "placed" | "shipped" | "delivered";

export type Order = Totals & {
  id: string;
  status: OrderStatus;
  /** ISO 8601, UTC. */
  createdAt: string;
  channel: "ONLINE" | "STORE";
  /** The store that sold it; null for an online order. */
  store: { name: string } | null;
  items: OrderItem[];
  name: string;
  phone: string;
  /** null for a store sale: the customer took the goods with them. */
  address: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  /** Only while it waits for payment: then it is cancelled. ISO 8601, UTC. */
  payBy: string | null;
};

// One order in a list.
export type OrderListItem = Pick<
  Order,
  "id" | "status" | "totalPaise" | "name" | "channel" | "createdAt" | "paymentStatus"
> & {
  items: Pick<OrderItem, "productId" | "name" | "quantity">[];
};

export type OrderPage = {
  items: OrderListItem[];
  page: number;
  total: number;
  totalPages: number;
};

// One line of an order summary, from a cart item or a placed order's item.
export type SummaryLine = {
  key: string;
  name: string;
  quantity: number;
  lineTotalPaise: number;
};
