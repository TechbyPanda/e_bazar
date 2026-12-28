import { ROUTES } from "@/constants/routes";
import { FIRST_PAGE, PRODUCTS_SECTION_ID } from "@/features/products/products.constants";

/** The link to a page of products on `basePath`. Page 1 has no `?page`: one URL per page. */
export function getPageHref(page: number, basePath: string): string {
  const query = page === FIRST_PAGE ? "" : `?page=${page}`;
  const hash = basePath === ROUTES.home ? `#${PRODUCTS_SECTION_ID}` : "";
  return `${basePath}${query}${hash}`;
}
