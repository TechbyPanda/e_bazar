import type { DeliveryDetails, SavedDeliveryDetails } from "@/features/checkout/checkout.types";
import { postGraphql } from "@/lib/graphql";

const ME_QUERY = "query Me { me { name phone address } }";
const PLACE_ORDER_MUTATION =
  "mutation PlaceOrder($input: PlaceOrderInput!, $expectedPaise: Int, $paymentMethod: PaymentMethod) { placeOrder(input: $input, expectedPaise: $expectedPaise, paymentMethod: $paymentMethod) { id } }";

export async function getSavedDeliveryDetails(): Promise<SavedDeliveryDetails> {
  const data = await postGraphql<{ me: SavedDeliveryDetails }>("me", ME_QUERY);
  return data.me;
}

// Returns the new order's id. expectedPaise: the total the shopper saw.
export async function placeOrder(
  details: DeliveryDetails,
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
