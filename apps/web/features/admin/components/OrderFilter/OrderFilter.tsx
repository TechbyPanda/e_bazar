import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { ADMIN_ORDER_LABELS as LABELS } from "@/features/admin/admin.constants";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { ONLINE_SOURCE } from "@/features/admin/utils/parseSourceParam";
import { ORDER_STATUSES } from "@/features/admin/utils/parseStatusParam";
import { ORDER_LABELS } from "@/features/orders/orders.constants";
import type { OrderStatus } from "@/features/orders/orders.types";
import { FIRST_PAGE } from "@/features/products/products.constants";
import { getPageHref } from "@/features/products/utils/getPageHref";
import { getStores } from "@/features/staff/staff.service";
import styles from "./OrderFilter.module.css";

type Filter = { status?: OrderStatus | undefined; source?: string | undefined };

type FilterRowProps = {
  label: string;
  options: { name: string; filter: Filter; isCurrent: boolean }[];
};

function FilterRow({ label, options }: FilterRowProps) {
  return (
    <nav aria-label={label}>
      <ul className={styles.list}>
        {options.map(({ name, filter, isCurrent }) => {
          const href = getPageHref(FIRST_PAGE, ROUTES.adminOrders, filter);
          return (
            // Not the name: a store can be called "Online" too.
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={isCurrent ? adminStyles.primary : adminStyles.secondary}
              >
                {name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// Changing one row keeps the choice in the other.
export async function OrderFilter({ status, source }: Filter) {
  const stores = await getStores();
  const sources = [
    { name: LABELS.everywhere, value: undefined },
    { name: LABELS.online, value: ONLINE_SOURCE },
    ...stores.map((store) => ({ name: store.name, value: store.id })),
  ];

  return (
    <div className={styles.filters}>
      <FilterRow
        label={LABELS.filter}
        options={[undefined, ...ORDER_STATUSES].map((value) => ({
          name: value ? ORDER_LABELS.status[value] : LABELS.all,
          filter: { status: value, source },
          isCurrent: value === status,
        }))}
      />
      {/* Without stores, every order is an online one. */}
      {stores.length > 0 && (
        <FilterRow
          label={LABELS.sourceFilter}
          options={sources.map(({ name, value }) => ({
            name,
            filter: { status, source: value },
            isCurrent: value === source,
          }))}
        />
      )}
    </div>
  );
}
