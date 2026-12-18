import { useSyncExternalStore } from "react";
import { sumCents, toCents } from "@/shared/money";
import { cartReducer, type CartAction, type CartItem } from "./cartReducer";
import { CART_KEY, loadCart, saveCart } from "./storage";

// One shared cart for the whole page. Stored in localStorage, kept in sync between tabs.
// useSyncExternalStore reads the server snapshot (empty) during hydration, so there is no
// mismatch between server HTML and the first client render.

const EMPTY: CartItem[] = [];
let state: CartItem[] | null = null;
const listeners = new Set<() => void>();

function currentItems(): CartItem[] {
  if (typeof window === "undefined") return EMPTY;
  if (state === null) state = loadCart();
  return state;
}

function emit(): void {
  for (const listener of listeners) listener();
}

export function dispatchCart(action: CartAction): void {
  const prev = currentItems();
  const next = cartReducer(prev, action);
  if (next === prev) return;
  state = next;
  saveCart(next);
  emit();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

if (typeof window !== "undefined") {
  // Another tab changed the cart: take its version.
  window.addEventListener("storage", (event) => {
    if (event.key === null || event.key === CART_KEY) {
      state = loadCart();
      emit();
    }
  });
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, currentItems, () => EMPTY);
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const totalCents = sumCents(items.map((item) => toCents(item.price) * item.qty));
  return { items, count, totalCents, dispatch: dispatchCart };
}

/** Tests only: forget the in-memory cart so the next read comes from localStorage. */
export function resetCartStoreForTests(): void {
  state = null;
  emit();
}
