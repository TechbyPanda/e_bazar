import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { ORDER_LABELS } from "@/features/orders/orders.constants";
import type { OrderPage } from "@/features/orders/orders.types";
import { Pager } from "@/features/products/components/Pager/Pager";
import { formatPrice } from "@/features/products/utils/formatPrice";
import { formatDate } from "@/lib/formatDate";
import styles from "./OrderList.module.css";

export function OrderList({ orderPage }: { orderPage: OrderPage }) {
  const { items, page, total, totalPages } = orderPage;

  if (items.length === 0) {
    const isPastTheEnd = total > 0;
    return (
      <div className={styles.empty}>
        <p>{isPastTheEnd ? ORDER_LABELS.noPage : ORDER_LABELS.noOrders}</p>
        <Link href={isPastTheEnd ? ROUTES.orders : ROUTES.products} className={styles.action}>
          {isPastTheEnd ? ORDER_LABELS.firstPage : ORDER_LABELS.browse}
        </Link>
      </div>
    );
  }

  return (
    <>
      <ul className={styles.list}>
        {items.map((order) => (
          <li key={order.id} className={styles.order}>
            <div className={styles.heading}>
              {/* One link per order, named by its date; its ::after stretches over the whole card. */}
              <h2 className={styles.date}>
                <Link href={ROUTES.order(order.id)} className={styles.link}>
                  {ORDER_LABELS.placedOn(formatDate(order.createdAt))}
                </Link>
              </h2>
              <span className={styles.status}>{ORDER_LABELS.status[order.status]}</span>
            </div>
            <p className={styles.items}>
              {order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}
            </p>
            <p className={styles.total}>{formatPrice(order.totalPaise)}</p>
          </li>
        ))}
      </ul>
      <Pager page={page} totalPages={totalPages} basePath={ROUTES.orders} />
    </>
  );
}
