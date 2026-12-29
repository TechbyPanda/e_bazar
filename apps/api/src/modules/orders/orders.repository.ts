import { isValidObjectId, mongo, type Types } from "mongoose";
import type { OrderChannel, OrderStatus } from "./orders.constants.ts";
import { OrderModel, type OrderFields } from "./orders.model.ts";

export type OrderItem = {
  productId: string;
  name: string;
  pricePaise: number;
  quantity: number;
  lineTotalPaise: number;
};

export type OrderDiscount = { code: string; amountPaise: number };

export type OrderGiftCard = { id: string; last4: string; amountPaise: number };

export type NewOrder = {
  userId: string;
  items: OrderItem[];
  /** Before discounts. */
  subtotalPaise: number;
  discounts: OrderDiscount[];
  /** After discounts. */
  totalPaise: number;
  giftCards: OrderGiftCard[];
  name: string;
  phone: string;
  /** null for a store order: nothing is delivered. */
  address: string | null;
  channel: OrderChannel;
  storeId: string | null;
  walkInId?: string;
  paymentMethod: OrderFields["paymentMethod"];
  status: OrderFields["status"];
  /** Set when the buyer should get the invoice by email. */
  invoiceEmail?: "pending";
};

// What the API returns for an order (userId stays on the server).
export type Order = Omit<NewOrder, "userId" | "walkInId" | "invoiceEmail"> & {
  id: string;
  /** What was left to pay after the gift cards. */
  payablePaise: number;
  createdAt: Date;
};

type OrderDocument = Omit<
  OrderFields,
  | "items"
  | "userId"
  | "subtotalPaise"
  | "discounts"
  | "giftCards"
  | "address"
  | "channel"
  | "storeId"
  | "walkInId"
> & {
  _id: Types.ObjectId;
  subtotalPaise?: number | null | undefined;
  discounts?: OrderDiscount[];
  giftCards?: (Omit<OrderGiftCard, "id"> & { giftCardId: Types.ObjectId })[];
  address?: string | null | undefined;
  channel?: OrderChannel;
  storeId?: Types.ObjectId | null | undefined;
  items: (Omit<OrderItem, "productId"> & { productId: Types.ObjectId })[];
};

function toOrder(doc: OrderDocument): Order {
  const giftCards = (doc.giftCards ?? []).map(({ giftCardId, last4, amountPaise }) => ({
    id: giftCardId.toString(),
    last4,
    amountPaise,
  }));
  return {
    id: doc._id.toString(),
    items: doc.items.map((item) => ({
      productId: item.productId.toString(),
      name: item.name,
      pricePaise: item.pricePaise,
      quantity: item.quantity,
      lineTotalPaise: item.lineTotalPaise,
    })),
    // Like channel below: older orders don't have these.
    subtotalPaise: doc.subtotalPaise ?? doc.totalPaise,
    discounts: (doc.discounts ?? []).map(({ code, amountPaise }) => ({ code, amountPaise })),
    totalPaise: doc.totalPaise,
    giftCards,
    payablePaise: doc.totalPaise - giftCards.reduce((sum, card) => sum + card.amountPaise, 0),
    name: doc.name,
    phone: doc.phone,
    address: doc.address ?? null,
    // lean() skips the model's defaults, so an order from before stores existed has no channel here.
    channel: doc.channel ?? "ONLINE",
    storeId: doc.storeId?.toString() ?? null,
    paymentMethod: doc.paymentMethod,
    status: doc.status,
    createdAt: doc.createdAt,
  };
}

export async function createOrder(order: NewOrder): Promise<Order> {
  const doc = await OrderModel.create({
    ...order,
    giftCards: order.giftCards.map(({ id, ...card }) => ({ giftCardId: id, ...card })),
  });
  return toOrder(doc.toObject());
}

// Anyone's order: only for the admin and the invoice worker.
export async function findOrder(id: string): Promise<Order | null> {
  if (!isValidObjectId(id)) return null;
  const doc = await OrderModel.findById(id).lean();
  return doc ? toOrder(doc) : null;
}

// null when the email was already sent, or none is wanted.
export async function findOrderWithPendingInvoice(
  id: string,
): Promise<{ order: Order; userId: string } | null> {
  const doc = await OrderModel.findOne({ _id: id, invoiceEmail: "pending" }).lean();
  return doc ? { order: toOrder(doc), userId: doc.userId.toString() } : null;
}

export async function markInvoiceSent(id: string): Promise<void> {
  await OrderModel.updateOne({ _id: id }, { $set: { invoiceEmail: "sent" } });
}

// Oldest first.
export async function listOrderIdsWithPendingInvoice(since: Date): Promise<string[]> {
  const docs = await OrderModel.find({ invoiceEmail: "pending", createdAt: { $gte: since } })
    .select("_id")
    .sort({ createdAt: 1 })
    .lean();
  return docs.map((doc) => doc._id.toString());
}

// Scoped to the owner in the query itself: someone else's order id finds nothing.
export async function findOrderForUser(id: string, userId: string): Promise<Order | null> {
  if (!isValidObjectId(id)) return null;
  const doc = await OrderModel.findOne({ _id: id, userId }).lean();
  return doc ? toOrder(doc) : null;
}

// One buyer's orders, newest first. userId is required, so forgetting it can't list everyone's.
export async function listOrdersOfUser(
  userId: string,
  { skip, limit }: { skip: number; limit: number },
): Promise<Order[]> {
  const docs = await OrderModel.find({ userId })
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .lean();
  return docs.map(toOrder);
}

export function countOrdersOfUser(userId: string): Promise<number> {
  return OrderModel.countDocuments({ userId });
}

export type OrderFilter = {
  status?: OrderStatus | undefined;
  channel?: OrderChannel | undefined;
  storeId?: string | undefined;
};

// Shared by the list and the count, so the pager's total always describes the listed orders.
function buildOrderFilter({ status, channel, storeId }: OrderFilter) {
  return {
    ...(status && { status }),
    ...(storeId && { storeId }),
    ...(channel === "STORE" && { channel }),
    // Not `channel: "ONLINE"`: orders from before stores existed have no channel.
    ...(channel === "ONLINE" && { channel: { $ne: "STORE" as const } }),
  };
}

// Everyone's orders, newest first: for the admin only.
export async function listOrders({
  skip,
  limit,
  ...filter
}: OrderFilter & { skip: number; limit: number }): Promise<Order[]> {
  const docs = await OrderModel.find(buildOrderFilter(filter))
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .lean();
  return docs.map(toOrder);
}

// The same orders one by one, for the export: the database hands them over in batches.
export async function* streamOrders(filter: OrderFilter): AsyncGenerator<Order> {
  const cursor = OrderModel.find(buildOrderFilter(filter))
    .sort({ createdAt: -1, _id: -1 })
    .lean()
    .cursor();
  for await (const doc of cursor) yield toOrder(doc);
}

export function countOrders(filter: OrderFilter = {}): Promise<number> {
  return OrderModel.countDocuments(buildOrderFilter(filter));
}

export async function findOrderStatus(id: string): Promise<OrderStatus | null> {
  const doc = await OrderModel.findById(id).select("status").lean();
  return doc?.status ?? null;
}

// Atomic: changes the status only if it still is `from`. null = it isn't, or there is no such order.
export async function changeOrderStatus(
  id: string,
  from: OrderStatus,
  to: OrderStatus,
): Promise<Order | null> {
  const doc = await OrderModel.findOneAndUpdate(
    { _id: id, status: from },
    { $set: { status: to } },
    { returnDocument: "after" },
  ).lean();
  return doc ? toOrder(doc) : null;
}

// Every order ever placed; nothing can be cancelled yet.
export async function sumSalesPaise(): Promise<number> {
  const [result] = await OrderModel.aggregate<{ salesPaise: number }>([
    { $group: { _id: null, salesPaise: { $sum: "$totalPaise" } } },
  ]);
  return result?.salesPaise ?? 0;
}

// Orders per user, in one query for all of them. Users without orders are missing from the result.
export async function countOrdersByUser(userIds: string[]): Promise<Map<string, number>> {
  // aggregate() doesn't turn text into ObjectIds the way find() does.
  const ids = userIds.map((id) => new mongo.ObjectId(id));
  const counts = await OrderModel.aggregate<{ _id: Types.ObjectId; count: number }>([
    { $match: { userId: { $in: ids } } },
    { $group: { _id: "$userId", count: { $sum: 1 } } },
  ]);
  return new Map(counts.map(({ _id, count }) => [_id.toString(), count]));
}

// "2026-12-28": the day in India, whatever the server's time zone.
const INDIAN_DAY = {
  $dateToString: { date: "$createdAt", format: "%Y-%m-%d", timezone: "Asia/Kolkata" },
};

export type DaySales = {
  day: string;
  /** null: sold online. */
  storeId: string | null;
  totalPaise: number;
  orderCount: number;
};

// Sales since `from`, per day and per place. Days without orders are missing.
export async function sumSalesByDayAndStore(from: Date): Promise<DaySales[]> {
  const rows = await OrderModel.aggregate<{
    _id: { day: string; storeId?: Types.ObjectId | null };
    totalPaise: number;
    orderCount: number;
  }>([
    { $match: { createdAt: { $gte: from } } },
    {
      $group: {
        _id: { day: INDIAN_DAY, storeId: "$storeId" },
        totalPaise: { $sum: "$totalPaise" },
        orderCount: { $sum: 1 },
      },
    },
  ]);
  return rows.map(({ _id, totalPaise, orderCount }) => ({
    day: _id.day,
    storeId: _id.storeId?.toString() ?? null,
    totalPaise,
    orderCount,
  }));
}

export type ProductSales = {
  productId: string;
  name: string;
  quantity: number;
  totalPaise: number;
};

// The products that sold the most units since `from`.
export async function listBestSellers(from: Date, limit: number): Promise<ProductSales[]> {
  const rows = await OrderModel.aggregate<
    Omit<ProductSales, "productId"> & { _id: Types.ObjectId }
  >([
    { $match: { createdAt: { $gte: from } } },
    // So $last is the product's newest name.
    { $sort: { createdAt: 1 } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.productId",
        name: { $last: "$items.name" },
        quantity: { $sum: "$items.quantity" },
        totalPaise: { $sum: "$items.lineTotalPaise" },
      },
    },
    { $sort: { quantity: -1, totalPaise: -1, _id: 1 } },
    { $limit: limit },
  ]);
  return rows.map(({ _id, ...sales }) => ({ productId: _id.toString(), ...sales }));
}
