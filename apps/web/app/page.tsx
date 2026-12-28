import { Suspense } from "react";
import { HomeBanner } from "@/features/home/components/HomeBanner/HomeBanner";
import { ProductGrid } from "@/features/products/components/ProductGrid/ProductGrid";
import { ProductGridSkeleton } from "@/features/products/components/ProductGridSkeleton/ProductGridSkeleton";
import { ProductsError } from "@/features/products/components/ProductsError/ProductsError";
import { ProductsSection } from "@/features/products/components/ProductsSection/ProductsSection";
import { PRODUCTS_SECTION_TITLES } from "@/features/products/products.constants";
import { parsePageParam } from "@/features/products/utils/parsePageParam";

export default async function Home({ searchParams }: PageProps<"/">) {
  const page = parsePageParam((await searchParams).page);

  return (
    <main>
      <HomeBanner />
      <ProductsSection title={PRODUCTS_SECTION_TITLES.latest}>
        <ProductsError>
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductGrid page={page} />
          </Suspense>
        </ProductsError>
      </ProductsSection>
    </main>
  );
}
