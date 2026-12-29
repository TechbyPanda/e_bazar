"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import { COUPON_LABELS } from "@/features/discounts/discounts.constants";
import { GIFT_CARD_LABELS } from "@/features/giftCards/giftCards.constants";
import styles from "./AdminNav.module.css";

const LINKS: { href: string; label: string }[] = [
  { href: ROUTES.admin, label: ADMIN_LABELS.overview },
  { href: ROUTES.adminProducts, label: ADMIN_LABELS.products },
  { href: ROUTES.adminOrders, label: ADMIN_LABELS.orders },
  { href: ROUTES.adminCoupons, label: COUPON_LABELS.title },
  { href: ROUTES.adminGiftCards, label: GIFT_CARD_LABELS.title },
  { href: ROUTES.adminCustomers, label: ADMIN_LABELS.customers },
  { href: ROUTES.adminStores, label: ADMIN_LABELS.stores },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label={ADMIN_LABELS.navigation} className={styles.nav}>
      <ul className={styles.list}>
        {LINKS.map(({ href, label }) => {
          // The overview's path starts every other one, so it only matches exactly.
          const isCurrent =
            pathname === href || (href !== ROUTES.admin && pathname.startsWith(`${href}/`));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={styles.link}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
