/** Text that a regular expression matches literally: "a.*" finds "a.*", not everything after an "a". */
export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
