import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { ORDER_LABELS } from "@/features/orders/orders.constants";
import type { Order } from "@/features/orders/orders.types";
import { OrderSummary } from "@/features/orders/components/OrderSummary/OrderSummary";
import styles from "./OrderPlaced.module.css";

type OrderPlacedProps = {
  order: Order;
};

export function OrderPlaced({ order }: OrderPlacedProps) {
  const lines = order.items.map((item) => ({ key: item.productId, ...item }));

  return (
    <section className={styles.placed}>
      <Link href={ROUTES.orders} className={styles.back}>
        {ORDER_LABELS.backToOrders}
      </Link>
      <h1 className={styles.title}>{ORDER_LABELS.title[order.status]}</h1>
      <p className={styles.muted}>
        {ORDER_LABELS.orderId}: {order.id}
      </p>
      <OrderSummary lines={lines} totalPaise={order.totalPaise} />
      <div className={styles.delivery}>
        <h2 className={styles.subtitle}>{ORDER_LABELS.deliverTo}</h2>
        <p>
          {order.name} · {order.phone}
        </p>
        <p className={styles.address}>{order.address}</p>
        <p className={styles.muted}>{ORDER_LABELS.payment}</p>
      </div>
      <Link href={ROUTES.home} className={styles.action}>
        {ORDER_LABELS.continueShopping}
      </Link>
    </section>
  );
}
