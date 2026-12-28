import type { Customer, SavedCustomer } from "@/features/checkout/checkout.types";
import { postGraphql } from "@/lib/graphql";

const ME_QUERY = "query Me { me { name phone address } }";
const PLACE_ORDER_MUTATION =
  "mutation PlaceOrder($input: PlaceOrderInput!) { placeOrder(input: $input) { id } }";

export async function getCustomer(): Promise<SavedCustomer> {
  const data = await postGraphql<{ me: SavedCustomer }>("me", ME_QUERY);
  return data.me;
}

// Returns the new order's id.
export async function placeOrder(details: Customer): Promise<string> {
  const data = await postGraphql<{ placeOrder: { id: string } }>(
    "place order",
    PLACE_ORDER_MUTATION,
    {
      input: details,
    },
  );
  return data.placeOrder.id;
}
