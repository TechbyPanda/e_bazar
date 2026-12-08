import Link from "next/link";
import { FIRST_PAGE, PAGER_LABELS } from "@/features/products/products.constants";
import { getPageHref } from "@/features/products/utils/getPageHref";
import { ELLIPSIS, getPageItems, type PageItem } from "@/features/products/utils/getPageItems";
import styles from "./Pager.module.css";

type PagerProps = {
  page: number;
  totalPages: number;
};

function PagerItem({ item, page }: { item: PageItem; page: number }) {
  if (item === ELLIPSIS) {
    return <span className={styles.ellipsis}>…</span>;
  }
  if (item === page) {
    return (
      <span aria-current="page" className={`${styles.item} ${styles.current}`}>
        {item}
      </span>
    );
  }
  return (
    <Link href={getPageHref(item)} aria-label={`Page ${item}`} className={styles.item}>
      {item}
    </Link>
  );
}

// Plain links rendered on the server: every page has its own URL and the pager works without JavaScript.
export function Pager({ page, totalPages }: PagerProps) {
  if (totalPages <= FIRST_PAGE) return null;

  const items = getPageItems(page, totalPages);

  return (
    <nav aria-label={PAGER_LABELS.navigation} className={styles.pager}>
      <ul className={styles.list}>
        {page > FIRST_PAGE && (
          <li>
            <Link href={getPageHref(page - 1)} rel="prev" className={styles.step}>
              {PAGER_LABELS.previous}
            </Link>
          </li>
        )}
        {items.map((item, index) => (
          // Two ellipses can appear, so the position keeps their keys unique.
          <li key={item === ELLIPSIS ? `${ELLIPSIS}-${index}` : item}>
            <PagerItem item={item} page={page} />
          </li>
        ))}
        {page < totalPages && (
          <li>
            <Link href={getPageHref(page + 1)} rel="next" className={styles.step}>
              {PAGER_LABELS.next}
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
