import Link from "next/link";
import { useEffect, useState } from "react";
import type { Toast } from "./toastReducer";
import styles from "./Toast.module.css";

export const TOAST_DURATION_MS = 6000;

type ToastMessageProps = {
  toast: Toast;
  onRemove: (id: number) => void;
};

export function ToastMessage({ toast, onRemove }: ToastMessageProps) {
  const { id, message, link } = toast;
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  // Nothing disappears while someone reads it or is about to click it.
  const isPaused = isHovered || isFocused;

  useEffect(() => {
    if (isPaused) return;
    const timer = setTimeout(() => onRemove(id), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [isPaused, id, onRemove]);

  return (
    <li
      className={styles.toast}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
    >
      <p className={styles.message}>{message}</p>
      {link && (
        <Link href={link.href} className={styles.link} onClick={() => onRemove(id)}>
          {link.label}
        </Link>
      )}
      <button
        type="button"
        aria-label="Close message"
        className={styles.close}
        onClick={() => onRemove(id)}
      >
        ×
      </button>
    </li>
  );
}
