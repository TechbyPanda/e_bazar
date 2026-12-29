import type { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { requireSignIn } from "@/features/auth/auth.service";
import { OrderDetails } from "@/features/orders/components/OrderDetails/OrderDetails";
import { OrderList } from "@/features/orders/components/OrderList/OrderList";
import { OrderPanel } from "@/features/orders/components/OrderPanel/OrderPanel";
import { getOrdersTitle, ORDER_LABELS } from "@/features/orders/orders.constants";
import { getMyOrders, getOrder } from "@/features/orders/orders.service";
import { getPageHref } from "@/features/products/utils/getPageHref";
import { parsePageParam } from "@/features/products/utils/parsePageParam";
import styles from "./orders.module.css";

export const metadata: Metadata = { title: ORDER_LABELS.myOrders };

// The list, and beside it one order: the chosen one (?order=) or else the newest. A small screen has room for one of
// them: the list, until an order is chosen.
export default async function OrdersPage({ searchParams }: PageProps<"/orders">) {
  const { role } = await requireSignIn(ROUTES.orders);
  const params = await searchParams;
  const page = parsePageParam(params.page);
  const chosenId = typeof params.order === "string" ? params.order : undefined;

  const orderPage = await getMyOrders(page);
  const title = getOrdersTitle(role);
  const shownId = chosenId ?? orderPage.items[0]?.id;

  if (!shownId) {
    const isPastTheEnd = orderPage.total > 0;
    const emptyMessage =
      role === "STORE_STAFF" ? ORDER_LABELS.noStoreOrders : ORDER_LABELS.noOrders;
    return (
      <main className={styles.page}>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.empty}>
          <p>{isPastTheEnd ? ORDER_LABELS.noPage : emptyMessage}</p>
          <Link href={isPastTheEnd ? ROUTES.orders : ROUTES.products} className={styles.action}>
            {isPastTheEnd ? ORDER_LABELS.firstPage : ORDER_LABELS.browse}
          </Link>
        </div>
      </main>
    );
  }

  const order = await getOrder(shownId);

  return (
    <main className={chosenId ? `${styles.page} ${styles.chosen}` : styles.page}>
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.columns}>
        <div className={styles.listColumn}>
          <OrderList orderPage={orderPage} selectedId={shownId} />
        </div>
        <div className={styles.orderColumn}>
          <OrderPanel chosenId={chosenId}>
            <Link href={getPageHref(page, ROUTES.orders)} className={styles.back}>
              ‹ {title}
            </Link>
            {order ? (
              <OrderDetails order={order} heading="h2" />
            ) : (
              <p>{ORDER_LABELS.notFoundMessage}</p>
            )}
          </OrderPanel>
        </div>
      </div>
    </main>
  );
}
