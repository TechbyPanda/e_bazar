const PAISE_PER_RUPEE = 100;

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
