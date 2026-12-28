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

// One line of an order summary, from a cart item or a placed order's item.
export type SummaryLine = {
  key: string;
  name: string;
  quantity: number;
  lineTotalPaise: number;
};
