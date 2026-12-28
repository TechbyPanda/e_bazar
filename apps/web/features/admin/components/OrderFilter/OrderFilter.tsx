import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { ADMIN_ORDER_LABELS } from "@/features/admin/admin.constants";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { ORDER_STATUSES } from "@/features/admin/utils/parseStatusParam";
import { ORDER_LABELS } from "@/features/orders/orders.constants";
import type { OrderStatus } from "@/features/orders/orders.types";
import { FIRST_PAGE } from "@/features/products/products.constants";
import { getPageHref } from "@/features/products/utils/getPageHref";
import styles from "./OrderFilter.module.css";

export function OrderFilter({ status: current }: { status?: OrderStatus }) {
  return (
    <nav aria-label={ADMIN_ORDER_LABELS.filter}>
      <ul className={styles.list}>
        {[undefined, ...ORDER_STATUSES].map((status) => (
          <li key={status ?? "all"}>
            <Link
              href={getPageHref(FIRST_PAGE, ROUTES.adminOrders, { status })}
              aria-current={status === current ? "page" : undefined}
              className={status === current ? adminStyles.primary : adminStyles.secondary}
            >
              {status ? ORDER_LABELS.status[status] : ADMIN_ORDER_LABELS.all}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
