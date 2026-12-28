function normalize(text: string) {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Items whose name contains the query. An empty query returns the same array, so nothing re-renders. */
export function filterProducts<T extends { name: string }>(products: T[], query: string): T[] {
  const normalizedQuery = normalize(query);
  if (normalizedQuery === "") return products;
  // LATER: ignore accents ("é" matches "e").
  return products.filter((product) => normalize(product.name).includes(normalizedQuery));
}
