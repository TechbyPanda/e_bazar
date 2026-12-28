import type { Metadata } from "next";
import { ROUTES } from "@/constants/routes";
import { requireSignIn } from "@/features/auth/auth.service";
import { OrderList } from "@/features/orders/components/OrderList/OrderList";
import { getOrdersTitle, ORDER_LABELS } from "@/features/orders/orders.constants";
import { getMyOrders } from "@/features/orders/orders.service";
import { parsePageParam } from "@/features/products/utils/parsePageParam";
import styles from "./orders.module.css";

export const metadata: Metadata = { title: ORDER_LABELS.myOrders };

export default async function OrdersPage({ searchParams }: PageProps<"/orders">) {
  const { role } = await requireSignIn(ROUTES.orders);
  const orderPage = await getMyOrders(parsePageParam((await searchParams).page));

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{getOrdersTitle(role)}</h1>
      <OrderList
        orderPage={orderPage}
        emptyMessage={role === "STORE_STAFF" ? ORDER_LABELS.noStoreOrders : ORDER_LABELS.noOrders}
      />
    </main>
  );
}
