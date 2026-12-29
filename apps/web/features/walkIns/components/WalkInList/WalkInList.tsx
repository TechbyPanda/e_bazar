import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { Avatar } from "@/features/auth/components/Avatar/Avatar";
import { CloseWalkInButton } from "@/features/walkIns/components/CloseWalkInButton/CloseWalkInButton";
import { describeArrival } from "@/features/walkIns/utils/describeArrival";
import { serveWalkInAction } from "@/features/walkIns/walkIns.actions";
import { WALK_IN_LABELS as LABELS } from "@/features/walkIns/walkIns.constants";
import type { WalkIn } from "@/features/walkIns/walkIns.types";
import styles from "./WalkInList.module.css";

type WalkInListProps = {
  walkIns: WalkIn[];
  servedId: string | undefined;
  /** Where "Serve" goes. */
  next: string;
};

// In the order they came in. The customer being served keeps their place, so nothing jumps around after a switch.
export function WalkInList({ walkIns, servedId, next }: WalkInListProps) {
  if (walkIns.length === 0) return <p className={styles.empty}>{LABELS.noneOpen}</p>;
  const now = new Date();

  return (
    <ul className={styles.list}>
      {walkIns.map((walkIn) => {
        const isServed = walkIn.id === servedId;
        return (
          <li
            key={walkIn.id}
            className={isServed ? `${styles.walkIn} ${styles.served}` : styles.walkIn}
          >
            <div className={styles.heading}>
              <Avatar name={walkIn.name} />
              <h3 className={styles.name}>{walkIn.name}</h3>
              {isServed && <span className={styles.badge}>{LABELS.current}</span>}
            </div>
            <div className={styles.muted}>
              <p>
                {walkIn.phone} · {LABELS.items(walkIn.itemCount)}
              </p>
              <p>{describeArrival(walkIn.openedAt, now)}</p>
            </div>
            <div className={styles.actions}>
              {isServed ? (
                <>
                  <Link href={next} className={adminStyles.primary}>
                    {next === ROUTES.products ? LABELS.addProducts : LABELS.continue}
                  </Link>
                  {walkIn.itemCount > 0 && (
                    <Link href={ROUTES.cart} className={adminStyles.secondary}>
                      {LABELS.openCart}
                    </Link>
                  )}
                </>
              ) : (
                <form action={serveWalkInAction}>
                  <input type="hidden" name="id" value={walkIn.id} />
                  <input type="hidden" name="next" value={next} />
                  <button
                    type="submit"
                    aria-label={LABELS.serveNamed(walkIn.name)}
                    className={adminStyles.primary}
                  >
                    {LABELS.serve}
                  </button>
                </form>
              )}
              <div className={styles.close}>
                <CloseWalkInButton walkIn={walkIn} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
