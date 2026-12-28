import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime } from "@/lib/formatDate";

describe("formatDate", () => {
  it("uses the day in India, not in UTC", () => {
    expect(formatDate("2026-12-28T20:00:00.000Z")).toBe("29 Dec 2026");
    expect(formatDateTime("2026-12-28T20:00:00.000Z")).toMatch(/^29 Dec 2026, 1:30\s?am$/);
  });
});
