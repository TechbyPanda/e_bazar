import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import adminStyles from "@/features/admin/styles/admin.module.css";
import {
  ANALYTICS_LABELS,
  REPORT_DAYS,
  type ReportDays,
} from "@/features/analytics/analytics.constants";
import styles from "./PeriodFilter.module.css";

export function PeriodFilter({ days: current }: { days: ReportDays }) {
  return (
    <nav aria-label={ANALYTICS_LABELS.period}>
      <ul className={styles.list}>
        {REPORT_DAYS.map((days) => (
          <li key={days}>
            <Link
              href={`${ROUTES.analytics}?days=${days}`}
              aria-current={days === current ? "page" : undefined}
              className={days === current ? adminStyles.primary : adminStyles.secondary}
            >
              {ANALYTICS_LABELS.lastDays(days)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
