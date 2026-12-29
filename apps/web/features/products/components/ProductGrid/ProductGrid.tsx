import Link from "next/link";
import { connection } from "next/server";
import { Pager } from "@/components/ui/Pager/Pager";
import { ProductCard } from "@/features/products/components/ProductCard/ProductCard";
import { ResultsSummary } from "@/features/products/components/ResultsSummary/ResultsSummary";
import { SearchStatus } from "@/features/products/components/SearchStatus/SearchStatus";
import { SEARCH_LABELS, SEARCH_PARAM } from "@/features/products/products.constants";
import { FIRST_PAGE } from "@/constants/paging";
import { getProductPage } from "@/features/products/products.service";
import { getPageHref } from "@/lib/getPageHref";
import styles from "./ProductGrid.module.css";

type ProductGridProps = {
  page: number;
  basePath: string;
  /** Lists only the products whose name contains it. */
  search?: string;
  /** Shows "Showing 13–24 of 40 products" above the grid. */
  showSummary?: boolean;
};

export async function ProductGrid({
  page,
  basePath,
  search,
  showSummary = false,
}: ProductGridProps) {
  // Render per request, so `next build` never calls the API.
  await connection();
  const productPage = await getProductPage({ page, search });

  if (productPage.items.length === 0 && productPage.total > 0) {
    return (
      <p className={styles.empty}>
        This page doesn&apos;t exist.{" "}
        <Link
          href={getPageHref(FIRST_PAGE, basePath, { [SEARCH_PARAM]: search })}
          className={styles.link}
        >
          Go to the first page
        </Link>
      </p>
    );
  }

  if (productPage.items.length === 0 && search) {
    return (
      <>
        <SearchStatus count={productPage.total} />
        <p className={styles.empty}>
          {SEARCH_LABELS.noMatch(search)}{" "}
          <Link href={basePath} className={styles.link}>
            {SEARCH_LABELS.clear}
          </Link>
        </p>
      </>
    );
  }

  if (productPage.items.length === 0) {
    return <p className={styles.empty}>No products yet. Check back soon.</p>;
  }

  return (
    <div className={styles.page}>
      {search && <SearchStatus count={productPage.total} />}
      {showSummary && (
        <ResultsSummary
          page={productPage.page}
          pageSize={productPage.limit}
          total={productPage.total}
        />
      )}
      <ul className={styles.grid}>
        {productPage.items.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
      <Pager
        page={productPage.page}
        totalPages={productPage.totalPages}
        query={{ [SEARCH_PARAM]: search }}
        basePath={basePath}
      />
    </div>
  );
}
