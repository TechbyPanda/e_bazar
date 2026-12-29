// Same periods as the API (analytics.constants.ts there).
export const REPORT_DAYS = [7, 30, 90] as const;
export type ReportDays = (typeof REPORT_DAYS)[number];
export const DEFAULT_REPORT_DAYS: ReportDays = 30;

const count = new Intl.NumberFormat("en-IN");

export const ANALYTICS_LABELS = {
  title: "Sales",
  period: "Period",
  lastDays: (days: number) => `Last ${days} days`,
  loading: "Loading…",
  sales: "Sales",
  orders: "Orders",
  average: "Average order",
  perDay: "Sales per day",
  chartHint: "Point at or tap a day to see it here. The left and right arrow keys work too.",
  asTable: "Show as a table",
  day: "Day",
  bySource: "Where it was sold",
  byPaymentMethod: "How it was paid",
  bestSellers: "Best-selling products",
  bestSellersHint: "Sales of a product are before coupons, which belong to the whole order.",
  product: "Product",
  units: "Units sold",
  empty: "No sales in this period.",
  orderCount: (orders: number) => (orders === 1 ? "1 order" : `${count.format(orders)} orders`),
  count: (value: number) => count.format(value),
} as const;
