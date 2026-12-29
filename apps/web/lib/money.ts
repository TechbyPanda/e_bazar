const PAISE_PER_RUPEE = 100;
// Same limit as the API.
const MAX_PRICE_RUPEES = 1_00_000;
const RUPEES = /^(\d{1,6})(?:\.(\d{1,2}))?$/;

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

/** 129900 → "₹1,299.00" (Indian digit grouping). */
export function formatPrice(pricePaise: number): string {
  return rupees.format(pricePaise / PAISE_PER_RUPEE);
}

const wholeRupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** 129900 → "₹1,299". For chart axes, where paise are only noise. */
export function formatRupees(pricePaise: number): string {
  return wholeRupees.format(pricePaise / PAISE_PER_RUPEE);
}

/** "1,299.5" → 129950. null when it isn't a price. No decimal maths: 19.99 * 100 is 1998.9999999999998. */
export function parsePrice(text: string): number | null {
  const match = RUPEES.exec(text.replace(/[₹,\s]/g, ""));
  if (!match) return null;
  const [, rupees = "0", paise = ""] = match;
  const pricePaise = Number(rupees) * PAISE_PER_RUPEE + Number(paise.padEnd(2, "0"));
  return pricePaise >= 1 && pricePaise <= MAX_PRICE_RUPEES * PAISE_PER_RUPEE ? pricePaise : null;
}

/** 129950 → "1299.50", to fill the price box. */
export function toPriceText(pricePaise: number): string {
  return (pricePaise / PAISE_PER_RUPEE).toFixed(2);
}
