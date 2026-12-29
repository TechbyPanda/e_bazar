import { mongo, type Types } from "mongoose";
import type { PaymentMethod } from "./orders.constants.ts";
import { OrderModel } from "./orders.model.ts";
import { IS_SOLD } from "./orders.repository.ts";

// Counts and sums over many orders, for the admin's summary and the sales report.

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

export type SalesRow = {
  day: string;
  /** null: sold online. */
  storeId: string | null;
  paymentMethod: PaymentMethod;
  totalPaise: number;
  orderCount: number;
};

// Sales since `from`: one row for every day, place and way to pay that had any.
export async function listSalesRows(from: Date): Promise<SalesRow[]> {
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
