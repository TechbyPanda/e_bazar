import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { getAuthHref } from "@/features/auth/utils/getAuthHref";
import { fetchApiFile, passFileOn } from "@/lib/apiFile";

async function fetchInvoice(id: string): Promise<Response | null> {
  try {
    return await fetchApiFile(`/orders/${encodeURIComponent(id)}/invoice`);
  } catch (error) {
    console.error(error);
    return null;
  }
}

// The browser never calls the API, so the PDF passes through here. A problem leads back to the order, not to an empty
// tab: that page says what went wrong, or that there is no such order.
export async function GET(_request: Request, { params }: RouteContext<"/orders/[id]/invoice">) {
  const { id } = await params;
  const file = await fetchInvoice(id);
  if (file?.ok) return passFileOn(file);
  if (file?.status === 401) redirect(getAuthHref(ROUTES.signIn, ROUTES.order(id)));
  redirect(`${ROUTES.order(id)}?invoice=failed`);
}
