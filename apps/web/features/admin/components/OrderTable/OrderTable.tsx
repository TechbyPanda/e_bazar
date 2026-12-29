import { ROUTES } from "@/constants/routes";
import { ADMIN_ORDER_LABELS as LABELS } from "@/features/admin/admin.constants";
import { getAdminOrders } from "@/features/admin/admin.service";
import { AdvanceOrderButton } from "@/features/admin/components/AdvanceOrderButton/AdvanceOrderButton";
import { PageMissing } from "@/features/admin/components/PageMissing/PageMissing";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { toOrderSource } from "@/features/admin/utils/parseSourceParam";
import type { OrderStatus } from "@/features/orders/orders.types";
import { getStatusLabel } from "@/features/orders/utils/getStatusLabel";
import type { PaymentStatus } from "@/features/payments/payments.types";
import { describePayment } from "@/features/payments/utils/describePayment";
import { Pager } from "@/features/products/components/Pager/Pager";
import { FIRST_PAGE } from "@/features/products/products.constants";
import { formatPrice } from "@/features/products/utils/formatPrice";
import { getPageHref } from "@/features/products/utils/getPageHref";
import { formatDateTime } from "@/lib/formatDate";
import styles from "./OrderTable.module.css";

type OrderTableProps = {
  page: number;
  status?: OrderStatus | undefined;
  source?: string | undefined;
};

// Not while it waits for a payment, or when that never came: then there is nothing to send and no invoice.
function isSold({ paymentStatus }: { paymentStatus: PaymentStatus }) {
  return paymentStatus === "paid" || paymentStatus === "unpaid";
}

export async function OrderTable({ page, status, source }: OrderTableProps) {
  const { items, total, totalPages } = await getAdminOrders({
    page,
    status,
    ...toOrderSource(source),
  });
  const query = { status, source };

  if (items.length === 0 && total > 0) {
    return <PageMissing firstPageHref={getPageHref(FIRST_PAGE, ROUTES.adminOrders, query)} />;
  }
  if (items.length === 0) {
    return <p className={adminStyles.muted}>{status || source ? LABELS.noMatch : LABELS.empty}</p>;
  }

  return (
    <>
      <table className={adminStyles.table}>
        <thead>
          <tr>
            <th scope="col">{LABELS.date}</th>
            <th scope="col">{LABELS.source}</th>
            <th scope="col">{LABELS.customer}</th>
            <th scope="col">{LABELS.items}</th>
            <th scope="col">{LABELS.total}</th>
            <th scope="col">{LABELS.status}</th>
            <th scope="col">{LABELS.nextStep}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((order) => (
            <tr key={order.id}>
              <td data-label={LABELS.date}>{formatDateTime(order.createdAt)}</td>
              <td data-label={LABELS.source}>{order.store?.name ?? LABELS.online}</td>
              <td data-label={LABELS.customer}>
                <strong>{order.name}</strong> · {order.phone}
                {order.address && <p className={styles.address}>{order.address}</p>}
              </td>
              <td>
                <ul className={styles.items}>
                  {order.items.map((item) => (
                    <li key={item.productId}>
                      {item.name} × {item.quantity}
                    </li>
                  ))}
                </ul>
              </td>
              <td data-label={LABELS.total}>
                {formatPrice(order.totalPaise)}
                {order.payablePaise < order.totalPaise && (
                  <p className={adminStyles.muted}>
                    {LABELS.afterGiftCard(formatPrice(order.payablePaise))}
                  </p>
                )}
                {isSold(order) && (
                  <p>
                    <a href={ROUTES.invoice(order.id)} className={styles.invoice}>
                      {LABELS.invoice}
                    </a>
                  </p>
                )}
              </td>
              <td data-label={LABELS.status}>
                {getStatusLabel(order)}
                <p className={adminStyles.muted}>{describePayment(order)}</p>
              </td>
              <td>{isSold(order) && <AdvanceOrderButton order={order} />}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pager page={page} totalPages={totalPages} basePath={ROUTES.adminOrders} query={query} />
    </>
  );
}
