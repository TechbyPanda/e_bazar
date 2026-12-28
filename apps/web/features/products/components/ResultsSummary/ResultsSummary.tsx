import { RESULTS_SUMMARY_LABELS } from "@/features/products/products.constants";
import { getResultRange } from "@/features/products/utils/getResultRange";
import styles from "./ResultsSummary.module.css";

type ResultsSummaryProps = {
  page: number;
  pageSize: number;
  total: number;
};

export function ResultsSummary({ page, pageSize, total }: ResultsSummaryProps) {
  const { start, end } = getResultRange({ page, pageSize, total });
  if (end === 0) return null;

  return (
    <p className={styles.summary}>
      {total === 1
        ? RESULTS_SUMMARY_LABELS.single
        : RESULTS_SUMMARY_LABELS.range(start, end, total)}
    </p>
  );
}
