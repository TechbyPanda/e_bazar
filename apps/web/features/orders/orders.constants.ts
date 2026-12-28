// A page of My orders.
export const ORDERS_PAGE_SIZE = 10;

export const ORDER_LABELS = {
  summary: "Order summary",
  total: "Total",
  title: { placed: "Order placed", shipped: "Order shipped", delivered: "Order delivered" },
  status: { placed: "Placed", shipped: "Shipped", delivered: "Delivered" },
  orderId: "Order id",
  deliverTo: "Delivering to",
  payment: "Payment: Cash on delivery",
  continueShopping: "Continue shopping",
  myOrders: "My orders",
  backToOrders: "‹ My orders",
  noOrders: "You haven't ordered anything yet.",
  browse: "Browse products",
  noPage: "This page doesn't exist.",
  firstPage: "Go to the first page",
  placedOn: (date: string) => `Ordered on ${date}`,
  loadError: "We couldn't load your orders.",
  retry: "Try again",
  notFoundTitle: "Order not found",
  notFoundMessage: "We couldn't find this order.",
} as const;
