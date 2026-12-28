import adminStyles from "@/features/admin/styles/admin.module.css";
import { CloseWalkInButton } from "@/features/walkIns/components/CloseWalkInButton/CloseWalkInButton";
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

export function WalkInList({ walkIns, servedId, next }: WalkInListProps) {
  if (walkIns.length === 0) return <p className={styles.muted}>{LABELS.noneOpen}</p>;

  return (
    <ul className={styles.list}>
      {walkIns.map((walkIn) => (
        <li key={walkIn.id} className={styles.walkIn}>
          <div className={styles.person}>
            <p className={styles.name}>{walkIn.name}</p>
            <p className={styles.muted}>
              {walkIn.phone} · {LABELS.items(walkIn.itemCount)}
            </p>
          </div>
          <div className={styles.actions}>
            {walkIn.id === servedId ? (
              <p className={styles.current}>{LABELS.current}</p>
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
            <CloseWalkInButton walkIn={walkIn} />
          </div>
        </li>
      ))}
    </ul>
  );
}
