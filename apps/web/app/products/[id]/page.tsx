import { notFound } from "next/navigation";
import { ProductDetail } from "@/features/products/components/ProductDetail/ProductDetail";
import { getProduct } from "@/features/products/products.service";

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const { id } = await params;
  const product = await getProduct(id);
  // Unknown and malformed ids both come back null; notFound() renders not-found.tsx with a 404.
  if (!product) notFound();

  return (
    <main>
      <ProductDetail product={product} />
    </main>
  );
}
