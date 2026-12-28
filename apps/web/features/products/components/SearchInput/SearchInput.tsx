import { useId } from "react";
import { SEARCH_LABELS } from "@/features/products/products.constants";
import styles from "./SearchInput.module.css";

type SearchInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  placeholder?: string;
};

// Holds no state: the parent owns the value.
export function SearchInput({ label, value, onChange, onClear, placeholder }: SearchInputProps) {
  const inputId = useId();

  return (
    <div className={styles.search}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <div className={styles.field}>
        <input
          id={inputId}
          type="search"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={styles.input}
        />
        {value !== "" && (
          <button type="button" onClick={onClear} className={styles.clear}>
            {SEARCH_LABELS.clear}
          </button>
        )}
      </div>
    </div>
  );
}
