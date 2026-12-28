import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { WALK_IN_LABELS as LABELS } from "@/features/walkIns/walkIns.constants";
import type { WalkIn } from "@/features/walkIns/walkIns.types";
import styles from "./WalkInBar.module.css";

// Under the header, for store staff only: whose cart they are filling matters on every page.
export function WalkInBar({ walkIn }: { walkIn: WalkIn | null }) {
  return (
    <section className={styles.bar} aria-label={LABELS.title}>
      <p className={styles.who}>
        {walkIn ? (
          <>
            {LABELS.serving} <strong>{walkIn.name}</strong>
          </>
        ) : (
          LABELS.nobody
        )}
      </p>
      <Link href={ROUTES.walkIns} className={styles.link}>
        {walkIn ? LABELS.change : LABELS.newWalkIn}
      </Link>
    </section>
  );
}
