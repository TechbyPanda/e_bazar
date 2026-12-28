import Link from "next/link";
import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { getCart } from "@/features/cart/cart.service";
import styles from "./Navbar.module.css";

// The Navbar is on every page, including error pages, so a cart that fails to load must not break it:
// the link still works and the cart page itself shows the failure. null = count unknown, no badge.
async function getCartCount(): Promise<number | null> {
  try {
    return (await getCart()).itemCount;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function Navbar() {
  const cartCount = await getCartCount();

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Main">
        <Link href={ROUTES.home} className={styles.logo}>
          <span aria-hidden="true">🏬</span> {APP_NAME}
        </Link>
        <ul className={styles.links}>
          <li>
            <Link href={ROUTES.products} className={styles.link}>
              Products
            </Link>
          </li>
          <li>
            <Link href={ROUTES.signIn} className={styles.link}>
              Sign in
            </Link>
          </li>
          <li>
            <Link
              href={ROUTES.cart}
              className={styles.link}
              aria-label={cartCount === null ? "Cart" : `Cart, ${cartCount} items`}
            >
              Cart
              {cartCount !== null && (
                <span className={styles.badge} aria-hidden="true">
                  {cartCount}
                </span>
              )}
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
