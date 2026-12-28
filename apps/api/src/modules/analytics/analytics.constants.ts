// The periods a report can cover, today included.
export const REPORT_DAYS = [7, 30, 90] as const;
export type ReportDays = (typeof REPORT_DAYS)[number];

export const BEST_SELLER_COUNT = 5;
export const ONLINE_NAME = "Online";
export const REPORTS_REQUIRED_MESSAGE = "Only admin and analytics accounts can see sales";
