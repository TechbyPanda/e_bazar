import { ROUTES } from "@/constants/routes";
import { ProductGrid } from "@/features/products/components/ProductGrid/ProductGrid";
import { ProductsSection } from "@/features/products/components/ProductsSection/ProductsSection";
import { FIRST_PAGE, PRODUCTS_SECTION_TITLES } from "@/features/products/products.constants";

export default function ProductsPage() {
  return (
    <main>
      <ProductsSection title={PRODUCTS_SECTION_TITLES.all} headingLevel={1}>
        <ProductGrid page={FIRST_PAGE} basePath={ROUTES.products} />
      </ProductsSection>
    </main>
  );
}
