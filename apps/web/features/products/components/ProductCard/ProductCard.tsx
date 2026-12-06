import Image from "next/image";
import type { Product } from "@repo/shared";
import { formatPrice } from "@/features/products/utils/formatPrice";
import styles from "./ProductCard.module.css";

// Matches the grid in ProductGrid.module.css: 2 columns, 3 from 40rem, 4 from 64rem.
const IMAGE_SIZES = "(min-width: 64rem) 25vw, (min-width: 40rem) 33vw, 50vw";

type ProductCardProps = {
  product: Pick<Product, "name" | "pricePaise" | "imageUrl" | "stock">;
};

export function ProductCard({ product }: ProductCardProps) {
  const isOutOfStock = product.stock === 0;

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes={IMAGE_SIZES}
          className={isOutOfStock ? `${styles.image} ${styles.dimmed}` : styles.image}
        />
        {isOutOfStock && <span className={styles.badge}>Out of stock</span>}
      </div>
      <div className={styles.body}>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.price}>{formatPrice(product.pricePaise)}</p>
      </div>
    </article>
  );
}
