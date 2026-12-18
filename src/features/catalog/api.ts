import type { Product } from "./types";

const BASE_URL = "https://dummyjson.com";
// Only the fields the UI uses: smaller response, faster page.
const FIELDS = "id,title,price,thumbnail,stock,category,brand";

async function requestProducts(url: string, signal: AbortSignal): Promise<Product[]> {
  let res: Response;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if (signal.aborted) throw err;
    throw new Error("Нет соединения с сервером. Проверьте интернет.");
  }
  if (!res.ok) {
    throw new Error(`Не удалось загрузить товары (код ${res.status})`);
  }
  const data: unknown = await res.json();
  if (typeof data !== "object" || data === null || !Array.isArray((data as { products?: unknown }).products)) {
    throw new Error("Сервер вернул неожиданный ответ");
  }
  return (data as { products: Product[] }).products;
}

/** Whole catalog in one request (limit=0 means "all items"). */
export function fetchAllProducts(signal: AbortSignal): Promise<Product[]> {
  return requestProducts(`${BASE_URL}/products?limit=0&select=${FIELDS}`, signal);
}

/** Server-side search (matches title and description); the caller narrows it to titles. */
export function searchProducts(query: string, signal: AbortSignal): Promise<Product[]> {
  const q = encodeURIComponent(query);
  return requestProducts(`${BASE_URL}/products/search?q=${q}&limit=0&select=${FIELDS}`, signal);
}
