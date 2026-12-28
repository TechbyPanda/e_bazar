import { Suspense } from "react";
import { ROUTES } from "@/constants/routes";
import { ProductGrid } from "@/features/products/components/ProductGrid/ProductGrid";
import { ProductGridSkeleton } from "@/features/products/components/ProductGridSkeleton/ProductGridSkeleton";
import { ProductsError } from "@/features/products/components/ProductsError/ProductsError";
import { ProductsSection } from "@/features/products/components/ProductsSection/ProductsSection";
import { PRODUCTS_SECTION_TITLES } from "@/features/products/products.constants";
import { parsePageParam } from "@/features/products/utils/parsePageParam";

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const page = parsePageParam((await searchParams).page);

  return (
    <main>
      <ProductsSection title={PRODUCTS_SECTION_TITLES.all} headingLevel={1}>
        <ProductsError>
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductGrid page={page} basePath={ROUTES.products} showSummary isSearchable />
          </Suspense>
        </ProductsError>
      </ProductsSection>
    </main>
  );
}
