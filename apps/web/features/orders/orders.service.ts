import type { Order } from "@/features/orders/orders.types";
import { postGraphql } from "@/lib/graphql";

const ORDER_QUERY =
  "query Order($id: ID!) { order(id: $id) { id status totalPaise name phone address items { productId name pricePaise quantity lineTotalPaise } } }";

// null: no such order, or it isn't the signed-in user's.
export async function getOrder(id: string): Promise<Order | null> {
  const data = await postGraphql<{ order: Order | null }>("order", ORDER_QUERY, { id });
  return data.order;
}
