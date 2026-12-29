import { ORDERS_PAGE_SIZE } from "@/features/orders/orders.constants";
import type { Order, OrderListItem } from "@/features/orders/orders.types";
import type { Page } from "@/types/shared.types";
import { postGraphql } from "@/lib/graphql";

const ORDER_QUERY =
  "query Order($id: ID!) { order(id: $id) { id createdAt channel store { name } status subtotalPaise totalPaise payablePaise giftCards { id last4 amountPaise } discounts { code amountPaise } name phone address paymentMethod paymentStatus payBy items { productId name pricePaise quantity lineTotalPaise imageUrl } } }";

const MY_ORDERS_QUERY =
  "query MyOrders($page: Int!, $limit: Int!) { myOrders(page: $page, limit: $limit) { page total totalPages items { id createdAt status totalPaise name channel paymentStatus items { productId name quantity } } } }";

export async function getMyOrders(page: number): Promise<Page<OrderListItem>> {
  const data = await postGraphql<{ myOrders: Page<OrderListItem> }>("my orders", MY_ORDERS_QUERY, {
    page,
    limit: ORDERS_PAGE_SIZE,
  });
  return data.myOrders;
}

// null: no such order, or it isn't the signed-in user's.
export async function getOrder(id: string): Promise<Order | null> {
  const data = await postGraphql<{ order: Order | null }>("order", ORDER_QUERY, { id });
  return data.order;
}
