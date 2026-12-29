import Link from "next/link";
import { FormError } from "@/components/ui/FormError/FormError";
import { ROUTES } from "@/constants/routes";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { ORDER_LABELS } from "@/features/orders/orders.constants";
import type { Order } from "@/features/orders/orders.types";
import { OrderSummary } from "@/features/orders/components/OrderSummary/OrderSummary";
import styles from "./OrderPlaced.module.css";

type OrderPlacedProps = {
  order: Order;
  /** The download just went wrong. */
  invoiceFailed?: boolean;
};

export function OrderPlaced({ order, invoiceFailed = false }: OrderPlacedProps) {
  const isStoreSale = order.paymentMethod === "COUNTER";
  const lines = order.items.map((item) => ({ key: item.productId, ...item }));

  return (
    <section className={styles.placed}>
      <Link href={ROUTES.orders} className={styles.back}>
        ‹ {isStoreSale ? ORDER_LABELS.storeOrders : ORDER_LABELS.myOrders}
      </Link>
      <h1 className={styles.title}>
        {isStoreSale ? ORDER_LABELS.saleTitle : ORDER_LABELS.title[order.status]}
      </h1>
      <p className={styles.muted}>
        {ORDER_LABELS.orderId}: {order.id}
      </p>
      <OrderSummary lines={lines} totals={order} />
      <div>
        {/* A plain link: <Link> would fetch the file ahead of time, and a file is no page. */}
        <a href={ROUTES.invoice(order.id)} className={adminStyles.secondary}>
          {ORDER_LABELS.invoice}
        </a>
        <FormError message={invoiceFailed ? ORDER_LABELS.invoiceError : null} />
      </div>
      <div className={styles.delivery}>
        <h2 className={styles.subtitle}>
          {isStoreSale ? ORDER_LABELS.customer : ORDER_LABELS.deliverTo}
        </h2>
        <p>
          {order.name} · {order.phone}
        </p>
        {order.address && <p className={styles.address}>{order.address}</p>}
        <p className={styles.muted}>
          {order.payablePaise === 0
            ? ORDER_LABELS.paidWithGiftCard
            : ORDER_LABELS.payment[order.paymentMethod]}
        </p>
      </div>
      <Link href={isStoreSale ? ROUTES.walkIns : ROUTES.home} className={styles.action}>
        {isStoreSale ? ORDER_LABELS.nextCustomer : ORDER_LABELS.continueShopping}
      </Link>
    </section>
  );
}
