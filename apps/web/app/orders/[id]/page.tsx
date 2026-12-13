import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderPlaced } from "@/features/orders/components/OrderPlaced/OrderPlaced";
import { getOrder } from "@/features/orders/orders.service";

export const metadata: Metadata = { title: "Order placed · e_bazar" };

export default async function OrderPage({ params }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  return (
    <main>
      <OrderPlaced order={order} />
    </main>
  );
}
