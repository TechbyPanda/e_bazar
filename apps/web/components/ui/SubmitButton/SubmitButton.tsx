import styles from "./SubmitButton.module.css";

type SubmitButtonProps = {
  label: string;
  pendingLabel: string;
  isPending: boolean;
};

export function SubmitButton({ label, pendingLabel, isPending }: SubmitButtonProps) {
  return (
    <button type="submit" className={styles.button} disabled={isPending}>
      {isPending ? pendingLabel : label}
    </button>
  );
}
