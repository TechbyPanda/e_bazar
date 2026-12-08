import { PRODUCT_DETAIL_STATE_LABELS } from "@/features/products/products.constants";
import detailStyles from "@/features/products/components/ProductDetail/ProductDetail.module.css";
import errorStyles from "@/features/products/components/ProductsError/ProductsError.module.css";

// Never shows the error itself: in production a Server Component error carries only a digest anyway.
export function ProductDetailError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={detailStyles.detail}>
      <div role="alert" className={errorStyles.error}>
        <p>{PRODUCT_DETAIL_STATE_LABELS.error}</p>
        <button type="button" className={errorStyles.retry} onClick={onRetry}>
          {PRODUCT_DETAIL_STATE_LABELS.retry}
        </button>
      </div>
    </div>
  );
}
