import { TextField } from "@/components/ui/TextField/TextField";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/features/auth/auth.constants";
import { STAFF_LABELS as LABELS } from "@/features/staff/staff.constants";
import { suggestPassword } from "@/features/staff/utils/suggestPassword";
import styles from "./PasswordField.module.css";

type PasswordFieldProps = {
  label: string;
  value: string;
  onChange: (password: string) => void;
};

// Visible on purpose: the admin chooses it for someone else and has to pass it on.
export function PasswordField({ label, value, onChange }: PasswordFieldProps) {
  return (
    <div className={styles.field}>
      <TextField
        label={label}
        hint={LABELS.passwordHint}
        name="password"
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        minLength={PASSWORD_MIN_LENGTH}
        maxLength={PASSWORD_MAX_LENGTH}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
      />
      <button
        type="button"
        className={adminStyles.secondary}
        onClick={() => onChange(suggestPassword())}
      >
        {LABELS.suggestPassword}
      </button>
    </div>
  );
}
