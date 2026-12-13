import { isValidObjectId, type Types } from "mongoose";
import { OrderModel, type OrderFields } from "./orders.model.ts";

export type OrderItem = {
  productId: string;
  name: string;
  pricePaise: number;
  quantity: number;
  lineTotalPaise: number;
};

export type NewOrder = {
  userId: string;
  items: OrderItem[];
  totalPaise: number;
  name: string;
  phone: string;
  address: string;
  paymentMethod: OrderFields["paymentMethod"];
  status: OrderFields["status"];
};

// What the API returns for an order (userId stays on the server).
export type Order = Omit<NewOrder, "userId"> & { id: string; createdAt: Date };

type OrderDocument = Omit<OrderFields, "items" | "userId"> & {
  _id: Types.ObjectId;
  items: (Omit<OrderItem, "productId"> & { productId: Types.ObjectId })[];
};

function toOrder(doc: OrderDocument): Order {
  return {
    id: doc._id.toString(),
    items: doc.items.map((item) => ({
      productId: item.productId.toString(),
      name: item.name,
      pricePaise: item.pricePaise,
      quantity: item.quantity,
      lineTotalPaise: item.lineTotalPaise,
    })),
    totalPaise: doc.totalPaise,
    name: doc.name,
    phone: doc.phone,
    address: doc.address,
    paymentMethod: doc.paymentMethod,
    status: doc.status,
    createdAt: doc.createdAt,
  };
}

export async function createOrder(order: NewOrder): Promise<Order> {
  const doc = await OrderModel.create(order);
  return toOrder(doc.toObject());
}

// Scoped to the owner in the query itself: someone else's order id finds nothing.
export async function findOrderForUser(id: string, userId: string): Promise<Order | null> {
  if (!isValidObjectId(id)) return null;
  const doc = await OrderModel.findOne({ _id: id, userId }).lean();
  return doc ? toOrder(doc) : null;
}
