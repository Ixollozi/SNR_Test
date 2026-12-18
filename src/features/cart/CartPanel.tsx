"use client";

import { ProductImage } from "@/features/catalog/ProductImage";
import { formatCents, toCents } from "@/shared/money";
import { QtyControl } from "./QtyControl";
import { useCart } from "./cartStore";

export function CartPanel() {
  const { items, count, totalCents, dispatch } = useCart();

  return (
    <section aria-labelledby="cart-heading" className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 id="cart-heading" className="text-lg font-semibold text-neutral-900">
          Корзина
        </h2>
        <span className="text-sm text-neutral-500">{count} шт.</span>
      </div>

      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-neutral-500">Корзина пуста. Добавьте товары из каталога.</p>
      ) : (
        <ul className="divide-y divide-neutral-100">
          {items.map((item) => {
            const unitCents = toCents(item.price);
            return (
              <li key={item.id} className="flex gap-3 py-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-50">
                  <ProductImage src={item.thumbnail} alt={item.title} sizes="64px" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-900" title={item.title}>
                    {item.title}
                  </p>
                  <p className="text-sm text-neutral-500">
                    {formatCents(unitCents)} × {item.qty} = {formatCents(unitCents * item.qty)}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <QtyControl
                      title={item.title}
                      qty={item.qty}
                      max={item.stock}
                      onDec={() => dispatch({ type: "dec", id: item.id })}
                      onInc={() => dispatch({ type: "inc", id: item.id })}
                    />
                    <button
                      type="button"
                      onClick={() => dispatch({ type: "remove", id: item.id })}
                      className="text-xs text-neutral-500 underline underline-offset-2 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {items.length > 0 && (
        <div className="mt-4 border-t border-neutral-200 pt-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-neutral-600">Итого</span>
            <span aria-live="polite" className="text-xl font-semibold text-neutral-900">
              {formatCents(totalCents)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => dispatch({ type: "clear" })}
            className="mt-3 text-xs text-neutral-500 underline underline-offset-2 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
          >
            Очистить корзину
          </button>
        </div>
      )}
    </section>
  );
}
