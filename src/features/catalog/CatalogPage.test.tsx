import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetCartStoreForTests } from "@/features/cart/cartStore";
import { CART_KEY } from "@/features/cart/storage";
import { CatalogPage } from "./CatalogPage";
import type { Product } from "./types";

const nav = vi.hoisted(() => ({
  replace: vi.fn(),
  params: new URLSearchParams(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: nav.replace }),
  usePathname: () => "/",
  useSearchParams: () => nav.params,
}));

const mascara: Product = {
  id: 1,
  title: "Essence Mascara Lash Princess",
  price: 9.99,
  thumbnail: "https://cdn.dummyjson.com/mascara.webp",
  stock: 5,
  category: "beauty",
};
const lipstick: Product = {
  id: 4,
  title: "Red Lipstick",
  price: 12.99,
  thumbnail: "https://cdn.dummyjson.com/lipstick.webp",
  stock: 2,
  category: "beauty",
};
const lipGloss: Product = { ...lipstick, id: 5, title: "Lip Gloss" };

function jsonResponse(products: Product[], status = 200): Response {
  return new Response(JSON.stringify({ products, total: products.length }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const fetchMock = vi.fn<(input: string | URL | Request, init?: RequestInit) => Promise<Response>>();

function requestedUrls(): string[] {
  return fetchMock.mock.calls.map(([input]) => String(input));
}

beforeEach(() => {
  window.localStorage.clear();
  resetCartStoreForTests();
  nav.params = new URLSearchParams();
  nav.replace.mockClear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("CatalogPage", () => {
  it("shows a loading state, then the products", async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    const { unmount } = render(<CatalogPage />);
    expect(await screen.findByRole("status")).toHaveTextContent("Загрузка товаров");
    unmount();

    fetchMock.mockResolvedValue(jsonResponse([mascara, lipstick]));
    render(<CatalogPage />);
    expect(await screen.findByRole("heading", { name: mascara.title })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: lipstick.title })).toBeInTheDocument();
    expect(screen.getByText("Найдено: 2")).toBeInTheDocument();
    expect(requestedUrls()[0]).toContain("/products?limit=0");
  });

  it("shows an error with a retry button that loads the products again", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse([], 500));
    fetchMock.mockResolvedValueOnce(jsonResponse([mascara]));
    render(<CatalogPage />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("код 500");

    await userEvent.click(within(alert).getByRole("button", { name: "Повторить" }));
    expect(await screen.findByRole("heading", { name: mascara.title })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("searches by title after a short pause and keeps only title matches", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse([mascara, lipstick]));
    fetchMock.mockResolvedValueOnce(jsonResponse([lipstick, lipGloss]));
    render(<CatalogPage />);
    await screen.findByRole("heading", { name: mascara.title });

    await userEvent.type(screen.getByRole("searchbox"), "lipstick");

    // Wait until the search answer (not the loading skeleton) replaces the full catalog.
    await waitFor(() => {
      expect(screen.queryByRole("heading", { name: mascara.title })).not.toBeInTheDocument();
      expect(screen.getByRole("heading", { name: lipstick.title })).toBeInTheDocument();
    });
    expect(screen.queryByRole("heading", { name: lipGloss.title })).not.toBeInTheDocument();
    expect(requestedUrls().some((url) => url.includes("/products/search?q=lipstick"))).toBe(true);
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/?q=lipstick", { scroll: false }));
  });

  it("shows the empty state and resets the search", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse([mascara]));
    fetchMock.mockResolvedValueOnce(jsonResponse([]));
    fetchMock.mockResolvedValueOnce(jsonResponse([mascara]));
    render(<CatalogPage />);
    await screen.findByRole("heading", { name: mascara.title });

    await userEvent.type(screen.getByRole("searchbox"), "zzz");
    expect(await screen.findByText("Ничего не найдено")).toBeInTheDocument();
    expect(screen.getByText("По запросу «zzz» нет товаров с таким названием.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Сбросить поиск" }));
    expect(await screen.findByRole("heading", { name: mascara.title })).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("adds to the cart, changes quantity, shows the total and saves it", async () => {
    fetchMock.mockResolvedValue(jsonResponse([mascara]));
    render(<CatalogPage />);
    await screen.findByRole("heading", { name: mascara.title });

    const card = screen.getByRole("article");
    const cart = screen.getByRole("region", { name: "Корзина" });

    await userEvent.click(within(card).getByRole("button", { name: "В корзину" }));
    expect(within(card).getByLabelText("Количество: 1")).toBeInTheDocument();
    expect(within(cart).getByLabelText("Количество: 1")).toBeInTheDocument();
    expect(within(cart).getByText("$9.99", { selector: "span" })).toBeInTheDocument();

    await userEvent.click(within(cart).getByRole("button", { name: `Увеличить количество: ${mascara.title}` }));
    expect(within(cart).getByLabelText("Количество: 2")).toBeInTheDocument();
    expect(within(cart).getByText("$19.98")).toBeInTheDocument();

    const saved = JSON.parse(window.localStorage.getItem(CART_KEY) ?? "[]") as { qty: number }[];
    expect(saved.map((item) => item.qty)).toEqual([2]);
  });

  it("disables + at the stock limit", async () => {
    fetchMock.mockResolvedValue(jsonResponse([lipstick]));
    render(<CatalogPage />);
    await screen.findByRole("heading", { name: lipstick.title });

    const card = screen.getByRole("article");
    await userEvent.click(within(card).getByRole("button", { name: "В корзину" }));
    await userEvent.click(within(card).getByRole("button", { name: `Увеличить количество: ${lipstick.title}` }));
    expect(within(card).getByLabelText("Количество: 2")).toBeInTheDocument();
    expect(within(card).getByRole("button", { name: `Увеличить количество: ${lipstick.title}` })).toBeDisabled();
  });

  it("opens the cart sheet on phones and closes it with Escape", async () => {
    fetchMock.mockResolvedValue(jsonResponse([mascara]));
    render(<CatalogPage />);
    await screen.findByRole("heading", { name: mascara.title });

    await userEvent.click(screen.getByRole("button", { name: /Корзина \(0\)/ }));
    const dialog = screen.getByRole("dialog", { name: "Корзина" });
    expect(dialog).toHaveAttribute("aria-modal", "true");

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Корзина" })).not.toBeInTheDocument();
  });

  it("moves focus into the cart sheet, keeps Tab inside it, and returns focus on close", async () => {
    fetchMock.mockResolvedValue(jsonResponse([mascara]));
    render(<CatalogPage />);
    await screen.findByRole("heading", { name: mascara.title });
    await userEvent.click(within(screen.getByRole("article")).getByRole("button", { name: "В корзину" }));

    const opener = screen.getByRole("button", { name: /Корзина \(1\)/ });
    await userEvent.click(opener);
    const dialog = screen.getByRole("dialog", { name: "Корзина" });
    expect(screen.getByRole("button", { name: "Закрыть" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");

    for (let i = 0; i < 12; i++) {
      await userEvent.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
    await userEvent.tab({ shift: true });
    expect(dialog.contains(document.activeElement)).toBe(true);

    await userEvent.keyboard("{Escape}");
    expect(opener).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });

  it("adds a product with the keyboard alone", async () => {
    fetchMock.mockResolvedValue(jsonResponse([mascara]));
    render(<CatalogPage />);
    await screen.findByRole("heading", { name: mascara.title });

    const addButton = within(screen.getByRole("article")).getByRole("button", { name: "В корзину" });
    addButton.focus();
    await userEvent.keyboard("{Enter}");
    const cart = screen.getByRole("region", { name: "Корзина" });
    expect(within(cart).getByLabelText("Количество: 1")).toBeInTheDocument();
  });

  it("updates a saved cart item to the current catalog price", async () => {
    window.localStorage.setItem(
      CART_KEY,
      JSON.stringify([{ id: mascara.id, title: mascara.title, price: 5, thumbnail: mascara.thumbnail, stock: 9, qty: 3 }]),
    );
    fetchMock.mockResolvedValue(jsonResponse([mascara]));
    render(<CatalogPage />);

    const cart = screen.getByRole("region", { name: "Корзина" });
    await waitFor(() => expect(within(cart).getByText("$9.99 × 3 = $29.97")).toBeInTheDocument());
    expect(within(cart).getByLabelText("Количество: 3")).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(CART_KEY) ?? "[]")[0].price).toBe(9.99);
  });
});
