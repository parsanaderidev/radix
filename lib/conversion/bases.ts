import type { BaseInfo } from "@/types/conversion";

export const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const MIN_BASE = 2;
export const MAX_BASE = 36;
export const DEFAULT_MAX_FRACTION_DIGITS = 20;

export const POPULAR_BASES = [2, 8, 10, 16] as const;

const NAMED_BASES: Record<number, { name: string; shortLabel: string }> = {
  2: { name: "Binary", shortLabel: "BIN" },
  3: { name: "Ternary", shortLabel: "TER" },
  8: { name: "Octal", shortLabel: "OCT" },
  10: { name: "Decimal", shortLabel: "DEC" },
  12: { name: "Duodecimal", shortLabel: "DOZ" },
  16: { name: "Hexadecimal", shortLabel: "HEX" },
  36: { name: "Base 36", shortLabel: "B36" },
};

export function isValidBase(base: number): boolean {
  return Number.isInteger(base) && base >= MIN_BASE && base <= MAX_BASE;
}

export function assertValidBase(base: number, role = "base"): void {
  if (!isValidBase(base)) {
    throw new RangeError(
      `Invalid ${role}: ${base}. Expected an integer between ${MIN_BASE} and ${MAX_BASE}.`,
    );
  }
}

export function getBaseName(base: number): string {
  assertValidBase(base);
  return NAMED_BASES[base]?.name ?? `Base ${base}`;
}

export function getBaseShortLabel(base: number): string {
  assertValidBase(base);
  return NAMED_BASES[base]?.shortLabel ?? `B${base}`;
}

export function getBaseDigits(base: number): string {
  assertValidBase(base);
  return DIGITS.slice(0, base);
}

export function getBaseInfo(base: number): BaseInfo {
  assertValidBase(base);
  return {
    base,
    name: getBaseName(base),
    shortLabel: getBaseShortLabel(base),
    isPopular: (POPULAR_BASES as readonly number[]).includes(base),
  };
}

export const ALL_BASES: BaseInfo[] = Array.from(
  { length: MAX_BASE - MIN_BASE + 1 },
  (_, index) => getBaseInfo(MIN_BASE + index),
);
