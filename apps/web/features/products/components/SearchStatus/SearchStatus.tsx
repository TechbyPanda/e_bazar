import { SEARCH_LABELS } from "@/features/products/products.constants";
import hiddenStyles from "@/features/products/styles/visuallyHidden.module.css";

type SearchStatusProps = {
  count: number;
};

// Screen readers announce changes inside role="status" (a polite live region). Keep it always rendered:
// a region that appears together with its text is often not announced.
export function SearchStatus({ count }: SearchStatusProps) {
  return (
    <p role="status" className={hiddenStyles.visuallyHidden}>
      {SEARCH_LABELS.found(count)}
    </p>
  );
}
