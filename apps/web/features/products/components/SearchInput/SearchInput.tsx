import { useId, type KeyboardEvent, type Ref } from "react";
import { SEARCH_LABELS } from "@/features/products/products.constants";
import styles from "./SearchInput.module.css";

type SearchInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  /** The field's name when it is sent with a form. */
  name?: string;
  maxLength?: number;
  /** The input element, so the parent can focus it. */
  ref?: Ref<HTMLInputElement>;
};

// Holds no state: the parent owns the value.
export function SearchInput({
  label,
  value,
  onChange,
  onClear,
  name,
  maxLength,
  ref,
}: SearchInputProps) {
  const inputId = useId();

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Escape") return;
    // Some browsers clear a search box on Escape themselves, others don't: do it once, everywhere.
    event.preventDefault();
    onClear();
  }

  return (
    <div className={styles.search}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <div className={styles.field}>
        <input
          ref={ref}
          id={inputId}
          type="search"
          name={name}
          maxLength={maxLength}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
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
