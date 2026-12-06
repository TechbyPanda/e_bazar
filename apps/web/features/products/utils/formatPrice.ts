const PAISE_PER_RUPEE = 100;

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

/** 129900 → "₹1,299.00" (Indian digit grouping). */
export function formatPrice(pricePaise: number): string {
  return rupees.format(pricePaise / PAISE_PER_RUPEE);
}
