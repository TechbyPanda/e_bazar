import type { PaymentMethod } from "@/features/payments/payments.types";

type Sales = { totalPaise: number; orderCount: number };

/** day: the day in India, such as "2026-12-28". */
export type DaySales = Sales & { day: string };

export type SalesReport = Sales & {
  averagePaise: number;
  byDay: DaySales[];
  /** storeId null: sold online. */
  bySource: (Sales & { storeId: string | null; name: string })[];
  /** The most sold first. */
  byPaymentMethod: (Sales & { paymentMethod: PaymentMethod })[];
  bestSellers: { productId: string; name: string; quantity: number; totalPaise: number }[];
};
