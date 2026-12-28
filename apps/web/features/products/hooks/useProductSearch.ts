import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { ROUTES } from "@/constants/routes";
import { FIRST_PAGE, SEARCH_DELAY_MS, SEARCH_PARAM } from "@/features/products/products.constants";
import { getPageHref } from "@/features/products/utils/getPageHref";
import { parseSearchParam } from "@/features/products/utils/parseSearchParam";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";

function toSearch(text: string) {
  return parseSearchParam(text) ?? "";
}

/**
 * Searches while the shopper types: once `text` settles, /products?q=… replaces the current URL and the server
 * sends the results. `urlSearch` is the search the page is showing ("" for none).
 */
export function useProductSearch(urlSearch: string) {
  const router = useRouter();
  const [isSearching, startSearching] = useTransition();
  const [text, setText] = useState(urlSearch);
  const [requestedSearch, setRequestedSearch] = useState(urlSearch);
  const [lastUrlSearch, setLastUrlSearch] = useState(urlSearch);
  const settledText = useDebouncedValue(text, SEARCH_DELAY_MS);

  // The page moved to a search this box didn't ask for (Back, the navbar link): show that one. Our own
  // results arriving must not touch the box, or they would undo letters typed in the meantime.
  if (urlSearch !== lastUrlSearch) {
    setLastUrlSearch(urlSearch);
    if (urlSearch !== requestedSearch && !isSearching) {
      setRequestedSearch(urlSearch);
      setText(urlSearch);
    }
  }

  // The router drops a navigation when a newer one starts, so an old slow answer can't replace a newer one.
  const searchFor = useCallback(
    (newText: string) => {
      const search = toSearch(newText);
      setText(newText);
      setRequestedSearch(search);
      startSearching(() => {
        router.replace(getPageHref(FIRST_PAGE, ROUTES.products, { [SEARCH_PARAM]: search }), {
          scroll: false,
        });
      });
    },
    [router],
  );

  useEffect(() => {
    const isStillTyping = settledText !== text;
    if (isStillTyping || toSearch(settledText) === requestedSearch) return;
    searchFor(settledText);
  }, [settledText, text, requestedSearch, searchFor]);

  return { text, setText, searchFor, isSearching };
}
