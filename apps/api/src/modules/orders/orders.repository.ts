import { isValidObjectId, mongo, type Types } from "mongoose";
import type { GatewayMethod } from "#modules/payments/payments.constants";
import type {
  OrderChannel,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "./orders.constants.ts";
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
  /** Both only for an order that is paid at a gateway. */
  paymentStatus?: "waiting";
  payBy?: Date;
  /** Set when the buyer should get the invoice by email. */
  invoiceEmail?: "pending";
};

// What the API returns for an order (userId stays on the server).
export type Order = Omit<
  NewOrder,
  "userId" | "walkInId" | "invoiceEmail" | "paymentStatus" | "payBy"
> & {
  id: string;
  paymentStatus: PaymentStatus;
  /** Only while it waits for payment. */
  payBy: Date | null;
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
  | "paymentStatus"
  | "payBy"
> & {
  _id: Types.ObjectId;
  subtotalPaise?: number | null | undefined;
  discounts?: OrderDiscount[];
  giftCards?: (Omit<OrderGiftCard, "id"> & { giftCardId: Types.ObjectId })[];
  address?: string | null | undefined;
  channel?: OrderChannel;
  paymentStatus?: "waiting" | "paid" | "expired" | null | undefined;
  payBy?: Date | null | undefined;
  storeId?: Types.ObjectId | null | undefined;
  items: (Omit<OrderItem, "productId"> & { productId: Types.ObjectId })[];
};

function getPaymentStatus(doc: OrderDocument, payablePaise: number): PaymentStatus {
  if (doc.paymentStatus) return doc.paymentStatus;
  const isPaid =
    payablePaise === 0 || doc.paymentMethod === "COUNTER" || doc.status === "delivered";
  return isPaid ? "paid" : "unpaid";
}

function toOrder(doc: OrderDocument): Order {
  const giftCards = (doc.giftCards ?? []).map(({ giftCardId, last4, amountPaise }) => ({
    id: giftCardId.toString(),
    last4,
    amountPaise,
  }));
  const payablePaise = doc.totalPaise - giftCards.reduce((sum, card) => sum + card.amountPaise, 0);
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
    payablePaise,
    name: doc.name,
    phone: doc.phone,
    address: doc.address ?? null,
    // lean() skips the model's defaults, so an order from before stores existed has no channel here.
    channel: doc.channel ?? "ONLINE",
    storeId: doc.storeId?.toString() ?? null,
    paymentMethod: doc.paymentMethod,
    paymentStatus: getPaymentStatus(doc, payablePaise),
    payBy: doc.payBy ?? null,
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

// Orders that count as sold: not the ones that still wait for a payment, or never got it. $nin also finds orders without
// the field, which are paid in cash.
const IS_SOLD = { paymentStatus: { $nin: ["waiting" as const, "expired" as const] } };

// Shared by the list and the count, so the pager's total always describes the listed orders.
function buildOrderFilter({ status, channel, storeId }: OrderFilter) {
  return {
    // By status, the admin looks for work to do, and there is none while an order isn't paid.
    ...(status && { status, ...IS_SOLD }),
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

// The next functions only change an order that still waits for payment, so of two at the same moment one finds nothing.
const WAITING = { paymentStatus: "waiting" as const };

// The invoice email is for online orders: a walk-in gives no address.
const wantEmail = (channel: OrderChannel) =>
  channel === "ONLINE" ? { invoiceEmail: "pending" as const } : {};

// false: it isn't waiting any more.
export async function markOrderPaid(id: string, paymentMethod: GatewayMethod): Promise<boolean> {
  const order = await OrderModel.findOne({ _id: id, ...WAITING })
    .select("channel")
    .lean();
  if (!order) return false;
  const result = await OrderModel.updateOne(
    { _id: id, ...WAITING },
    {
      $set: { paymentStatus: "paid", paymentMethod, ...wantEmail(order.channel) },
      $unset: { payBy: "" },
    },
  );
  return result.modifiedCount === 1;
}

export async function switchOrderToCash({
  id,
  channel,
}: Pick<Order, "id" | "channel">): Promise<boolean> {
  const paymentMethod = channel === "STORE" ? "COUNTER" : "COD";
  const result = await OrderModel.updateOne(
    { _id: id, ...WAITING },
    { $set: { paymentMethod, ...wantEmail(channel) }, $unset: { paymentStatus: "", payBy: "" } },
  );
  return result.modifiedCount === 1;
}

export async function listOrderIdsToExpire(now: Date): Promise<string[]> {
  const docs = await OrderModel.find({ ...WAITING, payBy: { $lte: now } })
    .select("_id")
    .sort({ payBy: 1 })
    .lean();
  return docs.map((doc) => doc._id.toString());
}

export async function markOrderExpired(id: string, now: Date): Promise<Order | null> {
  const doc = await OrderModel.findOneAndUpdate(
    { _id: id, ...WAITING, payBy: { $lte: now } },
    { $set: { paymentStatus: "expired" }, $unset: { payBy: "" } },
    { returnDocument: "after" },
  ).lean();
  return doc ? toOrder(doc) : null;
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
    { _id: id, status: from, ...IS_SOLD },
    { $set: { status: to } },
    { returnDocument: "after" },
  ).lean();
  return doc ? toOrder(doc) : null;
}

export function countSoldOrders(): Promise<number> {
  return OrderModel.countDocuments(IS_SOLD);
}

export async function sumSalesPaise(): Promise<number> {
  const [result] = await OrderModel.aggregate<{ salesPaise: number }>([
    { $match: IS_SOLD },
    { $group: { _id: null, salesPaise: { $sum: "$totalPaise" } } },
  ]);
  return result?.salesPaise ?? 0;
}

// Orders per user, in one query for all of them. Users without orders are missing from the result.
export async function countOrdersByUser(userIds: string[]): Promise<Map<string, number>> {
  // aggregate() doesn't turn text into ObjectIds the way find() does.
  const ids = userIds.map((id) => new mongo.ObjectId(id));
  const counts = await OrderModel.aggregate<{ _id: Types.ObjectId; count: number }>([
    { $match: { userId: { $in: ids }, ...IS_SOLD } },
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
  paymentMethod: PaymentMethod;
  totalPaise: number;
  orderCount: number;
};

// Sales since `from`, per day, place and way to pay. Days without orders are missing.
export async function sumSalesByDayAndStore(from: Date): Promise<DaySales[]> {
  const rows = await OrderModel.aggregate<{
    _id: { day: string; storeId?: Types.ObjectId | null; paymentMethod: PaymentMethod };
    totalPaise: number;
    orderCount: number;
  }>([
    { $match: { createdAt: { $gte: from }, ...IS_SOLD } },
    {
      $group: {
        _id: { day: INDIAN_DAY, storeId: "$storeId", paymentMethod: "$paymentMethod" },
        totalPaise: { $sum: "$totalPaise" },
        orderCount: { $sum: 1 },
      },
    },
  ]);
  return rows.map(({ _id, totalPaise, orderCount }) => ({
    day: _id.day,
    storeId: _id.storeId?.toString() ?? null,
    paymentMethod: _id.paymentMethod,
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
    { $match: { createdAt: { $gte: from }, ...IS_SOLD } },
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
