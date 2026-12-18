export type CartProduct = {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
  stock: number;
};

export type CartItem = CartProduct & { qty: number };

export type CartAction =
  | { type: "add"; product: CartProduct }
  | { type: "inc"; id: number }
  | { type: "dec"; id: number }
  | { type: "remove"; id: number }
  | { type: "clear" }
  /** Refresh saved items from the full catalog: price, stock, title, picture. */
  | { type: "sync"; catalog: readonly CartProduct[] };

export function toCartProduct(product: CartProduct): CartProduct {
  return {
    id: product.id,
    title: product.title,
    price: product.price,
    thumbnail: product.thumbnail,
    stock: product.stock,
  };
}

/** Changes quantity by one step. Never goes above stock, removes the item when it drops to zero. */
function changeQty(items: CartItem[], id: number, delta: 1 | -1): CartItem[] {
  const current = items.find((item) => item.id === id);
  if (!current) return items;
  const next = current.qty + delta;
  if (next < 1) return items.filter((item) => item.id !== id);
  if (next > current.stock) return items;
  return items.map((item) => (item.id === id ? { ...item, qty: next } : item));
}

/**
 * Brings saved items in line with the catalog. Sold-out products leave the cart,
 * quantities are capped by the new stock, and items missing from the catalog are kept as they are.
 * Returns the same array when nothing changed.
 */
function syncWithCatalog(items: CartItem[], catalog: readonly CartProduct[]): CartItem[] {
  let changed = false;
  const next: CartItem[] = [];
  for (const item of items) {
    const fresh = catalog.find((product) => product.id === item.id);
    if (!fresh) {
      next.push(item);
      continue;
    }
    if (fresh.stock < 1) {
      changed = true;
      continue;
    }
    const updated: CartItem = {
      ...item,
      title: fresh.title,
      price: fresh.price,
      thumbnail: fresh.thumbnail,
      stock: fresh.stock,
      qty: Math.min(item.qty, fresh.stock),
    };
    if (
      updated.title !== item.title ||
      updated.price !== item.price ||
      updated.thumbnail !== item.thumbnail ||
      updated.stock !== item.stock ||
      updated.qty !== item.qty
    ) {
      changed = true;
    }
    next.push(updated);
  }
  return changed ? next : items;
}

export function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "add": {
      if (action.product.stock < 1) return items;
      if (items.some((item) => item.id === action.product.id)) {
        return changeQty(items, action.product.id, 1);
      }
      return [...items, { ...toCartProduct(action.product), qty: 1 }];
    }
    case "inc":
      return changeQty(items, action.id, 1);
    case "dec":
      return changeQty(items, action.id, -1);
    case "remove":
      return items.filter((item) => item.id !== action.id);
    case "clear":
      return items.length === 0 ? items : [];
    case "sync":
      return syncWithCatalog(items, action.catalog);
  }
}
