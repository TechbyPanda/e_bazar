import { PRODUCT_DETAIL_STATE_LABELS } from "@/features/products/products.constants";
import detailStyles from "@/features/products/components/ProductDetail/ProductDetail.module.css";
import hiddenStyles from "@/styles/visuallyHidden.module.css";
import styles from "./ProductDetailSkeleton.module.css";

// Same layout as ProductDetail, so nothing jumps when the product arrives.
export function ProductDetailSkeleton() {
  return (
    <div className={detailStyles.detail}>
      <p role="status" className={hiddenStyles.visuallyHidden}>
        {PRODUCT_DETAIL_STATE_LABELS.loading}
      </p>
      <div className={detailStyles.layout} aria-hidden="true">
        <div className={`${detailStyles.media} ${styles.block}`} />
        <div className={detailStyles.info}>
          <div className={`${styles.line} ${styles.title}`} />
          <div className={`${styles.line} ${styles.short}`} />
          <div className={`${styles.line} ${styles.short}`} />
          <div className={styles.line} />
          <div className={styles.line} />
        </div>
      </div>
    </div>
  );
}
