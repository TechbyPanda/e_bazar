// A fixed time zone: the server that renders the page may run in another one.
const dateTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});
const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

/** "2026-12-28T20:00:00.000Z" → "29 Dec 2026, 1:30 am" (Indian time). */
export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}

const time = new Intl.DateTimeFormat("en-IN", { timeStyle: "short", timeZone: "Asia/Kolkata" });

/** "2026-12-28T20:00:00.000Z" → "1:30 am" (Indian time). */
export function formatTime(iso: string): string {
  return time.format(new Date(iso));
}

/** "2026-12-28T20:00:00.000Z" → "29 Dec 2026" (Indian time). */
export function formatDate(iso: string): string {
  return date.format(new Date(iso));
}

// UTC, because "2026-12-28" is read as midnight UTC: any zone behind it would show the day before.
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

/** "2026-12-28" → "28 Dec". */
export function formatDay(isoDay: string): string {
  return day.format(new Date(isoDay));
}
