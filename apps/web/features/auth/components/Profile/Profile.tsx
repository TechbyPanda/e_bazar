import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { signOutAction } from "@/features/auth/auth.actions";
import { AUTH_LABELS } from "@/features/auth/auth.constants";
import type { CurrentUser } from "@/features/auth/auth.types";
import { Avatar } from "@/features/auth/components/Avatar/Avatar";
import { canSeeReports } from "@/features/auth/utils/roles";
import { getOrdersTitle } from "@/features/orders/orders.constants";
import styles from "./Profile.module.css";

export function Profile({ user }: { user: CurrentUser }) {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{AUTH_LABELS.profile}</h1>
      <div className={styles.person}>
        <Avatar name={user.name} size="large" />
        <div className={styles.details}>
          <p className={styles.name}>{user.name}</p>
          <p className={styles.muted}>{user.email}</p>
        </div>
      </div>
      <ul className={styles.links}>
        {user.role === "ADMIN" && (
          <li>
            <Link href={ROUTES.admin} className={styles.card}>
              <span className={styles.cardTitle}>{AUTH_LABELS.adminDashboard}</span>
              <span className={styles.muted}>{AUTH_LABELS.adminDashboardHint}</span>
            </Link>
          </li>
        )}
        {canSeeReports(user.role) && (
          <li>
            <Link href={ROUTES.analytics} className={styles.card}>
              <span className={styles.cardTitle}>{AUTH_LABELS.salesReports}</span>
              <span className={styles.muted}>{AUTH_LABELS.salesReportsHint}</span>
            </Link>
          </li>
        )}
        <li>
          <Link href={ROUTES.orders} className={styles.card}>
            <span className={styles.cardTitle}>{getOrdersTitle(user.role)}</span>
            <span className={styles.muted}>
              {user.role === "STORE_STAFF" ? AUTH_LABELS.storeOrdersHint : AUTH_LABELS.ordersHint}
            </span>
          </Link>
        </li>
      </ul>
      <form action={signOutAction}>
        <button type="submit" className={styles.signOut}>
          {AUTH_LABELS.signOut}
        </button>
      </form>
    </main>
  );
}
