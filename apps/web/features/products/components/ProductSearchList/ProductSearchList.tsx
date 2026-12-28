"use client";

import { useRef, useState } from "react";
import { ProductList } from "@/features/products/components/ProductList/ProductList";
import { SearchInput } from "@/features/products/components/SearchInput/SearchInput";
import { SearchStatus } from "@/features/products/components/SearchStatus/SearchStatus";
import { useSlashToFocus } from "@/features/products/hooks/useSlashToFocus";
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
  const inputRef = useRef<HTMLInputElement>(null);
  useSlashToFocus(inputRef);
  // No useMemo: filtering 5,000 products takes 5 ms; rendering their cards is the slow part.
  const visibleProducts = filterProducts(products, query);

  // The Clear button disappears when clicked, so focus would be lost without this.
  function handleClear() {
    setQuery("");
    inputRef.current?.focus();
  }

  return (
    <div className={styles.searchList}>
      <SearchInput
        ref={inputRef}
        label={SEARCH_LABELS.input}
        value={query}
        onChange={setQuery}
        onClear={handleClear}
      />
      <SearchStatus count={visibleProducts.length} />
      {visibleProducts.length > 0 ? (
        <ProductList products={visibleProducts} />
      ) : (
        <div className={styles.empty}>
          <p>{SEARCH_LABELS.noMatch(query.trim())}</p>
          <button type="button" onClick={handleClear} className={styles.clear}>
            {SEARCH_LABELS.clear}
          </button>
        </div>
      )}
    </div>
  );
}
