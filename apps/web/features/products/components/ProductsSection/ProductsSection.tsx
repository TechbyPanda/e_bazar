import styles from "./ProductsSection.module.css";

// id="products" is the target of the banner's "Start shopping" link.
export function ProductsSection({ children }: { children: React.ReactNode }) {
  return (
    <section id="products" className={styles.section} aria-labelledby="products-title">
      <h2 id="products-title" className={styles.title}>
        Latest products
      </h2>
      {children}
    </section>
  );
}
