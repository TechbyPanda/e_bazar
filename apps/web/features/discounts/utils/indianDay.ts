const DAY_MS = 24 * 60 * 60 * 1000;

/** "2026-12-31" (from a date field) → the moment that day starts in India, in ISO 8601. */
export function getDayStart(day: string): string {
  return new Date(`${day}T00:00:00+05:30`).toISOString();
}

/** "2026-12-31" → the moment it is over in India, so a coupon works all through its last day. */
export function getDayEnd(day: string): string {
  return new Date(Date.parse(getDayStart(day)) + DAY_MS).toISOString();
}

/** The other way round, for showing the last day: a moment still inside it. */
export function getLastMoment(endsAt: string): string {
  return new Date(Date.parse(endsAt) - 1).toISOString();
}
