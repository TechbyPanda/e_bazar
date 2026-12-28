import { ProductCard } from "@/features/products/components/ProductCard/ProductCard";
import gridStyles from "@/features/products/components/ProductGrid/ProductGrid.module.css";
import type { ProductSummary } from "@/features/products/products.service";

type ProductListProps = {
  products: ProductSummary[];
};

export function ProductList({ products }: ProductListProps) {
  return (
    <ul className={gridStyles.grid}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
