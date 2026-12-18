import { Suspense } from "react";
import { CatalogPage } from "@/features/catalog/CatalogPage";

export default function HomePage() {
  // useSearchParams needs a Suspense boundary so the page can still be prerendered.
  return (
    <Suspense fallback={null}>
      <CatalogPage />
    </Suspense>
  );
}
