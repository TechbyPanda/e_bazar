import type { ComponentProps } from "react";
import { FieldShell, type FieldProps } from "@/components/ui/FieldShell/FieldShell";

type TextAreaFieldProps = FieldProps & Omit<ComponentProps<"textarea">, "id" | "className">;

export function TextAreaField({ label, hint, error, ...textAreaProps }: TextAreaFieldProps) {
  return (
    <FieldShell label={label} hint={hint} error={error}>
      {(control) => <textarea {...textAreaProps} {...control} />}
    </FieldShell>
  );
}
