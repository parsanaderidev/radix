import {
  DEFAULT_MAX_FRACTION_DIGITS,
  DIGITS,
  MAX_BASE,
  MIN_BASE,
  getBaseName,
  isValidBase,
} from "@/lib/conversion/bases";
import { buildConversionExplanation } from "@/lib/conversion/steps";
import {
  getLocalizedBaseName,
  normalizeUnicodeDigits,
  toPersianDigits,
  type Locale,
} from "@/lib/i18n";
import type {
  ConversionOptions,
  ConversionResult,
  ValidationResult,
} from "@/types/conversion";

function formatAllowedDigits(base: number): string {
  if (base <= 10) {
    return `0–${DIGITS[base - 1]}`;
  }
  if (base === 11) {
    return "0–9, A";
  }
  return `0–9, A–${DIGITS[base - 1]}`;
}

function stripLeadingZeros(digits: string): string {
  const trimmed = digits.replace(/^0+/, "");
  return trimmed.length === 0 ? "0" : trimmed;
}

function stripTrailingZeros(digits: string): string {
  return digits.replace(/0+$/, "");
}

function parseBigIntInBase(digits: string, base: number): bigint {
  const baseBig = BigInt(base);
  let acc = 0n;
  for (let i = 0; i < digits.length; i++) {
    const val = DIGITS.indexOf(digits[i]);
    acc = acc * baseBig + BigInt(val);
  }
  return acc;
}

function formatBigIntInBase(value: bigint, base: number): string {
  if (value === 0n) {
    return "0";
  }
  const baseBig = BigInt(base);
  const chars: string[] = [];
  let current = value;

  while (current > 0n) {
    const rem = Number(current % baseBig);
    chars.push(DIGITS[rem]);
    current /= baseBig;
  }

  return chars.reverse().join("");
}

/**
 * Validates and normalizes a numeric string against a positional base (2–36).
 */
export function validateNumber(
  value: string,
  base: number,
  locale: Locale = "en",
): ValidationResult {
  if (!isValidBase(base)) {
    return {
      isValid: false,
      isEmpty: false,
      error:
        locale === "fa"
          ? `مبنای نامعتبر: ${toPersianDigits(base)}. باید عددی صحیح بین ${toPersianDigits(MIN_BASE)} و ${toPersianDigits(MAX_BASE)} باشد.`
          : `Invalid base: ${base}. Expected an integer between ${MIN_BASE} and ${MAX_BASE}.`,
    };
  }

  const trimmed = normalizeUnicodeDigits(value.trim());
  if (trimmed.length === 0) {
    return {
      isValid: false,
      isEmpty: true,
    };
  }

  let isNegative = false;
  let unsigned = trimmed;

  if (unsigned.startsWith("-") || unsigned.startsWith("+")) {
    isNegative = unsigned.startsWith("-");
    unsigned = unsigned.slice(1);
    if (unsigned.length === 0) {
      return {
        isValid: false,
        isEmpty: false,
        error:
          locale === "fa"
            ? "پس از علامت، یک عدد وارد کنید."
            : "Enter a number after the sign.",
      };
    }
  }

  const parts = unsigned.split(".");
  if (parts.length > 2) {
    return {
      isValid: false,
      isEmpty: false,
      error:
        locale === "fa"
          ? "عدد حداکثر می‌تواند یک نقطه اعشار (.) داشته باشد."
          : "Number can contain at most one radix point (.).",
    };
  }

  const rawInt = parts[0];
  const hasDot = parts.length === 2;
  const rawFrac = hasDot ? parts[1] : "";

  if (hasDot && rawFrac.length === 0) {
    return {
      isValid: false,
      isEmpty: false,
      error:
        locale === "fa"
          ? "حداقل یک رقم پس از نقطه اعشار وارد کنید."
          : "Enter at least one digit after the radix point.",
    };
  }

  const upperInt = (rawInt === "" ? "0" : rawInt).toUpperCase();
  const upperFrac = rawFrac.toUpperCase();

  const baseName = getLocalizedBaseName(base, getBaseName(base), locale);
  const validateDigits = (str: string): string | null => {
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const digitValue = DIGITS.indexOf(ch);
      if (digitValue === -1 || digitValue >= base) {
        return locale === "fa"
          ? `کاراکتر نامعتبر «${ch}» برای ${baseName} (مبنای ${toPersianDigits(base)}). ارقام مجاز: ${toPersianDigits(formatAllowedDigits(base))}.`
          : `Invalid character "${ch}" for ${baseName} (Base ${base}). Allowed digits: ${formatAllowedDigits(base)}.`;
      }
    }
    return null;
  };

  const intErr = validateDigits(upperInt);
  if (intErr) {
    return { isValid: false, isEmpty: false, error: intErr };
  }

  const fracErr = validateDigits(upperFrac);
  if (fracErr) {
    return { isValid: false, isEmpty: false, error: fracErr };
  }

  const integerPart = stripLeadingZeros(upperInt);
  const fractionPart = stripTrailingZeros(upperFrac);
  const isZero = integerPart === "0" && fractionPart.length === 0;
  const normalizedSign = isNegative && !isZero ? "-" : "";
  const normalized = `${normalizedSign}${integerPart}${fractionPart.length > 0 ? `.${fractionPart}` : ""}`;

  return {
    isValid: true,
    isEmpty: false,
    normalized,
    isNegative: isNegative && !isZero,
    integerPart,
    fractionPart,
  };
}

/**
 * Converts a number string from `fromBase` to `toBase` (bases 2–36) using
 * BigInt integer and exact BigInt rational fractional arithmetic.
 */
export function convertBase(
  value: string,
  fromBase: number,
  toBase: number,
  options: ConversionOptions = {},
): ConversionResult {
  const maxFractionDigits =
    options.maxFractionDigits ?? DEFAULT_MAX_FRACTION_DIGITS;
  const locale = options.locale ?? "en";

  if (!isValidBase(fromBase)) {
    return {
      ok: false,
      input: value,
      normalizedInput: "",
      output: "",
      fromBase,
      toBase,
      isNegative: false,
      isTruncated: false,
      maxFractionDigits,
      error: `Invalid source base: ${fromBase}. Expected an integer between ${MIN_BASE} and ${MAX_BASE}.`,
    };
  }

  if (!isValidBase(toBase)) {
    return {
      ok: false,
      input: value,
      normalizedInput: "",
      output: "",
      fromBase,
      toBase,
      isNegative: false,
      isTruncated: false,
      maxFractionDigits,
      error: `Invalid destination base: ${toBase}. Expected an integer between ${MIN_BASE} and ${MAX_BASE}.`,
    };
  }

  if (!Number.isInteger(maxFractionDigits) || maxFractionDigits < 0) {
    return {
      ok: false,
      input: value,
      normalizedInput: "",
      output: "",
      fromBase,
      toBase,
      isNegative: false,
      isTruncated: false,
      maxFractionDigits,
      error: `Invalid maxFractionDigits: ${maxFractionDigits}. Expected a non-negative integer.`,
    };
  }

  const validation = validateNumber(value, fromBase, locale);
  if (!validation.isValid) {
    return {
      ok: false,
      input: value,
      normalizedInput: "",
      output: "",
      fromBase,
      toBase,
      isNegative: false,
      isTruncated: false,
      maxFractionDigits,
      error: validation.error,
    };
  }

  const integerPart = validation.integerPart!;
  const fractionPart = validation.fractionPart!;
  const isNegative = validation.isNegative!;
  const normalizedInput = validation.normalized!;

  const intValue = parseBigIntInBase(integerPart, fromBase);
  const outInt = formatBigIntInBase(intValue, toBase);

  let outFrac = "";
  let isTruncated = false;

  if (fractionPart.length > 0) {
    if (fromBase === toBase) {
      outFrac = fractionPart;
    } else {
      let num = parseBigIntInBase(fractionPart, fromBase);
      const den = BigInt(fromBase) ** BigInt(fractionPart.length);
      const toBig = BigInt(toBase);

      const fracChars: string[] = [];
      let count = 0;

      while (num > 0n && count < maxFractionDigits) {
        num *= toBig;
        const digit = Number(num / den);
        num %= den;
        fracChars.push(DIGITS[digit]);
        count++;
      }

      isTruncated = num > 0n;
      outFrac = stripTrailingZeros(fracChars.join(""));
    }
  }

  const isOutputZero = outInt === "0" && outFrac.length === 0;
  const sign = isNegative && !isOutputZero ? "-" : "";
  const output = `${sign}${outInt}${outFrac.length > 0 ? `.${outFrac}` : ""}`;

  const explanation = options.includeSteps
    ? buildConversionExplanation({
        normalizedInput,
        integerPart,
        fractionPart,
        isNegative: isNegative && !isOutputZero,
        fromBase,
        toBase,
        output,
        outInt,
        outFrac,
        isTruncated,
        maxFractionDigits,
        intValue,
        locale,
      })
    : undefined;

  return {
    ok: true,
    input: value,
    normalizedInput,
    output,
    fromBase,
    toBase,
    isNegative: isNegative && !isOutputZero,
    isTruncated,
    maxFractionDigits,
    explanation,
  };
}
