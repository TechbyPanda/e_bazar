import adminStyles from "@/features/admin/styles/admin.module.css";
import {
  ANALYTICS_LABELS as LABELS,
  type ReportDays,
} from "@/features/analytics/analytics.constants";
import { getSalesReport } from "@/features/analytics/analytics.service";
import { SalesChart } from "@/features/analytics/components/SalesChart/SalesChart";
import { formatPrice } from "@/features/products/utils/formatPrice";
import { formatDay } from "@/lib/formatDate";
import styles from "./SalesReport.module.css";

export async function SalesReport({ days }: { days: ReportDays }) {
  const report = await getSalesReport(days);
  if (report.orderCount === 0) return <p className={adminStyles.muted}>{LABELS.empty}</p>;

  const tiles = [
    { label: LABELS.sales, value: formatPrice(report.totalPaise) },
    { label: LABELS.orders, value: LABELS.count(report.orderCount) },
    { label: LABELS.average, value: formatPrice(report.averagePaise) },
  ];
  const highestSource = Math.max(...report.bySource.map((source) => source.totalPaise));

  return (
    <>
      <dl className={styles.tiles}>
        {tiles.map(({ label, value }) => (
          <div key={label} className={styles.card}>
            <dt className={adminStyles.muted}>{label}</dt>
            <dd className={styles.value}>{value}</dd>
          </div>
        ))}
      </dl>

      <section className={styles.card} aria-labelledby="sales-per-day">
        <h2 id="sales-per-day" className={styles.subtitle}>
          {LABELS.perDay}
        </h2>
        <SalesChart days={report.byDay} />
        <details>
          <summary className={styles.summary}>{LABELS.asTable}</summary>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{LABELS.day}</th>
                <th scope="col">{LABELS.orders}</th>
                <th scope="col">{LABELS.sales}</th>
              </tr>
            </thead>
            <tbody>
              {[...report.byDay].reverse().map(({ day, orderCount, totalPaise }) => (
                <tr key={day}>
                  <th scope="row">{formatDay(day)}</th>
                  <td>{LABELS.count(orderCount)}</td>
                  <td>{formatPrice(totalPaise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>

      <div className={styles.columns}>
        <section className={styles.card} aria-labelledby="sales-by-source">
          <h2 id="sales-by-source" className={styles.subtitle}>
            {LABELS.bySource}
          </h2>
          <ul className={styles.sources}>
            {report.bySource.map(({ storeId, name, totalPaise, orderCount }) => (
              <li key={storeId ?? "online"}>
                <p className={styles.source}>
                  <span>
                    {name}{" "}
                    <span className={adminStyles.muted}>{LABELS.orderCount(orderCount)}</span>
                  </span>
                  <strong>{formatPrice(totalPaise)}</strong>
                </p>
                <span
                  className={styles.bar}
                  style={{ width: `${(totalPaise / highestSource) * 100}%` }}
                />
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.card} aria-labelledby="best-sellers">
          <h2 id="best-sellers" className={styles.subtitle}>
            {LABELS.bestSellers}
          </h2>
          <p className={adminStyles.muted}>{LABELS.bestSellersHint}</p>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{LABELS.product}</th>
                <th scope="col">{LABELS.units}</th>
                <th scope="col">{LABELS.sales}</th>
              </tr>
            </thead>
            <tbody>
              {report.bestSellers.map(({ productId, name, quantity, totalPaise }) => (
                <tr key={productId}>
                  <th scope="row">{name}</th>
                  <td>{LABELS.count(quantity)}</td>
                  <td>{formatPrice(totalPaise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
