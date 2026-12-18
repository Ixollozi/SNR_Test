"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toCartProduct } from "@/features/cart/cartReducer";
import { CartPanel } from "@/features/cart/CartPanel";
import { dispatchCart, useCart } from "@/features/cart/cartStore";
import { formatCents } from "@/shared/money";
import { useDebouncedValue } from "@/shared/useDebouncedValue";
import { EmptyState, ErrorState } from "./states";
import { ProductGrid, ProductGridSkeleton } from "./ProductGrid";
import { SearchBar } from "./SearchBar";
import { useProductSearch } from "./useProductSearch";

const DEBOUNCE_MS = 300;
const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function CatalogPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const initialQuery = params.get("q") ?? "";
  const [input, setInput] = useState(initialQuery);
  const query = useDebouncedValue(input, DEBOUNCE_MS);
  const search = useProductSearch(query);

  // Keep the search term in the address bar (?q=...), so the result can be shared and reloaded.
  // Runs only when the user types; going back in history does not rewrite the field.
  const lastWritten = useRef(initialQuery.trim());
  useEffect(() => {
    const next = query.trim();
    if (next === lastWritten.current) return;
    lastWritten.current = next;
    const url = next ? `${pathname}?${new URLSearchParams({ q: next }).toString()}` : pathname;
    router.replace(url, { scroll: false });
  }, [query, pathname, router]);

  // Full catalog loaded: refresh saved cart items (price, stock) so the cart never shows stale data.
  useEffect(() => {
    if (search.status === "success" && query.trim() === "") {
      dispatchCart({ type: "sync", catalog: search.items.map(toCartProduct) });
    }
  }, [search.status, search.items, query]);

  const { count, totalCents } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Cart sheet on phones: focus moves into it, Tab stays inside, Escape closes,
  // focus returns to the opening button, and the page behind does not scroll.
  useEffect(() => {
    if (!cartOpen) return;
    const previousOverflow = document.body.style.overflow;
    const opener = openerRef.current;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCartOpen(false);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const items = dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      opener?.focus();
    };
  }, [cartOpen]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-8 sm:px-6 lg:px-8 lg:pb-12">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">Каталог</h1>
          <p className="text-sm text-neutral-500">Товары из dummyjson.com</p>
        </div>
        <div className="w-full sm:w-80">
          <SearchBar value={input} onChange={setInput} />
        </div>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        <section aria-label="Товары">
          {search.status === "loading" && <ProductGridSkeleton />}

          {search.status === "error" && (
            <ErrorState message={search.error ?? ""} onRetry={search.retry} />
          )}

          {search.status === "success" && search.items.length === 0 && (
            <EmptyState query={query.trim()} onReset={() => setInput("")} />
          )}

          {search.status === "success" && search.items.length > 0 && (
            <>
              <p className="mb-4 text-sm text-neutral-500">Найдено: {search.items.length}</p>
              <ProductGrid products={search.items} />
            </>
          )}
        </section>

        <aside className="hidden lg:block">
          <div className="sticky top-6">
            <CartPanel />
          </div>
        </aside>
      </div>

      {/* Phone and small tablet: the cart opens as a sheet from a bottom bar. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 p-4 backdrop-blur lg:hidden">
        <button
          ref={openerRef}
          type="button"
          onClick={() => setCartOpen(true)}
          aria-haspopup="dialog"
          className="flex w-full items-center justify-between rounded-xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <span>Корзина ({count})</span>
          <span className="tabular-nums">{formatCents(totalCents)}</span>
        </button>
      </div>

      {cartOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-neutral-900/40"
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Корзина"
            className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-neutral-50 p-4"
          >
            <div className="mb-3 flex justify-end">
              <button
                ref={closeRef}
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-lg px-3 py-1.5 text-sm text-neutral-700 hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
              >
                Закрыть
              </button>
            </div>
            <CartPanel />
          </div>
        </div>
      )}
    </div>
  );
}
