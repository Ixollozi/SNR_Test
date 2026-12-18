type ErrorStateProps = {
  message: string;
  onRetry: () => void;
};

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-6">
      <p className="font-medium text-red-800">Что-то пошло не так</p>
      <p className="text-sm text-red-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
      >
        Повторить
      </button>
    </div>
  );
}

type EmptyStateProps = {
  query: string;
  onReset: () => void;
};

export function EmptyState({ query, onReset }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white p-8">
      <p className="font-medium text-neutral-900">Ничего не найдено</p>
      <p className="text-sm text-neutral-500">По запросу «{query}» нет товаров с таким названием.</p>
      <button
        type="button"
        onClick={onReset}
        className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
      >
        Сбросить поиск
      </button>
    </div>
  );
}
