import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { PRODUCT_NOT_FOUND_LABELS } from "@/features/products/products.constants";
import { FIRST_PAGE } from "@/constants/paging";
import { getPageHref } from "@/lib/getPageHref";
import styles from "./ProductNotFound.module.css";

export function ProductNotFound() {
  return (
    <section className={styles.notFound}>
      <h1 className={styles.title}>{PRODUCT_NOT_FOUND_LABELS.title}</h1>
      <p className={styles.message}>{PRODUCT_NOT_FOUND_LABELS.message}</p>
      <Link href={getPageHref(FIRST_PAGE, ROUTES.home)} className={styles.back}>
        {PRODUCT_NOT_FOUND_LABELS.back}
      </Link>
    </section>
  );
}
