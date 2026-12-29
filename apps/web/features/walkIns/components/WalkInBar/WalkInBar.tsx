"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { SwitchMenu } from "@/features/walkIns/components/SwitchMenu/SwitchMenu";
import { WALK_IN_LABELS as LABELS } from "@/features/walkIns/walkIns.constants";
import type { WalkIn } from "@/features/walkIns/walkIns.types";
import styles from "./WalkInBar.module.css";

type WalkInBarProps = {
  /** The customer being served; null: nobody. */
  walkIn: WalkIn | null;
  /** Everyone else who is waiting. */
  others: WalkIn[];
};

// Under the header, for store staff only: whose cart they are filling matters on every page. Not on the walk-ins page,
// which shows the same and more.
export function WalkInBar({ walkIn, others }: WalkInBarProps) {
  if (usePathname() === ROUTES.walkIns) return null;

  return (
    <section className={styles.bar} aria-label={LABELS.title}>
      {walkIn ? (
        <>
          <p className={styles.who}>
            {LABELS.serving} <strong>{walkIn.name}</strong>
          </p>
          <SwitchMenu others={others} />
        </>
      ) : (
        <>
          <p className={styles.who}>{LABELS.nobody}</p>
          <Link href={ROUTES.walkIns} className={styles.link}>
            {others.length > 0 ? LABELS.choose : LABELS.newWalkIn}
          </Link>
        </>
      )}
    </section>
  );
}
