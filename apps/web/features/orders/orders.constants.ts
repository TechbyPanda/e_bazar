import type { CurrentUser } from "@/features/auth/auth.types";

// A page of My orders.
export const ORDERS_PAGE_SIZE = 10;

export const ORDER_LABELS = {
  summary: "Order summary",
  title: { placed: "Order placed", shipped: "Order shipped", delivered: "Order delivered" },
  status: { placed: "Placed", shipped: "Shipped", delivered: "Delivered" },
  orderId: "Order id",
  itemCount: (count: number) => (count === 1 ? "1 item" : `${count} items`),
  andMore: (name: string, others: number) => (others === 0 ? name : `${name} and ${others} more`),
  deliverTo: "Delivery",
  payment: "Payment",
  paymentMethod: { COD: "Cash on delivery", COUNTER: "Paid in the store" },
  paidWithGiftCard: "Paid with gift card",
  store: "Store",
  walkIn: "Walk-in customer",
  saleTitle: "Sale completed",
  customer: "Customer",
  nextCustomer: "Next customer",
  invoice: "Download invoice",
  invoiceError: "We couldn't make the invoice. Please try again.",
  continueShopping: "Continue shopping",
  myOrders: "My orders",
  storeOrders: "Store orders",
  noOrders: "You haven't ordered anything yet.",
  noStoreOrders: "No sales yet.",
  browse: "Browse products",
  noPage: "This page doesn't exist.",
  firstPage: "Go to the first page",
  loadError: "We couldn't load your orders.",
  retry: "Try again",
  notFoundTitle: "Order not found",
  notFoundMessage: "We couldn't find this order.",
} as const;

/** The store's staff share one login, so its orders are the store's, not "mine". */
export function getOrdersTitle(role: CurrentUser["role"]) {
  return role === "STORE_STAFF" ? ORDER_LABELS.storeOrders : ORDER_LABELS.myOrders;
}
