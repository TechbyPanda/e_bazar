export const ONLINE_SOURCE = "online";
const ID_PATTERN = /^[a-f\d]{24}$/;

/** The `?source` value from the URL: "online" or a store's id. undefined, for anything else too, means everywhere. */
export function parseSourceParam(value: string | string[] | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  return value === ONLINE_SOURCE || ID_PATTERN.test(value) ? value : undefined;
}

/** What the API needs to find the orders of a source. */
export function toOrderSource(source: string | undefined) {
  if (!source) return {};
  return source === ONLINE_SOURCE ? { channel: "ONLINE" } : { storeId: source };
}
