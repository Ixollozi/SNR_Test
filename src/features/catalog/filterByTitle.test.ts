import { describe, expect, it } from "vitest";
import { filterByTitle } from "./filterByTitle";
import type { Product } from "./types";

const base = { price: 1, thumbnail: "", stock: 1, category: "x" };
const products: Product[] = [
  { ...base, id: 1, title: "Red Lipstick" },
  { ...base, id: 2, title: "Lip Gloss" },
  { ...base, id: 3, title: "Essence Mascara Lash Princess" },
];

describe("filterByTitle", () => {
  it("keeps everything for an empty or blank query", () => {
    expect(filterByTitle(products, "")).toHaveLength(3);
    expect(filterByTitle(products, "   ")).toHaveLength(3);
  });

  it("matches the title only, case-insensitively and ignoring outer spaces", () => {
    expect(filterByTitle(products, "  LIPSTICK ").map((p) => p.id)).toEqual([1]);
    expect(filterByTitle(products, "lip").map((p) => p.id)).toEqual([1, 2]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(filterByTitle(products, "zzz")).toEqual([]);
  });
});
