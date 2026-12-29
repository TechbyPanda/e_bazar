const RUPEES = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

/** For messages people read: 149900 → "₹1,499.00". */
export function formatPaise(paise: number): string {
  return RUPEES.format(paise / 100);
}
