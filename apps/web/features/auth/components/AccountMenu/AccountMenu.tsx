"use client";

import Link from "next/link";
import { useRef } from "react";
import { ROUTES } from "@/constants/routes";
import { signOutAction } from "@/features/auth/auth.actions";
import { AUTH_LABELS } from "@/features/auth/auth.constants";
import type { CurrentUser } from "@/features/auth/auth.types";
import { Avatar } from "@/features/auth/components/Avatar/Avatar";
import { getOrdersTitle } from "@/features/orders/orders.constants";
import styles from "./AccountMenu.module.css";

const MENU_ID = "account-menu";

type AccountMenuProps = { user: Pick<CurrentUser, "name" | "email" | "role"> };

// The browser's own popover: it opens without our JavaScript, closes on Escape or a click outside, and gives the
// focus back to the button.
export function AccountMenu({ user }: AccountMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const links = [
    { href: ROUTES.profile, label: AUTH_LABELS.profile },
    { href: ROUTES.orders, label: getOrdersTitle(user.role) },
  ];

  return (
    <>
      <button
        type="button"
        popoverTarget={MENU_ID}
        aria-label={AUTH_LABELS.accountMenu(user.name)}
        className={styles.trigger}
      >
        <Avatar name={user.name} />
      </button>
      <div ref={menuRef} id={MENU_ID} popover="auto" className={styles.menu}>
        <div className={styles.account}>
          <p className={styles.name}>{user.name}</p>
          <p className={styles.email}>{user.email}</p>
        </div>
        <ul className={styles.list}>
          {links.map(({ href, label }) => (
            <li key={href}>
              {/* The header stays when the page changes, so the menu has to be closed by hand. */}
              <Link
                href={href}
                className={styles.item}
                onClick={() => menuRef.current?.hidePopover()}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <form action={signOutAction} className={styles.signOut}>
          <button type="submit" className={styles.item}>
            {AUTH_LABELS.signOut}
          </button>
        </form>
      </div>
    </>
  );
}
