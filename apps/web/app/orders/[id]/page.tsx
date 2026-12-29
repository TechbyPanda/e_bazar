import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { requireSignIn } from "@/features/auth/auth.service";
import { SingleOrder } from "@/features/orders/components/SingleOrder/SingleOrder";
import { getOrder } from "@/features/orders/orders.service";

export const metadata: Metadata = { title: "Your order" };

export default async function OrderPage({ params, searchParams }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  await requireSignIn(ROUTES.order(id));
  const order = await getOrder(id);
  if (!order) notFound();
  const { invoice, payment } = await searchParams;

  return (
    <main>
      <SingleOrder
        order={order}
        invoiceFailed={invoice === "failed"}
        paymentFailed={payment === "failed"}
      />
    </main>
  );
}
