"use client";

import { useState } from "react";
import { ProductList } from "@/features/products/components/ProductList/ProductList";
import { SearchInput } from "@/features/products/components/SearchInput/SearchInput";
import { SEARCH_LABELS } from "@/features/products/products.constants";
import type { ProductSummary } from "@/features/products/products.service";
import { filterProducts } from "@/features/products/utils/filterProducts";
import styles from "./ProductSearchList.module.css";

type ProductSearchListProps = {
  products: ProductSummary[];
};

// LATER: search every product, not only the ones on this page (needs the API).
export function ProductSearchList({ products }: ProductSearchListProps) {
  const [query, setQuery] = useState("");
  // No useMemo: filtering 5,000 products takes 5 ms; rendering their cards is the slow part.
  const visibleProducts = filterProducts(products, query);

  return (
    <div className={styles.searchList}>
      <SearchInput
        label={SEARCH_LABELS.input}
        value={query}
        onChange={setQuery}
        onClear={() => setQuery("")}
      />
      <ProductList products={visibleProducts} />
    </div>
  );
}
