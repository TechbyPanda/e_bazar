import { PAYMENT_LABELS, PAYMENT_METHOD_TEXTS } from "@/features/payments/payments.constants";
import type { PaymentMethod } from "@/features/payments/payments.types";
import styles from "./PaymentPicker.module.css";

type PaymentPickerProps = {
  methods: PaymentMethod[];
  value: PaymentMethod | undefined;
  onChange: (method: PaymentMethod) => void;
};

export function PaymentPicker({ methods, value, onChange }: PaymentPickerProps) {
  return (
    <fieldset className={styles.picker}>
      <legend className={styles.legend}>{PAYMENT_LABELS.choose}</legend>
      {methods.map((method) => (
        <label key={method} className={styles.option}>
          <input
            type="radio"
            name="paymentMethod"
            value={method}
            checked={method === value}
            onChange={() => onChange(method)}
          />
          <span>
            <span className={styles.name}>{PAYMENT_METHOD_TEXTS[method].name}</span>
            <span className={styles.hint}>{PAYMENT_METHOD_TEXTS[method].hint}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
