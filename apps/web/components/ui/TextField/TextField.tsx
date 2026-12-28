import type { ComponentProps } from "react";
import { FieldShell, type FieldProps } from "@/components/ui/FieldShell/FieldShell";

type TextFieldProps = FieldProps & Omit<ComponentProps<"input">, "id" | "className">;

export function TextField({ label, hint, error, ...inputProps }: TextFieldProps) {
  return (
    <FieldShell label={label} hint={hint} error={error}>
      {(control) => <input {...inputProps} {...control} />}
    </FieldShell>
  );
}
