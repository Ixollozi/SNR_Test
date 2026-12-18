import { describe, expect, it } from "vitest";
import { cartReducer, type CartItem, type CartProduct } from "./cartReducer";

const lipstick: CartProduct = { id: 4, title: "Red Lipstick", price: 12.99, thumbnail: "", stock: 2 };
const mascara: CartProduct = { id: 1, title: "Mascara", price: 9.99, thumbnail: "", stock: 5 };
const soldOut: CartProduct = { id: 9, title: "Sold out", price: 1, thumbnail: "", stock: 0 };

describe("cartReducer", () => {
  it("adds a new product with quantity 1", () => {
    const items = cartReducer([], { type: "add", product: mascara });
    expect(items).toEqual([{ ...mascara, qty: 1 }]);
  });

  it("increments when the same product is added again", () => {
    let items: CartItem[] = [];
    items = cartReducer(items, { type: "add", product: mascara });
    items = cartReducer(items, { type: "add", product: mascara });
    expect(items[0]?.qty).toBe(2);
    expect(items).toHaveLength(1);
  });

  it("never adds products that are out of stock", () => {
    expect(cartReducer([], { type: "add", product: soldOut })).toEqual([]);
  });

  it("never goes above stock with + or add", () => {
    let items = cartReducer([], { type: "add", product: lipstick });
    items = cartReducer(items, { type: "inc", id: lipstick.id });
    expect(items[0]?.qty).toBe(2);
    const same = cartReducer(items, { type: "inc", id: lipstick.id });
    expect(same).toBe(items);
    expect(cartReducer(items, { type: "add", product: lipstick })).toBe(items);
  });

  it("decrements and removes the item when the quantity reaches zero", () => {
    let items = cartReducer([], { type: "add", product: lipstick });
    items = cartReducer(items, { type: "inc", id: lipstick.id });
    items = cartReducer(items, { type: "dec", id: lipstick.id });
    expect(items[0]?.qty).toBe(1);
    items = cartReducer(items, { type: "dec", id: lipstick.id });
    expect(items).toEqual([]);
  });

  it("ignores +/- for a product that is not in the cart", () => {
    const items = cartReducer([], { type: "add", product: mascara });
    expect(cartReducer(items, { type: "inc", id: 404 })).toBe(items);
    expect(cartReducer(items, { type: "dec", id: 404 })).toBe(items);
  });

  it("syncs price, title and stock from the catalog and caps quantity", () => {
    let items = cartReducer([], { type: "add", product: mascara });
    items = cartReducer(items, { type: "inc", id: mascara.id });
    const synced = cartReducer(items, {
      type: "sync",
      catalog: [{ ...mascara, price: 12.5, stock: 1, title: "Mascara v2" }],
    });
    expect(synced[0]).toMatchObject({ price: 12.5, stock: 1, title: "Mascara v2", qty: 1 });
  });

  it("removes items that are sold out in the catalog", () => {
    const items = cartReducer([], { type: "add", product: mascara });
    expect(cartReducer(items, { type: "sync", catalog: [{ ...mascara, stock: 0 }] })).toEqual([]);
  });

  it("keeps items that are missing from the catalog and returns the same array when nothing changed", () => {
    const items = cartReducer([], { type: "add", product: mascara });
    expect(cartReducer(items, { type: "sync", catalog: [] })).toBe(items);
    expect(cartReducer(items, { type: "sync", catalog: [mascara] })).toBe(items);
  });

  it("removes one product and clears the whole cart", () => {
    let items = cartReducer([], { type: "add", product: mascara });
    items = cartReducer(items, { type: "add", product: lipstick });
    items = cartReducer(items, { type: "remove", id: mascara.id });
    expect(items.map((i) => i.id)).toEqual([lipstick.id]);
    expect(cartReducer(items, { type: "clear" })).toEqual([]);
  });
});
