import Image from "next/image";
import Link from "next/link";
import { memo } from "react";
import type { Product } from "@repo/shared";
import { ROUTES } from "@/constants/routes";
import { formatPrice } from "@/features/products/utils/formatPrice";
import styles from "./ProductCard.module.css";

// Matches the grid in ProductGrid.module.css: 2 columns, 3 from 40rem, 4 from 64rem.
const IMAGE_SIZES = "(min-width: 64rem) 25vw, (min-width: 40rem) 33vw, 50vw";

type ProductCardProps = {
  product: Pick<Product, "id" | "name" | "pricePaise" | "imageUrl" | "stock">;
};

// memo: typing in the search box re-renders the list, but its cards' products stay the same.
export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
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
        {/* One link per card, named after the product; its ::after stretches over the whole card. */}
        <h3 className={styles.name}>
          <Link href={ROUTES.productDetail(product.id)} className={styles.link}>
            {product.name}
          </Link>
        </h3>
        <p className={styles.price}>{formatPrice(product.pricePaise)}</p>
      </div>
    </article>
  );
});
