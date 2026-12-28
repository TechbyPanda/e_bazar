import Link from "next/link";
import type { ReactNode } from "react";
import type { Product } from "@repo/shared";
import { ROUTES } from "@/constants/routes";
import { FIRST_PAGE, PRODUCT_DETAIL_LABELS } from "@/features/products/products.constants";
import { ProductImage } from "@/features/products/components/ProductImage/ProductImage";
import { formatPrice } from "@/features/products/utils/formatPrice";
import { getPageHref } from "@/features/products/utils/getPageHref";
import styles from "./ProductDetail.module.css";

// Matches the layout below: full width on small screens, half from 48rem.
const IMAGE_SIZES = "(min-width: 48rem) 50vw, 100vw";

const BACK_HREF = getPageHref(FIRST_PAGE, ROUTES.home);

type ProductDetailProps = {
  product: Pick<Product, "name" | "description" | "pricePaise" | "imageUrl" | "stock">;
  // Buttons shown under the stock line (the page passes Add to cart).
  actions?: ReactNode;
};

export function ProductDetail({ product, actions }: ProductDetailProps) {
  const isOutOfStock = product.stock === 0;

  return (
    <article className={styles.detail}>
      <Link href={BACK_HREF} className={styles.back}>
        {PRODUCT_DETAIL_LABELS.back}
      </Link>
      <div className={styles.layout}>
        <div className={styles.media}>
          {/* The main image is above the fold on every screen size: load it straight away. */}
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes={IMAGE_SIZES}
            loading="eager"
            className={isOutOfStock ? `${styles.image} ${styles.dimmed}` : styles.image}
          />
        </div>
        <div className={styles.info}>
          <h1 className={styles.name}>{product.name}</h1>
          <p className={styles.price}>{formatPrice(product.pricePaise)}</p>
          {isOutOfStock ? (
            <p className={styles.badge}>{PRODUCT_DETAIL_LABELS.outOfStock}</p>
          ) : (
            <p className={styles.inStock}>{PRODUCT_DETAIL_LABELS.inStock}</p>
          )}
          {actions}
          <p className={styles.description}>{product.description}</p>
        </div>
      </div>
    </article>
  );
}
