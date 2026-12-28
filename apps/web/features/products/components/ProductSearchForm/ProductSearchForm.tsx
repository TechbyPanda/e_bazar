"use client";

import { useRef, type FormEvent } from "react";
import { ROUTES } from "@/constants/routes";
import { SearchInput } from "@/features/products/components/SearchInput/SearchInput";
import { useProductSearch } from "@/features/products/hooks/useProductSearch";
import { useSlashToFocus } from "@/features/products/hooks/useSlashToFocus";
import {
  SEARCH_LABELS,
  SEARCH_MAX_LENGTH,
  SEARCH_PARAM,
} from "@/features/products/products.constants";
import styles from "./ProductSearchForm.module.css";

type ProductSearchFormProps = {
  /** The search the page is showing. */
  search?: string;
};

// Without JavaScript this is a plain GET form: the Search button opens /products?q=… by itself.
export function ProductSearchForm({ search = "" }: ProductSearchFormProps) {
  const { text, setText, searchFor, isSearching } = useProductSearch(search);
  const inputRef = useRef<HTMLInputElement>(null);
  useSlashToFocus(inputRef);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    searchFor(text);
  }

  // The Clear button disappears when clicked, so focus would be lost without this.
  function handleClear() {
    searchFor("");
    inputRef.current?.focus();
  }

  return (
    <form
      method="get"
      action={ROUTES.products}
      role="search"
      onSubmit={handleSubmit}
      className={styles.form}
    >
      <div className={styles.input}>
        <SearchInput
          ref={inputRef}
          name={SEARCH_PARAM}
          label={SEARCH_LABELS.input}
          maxLength={SEARCH_MAX_LENGTH}
          value={text}
          onChange={setText}
          onClear={handleClear}
        />
      </div>
      <button type="submit" className={styles.submit}>
        {isSearching ? SEARCH_LABELS.searching : SEARCH_LABELS.submit}
      </button>
    </form>
  );
}
