// Деньги храним в центах (целые числа), чтобы не было ошибок округления вида 0.1 + 0.2.

const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function toCents(price: number): number {
  return Math.round(price * 100);
}

export function sumCents(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

export function formatCents(cents: number): string {
  return formatter.format(cents / 100);
}
