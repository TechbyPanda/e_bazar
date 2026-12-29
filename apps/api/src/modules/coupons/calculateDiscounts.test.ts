import { describe, expect, it } from "vitest";
import { calculateDiscounts } from "./calculateDiscounts.ts";

type Coupon = Parameters<typeof calculateDiscounts>[1][number];

function coupon(code: string, details: Partial<Coupon>): Coupon {
  return {
    code,
    kind: "EXTRA",
    percent: null,
    amountPaise: null,
    maxDiscountPaise: null,
    ...details,
  };
}

const MAIN20 = coupon("MAIN20", { kind: "MAIN", percent: 20 });
const EXTRA10 = coupon("EXTRA10", { percent: 10 });
const LESS50 = coupon("LESS50", { amountPaise: 50_00 });

describe("calculateDiscounts", () => {
  it("applies the main coupon, then percentages, then rupees, each on what is left", () => {
    // ₹1,000: 20% = ₹200, then 10% of ₹800 = ₹80, then ₹50.
    expect(calculateDiscounts(1_000_00, [LESS50, EXTRA10, MAIN20])).toEqual([
      { code: "MAIN20", amountPaise: 200_00 },
      { code: "EXTRA10", amountPaise: 80_00 },
      { code: "LESS50", amountPaise: 50_00 },
    ]);
  });

  it("gives the same result whatever was typed first", () => {
    const five = coupon("FIVE", { percent: 5 });

    expect(calculateDiscounts(999_99, [five, MAIN20, EXTRA10])).toEqual(
      calculateDiscounts(999_99, [EXTRA10, five, MAIN20]),
    );
  });

  it("never takes more than half off, all together", () => {
    const less400 = coupon("LESS400", { kind: "MAIN", amountPaise: 400_00 });
    const less200 = coupon("LESS200", { amountPaise: 200_00 });

    expect(calculateDiscounts(1_000_00, [less400, less200, LESS50])).toEqual([
      { code: "LESS400", amountPaise: 400_00 },
      { code: "LESS200", amountPaise: 100_00 },
      { code: "LESS50", amountPaise: 0 },
    ]);
  });

  it("keeps a percentage under its own maximum", () => {
    const capped = coupon("CAPPED", { kind: "MAIN", percent: 20, maxDiscountPaise: 150_00 });

    expect(calculateDiscounts(1_000_00, [capped])).toEqual([
      { code: "CAPPED", amountPaise: 150_00 },
    ]);
  });

  it("rounds down to whole paise", () => {
    expect(calculateDiscounts(99, [EXTRA10])).toEqual([{ code: "EXTRA10", amountPaise: 9 }]);
  });
});
