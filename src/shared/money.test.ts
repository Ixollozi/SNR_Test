import { describe, expect, it } from "vitest";
import { formatCents, sumCents, toCents } from "./money";

describe("money", () => {
  it("converts prices to whole cents without rounding errors", () => {
    expect(toCents(0.1)).toBe(10);
    expect(toCents(0.1 + 0.2)).toBe(30);
    expect(toCents(9.99)).toBe(999);
  });

  it("sums cents exactly", () => {
    expect(sumCents([toCents(0.1), toCents(0.1), toCents(0.1)])).toBe(30);
    expect(sumCents([])).toBe(0);
  });

  it("formats cents as dollars", () => {
    expect(formatCents(999)).toBe("$9.99");
    expect(formatCents(1234567)).toBe("$12,345.67");
    expect(formatCents(0)).toBe("$0.00");
  });
});
