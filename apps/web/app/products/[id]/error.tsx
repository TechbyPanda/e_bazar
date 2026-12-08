"use client";

import { ProductDetailError } from "@/features/products/components/ProductDetailError/ProductDetailError";

// Error boundaries must be Client Components. retry re-fetches and re-renders this route segment.
export default function Error({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main>
      <ProductDetailError onRetry={retry} />
    </main>
  );
}
