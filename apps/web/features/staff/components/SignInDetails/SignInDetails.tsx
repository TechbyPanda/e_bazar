import { CopyButton } from "@/components/ui/CopyButton/CopyButton";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { AUTH_LABELS } from "@/features/auth/auth.constants";
import { STAFF_LABELS as LABELS } from "@/features/staff/staff.constants";
import styles from "./SignInDetails.module.css";

type SignInDetailsProps = {
  title: string;
  email: string;
  password: string;
};

// The only time a password is shown: the API keeps just a hash of it.
export function SignInDetails({ title, email, password }: SignInDetailsProps) {
  return (
    <div className={styles.details}>
      <p role="status" className={adminStyles.done}>
        {title}
      </p>
      <dl className={styles.list}>
        <dt>{AUTH_LABELS.email}</dt>
        <dd>{email}</dd>
        <dt>{AUTH_LABELS.password}</dt>
        <dd>{password}</dd>
      </dl>
      <p className={adminStyles.muted}>{LABELS.showOnce}</p>
      <CopyButton
        label={LABELS.copyDetails}
        text={`${AUTH_LABELS.email}: ${email}\n${AUTH_LABELS.password}: ${password}`}
      />
    </div>
  );
}
