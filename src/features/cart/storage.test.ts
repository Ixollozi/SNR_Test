import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CART_KEY, loadCart, saveCart } from "./storage";

describe("cart storage", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => window.localStorage.clear());

  it("saves and loads the cart", () => {
    const items = [{ id: 1, title: "Mascara", price: 9.99, thumbnail: "t", stock: 5, qty: 2 }];
    saveCart(items);
    expect(loadCart()).toEqual(items);
  });

  it("returns an empty cart when nothing is saved", () => {
    expect(loadCart()).toEqual([]);
  });

  it("drops damaged entries, clamps quantity to stock and removes duplicates", () => {
    window.localStorage.setItem(
      CART_KEY,
      JSON.stringify([
        { id: 1, title: "Mascara", price: 9.99, thumbnail: "t", stock: 3, qty: 99 },
        { id: 1, title: "Mascara again", price: 9.99, thumbnail: "t", stock: 3, qty: 1 },
        { bad: true },
        null,
        { id: 2, title: "No stock", price: 1, thumbnail: "t", stock: 0, qty: 1 },
        { id: 3, title: "Bad price", price: "free", thumbnail: "t", stock: 2, qty: 1 },
      ]),
    );
    const items = loadCart();
    expect(items).toEqual([{ id: 1, title: "Mascara", price: 9.99, thumbnail: "t", stock: 3, qty: 3 }]);
  });

  it("treats broken JSON as an empty cart", () => {
    window.localStorage.setItem(CART_KEY, "{not json");
    expect(loadCart()).toEqual([]);
  });
});
