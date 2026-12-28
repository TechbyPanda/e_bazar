import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { ADMIN_LABELS, OVERVIEW_LABELS } from "@/features/admin/admin.constants";
import { getAdminSummary } from "@/features/admin/admin.service";
import { StockForm } from "@/features/admin/components/StockForm/StockForm";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { formatPrice } from "@/features/products/utils/formatPrice";
import styles from "./Overview.module.css";

const count = new Intl.NumberFormat("en-IN");

export async function Overview() {
  const summary = await getAdminSummary();
  const tiles = [
    { label: ADMIN_LABELS.orders, value: count.format(summary.orderCount) },
    { label: OVERVIEW_LABELS.sales, value: formatPrice(summary.salesPaise) },
    { label: ADMIN_LABELS.products, value: count.format(summary.productCount) },
    { label: ADMIN_LABELS.customers, value: count.format(summary.customerCount) },
  ];

  return (
    <>
      <dl className={styles.tiles}>
        {tiles.map(({ label, value }) => (
          <div key={label} className={styles.tile}>
            <dt className={adminStyles.muted}>{label}</dt>
            <dd className={styles.value}>{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className={styles.subtitle}>{OVERVIEW_LABELS.lowStock}</h2>
      {summary.lowStock.length === 0 ? (
        <p className={adminStyles.muted}>{OVERVIEW_LABELS.noneLow}</p>
      ) : (
        <table className={adminStyles.table}>
          <thead>
            <tr>
              <th scope="col">{OVERVIEW_LABELS.product}</th>
              <th scope="col">{OVERVIEW_LABELS.left}</th>
              <th scope="col">{ADMIN_LABELS.actions}</th>
            </tr>
          </thead>
          <tbody>
            {summary.lowStock.map((product) => (
              <tr key={product.id}>
                <td>
                  <Link href={ROUTES.adminProduct(product.id)} className={adminStyles.link}>
                    {product.name}
                  </Link>
                </td>
                <td data-label={OVERVIEW_LABELS.left}>{product.stock}</td>
                <td>
                  <StockForm productId={product.id} productName={product.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
