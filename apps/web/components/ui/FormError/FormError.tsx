import styles from "./FormError.module.css";

// Announced by screen readers when it appears. Renders nothing without a message.
export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className={styles.error}>
      {message}
    </p>
  );
}
