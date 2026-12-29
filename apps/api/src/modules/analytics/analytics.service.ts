import { ForbiddenError } from "#errors/AppError";
import { PAYMENT_METHODS, type PaymentMethod } from "#modules/orders/orders.constants";
import type { DaySales, ProductSales } from "#modules/orders/orders.repository";
import * as ordersRepository from "#modules/orders/orders.repository";
import type { Store } from "#modules/stores/stores.repository";
import * as storesRepository from "#modules/stores/stores.repository";
import type { User } from "#modules/users/users.repository";
import { requireUser } from "#modules/users/users.service";
import {
  BEST_SELLER_COUNT,
  ONLINE_NAME,
  REPORTS_REQUIRED_MESSAGE,
  type ReportDays,
} from "./analytics.constants.ts";
import { listIndianDays, startOfIndianDay } from "./indianDays.ts";

type Sales = { totalPaise: number; orderCount: number };

export type SalesReport = Sales & {
  averagePaise: number;
  byDay: (Sales & { day: string })[];
  /** storeId null: sold online. */
  bySource: (Sales & { storeId: string | null; name: string })[];
  /** The most sold first. */
  byPaymentMethod: (Sales & { paymentMethod: PaymentMethod })[];
  bestSellers: ProductSales[];
};

export function requireReportAccess(user: User | null): void {
  const { role } = requireUser(user);
  if (role !== "ADMIN" && role !== "ANALYTICS") throw new ForbiddenError(REPORTS_REQUIRED_MESSAGE);
}

function addUp(rows: Sales[]): Sales {
  return {
    totalPaise: rows.reduce((sum, row) => sum + row.totalPaise, 0),
    orderCount: rows.reduce((sum, row) => sum + row.orderCount, 0),
  };
}

// Pure. The total, the days and the places are all added up from the same rows, so they always agree.
export function buildReport(
  rows: DaySales[],
  days: string[],
  stores: Store[],
): Omit<SalesReport, "bestSellers"> {
  const total = addUp(rows);
  const sources = [
    { storeId: null, name: ONLINE_NAME, isActive: true },
    ...stores.map(({ id, name, isActive }) => ({ storeId: id, name, isActive })),
  ];
  return {
    ...total,
    averagePaise: total.orderCount === 0 ? 0 : Math.round(total.totalPaise / total.orderCount),
    // Every day, also the ones without sales: a gap would look like a shorter period.
    byDay: days.map((day) => ({ day, ...addUp(rows.filter((row) => row.day === day)) })),
    bySource: sources
      .map(({ isActive, ...source }) => ({
        ...source,
        isActive,
        ...addUp(rows.filter((row) => row.storeId === source.storeId)),
      }))
      // A store that is turned off matters only when it sold something in this period.
      .filter((source) => source.isActive || source.orderCount > 0)
      .sort((a, b) => b.totalPaise - a.totalPaise),
    byPaymentMethod: PAYMENT_METHODS.map((paymentMethod) => ({
      paymentMethod,
      ...addUp(rows.filter((row) => row.paymentMethod === paymentMethod)),
    }))
      .filter(({ orderCount }) => orderCount > 0)
      .sort((a, b) => b.totalPaise - a.totalPaise),
  };
}

export async function getSalesReport(dayCount: ReportDays, now = new Date()): Promise<SalesReport> {
  const days = listIndianDays(dayCount, now);
  const from = startOfIndianDay(days[0]!);
  const [rows, bestSellers, stores] = await Promise.all([
    ordersRepository.sumSalesByDayAndStore(from),
    ordersRepository.listBestSellers(from, BEST_SELLER_COUNT),
    storesRepository.listStores(),
  ]);
  return { ...buildReport(rows, days, stores), bestSellers };
}
