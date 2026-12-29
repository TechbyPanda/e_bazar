import { describe, expect, it } from "vitest";
import type { CouponFormValues } from "@/features/discounts/discounts.types";
import { parseCouponForm } from "./parseCouponForm";

const EMPTY: CouponFormValues = {
  code: "",
  kind: "MAIN",
  type: "percent",
  value: "",
  maxDiscount: "",
  minOrder: "",
  startsOn: "",
  endsOn: "",
  maxUses: "",
};

describe("parseCouponForm", () => {
  it("turns what was typed into the API's input", () => {
    const { input } = parseCouponForm({
      ...EMPTY,
      code: " diwali20 ",
      value: "20",
      maxDiscount: "500",
      minOrder: "₹1,000",
      startsOn: "2026-12-30",
      endsOn: "2026-12-31",
      maxUses: "100",
    });

    expect(input).toEqual({
      code: "DIWALI20",
      kind: "MAIN",
      percent: 20,
      amountPaise: null,
      maxDiscountPaise: 500_00,
      minOrderPaise: 1_000_00,
      // From midnight in India until the end of the last day there.
      startsAt: "2026-12-29T18:30:00.000Z",
      endsAt: "2026-12-31T18:30:00.000Z",
      maxUses: 100,
    });
  });

  it("leaves out the maximum for an amount in rupees", () => {
    const { input } = parseCouponForm({
      ...EMPTY,
      code: "LESS100",
      kind: "EXTRA",
      type: "amount",
      value: "100",
      maxDiscount: "typed before switching",
    });

    expect(input).toMatchObject({ percent: null, amountPaise: 100_00, maxDiscountPaise: null });
  });

  it("gives every wrong field its own message", () => {
    const { fieldErrors } = parseCouponForm({
      ...EMPTY,
      code: "A B",
      value: "51",
      maxDiscount: "x",
      minOrder: "-1",
      startsOn: "2026-12-31",
      endsOn: "2026-12-30",
      maxUses: "0",
    });

    expect(Object.keys(fieldErrors ?? {}).sort()).toEqual([
      "code",
      "endsOn",
      "maxDiscount",
      "maxUses",
      "minOrder",
      "value",
    ]);
  });
});
