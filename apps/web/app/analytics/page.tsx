import type { Metadata } from "next";
import { Suspense } from "react";
import { ROUTES } from "@/constants/routes";
import styles from "@/features/admin/styles/admin.module.css";
import { ANALYTICS_LABELS } from "@/features/analytics/analytics.constants";
import { requireReportsPage } from "@/features/analytics/analytics.service";
import { PeriodFilter } from "@/features/analytics/components/PeriodFilter/PeriodFilter";
import { SalesReport } from "@/features/analytics/components/SalesReport/SalesReport";
import { parseDaysParam } from "@/features/analytics/utils/parseDaysParam";

export const metadata: Metadata = { title: ANALYTICS_LABELS.title };

export default async function AnalyticsPage({ searchParams }: PageProps<"/analytics">) {
  await requireReportsPage(ROUTES.analytics);
  const days = parseDaysParam((await searchParams).days);

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{ANALYTICS_LABELS.title}</h1>
      <PeriodFilter days={days} />
      <Suspense key={days} fallback={<p>{ANALYTICS_LABELS.loading}</p>}>
        <SalesReport days={days} />
      </Suspense>
    </main>
  );
}
