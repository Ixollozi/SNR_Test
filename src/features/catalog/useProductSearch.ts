"use client";

import { useEffect, useState } from "react";
import { fetchAllProducts, searchProducts } from "./api";
import { filterByTitle } from "./filterByTitle";
import type { Product } from "./types";

type Result = {
  key: string;
  items: Product[];
  error: string | null;
};

/**
 * Loads products for a search term. Every request is tied to an AbortController:
 * when the term changes, the previous request is cancelled, so a slow old answer
 * can never overwrite the newer one.
 */
export function useProductSearch(query: string) {
  const term = query.trim();
  const [attempt, setAttempt] = useState(0);
  const key = `${term}#${attempt}`;
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const request = term ? searchProducts(term, controller.signal) : fetchAllProducts(controller.signal);

    request.then(
      (products) => {
        if (controller.signal.aborted) return;
        setResult({ key, items: filterByTitle(products, term), error: null });
      },
      (err: unknown) => {
        if (controller.signal.aborted) return;
        const message = err instanceof Error ? err.message : "Неизвестная ошибка";
        setResult({ key, items: [], error: message });
      },
    );

    return () => controller.abort();
  }, [key, term]);

  const current = result !== null && result.key === key ? result : null;

  return {
    status: current === null ? ("loading" as const) : current.error !== null ? ("error" as const) : ("success" as const),
    items: current?.items ?? [],
    error: current?.error ?? null,
    retry: () => setAttempt((n) => n + 1),
  };
}
