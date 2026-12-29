import { notFound } from "next/navigation";
import type { ReportDays } from "@/features/analytics/analytics.constants";
import type { SalesReport } from "@/features/analytics/analytics.types";
import { requireSignIn } from "@/features/auth/auth.service";
import { canSeeReports } from "@/features/auth/utils/roles";
import { postGraphql } from "@/lib/graphql";

const REPORT_QUERY =
  "query SalesReport($days: Int!) { salesReport(days: $days) { totalPaise orderCount averagePaise byDay { day totalPaise orderCount } bySource { storeId name totalPaise orderCount } byPaymentMethod { paymentMethod totalPaise orderCount } bestSellers { productId name quantity totalPaise } } }";

// Everyone else gets "not found", like the admin pages. The API checks the role again.
export async function requireReportsPage(path: string): Promise<void> {
  const user = await requireSignIn(path);
  if (!canSeeReports(user.role)) notFound();
}

export async function getSalesReport(days: ReportDays): Promise<SalesReport> {
  const data = await postGraphql<{ salesReport: SalesReport }>("sales report", REPORT_QUERY, {
    days,
  });
  return data.salesReport;
}
