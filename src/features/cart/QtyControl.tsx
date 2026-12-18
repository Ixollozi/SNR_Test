type QtyControlProps = {
  title: string;
  qty: number;
  max: number;
  onInc: () => void;
  onDec: () => void;
};

export function QtyControl({ title, qty, max, onInc, onDec }: QtyControlProps) {
  const atMax = qty >= max;
  const buttonClass =
    "flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900";
  return (
    <div className="inline-flex items-center rounded-full border border-neutral-300 bg-white">
      <button type="button" onClick={onDec} aria-label={`Уменьшить количество: ${title}`} className={buttonClass}>
        −
      </button>
      <span
        aria-live="polite"
        aria-label={`Количество: ${qty}`}
        className="min-w-8 text-center text-sm font-medium tabular-nums"
      >
        {qty}
      </span>
      <button
        type="button"
        onClick={onInc}
        disabled={atMax}
        aria-label={`Увеличить количество: ${title}`}
        className={buttonClass}
      >
        +
      </button>
    </div>
  );
}
