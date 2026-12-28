import { ROUTES } from "@/constants/routes";
import {
  SEARCH_LABELS,
  SEARCH_MAX_LENGTH,
  SEARCH_PARAM,
} from "@/features/products/products.constants";
import styles from "./ProductSearchForm.module.css";

const INPUT_ID = "product-search";

type ProductSearchFormProps = {
  /** The search being shown, so the box keeps it after the page reloads. */
  search?: string;
};

// A plain GET form: the browser itself opens /products?q=…, so it works without JavaScript. Only q is sent,
// so a new search starts at page 1. Not SearchInput: a controlled input needs JavaScript to accept typing.
export function ProductSearchForm({ search }: ProductSearchFormProps) {
  return (
    <form method="get" action={ROUTES.products} role="search" className={styles.form}>
      <label htmlFor={INPUT_ID} className={styles.label}>
        {SEARCH_LABELS.all}
      </label>
      <div className={styles.field}>
        <input
          // A new key per search: React ignores a changed defaultValue on an existing input.
          key={search}
          id={INPUT_ID}
          type="search"
          name={SEARCH_PARAM}
          defaultValue={search}
          maxLength={SEARCH_MAX_LENGTH}
          className={styles.input}
        />
        <button type="submit" className={styles.submit}>
          {SEARCH_LABELS.submit}
        </button>
      </div>
    </form>
  );
}
