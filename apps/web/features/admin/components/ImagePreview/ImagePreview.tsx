import { useState } from "react";
import { PRODUCT_FORM_LABELS } from "@/features/admin/admin.constants";
import { isImageLink } from "@/features/admin/utils/isImageLink";
import { ProductImage } from "@/features/products/components/ProductImage/ProductImage";
import styles from "./ImagePreview.module.css";

const PREVIEW_SIZE = 160;

// Give it key={url}, so a new link gets a fresh try.
export function ImagePreview({ url }: { url: string }) {
  const [hasFailed, setHasFailed] = useState(false);

  if (!isImageLink(url)) return null;
  if (hasFailed) {
    return (
      <p role="status" className={styles.failed}>
        {PRODUCT_FORM_LABELS.previewFailed}
      </p>
    );
  }
  return (
    <ProductImage
      src={url}
      alt={PRODUCT_FORM_LABELS.previewAlt}
      width={PREVIEW_SIZE}
      height={PREVIEW_SIZE}
      onError={() => setHasFailed(true)}
      className={styles.image}
    />
  );
}
