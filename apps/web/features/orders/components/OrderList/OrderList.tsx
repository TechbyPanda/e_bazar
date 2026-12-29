import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { ORDER_LABELS as LABELS } from "@/features/orders/orders.constants";
import type { OrderListItem } from "@/features/orders/orders.types";
import { getStatusLabel } from "@/features/orders/utils/getStatusLabel";
import { Pager } from "@/components/ui/Pager/Pager";
import { formatPrice } from "@/lib/money";
import type { Page } from "@/types/shared.types";
import { formatDateTime } from "@/lib/formatDate";
import styles from "./OrderList.module.css";

type OrderListProps = {
  orderPage: Page<OrderListItem>;
  /** The order that is shown beside the list. */
  selectedId: string | undefined;
};

export function OrderList({ orderPage, selectedId }: OrderListProps) {
  const { items, page, totalPages } = orderPage;

  return (
    <>
      <ul className={styles.list}>
        {items.map((order) => (
          <li key={order.id}>
            <OrderCard order={order} page={page} isSelected={order.id === selectedId} />
          </li>
        ))}
      </ul>
      <Pager page={page} totalPages={totalPages} basePath={ROUTES.orders} />
    </>
  );
}

type OrderCardProps = { order: OrderListItem; page: number; isSelected: boolean };

function OrderCard({ order, page, isSelected }: OrderCardProps) {
  const isStoreSale = order.channel === "STORE";
  const [firstItem, ...otherItems] = order.items;
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Link
      href={ROUTES.ordersWith(order.id, page)}
      // The list stays where it is; OrderPanel scrolls when the order takes its place.
      scroll={false}
      aria-current={isSelected ? "true" : undefined}
      className={isSelected ? `${styles.card} ${styles.selected}` : styles.card}
    >
      <span className={styles.line}>
        {/* Staff look for a person, a shopper for what they bought. */}
        <strong className={styles.name}>
          {isStoreSale ? order.name : LABELS.andMore(firstItem?.name ?? "", otherItems.length)}
        </strong>
        <strong>{formatPrice(order.totalPaise)}</strong>
      </span>
      <span className={styles.line}>
        <span className={styles.muted}>
          {formatDateTime(order.createdAt)} · {LABELS.itemCount(itemCount)}
        </span>
        {/* A finished store sale is always handed over at once. */}
        {!(isStoreSale && order.paymentStatus === "paid") && (
          <span className={styles.status}>{getStatusLabel(order)}</span>
        )}
      </span>
    </Link>
  );
}
