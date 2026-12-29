import { ROUTES } from "@/constants/routes";
import { countAdminOrders } from "@/features/admin/admin.service";
import { toOrderSource } from "@/features/admin/utils/parseSourceParam";
import type { OrderStatus } from "@/features/orders/orders.types";
import { FIRST_PAGE } from "@/features/products/products.constants";
import { getPageHref } from "@/features/products/utils/getPageHref";
import { ExportOrders } from "./ExportOrders";

type ExportOrdersButtonProps = {
  status?: OrderStatus | undefined;
  source?: string | undefined;
};

/** Exports the orders that the filters show, on every page. */
export async function ExportOrdersButton({ status, source }: ExportOrdersButtonProps) {
  const total = await countAdminOrders({ status, ...toOrderSource(source) });
  const href = getPageHref(FIRST_PAGE, ROUTES.adminOrdersExport, { status, source });
  return <ExportOrders href={href} total={total} />;
}
