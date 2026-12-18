import type { CartItem } from "./cartReducer";

export const CART_KEY = "catalog-cart:v1";

function parseItem(value: unknown): CartItem | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  const { id, title, price, thumbnail, stock, qty } = v;
  if (
    typeof id !== "number" ||
    typeof title !== "string" ||
    typeof price !== "number" ||
    typeof thumbnail !== "string" ||
    typeof stock !== "number" ||
    typeof qty !== "number"
  ) {
    return null;
  }
  if (!Number.isFinite(price) || price < 0 || !Number.isFinite(stock) || !Number.isFinite(qty)) return null;
  const maxQty = Math.floor(stock);
  if (maxQty < 1) return null;
  return { id, title, price, thumbnail, stock: maxQty, qty: Math.min(Math.max(Math.floor(qty), 1), maxQty) };
}

/** Reads the saved cart. Anything damaged is dropped, the rest is kept. */
export function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<number>();
    const items: CartItem[] = [];
    for (const value of parsed) {
      const item = parseItem(value);
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        items.push(item);
      }
    }
    return items;
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    // Storage full or blocked (private mode): the cart keeps working in memory.
  }
}
