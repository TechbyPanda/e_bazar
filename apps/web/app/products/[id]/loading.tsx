import { ProductDetailSkeleton } from "@/features/products/components/ProductDetailSkeleton/ProductDetailSkeleton";

// Streams the page: an unknown id then answers 200 with the not-found page and noindex (a soft 404),
// chosen in M12 T7 over a real 404 with no loading state.
export default function Loading() {
  return (
    <main>
      <ProductDetailSkeleton />
    </main>
  );
}
