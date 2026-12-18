"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  src: string;
  alt: string;
  sizes?: string;
};

/** Product picture with a visible placeholder when there is no image or it fails to load. */
export function ProductImage({ src, alt, sizes = "(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw" }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={`Нет фото: ${alt}`}
        className="flex h-full w-full items-center justify-center bg-neutral-100 text-sm text-neutral-400"
      >
        Нет фото
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className="object-contain p-3"
      onError={() => setFailed(true)}
    />
  );
}
