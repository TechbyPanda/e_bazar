const MS_PER_DAY = 24 * 60 * 60 * 1000;
// India is always 5:30 ahead of UTC: it has no summer time.
const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** The last `count` days in India, oldest first, as "2026-12-28". The last one is the day `now` falls on. */
export function listIndianDays(count: number, now: Date): string[] {
  const today = now.getTime() + INDIA_OFFSET_MS;
  return Array.from({ length: count }, (_, index) =>
    new Date(today - (count - 1 - index) * MS_PER_DAY).toISOString().slice(0, 10),
  );
}

/** The moment a day starts in India. */
export function startOfIndianDay(day: string): Date {
  return new Date(Date.parse(`${day}T00:00:00Z`) - INDIA_OFFSET_MS);
}
