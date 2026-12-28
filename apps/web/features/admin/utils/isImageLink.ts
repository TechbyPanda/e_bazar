// Same rule as the API (products.validator.ts there).
const OWN_IMAGE_PATTERN = /^\/images\/products\/[\w-]+\.(jpg|png|webp)$/;

/** Whether a product may use this picture: an https link, or one of the shop's own files. */
export function isImageLink(text: string): boolean {
  if (OWN_IMAGE_PATTERN.test(text)) return true;
  return URL.canParse(text) && new URL(text).protocol === "https:";
}
