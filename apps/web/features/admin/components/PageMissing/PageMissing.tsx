import Link from "next/link";
import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import sharedStyles from "@/styles/shared.module.css";

// For a ?page= past the end of a list.
export function PageMissing({ firstPageHref }: { firstPageHref: string }) {
  return (
    <p className={sharedStyles.muted}>
      {ADMIN_LABELS.noPage}{" "}
      <Link href={firstPageHref} className={sharedStyles.link}>
        {ADMIN_LABELS.firstPage}
      </Link>
    </p>
  );
}
