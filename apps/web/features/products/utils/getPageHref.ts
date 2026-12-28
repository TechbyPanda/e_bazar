import { ROUTES } from "@/constants/routes";
import {
  FIRST_PAGE,
  PRODUCTS_SECTION_ID,
  SEARCH_PARAM,
} from "@/features/products/products.constants";

/** The link to a page of products on `basePath`. Page 1 has no `?page`: one URL per page. */
export function getPageHref(page: number, basePath: string, search?: string): string {
  const params = new URLSearchParams();
  if (search) params.set(SEARCH_PARAM, search);
  if (page !== FIRST_PAGE) params.set("page", String(page));

  const query = params.size > 0 ? `?${params}` : "";
  const hash = basePath === ROUTES.home ? `#${PRODUCTS_SECTION_ID}` : "";
  return `${basePath}${query}${hash}`;
}
