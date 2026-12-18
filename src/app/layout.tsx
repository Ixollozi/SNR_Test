import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Каталог и корзина",
  description: "Каталог товаров с поиском по названию и корзиной",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ru">
      <body className="min-h-screen bg-neutral-50 font-sans text-neutral-900 antialiased">{children}</body>
    </html>
  );
}
