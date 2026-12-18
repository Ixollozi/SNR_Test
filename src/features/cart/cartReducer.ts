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
  | { type: "clear" };

/** Changes quantity by one step. Never goes above stock, removes the item when it drops to zero. */
function changeQty(items: CartItem[], id: number, delta: 1 | -1): CartItem[] {
  const current = items.find((item) => item.id === id);
  if (!current) return items;
  const next = current.qty + delta;
  if (next < 1) return items.filter((item) => item.id !== id);
  if (next > current.stock) return items;
  return items.map((item) => (item.id === id ? { ...item, qty: next } : item));
}

export function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "add": {
      if (action.product.stock < 1) return items;
      if (items.some((item) => item.id === action.product.id)) {
        return changeQty(items, action.product.id, 1);
      }
      return [...items, { ...action.product, qty: 1 }];
    }
    case "inc":
      return changeQty(items, action.id, 1);
    case "dec":
      return changeQty(items, action.id, -1);
    case "remove":
      return items.filter((item) => item.id !== action.id);
    case "clear":
      return items.length === 0 ? items : [];
  }
}
