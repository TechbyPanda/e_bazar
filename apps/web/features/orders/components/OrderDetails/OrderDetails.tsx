import Link from "next/link";
import { FormError } from "@/components/ui/FormError/FormError";
import { ROUTES } from "@/constants/routes";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { Avatar } from "@/features/auth/components/Avatar/Avatar";
import { TotalLines } from "@/features/discounts/components/TotalLines/TotalLines";
import { ORDER_LABELS as LABELS } from "@/features/orders/orders.constants";
import type { Order, OrderItem } from "@/features/orders/orders.types";
import { PayPanel } from "@/features/payments/components/PayPanel/PayPanel";
import { PAYMENT_LABELS } from "@/features/payments/payments.constants";
import { describePayment } from "@/features/payments/utils/describePayment";
import { ProductImage } from "@/features/products/components/ProductImage/ProductImage";
import { formatPrice } from "@/features/products/utils/formatPrice";
import { formatDateTime } from "@/lib/formatDate";
import styles from "./OrderDetails.module.css";

type OrderDetailsProps = {
  order: Order;
  /** h1 when the order is the whole page, h2 beside the list. */
  heading: "h1" | "h2";
  /** The download just went wrong. */
  invoiceFailed?: boolean;
  /** A payment just went wrong. */
  paymentFailed?: boolean;
};

// Everything about one order. It arranges itself by the space it gets, not by the size of the screen.
export function OrderDetails({
  order,
  heading,
  invoiceFailed = false,
  paymentFailed = false,
}: OrderDetailsProps) {
  const Title = heading;
  const Subtitle = heading === "h1" ? "h2" : "h3";
  const isStoreSale = order.channel === "STORE";
  const isWaiting = order.paymentStatus === "waiting";
  const isExpired = order.paymentStatus === "expired";
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <Title className={styles.title}>{getTitle(order)}</Title>
          <p className={styles.muted}>{formatDateTime(order.createdAt)}</p>
          <p className={styles.id}>
            {LABELS.orderId}: {order.id}
          </p>
        </div>
        {!isWaiting && !isExpired && (
          <div>
            {/* A plain link: <Link> would fetch the file ahead of time, and a file is no page. */}
            <a href={ROUTES.invoice(order.id)} className={adminStyles.secondary}>
              {LABELS.invoice}
            </a>
            <FormError message={invoiceFailed ? LABELS.invoiceError : null} />
          </div>
        )}
      </div>
      {isWaiting && <PayPanel order={order} hasFailed={paymentFailed} />}
      {isExpired && <p>{PAYMENT_LABELS.expiredHint}</p>}

      <div className={styles.columns}>
        <section className={styles.card}>
          <Subtitle className={styles.subtitle}>{LABELS.itemCount(itemCount)}</Subtitle>
          <ul className={styles.items}>
            {order.items.map((item) => (
              <Item key={item.productId} item={item} />
            ))}
          </ul>
          <TotalLines totals={order} />
        </section>

        <div className={styles.side}>
          <section className={styles.card}>
            <Subtitle className={styles.subtitle}>
              {isStoreSale ? LABELS.customer : LABELS.deliverTo}
            </Subtitle>
            <div className={styles.person}>
              <Avatar name={order.name} />
              <div>
                <p className={styles.name}>{order.name}</p>
                <p className={styles.muted}>{order.phone}</p>
              </div>
            </div>
            {order.address ? (
              <p className={styles.address}>{order.address}</p>
            ) : (
              <p className={styles.muted}>{LABELS.walkIn}</p>
            )}
          </section>

          <section className={styles.card}>
            <Subtitle className={styles.subtitle}>{LABELS.payment}</Subtitle>
            <p>{describePayment(order)}</p>
            {order.store && (
              <p className={styles.muted}>
                {LABELS.store}: {order.store.name}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function getTitle({ status, paymentStatus, channel }: Order): string {
  if (paymentStatus === "waiting") return PAYMENT_LABELS.waiting;
  if (paymentStatus === "expired") return PAYMENT_LABELS.expired;
  return channel === "STORE" ? LABELS.saleTitle : LABELS.title[status];
}

function Item({ item }: { item: OrderItem }) {
  return (
    <li className={styles.item}>
      <div className={styles.picture}>
        {/* The name is right next to it. */}
        {item.imageUrl && <ProductImage src={item.imageUrl} alt="" fill sizes="4rem" />}
      </div>
      <div className={styles.itemText}>
        <Link href={ROUTES.productDetail(item.productId)} className={styles.itemName}>
          {item.name}
        </Link>
        <p className={styles.muted}>
          {item.quantity} × {formatPrice(item.pricePaise)}
        </p>
      </div>
      <p className={styles.itemTotal}>{formatPrice(item.lineTotalPaise)}</p>
    </li>
  );
}
