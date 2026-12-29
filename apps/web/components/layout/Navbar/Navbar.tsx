import Link from "next/link";
import { connection } from "next/server";
import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { findCurrentUser } from "@/features/auth/auth.service";
import { AUTH_LABELS } from "@/features/auth/auth.constants";
import { AccountMenu } from "@/features/auth/components/AccountMenu/AccountMenu";
import { findWalkIns } from "@/features/walkIns/walkIns.service";
import { WalkInBar } from "@/features/walkIns/components/WalkInBar/WalkInBar";
import { getCart } from "@/features/cart/cart.service";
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

// Read out by screen readers in place of the badge.
function getCartLabel(count: number | null): string {
  if (count === null) return "Cart";
  return `Cart, ${count} ${count === 1 ? "item" : "items"}`;
}

export async function Navbar() {
  // Different for every visitor, so never part of a page built in advance.
  await connection();
  const user = await findCurrentUser();
  const isStaff = user?.role === "STORE_STAFF";
  const { served, others } = await findWalkIns();
  // Staff have no cart of their own, only the one of the customer they are serving.
  const hasCart = isStaff ? served !== null : user !== null;
  const cartCount = hasCart ? await getCartCount() : null;

  return (
    <>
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
            {/* A guest has no cart yet: "Add to cart" asks them to sign in first. */}
            {user && (
              <li>
                <Link
                  href={ROUTES.cart}
                  className={styles.link}
                  aria-label={getCartLabel(cartCount)}
                >
                  Cart
                  {/* No badge for an empty cart, or when the count couldn't be loaded. */}
                  {!!cartCount && (
                    <span className={styles.badge} aria-hidden="true">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </li>
            )}
            <li>
              {user ? (
                <AccountMenu user={{ name: user.name, email: user.email, role: user.role }} />
              ) : (
                <Link href={ROUTES.signIn} className={styles.link}>
                  {AUTH_LABELS.signIn}
                </Link>
              )}
            </li>
          </ul>
        </nav>
      </header>
      {isStaff && <WalkInBar walkIn={served} others={others} />}
    </>
  );
}
