import type { Product } from "./types";

/** Keeps products whose title contains the query (case-insensitive). Empty query keeps everything. */
export function filterByTitle(products: readonly Product[], query: string): Product[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...products];
  return products.filter((product) => product.title.toLowerCase().includes(needle));
}
