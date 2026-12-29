import { PRODUCTS_SECTION_ID } from "@/constants/routes";
import styles from "./ProductsSection.module.css";

// 1 when the section is the page's main heading (no banner above it), 2 when it sits under one.
type HeadingLevel = 1 | 2;

type ProductsSectionProps = {
  title: string;
  headingLevel?: HeadingLevel;
  children: React.ReactNode;
};

export function ProductsSection({ title, headingLevel = 2, children }: ProductsSectionProps) {
  const Heading = headingLevel === 1 ? "h1" : "h2";

  return (
    <section id={PRODUCTS_SECTION_ID} className={styles.section} aria-labelledby="products-title">
      <Heading id="products-title" className={styles.title}>
        {title}
      </Heading>
      {children}
    </section>
  );
}
