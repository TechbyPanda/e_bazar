"use client";

import { useSearchParams } from "next/navigation";
import { startTransition, useOptimistic, useRef } from "react";
import { ProductList } from "@/features/products/components/ProductList/ProductList";
import { SearchInput } from "@/features/products/components/SearchInput/SearchInput";
import { SearchStatus } from "@/features/products/components/SearchStatus/SearchStatus";
import { useSlashToFocus } from "@/features/products/hooks/useSlashToFocus";
import { SEARCH_LABELS, SEARCH_PARAM } from "@/features/products/products.constants";
import type { ProductSummary } from "@/features/products/products.service";
import { filterProducts } from "@/features/products/utils/filterProducts";
import styles from "./ProductSearchList.module.css";

// Puts the search in the address bar without asking the server: the filter runs in the browser. Replaces the
// history entry, so Back leaves the page instead of undoing one letter at a time.
function writeQueryToUrl(query: string) {
  const params = new URLSearchParams(window.location.search);
  if (query.trim() === "") params.delete(SEARCH_PARAM);
  else params.set(SEARCH_PARAM, query);
  const search = params.toString();
  window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
}

type ProductSearchListProps = {
  products: ProductSummary[];
};

// LATER: search every product, not only the ones on this page (needs the API).
export function ProductSearchList({ products }: ProductSearchListProps) {
  // The URL owns the query. The optimistic copy shows each letter at once, while the router catches up.
  const urlQuery = useSearchParams().get(SEARCH_PARAM) ?? "";
  const [query, setOptimisticQuery] = useOptimistic(urlQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  useSlashToFocus(inputRef);
  // No useMemo: filtering 5,000 products takes 5 ms; rendering their cards is the slow part.
  const visibleProducts = filterProducts(products, query);

  function handleChange(newQuery: string) {
    startTransition(() => {
      setOptimisticQuery(newQuery);
      writeQueryToUrl(newQuery);
    });
  }

  // The Clear button disappears when clicked, so focus would be lost without this.
  function handleClear() {
    handleChange("");
    inputRef.current?.focus();
  }

  return (
    <div className={styles.searchList}>
      <SearchInput
        ref={inputRef}
        label={SEARCH_LABELS.input}
        value={query}
        onChange={handleChange}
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
