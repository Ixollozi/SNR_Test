"use client";

import { QtyControl } from "@/features/cart/QtyControl";
import { useCart } from "@/features/cart/cartStore";
import { formatCents, toCents } from "@/shared/money";
import { ProductImage } from "./ProductImage";
import type { Product } from "./types";

export function ProductCard({ product }: { product: Product }) {
  const { items, dispatch } = useCart();
  const inCart = items.find((item) => item.id === product.id);
  const qty = inCart?.qty ?? 0;
  const soldOut = product.stock < 1;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-shadow hover:shadow-md">
      <div className="relative aspect-square bg-neutral-50">
        <ProductImage src={product.thumbnail} alt={product.title} />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wide text-neutral-500">{product.category}</p>
          <h3 className="line-clamp-2 font-medium text-neutral-900" title={product.title}>
            {product.title}
          </h3>
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <p className="text-lg font-semibold text-neutral-900">{formatCents(toCents(product.price))}</p>
          {soldOut ? (
            <span className="text-sm text-neutral-500">Нет в наличии</span>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={() =>
                dispatch({
                  type: "add",
                  product: {
                    id: product.id,
                    title: product.title,
                    price: product.price,
                    thumbnail: product.thumbnail,
                    stock: product.stock,
                  },
                })
              }
              className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
            >
              В корзину
            </button>
          ) : (
            <QtyControl
              title={product.title}
              qty={qty}
              max={product.stock}
              onDec={() => dispatch({ type: "dec", id: product.id })}
              onInc={() => dispatch({ type: "inc", id: product.id })}
            />
          )}
        </div>
      </div>
    </article>
  );
}
