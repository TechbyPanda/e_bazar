import type { Customer, SavedCustomer } from "@/features/checkout/checkout.types";
import { postGraphql } from "@/lib/graphql";

const ME_QUERY = "query Me { me { name phone address } }";
const PLACE_ORDER_MUTATION =
  "mutation PlaceOrder($input: PlaceOrderInput!, $expectedPaise: Int, $paymentMethod: PaymentMethod) { placeOrder(input: $input, expectedPaise: $expectedPaise, paymentMethod: $paymentMethod) { id } }";

export async function getCustomer(): Promise<SavedCustomer> {
  const data = await postGraphql<{ me: SavedCustomer }>("me", ME_QUERY);
  return data.me;
}

// Returns the new order's id. expectedPaise: the total the shopper saw.
export async function placeOrder(
  details: Customer,
  payment: { expectedPaise: number; paymentMethod: string },
): Promise<string> {
  const data = await postGraphql<{ placeOrder: { id: string } }>(
    "place order",
    PLACE_ORDER_MUTATION,
    {
      input: details,
      ...payment,
    },
  );
  return data.placeOrder.id;
}
