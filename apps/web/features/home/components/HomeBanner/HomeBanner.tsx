import { PRODUCTS_SECTION_ID } from "@/constants/routes";
import styles from "./HomeBanner.module.css";

export function HomeBanner() {
  return (
    <section className={styles.banner} aria-labelledby="home-banner-title">
      <h1 id="home-banner-title" className={styles.title}>
        Shop from sellers across India
      </h1>
      <p className={styles.text}>Thousands of products from trusted local sellers.</p>
      <a href={`#${PRODUCTS_SECTION_ID}`} className={styles.cta}>
        Start shopping
      </a>
    </section>
  );
}
