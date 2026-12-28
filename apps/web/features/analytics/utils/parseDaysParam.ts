import {
  DEFAULT_REPORT_DAYS,
  REPORT_DAYS,
  type ReportDays,
} from "@/features/analytics/analytics.constants";

/** The `?days` value from the URL. Anything but one of the periods means the default one. */
export function parseDaysParam(value: string | string[] | undefined): ReportDays {
  return REPORT_DAYS.find((days) => String(days) === value) ?? DEFAULT_REPORT_DAYS;
}
