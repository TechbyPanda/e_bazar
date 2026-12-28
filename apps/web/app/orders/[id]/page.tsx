import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { requireSignIn } from "@/features/auth/auth.service";
import { OrderPlaced } from "@/features/orders/components/OrderPlaced/OrderPlaced";
import { getOrder } from "@/features/orders/orders.service";

export const metadata: Metadata = { title: "Order placed" };

export default async function OrderPage({ params }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  await requireSignIn(ROUTES.order(id));
  const order = await getOrder(id);
  if (!order) notFound();

  return (
    <main>
      <OrderPlaced order={order} />
    </main>
  );
}
