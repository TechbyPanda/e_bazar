import styles from "./Avatar.module.css";

type AvatarProps = { name: string; size?: "small" | "large" };

// Decoration: whatever contains it says the name in text or in its label.
export function Avatar({ name, size = "small" }: AvatarProps) {
  // Spreading keeps letters that take two code units, such as emoji, whole.
  const [initial = ""] = [...name];
  return (
    <span className={`${styles.avatar} ${styles[size]}`} aria-hidden="true">
      {initial.toUpperCase()}
    </span>
  );
}
