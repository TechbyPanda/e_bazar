import Link from "next/link";
import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import adminStyles from "@/features/admin/styles/admin.module.css";

// For a ?page= past the end of a list.
export function PageMissing({ firstPageHref }: { firstPageHref: string }) {
  return (
    <p className={adminStyles.muted}>
      {ADMIN_LABELS.noPage}{" "}
      <Link href={firstPageHref} className={adminStyles.link}>
        {ADMIN_LABELS.firstPage}
      </Link>
    </p>
  );
}
