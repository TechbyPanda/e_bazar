/** Paid by hand: on delivery or at the counter. Everything else goes through a gateway. */
export function isCash(method: string): method is "COD" | "COUNTER" {
  return method === "COD" || method === "COUNTER";
}
