import { ROUTES } from "@/constants/routes";
import { ADMIN_ORDER_LABELS as LABELS } from "@/features/admin/admin.constants";
import { getAdminOrders } from "@/features/admin/admin.service";
import { AdvanceOrderButton } from "@/features/admin/components/AdvanceOrderButton/AdvanceOrderButton";
import { PageMissing } from "@/features/admin/components/PageMissing/PageMissing";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { toOrderSource } from "@/features/admin/utils/parseSourceParam";
import { ORDER_LABELS } from "@/features/orders/orders.constants";
import type { OrderStatus } from "@/features/orders/orders.types";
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
                <p>
                  <a href={ROUTES.invoice(order.id)} className={styles.invoice}>
                    {LABELS.invoice}
                  </a>
                </p>
              </td>
              <td data-label={LABELS.status}>{ORDER_LABELS.status[order.status]}</td>
              <td>
                <AdvanceOrderButton order={order} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pager page={page} totalPages={totalPages} basePath={ROUTES.adminOrders} query={query} />
    </>
  );
}
