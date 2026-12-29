import { ROUTES } from "@/constants/routes";
import { PRODUCTS_SECTION_ID } from "@/constants/routes";
import { FIRST_PAGE } from "@/constants/paging";

/** What the list is narrowed to, by name in the URL: { q: "shoe" }. Empty values are left out. */
export type ListQuery = Record<string, string | undefined>;

/** The link to a page of a list on `basePath`. Page 1 has no `?page`: one URL per page. */
export function getPageHref(page: number, basePath: string, query: ListQuery = {}): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value) params.set(name, value);
  }
  if (page !== FIRST_PAGE) params.set("page", String(page));

  const queryText = params.size > 0 ? `?${params}` : "";
  const hash = basePath === ROUTES.home ? `#${PRODUCTS_SECTION_ID}` : "";
  return `${basePath}${queryText}${hash}`;
}
