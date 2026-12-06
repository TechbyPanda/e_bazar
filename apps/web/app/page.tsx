import { Suspense } from "react";
import { HomeBanner } from "@/features/home/components/HomeBanner/HomeBanner";
import { ProductGrid } from "@/features/products/components/ProductGrid/ProductGrid";
import { ProductGridSkeleton } from "@/features/products/components/ProductGridSkeleton/ProductGridSkeleton";
import { ProductsError } from "@/features/products/components/ProductsError/ProductsError";
import { ProductsSection } from "@/features/products/components/ProductsSection/ProductsSection";

export default function Home() {
  return (
    <main>
      <HomeBanner />
      <ProductsSection>
        <ProductsError>
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductGrid />
          </Suspense>
        </ProductsError>
      </ProductsSection>
    </main>
  );
}
