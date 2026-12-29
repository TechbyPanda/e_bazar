import { expect, it } from "vitest";
import { describePeriod, describeStatus } from "./describeCoupon";
import { getDayEnd, getDayStart } from "@/lib/indianDay";

it("shows the last day itself, not the day after it", () => {
  const startsAt = getDayStart("2026-12-30");
  const endsAt = getDayEnd("2026-12-31");

  expect(describePeriod({ startsAt, endsAt })).toBe("30 Dec 2026 to 31 Dec 2026");
  expect(describePeriod({ startsAt: null, endsAt })).toBe("Until 31 Dec 2026");
  expect(describePeriod({ startsAt: null, endsAt: null })).toBe("Always");
});

it("says why a coupon that is on can't be used", () => {
  const coupon = {
    id: "c1",
    code: "TEST",
    kind: "MAIN" as const,
    percent: 10,
    amountPaise: null,
    maxDiscountPaise: null,
    minOrderPaise: 0,
    startsAt: null,
    endsAt: getDayEnd("2026-12-31"),
    maxUses: 5,
    usedCount: 4,
    isActive: true,
  };
  const lastDay = new Date("2026-12-31T23:59:00+05:30");

  expect(describeStatus(coupon, lastDay)).toBe("On");
  expect(describeStatus(coupon, new Date("2027-01-01T00:00:00+05:30"))).toBe("Ended");
  expect(describeStatus({ ...coupon, usedCount: 5 }, lastDay)).toBe("Used up");
  expect(describeStatus({ ...coupon, isActive: false }, lastDay)).toBe("Turned off");
});
