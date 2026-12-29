import { startTransition, type FormEvent } from "react";

/**
 * For `onSubmit` of a form that also has `action={formAction}`. React empties a form after its action, which also undoes
 * a radio or checkbox that is kept in state: the page then shows one choice and sends another. Calling the action
 * ourselves leaves the form as it is. Without JavaScript, the browser still uses `action`.
 */
export function submitWithoutReset(
  event: FormEvent<HTMLFormElement>,
  formAction: (formData: FormData) => void,
): void {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  startTransition(() => formAction(formData));
}
