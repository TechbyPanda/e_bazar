import { ROUTES } from "@/constants/routes";
import { FIRST_PAGE, PRODUCTS_SECTION_ID } from "@/features/products/products.constants";

/** The home page at a page of products, landing on the grid. Page 1 has no `?page`: one URL per page. */
export function getPageHref(page: number): string {
  const query = page === FIRST_PAGE ? "" : `?page=${page}`;
  return `${ROUTES.home}${query}#${PRODUCTS_SECTION_ID}`;
}
