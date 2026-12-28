import { notFound } from "next/navigation";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton/AddToCartButton";
import { ProductDetail } from "@/features/products/components/ProductDetail/ProductDetail";
import { findServedWalkIn } from "@/features/walkIns/walkIns.service";
import { getProduct } from "@/features/products/products.service";

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const { id } = await params;
  const [product, walkIn] = await Promise.all([getProduct(id), findServedWalkIn()]);
  // Unknown and malformed ids both come back null; notFound() renders not-found.tsx with a 404.
  if (!product) notFound();

  return (
    <main>
      <ProductDetail
        product={product}
        actions={
          <AddToCartButton
            productId={product.id}
            isOutOfStock={product.stock === 0}
            customerName={walkIn?.name}
          />
        }
      />
    </main>
  );
}
