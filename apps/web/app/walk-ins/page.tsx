import type { Metadata } from "next";
import { ROUTES } from "@/constants/routes";
import { getSafePath } from "@/features/auth/utils/getSafePath";
import { WalkInForm } from "@/features/walkIns/components/WalkInForm/WalkInForm";
import { WalkInList } from "@/features/walkIns/components/WalkInList/WalkInList";
import { WALK_IN_LABELS as LABELS } from "@/features/walkIns/walkIns.constants";
import { getWalkIns, requireStaffPage } from "@/features/walkIns/walkIns.service";
import { getWalkInId } from "@/lib/session";
import styles from "./walk-ins.module.css";

export const metadata: Metadata = { title: LABELS.title };

export default async function WalkInsPage({ searchParams }: PageProps<"/walk-ins">) {
  await requireStaffPage(ROUTES.walkIns);
  const { next } = await searchParams;
  const [walkIns, servedId] = await Promise.all([getWalkIns(), getWalkInId()]);
  // Sent here from a product, the cart or checkout: go back there. Otherwise start with the products.
  const returnTo = next ? getSafePath(next) : ROUTES.products;

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{LABELS.title}</h1>
      {next && <p className={styles.notice}>{LABELS.chooseFirst}</p>}
      <div className={styles.layout}>
        <section className={styles.card} aria-labelledby="new-walk-in">
          <h2 id="new-walk-in" className={styles.subtitle}>
            {LABELS.newWalkIn}
          </h2>
          <WalkInForm next={returnTo} />
        </section>
        <section className={styles.section} aria-labelledby="open-walk-ins">
          <h2 id="open-walk-ins" className={styles.subtitle}>
            {LABELS.open(walkIns.length)}
          </h2>
          <WalkInList walkIns={walkIns} servedId={servedId} next={returnTo} />
        </section>
      </div>
    </main>
  );
}
