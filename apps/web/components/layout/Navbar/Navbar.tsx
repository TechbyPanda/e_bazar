import Link from "next/link";
import { connection } from "next/server";
import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { findCurrentUser } from "@/features/auth/auth.service";
import { signOutAction } from "@/features/auth/auth.actions";
import { AUTH_LABELS } from "@/features/auth/auth.constants";
import { getCart } from "@/features/cart/cart.service";
import { ORDER_LABELS } from "@/features/orders/orders.constants";
import styles from "./Navbar.module.css";

// The Navbar is on every page, including error pages, so a cart that fails to load must not break it:
// the link still works and the cart page itself shows the failure. null = no badge.
async function getCartCount(): Promise<number | null> {
  try {
    return (await getCart()).itemCount;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function Navbar() {
  // Different for every visitor, so never part of a page built in advance.
  await connection();
  const user = await findCurrentUser();
  const cartCount = user ? await getCartCount() : null;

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
          {user?.role === "ADMIN" && (
            <li>
              <Link href={ROUTES.admin} className={styles.link}>
                {AUTH_LABELS.admin}
              </Link>
            </li>
          )}
          {user ? (
            <>
              <li>
                <Link href={ROUTES.orders} className={styles.link}>
                  {ORDER_LABELS.myOrders}
                </Link>
              </li>
              <li className={styles.userName}>{user.name.split(" ")[0]}</li>
              <li>
                <form action={signOutAction}>
                  <button type="submit" className={styles.link}>
                    {AUTH_LABELS.signOut}
                  </button>
                </form>
              </li>
            </>
          ) : (
            <li>
              <Link href={ROUTES.signIn} className={styles.link}>
                {AUTH_LABELS.signIn}
              </Link>
            </li>
          )}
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
