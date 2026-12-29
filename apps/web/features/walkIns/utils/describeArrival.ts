import { WALK_IN_LABELS as LABELS } from "@/features/walkIns/walkIns.constants";
import { formatDate, formatDateTime, formatTime } from "@/lib/formatDate";

/** "Came in at 10:42 am", or with the date when that wasn't today: probably a walk-in someone forgot to close. */
export function describeArrival(openedAt: string, now: Date): string {
  const isToday = formatDate(openedAt) === formatDate(now.toISOString());
  return isToday
    ? LABELS.cameInAt(formatTime(openedAt))
    : LABELS.cameInOn(formatDateTime(openedAt));
}
