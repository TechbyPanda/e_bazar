import { connection } from "next/server";
import { ProductCard } from "@/features/products/components/ProductCard/ProductCard";
import { getProducts } from "@/features/products/products.service";
import styles from "./ProductGrid.module.css";

export async function ProductGrid() {
  // Render per request, so `next build` never calls the API.
  await connection();
  const products = await getProducts();

  if (products.length === 0) {
    return <p className={styles.empty}>No products yet. Check back soon.</p>;
  }

  return (
    <ul className={styles.grid}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
