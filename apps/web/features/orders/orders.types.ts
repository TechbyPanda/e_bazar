export type OrderItem = {
  productId: string;
  name: string;
  pricePaise: number;
  quantity: number;
  lineTotalPaise: number;
};

export type OrderStatus = "placed" | "shipped" | "delivered";

export type Order = {
  id: string;
  status: OrderStatus;
  items: OrderItem[];
  totalPaise: number;
  name: string;
  phone: string;
  address: string;
};

// One order in a list.
export type OrderListItem = Pick<Order, "id" | "status" | "totalPaise"> & {
  /** ISO 8601, UTC. */
  createdAt: string;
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
