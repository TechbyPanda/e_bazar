import gridStyles from "@/features/products/components/ProductGrid/ProductGrid.module.css";
import hiddenStyles from "@/features/products/styles/visuallyHidden.module.css";
import styles from "./ProductGridSkeleton.module.css";

const PLACEHOLDER_COUNT = 8;
const placeholders = Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => index);

// Same grid as ProductGrid, so nothing jumps when the products arrive.
export function ProductGridSkeleton() {
  return (
    <div>
      <p role="status" className={hiddenStyles.visuallyHidden}>
        Loading products…
      </p>
      <ul className={gridStyles.grid} aria-hidden="true">
        {placeholders.map((index) => (
          <li key={index} className={styles.card}>
            <div className={styles.media} />
            <div className={styles.body}>
              <div className={styles.line} />
              <div className={`${styles.line} ${styles.short}`} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
