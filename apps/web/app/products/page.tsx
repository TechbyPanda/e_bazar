import { Suspense } from "react";
import { ROUTES } from "@/constants/routes";
import { ProductGrid } from "@/features/products/components/ProductGrid/ProductGrid";
import { ProductGridSkeleton } from "@/features/products/components/ProductGridSkeleton/ProductGridSkeleton";
import { ProductSearchForm } from "@/features/products/components/ProductSearchForm/ProductSearchForm";
import { ProductsError } from "@/features/products/components/ProductsError/ProductsError";
import { ProductsSection } from "@/features/products/components/ProductsSection/ProductsSection";
import { PRODUCTS_SECTION_TITLES, SEARCH_LABELS } from "@/features/products/products.constants";
import { parsePageParam } from "@/features/products/utils/parsePageParam";
import { parseSearchParam } from "@/features/products/utils/parseSearchParam";

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const { page: pageParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const search = parseSearchParam(q);
  const title = search ? SEARCH_LABELS.results(search) : PRODUCTS_SECTION_TITLES.all;

  // Search must work without JavaScript, so its results skip Suspense, which streams them as hidden HTML that
  // only a script reveals.
  const grid = <ProductGrid page={page} basePath={ROUTES.products} search={search} showSummary />;

  return (
    <main>
      <ProductsSection title={title} headingLevel={1}>
        <ProductSearchForm search={search} />
        {/* A new key per search clears an earlier error, which would otherwise hide the new results. */}
        <ProductsError key={search}>
          {search ? grid : <Suspense fallback={<ProductGridSkeleton />}>{grid}</Suspense>}
        </ProductsError>
      </ProductsSection>
    </main>
  );
}
