const ID_PATTERN = /^[a-f\d]{24}$/;

/** Whether `text` looks like one of the API's ids. It says nothing about whether the thing exists. */
export function isId(text: string): boolean {
  return ID_PATTERN.test(text);
}
