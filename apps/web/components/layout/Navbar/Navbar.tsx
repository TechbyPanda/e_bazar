import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import styles from "./Navbar.module.css";

// Placeholder until the cart milestone provides the real count.
const PLACEHOLDER_CART_COUNT = 0;

export function Navbar() {
  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Main">
        <Link href={ROUTES.home} className={styles.logo}>
          e_bazar
        </Link>
        <ul className={styles.links}>
          <li>
            <Link href={ROUTES.signIn} className={styles.link}>
              Sign in
            </Link>
          </li>
          <li>
            <Link
              href={ROUTES.cart}
              className={styles.link}
              aria-label={`Cart, ${PLACEHOLDER_CART_COUNT} items`}
            >
              Cart
              <span className={styles.badge} aria-hidden="true">
                {PLACEHOLDER_CART_COUNT}
              </span>
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
