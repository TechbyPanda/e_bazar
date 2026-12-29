import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { OrderDetails } from "@/features/orders/components/OrderDetails/OrderDetails";
import { ORDER_LABELS } from "@/features/orders/orders.constants";
import type { Order } from "@/features/orders/orders.types";
import styles from "./OrderPlaced.module.css";

type OrderPlacedProps = {
  order: Order;
  /** The download just went wrong. */
  invoiceFailed?: boolean;
  /** A payment just went wrong. */
  paymentFailed?: boolean;
};

// The page of one order, also right after ordering: it ends with what to do next.
export function OrderPlaced({ order, ...failed }: OrderPlacedProps) {
  const isStoreSale = order.channel === "STORE";

  return (
    <section className={styles.placed}>
      <Link href={ROUTES.orders} className={styles.back}>
        ‹ {isStoreSale ? ORDER_LABELS.storeOrders : ORDER_LABELS.myOrders}
      </Link>
      <OrderDetails order={order} heading="h1" {...failed} />
      {/* While it isn't paid, paying is what to do next. */}
      {order.paymentStatus !== "waiting" && (
        <Link href={isStoreSale ? ROUTES.walkIns : ROUTES.home} className={styles.action}>
          {isStoreSale ? ORDER_LABELS.nextCustomer : ORDER_LABELS.continueShopping}
        </Link>
      )}
    </section>
  );
}
