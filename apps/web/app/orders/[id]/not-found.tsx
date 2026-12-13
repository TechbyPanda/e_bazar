import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { ORDER_LABELS } from "@/features/orders/orders.constants";
import styles from "./not-found.module.css";

export default function OrderNotFound() {
  return (
    <main className={styles.notFound}>
      <h1 className={styles.title}>{ORDER_LABELS.notFoundTitle}</h1>
      <p className={styles.message}>{ORDER_LABELS.notFoundMessage}</p>
      <Link href={ROUTES.home} className={styles.back}>
        {ORDER_LABELS.continueShopping}
      </Link>
    </main>
  );
}
